// ====================================================================
// MoodLens — 클라이언트 인터랙션 및 API 통신 스크립트
// 파일 경로: public/app.js
// 설명: DOM 요소 제어, 글자 수 계산, 입력 검증, /api/analyze 호출,
//       결과 카드 및 에러 메시지 렌더링을 담당합니다.
// ====================================================================

document.addEventListener('DOMContentLoaded', () => {
  // 1. DOM 요소 선택
  const analyzeForm = document.getElementById('analyze-form');
  const textInput = document.getElementById('text-input');
  const charCounter = document.getElementById('char-counter');
  
  const submitBtn = document.getElementById('submit-btn');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnSpinner = submitBtn.querySelector('.btn-spinner');
  const resetBtn = document.getElementById('reset-btn');

  const errorBanner = document.getElementById('error-banner');
  const errorMessage = document.getElementById('error-message');

  const resultSection = document.getElementById('result-section');
  const sentimentBadge = document.getElementById('sentiment-badge');
  const confidenceText = document.getElementById('confidence-text');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const reasonText = document.getElementById('reason-text');

  // 상수 정의
  const MAX_CHAR_LIMIT = 2000;

  // ====================================================================
  // 2. 글자 수 카운팅 및 검증 함수
  // ====================================================================
  function updateCharCount() {
    const currentLength = textInput.value.length;
    charCounter.textContent = `${currentLength.toLocaleString()} / ${MAX_CHAR_LIMIT.toLocaleString()}자`;

    // 2,000자 접근 시 경고 스타일 적용
    if (currentLength > MAX_CHAR_LIMIT) {
      charCounter.classList.add('warning');
    } else {
      charCounter.classList.remove('warning');
    }

    // 입력이 시작되면 이전에 표시된 에러 메시지 숨기기
    if (currentLength > 0 && !errorBanner.classList.contains('hidden')) {
      hideError();
    }
  }

  // 글자 수 변경 이벤트 바인딩 (input, paste 동시 대응)
  textInput.addEventListener('input', updateCharCount);

  // ====================================================================
  // 3. 에러 표시 / 숨김 제어 함수
  // ====================================================================
  function showError(message) {
    errorMessage.textContent = message;
    errorBanner.classList.remove('hidden');
    // 접근성을 고려해 에러 메시지 위치로 포커스 안내 이동 가능
  }

  function hideError() {
    errorMessage.textContent = '';
    errorBanner.classList.add('hidden');
  }

  // ====================================================================
  // 4. 로딩 상태 제어 함수
  // ====================================================================
  function setLoading(isLoading) {
    if (isLoading) {
      submitBtn.disabled = true;
      btnText.textContent = '분석 중...';
      btnSpinner.classList.remove('hidden');
      resetBtn.classList.add('hidden');
      hideError();
    } else {
      submitBtn.disabled = false;
      btnText.textContent = '감성 분석하기';
      btnSpinner.classList.add('hidden');
    }
  }

  // ====================================================================
  // 5. 결과 카드 렌더링 함수
  // ====================================================================
  function renderResult(data) {
    const { sentiment, confidence, reason } = data;

    // 감성 배지 텍스트 및 클래스 업데이트
    sentimentBadge.className = 'sentiment-badge'; // 기본 초기화

    if (sentiment === 'positive') {
      sentimentBadge.textContent = '긍정 😊';
      sentimentBadge.classList.add('badge-positive');
    } else if (sentiment === 'negative') {
      sentimentBadge.textContent = '부정 🙁';
      sentimentBadge.classList.add('badge-negative');
    } else {
      sentimentBadge.textContent = '중립 😐';
      sentimentBadge.classList.add('badge-neutral');
    }

    // 신뢰도 퍼센트바 업데이트
    const safeConfidence = Math.min(100, Math.max(0, confidence));
    confidenceText.textContent = `${safeConfidence}%`;
    progressBarFill.style.width = `${safeConfidence}%`;

    // 분석 이유 텍스트 세팅 (XSS 방지를 위해 textContent 사용)
    reasonText.textContent = reason;

    // 결과 카드 노출 및 다시 작성 버튼 활성화
    resultSection.classList.remove('hidden');
    resetBtn.classList.remove('hidden');

    // 결과 카드가 화면에 부드럽게 보이도록 스크롤 이동
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ====================================================================
  // 6. 다시 작성하기 (초기화) 처리
  // ====================================================================
  resetBtn.addEventListener('click', () => {
    textInput.value = '';
    updateCharCount();
    hideError();
    resultSection.classList.add('hidden');
    resetBtn.classList.add('hidden');
    textInput.focus();
  });

  // ====================================================================
  // 7. 폼 제출 (감성 분석 요청) 이벤트 핸들러
  // ====================================================================
  analyzeForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // 기본 폼 제출(페이지 새로고침) 방지

    const rawInput = textInput.value;
    const trimmedInput = rawInput.trim();

    // 7-1. 프론트엔드 입력값 검증
    if (!trimmedInput) {
      showError('텍스트를 입력해주세요.');
      textInput.focus();
      return;
    }

    if (trimmedInput.length > MAX_CHAR_LIMIT) {
      showError(`입력 가능한 글자 수를 초과했습니다. (최대 ${MAX_CHAR_LIMIT.toLocaleString()}자)`);
      return;
    }

    // 7-2. 로딩 상태 켜기
    setLoading(true);

    try {
      // 7-3. 백엔드 분석 API 호출
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: trimmedInput }),
      });

      const responseData = await response.json();

      if (!response.ok || !responseData.success) {
        throw new Error(responseData.error || '분석에 실패했습니다. 잠시 후 다시 시도해주세요.');
      }

      // 7-4. 분석 결과 렌더링
      renderResult(responseData.data);
    } catch (err) {
      console.error('[클라이언트 분석 에러]:', err);
      showError(err.message || '분석 중 네트워크 오류가 발생했습니다.');
    } finally {
      // 7-5. 로딩 상태 끄기
      setLoading(false);
    }
  });

  // 초기 실행 시 글자 수 세팅
  updateCharCount();
});
