-- 087: preferences JSONB'sine atomik yazma + saat dilimi tek kaynak.
--
-- 1) patch_user_preferences: istemciler preferences'ı okuyup birleştirip tamamını yazıyordu
--    (profil, e-posta tercihleri, ekipman, planlama kuralları). İki cihaz aynı anda farklı
--    anahtar yazınca sonra gelen öncekini siliyordu. Birleştirme artık tek UPDATE ifadesinde
--    (`preferences || patch`) yapılır. SECURITY INVOKER: RLS geçerli, ayrıca p_user_id
--    oturumdaki kullanıcı olmalı. Satır yoksa hata verir, sessizce 0 satır etkilemez.
--    `||` sığdır: iç içe nesneler (planning) istemciden tam gönderilir.
--
-- 2) Saat dilimi: bildirim cron'ları notification_preferences.timezone okur (tek kaynak).
--    user_profiles.timezone yalnız aynası; send-email eski sürümü oradan okuyordu. Ayna
--    bu tetikleyiciyle her yazımda eşitlenir, mevcut farklar bir kez kapatılır.

CREATE OR REPLACE FUNCTION public.patch_user_preferences(p_user_id uuid, p_patch jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_prefs jsonb;
BEGIN
  IF p_user_id IS NULL OR p_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'not_allowed' USING ERRCODE = '42501';
  END IF;
  IF p_patch IS NULL OR jsonb_typeof(p_patch) <> 'object' THEN
    RAISE EXCEPTION 'invalid_patch' USING ERRCODE = '22023';
  END IF;

  UPDATE public.user_profiles
     SET preferences = COALESCE(preferences, '{}'::jsonb) || p_patch
   WHERE id = p_user_id
  RETURNING preferences INTO v_prefs;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'profile_not_found' USING ERRCODE = 'P0002';
  END IF;
  RETURN v_prefs;
END;
$$;

REVOKE ALL ON FUNCTION public.patch_user_preferences(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.patch_user_preferences(uuid, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.mirror_notification_timezone()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.user_profiles
     SET timezone = NEW.timezone
   WHERE id = NEW.user_id
     AND timezone IS DISTINCT FROM NEW.timezone;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notification_timezone_mirror ON public.notification_preferences;
CREATE TRIGGER notification_timezone_mirror
  AFTER INSERT OR UPDATE OF timezone ON public.notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public.mirror_notification_timezone();

UPDATE public.user_profiles p
   SET timezone = n.timezone
  FROM public.notification_preferences n
 WHERE n.user_id = p.id
   AND p.timezone IS DISTINCT FROM n.timezone;
