# 03. 기능 상세 구현 지침

## 1. 상태 모델

Front-End 상태는 최소 다음 네 가지로 관리한다.

```text
initial
loading
success
error
```

### initial

분석 결과가 없는 초기 화면.

### loading

API 요청 중.

### success

정상적인 분석 결과가 존재함.

### error

분석 실패 또는 입력 오류.

---

## 2. 입력 처리

### 입력 규칙

- 문자열이어야 한다.
- trim 후 빈 문자열이면 실패.
- 최대 2,000자.
- `<script>` 등의 문자열을 HTML로 해석하지 않는다.

### 클라이언트 검증

사용자 경험을 위한 1차 검증.

### 서버 검증

보안을 위한 2차 검증.

**클라이언트 검증만 믿지 않는다.**

---

## 3. API 계약

### Endpoint

`POST /api/analyze`

### Request

```json
{
  "text": "분석할 문장"
}
```

### Success Response

```json
{
  "success": true,
  "data": {
    "sentiment": "positive",
    "confidence": 92,
    "reason": "긍정적인 표현과 만족을 나타내는 내용이 중심입니다."
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "INVALID_INPUT",
    "message": "텍스트를 입력해주세요."
  }
}
```

---

## 4. 오류 코드

최소 권장 코드:

| 코드 | 의미 |
|---|---|
| `INVALID_INPUT` | 입력 없음/잘못된 입력 |
| `INPUT_TOO_LONG` | 2,000자 초과 |
| `AI_REQUEST_FAILED` | OpenAI 요청 실패 |
| `AI_INVALID_RESPONSE` | AI 결과 형식 오류 |
| `INTERNAL_ERROR` | 기타 서버 오류 |

HTTP 상태 코드는 의미에 맞게 사용한다.

---

## 5. 결과 렌더링

서버에서 검증된 데이터만 사용한다.

### sentiment 매핑

```text
positive → 긍정
neutral  → 중립
negative → 부정
```

### confidence

`0 <= confidence <= 100`

범위를 벗어난 경우 성공 결과로 렌더링하지 않는다.

### reason

`textContent`를 사용하여 삽입한다.

`innerHTML`에 AI 응답을 직접 넣지 않는다.

---

## 6. 버튼 중복 요청

분석 중에는 버튼을 disabled 처리한다.

분석 완료 또는 오류 발생 후 다시 활성화한다.

---

## 7. 재분석

사용자가 textarea 내용을 수정하고 다시 분석할 수 있어야 한다.

새 분석 시작 시 이전 결과를 그대로 최신 결과처럼 보여주지 않도록 상태를 적절히 초기화한다.

---

## 8. 문자 수

화면에:

`현재 글자 수 / 2,000`

형태로 표시한다.

정확한 JavaScript 문자열 길이 기준을 사용한다.

---

## 9. 빈 입력

빈 입력은 OpenAI API에 보내지 않는다.

오류:

`텍스트를 입력해주세요.`

---

## 10. 서버 실패

네트워크 또는 서버 오류가 발생하면:

`분석에 실패했습니다. 잠시 후 다시 시도해주세요.`

개발 환경에서는 서버 로그로 원인을 확인할 수 있지만, 사용자 화면에 stack trace를 표시하지 않는다.

---

## 11. Supabase 저장

저장 기능을 실제로 연결하는 경우에도 분석 결과 표시가 먼저 성공해야 한다.

DB 저장 실패 때문에 사용자에게 분석 결과 전체를 실패로 보여줄 필요가 없는 구조를 우선 검토한다.

단, 저장을 필수 성공 조건으로 정의할 경우에는 PRD를 먼저 수정한다.

---

## 12. 기능 완료 기준

- [ ] 정상 입력 가능
- [ ] 빈 입력 차단
- [ ] 길이 초과 차단
- [ ] 로딩 표시
- [ ] API 요청
- [ ] 결과 검증
- [ ] 결과 표시
- [ ] 오류 표시
- [ ] 재분석 가능
- [ ] 중복 클릭 방지
