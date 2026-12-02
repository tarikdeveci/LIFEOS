-- 085_events_setup_step.sql
--
-- NEDEN: tanıtımdan sonra gelen "Haftanı anlat" adımının işe yarayıp yaramadığını
-- ölçmek için iki istemci olayı gerekiyor: setup_shown ve setup_skipped. Plan
-- çıkarma `ai_used` (kind life_setup) satırında, uygulanan plan da rutin, hedef ve
-- görev tablolarında zaten görünüyor; onlar için olay yazılmaz (078 ile aynı ilke).
--
-- İki kapı var, ikisi de genişler: tablo kısıtı (076'daki liste aynen korunur) ve
-- istemcinin yazabildiği adları sınırlayan politika (078'deki liste aynen korunur).

ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_name_check;
ALTER TABLE public.events ADD CONSTRAINT events_name_check CHECK (name IN (
  'paywall_view',
  'ai_used',
  'ai_fallback_notified',
  'account_gate_shown',  -- istemci yazar; props: reason, stage
  'guest_started',       -- yalnızca tetikleyici yazar
  'account_upgraded',    -- yalnızca tetikleyici yazar; props: guest_age_days
  'setup_shown',         -- istemci yazar; props: from (onboarding | app)
  'setup_skipped'        -- istemci yazar; props: from
));

DROP POLICY IF EXISTS "events_insert_own" ON public.events;
CREATE POLICY "events_insert_own" ON public.events
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND name IN ('paywall_view', 'account_gate_shown', 'setup_shown', 'setup_skipped')
  );
