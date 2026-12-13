require('dotenv').config();

const express = require('express');
const OpenAI = require('openai');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.OPENAI_API_KEY) {
  console.error('오류: .env 파일에 OPENAI_API_KEY가 설정되어 있지 않습니다.');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// nginx(HTTPS) 뒤에서 실행할 때 실제 접속 주소를 읽기 위한 설정
app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '15mb' }));

// AI 인식 결과를 저장할 SQLite 데이터베이스 (프로젝트 폴더에 greenmatch.db 생성)
const db = new DatabaseSync(path.join(__dirname, 'greenmatch.db'));
// 서버(PM2 클러스터)가 여러 개 동시에 돌 때 DB 쓰기가 겹치면 최대 5초 기다렸다가 처리
db.exec('PRAGMA busy_timeout = 5000');
db.exec(`
  CREATE TABLE IF NOT EXISTS recognition_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT NOT NULL,
    category TEXT NOT NULL,
    material TEXT,
    confidence TEXT,
    team_name TEXT,
    team_id TEXT,
    zone_text TEXT,
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`);

// 기존 greenmatch.db를 유지하면서 새 열만 추가 (이미 존재하면 건너뜀)
const existingColumns = new Set(db.prepare('PRAGMA table_info(recognition_logs)').all().map(col => col.name));
for (const [name, definition] of [
  ['team_name', 'TEXT'],
  ['team_id', 'TEXT'],
  ['zone_text', 'TEXT'],
  ['is_demo', 'INTEGER NOT NULL DEFAULT 0']
]) {
  if (!existingColumns.has(name)) db.exec(`ALTER TABLE recognition_logs ADD COLUMN ${name} ${definition}`);
}

// 이전 버전에서 저장된 team / seat 열도 함께 읽어 오도록 열을 보장
// actual_category / corrected_at: 데이터 관리 페이지에서 관리자가 입력하는 실제 정답과 수정 시각
// status: 'pending' = AI가 인식만 함 / 'completed' = 사용자가 '분리배출 완료'를 눌러 1개로 적립
// (열을 새로 만들 때 기존 기록은 모두 completed로 둠)
for (const [name, definition] of [['team', 'TEXT'], ['seat', 'TEXT'], ['actual_category', 'TEXT'], ['corrected_at', 'TEXT'], ['status', "TEXT DEFAULT 'completed'"], ['completed_at', 'TEXT']]) {
  if (!existingColumns.has(name)) db.exec(`ALTER TABLE recognition_logs ADD COLUMN ${name} ${definition}`);
}

// AI 인식(또는 직접 선택) 시점에는 '대기(pending)'로 저장 → 완료 버튼을 눌러야 적립
const saveRecognition = db.prepare(`
  INSERT INTO recognition_logs (item_name, category, material, confidence, team_name, team_id, zone_text, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
`);

// 사용자 화면에서 입력한 팀/좌석(구역번호)을 하나의 값으로 정리해 반환
const LOG_SELECT = `
  SELECT id, item_name, category, material, confidence,
         COALESCE(NULLIF(team_name, ''), NULLIF(team, ''), '미선택') AS team_name,
         COALESCE(team_id, '') AS team_id,
         COALESCE(NULLIF(zone_text, ''), NULLIF(seat, ''), '미입력') AS zone_text,
         is_demo, created_at, actual_category, corrected_at,
         COALESCE(status, 'completed') AS status, completed_at
  FROM recognition_logs
`;
// 대시보드·팀별 통계·참여자 목록: 완료된(적립된) 기록만 / 데이터 관리: include_pending=1로 전체
const COMPLETED_ONLY = "COALESCE(status, 'completed') = 'completed'";
const getRecognitionLogs = db.prepare(`${LOG_SELECT} WHERE ${COMPLETED_ONLY} ORDER BY created_at DESC, id DESC LIMIT ?`);
const getRecognitionLogsByDate = db.prepare(`${LOG_SELECT} WHERE ${COMPLETED_ONLY} AND date(created_at) = ? ORDER BY created_at DESC, id DESC LIMIT ?`);
const getAllRecognitionLogs = db.prepare(`${LOG_SELECT} ORDER BY created_at DESC, id DESC LIMIT ?`);
const getAllRecognitionLogsByDate = db.prepare(`${LOG_SELECT} WHERE date(created_at) = ? ORDER BY created_at DESC, id DESC LIMIT ?`);

// 팀 이름만 저장된 기록도 로고를 표시할 수 있도록 팀 ID 추정
const TEAM_ID_BY_NAME = {
  '한화 이글스': 'hanwha', '롯데 자이언츠': 'lotte', 'LG 트윈스': 'lg', '삼성 라이온즈': 'samsung',
  'KIA 타이거즈': 'kia', '두산 베어스': 'doosan', 'SSG 랜더스': 'ssg', 'NC 다이노스': 'nc',
  'KT 위즈': 'kt', '키움 히어로즈': 'kiwoom'
};
const TEAM_ID_ALIAS = { eagles: 'hanwha', giants: 'lotte' };
// source: 'ai' = AI가 인식, 'manual' = 3번 모두 불분명해 사용자가 직접 선택, 'unclear' = 예전 방식으로 저장된 불분명 기록
function normalizeLog(log) {
  const rawId = TEAM_ID_ALIAS[log.team_id] || log.team_id;
  const source = log.confidence === '직접 선택' ? 'manual' : log.confidence === '낮음' ? 'unclear' : 'ai';
  return { ...log, team_id: rawId || TEAM_ID_BY_NAME[log.team_name] || '', source };
}

// 예전에 서버가 자동으로 넣던 11월 19일 시연 기록(is_demo=1)은 더 이상 쓰지 않으므로 서버를 켤 때 정리
// (경기별 임의 데이터는 관리자 화면 admin/index.js의 GAME_DATABASE에 있음)
db.prepare('DELETE FROM recognition_logs WHERE is_demo = 1').run();

// 사용자 화면에서 보낸 팀/좌석 정보 정리
function readUserInfo(body) {
  const teamName = body && typeof body.teamName === 'string' ? body.teamName.slice(0, 60) : '';
  const teamId = body && typeof body.teamId === 'string' ? body.teamId.slice(0, 30) : '';
  const zoneText = body && typeof body.zoneText === 'string' ? body.zoneText.slice(0, 100) : '';
  return { teamName: teamName || '미선택', teamId, zoneText: zoneText || '미입력' };
}

const CATEGORY_LABELS = { paper: '종이', plastic: '플라스틱', can: '캔', general: '일반쓰레기' };

/* ------------------------------
   관리자 로그인 (HTTP 기본 인증)
   서버의 .env에 ADMIN_PASSWORD를 넣으면 /admin 화면과 관리자용 API에 아이디·비밀번호가 필요해짐
   (ADMIN_PASSWORD가 없으면 내 컴퓨터 개발용으로 그대로 열림)
------------------------------ */
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
if (!ADMIN_PASSWORD) {
  console.warn('[주의] ADMIN_PASSWORD가 설정되지 않아 관리자 화면이 비밀번호 없이 열립니다. 서버에 올릴 때는 꼭 설정하세요.');
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function requireAdmin(req, res, next) {
  if (!ADMIN_PASSWORD) return next();
  const [scheme, encoded] = String(req.headers.authorization || '').split(' ');
  if (scheme === 'Basic' && encoded) {
    const decoded = Buffer.from(encoded, 'base64').toString('utf8');
    const sep = decoded.indexOf(':');
    const user = decoded.slice(0, sep);
    const pass = decoded.slice(sep + 1);
    if (sep >= 0 && safeEqual(user, ADMIN_USER) && safeEqual(pass, ADMIN_PASSWORD)) return next();
  }
  res.set('WWW-Authenticate', 'Basic realm="GreenMatch Admin", charset="UTF-8"');
  res.status(401).send('관리자 로그인이 필요합니다.');
}

/* ------------------------------
   AI 분석 요청 횟수 제한 (인터넷에 공개되면 누군가 반복 호출해 OpenAI 요금이 나갈 수 있음)
   같은 접속 주소에서 1분에 20번까지 허용 (정상 사용: 쓰레기 1개당 최대 2번)
------------------------------ */
const ANALYZE_LIMIT = 20;
const analyzeHits = new Map();
function limitAnalyze(req, res, next) {
  const now = Date.now();
  const key = req.ip || 'unknown';
  const hits = (analyzeHits.get(key) || []).filter(t => now - t < 60000);
  if (hits.length >= ANALYZE_LIMIT) {
    return res.status(429).json({ error: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' });
  }
  hits.push(now);
  analyzeHits.set(key, hits);
  next();
}
setInterval(() => {
  const now = Date.now();
  for (const [key, hits] of analyzeHits) {
    if (!hits.some(t => now - t < 60000)) analyzeHits.delete(key);
  }
}, 60000).unref();

// 화면 파일만 공개 (프로젝트 폴더 전체를 공개하면 greenmatch.db, server.js 등을 누구나 내려받을 수 있음)
app.get(['/', '/index.html'], (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
for (const dir of ['css', 'js', 'images', 'data']) {
  app.use(`/${dir}`, express.static(path.join(__dirname, dir)));
}
app.use('/admin', requireAdmin, express.static(path.join(__dirname, 'admin')));

// 카메라에서 전달된 사진을 AI로 분석
app.post('/api/analyze', limitAnalyze, async (req, res) => {
  try {
    const image = req.body && req.body.image;

    if (!image || typeof image !== 'string' || !image.startsWith('data:image/')) {
      return res.status(400).json({ error: '사진 데이터가 없습니다.' });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: '서버에 OpenAI API 키가 설정되어 있지 않습니다.' });
    }

    const response = await openai.responses.create({
      model: 'gpt-4o-mini',
      input: [{
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: `
너는 야구장 분리배출 서비스 그린매치의 사진 분류 AI야.
사진에서 가장 중심이 되는 쓰레기 한 개를 확인하고 아래 네 종류 중 하나로만 분류해.

분류 기준:
- "paper": 종이, 종이컵, 신문지, 종이상자 등 종이류
- "plastic": 투명 PET병, 페트병, 플라스틱 컵·용기 등 플라스틱류
- "can": 알루미늄 캔, 철 캔, 음료수 캔 등 캔류
- "general": 무엇인지 분명히 알아본 물건 중 재활용이 어려운 쓰레기나 오염된 물건 (예: 나무젓가락, 과자 봉지, 휴지, 유리병)

유리병은 분류 대상이 아니야. 유리병이나 위 세 재활용 분류에 해당하지 않는 물건은 "general"로 분류해.

"recognized" 판단 기준:
- 물건이 무엇인지 분명히 알아보고 위 네 종류 중 하나로 자신 있게 분류했으면 true
- 사진이 흐리거나 어둡거나, 물체가 없거나 너무 작거나 가려졌거나, 무엇인지 확신할 수 없으면 false
- 확신이 없을 때 "general"로 대충 분류하지 말고 recognized를 false로 답해

반드시 JSON 객체만 반환해. 마크다운이나 설명은 붙이지 마.
형식:
{
  "recognized": true 또는 false,
  "category": "paper 또는 plastic 또는 can 또는 general",
  "item_name": "사진 속 물건 이름",
  "material": "재질",
  "confidence": "높음 또는 보통 또는 낮음"
}
사진이 흐리거나 물체를 확인할 수 없으면 recognized는 false, category는 "general", confidence는 "낮음"으로 답해.
`
          },
          {
            type: 'input_image',
            image_url: image
          }
        ]
      }]
    });

    const resultText = response.output_text || '';
    const cleanedText = resultText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const result = JSON.parse(cleanedText);

    const allowedCategories = ['paper', 'plastic', 'can', 'general'];
    if (!allowedCategories.includes(result.category)) {
      result.category = 'general';
    }

    // 불분명 판단: AI가 recognized=false라고 하거나 확신도가 '낮음'이면 인식 실패
    // → 사용자 화면에서 자동으로 다시 촬영 (3번 모두 실패하면 직접 선택 화면)
    result.recognized = result.recognized !== false && result.confidence !== '낮음';

    if (!result.recognized) {
      console.log(`AI 인식 불분명 (${Number(req.body.attempt) || 1}번째 촬영):`, result);
      return res.json(result);
    }

    // 인식에 성공했을 때만 DB에 1건 저장 (불분명한 촬영은 기록하지 않음)
    const { teamName, teamId, zoneText } = readUserInfo(req.body);
    const saved = saveRecognition.run(
      String(result.item_name || '이름 미확인'),
      result.category,
      String(result.material || ''),
      String(result.confidence || '보통'),
      teamName,
      teamId,
      zoneText
    );

    result.logId = Number(saved.lastInsertRowid);
    console.log('AI 인식 결과 저장 (분리배출 완료 전, 대기):', result);
    res.json(result);

  } catch (error) {
    console.error('AI 인식 오류:', error);
    res.status(500).json({
      error: 'AI 사진 인식에 실패했습니다. 서버 터미널의 오류 내용을 확인해 주세요.'
    });
  }
});

// AI 인식이 3번 모두 불분명해 사용자가 쓰레기 종류를 직접 고른 경우도 1건으로 저장
app.post('/api/manual-select', (req, res) => {
  try {
    const category = req.body && req.body.category;
    if (!Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, category)) {
      return res.status(400).json({ error: '쓰레기 종류가 올바르지 않습니다.' });
    }
    const { teamName, teamId, zoneText } = readUserInfo(req.body);
    const info = saveRecognition.run('직접 선택', category, CATEGORY_LABELS[category], '직접 선택', teamName, teamId, zoneText);
    // 사용자가 직접 고른 종류를 실제 정답으로 함께 저장
    setActualCategory.run(category, null, info.lastInsertRowid);
    console.log('직접 선택 결과 저장 (분리배출 완료 전, 대기):', category);
    res.json({ ok: true, category, logId: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('직접 선택 저장 오류:', error);
    res.status(500).json({ error: '직접 선택 결과를 저장하지 못했습니다.' });
  }
});

// 사용자 화면에서 '분리배출 완료'를 누르면 1개로 적립 (대기 → 완료)
const completeRecognition = db.prepare(`
  UPDATE recognition_logs SET status = 'completed', completed_at = ?
  WHERE id = ? AND COALESCE(status, 'completed') = 'pending'
`);
app.post('/api/recognition-logs/:id/complete', (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: '기록 번호가 올바르지 않습니다.' });
    const now = new Date();
    const p = n => String(n).padStart(2, '0');
    const completedAt = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())} ${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    const result = completeRecognition.run(completedAt, id);
    // 이미 완료된 기록이면 changes = 0 (중복 적립 방지)
    res.json({ ok: true, id, credited: result.changes > 0 });
  } catch (error) {
    console.error('분리배출 완료 처리 오류:', error);
    res.status(500).json({ error: '분리배출 완료를 저장하지 못했습니다.' });
  }
});

// 데이터 관리 페이지: AI 인식 기록의 실제 정답 수정
const setActualCategory = db.prepare('UPDATE recognition_logs SET actual_category = ?, corrected_at = ? WHERE id = ?');
app.patch('/admin/api/recognition-logs/:id/actual', requireAdmin, (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const actual = req.body && req.body.actual;
    if (!Number.isFinite(id) || !Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, actual)) {
      return res.status(400).json({ error: '수정할 기록이나 정답 종류가 올바르지 않습니다.' });
    }
    const now = new Date();
    const p = n => String(n).padStart(2, '0');
    const correctedAt = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())} ${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    const result = setActualCategory.run(actual, correctedAt, id);
    if (result.changes === 0) return res.status(404).json({ error: '기록을 찾을 수 없습니다.' });
    res.json({ ok: true, id, actual_category: actual, corrected_at: correctedAt });
  } catch (error) {
    console.error('실제 정답 수정 오류:', error);
    res.status(500).json({ error: '실제 정답을 저장하지 못했습니다.' });
  }
});

/* ------------------------------
   당첨자 추첨 결과 (이벤트 관리 → 팀별 통계 '당첨 횟수'와 이벤트 관리 '당첨자 수'에 사용)
------------------------------ */
db.exec(`
  CREATE TABLE IF NOT EXISTS draw_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team_name TEXT NOT NULL,
    team_id TEXT,
    zone_text TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`);
const saveDraw = db.prepare('INSERT INTO draw_results (team_name, team_id, zone_text) VALUES (?, ?, ?)');
const getDrawsByDate = db.prepare('SELECT id, team_name, team_id, zone_text, created_at FROM draw_results WHERE date(created_at) = ? ORDER BY id DESC');
const getDrawsBetween = db.prepare('SELECT id, team_name, team_id, zone_text, created_at FROM draw_results WHERE date(created_at) BETWEEN ? AND ? ORDER BY id DESC');

// 추첨할 때마다 당첨자 1명 저장
app.post('/admin/api/draws', requireAdmin, (req, res) => {
  try {
    const { teamName, teamId, zoneText } = readUserInfo(req.body);
    const info = saveDraw.run(teamName, TEAM_ID_ALIAS[teamId] || teamId || TEAM_ID_BY_NAME[teamName] || '', zoneText);
    res.json({ ok: true, id: Number(info.lastInsertRowid) });
  } catch (error) {
    console.error('추첨 결과 저장 오류:', error);
    res.status(500).json({ error: '추첨 결과를 저장하지 못했습니다.' });
  }
});

// 날짜(date) 또는 기간(from~to)의 추첨 결과 조회
app.get('/admin/api/draws', requireAdmin, (req, res) => {
  try {
    const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
    let rows;
    if (isDate(req.query.date)) rows = getDrawsByDate.all(req.query.date);
    else if (isDate(req.query.from) && isDate(req.query.to)) rows = getDrawsBetween.all(req.query.from, req.query.to);
    else return res.status(400).json({ error: 'date 또는 from/to 날짜가 필요합니다.' });
    res.json(rows.map(r => ({ ...r, team_id: TEAM_ID_ALIAS[r.team_id] || r.team_id || TEAM_ID_BY_NAME[r.team_name] || '' })));
  } catch (error) {
    console.error('추첨 결과 조회 오류:', error);
    res.status(500).json({ error: '추첨 결과를 불러오지 못했습니다.' });
  }
});

// 관리자 페이지에서 최근 AI 인식 기록 조회
app.get('/admin/api/recognition-logs', requireAdmin, (req, res) => {
  try {
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 500)
      : 100;
    const date = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : null;
    const includePending = req.query.include_pending === '1';
    const rows = includePending
      ? (date ? getAllRecognitionLogsByDate.all(date, limit) : getAllRecognitionLogs.all(limit))
      : (date ? getRecognitionLogsByDate.all(date, limit) : getRecognitionLogs.all(limit));
    res.json(rows.map(normalizeLog));
  } catch (error) {
    console.error('인식 기록 조회 오류:', error);
    res.status(500).json({ error: '인식 기록을 불러오지 못했습니다.' });
  }
});

// 127.0.0.1에서만 열어 외부 직접 접속을 막음 (카페24 서버에서는 nginx가 HTTPS로 받아 이쪽으로 전달)
const HOST = process.env.HOST || '127.0.0.1';
app.listen(PORT, HOST, () => {
  console.log(`그린매치 서버 실행: http://localhost:${PORT} (관리자 화면: /admin/)`);
});
