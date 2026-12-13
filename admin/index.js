/**
 * GREEN MATCH - 야구장 팀 대항형 스마트 분리수거함
 * 관리자 대시보드 & 팀별 통계 스크립트 (admin.js)
 */

// 구단 정보 (로고·색상). 경기마다 홈/원정 팀 카드, 차트, 기록 표에 사용
const TEAM_META = {
  hanwha:  { name: '한화 이글스',   logo: '../images/hanwha.png',  color: '#f37321', soft: '#fff7ed', border: '#fed7aa' },
  lotte:   { name: '롯데 자이언츠', logo: '../images/lotte.png',   color: '#1d4ed8', soft: '#f8fafc', border: '#e2e8f0' },
  lg:      { name: 'LG 트윈스',     logo: '../images/lg.png',      color: '#c30452', soft: '#fdf2f8', border: '#fbcfe8' },
  samsung: { name: '삼성 라이온즈', logo: '../images/samsung.png', color: '#074ca1', soft: '#eff6ff', border: '#bfdbfe' },
  kia:     { name: 'KIA 타이거즈',  logo: '../images/kia.png',     color: '#ea0029', soft: '#fef2f2', border: '#fecaca' },
  doosan:  { name: '두산 베어스',   logo: '../images/doosan.png',  color: '#131230', soft: '#f8fafc', border: '#e2e8f0' },
  ssg:     { name: 'SSG 랜더스',    logo: '../images/ssg.png',     color: '#ce0e2d', soft: '#fef2f2', border: '#fecaca' },
  nc:      { name: 'NC 다이노스',   logo: '../images/nc.png',      color: '#315288', soft: '#eff6ff', border: '#bfdbfe' },
  kt:      { name: 'KT 위즈',       logo: '../images/kt.png',      color: '#000000', soft: '#f8fafc', border: '#e2e8f0' },
  kiwoom:  { name: '키움 히어로즈', logo: '../images/kiwoom.png',  color: '#820024', soft: '#fdf2f8', border: '#fbcfe8' }
};
const TEAM_ID_ALIAS = { eagles: 'hanwha', giants: 'lotte' };

function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
function shiftDateStr(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}
const TODAY_STR = getTodayStr();

// 경기 데이터베이스 (일자별 상세 데이터)
// homeId / awayId가 없으면 한화(홈) vs 롯데(원정)으로 간주. hanwha* = 홈팀 값, lotte* = 원정팀 값
const GAME_DATABASE = {
  // 시연용 임의 데이터: 두산 베어스 vs SSG 랜더스
  '2026-12-01': {
    hasGame: true,
    startTime: '오후 6시 30분',
    dayOfWeek: '화',
    homeId: 'doosan',
    awayId: 'ssg',
    homeTeam: '두산 베어스',
    awayTeam: 'SSG 랜더스',
    hanwhaTotal: '1,294',
    hanwhaDiff: '+176',
    lotteTotal: '1,358',
    lotteDiff: '+231',
    overallTotal: '2,652',
    overallDiff: '+407',
    participants: '491',
    participantsDiff: '+77',
    homeWins: 5,   // 당첨 횟수 (시연용 임의 데이터)
    awayWins: 7,
    trendLabels: ['오후 6:00', '오후 6:30', '오후 7:00', '오후 7:30', '오후 8:00', '오후 8:30', '오후 9:00'],
    hanwhaTrend: [0, 164, 398, 655, 902, 1118, 1294],
    lotteTrend: [0, 191, 437, 702, 958, 1182, 1358],
    categories: {
      plastic: { count: 1087, percent: 41.0 },
      can: { count: 716, percent: 27.0 },
      paper: { count: 637, percent: 24.0 },
      glass: { count: 0, percent: 0 },
      trash: { count: 212, percent: 8.0 }
    },
    records: [
      { time: '2026.12.01 21:12', team: 'ssg', teamName: 'SSG 랜더스', item: 'plastic', itemName: '플라스틱', qty: '8개', zone: '215구역 4열 9번' },
      { time: '2026.12.01 20:57', team: 'doosan', teamName: '두산 베어스', item: 'can', itemName: '캔', qty: '5개', zone: '112구역 6열 3번' },
      { time: '2026.12.01 20:41', team: 'ssg', teamName: 'SSG 랜더스', item: 'paper', itemName: '종이', qty: '6개', zone: '209구역 11열 15번' },
      { time: '2026.12.01 20:25', team: 'doosan', teamName: '두산 베어스', item: 'plastic', itemName: '플라스틱', qty: '9개', zone: '107구역 2열 18번' },
      { time: '2026.12.01 20:08', team: 'ssg', teamName: 'SSG 랜더스', item: 'general', itemName: '일반쓰레기', qty: '3개', zone: '203구역 8열 6번' },
      { time: '2026.12.01 19:51', team: 'doosan', teamName: '두산 베어스', item: 'paper', itemName: '종이', qty: '7개', zone: '115구역 9열 1번' },
      { time: '2026.12.01 19:36', team: 'ssg', teamName: 'SSG 랜더스', item: 'can', itemName: '캔', qty: '6개', zone: '211구역 5열 12번' },
      { time: '2026.12.01 19:20', team: 'doosan', teamName: '두산 베어스', item: 'general', itemName: '일반쓰레기', qty: '2개', zone: '104구역 13열 20번' },
      { time: '2026.12.01 19:03', team: 'ssg', teamName: 'SSG 랜더스', item: 'plastic', itemName: '플라스틱', qty: '10개', zone: '206구역 1열 7번' },
      { time: '2026.12.01 18:47', team: 'doosan', teamName: '두산 베어스', item: 'can', itemName: '캔', qty: '4개', zone: '109구역 7열 11번' }
    ]
  },
  // 한화 이글스 vs 롯데 자이언츠: 모든 수치 0에서 시작
  // 사용자 화면에서 쓰레기를 인식할 때마다 그날의 실제 기록으로 1개씩 늘어남 (live)
  '2026-12-02': {
    hasGame: true,
    live: true,
    startTime: '오후 6시 30분',
    chartStartMinutes: 18 * 60, // 누적 추이 차트 시작 시각 (오후 6:00)
    dayOfWeek: '수',
    homeId: 'hanwha',
    awayId: 'lotte',
    homeTeam: '한화 이글스',
    awayTeam: '롯데 자이언츠',
    hanwhaTotal: '0',
    hanwhaDiff: '+0',
    lotteTotal: '0',
    lotteDiff: '+0',
    overallTotal: '0',
    overallDiff: '+0',
    participants: '0',
    participantsDiff: '+0',
    trendLabels: [],
    hanwhaTrend: [],
    lotteTrend: [],
    categories: {
      plastic: { count: 0, percent: 0 },
      can: { count: 0, percent: 0 },
      paper: { count: 0, percent: 0 },
      glass: { count: 0, percent: 0 },
      trash: { count: 0, percent: 0 }
    },
    records: []
  },
  // 시연용 임의 데이터: NC 다이노스 vs KT 위즈
  '2026-11-28': {
    hasGame: true,
    startTime: '오후 6시 30분',
    dayOfWeek: '토',
    homeId: 'nc',
    awayId: 'kt',
    homeTeam: 'NC 다이노스',
    awayTeam: 'KT 위즈',
    hanwhaTotal: '1,318',
    hanwhaDiff: '+197',
    lotteTotal: '1,241',
    lotteDiff: '+183',
    overallTotal: '2,559',
    overallDiff: '+380',
    participants: '479',
    participantsDiff: '+74',
    homeWins: 7,   // 당첨 횟수 (시연용 임의 데이터)
    awayWins: 6,
    trendLabels: ['오후 6:00', '오후 6:30', '오후 7:00', '오후 7:30', '오후 8:00', '오후 8:30', '오후 9:00'],
    hanwhaTrend: [0, 172, 421, 688, 941, 1137, 1318],
    lotteTrend: [0, 165, 398, 642, 879, 1067, 1241],
    categories: {
      plastic: { count: 1049, percent: 41.0 },
      can: { count: 717, percent: 28.0 },
      paper: { count: 589, percent: 23.0 },
      glass: { count: 0, percent: 0 },
      trash: { count: 204, percent: 8.0 }
    },
    records: [
      { time: '2026.11.28 21:15', team: 'kt', teamName: 'KT 위즈', item: 'plastic', itemName: '플라스틱', qty: '9개', zone: '214구역 5열 10번' },
      { time: '2026.11.28 20:58', team: 'nc', teamName: 'NC 다이노스', item: 'can', itemName: '캔', qty: '6개', zone: '113구역 4열 7번' },
      { time: '2026.11.28 20:40', team: 'kt', teamName: 'KT 위즈', item: 'paper', itemName: '종이', qty: '5개', zone: '206구역 8열 16번' },
      { time: '2026.11.28 20:22', team: 'nc', teamName: 'NC 다이노스', item: 'plastic', itemName: '플라스틱', qty: '11개', zone: '109구역 12열 3번' },
      { time: '2026.11.28 20:05', team: 'kt', teamName: 'KT 위즈', item: 'general', itemName: '일반쓰레기', qty: '2개', zone: '202구역 2열 9번' },
      { time: '2026.11.28 19:49', team: 'nc', teamName: 'NC 다이노스', item: 'paper', itemName: '종이', qty: '7개', zone: '116구역 6열 14번' },
      { time: '2026.11.28 19:31', team: 'kt', teamName: 'KT 위즈', item: 'can', itemName: '캔', qty: '8개', zone: '211구역 10열 5번' },
      { time: '2026.11.28 19:14', team: 'nc', teamName: 'NC 다이노스', item: 'general', itemName: '일반쓰레기', qty: '3개', zone: '105구역 9열 18번' },
      { time: '2026.11.28 18:58', team: 'kt', teamName: 'KT 위즈', item: 'plastic', itemName: '플라스틱', qty: '7개', zone: '208구역 3열 12번' },
      { time: '2026.11.28 18:41', team: 'nc', teamName: 'NC 다이노스', item: 'can', itemName: '캔', qty: '5개', zone: '101구역 7열 2번' }
    ]
  },
  // 시연용 임의 데이터: KIA 타이거즈 vs 키움 히어로즈
  '2026-11-29': {
    hasGame: true,
    startTime: '오후 6시 30분',
    dayOfWeek: '일',
    homeId: 'kia',
    awayId: 'kiwoom',
    homeTeam: 'KIA 타이거즈',
    awayTeam: '키움 히어로즈',
    hanwhaTotal: '1,472',
    hanwhaDiff: '+248',
    lotteTotal: '1,103',
    lotteDiff: '+162',
    overallTotal: '2,575',
    overallDiff: '+410',
    participants: '473',
    participantsDiff: '+69',
    homeWins: 8,   // 당첨 횟수 (시연용 임의 데이터)
    awayWins: 4,
    trendLabels: ['오후 6:00', '오후 6:30', '오후 7:00', '오후 7:30', '오후 8:00', '오후 8:30', '오후 9:00'],
    hanwhaTrend: [0, 203, 488, 779, 1041, 1263, 1472],
    lotteTrend: [0, 142, 351, 569, 781, 951, 1103],
    categories: {
      plastic: { count: 1056, percent: 41.0 },
      can: { count: 721, percent: 28.0 },
      paper: { count: 567, percent: 22.0 },
      glass: { count: 0, percent: 0 },
      trash: { count: 231, percent: 9.0 }
    },
    records: [
      { time: '2026.11.29 21:18', team: 'kiwoom', teamName: '키움 히어로즈', item: 'paper', itemName: '종이', qty: '5개', zone: '218구역 3열 6번' },
      { time: '2026.11.29 21:02', team: 'kia', teamName: 'KIA 타이거즈', item: 'plastic', itemName: '플라스틱', qty: '11개', zone: '121구역 10열 4번' },
      { time: '2026.11.29 20:44', team: 'kiwoom', teamName: '키움 히어로즈', item: 'can', itemName: '캔', qty: '7개', zone: '204구역 12열 17번' },
      { time: '2026.11.29 20:29', team: 'kia', teamName: 'KIA 타이거즈', item: 'general', itemName: '일반쓰레기', qty: '3개', zone: '117구역 5열 9번' },
      { time: '2026.11.29 20:13', team: 'kiwoom', teamName: '키움 히어로즈', item: 'plastic', itemName: '플라스틱', qty: '8개', zone: '212구역 6열 2번' },
      { time: '2026.11.29 19:58', team: 'kia', teamName: 'KIA 타이거즈', item: 'can', itemName: '캔', qty: '9개', zone: '103구역 14열 13번' },
      { time: '2026.11.29 19:42', team: 'kiwoom', teamName: '키움 히어로즈', item: 'general', itemName: '일반쓰레기', qty: '2개', zone: '207구역 9열 21번' },
      { time: '2026.11.29 19:27', team: 'kia', teamName: 'KIA 타이거즈', item: 'paper', itemName: '종이', qty: '6개', zone: '111구역 2열 8번' },
      { time: '2026.11.29 19:10', team: 'kiwoom', teamName: '키움 히어로즈', item: 'plastic', itemName: '플라스틱', qty: '7개', zone: '201구역 4열 14번' },
      { time: '2026.11.29 18:54', team: 'kia', teamName: 'KIA 타이거즈', item: 'plastic', itemName: '플라스틱', qty: '12개', zone: '106구역 8열 5번' }
    ]
  },
  // 시연용 임의 데이터: LG 트윈스 vs 삼성 라이온즈
  '2026-11-30': {
    hasGame: true,
    startTime: '오후 6시 30분',
    dayOfWeek: '월',
    homeId: 'lg',
    awayId: 'samsung',
    homeTeam: 'LG 트윈스',
    awayTeam: '삼성 라이온즈',
    hanwhaTotal: '1,386',
    hanwhaDiff: '+214',
    lotteTotal: '1,172',
    lotteDiff: '+189',
    overallTotal: '2,558',
    overallDiff: '+403',
    participants: '468',
    participantsDiff: '+82',
    homeWins: 6,   // 당첨 횟수 (시연용 임의 데이터)
    awayWins: 5,
    trendLabels: ['오후 6:00', '오후 6:30', '오후 7:00', '오후 7:30', '오후 8:00', '오후 8:30', '오후 9:00'],
    hanwhaTrend: [0, 186, 452, 731, 978, 1172, 1386],
    lotteTrend: [0, 158, 377, 612, 824, 983, 1172],
    categories: {
      plastic: { count: 1024, percent: 40.0 },
      can: { count: 742, percent: 29.0 },
      paper: { count: 588, percent: 23.0 },
      glass: { count: 0, percent: 0 },
      trash: { count: 204, percent: 8.0 }
    },
    records: [
      { time: '2026.11.30 21:06', team: 'samsung', teamName: '삼성 라이온즈', item: 'plastic', itemName: '플라스틱', qty: '6개', zone: '203구역 12열 3번' },
      { time: '2026.11.30 20:49', team: 'lg', teamName: 'LG 트윈스', item: 'can', itemName: '캔', qty: '4개', zone: '108구역 11열 9번' },
      { time: '2026.11.30 20:31', team: 'samsung', teamName: '삼성 라이온즈', item: 'paper', itemName: '종이', qty: '7개', zone: '210구역 3열 14번' },
      { time: '2026.11.30 20:16', team: 'lg', teamName: 'LG 트윈스', item: 'general', itemName: '일반쓰레기', qty: '2개', zone: '102구역 8열 7번' },
      { time: '2026.11.30 20:02', team: 'samsung', teamName: '삼성 라이온즈', item: 'plastic', itemName: '플라스틱', qty: '9개', zone: '205구역 6열 19번' },
      { time: '2026.11.30 19:47', team: 'lg', teamName: 'LG 트윈스', item: 'paper', itemName: '종이', qty: '5개', zone: '110구역 10열 2번' },
      { time: '2026.11.30 19:33', team: 'samsung', teamName: '삼성 라이온즈', item: 'can', itemName: '캔', qty: '8개', zone: '207구역 4열 11번' },
      { time: '2026.11.30 19:18', team: 'lg', teamName: 'LG 트윈스', item: 'plastic', itemName: '플라스틱', qty: '10개', zone: '105구역 2열 5번' },
      { time: '2026.11.30 19:05', team: 'samsung', teamName: '삼성 라이온즈', item: 'general', itemName: '일반쓰레기', qty: '3개', zone: '212구역 9열 16번' },
      { time: '2026.11.30 18:52', team: 'lg', teamName: 'LG 트윈스', item: 'can', itemName: '캔', qty: '6개', zone: '103구역 7열 4번' },
      { time: '2026.11.30 18:41', team: 'samsung', teamName: '삼성 라이온즈', item: 'paper', itemName: '종이', qty: '4개', zone: '208구역 5열 8번' },
      { time: '2026.11.30 18:34', team: 'lg', teamName: 'LG 트윈스', item: 'plastic', itemName: '플라스틱', qty: '7개', zone: '101구역 3열 12번' }
    ]
  },
  '2025-07-25': {
    hasGame: true,
    startTime: '오후 2시',
    dayOfWeek: '금',
    homeTeam: '한화 이글스',
    awayTeam: '롯데 자이언츠',
    hanwhaTotal: '1,248',
    hanwhaDiff: '+320',
    lotteTotal: '952',
    lotteDiff: '+187',
    overallTotal: '2,200',
    overallDiff: '+507',
    participants: '412',
    participantsDiff: '+96',
    trendLabels: ['오후 1:30', '오후 2:00', '오후 2:30', '오후 3:00', '오후 3:30', '오후 4:00', '오후 4:30'],
    hanwhaTrend: [0, 210, 480, 760, 980, 1150, 1248],
    lotteTrend: [0, 150, 340, 530, 700, 850, 952],
    categories: {
      plastic: { count: 932, percent: 93.2 },
      can: { count: 688, percent: 68.8 },
      paper: { count: 421, percent: 42.1 },
      glass: { count: 198, percent: 19.8 },
      trash: { count: 61, percent: 6.1 }
    },
    records: [
      { time: '2025.07.25 14:21', team: 'hanwha', teamName: '한화 이글스', item: 'plastic', itemName: '플라스틱', qty: '10개', zone: '101구역 5열 12번' },
      { time: '2025.07.25 14:18', team: 'lotte', teamName: '롯데 자이언츠', item: 'can', itemName: '캔', qty: '5개', zone: '103구역 8열 4번' },
      { time: '2025.07.25 14:15', team: 'hanwha', teamName: '한화 이글스', item: 'paper', itemName: '종이', qty: '8개', zone: '204구역 12열 19번' },
      { time: '2025.07.25 14:12', team: 'lotte', teamName: '롯데 자이언츠', item: 'glass', itemName: '유리', qty: '3개', zone: '105구역 3열 7번' },
      { time: '2025.07.25 14:10', team: 'hanwha', teamName: '한화 이글스', item: 'trash', itemName: '일반쓰레기', qty: '2개', zone: '202구역 15열 22번' }
    ]
  },
  '2025-07-24': {
    hasGame: true,
    startTime: '오후 2시',
    dayOfWeek: '목',
    homeTeam: '한화 이글스',
    awayTeam: '롯데 자이언츠',
    hanwhaTotal: '1,120',
    hanwhaDiff: '+280',
    lotteTotal: '870',
    lotteDiff: '+140',
    overallTotal: '1,990',
    overallDiff: '+420',
    participants: '380',
    participantsDiff: '+75',
    trendLabels: ['오후 1:30', '오후 2:00', '오후 2:30', '오후 3:00', '오후 3:30', '오후 4:00', '오후 4:30'],
    hanwhaTrend: [0, 190, 420, 680, 890, 1030, 1120],
    lotteTrend: [0, 130, 290, 460, 620, 760, 870],
    categories: {
      plastic: { count: 840, percent: 84.0 },
      can: { count: 610, percent: 61.0 },
      paper: { count: 380, percent: 38.0 },
      glass: { count: 170, percent: 17.0 },
      trash: { count: 50, percent: 5.0 }
    },
    records: [
      { time: '2025.07.24 18:40', team: 'hanwha', teamName: '한화 이글스', item: 'plastic', itemName: '플라스틱', qty: '8개', zone: '108구역 2열 9번' },
      { time: '2025.07.24 18:25', team: 'lotte', teamName: '롯데 자이언츠', item: 'can', itemName: '캔', qty: '6개', zone: '210구역 6열 15번' }
    ]
  },
  '2025-07-23': {
    hasGame: true,
    startTime: '오후 2시',
    dayOfWeek: '수',
    homeTeam: '한화 이글스',
    awayTeam: '롯데 자이언츠',
    hanwhaTotal: '980',
    hanwhaDiff: '+210',
    lotteTotal: '740',
    lotteDiff: '+115',
    overallTotal: '1,720',
    overallDiff: '+325',
    participants: '330',
    participantsDiff: '+60',
    trendLabels: ['오후 1:30', '오후 2:00', '오후 2:30', '오후 3:00', '오후 3:30', '오후 4:00', '오후 4:30'],
    hanwhaTrend: [0, 170, 380, 590, 770, 900, 980],
    lotteTrend: [0, 120, 250, 400, 540, 650, 740],
    categories: {
      plastic: { count: 720, percent: 72.0 },
      can: { count: 530, percent: 53.0 },
      paper: { count: 320, percent: 32.0 },
      glass: { count: 140, percent: 14.0 },
      trash: { count: 40, percent: 4.0 }
    },
    records: [
      { time: '2025.07.23 19:10', team: 'hanwha', teamName: '한화 이글스', item: 'plastic', itemName: '플라스틱', qty: '6개', zone: '102구역 10열 3번' }
    ]
  }
};

// 오늘 경기: 한화 이글스 vs 롯데 자이언츠 (12월 2일과 같은 방식, 0개에서 시작해 실제 기록으로 증가)
if (!GAME_DATABASE[TODAY_STR]) {
  const [ty, tm, td] = TODAY_STR.split('-').map(Number);
  GAME_DATABASE[TODAY_STR] = {
    ...JSON.parse(JSON.stringify(GAME_DATABASE['2026-12-02'])),
    dayOfWeek: ['일', '월', '화', '수', '목', '금', '토'][new Date(ty, tm - 1, td).getDay()]
  };
}

let selectedDateStr = TODAY_STR;
let calYear = Number(TODAY_STR.slice(0, 4));
let calMonth = Number(TODAY_STR.slice(5, 7)) - 1; // 0-indexed

let cumulativeTrendChartInstance = null;
let teamTrendChartInstance = null;
let isRecordsExpanded = false;

// 최근 분리배출 기록 표 상태
// dbRecords: 사용자 화면(분리배출 키오스크)에서 저장된 실제 기록, 없으면 예시 기록 사용
const RECORDS_PREVIEW_COUNT = 5;
let dbRecords = [];
let recordsRequestSeq = 0;

document.addEventListener('DOMContentLoaded', () => {
  // 1. 대시보드 누적 추이 차트 초기화 (시안 1:1 수치 표기)
  initCumulativeTrendChart();

  // 2. 뷰 전환 및 사이드바 이벤트
  setupViewNavigation();

  // 3. 달력 모달 이벤트
  setupCalendarEvents();

  // 4. 대시보드 액션 (새로고침, 엑셀 다운로드, 전체 기록 토글)
  setupDashboardActions();

  // 5. 팀별 통계 상호작용 (팀 필터, 기간 토글, 순위 정렬)
  setupTeamStatsInteractions();

  // 6. 참여·이벤트 관리 & 사용자 관리 상호작용
  setupEngagementEvents();
  setupUsersManagementInteractions();
  setupTrashBinsInteractions();
  setupDataMgmtInteractions();

  // 7. 초기 렌더링 (오늘 날짜 기준)
  updateDateLabels(selectedDateStr);
  updateDashboard(selectedDateStr);

  // 사용자 화면에서 새로 분리배출하면 표에 바로 반영되도록 주기적으로 갱신
  setInterval(() => loadRecordsForDate(selectedDateStr, { silent: true }), 5000);
});

/**
 * 1. 대시보드: 팀별 누적 분리배출 추이 Chart.js (한화 1,248 / 롯데 952 라벨 렌더링)
 */
function initCumulativeTrendChart() {
  const ctx = document.getElementById('cumulativeTrendChart');
  if (!ctx) return;

  const endpointLabelPlugin = {
    id: 'endpointLabelPlugin',
    afterDatasetsDraw(chart) {
      if (!GAME_DATABASE[selectedDateStr] || !GAME_DATABASE[selectedDateStr].hasGame) {
        return;
      }

      const { ctx } = chart;
      chart.data.datasets.forEach((dataset, datasetIndex) => {
        const meta = chart.getDatasetMeta(datasetIndex);
        if (!meta.hidden && dataset.data.length > 0) {
          const lastIndex = dataset.data.length - 1;
          const point = meta.data[lastIndex];
          const val = dataset.data[lastIndex];

          if (point && typeof point.x === 'number' && typeof point.y === 'number') {
            ctx.save();
            ctx.font = 'bold 12px Pretendard, sans-serif';
            ctx.fillStyle = dataset.borderColor;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(` ${val.toLocaleString()}`, point.x + 8, point.y);
            ctx.restore();
          }
        }
      });
    }
  };

  cumulativeTrendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['오후 1:30', '오후 2:00', '오후 2:30', '오후 3:00', '오후 3:30', '오후 4:00', '오후 4:30'],
      datasets: [
        {
          label: '한화 이글스',
          data: [0, 210, 480, 760, 980, 1150, 1248],
          borderColor: '#f97316',
          backgroundColor: '#f97316',
          borderWidth: 2.2,
          pointBackgroundColor: '#f97316',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          pointRadius: 4.5,
          pointHoverRadius: 6.5,
          tension: 0.1,
          fill: false
        },
        {
          label: '롯데 자이언츠',
          data: [0, 150, 340, 530, 700, 850, 952],
          borderColor: '#1d4ed8',
          backgroundColor: '#1d4ed8',
          borderWidth: 2.2,
          pointBackgroundColor: '#1d4ed8',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          pointRadius: 4.5,
          pointHoverRadius: 6.5,
          tension: 0.1,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 16, right: 48, bottom: 6, left: 4 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#111827',
          titleFont: { family: 'Pretendard', size: 12, weight: 'bold' },
          bodyFont: { family: 'Pretendard', size: 12 },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(context) {
              return ` ${context.dataset.label}: ${context.parsed.y.toLocaleString()}개`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: { font: { family: 'Pretendard', size: 11.5 }, color: '#64748b' }
        },
        y: {
          min: 0,
          max: 2000,
          ticks: {
            stepSize: 500,
            font: { family: 'Pretendard', size: 11.5 },
            color: '#94a3b8',
            callback: function(value) {
              return value === 0 ? '0' : value.toLocaleString();
            }
          },
          grid: { color: '#f1f5f9', drawBorder: false }
        }
      }
    },
    plugins: [endpointLabelPlugin]
  });
}

/**
 * 2. 팀별 통계: 분리수거 실적 추이 라인 차트 (5개 구단 종단 뱃지 렌더링)
 */
function initTeamTrendChart() {
  const ctx = document.getElementById('teamTrendChart');
  if (!ctx) return;

  if (teamTrendChartInstance) {
    teamTrendChartInstance.resize();
    return;
  }

  const endpointBadgePlugin = {
    id: 'teamEndpointBadgePlugin',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      const badgeData = [
        { text: '92.4%', color: '#f97316' }, // 한화
        { text: '89.7%', color: '#1d4ed8' }, // 롯데
        { text: '85.1%', color: '#312e81' }, // 두산
        { text: '88.9%', color: '#dc2626' }, // KIA
        { text: '87.3%', color: '#0284c7' }  // 삼성
      ];

      chart.data.datasets.forEach((dataset, idx) => {
        const meta = chart.getDatasetMeta(idx);
        if (!meta.hidden && dataset.data.length > 0) {
          const lastIndex = dataset.data.length - 1;
          const point = meta.data[lastIndex];
          const info = badgeData[idx];

          if (point && info) {
            ctx.save();
            const badgeW = 48;
            const badgeH = 19;
            const badgeX = point.x + 8;
            const badgeY = point.y - badgeH / 2;
            const radius = 9.5;

            ctx.fillStyle = info.color;
            ctx.beginPath();
            ctx.roundRect(badgeX, badgeY, badgeW, badgeH, radius);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px Pretendard, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(info.text, badgeX + badgeW / 2, badgeY + badgeH / 2);
            ctx.restore();
          }
        }
      });
    }
  };

  teamTrendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['오후 1:30', '오후 2:00', '오후 2:30', '오후 3:00', '오후 3:30', '오후 4:00', '오후 4:30'],
      datasets: [
        {
          label: '한화 이글스',
          data: [55.2, 73.1, 83.5, 87.8, 92.0, 93.5, 92.4],
          borderColor: '#f97316',
          backgroundColor: '#f97316',
          borderWidth: 2.2,
          pointRadius: 4,
          pointBackgroundColor: '#f97316',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          tension: 0.25,
          fill: false
        },
        {
          label: '롯데 자이언츠',
          data: [46.0, 60.5, 73.0, 78.5, 83.0, 87.5, 89.7],
          borderColor: '#1d4ed8',
          backgroundColor: '#1d4ed8',
          borderWidth: 2.2,
          pointRadius: 4,
          pointBackgroundColor: '#1d4ed8',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          tension: 0.25,
          fill: false
        },
        {
          label: '두산 베어스',
          data: [45.5, 54.0, 67.2, 72.8, 77.0, 81.5, 85.1],
          borderColor: '#312e81',
          backgroundColor: '#312e81',
          borderWidth: 2.2,
          pointRadius: 4,
          pointBackgroundColor: '#312e81',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          tension: 0.25,
          fill: false
        },
        {
          label: 'KIA 타이거즈',
          data: [48.5, 64.0, 75.8, 81.2, 85.0, 88.0, 88.9],
          borderColor: '#dc2626',
          backgroundColor: '#dc2626',
          borderWidth: 2.2,
          pointRadius: 4,
          pointBackgroundColor: '#dc2626',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          tension: 0.25,
          fill: false
        },
        {
          label: '삼성 라이온즈',
          data: [44.0, 62.0, 70.5, 77.0, 82.5, 86.0, 87.3],
          borderColor: '#0284c7',
          backgroundColor: '#0284c7',
          borderWidth: 2.2,
          pointRadius: 4,
          pointBackgroundColor: '#0284c7',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          tension: 0.25,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 20, right: 65, bottom: 6, left: 6 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#111827',
          titleFont: { family: 'Pretendard', size: 12, weight: 'bold' },
          bodyFont: { family: 'Pretendard', size: 12 },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(context) {
              return ` ${context.dataset.label}: ${context.parsed.y}%`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: { font: { family: 'Pretendard', size: 11.5 }, color: '#64748b' }
        },
        y: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 20,
            font: { family: 'Pretendard', size: 11.5 },
            color: '#94a3b8',
            callback: function(value) { return `${value}%`; }
          },
          grid: { color: '#f1f5f9', drawBorder: false }
        }
      }
    },
    plugins: [endpointBadgePlugin]
  });
}

/**
 * 3. 뷰 전환 (대시보드 <-> 팀별 통계 <-> 참여·이벤트 관리)
 */
function setupViewNavigation() {
  const topNavItems = document.querySelectorAll('.nav-list > .nav-item');
  const subNavItems = document.querySelectorAll('.nav-sub-list .nav-sub-item');
  const viewDashboard = document.getElementById('view-dashboard');
  const viewTeamStats = document.getElementById('view-team-stats');
  const viewEngagement = document.getElementById('view-engagement');
  const viewTrashBins = document.getElementById('view-trash-bins');
  const viewDataMgmt = document.getElementById('view-data-mgmt');
  const navEngagementGroup = document.getElementById('navEngagementGroup');

  // 사이드바 대메뉴 클릭 처리
  topNavItems.forEach(item => {
    const link = item.querySelector('.nav-link');
    if (!link) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = item.getAttribute('data-target');

      if (target === 'dashboard') {
        setActiveTopMenu(item);
        showView('dashboard');
      } else if (target === 'team-stats') {
        setActiveTopMenu(item);
        showView('team-stats');
        setTimeout(() => { initTeamTrendChart(); }, 50);
      } else if (target === 'data-mgmt') {
        setActiveTopMenu(item);
        showView('data-mgmt');
      } else if (target === 'trash-bins') {
        setActiveTopMenu(item);
        showView('trash-bins');
      } else if (target === 'engagement') {
        // 참여·이벤트 관리 클릭 시: 기본적으로 '사용자 관리' 서브뷰 열기
        setActiveTopMenu(item);
        showView('engagement');
        switchEngagementSubtab('users');
      } else {
        const title = item.querySelector('span')?.textContent || '';
        showToast(`'${title}' 메뉴는 현재 준비 중입니다.`);
      }
    });
  });

  // 좌측 상단 로고 클릭 시 대시보드로 이동
  const brandLogo = document.getElementById('brandLogo');
  const dashboardNavItem = document.querySelector('.nav-list > .nav-item[data-target="dashboard"]');
  if (brandLogo && dashboardNavItem) {
    const goDashboard = () => dashboardNavItem.querySelector('.nav-link').click();
    brandLogo.addEventListener('click', goDashboard);
    brandLogo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goDashboard(); }
    });
  }

  // 사이드바 서브메뉴(사용자 관리, 이벤트 관리) 클릭 처리
  subNavItems.forEach(subItem => {
    subItem.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const subtarget = subItem.getAttribute('data-subtarget');
      
      // 상위 그룹 활성화
      if (navEngagementGroup) {
        topNavItems.forEach(n => n.classList.remove('active'));
        navEngagementGroup.classList.add('active');
      }

      showView('engagement');
      switchEngagementSubtab(subtarget);
    });
  });

  // 뷰 표시 헬퍼 함수
  function showView(viewName) {
    if (viewDashboard) {
      viewDashboard.style.display = viewName === 'dashboard' ? 'block' : 'none';
      if (viewName === 'dashboard') {
        viewDashboard.classList.add('active');
        if (cumulativeTrendChartInstance) cumulativeTrendChartInstance.resize();
      } else {
        viewDashboard.classList.remove('active');
      }
    }

    if (viewTeamStats) {
      viewTeamStats.style.display = viewName === 'team-stats' ? 'block' : 'none';
      if (viewName === 'team-stats') {
        viewTeamStats.classList.add('active');
      } else {
        viewTeamStats.classList.remove('active');
      }
    }

    if (viewEngagement) {
      viewEngagement.style.display = viewName === 'engagement' ? 'block' : 'none';
      if (viewName === 'engagement') {
        viewEngagement.classList.add('active');
      } else {
        viewEngagement.classList.remove('active');
      }
    }

    if (viewDataMgmt) {
      viewDataMgmt.style.display = viewName === 'data-mgmt' ? 'block' : 'none';
      if (viewName === 'data-mgmt') {
        viewDataMgmt.classList.add('active');
      } else {
        viewDataMgmt.classList.remove('active');
      }
    }

    if (viewTrashBins) {
      viewTrashBins.style.display = viewName === 'trash-bins' ? 'block' : 'none';
      if (viewName === 'trash-bins') {
        viewTrashBins.classList.add('active');
      } else {
        viewTrashBins.classList.remove('active');
      }
    }
  }

  function setActiveTopMenu(activeItem) {
    topNavItems.forEach(n => {
      n.classList.remove('active');
      // 참여·이벤트 관리 그룹이 아닌 메뉴로 이동하면 서브메뉴 활성화도 제거
      if (activeItem !== navEngagementGroup) {
        n.querySelectorAll('.nav-sub-item').forEach(s => s.classList.remove('active'));
      }
    });
    activeItem.classList.add('active');
  }
}

/**
 * 4. 달력 모달 설정 및 날짜 선택 처리
 */
function setupCalendarEvents() {
  const overlay = document.getElementById('calendarModalOverlay');
  const dashDateBtn = document.getElementById('datePickerBtn') || document.getElementById('dashDatePickerBtn');
  const filterDatePill = document.getElementById('filterDatePill');
  const statsDateBtn = document.getElementById('statsDatePickerBtn');
  const calCloseBtn = document.getElementById('calCloseBtn');
  const calCancelBtn = document.getElementById('calCancelBtn');
  const prevMonthBtn = document.getElementById('calPrevMonthBtn');
  const nextMonthBtn = document.getElementById('calNextMonthBtn');
  const btnReturnToday = document.getElementById('btnReturnToday');

  // 대시보드 및 팀별 통계 상단 날짜 클릭 시 달력 열기
  if (dashDateBtn) dashDateBtn.addEventListener('click', () => openCalendar(dashDateBtn));
  if (filterDatePill) filterDatePill.addEventListener('click', () => openCalendar(filterDatePill));
  if (statsDateBtn) statsDateBtn.addEventListener('click', () => openCalendar(statsDateBtn));

  if (calCloseBtn) calCloseBtn.addEventListener('click', () => closeCalendar());
  if (calCancelBtn) calCancelBtn.addEventListener('click', () => closeCalendar());

  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeCalendar();
    });
  }

  if (prevMonthBtn) {
    prevMonthBtn.addEventListener('click', () => {
      calMonth--;
      if (calMonth < 0) { calMonth = 11; calYear--; }
      renderCalendarGrid();
    });
  }

  if (nextMonthBtn) {
    nextMonthBtn.addEventListener('click', () => {
      calMonth++;
      if (calMonth > 11) { calMonth = 0; calYear++; }
      renderCalendarGrid();
    });
  }

  // 달력 프리셋 버튼
  document.querySelectorAll('.cal-presets-row .preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const dateVal = btn.getAttribute('data-date');
      if (dateVal) selectDate(dateVal);
    });
  });

  // '최근 경기일 보기': 오늘 이전(포함) 가장 최근 경기일로 이동
  const latestGameDate = Object.keys(GAME_DATABASE)
    .filter(key => GAME_DATABASE[key].hasGame && key <= TODAY_STR)
    .sort()
    .pop();
  if (btnReturnToday && latestGameDate) {
    const label = btnReturnToday.querySelector('span');
    if (label) label.textContent = `최근 경기일(${latestGameDate.slice(5, 7)}.${latestGameDate.slice(8, 10)}) 보기`;
    btnReturnToday.addEventListener('click', () => selectDate(latestGameDate));
  }
}

function openCalendar(anchorEl) {
  const overlay = document.getElementById('calendarModalOverlay');
  if (!overlay) return;
  const [y, m] = selectedDateStr.split('-').map(Number);
  calYear = y;
  calMonth = m - 1;
  renderCalendarGrid();
  overlay.classList.add('open');
  positionCalendar(anchorEl);
}

// 달력을 클릭한 날짜 필터 바로 아래에 드롭다운 형태로 표시
function positionCalendar(anchorEl) {
  const card = document.getElementById('calendarCard');
  if (!card) return;
  if (!anchorEl) { card.style.top = '80px'; card.style.left = '260px'; return; }
  const rect = anchorEl.getBoundingClientRect();
  const cardW = card.offsetWidth || 380;
  let left = rect.left;
  if (left + cardW > window.innerWidth - 12) left = window.innerWidth - cardW - 12;
  card.style.top = `${rect.bottom + 8}px`;
  card.style.left = `${Math.max(12, left)}px`;
}

function closeCalendar() {
  const overlay = document.getElementById('calendarModalOverlay');
  if (overlay) overlay.classList.remove('open');
}

function renderCalendarGrid() {
  const monthText = document.getElementById('calCurrentMonthText');
  const daysGrid = document.getElementById('calDaysGrid');
  if (!monthText || !daysGrid) return;

  monthText.textContent = `${calYear}년 ${calMonth + 1}월`;
  daysGrid.innerHTML = '';

  const firstDayIndex = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  // 날짜 칸 하나 (앞뒤 달 날짜도 눌러서 그날 정보로 이동 가능)
  const addDayCell = (dateObj, isOtherMonth) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    const fullDateStr = `${y}-${m}-${d}`;

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cal-day';
    cell.textContent = dateObj.getDate();
    if (isOtherMonth) {
      cell.classList.add('other-month');
      cell.title = `${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일`;
    }

    const gameInfo = GAME_DATABASE[fullDateStr];
    cell.classList.add(gameInfo && gameInfo.hasGame ? 'has-game' : 'no-game');
    if (fullDateStr === selectedDateStr) cell.classList.add('active');

    cell.addEventListener('click', () => selectDate(fullDateStr));
    daysGrid.appendChild(cell);
  };

  // 앞 달 날짜 (예: 12월 달력의 11월 29일·30일)
  for (let i = firstDayIndex; i > 0; i--) {
    addDayCell(new Date(calYear, calMonth, 1 - i), true);
  }
  // 이번 달
  for (let day = 1; day <= daysInMonth; day++) {
    addDayCell(new Date(calYear, calMonth, day), false);
  }
  // 다음 달 날짜로 마지막 주 채우기
  const trailing = (7 - ((firstDayIndex + daysInMonth) % 7)) % 7;
  for (let i = 1; i <= trailing; i++) {
    addDayCell(new Date(calYear, calMonth + 1, i), true);
  }

  document.querySelectorAll('.cal-presets-row .preset-btn').forEach(btn => {
    if (btn.getAttribute('data-date') === selectedDateStr) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function selectDate(dateStr) {
  selectedDateStr = dateStr;
  updateDateLabels(dateStr);
  closeCalendar();
  updateDashboard(dateStr);
}

function updateDateLabels(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const daysOfWeek = ['일', '월', '화', '수', '목', '금', '토'];
  const dayName = daysOfWeek[dateObj.getDay()];

  const formattedDisplay = `${y}. ${String(m).padStart(2, '0')}. ${String(d).padStart(2, '0')} (${dayName})`;

  const dashDateText = document.getElementById('topDatePillText') || document.getElementById('dashTopDatePillText');
  const filterDateVal = document.getElementById('filterDateVal');
  if (filterDateVal) {
    if (dateStr === TODAY_STR) filterDateVal.textContent = '오늘';
    else if (dateStr === shiftDateStr(TODAY_STR, -1)) filterDateVal.textContent = '어제';
    else filterDateVal.textContent = `${m}.${d}`;
  }
  const statsDateText = document.getElementById('statsTopDatePillText');
  if (dashDateText) dashDateText.textContent = formattedDisplay;
  if (statsDateText) statsDateText.textContent = formattedDisplay;
}

// 경기 팀에 맞춰 매치 카드·팀 카드·차트 범례의 이름/로고/색상 변경
function applyGameTeams(gameData) {
  const home = TEAM_META[gameData.homeId || 'hanwha'];
  const away = TEAM_META[gameData.awayId || 'lotte'];
  const isDefault = !gameData.homeId && !gameData.awayId;

  [['card-hanwha', home], ['card-lotte', away]].forEach(([cardClass, team]) => {
    const card = document.querySelector(`#view-dashboard .${cardClass}`) || document.querySelector(`.${cardClass}`);
    if (!card) return;
    const img = card.querySelector('.emblem-svg');
    if (img) { img.src = team.logo; img.alt = team.name; }
    const label = card.querySelector('.card-header-label');
    if (label) {
      label.textContent = team.name;
      label.style.color = isDefault ? '' : team.color;
    }
    card.style.borderColor = isDefault ? '' : team.border;
    card.style.background = isDefault ? '' : `linear-gradient(135deg, #ffffff 65%, ${team.soft} 100%)`;
  });

  const legendLabels = document.querySelectorAll('#view-dashboard .chart-legend-custom .legend-label');
  const legendDots = document.querySelectorAll('#view-dashboard .chart-legend-custom .legend-dot');
  [home, away].forEach((team, i) => {
    if (legendLabels[i]) legendLabels[i].textContent = team.name;
    if (legendDots[i]) legendDots[i].style.backgroundColor = isDefault ? '' : team.color;
  });

  if (cumulativeTrendChartInstance) {
    const colors = isDefault ? ['#f97316', '#1d4ed8'] : [home.color, away.color];
    [home, away].forEach((team, i) => {
      const ds = cumulativeTrendChartInstance.data.datasets[i];
      if (!ds) return;
      ds.label = team.name;
      ds.borderColor = colors[i];
      ds.backgroundColor = colors[i];
      ds.pointBackgroundColor = colors[i];
    });
  }

  return { home, away };
}

/**
 * 5. 대시보드 뷰 갱신 (경기 유무에 따른 동적 데이터 처리)
 */
function updateDashboard(dateStr) {
  // 날짜가 바뀌면 이전 날짜의 실제 기록은 비우고 새로 불러옴
  dbRecords = [];
  const gameData = GAME_DATABASE[dateStr];
  const hasGame = !!(gameData && gameData.hasGame);

  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const daysOfWeek = ['일', '월', '화', '수', '목', '금', '토'];
  const dayName = daysOfWeek[dateObj.getDay()];
  const formattedKoreanDate = `${y}년 ${String(m).padStart(2, '0')}월 ${String(d).padStart(2, '0')}일 (${dayName})`;

  const noGameBanner = document.getElementById('noGameBanner');
  const noGameDateText = document.getElementById('noGameDateText');
  const dashMatchVsCard = document.getElementById('matchVsCard') || document.getElementById('dashMatchVsCard');

  const hanwhaTotalEl = document.getElementById('hanwhaTotal');
  const lotteTotalEl = document.getElementById('lotteTotal');
  const overallTotalEl = document.getElementById('overallTotal');
  const participantTotalEl = document.getElementById('participantTotal');

  const dashChartWrap = document.getElementById('dashChartWrap');
  const tableBody = document.getElementById('recordsTableBody');

  const startPill = document.getElementById('gameStartPill');
  const startTimeEl = document.getElementById('gameStartTime');
  if (startPill) startPill.style.display = hasGame ? '' : 'none';
  if (startTimeEl && hasGame) startTimeEl.textContent = gameData.startTime || '오후 2시';

  const viewDash = document.getElementById('view-dashboard');
  if (viewDash) viewDash.classList.toggle('no-game-mode', !hasGame);

  if (hasGame) {
    if (noGameBanner) noGameBanner.style.display = 'none';

    // 매치 카드 복원 (경기별 홈/원정 팀 반영)
    const { home, away } = applyGameTeams(gameData);
    if (dashMatchVsCard) {
      dashMatchVsCard.className = 'match-vs-card';
      dashMatchVsCard.innerHTML = `
        <div class="match-team team-hanwha">
          <div class="team-logo-small hanwha-logo">
            <img src="${home.logo}" alt="${home.name}" class="team-svg team-logo-img">
          </div>
          <span class="team-name" id="homeTeamName">${gameData.homeTeam || home.name}</span>
        </div>
        <div class="match-vs-divider">VS</div>
        <div class="match-team team-lotte">
          <div class="team-logo-small lotte-logo">
            <img src="${away.logo}" alt="${away.name}" class="team-svg team-logo-img">
          </div>
          <span class="team-name" id="awayTeamName">${gameData.awayTeam || away.name}</span>
        </div>
      `;
    }

    if (hanwhaTotalEl) hanwhaTotalEl.textContent = gameData.hanwhaTotal;
    if (lotteTotalEl) lotteTotalEl.textContent = gameData.lotteTotal;
    if (overallTotalEl) overallTotalEl.textContent = gameData.overallTotal;
    if (participantTotalEl) participantTotalEl.textContent = gameData.participants;

    updateCardComparison('card-hanwha', gameData.hanwhaDiff);
    updateCardComparison('card-lotte', gameData.lotteDiff);
    updateCardComparison('card-total', gameData.overallDiff);
    updateCardComparison('card-users', gameData.participantsDiff);

    if (cumulativeTrendChartInstance) {
      setTrendChartScale(gameData.live ? 0 : null);
      cumulativeTrendChartInstance.data.labels = gameData.trendLabels;
      cumulativeTrendChartInstance.data.datasets[0].data = gameData.hanwhaTrend;
      cumulativeTrendChartInstance.data.datasets[1].data = gameData.lotteTrend;
      cumulativeTrendChartInstance.update();
    }

    removeChartOverlay();

    updateCategoryBars(gameData.categories);
    resetRecordsToggle();
    renderCurrentRecords();
    if (gameData.live) updateLiveStats(dateStr);
    loadRecordsForDate(dateStr);

    showToast(`${formattedKoreanDate} 분리배출 데이터를 불러왔습니다.`);
  } else {
    if (noGameBanner) {
      noGameBanner.style.display = 'flex';
      if (noGameDateText) noGameDateText.textContent = formattedKoreanDate;
    }

    if (dashMatchVsCard) {
      dashMatchVsCard.className = 'match-vs-card no-game';
      dashMatchVsCard.innerHTML = `
        <div class="match-no-game-box">
          <svg class="no-game-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
          </svg>
          <span>경기가 없습니다.</span>
        </div>
      `;
    }

    if (hanwhaTotalEl) hanwhaTotalEl.textContent = '0';
    if (lotteTotalEl) lotteTotalEl.textContent = '0';
    if (overallTotalEl) overallTotalEl.textContent = '0';
    if (participantTotalEl) participantTotalEl.textContent = '0';

    setCardNoGame('card-hanwha');
    setCardNoGame('card-lotte');
    setCardNoGame('card-total');
    setCardNoGame('card-users');

    if (cumulativeTrendChartInstance) {
      cumulativeTrendChartInstance.data.labels = ['-', '-', '-', '-', '-', '-', '-'];
      cumulativeTrendChartInstance.data.datasets[0].data = [0, 0, 0, 0, 0, 0, 0];
      cumulativeTrendChartInstance.data.datasets[1].data = [0, 0, 0, 0, 0, 0, 0];
      cumulativeTrendChartInstance.update();
    }

    if (dashChartWrap && !document.getElementById('dashChartEmptyOverlay')) {
      const overlayDiv = document.createElement('div');
      overlayDiv.className = 'chart-empty-overlay';
      overlayDiv.id = 'dashChartEmptyOverlay';
      overlayDiv.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p>경기가 없습니다.</p>
      `;
      dashChartWrap.appendChild(overlayDiv);
    }

    resetCategoryBars();

    if (tableBody) {
      tableBody.innerHTML = `
        <tr class="empty-table-row">
          <td colspan="5">
            <div class="table-empty-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <p>경기가 없습니다.</p>
            </div>
          </td>
        </tr>
      `;
    }

    resetRecordsToggle();
    loadRecordsForDate(dateStr);
    showToast('경기가 없습니다.');
  }
}

function updateCardComparison(cardClass, diffVal) {
  const card = document.querySelector(`.${cardClass}`);
  if (!card) return;
  const comp = card.querySelector('.card-comparison');
  if (!comp) return;

  comp.className = 'card-comparison positive';
  comp.innerHTML = `
    <span class="triangle-up">▲</span>
    <span class="diff-val">${diffVal}</span>
    <span class="diff-ref">(30분 전 대비)</span>
  `;
}

function setCardNoGame(cardClass) {
  const card = document.querySelector(`.${cardClass}`);
  if (!card) return;
  const comp = card.querySelector('.card-comparison');
  if (!comp) return;

  comp.className = 'card-comparison';
  comp.innerHTML = `<span class="diff-ref">경기가 없습니다.</span>`;
}

function updateCategoryBars(categories) {
  const rows = document.querySelectorAll('.category-bar-row');
  if (!rows || rows.length < 4) return;

  const order = ['plastic', 'can', 'paper', 'trash'];
  order.forEach((key, index) => {
    const row = rows[index];
    if (!row) return;

    const fill = row.querySelector('.cat-progress-fill');
    const countStrong = row.querySelector('.cat-count strong');

    if (categories && categories[key]) {
      if (fill) fill.style.width = `${categories[key].percent}%`;
      if (countStrong) countStrong.textContent = categories[key].count.toLocaleString();
    }
  });
}

function resetCategoryBars() {
  const rows = document.querySelectorAll('.category-bar-row');
  rows.forEach(row => {
    const fill = row.querySelector('.cat-progress-fill');
    const countStrong = row.querySelector('.cat-count strong');
    if (fill) fill.style.width = '0%';
    if (countStrong) countStrong.textContent = '0';
  });
}


/** 서버 SQLite에 저장된 분리배출 기록(사용자 화면의 팀·좌석 정보 포함)을 선택한 날짜 기준으로 표시 */
const CATEGORY_NAMES = { plastic: '플라스틱', paper: '종이', can: '캔', general: '일반쓰레기' };

function logToRecord(log) {
  const date = new Date(String(log.created_at).replace(' ', 'T'));
  const p = n => String(n).padStart(2, '0');
  const time = Number.isNaN(date.getTime())
    ? log.created_at
    : `${date.getFullYear()}.${p(date.getMonth() + 1)}.${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}`;
  const rawId = TEAM_ID_ALIAS[log.team_id] || log.team_id;
  const teamId = rawId || Object.keys(TEAM_META).find(id => TEAM_META[id].name === log.team_name) || 'unknown';
  return {
    time,
    team: teamId,
    teamName: log.team_name || '미선택',
    item: log.category,
    itemName: `${log.item_name} (${CATEGORY_NAMES[log.category] || '기타'})${log.is_demo ? ' · 시연' : ''}`,
    qty: '1개',
    zone: log.zone_text || '미입력',
    ts: date.getTime()
  };
}

async function loadRecordsForDate(dateStr, { silent = false } = {}) {
  const seq = ++recordsRequestSeq;
  try {
    const response = await fetch(`/admin/api/recognition-logs?date=${encodeURIComponent(dateStr)}&limit=500`, { cache: 'no-store' });
    if (!response.ok) throw new Error('인식 기록 조회 실패');
    const logs = await response.json();
    // 그사이 다른 날짜를 선택했다면 늦게 도착한 응답은 무시
    if (seq !== recordsRequestSeq || dateStr !== selectedDateStr) return;

    const prevCount = dbRecords.length;
    dbRecords = Array.isArray(logs) ? logs.map(logToRecord) : [];
    if (silent && dbRecords.length === prevCount) return;

    renderCurrentRecords();
    const gameData = GAME_DATABASE[dateStr];
    if (gameData && gameData.live) updateLiveStats(dateStr);
  } catch (error) {
    console.error('관리자 분리배출 기록 불러오기 오류:', error);
  }
}

// 표에 보여 줄 기록: 실제 기록이 있으면 실제 기록, 없으면 경기 예시 기록
function getBaseRecords() {
  if (dbRecords.length > 0) return dbRecords;
  const gameData = GAME_DATABASE[selectedDateStr];
  return gameData && gameData.hasGame ? (gameData.records || []) : [];
}

function renderCurrentRecords() {
  if (dbRecords.length > 0) {
    renderTableRows(isRecordsExpanded ? dbRecords : dbRecords.slice(0, RECORDS_PREVIEW_COUNT));
    return;
  }
  const gameData = GAME_DATABASE[selectedDateStr];
  if (gameData && gameData.hasGame) {
    const base = gameData.records || [];
    if (base.length === 0) {
      renderTableRows([], '아직 분리배출 기록이 없습니다.');
    } else {
      // 예시 기록이 5건보다 많으면 접기/펼치기, 적으면 기존처럼 이전 시간대 기록을 덧붙임
      const hasMore = base.length > RECORDS_PREVIEW_COUNT;
      renderTableRows(isRecordsExpanded
        ? (hasMore ? base : [...base, ...buildExtraRecords(base)])
        : base.slice(0, RECORDS_PREVIEW_COUNT));
    }
  } else {
    renderTableRows([]);
  }
}

/**
 * 실시간 경기(live): 사용자 화면에서 저장된 실제 기록만으로 대시보드 전체 수치 계산
 * - 팀 카드: 해당 팀을 선택하고 인식한 쓰레기 수 (1건 = 1개)
 * - 전체 분리배출 수량: 오늘 인식된 전체 개수 (팀 미선택 포함)
 * - 참여 인원: 서로 다른 좌석(팀+구역번호) 수
 * - 증감: 최근 30분 동안 늘어난 수
 * - 누적 추이 차트 / 항목별 현황 / 최근 기록 표
 */
function removeChartOverlay() {
  const existingOverlay = document.getElementById('dashChartEmptyOverlay');
  if (existingOverlay) existingOverlay.remove();
}

function showChartOverlay(message) {
  const wrap = document.getElementById('dashChartWrap');
  if (!wrap) return;
  removeChartOverlay();
  const overlayDiv = document.createElement('div');
  overlayDiv.className = 'chart-empty-overlay';
  overlayDiv.id = 'dashChartEmptyOverlay';
  overlayDiv.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    <p>${escapeHtml(message)}</p>
  `;
  wrap.appendChild(overlayDiv);
}

// maxValue가 null이면 예시 경기용 고정 눈금(0~2,000), 숫자면 실제 값에 맞춘 눈금
function setTrendChartScale(maxValue) {
  if (!cumulativeTrendChartInstance) return;
  const y = cumulativeTrendChartInstance.options.scales.y;
  if (maxValue === null) {
    y.max = 2000;
    y.ticks.stepSize = 500;
    return;
  }
  const top = Math.max(5, Math.ceil(maxValue * 1.25));
  y.max = top;
  y.ticks.stepSize = top <= 10 ? 1 : Math.ceil(top / 5);
}

function formatChartTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h < 12 ? '오전' : '오후';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${h12}:${String(m).padStart(2, '0')}`;
}

function updateLiveStats(dateStr) {
  const gameData = GAME_DATABASE[dateStr];
  if (!gameData || !gameData.live) return;
  const homeId = gameData.homeId || 'hanwha';
  const awayId = gameData.awayId || 'lotte';
  const logs = dbRecords;
  const now = Date.now();
  const before30 = now - 30 * 60 * 1000;
  const older = logs.filter(r => r.ts < before30);

  const countTeam = (list, teamId) => list.filter(r => r.team === teamId).length;
  const countSeats = list => new Set(list.map(participantKey)).size;
  const diff = (nowVal, oldVal) => `+${(nowVal - oldVal).toLocaleString()}`;

  const homeTotal = countTeam(logs, homeId);
  const awayTotal = countTeam(logs, awayId);
  const participants = countSeats(logs);

  const hanwhaTotalEl = document.getElementById('hanwhaTotal');
  const lotteTotalEl = document.getElementById('lotteTotal');
  const overallTotalEl = document.getElementById('overallTotal');
  const participantTotalEl = document.getElementById('participantTotal');
  if (hanwhaTotalEl) hanwhaTotalEl.textContent = homeTotal.toLocaleString();
  if (lotteTotalEl) lotteTotalEl.textContent = awayTotal.toLocaleString();
  if (overallTotalEl) overallTotalEl.textContent = logs.length.toLocaleString();
  if (participantTotalEl) participantTotalEl.textContent = participants.toLocaleString();

  updateCardComparison('card-hanwha', diff(homeTotal, countTeam(older, homeId)));
  updateCardComparison('card-lotte', diff(awayTotal, countTeam(older, awayId)));
  updateCardComparison('card-total', diff(logs.length, older.length));
  updateCardComparison('card-users', diff(participants, countSeats(older)));

  // 항목별 현황 (일반쓰레기 = general)
  const catCount = { plastic: 0, can: 0, paper: 0, glass: 0, trash: 0 };
  logs.forEach(r => {
    const key = r.item === 'general' ? 'trash' : r.item;
    if (key in catCount) catCount[key] += 1;
  });
  const categories = {};
  Object.keys(catCount).forEach(key => {
    categories[key] = {
      count: catCount[key],
      percent: logs.length ? Math.round((catCount[key] / logs.length) * 1000) / 10 : 0
    };
  });
  updateCategoryBars(categories);

  // 팀별 누적 추이 (30분 단위)
  if (!cumulativeTrendChartInstance) return;
  if (logs.length === 0) {
    cumulativeTrendChartInstance.data.labels = [];
    cumulativeTrendChartInstance.data.datasets[0].data = [];
    cumulativeTrendChartInstance.data.datasets[1].data = [];
    setTrendChartScale(0);
    cumulativeTrendChartInstance.update();
    showChartOverlay('아직 분리배출 기록이 없습니다.');
    return;
  }
  removeChartOverlay();

  const [y, m, d] = dateStr.split('-').map(Number);
  const dayStart = new Date(y, m - 1, d).getTime();
  const toMinutes = ts => Math.floor((ts - dayStart) / 60000);
  const recordMinutes = logs.map(r => toMinutes(r.ts));
  const firstMin = Math.min(...recordMinutes);
  const lastMin = Math.max(...recordMinutes, dateStr === TODAY_STR ? toMinutes(now) : 0);

  const startMin = Math.floor(Math.min(gameData.chartStartMinutes ?? firstMin, firstMin) / 30) * 30;
  const endMin = Math.min(24 * 60, Math.max(startMin + 30, Math.ceil((lastMin + 1) / 30) * 30));

  const labels = [];
  const homeTrend = [];
  const awayTrend = [];
  for (let t = startMin; t <= endMin; t += 30) {
    labels.push(formatChartTime(t));
    const upto = logs.filter(r => toMinutes(r.ts) < t);
    homeTrend.push(countTeam(upto, homeId));
    awayTrend.push(countTeam(upto, awayId));
  }

  cumulativeTrendChartInstance.data.labels = labels;
  cumulativeTrendChartInstance.data.datasets[0].data = homeTrend;
  cumulativeTrendChartInstance.data.datasets[1].data = awayTrend;
  setTrendChartScale(Math.max(homeTotal, awayTotal));
  cumulativeTrendChartInstance.update();
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderTableRows(records, emptyMessage = '경기가 없습니다.') {
  const tbody = document.getElementById('recordsTableBody');
  if (!tbody) return;

  if (!records || records.length === 0) {
    tbody.innerHTML = `
      <tr class="empty-table-row"><td colspan="5"><div class="table-empty-box"><p>${escapeHtml(emptyMessage)}</p></div></td></tr>
    `;
    return;
  }

  const teamLogoHtml = (teamId) => {
    if (logoSVGMap[teamId]) return logoSVGMap[teamId];
    const meta = TEAM_META[teamId];
    return meta ? `<div class="table-team-logo"><img src="${meta.logo}" alt="${meta.name}" class="team-svg team-logo-img"></div>` : '';
  };

  const logoSVGMap = {
    hanwha: `
      <div class="table-team-logo hanwha-logo">
        <img src="../images/hanwha.png" alt="한화 이글스" class="team-svg team-logo-img">
      </div>
    `,
    lotte: `
      <div class="table-team-logo lotte-logo">
        <img src="../images/lotte.png" alt="롯데 자이언츠" class="team-svg team-logo-img">
      </div>
    `,
    lg: `<div class="table-team-logo"><img src="../images/lg.png" alt="LG 트윈스" class="team-svg team-logo-img"></div>`,
    samsung: `<div class="table-team-logo"><img src="../images/samsung.png" alt="삼성 라이온즈" class="team-svg team-logo-img"></div>`
  };

  const itemIconMap = {
    plastic: `<span class="item-tag-icon item-tag-plastic"><svg viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2"><rect x="7" y="2" width="10" height="4" rx="1"/><path d="M8 6h8l2 4v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10l2-4z"/></svg></span>`,
    can: `<span class="item-tag-icon item-tag-can"><svg viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2"><rect x="6" y="3" width="12" height="18" rx="4"/><line x1="6" y1="7" x2="18" y2="7"/></svg></span>`,
    paper: `<span class="item-tag-icon item-tag-paper"><svg viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>`,
    glass: `<span class="item-tag-icon item-tag-glass"><svg viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2"><path d="M9 2h6v4l2 3v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-3V2z"/></svg></span>`,
    trash: `<span class="item-tag-icon item-tag-trash"><svg viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span>`,
    general: `<span class="item-tag-icon item-tag-trash"><svg viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span>`
  };

  tbody.innerHTML = records.map(rec => `
    <tr>
      <td class="col-time">${escapeHtml(rec.time)}</td>
      <td class="col-team">
        <div class="table-team-cell">
          ${teamLogoHtml(rec.team)}
          <span>${escapeHtml(rec.teamName)}</span>
        </div>
      </td>
      <td class="col-item">
        <div class="table-item-cell">
          ${itemIconMap[rec.item] || ''}
          <span>${escapeHtml(rec.itemName)}</span>
        </div>
      </td>
      <td class="col-qty">${escapeHtml(rec.qty)}</td>
      <td class="col-zone">${escapeHtml(rec.zone)}</td>
    </tr>
  `).join('');
}

/**
 * 6. 대시보드 액션 (새로고침, 엑셀 다운로드, 전체 기록 토글)
 */
// '전체 기록 보기' 클릭 시 기존 기록 아래에 이어서 붙는 이전 시간대 기록 생성
function buildExtraRecords(baseRecords) {
  const last = baseRecords[baseRecords.length - 1];
  const [datePart, timePart] = last.time.split(' ');
  const [h0, m0] = timePart.split(':').map(Number);
  let mins = h0 * 60 + m0;
  const items = [['plastic', '플라스틱'], ['can', '캔'], ['paper', '종이'], ['glass', '유리'], ['trash', '일반쓰레기']];
  const teams = [['hanwha', '한화 이글스'], ['lotte', '롯데 자이언츠']];
  const qtys = [6, 3, 7, 4, 2, 9, 5, 8, 1, 6, 4, 3];
  const zones = ['108구역 6열 11번', '206구역 4열 8번', '112구역 9열 3번', '209구역 14열 20번',
                 '104구역 2열 15번', '203구역 7열 9번', '109구역 7열 16번', '211구역 10열 5번',
                 '102구역 12열 18번', '205구역 3열 13번', '110구역 5열 2번', '207구역 11열 21번'];
  const p = n => String(n).padStart(2, '0');
  return zones.map((zone, i) => {
    mins = Math.max(mins - 3, 0);
    const [item, itemName] = items[i % items.length];
    const [team, teamName] = teams[(i + 1) % teams.length];
    return {
      time: `${datePart} ${p(Math.floor(mins / 60))}:${p(mins % 60)}`,
      team, teamName, item, itemName, qty: `${qtys[i]}개`, zone
    };
  });
}

function resetRecordsToggle() {
  isRecordsExpanded = false;
  const btn = document.getElementById('viewAllRecordsBtn');
  if (!btn) return;
  const label = btn.querySelector('span');
  const chev = btn.querySelector('.chevron-icon');
  if (label) label.textContent = '전체 기록 보기';
  if (chev) chev.style.transform = 'rotate(0deg)';
}

function setupDashboardActions() {
  const dashRefreshBtn = document.getElementById('refreshBtn') || document.getElementById('dashRefreshBtn');
  const dashLastUpdateTime = document.getElementById('lastUpdateTime') || document.getElementById('dashLastUpdateTime');

  // 마지막 업데이트: 페이지를 연 현재 시각
  if (dashLastUpdateTime) {
    const now = new Date();
    dashLastUpdateTime.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
  if (dashRefreshBtn && dashLastUpdateTime) {
    dashRefreshBtn.addEventListener('click', () => {
      const icon = dashRefreshBtn.querySelector('.refresh-icon');
      if (icon) {
        icon.style.transform = 'rotate(360deg)';
        setTimeout(() => { icon.style.transform = ''; }, 500);
      }

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      dashLastUpdateTime.textContent = `${hh}:${mm}`;
      loadRecordsForDate(selectedDateStr);
      showToast(`분리배출 데이터가 최신 상태(${hh}:${mm})로 갱신되었습니다.`);
    });
  }

  const dashExcelBtn = document.getElementById('excelDownloadBtn') || document.getElementById('dashExcelDownloadBtn');
  if (dashExcelBtn) {
    dashExcelBtn.addEventListener('click', () => {
      let csvContent = "\uFEFF시간,팀,분리배출 항목,수량,구역번호\n";
      const csvRecords = getBaseRecords();
      const csvCell = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;

      if (csvRecords.length > 0) {
        csvRecords.forEach(r => {
          csvContent += [r.time, r.teamName, r.itemName, r.qty, r.zone].map(csvCell).join(',') + '\n';
        });
      } else {
        csvContent += `${selectedDateStr},경기가 없습니다.,-,-,-\n`;
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.setAttribute('download', `그린매치_분리배출_통계_${selectedDateStr}.csv`);
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(url);

      showToast(`분리배출 통계 CSV(${selectedDateStr}) 다운로드가 시작되었습니다.`);
    });
  }

  const toggleBtn = document.getElementById('viewAllRecordsBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const gameData = GAME_DATABASE[selectedDateStr];
      const hasDbRecords = dbRecords.length > 0;
      if (!hasDbRecords && (!gameData || !gameData.hasGame)) {
        showToast('해당 날짜에는 분리배출 기록이 없습니다.');
        return;
      }
      if (hasDbRecords && dbRecords.length <= RECORDS_PREVIEW_COUNT && !isRecordsExpanded) {
        showToast(`해당 날짜의 기록 ${dbRecords.length}건을 모두 표시하고 있습니다.`);
        return;
      }

      isRecordsExpanded = !isRecordsExpanded;
      renderCurrentRecords();
      toggleBtn.querySelector('span').textContent = isRecordsExpanded ? '기록 접기' : '전체 기록 보기';
      toggleBtn.querySelector('.chevron-icon').style.transform = isRecordsExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
      showToast(isRecordsExpanded
        ? (hasDbRecords ? `분리배출 기록 ${dbRecords.length}건을 모두 표시합니다.` : '전체 분리배출 기록이 확장되었습니다.')
        : '분리배출 기록 목록을 접었습니다.');
    });
  }
}

/**
 * 7. 팀별 통계 상호작용 (기간 토글, 순위 정렬, 팀 상세 팝업)
 */
function setupTeamStatsInteractions() {
  const periodBtns = document.querySelectorAll('.period-toggle-group .period-btn');
  periodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      periodBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentPeriod = btn.dataset.period || 'weekly';
      renderRankingTable(currentRankSort);
      loadTeamLinkedData();
      showToast(`통계 기간: '${btn.textContent}'으로 변경되었습니다.`);
    });
  });

  setupTeamDetailModal();

  // 일간·주간·월간 값은 대시보드 데이터에서 계산 (실시간 경기는 10초마다 갱신)
  loadTeamLinkedData();
  setInterval(loadTeamLinkedData, 10000);

  const rankSortBtns = document.querySelectorAll('.ranking-filter-pills .rank-filter-btn');
  rankSortBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      rankSortBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      renderRankingTable(btn.dataset.sort);
      const sortName = btn.querySelector('span')?.textContent || '';
      showToast(`정렬 기준: '${sortName}'으로 정렬되었습니다.`);
    });
  });
}


/**
 * 프로야구 10개 구단 데이터 / 팀별 순위 표 / 팀 상세 팝업
 */
const TEAM_DETAIL_DATA = {
  hanwha:  { name: '한화 이글스',   color: '#f37321', volume: 2420, users: 1010, wins: 41, stadium: '대전 한화생명 볼파크',     city: '대전광역시', founded: '1986년', ratios: [['플라스틱', 38], ['캔', 27], ['종이', 22], ['기타', 13]] },
  lg:      { name: 'LG 트윈스',     color: '#c30452', volume: 3120, users: 1480, wins: 58, stadium: '서울 잠실야구장',         city: '서울특별시', founded: '1982년', ratios: [['플라스틱', 37], ['캔', 27], ['종이', 21], ['기타', 15]] },
  lotte:   { name: '롯데 자이언츠', color: '#d11242', volume: 3480, users: 1960, wins: 93, stadium: '부산 사직야구장',         city: '부산광역시', founded: '1982년', ratios: [['플라스틱', 36], ['캔', 29], ['종이', 20], ['기타', 15]] },
  kia:     { name: 'KIA 타이거즈',  color: '#c3002f', volume: 2240, users: 1720, wins: 77, stadium: '광주-기아 챔피언스 필드', city: '광주광역시', founded: '1982년', ratios: [['플라스틱', 35], ['캔', 28], ['종이', 22], ['기타', 15]] },
  samsung: { name: '삼성 라이온즈', color: '#0066b3', volume: 2760, users: 940, wins: 66, stadium: '대구 삼성 라이온즈 파크', city: '대구광역시', founded: '1982년', ratios: [['플라스틱', 37], ['캔', 26], ['종이', 21], ['기타', 16]] },
  ssg:     { name: 'SSG 랜더스',    color: '#ce0e2d', volume: 3010, users: 1350, wins: 35, stadium: '인천 SSG 랜더스필드',     city: '인천광역시', founded: '2000년', ratios: [['플라스틱', 36], ['캔', 27], ['종이', 21], ['기타', 16]] },
  nc:      { name: 'NC 다이노스',   color: '#315288', volume: 2520, users: 1610, wins: 84, stadium: '창원 NC 파크',           city: '창원특례시', founded: '2011년', ratios: [['플라스틱', 35], ['캔', 28], ['종이', 21], ['기타', 16]] },
  doosan:  { name: '두산 베어스',   color: '#ed1c24', volume: 3260, users: 1120, wins: 49, stadium: '서울 잠실야구장',         city: '서울특별시', founded: '1982년', ratios: [['플라스틱', 34], ['캔', 30], ['종이', 21], ['기타', 15]] },
  kt:      { name: 'KT 위즈',       color: '#d6001c', volume: 2090, users: 1830, wins: 72, stadium: '수원 KT 위즈 파크',       city: '수원특례시', founded: '2013년', ratios: [['플라스틱', 34], ['캔', 29], ['종이', 22], ['기타', 15]] },
  kiwoom:  { name: '키움 히어로즈', color: '#820024', volume: 2880, users: 1260,  wins: 88, stadium: '서울 고척스카이돔',       city: '서울특별시', founded: '2008년', ratios: [['플라스틱', 33], ['캔', 30], ['종이', 22], ['기타', 15]] }
};
// 주간 그래프: 오늘을 포함한 최근 7일 (예: 오늘이 화요일이면 수~화)
const TEAM_WEEK_DATES = Array.from({ length: 7 }, (_, i) => {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() - 6 + i);
});
const TEAM_DAY_LABELS = TEAM_WEEK_DATES.map(d => ['일', '월', '화', '수', '목', '금', '토'][d.getDay()]);
const fmtMonthDay = d => `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
// 월간 그래프: 오늘을 포함한 최근 4주(28일)를 7일씩 4주차로 나눔
const TEAM_MONTH_DATES = Array.from({ length: 28 }, (_, i) => {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() - 27 + i);
});
const TEAM_MONTH_WEEK_LABELS = [0, 1, 2, 3].map(w => `${fmtMonthDay(TEAM_MONTH_DATES[w * 7])}~`);

/** 일자별 수거량: 구단 수거량 합계에 맞춰 7일치를 나눈다 */
const TEAM_DAILY_SHAPES = [
  [0.125, 0.139, 0.150, 0.144, 0.162, 0.142, 0.138],
  [0.132, 0.141, 0.146, 0.140, 0.155, 0.148, 0.138],
  [0.120, 0.136, 0.152, 0.149, 0.166, 0.140, 0.137]
];
function getDailyVolumes(key) {
  const keys = Object.keys(TEAM_DETAIL_DATA);
  const shape = TEAM_DAILY_SHAPES[keys.indexOf(key) % TEAM_DAILY_SHAPES.length];
  const total = TEAM_DETAIL_DATA[key].volume;
  const vals = shape.map(w => Math.round(total * w));
  vals[6] += total - vals.reduce((a, b) => a + b, 0);
  return vals;
}


/** 기간(일간/주간/월간)별 수거량·참여 인원 (임의 데이터) — 주간 값은 TEAM_DETAIL_DATA 기본값 */
const TEAM_PERIOD_DATA = {
  daily: {
    hanwha: [410, 190], lg: [360, 170], lotte: [330, 230], kia: [280, 250], samsung: [395, 140],
    ssg: [340, 160], nc: [310, 215], doosan: [450, 150], kt: [260, 270], kiwoom: [365, 175]
  },
  monthly: {
    hanwha: [11200, 4600], lg: [12800, 6100], lotte: [12100, 7400], kia: [11600, 6800], samsung: [13400, 4300],
    ssg: [10900, 5200], nc: [11900, 6500], doosan: [12400, 4900], kt: [9800, 7100], kiwoom: [13100, 5800]
  }
};
let currentPeriod = 'weekly';

/**
 * 일간·주간·월간: 대시보드와 같은 데이터로 팀별 값을 계산
 * - 일간 = 오늘, 주간 = 오늘 포함 최근 7일, 월간 = 오늘 포함 최근 4주(28일)
 * - 임의 데이터 경기일: 대시보드 팀 카드 수량, 참여 인원(두 팀 수량 비율로 나눔), 항목별 비율, 누적 추이
 * - 실시간 경기일(live): 사용자 화면에서 저장된 실제 기록 (1건 = 1개, 참여 인원 = 서로 다른 좌석 수)
 * - 당첨 횟수: 임의 데이터 경기는 homeWins/awayWins, 실시간 경기는 이벤트 관리 추첨 결과
 */
const LINKED_CATS = [['plastic', '플라스틱'], ['can', '캔'], ['paper', '종이'], ['trash', '일반쓰레기']];
const LINKED_HOURS = [17, 18, 19, 20, 21, 22];
let TEAM_LINKED = null; // { daily: {teamKey: agg}, weekly: {teamKey: agg} }

function emptyTeamAgg() {
  return { volume: 0, users: 0, wins: 0, cats: { plastic: 0, can: 0, paper: 0, trash: 0 }, hours: LINKED_HOURS.map(() => 0), days: TEAM_WEEK_DATES.map(() => 0), weeks: [0, 0, 0, 0] };
}

function parseCount(v) { return Number(String(v || '0').replace(/[^0-9]/g, '')) || 0; }

function dateKeyOf(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// 30분 단위 누적 추이 → 시간대별 수량 (라벨 '오후 6:30' 등)
function trendToHours(labels, trend) {
  const hours = LINKED_HOURS.map(() => 0);
  for (let i = 1; i < (trend || []).length; i++) {
    const m = /(오전|오후)\s*(\d+):(\d+)/.exec(labels[i - 1] || '');
    if (!m) continue;
    let h = Number(m[2]) % 12;
    if (m[1] === '오후') h += 12;
    const idx = LINKED_HOURS.indexOf(h);
    if (idx >= 0) hours[idx] += Math.max(0, trend[i] - trend[i - 1]);
  }
  return hours;
}

/** 하루치 팀별 값: { teamKey: { volume, users, cats, hours } } */
async function getDayTeamData(dateStr) {
  const game = GAME_DATABASE[dateStr];
  const result = {};
  if (!game || !game.hasGame) return result;
  const homeId = game.homeId || 'hanwha';
  const awayId = game.awayId || 'lotte';

  if (game.live) {
    const response = await fetch(`/admin/api/recognition-logs?date=${encodeURIComponent(dateStr)}&limit=500`, { cache: 'no-store' });
    if (!response.ok) throw new Error('기록 조회 실패');
    const logs = await response.json();
    const records = (Array.isArray(logs) ? logs : []).map(logToRecord);
    records.forEach((r, i) => {
      if (!TEAM_DETAIL_DATA[r.team]) return;
      const agg = result[r.team] || (result[r.team] = { ...emptyTeamAgg(), seats: new Set() });
      agg.volume += 1;
      agg.seats.add(participantKey(r, i));
      const cat = r.item === 'general' ? 'trash' : r.item;
      if (cat in agg.cats) agg.cats[cat] += 1;
      const hIdx = LINKED_HOURS.indexOf(new Date(r.ts).getHours());
      if (hIdx >= 0) agg.hours[hIdx] += 1;
    });
    Object.values(result).forEach(agg => { agg.users = agg.seats.size; delete agg.seats; });

    // 당첨 횟수: 이벤트 관리에서 그날 추첨한 결과
    const drawRes = await fetch(`/admin/api/draws?date=${encodeURIComponent(dateStr)}`, { cache: 'no-store' });
    const draws = drawRes.ok ? await drawRes.json() : [];
    (Array.isArray(draws) ? draws : []).forEach(d => {
      const key = d.team_id;
      if (!TEAM_DETAIL_DATA[key]) return;
      const agg = result[key] || (result[key] = emptyTeamAgg());
      agg.wins += 1;
    });
    return result;
  }

  const homeVol = parseCount(game.hanwhaTotal);
  const awayVol = parseCount(game.lotteTotal);
  const participants = parseCount(game.participants);
  const homeUsers = homeVol + awayVol ? Math.round(participants * homeVol / (homeVol + awayVol)) : 0;
  [[homeId, homeVol, homeUsers, game.hanwhaTrend, game.homeWins], [awayId, awayVol, participants - homeUsers, game.lotteTrend, game.awayWins]].forEach(([key, vol, users, trend, wins]) => {
    const agg = emptyTeamAgg();
    agg.volume = vol;
    agg.users = users;
    agg.wins = wins || 0;
    LINKED_CATS.forEach(([cat]) => { agg.cats[cat] = Math.round(vol * ((game.categories?.[cat]?.percent) || 0) / 100); });
    agg.hours = trendToHours(game.trendLabels, trend);
    result[key] = agg;
  });
  return result;
}

async function loadTeamLinkedData() {
  try {
    // 최근 28일(월간)을 한 번에 계산하고, 그중 마지막 7일 = 주간, 마지막 날 = 일간
    const dayResults = await Promise.all(TEAM_MONTH_DATES.map(d => getDayTeamData(dateKeyOf(d))));
    const linked = { daily: {}, weekly: {}, monthly: {} };
    Object.keys(TEAM_DETAIL_DATA).forEach(key => {
      linked.daily[key] = emptyTeamAgg();
      linked.weekly[key] = emptyTeamAgg();
      linked.monthly[key] = emptyTeamAgg();
    });
    const addTo = (target, agg) => {
      target.volume += agg.volume;
      target.users += agg.users;
      target.wins += agg.wins;
      LINKED_CATS.forEach(([cat]) => { target.cats[cat] += agg.cats[cat]; });
    };
    const weekStart = TEAM_MONTH_DATES.length - TEAM_WEEK_DATES.length;
    dayResults.forEach((day, dayIdx) => {
      Object.entries(day).forEach(([key, agg]) => {
        const m = linked.monthly[key];
        addTo(m, agg);
        m.weeks[Math.floor(dayIdx / 7)] += agg.volume;

        if (dayIdx >= weekStart) {
          const w = linked.weekly[key];
          addTo(w, agg);
          w.days[dayIdx - weekStart] += agg.volume;
        }
        if (dayIdx === TEAM_MONTH_DATES.length - 1) linked.daily[key] = { ...agg, days: emptyTeamAgg().days, weeks: [0, 0, 0, 0] };
      });
    });
    const changed = JSON.stringify(linked) !== JSON.stringify(TEAM_LINKED);
    TEAM_LINKED = linked;
    if (changed) renderRankingTable(currentRankSort);
  } catch (error) {
    console.error('팀별 통계: 대시보드 데이터 연동 오류:', error);
  }
}

function isLinkedPeriod() { return currentPeriod === 'daily' || currentPeriod === 'weekly' || currentPeriod === 'monthly'; }
function volumeUnit() { return '개'; }

/** 현재 선택된 기간 기준의 팀 데이터 */
function getTeamView(key) {
  const base = TEAM_DETAIL_DATA[key];
  if (isLinkedPeriod()) {
    const agg = (TEAM_LINKED && TEAM_LINKED[currentPeriod][key]) || emptyTeamAgg();
    const ratios = LINKED_CATS.map(([cat, label]) => [label, agg.volume ? Math.round(agg.cats[cat] / agg.volume * 100) : 0]);
    return { ...base, volume: agg.volume, users: agg.users, wins: agg.wins, ratios, linked: agg };
  }
  const p = TEAM_PERIOD_DATA[currentPeriod]?.[key];
  return p ? { ...base, volume: p[0], users: p[1] } : base;
}

/** 팝업 하단 막대 그래프: 기간별로 시간대 / 일자 / 주차 단위로 나눈다 */
const PERIOD_BREAKDOWN = {
  daily:   { title: '시간대별 수거량', range: `(${fmtMonthDay(TEAM_WEEK_DATES[6])})`,         labels: ['13시', '14시', '15시', '16시', '17시', '18시', '19시'], shapes: [[0.06, 0.10, 0.17, 0.22, 0.20, 0.15, 0.10], [0.05, 0.12, 0.19, 0.21, 0.18, 0.15, 0.10], [0.07, 0.11, 0.16, 0.20, 0.22, 0.14, 0.10]] },
  weekly:  { title: '일자별 수거량',   range: `(${fmtMonthDay(TEAM_WEEK_DATES[0])} ~ ${fmtMonthDay(TEAM_WEEK_DATES[6])})`, labels: TEAM_DAY_LABELS, shapes: TEAM_DAILY_SHAPES },
  monthly: { title: '주차별 수거량',   range: `(${fmtMonthDay(TEAM_MONTH_DATES[0])} ~ ${fmtMonthDay(TEAM_MONTH_DATES[27])})`, labels: TEAM_MONTH_WEEK_LABELS, shapes: [[0.22, 0.25, 0.27, 0.26], [0.24, 0.26, 0.25, 0.25], [0.21, 0.24, 0.28, 0.27]] }
};
function getBreakdown(key) {
  const cfg = PERIOD_BREAKDOWN[currentPeriod];
  if (isLinkedPeriod()) {
    const agg = getTeamView(key).linked;
    if (currentPeriod === 'daily') return { title: cfg.title, range: cfg.range, labels: LINKED_HOURS.map(h => `${h}시`), values: agg.hours };
    if (currentPeriod === 'monthly') return { title: cfg.title, range: cfg.range, labels: TEAM_MONTH_WEEK_LABELS, values: agg.weeks };
    return { title: cfg.title, range: cfg.range, labels: TEAM_DAY_LABELS, values: agg.days };
  }
  const keys = Object.keys(TEAM_DETAIL_DATA);
  const shape = cfg.shapes[keys.indexOf(key) % cfg.shapes.length];
  const total = getTeamView(key).volume;
  const vals = shape.map(w => Math.round(total * w));
  vals[vals.length - 1] += total - vals.reduce((a, b) => a + b, 0);
  return { title: cfg.title, range: cfg.range, labels: cfg.labels, values: vals };
}

const TEAM_LOGOS = {
  hanwha:  '<img src="../images/hanwha.png" alt="한화 이글스" class="team-svg team-logo-img">',
  lg:      '<img src="../images/lg.png" alt="LG 트윈스" class="team-svg team-logo-img">',
  lotte:   '<img src="../images/lotte.png" alt="롯데 자이언츠" class="team-svg team-logo-img">',
  kia:     '<img src="../images/kia.png" alt="KIA 타이거즈" class="team-svg team-logo-img">',
  samsung: '<img src="../images/samsung.png" alt="삼성 라이온즈" class="team-svg team-logo-img">',
  ssg:     '<img src="../images/ssg.png" alt="SSG 랜더스" class="team-svg team-logo-img">',
  nc:      '<img src="../images/nc.png" alt="NC 다이노스" class="team-svg team-logo-img">',
  doosan:  '<img src="../images/doosan.png" alt="두산 베어스" class="team-svg team-logo-img">',
  kt:      '<img src="../images/kt.png" alt="KT 위즈" class="team-svg team-logo-img">',
  kiwoom:  '<img src="../images/kiwoom.png" alt="키움 히어로즈" class="team-svg team-logo-img">'
};

// 팀별 현황 정렬 기준: 수거량 / 참여 인원 (성공률·순위 표시는 사용하지 않음)
let currentRankSort = 'volume';

function getRankedTeams(sortKey) {
  return Object.keys(TEAM_DETAIL_DATA).sort((a, b) => getTeamView(b)[sortKey] - getTeamView(a)[sortKey]);
}

/** 선택한 기준(수거량/참여 인원)으로 10개 구단을 많은 순서대로 나열한다 */
function renderRankingTable(sortKey) {
  const tbody = document.getElementById('rankingTableBody');
  if (!tbody) return;
  currentRankSort = sortKey;
  const bold = k => (sortKey === k ? ' class="col-bold"' : '');

  const volHeader = document.querySelector('#view-team-stats .ranking-table thead th:nth-child(2)');
  if (volHeader) volHeader.textContent = `수거량 (${volumeUnit()})`;

  tbody.innerHTML = getRankedTeams(sortKey).map(key => {
    const t = getTeamView(key);
    return `
      <tr>
        <td class="col-team">
          <div class="table-team-cell team-clickable" data-team="${key}" role="button" tabindex="0" aria-label="${t.name} 상세 정보 보기">
            <div class="table-team-logo">${TEAM_LOGOS[key]}</div>
            <span>${t.name}</span>
          </div>
        </td>
        <td${bold('volume')}>${t.volume.toLocaleString()}</td>
        <td${bold('users')}>${t.users.toLocaleString()}</td>
        <td>${t.wins}</td>
      </tr>`;
  }).join('');
}

function setupTeamDetailModal() {
  const view = document.getElementById('view-team-stats');
  const overlay = document.getElementById('teamDetailOverlay');
  if (!view || !overlay) return;

  renderRankingTable(currentRankSort);

  // 상세 통계 막대의 팀명도 클릭 가능하게
  const teamKeyByName = {};
  Object.entries(TEAM_DETAIL_DATA).forEach(([key, t]) => { teamKeyByName[t.name] = key; });
  view.querySelectorAll('.team-prog-info').forEach(el => {
    const key = teamKeyByName[(el.querySelector('.team-prog-name')?.textContent || '').trim()];
    if (!key) return;
    el.dataset.team = key;
    el.classList.add('team-clickable');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', `${TEAM_DETAIL_DATA[key].name} 상세 정보 보기`);
  });

  let lastFocus = null;

  function openModal(key, sourceEl) {
    const t = getTeamView(key);
    if (!t) return;
    const $ = id => document.getElementById(id);
    overlay.style.setProperty('--td-color', t.color);
    $('tdName').textContent = t.name;
    $('tdSub').textContent = `${t.city} · ${t.stadium}`;
    $('tdVolume').textContent = `${t.volume.toLocaleString()} ${volumeUnit()}`;
    $('tdUsers').textContent = `${t.users.toLocaleString()}명`;
    $('tdWins').textContent = `${t.wins}회`;
    $('tdStadium').textContent = t.stadium;
    $('tdCity').textContent = t.city;
    $('tdFounded').textContent = t.founded;

    $('tdLogo').innerHTML = TEAM_LOGOS[key];

    $('tdRatios').innerHTML = t.ratios.map(([label, pct]) => `
      <div class="td-ratio-row">
        <span class="td-ratio-label">${label}</span>
        <div class="td-ratio-track"><div class="td-ratio-fill" style="width:${pct}%"></div></div>
        <span class="td-ratio-val">${pct}%</span>
      </div>`).join('');

    const bd = getBreakdown(key);
    const maxDaily = Math.max(...bd.values, 1);
    $('tdDailyTitle').textContent = bd.title;
    $('tdDailyRange').textContent = bd.range;
    $('tdDaily').style.gridTemplateColumns = `repeat(${bd.values.length}, 1fr)`;
    $('tdDaily').innerHTML = bd.values.map((v, i) => `
      <div class="td-day">
        <span class="td-day-val">${v.toLocaleString()}</span>
        <div class="td-day-bar"><div class="td-day-fill" style="height:${Math.round(v / maxDaily * 100)}%"></div></div>
        <span class="td-day-label">${bd.labels[i]}</span>
      </div>`).join('');

    lastFocus = sourceEl;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('tdClose').focus();
  }

  function closeModal() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  view.addEventListener('click', e => {
    const el = e.target.closest('.team-clickable');
    if (el) openModal(el.dataset.team, el);
  });
  view.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('.team-clickable');
    if (el) { e.preventDefault(); openModal(el.dataset.team, el); }
  });
  document.getElementById('tdClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });
}

/**
 * 토스트 알림 메시지 표시
 */
let toastTimeout = null;
// 오른쪽 하단 안내 메시지는 사용하지 않는다 (모든 showToast 호출이 아무 동작도 하지 않음)
function showToast() {}


/**
 * ==========================================================================
 * 참여·이벤트 관리 & 사용자 관리 모듈 (이미지 100% 일치)
 * ==========================================================================
 */

// 실시간 참여자 목록 데이터 (소속 구단: 한화 이글스 / 롯데 자이언츠, 참여 기간: 오늘 하루)

// 팀 로고 SVG 생성 헬퍼
function getTeamLogoSvg(teamName) {
  if (teamName.includes('한화')) {
    return `<div class="team-logo-wrapper logo-hanwha">
      <img src="../images/hanwha.png" alt="한화 이글스" class="team-svg-badge team-logo-img">
    </div>`;
  }
  if (teamName.includes('롯데')) {
    return `<div class="team-logo-wrapper logo-lotte">
      <img src="../images/lotte.png" alt="롯데 자이언츠" class="team-svg-badge team-logo-img">
    </div>`;
  }
  if (teamName.includes('LG')) {
    return `<div class="team-logo-wrapper logo-lg">
      <img src="../images/lg.png" alt="LG 트윈스" class="team-svg-badge team-logo-img">
    </div>`;
  }
  if (teamName.includes('KIA')) {
    return `<div class="team-logo-wrapper logo-kia">
      <img src="../images/kia.png" alt="KIA 타이거즈" class="team-svg-badge team-logo-img">
    </div>`;
  }
  if (teamName.includes('삼성')) {
    return `<div class="team-logo-wrapper logo-samsung">
      <img src="../images/samsung.png" alt="삼성 라이온즈" class="team-svg-badge team-logo-img">
    </div>`;
  }
  if (teamName.includes('두산')) {
    return `<div class="team-logo-wrapper logo-doosan">
      <img src="../images/doosan.png" alt="두산 베어스" class="team-svg-badge team-logo-img">
    </div>`;
  }
  if (teamName.includes('키움')) {
    return `<div class="team-logo-wrapper logo-kiwoom">
      <img src="../images/kiwoom.png" alt="키움 히어로즈" class="team-svg-badge team-logo-img">
    </div>`;
  }
  if (teamName.includes('NC')) {
    return `<div class="team-logo-wrapper logo-nc">
      <img src="../images/nc.png" alt="NC 다이노스" class="team-svg-badge team-logo-img">
    </div>`;
  }
  return '';
}

// 쓰레기 뱃지 HTML 생성
function getWasteBadgeHtml(types) {
  return types.map(t => {
    let tagClass = 'tag-gray';
    if (t === '플라스틱' || t === '페트') tagClass = 'tag-blue';
    else if (t === '캔') tagClass = 'tag-green';
    else if (t === '종이' || t === '비닐') tagClass = 'tag-purple';
    return `<span class="badge-tag ${tagClass}">${t}</span>`;
  }).join(' ');
}

// 사용자 목록 테이블 렌더링
function renderUsersTable(dataList) {
  const tbody = document.getElementById('userTableDataRows');
  if (!tbody) return;

  if (dataList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="padding: 36px; color: #94a3b8; font-size: 14px;">아직 오늘 분리배출한 참여자가 없습니다.</td></tr>`;
    return;
  }

  tbody.innerHTML = dataList.map(item => `
    <tr>
      <td class="col-seat">${escapeHtml(item.seat)}</td>
      <td class="col-team">
        <div class="team-inline-cell">
          ${getUserTeamLogo(item.team)}
          <span class="team-name-text">${escapeHtml(item.team)}</span>
        </div>
      </td>
      <td class="col-recycle-count font-bold">${item.count}회</td>
      <td class="col-waste-types">
        <div class="waste-badge-group">
          ${getWasteBadgeHtml(item.types)}
        </div>
      </td>
    </tr>
  `).join('');
}

// 참여·이벤트 관리 상단 탭 전환 및 서브뷰 동기화
function switchEngagementSubtab(tabName) {
  const tabBtnUsers = document.getElementById('tabBtnUsers');
  const tabBtnEvents = document.getElementById('tabBtnEvents');
  const subviewUsers = document.getElementById('subview-users');
  const subviewEvents = document.getElementById('subview-events');
  const subnavItems = document.querySelectorAll('.nav-sub-list .nav-sub-item');

  // 상단 탭 버튼 상태 갱신
  if (tabBtnUsers) tabBtnUsers.classList.toggle('active', tabName === 'users');
  if (tabBtnEvents) tabBtnEvents.classList.toggle('active', tabName === 'events');

  // 서브뷰 화면 전환
  if (subviewUsers) {
    subviewUsers.style.display = tabName === 'users' ? 'block' : 'none';
    subviewUsers.classList.toggle('active', tabName === 'users');
  }
  if (subviewEvents) {
    subviewEvents.style.display = tabName === 'events' ? 'block' : 'none';
    subviewEvents.classList.toggle('active', tabName === 'events');
  }

  // 사이드바 서브메뉴 액티브 상태 동기화
  subnavItems.forEach(item => {
    const st = item.getAttribute('data-subtarget');
    item.classList.toggle('active', st === tabName);
  });
}

// 상단 서브네비게이션 탭 이벤트 설정
function setupEngagementEvents() {
  const tabBtnUsers = document.getElementById('tabBtnUsers');
  const tabBtnEvents = document.getElementById('tabBtnEvents');
  const eventsDatePickerBtn = document.getElementById('eventsDatePickerBtn');
  const eventsUserProfileBtn = document.getElementById('eventsUserProfileBtn');
  const eventSubPills = document.querySelectorAll('.event-sub-tab-pill');

  if (tabBtnUsers) {
    tabBtnUsers.addEventListener('click', () => {
      switchEngagementSubtab('users');
    });
  }

  if (tabBtnEvents) {
    tabBtnEvents.addEventListener('click', () => {
      switchEngagementSubtab('events');
    });
  }

  if (eventsDatePickerBtn) {
    eventsDatePickerBtn.addEventListener('click', () => {
      openCalendar(eventsDatePickerBtn);
    });
  }

  if (eventsUserProfileBtn) {
    eventsUserProfileBtn.addEventListener('click', () => {
      showToast("관리자 계정: 'admin_greenmatch' (최고 관리자)");
    });
  }

  eventSubPills.forEach(pill => {
    pill.addEventListener('click', () => {
      eventSubPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

}

// 팀 로고 (대시보드 '최근 분리배출 기록'의 팀 로고와 동일)
function getUserTeamLogo(teamName) {
  const metaKey = Object.keys(TEAM_META).find(id => TEAM_META[id].name === teamName);
  if (metaKey && metaKey !== 'hanwha' && metaKey !== 'lotte') {
    return `<div class="table-team-logo"><img src="${TEAM_META[metaKey].logo}" alt="${TEAM_META[metaKey].name}" class="team-svg team-logo-img"></div>`;
  }
  if (teamName.includes('한화')) {
    return `<div class="table-team-logo hanwha-logo">
      <img src="../images/hanwha.png" alt="한화 이글스" class="team-svg team-logo-img">
    </div>`;
  }
  if (teamName.includes('롯데')) {
    return `<div class="table-team-logo lotte-logo">
      <img src="../images/lotte.png" alt="롯데 자이언츠" class="team-svg team-logo-img">
    </div>`;
  }
  return '';
}

// 참여자 전체 목록 (총 237명) - 페이지마다 서로 다른 참여자가 나오도록 생성
/**
 * 실시간 참여자 목록 (사용자 관리 · 이벤트 관리 공용)
 * 대시보드 '오늘' 최근 분리배출 기록과 같은 서버 기록(오늘 날짜)을 좌석(팀 + 구역번호)별로 묶어 만든다.
 * 사용자 화면에서 분리배출하면 5초 안에 두 페이지 모두 갱신된다.
 */
let USER_ROWS = [];
// 이벤트 관리 실시간 참여자 목록: 분리배출 1번 = 1줄 (같은 좌석이 또 버리면 줄이 하나 더 생기고, 그 줄의 횟수는 2회)
let EVENT_ROWS = [];
let userRowsSignature = '';
const USER_PAGE_SIZE = 10;
const WASTE_LABELS = { plastic: '플라스틱', can: '캔', paper: '종이', general: '일반쓰레기' };
const WASTE_ORDER = ['플라스틱', '캔', '종이', '일반쓰레기'];
const participantViewRenderers = [];

// 같은 팀 + 같은 구역번호 = 같은 참여자 (구역번호를 입력하지 않은 기록은 각각 1명)
function participantKey(record, index) {
  return record.zone && record.zone !== '미입력' ? `${record.team}|${record.zone}` : `none-${index}`;
}

function buildParticipantRows(records) {
  const map = new Map();
  records.forEach((r, i) => {
    const key = participantKey(r, i);
    if (!map.has(key)) map.set(key, { seat: r.zone, team: r.teamName, count: 0, types: new Set(), lastTs: 0 });
    const row = map.get(key);
    row.count += 1;
    row.types.add(WASTE_LABELS[r.item] || '일반쓰레기');
    row.lastTs = Math.max(row.lastTs, r.ts || 0);
  });
  // 가장 최근에 분리배출한 참여자가 맨 위
  return [...map.values()]
    .sort((a, b) => b.lastTs - a.lastTs)
    .map(row => ({ ...row, types: WASTE_ORDER.filter(t => row.types.has(t)) }));
}

function buildEventRows(records) {
  const seen = new Map();
  return records
    .map((r, i) => ({ r, i }))
    .sort((a, b) => (a.r.ts || 0) - (b.r.ts || 0) || a.i - b.i)
    .map(({ r, i }) => {
      const key = participantKey(r, i);
      const nth = (seen.get(key) || 0) + 1;
      seen.set(key, nth);
      return { seat: r.zone, team: r.teamName, count: nth, ts: r.ts || 0 };
    })
    .reverse(); // 가장 최근 분리배출이 맨 위
}

async function loadTodayParticipants() {
  try {
    const response = await fetch(`/admin/api/recognition-logs?date=${encodeURIComponent(getTodayStr())}&limit=500`, { cache: 'no-store' });
    if (!response.ok) throw new Error('참여자 기록 조회 실패');
    const logs = await response.json();
    const records = Array.isArray(logs) ? logs.map(logToRecord) : [];
    const rows = buildParticipantRows(records);
    const signature = JSON.stringify(rows.map(r => [r.seat, r.team, r.count, r.types]));
    if (signature === userRowsSignature) return;
    // 추첨 중에는 목록 순서가 바뀌지 않도록 다음 갱신으로 미룸
    if (typeof isDrawing !== 'undefined' && isDrawing) return;
    userRowsSignature = signature;
    USER_ROWS = rows;
    EVENT_ROWS = buildEventRows(records);
    participantViewRenderers.forEach(fn => fn());
  } catch (error) {
    console.error('실시간 참여자 목록 불러오기 오류:', error);
  }
}

// 엑셀 다운로드 (CSV 내보내기) - 전체 참여자 목록
function exportUsersToExcel() {
  const headers = ['좌석 위치', '소속 구단', '분리수거 횟수', '분류한 쓰레기 종류'];
  const rows = USER_ROWS.map(u => [
    `"${u.seat}"`,
    `"${u.team}"`,
    `"${u.count}회"`,
    `"${u.types.join('/')}"`
  ]);

  const csvContent = '﻿' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `GREEN_MATCH_사용자관리_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('사용자 목록 엑셀(CSV) 다운로드가 완료되었습니다.');
}

/**
 * 기간별 누적 참여자 수 / 총 분리수거 횟수 (달력 + 전체·1년·3개월·1개월 버튼)
 */
const PERIOD_DATA_START = new Date(2025, 2, 1); // 집계 시작일 (2025.03.01)

// 실제 분리배출 기록(서버 DB, 분리배출 완료만)으로 기간 합계를 계산
let PERIOD_RECORDS = [];   // [{ day: 'YYYY-MM-DD', key: '팀|좌석' }]
let refreshPeriodStats = null;

async function loadPeriodRecords() {
  try {
    const response = await fetch('/admin/api/recognition-logs?limit=500', { cache: 'no-store' });
    if (!response.ok) throw new Error('기간 통계 기록 조회 실패');
    const logs = await response.json();
    PERIOD_RECORDS = (Array.isArray(logs) ? logs : []).map((log, i) => {
      const rec = logToRecord(log);
      return { day: String(log.created_at).slice(0, 10), key: participantKey(rec, `p${i}`) };
    });
    if (refreshPeriodStats) refreshPeriodStats();
  } catch (error) {
    console.error('기간 통계 불러오기 오류:', error);
  }
}

function periodSum(start, end) {
  const p = n => String(n).padStart(2, '0');
  const ds = d => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  const s = ds(start), e = ds(end);
  const people = new Set();
  let recycles = 0;
  PERIOD_RECORDS.forEach(r => {
    if (r.day >= s && r.day <= e) { people.add(r.key); recycles += 1; }
  });
  return { users: people.size, recycles };
}

function setupUsersPeriodStats() {
  const grid = document.getElementById('periodCalGrid');
  if (!grid) return;
  const monthText = document.getElementById('periodCalMonth');
  const rangeText = document.getElementById('periodRangeText');
  const picker = document.getElementById('periodRangePicker');
  const bar = document.getElementById('periodRangeBar');
  const panel = document.getElementById('periodMiniCal');
  const hint = document.getElementById('periodCalHint');
  const usersEl = document.getElementById('periodUsersValue');
  const recyclesEl = document.getElementById('periodRecyclesValue');
  const usersTrend = document.getElementById('periodUsersTrend');
  const recyclesTrend = document.getElementById('periodRecyclesTrend');
  const presetBtns = document.querySelectorAll('#periodPresetRow .period-preset-btn');

  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const DAY = 86400000;
  const fmt = d => `${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, '0')}. ${String(d.getDate()).padStart(2, '0')}`;
  const same = (a, b) => a && b && a.getTime() === b.getTime();
  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
  const fmtBar = d => {
    if (rangeStart.getFullYear() !== rangeEnd.getFullYear()) {
      return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}(${dayNames[d.getDay()]})`;
    }
    return `${d.getMonth() + 1}월 ${d.getDate()}일(${dayNames[d.getDay()]})`;
  };

  function setPanel(open) {
    panel.hidden = !open;
    bar.setAttribute('aria-expanded', String(open));
    if (open) {
      viewYear = rangeEnd.getFullYear();
      viewMonth = rangeEnd.getMonth();
      renderCal();
    } else if (picking) {
      // 종료일 선택 전에 닫으면 하루만 선택한 상태로 확정
      picking = false;
      updateStats();
    }
  }
  bar.addEventListener('click', () => setPanel(panel.hidden));
  document.addEventListener('click', e => {
    if (!panel.hidden && !e.composedPath().includes(picker)) setPanel(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) setPanel(false);
  });

  let rangeStart = PERIOD_DATA_START;
  let rangeEnd = today;
  let activePreset = 'all';
  let picking = false;
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  function presetRange(key) {
    let start;
    if (key === '1y') start = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate() + 1);
    else if (key === '3m') start = new Date(today.getFullYear(), today.getMonth() - 3, today.getDate() + 1);
    else if (key === '1m') start = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate() + 1);
    else start = PERIOD_DATA_START;
    if (start < PERIOD_DATA_START) start = PERIOD_DATA_START;
    return [start, today];
  }

  function trendText(cur, prev) {
    if (!prev) return '';
    const pct = (cur - prev) / prev * 100;
    return `${pct >= 0 ? '▲ +' : '▼ '}${pct.toFixed(1)}% (직전 동일 기간 대비)`;
  }

  function updateStats() {
    const sum = periodSum(rangeStart, rangeEnd);
    const days = Math.round((rangeEnd - rangeStart) / DAY) + 1;
    usersEl.textContent = `${sum.users.toLocaleString()}명`;
    recyclesEl.textContent = `${sum.recycles.toLocaleString()}회`;
    rangeText.textContent = `${fmtBar(rangeStart)} - ${fmtBar(rangeEnd)}`;
    hint.textContent = picking ? '종료일을 선택하세요' : '시작일과 종료일을 차례로 선택하세요';

    // 직전 동일 기간과 비교 (집계 시작일 이전이면 표시 안 함)
    const prevEnd = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), rangeStart.getDate() - 1);
    const prevStart = new Date(prevEnd.getFullYear(), prevEnd.getMonth(), prevEnd.getDate() - days + 1);
    if (prevStart >= PERIOD_DATA_START) {
      const prev = periodSum(prevStart, prevEnd);
      usersTrend.textContent = trendText(sum.users, prev.users);
      recyclesTrend.textContent = trendText(sum.recycles, prev.recycles);
    } else {
      usersTrend.textContent = '';
      recyclesTrend.textContent = '';
    }

    presetBtns.forEach(b => b.classList.toggle('active', b.dataset.preset === activePreset));
  }
  refreshPeriodStats = updateStats;

  function renderCal() {
    monthText.textContent = `${viewYear}년 ${viewMonth + 1}월`;
    grid.innerHTML = '';
    const first = new Date(viewYear, viewMonth, 1).getDay();
    const total = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (let i = 0; i < first; i++) {
      const blank = document.createElement('div');
      blank.className = 'cal-day empty';
      grid.appendChild(blank);
    }
    for (let day = 1; day <= total; day++) {
      const d = new Date(viewYear, viewMonth, day);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-day';
      cell.textContent = day;
      if (d < PERIOD_DATA_START || d > today) cell.classList.add('disabled');
      if (same(d, today)) cell.classList.add('is-today');
      if (d >= rangeStart && d <= rangeEnd) cell.classList.add('in-range');
      if (same(d, rangeStart)) cell.classList.add('range-start');
      if (same(d, rangeEnd)) cell.classList.add('range-end');
      cell.addEventListener('click', () => pickDate(d));
      grid.appendChild(cell);
    }
  }

  function pickDate(d) {
    if (!picking) {
      rangeStart = d;
      rangeEnd = d;
      picking = true;
    } else {
      if (d < rangeStart) { rangeEnd = rangeStart; rangeStart = d; } else { rangeEnd = d; }
      picking = false;
    }
    activePreset = null;
    updateStats();
    renderCal();
    if (!picking) setPanel(false);
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      [rangeStart, rangeEnd] = presetRange(btn.dataset.preset);
      activePreset = btn.dataset.preset;
      picking = false;
      viewYear = rangeEnd.getFullYear();
      viewMonth = rangeEnd.getMonth();
      updateStats();
      renderCal();
      setPanel(false);
    });
  });

  document.getElementById('periodCalPrev').addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCal();
  });
  document.getElementById('periodCalNext').addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCal();
  });

  updateStats();
  renderCal();
}

/**
 * 최신 당첨자 추첨 결과 - 이벤트 실시간 참여자 목록(EVENT_ROWS)에서 추첨
 * 분리수거 횟수가 많을수록 당첨 확률이 높다 (횟수 = 응모권 수)
 */
let latestWinner = null;

// 최근 당첨자 목록 (추첨하면 맨 위에 추가, 경품 지급 상태는 기본 '지급 대기' → 클릭하면 '지급 완료')
const RECENT_WINNERS = [
  { team: '한화 이글스',   seat: '102구역 1열 15번', done: true,  time: '07.28 14:32' },
  { team: '롯데 자이언츠', seat: '210구역 1열 21번', done: false, time: '07.27 16:20' },
  { team: 'LG 트윈스',     seat: '104구역 7열 4번', done: true,  time: '07.26 13:15' },
  { team: 'KIA 타이거즈',  seat: '305구역 16열 11번', done: true,  time: '07.25 15:42' },
  { team: '삼성 라이온즈', seat: '208구역 13열 7번', done: true,  time: '07.24 14:10' },
  { team: '한화 이글스',   seat: '118구역 13열 2번', done: true,  time: '07.23 17:05' },
  { team: '롯데 자이언츠', seat: '112구역 13열 10번', done: true,  time: '07.22 13:48' }
];
const RECENT_WINNERS_PREVIEW = 3;

// 당첨자 수 = 오늘 '당첨자 추첨'으로 뽑은 횟수 (서버 DB에 저장된 추첨 결과)
let todayDrawCount = 0;
async function loadTodayDrawCount() {
  try {
    const res = await fetch(`/admin/api/draws?date=${encodeURIComponent(getTodayStr())}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('추첨 결과 조회 실패');
    const draws = await res.json();
    todayDrawCount = Array.isArray(draws) ? draws.length : 0;
    renderEventKpis();
  } catch (error) {
    console.error('당첨자 수 불러오기 오류:', error);
  }
}

// 추첨 결과 저장 → 당첨자 수와 팀별 통계 당첨 횟수에 반영
async function saveDrawResult(winner) {
  todayDrawCount += 1;
  renderEventKpis();
  try {
    const teamId = Object.keys(TEAM_META).find(id => TEAM_META[id].name === winner.team) || '';
    const res = await fetch('/admin/api/draws', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamName: winner.team, teamId, zoneText: winner.seat })
    });
    if (!res.ok) throw new Error('추첨 결과 저장 실패');
    loadTodayDrawCount();
    if (typeof loadTeamLinkedData === 'function') loadTeamLinkedData();
  } catch (error) {
    console.error('추첨 결과 저장 오류:', error);
  }
}

// 총 참여자 수 = 오늘 실시간 참여자 목록 수, 당첨자 수 = 오늘 추첨 횟수
function renderEventKpis() {
  const totalEl = document.getElementById('eventTotalParticipants');
  const winnerEl = document.getElementById('eventWinnerCount');
  if (totalEl) totalEl.textContent = `${USER_ROWS.length.toLocaleString()}명`;
  if (winnerEl) winnerEl.textContent = `${todayDrawCount.toLocaleString()}명`;
}
let isWinnersExpanded = false;

function renderRecentWinners() {
  const tbody = document.getElementById('recentWinnersBody');
  if (!tbody) return;
  const list = isWinnersExpanded ? RECENT_WINNERS : RECENT_WINNERS.slice(0, RECENT_WINNERS_PREVIEW);
  tbody.innerHTML = list.map((w, i) => `
    <tr>
      <td>${w.team}</td>
      <td>${w.seat}</td>
      <td>${w.done
        ? '<span class="prize-pill-badge badge-done">✔ 지급 완료</span>'
        : `<button type="button" class="prize-pill-badge badge-waiting prize-toggle" data-index="${i}" title="클릭하면 지급 완료로 변경됩니다">✔ 지급 대기</button>`}</td>
      <td class="text-date-col">${w.time}</td>
    </tr>`).join('');
}

// '전체 기록 보기' 스타일 토글 버튼 (대시보드와 동일한 동작: 펼치면 아래로 더 나오고 다시 누르면 접힘)
function bindExpandToggle(btn, getState, setState) {
  if (!btn) return;
  const apply = () => {
    const open = getState();
    const label = btn.querySelector('span');
    const chev = btn.querySelector('.chevron-icon');
    if (label) label.textContent = open ? '기록 접기' : '전체 기록 보기';
    if (chev) chev.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
  };
  const toggle = () => { setState(!getState()); apply(); };
  btn.addEventListener('click', toggle);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
}

function setupRecentWinners() {
  renderRecentWinners();
  const tbody = document.getElementById('recentWinnersBody');
  if (tbody) {
    tbody.addEventListener('click', (e) => {
      const btn = e.target.closest('.prize-toggle');
      if (!btn) return;
      const w = RECENT_WINNERS[Number(btn.getAttribute('data-index'))];
      if (w) { w.done = true; renderRecentWinners(); }
    });
  }
  bindExpandToggle(
    document.getElementById('winnersToggleBtn'),
    () => isWinnersExpanded,
    (v) => { isWinnersExpanded = v; renderRecentWinners(); }
  );
}
let isDrawing = false;

function winnerCapSvg(team) {
  const isLotte = team.includes('롯데');
  const main = isLotte ? '#041E42' : '#1C1815';
  const accent = isLotte ? '#D11242' : '#f37321';
  const seam = isLotte ? '#0b2f5e' : '#2c2724';
  const letter = isLotte ? 'G' : 'E';
  return `
    <path d="M35 70 C 35 32, 60 22, 90 22 C 120 22, 138 38, 142 70 Z" fill="${main}"/>
    <path d="M90 22 C 90 40, 90 60, 90 70" stroke="${seam}" stroke-width="2"/>
    <circle cx="90" cy="22" r="4" fill="${accent}"/>
    <path d="M20 72 C 45 74, 115 74, 146 64 C 150 78, 120 92, 60 92 C 30 92, 18 82, 20 72 Z" fill="${main}" stroke="${accent}" stroke-width="3"/>
    <text x="88" y="58" font-family="'Impact', 'Arial Black', sans-serif" font-weight="900" font-size="28" fill="${accent}" text-anchor="middle" font-style="italic">${letter}</text>`;
}

// 이벤트 관리 페이지의 실시간 참여자 목록 (사용자 관리와 같은 데이터, 카드 + 전체화면 팝업 공용)
function renderEventLiveList() {
  const html = EVENT_ROWS.length === 0
    ? '<tr><td colspan="3" style="padding: 28px; color: #94a3b8; font-size: 14px; text-align: center;">아직 오늘 분리배출한 참여자가 없습니다.</td></tr>'
    : EVENT_ROWS.map((u, i) => `
    <tr data-index="${i}">
      <td>${escapeHtml(u.seat)}</td>
      <td><div class="team-inline-cell">${getUserTeamLogo(u.team)}<span class="team-name-text">${escapeHtml(u.team)}</span></div></td>
      <td class="font-bold">${u.count}회</td>
    </tr>`).join('');
  ['eventLiveRows', 'eventFullRows'].forEach(id => {
    const tbody = document.getElementById(id);
    if (tbody) tbody.innerHTML = html;
  });
  ['eventLiveTotal', 'eventFullTotal'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = EVENT_ROWS.length.toLocaleString();
  });
}

function markEventRow(index, cls) {
  const lists = [['eventLiveRows', 'eventLiveScroll'], ['eventFullRows', 'eventFullScroll']];
  let found = null;
  lists.forEach(([bodyId, boxId]) => {
    const tbody = document.getElementById(bodyId);
    if (!tbody) return;
    tbody.querySelectorAll('tr.is-rolling, tr.is-winner').forEach(r => r.classList.remove('is-rolling', 'is-winner'));
    const row = tbody.querySelector(`tr[data-index="${index}"]`);
    if (!row) return;
    row.classList.add(cls);
    const box = document.getElementById(boxId);
    if (box && box.offsetParent !== null) {
      box.scrollTop = row.offsetTop - box.clientHeight / 2 + row.offsetHeight / 2;
    }
    if (!found) found = row;
  });
  return found;
}

// 당첨자 정보를 카드/목록에 반영
function applyWinner(index, isNewDraw) {
  const winner = EVENT_ROWS[index];
  latestWinner = winner;

  const now = new Date();
  const p = n => String(n).padStart(2, '0');
  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
  const time = `${p(now.getHours())}:${p(now.getMinutes())}`;

  document.getElementById('winnerTeamName').textContent = winner.team;
  document.getElementById('winnerSeat').textContent = winner.seat;
  document.getElementById('winnerDrawTime').textContent =
    `추첨 일시 ${now.getFullYear()}.${p(now.getMonth() + 1)}.${p(now.getDate())} (${dayNames[now.getDay()]}) ${time}`;
  document.getElementById('winnerCap').innerHTML = winnerCapSvg(winner.team);
  const logo = document.querySelector('#winnerTeamRow .team-logo-wrapper');
  if (logo) logo.outerHTML = getTeamLogoSvg(winner.team);

  // 최근 당첨자 목록 맨 위에 새 당첨자 추가 (경품 지급 상태 기본값: 지급 대기)
  if (isNewDraw) {
    saveDrawResult(winner);
    RECENT_WINNERS.unshift({
      team: winner.team,
      seat: winner.seat,
      done: false,
      time: `${p(now.getMonth() + 1)}.${p(now.getDate())} ${time}`
    });
    renderRecentWinners();
  }

  markEventRow(index, 'is-winner');
}

// 추첨: 목록의 한 줄 = 응모권 1장 (2번 버린 좌석은 줄이 2개라 당첨 확률 2배)
// teamName이 있으면 그 팀 참여자 줄 중에서만 추첨
function getDrawCandidates(teamName) {
  const list = [];
  EVENT_ROWS.forEach((r, i) => { if (!teamName || r.team === teamName) list.push(i); });
  return list;
}
function pickWeightedIndex(teamName) {
  const c = getDrawCandidates(teamName);
  return c.length ? c[Math.floor(Math.random() * c.length)] : -1;
}

// 팀별 추첨 버튼 (오늘 경기 두 팀 + 전체) — 카드와 크게 보기 화면 모두
const DRAW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
// 버튼 팀 = 키오스크 팀(한화·롯데) + 오늘 참여자 목록에 있는 다른 팀
let drawButtonsKey = '';
function getDrawTeamIds() {
  const ids = ['hanwha', 'lotte'];
  EVENT_ROWS.forEach(r => {
    const id = Object.keys(TEAM_META).find(k => TEAM_META[k].name === r.team);
    if (id && !ids.includes(id)) ids.push(id);
  });
  return ids;
}
function renderDrawButtons() {
  const teams = getDrawTeamIds();
  const key = teams.join(',');
  if (key === drawButtonsKey || isDrawing) return;
  drawButtonsKey = key;
  const html = teams.map(id => {
    const m = TEAM_META[id];
    const short = m.name.split(' ')[0];
    return `<button type="button" class="btn-draw-winner btn-draw-team" data-team="${escapeHtml(m.name)}" style="--team-color:${m.color}">${DRAW_ICON}<span>${escapeHtml(short)} 추첨</span></button>`;
  }).join('') + `<button type="button" class="btn-draw-winner btn-draw-all" data-team="">${DRAW_ICON}<span>전체 추첨</span></button>`;
  document.querySelectorAll('.draw-team-group').forEach(g => {
    g.innerHTML = html;
    g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => drawRandomWinner(b.dataset.team || '', b)));
  });
}

function flashDrawButton(btn, text) {
  if (!btn) return;
  const span = btn.querySelector('span');
  if (!span) return;
  const orig = span.textContent;
  span.textContent = text;
  btn.classList.add('is-empty');
  setTimeout(() => { span.textContent = orig; btn.classList.remove('is-empty'); }, 1600);
}

// 랜덤으로 한 명 추첨 (룰렛처럼 훑은 뒤 확정)
function drawRandomWinner(teamName, srcBtn) {
  if (!EVENT_ROWS.length) {
    alertNoParticipants();
    return;
  }
  if (isDrawing) return;
  const candidates = getDrawCandidates(teamName);
  if (!candidates.length) {
    // 같은 팀 버튼 모두에 '참여자 없음' 잠깐 표시
    document.querySelectorAll(`.btn-draw-winner[data-team="${teamName}"]`).forEach(b => flashDrawButton(b, '참여자 없음'));
    return;
  }
  isDrawing = true;
  const btns = [...document.querySelectorAll('.draw-team-group .btn-draw-winner')];
  btns.forEach(b => { b.disabled = true; });
  document.querySelectorAll(`.btn-draw-winner[data-team="${teamName}"]`).forEach(b => b.classList.add('is-drawing'));

  const finalIndex = pickWeightedIndex(teamName);
  const started = Date.now();
  const timer = setInterval(() => {
    if (Date.now() - started < 1400) {
      markEventRow(candidates[Math.floor(Math.random() * candidates.length)], 'is-rolling');
      return;
    }
    clearInterval(timer);
    applyWinner(finalIndex, true);
    openWinnerModal();
    isDrawing = false;
    btns.forEach(b => { b.disabled = false; b.classList.remove('is-drawing'); });
    showToast(`당첨! ${EVENT_ROWS[finalIndex].team} ${EVENT_ROWS[finalIndex].seat} 참여자가 추첨되었습니다.`);
  }, 70);
}

function alertNoParticipants() {
  ['eventLiveRows', 'eventFullRows'].forEach(id => {
    const cell = document.querySelector(`#${id} td`);
    if (cell) cell.textContent = '아직 오늘 분리배출한 참여자가 없어 추첨할 수 없습니다.';
  });
}

// 실시간 참여자 목록 크게 보기 (전체화면)
function openEventFullscreen() {
  const overlay = document.getElementById('eventFullOverlay');
  if (!overlay) return;
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  const box = document.getElementById('eventFullScroll');
  if (box) box.scrollTop = 0;
}

function closeEventFullscreen() {
  const overlay = document.getElementById('eventFullOverlay');
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
}

// 당첨자 팝업
function openWinnerModal() {
  const overlay = document.getElementById('winnerModalOverlay');
  if (!overlay) return;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeWinnerModal() {
  const overlay = document.getElementById('winnerModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function setupWinnerModal() {
  const overlay = document.getElementById('winnerModalOverlay');
  if (!overlay) return;
  document.getElementById('winnerModalClose').addEventListener('click', closeWinnerModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeWinnerModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeWinnerModal();
  });
}

function setupLatestWinner() {
  renderEventLiveList();
  participantViewRenderers.push(renderEventLiveList);
  renderEventKpis();
  participantViewRenderers.push(() => renderEventKpis());
  loadTodayDrawCount();
  setupRecentWinners();
  setupWinnerModal();
  renderDrawButtons();
  participantViewRenderers.push(renderDrawButtons);

  const expandBtn = document.getElementById('btnExpandLive');
  if (expandBtn) expandBtn.addEventListener('click', openEventFullscreen);
  const fullClose = document.getElementById('eventFullClose');
  if (fullClose) fullClose.addEventListener('click', closeEventFullscreen);

  // Esc: 당첨자 팝업이 열려 있으면 그것만 닫히고, 아니면 전체화면을 닫는다 (캡처 단계에서 먼저 판단)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const winnerOverlay = document.getElementById('winnerModalOverlay');
    if (winnerOverlay && winnerOverlay.classList.contains('open')) return;
    closeEventFullscreen();
  }, true);
}

// 사용자 관리 상호작용 설정 (엑셀, 페이지네이션, 기간 통계)
function setupUsersManagementInteractions() {
  const excelBtn = document.getElementById('btnDownloadUsersExcel');
  const usersDatePickerBtn = document.getElementById('usersDatePickerBtn');
  const usersUserProfileBtn = document.getElementById('usersUserProfileBtn');
  const paginationBox = document.getElementById('usersPaginationBtns');
  const prevBtn = document.querySelector('#usersPaginationBtns .btn-page-arrow.prev');
  const nextBtn = document.querySelector('#usersPaginationBtns .btn-page-arrow.next');
  const btnCreateNewEvent = document.getElementById('btnCreateNewEvent');

  let userPage = 1;
  const pageCount = () => Math.max(1, Math.ceil(USER_ROWS.length / USER_PAGE_SIZE));

  // 현재 페이지의 참여자 목록 + 페이지 번호 버튼 렌더링
  function renderUserPage() {
    userPage = Math.min(userPage, pageCount());
    const start = (userPage - 1) * USER_PAGE_SIZE;
    renderUsersTable(USER_ROWS.slice(start, start + USER_PAGE_SIZE));

    if (paginationBox && nextBtn) {
      paginationBox.querySelectorAll('.btn-page-num').forEach(b => b.remove());
      for (let n = 1; n <= pageCount(); n++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn-page-num${n === userPage ? ' active' : ''}`;
        btn.textContent = String(n);
        btn.addEventListener('click', () => { userPage = n; renderUserPage(); });
        paginationBox.insertBefore(btn, nextBtn);
      }
    }
    if (prevBtn) prevBtn.disabled = userPage === 1;
    if (nextBtn) nextBtn.disabled = userPage === pageCount();

    const totalEl = document.getElementById('userTotalCountText');
    if (totalEl) totalEl.textContent = USER_ROWS.length.toLocaleString();
  }
  renderUserPage();
  participantViewRenderers.push(renderUserPage);

  // LIVE 옆에 오늘 날짜 표시
  const liveDateEl = document.getElementById('usersLiveDate');
  if (liveDateEl) {
    const now = new Date();
    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
    liveDateEl.textContent = `${now.getFullYear()}. ${String(now.getMonth() + 1).padStart(2, '0')}. ${String(now.getDate()).padStart(2, '0')} (${dayNames[now.getDay()]})`;
  }

  setupUsersPeriodStats();
  setupLatestWinner();
  // 기간별 누적 참여자 수: 실제 기록으로 계산, 오늘 기록이 바뀌면 다시 계산
  loadPeriodRecords();
  participantViewRenderers.push(loadPeriodRecords);

  // 오늘 분리배출 기록으로 실시간 참여자 목록을 채우고 5초마다 갱신
  loadTodayParticipants();
  setInterval(loadTodayParticipants, 5000);

  if (excelBtn) excelBtn.addEventListener('click', () => exportUsersToExcel());

  if (usersDatePickerBtn) {
    usersDatePickerBtn.addEventListener('click', () => openCalendar(usersDatePickerBtn));
  }

  if (usersUserProfileBtn) {
    usersUserProfileBtn.addEventListener('click', () => {
      showToast("관리자 계정: 'admin_greenmatch' (최고 관리자)");
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { if (userPage > 1) { userPage--; renderUserPage(); } });
  if (nextBtn) nextBtn.addEventListener('click', () => { if (userPage < pageCount()) { userPage++; renderUserPage(); } });

  if (btnCreateNewEvent) {
    btnCreateNewEvent.addEventListener('click', () => {
      showToast('새 이벤트 등록 모달이 열립니다.');
    });
  }
}


/**
 * 7. 쓰레기통 관리 인터랙션 (검색, 필터링, 지도 핀 클릭, 페이지네이션)
 */
function setupTrashBinsInteractions() {
  initStadiumDetail();
  setupBinHistory();
  const searchInput = document.getElementById('stadiumSearchInput');
  const tableBody = document.getElementById('stadiumTableBody');
  const filterSelect = document.getElementById('stadiumMapFilterSelect');
  const pins = document.querySelectorAll('.map-stadium-badge-pin');
  const datePickerBtn = document.getElementById('binsDatePickerBtn');
  const profileBtn = document.getElementById('binsUserProfileBtn');

  // 날짜 선택기 버튼
  if (datePickerBtn) {
    datePickerBtn.addEventListener('click', () => {
      const modal = document.getElementById('calendarModal');
      if (modal) modal.style.display = 'flex';
    });
  }

  // 프로필 버튼
  if (profileBtn) {
    profileBtn.addEventListener('click', () => {
      showToast('관리자 계정 정보: Super Admin (최고 관리자)');
    });
  }

  // 구장 검색 필터링
  if (searchInput && tableBody) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      const rows = tableBody.querySelectorAll('tr');

      rows.forEach(row => {
        const stadiumName = row.querySelector('.stadium-name-bold')?.textContent.toLowerCase() || '';
        const loc = row.querySelector('.stadium-loc-text')?.textContent.toLowerCase() || '';
        if (stadiumName.includes(query) || loc.includes(query)) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    });
  }

  // 지도 필터 드롭다운 변경 시
  if (filterSelect) {
    filterSelect.addEventListener('change', (e) => {
      const selected = e.target.value;
      pins.forEach(pin => {
        const stadium = pin.getAttribute('data-stadium');
        if (selected === 'all' || stadium === selected) {
          pin.style.opacity = '1';
          pin.style.transform = pin.classList.contains('pin-top') || pin.classList.contains('pin-bottom')
            ? 'translateX(-50%) scale(1)' : 'scale(1)';
        } else {
          pin.style.opacity = '0.35';
        }
      });

      if (tableBody) {
        const rows = tableBody.querySelectorAll('tr');
        rows.forEach(row => {
          if (selected === 'all') {
            row.style.display = '';
          } else {
            const stadiumName = row.querySelector('.stadium-name-bold')?.textContent || '';
            const match = (selected === 'jamsil' && stadiumName.includes('잠실')) ||
                          (selected === 'gocheok' && stadiumName.includes('고척')) ||
                          (selected === 'munhak' && stadiumName.includes('문학')) ||
                          (selected === 'suwon' && stadiumName.includes('수원')) ||
                          (selected === 'daegu' && stadiumName.includes('대구')) ||
                          (selected === 'gwangju' && stadiumName.includes('광주')) ||
                          (selected === 'sajik' && stadiumName.includes('사직')) ||
                          (selected === 'daejeon' && stadiumName.includes('대전')) ||
                          (selected === 'changwon' && stadiumName.includes('창원'));
            row.style.display = match ? '' : 'none';
          }
        });
      }
    });
  }

  // 지도 핀 클릭 시 해당 구장 포커스
  pins.forEach(pin => {
    pin.addEventListener('click', () => {
      const stadium = pin.getAttribute('data-stadium');
      const name = pin.querySelector('.pin-stadium-name')?.textContent || '';
      const count = pin.querySelector('.pin-count-val')?.textContent || '';
      showToast(`[${name}] 총 설치 ${count}의 현황을 조회합니다.`);

      if (filterSelect) {
        filterSelect.value = stadium;
        filterSelect.dispatchEvent(new Event('change'));
      }
    });
  });

  // 테이블 행 클릭 시 알림
  if (tableBody) {
    const rows = tableBody.querySelectorAll('tr');
    rows.forEach(row => {
      row.style.cursor = 'pointer';
      row.addEventListener('click', () => {
        const name = row.querySelector('.stadium-name-bold')?.textContent || '';
        showToast(`[${name}] 세부 설치 구역(1루/3루) 및 모니터링 정보를 조회합니다.`);
      });
    });
  }

  // 구장 상세 테이블 페이지네이션 버튼
  const pageBtns = document.querySelectorAll('.stadium-detail-table-card .btn-page-num');
  pageBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      pageBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const pageArrowBtns = document.querySelectorAll('.stadium-detail-table-card .btn-page-arrow');
  pageArrowBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.classList.contains('prev') ? '이전' : '다음';
    });
  });

  const pageSizeSelect = document.querySelector('.stadium-detail-table-card .user-page-size-select');
  if (pageSizeSelect) {
    pageSizeSelect.addEventListener('change', (e) => {
      showToast(`페이지당 ${e.target.value}개씩 표시합니다.`);
    });
  }

}

/**
 * 8. 구장별 상세 현황 데이터 (표 / 상단 KPI / 상태 현황 도넛이 모두 이 데이터를 기준으로 연동)
 *    issues: 점검이 필요한 쓰레기통 목록
 *    type 'full'  = 쓰레기 가득참, 'fault' = 기능적 문제
 */
const STADIUM_DATA = [
  { name: '잠실 야구장',          first: 45, third: 23, issues: [] },
  { name: '고척 스카이돔',        first: 28, third: 24, issues: [] },
  { name: '문학 야구장',          first: 32, third: 28, issues: [
    { side: '1루', no: 7,  type: 'full',  detail: '적재율 96% · 수거 필요' },
    { side: '3루', no: 15, type: 'fault', detail: '투입구 센서 오류 · 점수 적립 불가' }
  ] },
  { name: '수원 KT 위즈파크',     first: 27, third: 27, issues: [] },
  { name: '대구 삼성 라이온즈파크', first: 30, third: 26, issues: [] },
  { name: '광주 기아챔피언스필드', first: 24, third: 24, issues: [] },
  { name: '사직 야구장',          first: 30, third: 28, issues: [
    { side: '1루', no: 18, type: 'full',  detail: '적재율 98% · 수거 필요' },
    { side: '1루', no: 21, type: 'full',  detail: '적재율 94% · 수거 필요' },
    { side: '3루', no: 9,  type: 'fault', detail: '뚜껑 개폐 불량 · 현장 점검 필요' }
  ] },
  { name: '대전 한화생명 볼파크',  first: 26, third: 24, issues: [] },
  { name: '창원 NC 파크',         first: 24, third: 22, issues: [
    { side: '3루', no: 4, type: 'full', detail: '적재율 95% · 수거 필요' }
  ] }
];

const BIN_ISSUE_LABEL = { full: '쓰레기 가득참', fault: '기능 문제' };

function initStadiumDetail() {
  const tbody = document.getElementById('stadiumTableBody');
  if (!tbody) return;

  // 1) 표 렌더링
  tbody.innerHTML = STADIUM_DATA.map((s, i) => {
    const total = s.first + s.third;
    const has = s.issues.length > 0;
    return `
      <tr class="${has ? 'stadium-row-alert' : ''}" data-stadium-index="${i}" ${has ? 'tabindex="0" role="button" title="클릭하여 점검 상세 보기"' : ''}>
        <td><div class="stadium-name-cell"><span class="stadium-name-bold">${s.name}</span></div></td>
        <td class="font-bold">${total}대</td>
        <td class="stadium-loc-text">1루 ${s.first}대 <span class="loc-divider">|</span> 3루 ${s.third}대</td>
        <td>
          <div class="stadium-status-cell ${has ? '' : 'stadium-status-empty'}">
            ${has ? '<span class="status-check-badge"><span class="status-dot"></span>점검</span>' : ''}
            <svg class="row-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </td>
      </tr>`;
  }).join('');

  // 2) 상단 KPI + 도넛 연동
  updateBinSummaryFromStadiums();

  // 3) 점검 행 클릭 → 팝업
  tbody.addEventListener('click', (e) => {
    const row = e.target.closest('tr.stadium-row-alert');
    if (row) openBinIssueModal(Number(row.getAttribute('data-stadium-index')));
  });
  tbody.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('tr.stadium-row-alert');
    if (row) { e.preventDefault(); openBinIssueModal(Number(row.getAttribute('data-stadium-index'))); }
  });

  // 4) 팝업 닫기
  const overlay = document.getElementById('binIssueModalOverlay');
  const closeBtn = document.getElementById('binIssueModalClose');
  if (overlay) {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeBinIssueModal(); });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeBinIssueModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBinIssueModal(); });
}

function updateBinSummaryFromStadiums() {
  const total = STADIUM_DATA.reduce((sum, s) => sum + s.first + s.third, 0);
  const fullCnt = STADIUM_DATA.reduce((sum, s) => sum + s.issues.filter(x => x.type === 'full').length, 0);
  const faultCnt = STADIUM_DATA.reduce((sum, s) => sum + s.issues.filter(x => x.type === 'fault').length, 0);
  const checkCnt = fullCnt + faultCnt;
  const normalCnt = total - checkCnt;
  const pct = (n) => (total > 0 ? (n / total * 100).toFixed(1) : '0.0');
  const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };

  // 상단 KPI 카드
  const avg = STADIUM_DATA.length ? Math.round(total / STADIUM_DATA.length * 10) / 10 : 0;
  setText('kpiTotalBins', `${total}대`);
  setText('kpiAvgBins', `${avg}대`);
  setText('kpiNormalBins', `${normalCnt}대`);
  setText('kpiNormalPct', `${pct(normalCnt)}%`);
  setText('kpiCheckBins', `${checkCnt}대`);
  setText('kpiCheckPct', `${pct(checkCnt)}%`);

  // 쓰레기통 상태 현황 (도넛 + 범례)
  setText('donutCenterTotal', `${total}대`);
  setText('legendNormal', `${normalCnt}대 (${pct(normalCnt)}%)`);
  setText('legendFull', `${fullCnt}대 (${pct(fullCnt)}%)`);
  setText('legendFault', `${faultCnt}대 (${pct(faultCnt)}%)`);

  const C = 2 * Math.PI * 38;
  const GAP = 1.2;
  let acc = 0;
  [['donutSegNormal', normalCnt], ['donutSegFull', fullCnt], ['donutSegFault', faultCnt]].forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (!el || total === 0) return;
    const len = val / total * C;
    const dash = val > 0 ? Math.max(len - GAP, 0.6) : 0;
    el.setAttribute('stroke-dasharray', `${dash} ${C - dash}`);
    el.setAttribute('stroke-dashoffset', String(-acc));
    acc += len;
  });
}

function openBinIssueModal(index) {
  const s = STADIUM_DATA[index];
  const overlay = document.getElementById('binIssueModalOverlay');
  if (!s || !overlay) return;

  const fullCnt = s.issues.filter(x => x.type === 'full').length;
  const faultCnt = s.issues.filter(x => x.type === 'fault').length;
  document.getElementById('binIssueModalTitle').textContent = `${s.name} 점검 필요 쓰레기통`;
  document.getElementById('binIssueModalSub').textContent =
    `총 ${s.issues.length}대 · 쓰레기 가득참 ${fullCnt}대 · 기능 문제 ${faultCnt}대`;

  const sorted = [...s.issues].sort((a, b) => a.side.localeCompare(b.side, 'ko') || a.no - b.no);
  document.getElementById('binIssueList').innerHTML = sorted.map(it => `
    <li class="bin-issue-item">
      <div class="bin-issue-loc">
        <span class="bin-issue-side">${it.side}</span>
        <span class="bin-issue-no">${it.no}번</span>
      </div>
      <div class="bin-issue-info">
        <span class="bin-issue-type type-${it.type}">${BIN_ISSUE_LABEL[it.type]}</span>
        <span class="bin-issue-detail">${it.detail}</span>
      </div>
    </li>`).join('');

  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeBinIssueModal() {
  const overlay = document.getElementById('binIssueModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
}


/**
 * 9. 쓰레기통 관리: 최근 설치 및 점검 이력 ('전체 기록 보기'를 누르면 아래로 더 나옴)
 */
const BIN_HISTORY = [
  { time: '2025.07.31 14:32', stadium: '잠실 야구장',          work: '쓰레기통 추가 설치 (1대)' },
  { time: '2025.07.30 16:20', stadium: '수원 KT 위즈파크',     work: '점검 완료 (1대)' },
  { time: '2025.07.29 11:15', stadium: '대구 삼성 라이온즈파크', work: '소프트웨어 업데이트' },
  { time: '2025.07.28 15:40', stadium: '문학 야구장',          work: '투입구 센서 교체 (2대)' },
  { time: '2025.07.27 10:05', stadium: '고척 스카이돔',        work: '쓰레기통 추가 설치 (2대)' },
  { time: '2025.07.26 17:30', stadium: '사직 야구장',          work: '점검 완료 (3대)' },
  { time: '2025.07.25 09:50', stadium: '광주 기아챔피언스필드', work: '소프트웨어 업데이트' },
  { time: '2025.07.24 13:20', stadium: '대전 한화생명 볼파크',  work: '뚜껑 개폐 장치 점검 (1대)' },
  { time: '2025.07.23 16:10', stadium: '창원 NC 파크',         work: '쓰레기통 추가 설치 (1대)' },
  { time: '2025.07.22 11:00', stadium: '잠실 야구장',          work: '점검 완료 (4대)' }
];
const BIN_HISTORY_PREVIEW = 3;
let isBinHistoryExpanded = false;

function renderBinHistory() {
  const tbody = document.getElementById('binHistoryBody');
  if (!tbody) return;
  const list = isBinHistoryExpanded ? BIN_HISTORY : BIN_HISTORY.slice(0, BIN_HISTORY_PREVIEW);
  tbody.innerHTML = list.map(r => `
    <tr>
      <td class="text-date-col">${r.time}</td>
      <td style="font-weight: 500;">${r.stadium}</td>
      <td>${r.work}</td>
      <td><span class="inspection-status-badge badge-done">완료</span></td>
    </tr>`).join('');
}

function setupBinHistory() {
  renderBinHistory();
  bindExpandToggle(
    document.getElementById('binHistoryToggleBtn'),
    () => isBinHistoryExpanded,
    (v) => { isBinHistoryExpanded = v; renderBinHistory(); }
  );
}


/**
 * ==========================================================================
 * 데이터 관리 모듈 (AI 인식 기록 확인 / 정답 수정)
 * ==========================================================================
 */
// 사용자 화면(키오스크)의 실제 AI 인식 기록을 불러와 API 상태를 확인하고 정답을 기록하는 페이지
// - AI가 인식한 기록: AI 판단 = AI가 고른 종류, 실제 정답 = 관리자가 수정하기 전까지 AI 판단과 같다고 봄
// - 3번 모두 불분명해 사용자가 직접 고른 기록: AI 판단 = '정체불명', 실제 정답 = 사용자가 고른 종류
// - 예전 방식으로 저장된 불분명 기록(확신도 낮음): AI 판단 = '정체불명', 실제 정답 = 관리자가 입력 (확인 필요)
const DM_CATEGORIES = ['플라스틱', '캔', '종이', '일반쓰레기'];
const DM_LABEL = { plastic: '플라스틱', can: '캔', paper: '종이', general: '일반쓰레기' };
const DM_KEY_BY_LABEL = { 플라스틱: 'plastic', 캔: 'can', 종이: 'paper', 일반쓰레기: 'general' };
const DM_UNKNOWN = '정체불명';
const DM_STAT_COLORS = { 플라스틱: '#818cf8', 캔: '#6ee7b7', 종이: '#f87171', 일반쓰레기: '#c4b5fd' };

let dmRecords = [];
let dmShowAll = false;
let dmEditingRecord = null;
let dmSelectedAnswer = null;

function dmPad(n) { return String(n).padStart(2, '0'); }

function dmFormatDate(d) {
  return `${d.getFullYear()}.${dmPad(d.getMonth() + 1)}.${dmPad(d.getDate())} ${dmPad(d.getHours())}:${dmPad(d.getMinutes())}`;
}

function dmFormatNow() {
  const d = new Date();
  return `${dmFormatDate(d)}:${dmPad(d.getSeconds())}`;
}

function dmParseDb(value) {
  if (!value) return null;
  const d = new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? null : d;
}

function dmToday() {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

/** 서버 기록 1건 → 표에 쓸 형태 */
function dmFromLog(log) {
  const created = dmParseDb(log.created_at) || new Date(0);
  const corrected = dmParseDb(log.corrected_at);
  const source = log.source || 'ai';
  const aiLabel = source === 'ai' ? (DM_LABEL[log.category] || '일반쓰레기') : DM_UNKNOWN;
  const actualLabel = log.actual_category
    ? DM_LABEL[log.actual_category]
    : (source === 'ai' ? aiLabel : null);
  const thumbByCat = { plastic: 'bottle', can: 'can', paper: 'box', general: 'bag' };
  return {
    id: log.id,
    created,
    time: dmFormatDate(created),
    item: source === 'manual' ? '알 수 없음 (직접 선택)' : String(log.item_name || '이름 미확인'),
    thumb: source === 'ai' ? (thumbByCat[log.category] || 'box') : 'unknown',
    source,
    ai: aiLabel,
    actual: actualLabel,
    modified: corrected ? dmFormatDate(corrected) : null,
    completed: log.status !== 'pending'
  };
}

/** ok: 정답 / wrong: 오답 / failed: 인식 실패(정체불명) / pending: 실제 정답 미입력 */
function dmStatus(rec) {
  if (!rec.actual) return 'pending';
  if (rec.ai === DM_UNKNOWN) return 'failed';
  return rec.ai === rec.actual ? 'ok' : 'wrong';
}

function dmIsCorrect(rec) { return dmStatus(rec) === 'ok'; }

async function dmLoadRecords() {
  try {
    // AI 상태 확인용이라 분리배출 완료 전(대기) 인식 기록도 함께 불러옴
    const response = await fetch('/admin/api/recognition-logs?limit=500&include_pending=1', { cache: 'no-store' });
    if (!response.ok) throw new Error('AI 인식 기록 조회 실패');
    const logs = await response.json();
    // 대시보드 시연용 임의 기록(is_demo)은 AI 결과가 아니므로 제외
    dmRecords = (Array.isArray(logs) ? logs : []).filter(log => !log.is_demo).map(dmFromLog);
    const upd = document.getElementById('dmLastUpdate');
    if (upd) upd.textContent = dmFormatNow();
  } catch (error) {
    console.error('데이터 관리: AI 인식 기록 불러오기 오류:', error);
  }
  dmRenderTable();
  dmRenderSummary();
  dmRenderStats();
}

/** 물품 썸네일 SVG */
function dmThumbSvg(type) {
  const icons = {
    bottle: '<svg viewBox="0 0 44 36"><rect width="44" height="36" fill="#eaf1fb"/><rect x="19" y="3" width="6" height="4" rx="1" fill="#93c5fd"/><path d="M18 8h8l3 6v16a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V14z" fill="#bfdbfe" stroke="#60a5fa" stroke-width="1.2"/><line x1="15.5" y1="20" x2="28.5" y2="20" stroke="#60a5fa" stroke-width="1"/></svg>',
    cup:    '<svg viewBox="0 0 44 36"><rect width="44" height="36" fill="#f6f1ea"/><path d="M13 9h18l-2.5 23h-13z" fill="#fffaf2" stroke="#d6c7b0" stroke-width="1.2"/><rect x="12" y="7" width="20" height="3" rx="1.5" fill="#e7dcc8"/></svg>',
    can:    '<svg viewBox="0 0 44 36"><rect width="44" height="36" fill="#e8edf5"/><rect x="14" y="5" width="16" height="27" rx="3" fill="#1e3a5f"/><rect x="14" y="5" width="16" height="3" rx="1" fill="#94a3b8"/><circle cx="22" cy="19" r="4" fill="#f59e0b"/></svg>',
    note:   '<svg viewBox="0 0 44 36"><rect width="44" height="36" fill="#f6f1ea"/><rect x="12" y="4" width="20" height="28" rx="2" fill="#fffaf0" stroke="#d6c7b0" stroke-width="1.2"/><line x1="16" y1="4" x2="16" y2="32" stroke="#d6c7b0" stroke-width="1"/><line x1="20" y1="12" x2="28" y2="12" stroke="#e2d6c0" stroke-width="1"/><line x1="20" y1="17" x2="28" y2="17" stroke="#e2d6c0" stroke-width="1"/></svg>',
    bag:    '<svg viewBox="0 0 44 36"><rect width="44" height="36" fill="#eaf1fb"/><path d="M14 10l3-4h10l3 4 2 22H12z" fill="#dbeafe" stroke="#93c5fd" stroke-width="1.2"/><path d="M17 6c0 4 10 4 10 0" fill="none" stroke="#93c5fd" stroke-width="1.2"/></svg>',
    box:    '<svg viewBox="0 0 44 36"><rect width="44" height="36" fill="#f6f1ea"/><path d="M8 12l14-6 14 6v16l-14 6-14-6z" fill="#e0c9a6" stroke="#b79d74" stroke-width="1.2"/><path d="M8 12l14 6 14-6M22 18v16" fill="none" stroke="#b79d74" stroke-width="1.2"/></svg>',
    unknown:'<svg viewBox="0 0 44 36"><rect width="44" height="36" fill="#fff7ed"/><circle cx="22" cy="18" r="11" fill="#ffedd5" stroke="#fdba74" stroke-width="1.2"/><path d="M18.5 15a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3" fill="none" stroke="#f97316" stroke-width="1.8" stroke-linecap="round"/><circle cx="22" cy="24.5" r="1.2" fill="#f97316"/></svg>'
  };
  return icons[type] || icons.box;
}

function dmEscape(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 조회 기간 (상단 날짜를 눌러 달력에서 선택). start/end가 null이면 전체 */
let dmRange = { start: null, end: null, preset: 'all' };

function dmInRange(rec) {
  if (!dmRange.start) return true;
  const day = new Date(rec.created.getFullYear(), rec.created.getMonth(), rec.created.getDate());
  return day >= dmRange.start && day <= dmRange.end;
}

function dmRangeLabel() {
  if (!dmRange.start) return '전체';
  const f = d => `${d.getFullYear()}.${dmPad(d.getMonth() + 1)}.${dmPad(d.getDate())}`;
  const same = dmRange.start.getTime() === dmRange.end.getTime();
  const prefix = { today: '오늘 ', '7d': '최근 7일 ', '30d': '최근 30일 ' }[dmRange.preset] || '';
  return `${prefix}${same ? f(dmRange.start) : `${f(dmRange.start)} ~ ${f(dmRange.end)}`}`;
}

function dmRangeRecords() { return dmRecords.filter(dmInRange); }

/** 기간(오늘/최근 7일/최근 30일) 안의 기록 */
function dmInPeriod(rec, period) {
  const limitDays = { today: 0, '7d': 6, '30d': 29 }[period];
  if (limitDays === undefined) return true;
  const day = new Date(rec.created.getFullYear(), rec.created.getMonth(), rec.created.getDate());
  const diff = Math.round((dmToday() - day) / 86400000);
  return diff >= 0 && diff <= limitDays;
}

/** 기간 필터 + 검색어 적용 */
function dmFilteredRecords() {
  const q = (document.getElementById('dmSearchInput')?.value || '').trim().toLowerCase();
  return dmRecords.filter(rec => {
    if (!dmInRange(rec)) return false;
    if (q && !`${rec.item} ${rec.ai} ${rec.actual || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

const DM_STATUS_BADGE = {
  ok:      { cls: 'dm-badge-ok', text: '정답', icon: '<path d="M8 12.5l2.7 2.7L16 9.8" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' },
  wrong:   { cls: 'dm-badge-no', text: '오답', icon: '<path d="M9 9l6 6M15 9l-6 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' },
  failed:  { cls: 'dm-badge-fail', text: '인식 실패', icon: '<path d="M12 7v6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.3" fill="#fff"/>' },
  pending: { cls: 'dm-badge-pending', text: '확인 필요', icon: '<path d="M12 7v5l3 2" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>' }
};

function dmRenderTable() {
  const tbody = document.getElementById('dmTableBody');
  if (!tbody) return;

  const all = dmFilteredRecords();
  const rows = dmShowAll ? all : all.slice(0, 5);

  if (all.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="dm-empty">조건에 맞는 인식 기록이 없습니다.</td></tr>';
  } else {
    tbody.innerHTML = rows.map((rec, i) => {
      const status = dmStatus(rec);
      const badge = DM_STATUS_BADGE[status];
      const aiTagCls = status === 'wrong' ? 'dm-tag-wrong' : (rec.ai === DM_UNKNOWN ? 'dm-tag-unknown' : '');
      return `
        <tr>
          <td class="dm-col-no">${i + 1}</td>
          <td class="dm-col-time">${rec.time}</td>
          <td>
            <div class="dm-item-cell">
              <span class="dm-thumb">${dmThumbSvg(rec.thumb)}</span>
              <span class="dm-item-name">${dmEscape(rec.item)}</span>
              ${rec.completed ? '' : '<span class="dm-pending-tag" title="AI가 인식했지만 사용자가 분리배출 완료를 누르지 않아 적립되지 않은 기록">완료 안 함</span>'}
            </div>
          </td>
          <td><span class="dm-tag ${aiTagCls}">${rec.ai}</span></td>
          <td>${rec.actual ? `<span class="dm-tag">${rec.actual}</span>` : '<span class="dm-col-mod">미입력</span>'}</td>
          <td>
            <span class="dm-badge ${badge.cls}">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/>${badge.icon}</svg>${badge.text}
            </span>
          </td>
          <td class="dm-col-mod">${rec.modified || '-'}</td>
          <td class="dm-col-action">
            <button type="button" class="dm-edit-btn" data-id="${rec.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
              수정
            </button>
          </td>
        </tr>`;
    }).join('');
  }

  const toggle = document.getElementById('dmToggleAllBtn');
  if (toggle) {
    toggle.style.display = all.length > 5 ? 'inline-flex' : 'none';
    toggle.querySelector('span').textContent = dmShowAll ? '접기' : '전체 기록 보기';
    toggle.classList.toggle('is-open', dmShowAll);
  }
}

/** KPI / 가이드 문구 갱신 (전체 기간 기준) */
function dmRenderSummary() {
  // 정답률 = AI 판단이 실제 정답과 같은 비율. 정체불명은 실제 정답 입력 여부와 상관없이 AI가 맞히지 못한 것으로 셈
  const ranged = dmRangeRecords();
  const total = ranged.length;
  const correct = ranged.filter(r => dmStatus(r) === 'ok').length;
  const wrong = total - correct; // 오답 + 정체불명
  const failed = ranged.filter(r => r.ai === DM_UNKNOWN).length;
  const pending = ranged.filter(r => dmStatus(r) === 'pending').length;
  const todayCount = dmRecords.filter(r => dmInPeriod(r, 'today')).length;
  const accuracy = total ? (correct / total) * 100 : 0;

  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('dmKpiTotal', `${total.toLocaleString()}건`);
  set('dmKpiWrong', `${wrong.toLocaleString()}건`);
  set('dmKpiAccuracy', total ? `${accuracy.toFixed(1)}%` : '-');

  // 카드 옆 증감 표시: 오늘 인식 건수 / 정체불명 건수
  const trends = document.querySelectorAll('#view-data-mgmt .dm-trend');
  if (trends[0]) { trends[0].textContent = `오늘 +${todayCount}건`; trends[0].className = 'dm-trend dm-trend-up'; }
  if (trends[1]) trends[1].style.display = 'none';
  if (trends[2]) { trends[2].textContent = `정체불명 ${failed}건`; trends[2].className = 'dm-trend dm-trend-down'; }

  document.querySelectorAll('#view-data-mgmt .dm-range-chip-text').forEach(el => { el.textContent = dmRangeLabel(); });

  set('dmGuideTitle', total === 0
    ? (dmRange.start ? '선택한 기간에는 AI 인식 기록이 없어요.' : '아직 AI 인식 기록이 없어요.')
    : `현재 정답률은 ${accuracy.toFixed(1)}%예요.${pending ? ` 실제 정답을 입력할 기록이 ${pending}건 있어요!` : ''}`);
}

/** 종류별 오답 통계: 오답·인식 실패 기록을 실제 정답 종류별로 묶음 */
function dmRenderStats() {
  const svg = document.getElementById('dmDonutSvg');
  const legend = document.getElementById('dmStatLegend');
  if (!svg || !legend) return;

  const inPeriod = dmRangeRecords();
  const wrongRecs = inPeriod.filter(r => dmStatus(r) !== 'ok');
  const counts = {};
  wrongRecs.forEach(r => { const k = r.actual || '정답 미입력'; counts[k] = (counts[k] || 0) + 1; });
  const stats = Object.keys(counts)
    .map(name => ({ name, count: counts[name], pct: (counts[name] / wrongRecs.length) * 100, color: DM_STAT_COLORS[name] || '#cbd5e1' }))
    .sort((a, b) => b.count - a.count);

  const C = 2 * Math.PI * 38;
  svg.querySelectorAll('.dm-donut-seg').forEach(el => el.remove());
  let offset = 0;
  stats.forEach(st => {
    const len = (st.pct / 100) * C;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('class', 'dm-donut-seg');
    c.setAttribute('cx', '50');
    c.setAttribute('cy', '50');
    c.setAttribute('r', '38');
    c.setAttribute('fill', 'transparent');
    c.setAttribute('stroke', st.color);
    c.setAttribute('stroke-width', '16');
    c.setAttribute('stroke-dasharray', `${len} ${C - len}`);
    c.setAttribute('stroke-dashoffset', `${-offset}`);
    svg.appendChild(c);
    offset += len;
  });

  legend.innerHTML = stats.length
    ? stats.map(st => `
    <li>
      <span class="dm-legend-name"><span class="legend-color-dot" style="background-color:${st.color};"></span>${st.name} (${st.count}건)</span>
      <strong>${st.pct.toFixed(1)}%</strong>
    </li>`).join('')
    : '<li><span class="dm-legend-name">이 기간에는 오답 기록이 없습니다.</span></li>';

  const rateEl = document.getElementById('dmDonutRate');
  if (rateEl) rateEl.textContent = inPeriod.length ? `${((wrongRecs.length / inPeriod.length) * 100).toFixed(1)}%` : '0%';

  // 가장 많이 틀린 품목: 전체 기간 오답·인식 실패 중 가장 많은 실제 정답 종류
  const allWrong = {};
  inPeriod.filter(r => ['wrong', 'failed'].includes(dmStatus(r))).forEach(r => { allWrong[r.actual] = (allWrong[r.actual] || 0) + 1; });
  const top = Object.keys(allWrong).sort((a, b) => allWrong[b] - allWrong[a])[0];
  const topEl = document.getElementById('dmKpiTopWrong');
  if (topEl) topEl.textContent = top || '-';
}

function dmOpenEdit(rec) {
  dmEditingRecord = rec;
  dmSelectedAnswer = rec.actual || null;
  const overlay = document.getElementById('dmEditOverlay');
  document.getElementById('dmEditSub').textContent = `${rec.time} 인식`;
  document.getElementById('dmEditThumb').innerHTML = dmThumbSvg(rec.thumb);
  document.getElementById('dmEditItemName').textContent = rec.item;
  document.getElementById('dmEditAi').textContent = rec.ai;
  dmRenderChips();
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
}

function dmCloseEdit() {
  const overlay = document.getElementById('dmEditOverlay');
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  dmEditingRecord = null;
}

function dmRenderChips() {
  const wrap = document.getElementById('dmEditChips');
  wrap.innerHTML = DM_CATEGORIES.map(c =>
    `<button type="button" class="dm-chip ${c === dmSelectedAnswer ? 'active' : ''}" data-answer="${c}">${c}</button>`
  ).join('');
}

async function dmSaveEdit() {
  const rec = dmEditingRecord;
  if (!rec || !dmSelectedAnswer) return;
  const saveBtn = document.getElementById('dmEditSave');
  if (saveBtn) saveBtn.disabled = true;
  try {
    const response = await fetch(`/admin/api/recognition-logs/${rec.id}/actual`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actual: DM_KEY_BY_LABEL[dmSelectedAnswer] })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || '저장 실패');
    rec.actual = dmSelectedAnswer;
    rec.modified = dmFormatDate(dmParseDb(result.corrected_at) || new Date());
    const upd = document.getElementById('dmLastUpdate');
    if (upd) upd.textContent = dmFormatNow();
    dmCloseEdit();
    dmRenderTable();
    dmRenderSummary();
    dmRenderStats();
  } catch (error) {
    console.error('실제 정답 저장 오류:', error);
    if (typeof showToast === 'function') showToast('실제 정답을 저장하지 못했습니다. 서버 연결을 확인해 주세요.');
  } finally {
    if (saveBtn) saveBtn.disabled = false;
  }
}

/** 조회 기간 달력: 날짜 하나 또는 시작일 → 종료일을 차례로 눌러 기간 선택 */
function setupDmRangePicker() {
  const picker = document.getElementById('dmRangePicker');
  const btn = document.getElementById('dmRangeBtn');
  const panel = document.getElementById('dmMiniCal');
  const grid = document.getElementById('dmCalGrid');
  const monthText = document.getElementById('dmCalMonth');
  const hint = document.getElementById('dmCalHint');
  const presetBtns = document.querySelectorAll('#dmPresetRow .period-preset-btn');
  if (!picker || !btn || !panel || !grid) return;

  const today = dmToday();
  const same = (a, b) => a && b && a.getTime() === b.getTime();
  let picking = false;
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  function apply() {
    dmShowAll = false;
    dmRenderTable();
    dmRenderSummary();
    dmRenderStats();
    presetBtns.forEach(b => b.classList.toggle('active', b.dataset.preset === dmRange.preset));
    hint.textContent = picking ? '종료일을 선택하세요 (같은 날을 누르면 하루만)' : '날짜 하나 또는 시작일과 종료일을 차례로 선택하세요';
  }

  function setPanel(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) {
      const base = dmRange.end || today;
      viewYear = base.getFullYear();
      viewMonth = base.getMonth();
      renderCal();
      apply();
    } else if (picking) {
      // 종료일을 고르기 전에 닫으면 시작일 하루로 확정
      picking = false;
      apply();
    }
  }

  function renderCal() {
    monthText.textContent = `${viewYear}년 ${viewMonth + 1}월`;
    grid.innerHTML = '';
    const first = new Date(viewYear, viewMonth, 1).getDay();
    const total = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (let i = 0; i < first; i++) {
      const blank = document.createElement('div');
      blank.className = 'cal-day empty';
      grid.appendChild(blank);
    }
    for (let day = 1; day <= total; day++) {
      const d = new Date(viewYear, viewMonth, day);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-day';
      cell.textContent = day;
      if (d > today) cell.classList.add('disabled');
      if (same(d, today)) cell.classList.add('is-today');
      if (dmRange.start && d >= dmRange.start && d <= dmRange.end) cell.classList.add('in-range');
      if (same(d, dmRange.start)) cell.classList.add('range-start');
      if (same(d, dmRange.end)) cell.classList.add('range-end');
      if (d <= today) cell.addEventListener('click', () => pickDate(d));
      grid.appendChild(cell);
    }
  }

  function pickDate(d) {
    if (!picking) {
      dmRange = { start: d, end: d, preset: null };
      picking = true;
    } else {
      dmRange = d < dmRange.start
        ? { start: d, end: dmRange.start, preset: null }
        : { start: dmRange.start, end: d, preset: null };
      picking = false;
    }
    renderCal();
    apply();
    if (!picking) setPanel(false);
  }

  presetBtns.forEach(b => {
    b.addEventListener('click', () => {
      const key = b.dataset.preset;
      const back = { today: 0, '7d': 6, '30d': 29 }[key];
      dmRange = back === undefined
        ? { start: null, end: null, preset: 'all' }
        : { start: new Date(today.getFullYear(), today.getMonth(), today.getDate() - back), end: today, preset: key };
      picking = false;
      renderCal();
      apply();
      setPanel(false);
    });
  });

  btn.addEventListener('click', () => setPanel(panel.hidden));
  document.getElementById('dmRangeChip')?.addEventListener('click', e => {
    e.stopPropagation();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setPanel(true);
  });
  document.addEventListener('click', e => {
    if (!panel.hidden && !e.composedPath().includes(picker)) setPanel(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) setPanel(false);
  });
  document.getElementById('dmCalPrev')?.addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCal();
  });
  document.getElementById('dmCalNext')?.addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCal();
  });
}

function setupDataMgmtInteractions() {
  if (!document.getElementById('view-data-mgmt')) return;

  const upd = document.getElementById('dmLastUpdate');
  if (upd) upd.textContent = dmFormatNow();
  dmLoadRecords();
  // 사용자 화면에서 새로 인식하면 바로 보이도록 10초마다 갱신 (수정 창이 열려 있으면 건너뜀)
  setInterval(() => { if (!dmEditingRecord) dmLoadRecords(); }, 10000);

  setupDmRangePicker();
  document.getElementById('dmSearchInput')?.addEventListener('input', () => { dmShowAll = false; dmRenderTable(); });

  const toggle = document.getElementById('dmToggleAllBtn');
  if (toggle) {
    const flip = () => { dmShowAll = !dmShowAll; dmRenderTable(); };
    toggle.addEventListener('click', flip);
    toggle.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  }

  // 새로고침: 서버에서 기록을 다시 불러오고, 업데이트 시각(초 단위)이 바뀌며 잠깐 강조됨
  document.getElementById('dmRefreshBtn')?.addEventListener('click', async e => {
    const btn = e.currentTarget;
    btn.classList.add('spin');
    btn.disabled = true;
    await dmLoadRecords();
    setTimeout(() => { btn.classList.remove('spin'); btn.disabled = false; }, 600);
    const pill = document.getElementById('dmRangeBtn');
    if (pill) {
      pill.classList.remove('dm-just-updated');
      void pill.offsetWidth;
      pill.classList.add('dm-just-updated');
    }
  });

  document.getElementById('dmTableBody')?.addEventListener('click', e => {
    const btn = e.target.closest('.dm-edit-btn');
    if (!btn) return;
    const rec = dmRecords.find(r => String(r.id) === btn.dataset.id);
    if (rec) dmOpenEdit(rec);
  });

  document.getElementById('dmEditChips')?.addEventListener('click', e => {
    const chip = e.target.closest('.dm-chip');
    if (!chip) return;
    dmSelectedAnswer = chip.dataset.answer;
    dmRenderChips();
  });

  document.getElementById('dmEditSave')?.addEventListener('click', dmSaveEdit);
  document.getElementById('dmEditCancel')?.addEventListener('click', dmCloseEdit);
  document.getElementById('dmEditClose')?.addEventListener('click', dmCloseEdit);
  document.getElementById('dmEditOverlay')?.addEventListener('click', e => {
    if (e.target.id === 'dmEditOverlay') dmCloseEdit();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && dmEditingRecord) dmCloseEdit();
  });
}
