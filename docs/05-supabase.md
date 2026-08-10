# 05. Supabase 데이터 설계 지침

## 1. 사용 목적

Supabase는 분석 데이터를 장기적으로 저장해야 할 때 사용할 수 있다.

현재 PRD의 핵심 사용자 기능은 분석 결과 표시이므로, DB 저장을 별도의 사용자 기능으로 확장하지 않는다.

---

## 2. 최소 테이블

테이블 이름:

`sentiment_analyses`

권장 구조:

| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | uuid | 기본 키 |
| input_text | text | 사용자가 입력한 텍스트 |
| sentiment | text | positive/neutral/negative |
| confidence | integer | 0~100 |
| reason | text | 분석 이유 |
| created_at | timestamptz | 생성 시각 |

---

## 3. 데이터 검증

DB에도 가능한 범위에서 제약조건을 둔다.

### sentiment

허용값:

```text
positive
neutral
negative
```

### confidence

```text
0 <= confidence <= 100
```

---

## 4. 보안

Supabase 연결 정보는 용도에 따라 구분한다.

서버에서만 사용하는 비밀 키는 환경변수로 저장한다.

예:

```text
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
```

Service Role Key를 브라우저에 노출하지 않는다.

---

## 5. 개인정보 최소화

사용자 이름, 이메일, IP 등의 정보를 요구사항 없이 저장하지 않는다.

분석에 필요한 텍스트와 결과만 저장한다.

단, 사용자가 입력한 텍스트 자체가 개인정보를 포함할 가능성이 있으므로 실제 서비스 운영 시 개인정보 처리 정책을 별도로 검토해야 한다.

---

## 6. 저장 실패

DB 저장 실패와 감성 분석 실패를 동일하게 취급하지 않는다.

권장 흐름:

```text
OpenAI 분석 성공
   ↓
결과 검증 성공
   ↓
사용자에게 결과 표시
   ↓
필요한 경우 DB 저장
```

DB 저장을 반드시 성공해야 하는 기능으로 바꾸려면 PRD를 먼저 수정한다.

---

## 7. 로컬 개발

`.env.example`에는 실제 비밀값을 넣지 않는다.

예:

```text
OPENAI_API_KEY=
OPENAI_MODEL=

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

실제 값은 로컬 `.env` 또는 Vercel 환경변수에 입력한다.

---

## 8. 완료 기준

- [ ] 테이블 구조가 문서와 일치
- [ ] sentiment 허용값 확인
- [ ] confidence 범위 확인
- [ ] 비밀 키가 Git에 포함되지 않음
- [ ] 서버 전용 키가 브라우저에 노출되지 않음
- [ ] 불필요한 개인정보를 저장하지 않음
