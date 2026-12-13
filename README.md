# 그린 매치 (GreenMatch)

야구장 관람객이 쓰레기를 카메라에 비추면 AI가 종류를 판별해 분리배출 방법을 안내하고, 응원팀 점수 적립과 좌석번호 경품 추첨으로 참여를 유도하는 스마트 분리수거 서비스입니다.

- 사용자(키오스크): https://chloe10561.mycafe24.com/
- 관리자 대시보드: https://chloe10561.mycafe24.com/admin/

## 기술 스택

- 화면: HTML, CSS, JavaScript
- 서버: Node.js + Express
- 데이터베이스: SQLite (`greenmatch.db`, 서버 실행 시 자동 생성)
- AI: OpenAI API (gpt-4o-mini) 이미지 분석
- 배포: 카페24 클라우드 서버 (nginx HTTPS, PM2)

## 폴더 구성

| 경로 | 내용 |
| --- | --- |
| `server.js` | 서버 본체 (AI 분석 요청, 기록 저장, 관리자 API) |
| `index.js` | 카페24 서버 시작 파일 (`server.js`를 불러옴) |
| `package.json` | 필요한 패키지 목록 |
| `index.html`, `css/style.css`, `js/app.js` | 사용자(키오스크) 화면 |
| `admin/` | 관리자 대시보드 화면 |
| `data/recycling.json` | 쓰레기 종류별 분리배출 안내 데이터 |
| `images/` | 로고, 캐릭터, 배경 이미지 |

## 내 컴퓨터에서 실행하기

1. Node.js 22 이상을 설치합니다.
2. 이 폴더에서 `npm install`을 실행합니다.
3. 같은 폴더에 `.env` 파일을 만들고 `OPENAI_API_KEY=본인 키`를 적습니다.
4. `npm start`를 실행하고 브라우저에서 http://localhost:3000 에 접속합니다.

`.env`(API 키)와 `greenmatch.db`(참여 기록)는 보안과 개인정보 때문에 저장소에 올리지 않습니다.
