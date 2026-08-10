// ====================================================================
// 감성 분석 API 핸들러 (Node.js / Express 및 Vercel Serverless 호환)
// 파일 경로: api/analyze.js
// 설명: 클라이언트의 텍스트 입력을 검증한 후 OpenAI API를 호출하여 감성을 분석하고,
//       결과를 정규화하여 반환하며 Supabase에 선택적으로 로그를 저장합니다.
// ====================================================================

const { OpenAI } = require('openai');
const { createClient } = require('@supabase/supabase-js');

/**
 * OpenAI 클라이언트 초기화
 * 환경 변수에 OPENAI_API_KEY가 등록되어 있어야 합니다.
 */
function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    throw new Error('OPENAI_API_KEY가 .env 파일에 올바르게 설정되지 않았습니다.');
  }
  return new OpenAI({ apiKey });
}

/**
 * Supabase 클라이언트 초기화 (옵션)
 * 환경 변수가 설정된 경우에만 안전하게 Supabase 클라이언트를 생성합니다.
 */
function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (
    !supabaseUrl || 
    !supabaseKey || 
    supabaseUrl === 'your_supabase_project_url_here' || 
    supabaseKey === 'your_supabase_anon_key_here'
  ) {
    // Supabase 설정이 없거나 기본 플레이스홀더인 경우 null 반환
    return null;
  }

  return createClient(supabaseUrl, supabaseKey);
}

/**
 * 감성 분석 처리 메인 함수
 * @param {string} text - 분석할 텍스트
 * @returns {Promise<{sentiment: string, confidence: number, reason: string}>}
 */
async function analyzeSentiment(text) {
  // 1. 입력값 검증 (Front-End와 동일한 2,000자 및 빈문자열 규칙 적용)
  const trimmedText = typeof text === 'string' ? text.trim() : '';

  if (!trimmedText) {
    const error = new Error('텍스트를 입력해주세요.');
    error.statusCode = 400;
    throw error;
  }

  if (trimmedText.length > 2000) {
    const error = new Error('입력 가능한 글자 수를 초과했습니다. (최대 2,000자)');
    error.statusCode = 400;
    throw error;
  }

  // 2. OpenAI API 호출
  const openai = getOpenAIClient();
  const modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  // OpenAI 프롬프트 구성 (JSON 형식 강제)
  const systemPrompt = `
당신은 입력된 텍스트의 감성을 객관적으로 분석하는 AI 전문가입니다.
사용자의 입력 문장을 분석하여 다음 JSON 형식으로만 엄격하게 응답해야 합니다.

응답 형식 (JSON):
{
  "sentiment": "positive" | "neutral" | "negative",
  "confidence": 0에서 100 사이의 정수,
  "reason": "한국어로 작성된 한 문장의 짧고 명확한 감성 분석 근거"
}

제약사항:
1. sentiment 값은 반드시 "positive", "neutral", "negative" 셋 중 하나여야 합니다.
2. confidence는 분석 판단의 신뢰도를 백분율(0 ~ 100 사이의 숫자)로 작성하세요.
3. reason은 AI의 판단 이유를 한국어로 친절하게 작성하세요.
  `.trim();

  try {
    const completion = await openai.chat.completions.create({
      model: modelName,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: trimmedText }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2, // 일관성 있는 감성 분석을 위해 보수적인 temperature 사용
    });

    const responseContent = completion.choices[0]?.message?.content;
    if (!responseContent) {
      throw new Error('OpenAI로부터 응답을 받지 못했습니다.');
    }

    // 3. AI 응답 파싱 및 검증/정규화
    const parsedData = JSON.parse(responseContent);

    const validSentiments = ['positive', 'neutral', 'negative'];
    const normalizedSentiment = String(parsedData.sentiment || '').toLowerCase();
    const normalizedConfidence = Number(parsedData.confidence);
    const normalizedReason = String(parsedData.reason || '').trim();

    // 정규화 실패 시 안전하게 오류 처리
    if (
      !validSentiments.includes(normalizedSentiment) ||
      isNaN(normalizedConfidence) ||
      normalizedConfidence < 0 ||
      normalizedConfidence > 100 ||
      !normalizedReason
    ) {
      throw new Error('AI 결과 형식이 올바르지 않습니다.');
    }

    const result = {
      sentiment: normalizedSentiment,
      confidence: Math.round(normalizedConfidence),
      reason: normalizedReason
    };

    // 4. Supabase DB에 감성 분석 로그 저장 (옵션)
    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.from('sentiment_logs').insert([
          {
            input_text: trimmedText,
            sentiment: result.sentiment,
            confidence: result.confidence,
            reason: result.reason
          }
        ]);
      }
    } catch (dbError) {
      // DB 저장 실패가 사용자 분석 응답에 영향을 주지 않도록 경고 출력 후 무시
      console.warn('[Supabase Log Warning]: 로그 저장 실패 -', dbError.message);
    }

    return result;
  } catch (err) {
    console.error('[OpenAI Analysis Error]:', err.message);

    // 사용자에게는 내부 API 키나 스택 트레이스 대신 안심할 수 있는 메시지만 전달
    if (err.statusCode === 400) {
      throw err;
    }

    const userFriendlyError = new Error('분석에 실패했습니다. 잠시 후 다시 시도해주세요.');
    userFriendlyError.statusCode = 500;
    throw userFriendlyError;
  }
}

/**
 * Express / Node.js HTTP 라우터 핸들러 함수
 */
async function handleAnalyzeRequest(req, res) {
  try {
    const text = req.body?.text;
    const result = await analyzeSentiment(text);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      error: error.message || '분석에 실패했습니다. 잠시 후 다시 시도해주세요.'
    });
  }
}

module.exports = {
  analyzeSentiment,
  handleAnalyzeRequest
};
