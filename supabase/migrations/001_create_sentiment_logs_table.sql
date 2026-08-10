-- ====================================================================
-- 감성 분석 로그 저장 테이블 생성 스크립트
-- 파일명: supabase/migrations/001_create_sentiment_logs_table.sql
-- 설명: 사용자의 감성 분석 결과 로그를 수집하고 저장하는 테이블입니다.
-- ====================================================================

-- 1. 기존 테이블이 존재할 경우 삭제 (필요 시 주석 해제하여 사용)
-- DROP TABLE IF EXISTS public.sentiment_logs;

-- 2. sentiment_logs 테이블 생성
CREATE TABLE IF NOT EXISTS public.sentiment_logs (
    -- id: 각 분석 로그의 고유 식별자 (UUID 자동 생성)
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- input_text: 사용자가 입력한 분석 대상 텍스트 (최대 2000자)
    input_text TEXT NOT NULL,
    
    -- sentiment: 감성 분석 결과 ('positive', 'neutral', 'negative' 중 하나)
    sentiment VARCHAR(20) NOT NULL CHECK (sentiment IN ('positive', 'neutral', 'negative')),
    
    -- confidence: AI 분석 신뢰도 백분율 (0 ~ 100 정수)
    confidence INTEGER NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
    
    -- reason: AI가 해당 감성으로 판단한 이유/근거 요약 문장
    reason TEXT NOT NULL,
    
    -- created_at: 데이터가 생성된 일시 (기본값: 현재 시각)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. 테이블 주석 및 컬럼 주석 추가 (데이터베이스 문서화)
COMMENT ON TABLE public.sentiment_logs IS '사용자 감성 분석 요청 및 AI 분석 결과 저장 로그 테이블';
COMMENT ON COLUMN public.sentiment_logs.id IS '감성 분석 로그 고유 식별자 (UUID)';
COMMENT ON COLUMN public.sentiment_logs.input_text IS '사용자가 입력한 원본 텍스트';
COMMENT ON COLUMN public.sentiment_logs.sentiment IS '감성 분석 결과 (positive, neutral, negative)';
COMMENT ON COLUMN public.sentiment_logs.confidence IS 'AI의 감성 분석 신뢰도 (0-100 백분율)';
COMMENT ON COLUMN public.sentiment_logs.reason IS 'AI 판단 이유';
COMMENT ON COLUMN public.sentiment_logs.created_at IS '분석 생성 일시';

-- 4. 보안 설정 (Row Level Security - RLS)
-- 테이블 수준 보안 정책을 활성화합니다.
ALTER TABLE public.sentiment_logs ENABLE ROW LEVEL SECURITY;

-- 5. 서버(Service Role) 및 익명 사용자가 로그를 입력(INSERT)할 수 있도록 허용하는 정책
CREATE POLICY "Allow anon insert for sentiment_logs" 
ON public.sentiment_logs 
FOR INSERT 
TO anon, authenticated, service_role 
WITH CHECK (true);
