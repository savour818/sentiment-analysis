# 01. 프로젝트 구조 및 생성 지침

## 목표

비전공자도 구조를 이해할 수 있고, Antigravity AI가 파일 위치를 추측하지 않도록 최소한의 구조를 정의한다.

## 권장 구조

```text
project-root/
├─ public/
│  ├─ index.html
│  ├─ css/
│  │  └─ style.css
│  └─ js/
│     └─ app.js
├─ server/
│  └─ analyze.js
├─ api/
│  └─ analyze.js
├─ supabase/
│  └─ schema.sql
├─ docs/
│  ├─ 01-project-structure.md
│  ├─ 02-ui-guidelines.md
│  ├─ 03-functional-spec.md
│  ├─ 04-openai-api.md
│  ├─ 05-supabase.md
│  └─ 06-testing-deployment.md
├─ .env.example
├─ .gitignore
├─ AGENTS.md
├─ PRD.md
├─ package.json
└─ README.md
```

## 구현 원칙

### Front-End

`public/` 아래에서 HTML, CSS, JS를 분리한다.

React 등의 프레임워크를 추가하지 않는다.

### Back-End

Node.js API를 사용한다.

Vercel에서 실행할 수 있는 서버리스 API 구조를 우선한다.

실제 파일명은 프로젝트 설정에 맞게 조정할 수 있지만, 기능 역할은 유지한다.

### API 역할

`POST /api/analyze`

책임:
1. 요청 검증
2. 입력 길이 검증
3. OpenAI API 호출
4. 결과 형식 검증
5. 클라이언트에 안전한 JSON 반환

## 생성 단계

1. 빈 프로젝트 생성
2. package.json 생성
3. public 파일 생성
4. API 파일 생성
5. 환경변수 예시 생성
6. Supabase 스키마 파일 생성 여부 결정
7. 로컬 실행
8. 브라우저에서 UI 확인
9. API 테스트
10. 배포

## 금지

- 한 파일에 모든 코드를 무리하게 몰아넣지 않는다.
- 외부 CDN에 의존하는 라이브러리를 필요 이상 추가하지 않는다.
- 비밀키를 코드에 하드코딩하지 않는다.
- 요구사항에 없는 페이지를 만들지 않는다.
