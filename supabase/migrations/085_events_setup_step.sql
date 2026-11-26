-- 085_events_setup_step.sql
--
-- NEDEN: tanıtımdan sonra gelen "Haftanı anlat" adımının işe yarayıp yaramadığını
-- ölçmek için iki istemci olayı gerekiyor: setup_shown ve setup_skipped. Plan
-- çıkarma `ai_used` (kind life_setup) satırında, uygulanan plan da rutin, hedef ve
-- görev tablolarında zaten görünüyor; onlar için olay yazılmaz (078 ile aynı ilke).
--
-- 078'deki izin listesi aynen korunur, yalnızca bu iki ad eklenir.

DROP POLICY IF EXISTS "events_insert_own" ON public.events;
CREATE POLICY "events_insert_own" ON public.events
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND name IN ('paywall_view', 'account_gate_shown', 'setup_shown', 'setup_skipped')
  );
