-- 086: Yılını planla
--
--   1. goals: 'year' ufku; çeyrek hedefin üstü yıl hedefi olabilir
--   2. year_reviews: yıl özetinin kullanıcı başına, yıl başına anlık görüntüsü
--      (sayılar istemcide hesaplanır; ertesi yılın 1 Şubat'ından sonra istemci üzerine yazmaz)
--   3. ai_model_routes: year_review rotası (AI yorumu ve çeyreklere bölme, yalnız Pro)
--
-- Hepsi idempotent.

-- ============================================================
-- 1. goals: yıl ufku
-- ============================================================
ALTER TABLE goals DROP CONSTRAINT IF EXISTS goals_horizon_check;
ALTER TABLE goals ADD CONSTRAINT goals_horizon_check
  CHECK (horizon IN ('year', 'quarter', 'month', 'week'));

-- Üst hedef aynı kullanıcının ve bir üst ufukta olmalı (hafta → ay → çeyrek → yıl).
CREATE OR REPLACE FUNCTION check_goal_parent()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  parent_horizon TEXT;
BEGIN
  IF NEW.parent_id IS NULL THEN
    RETURN NEW;
  END IF;
  SELECT horizon INTO parent_horizon FROM goals WHERE id = NEW.parent_id AND user_id = NEW.user_id;
  IF parent_horizon IS NULL THEN
    RAISE EXCEPTION 'parent_id kullanıcıya ait değil' USING ERRCODE = '42501';
  END IF;
  IF NOT ((NEW.horizon = 'week' AND parent_horizon = 'month')
       OR (NEW.horizon = 'month' AND parent_horizon = 'quarter')
       OR (NEW.horizon = 'quarter' AND parent_horizon = 'year')) THEN
    RAISE EXCEPTION 'üst hedef bir üst ufukta olmalı' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

-- ============================================================
-- 2. year_reviews
-- ============================================================
CREATE TABLE IF NOT EXISTS year_reviews (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year SMALLINT NOT NULL CHECK (year BETWEEN 2024 AND 2100),
  stats JSONB NOT NULL DEFAULT '{}'::jsonb,   -- YearStats (shared types/yearReview.ts)
  narrative JSONB,                            -- YearNarrative: AI yorumu, bir kez üretilir
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, year)
);

DROP TRIGGER IF EXISTS update_year_reviews_updated_at ON year_reviews;
CREATE TRIGGER update_year_reviews_updated_at
  BEFORE UPDATE ON year_reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE year_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "year_reviews_own" ON year_reviews;
CREATE POLICY "year_reviews_own" ON year_reviews
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- 3. AI rotası
-- ============================================================
INSERT INTO public.ai_model_routes (route, primary_model, fallback_model)
VALUES
  ('year_review', 'opus-5', 'sonnet-5')
ON CONFLICT (route) DO NOTHING;
