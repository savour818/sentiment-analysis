// ====================================================================
// Express 기반 로컬 개발 및 앱 웹 서버
// 파일 경로: server.js
// 설명: dotenv 로드, 정적 파일(HTML/CSS/JS) 서빙 및 /api/analyze API 라우팅을 담당합니다.
// ====================================================================

// 1. 환경 변수(.env 파일) 로드
require('dotenv').config();

const express = require('express');
const path = require('path');
const { handleAnalyzeRequest } = require('./api/analyze');

const app = express();
const PORT = process.env.PORT || 3000;

// 2. 미들웨어 설정
// JSON 형식의 요청 본문을 파싱합니다.
app.use(express.json());

// public 폴더 내의 정적 파일(index.html, style.css, app.js 등)을 서빙합니다.
app.use(express.static(path.join(__dirname, 'public')));

// 3. API 라우트 등록
// 감성 분석 요청 처리 엔드포인트
app.post('/api/analyze', handleAnalyzeRequest);

// 4. 기타 경로 요청 시 index.html 반환 (Single Page Application 지원)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 5. 서버 시작
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`MoodLens 서비스가 성공적으로 시작되었습니다.`);
  console.log(`- 접속 URL: http://localhost:${PORT}`);
  console.log(`- 환경: ${process.env.NODE_ENV || 'development'}`);
  console.log(`====================================================`);
});
