import { useCallback, useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Linking } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import * as Notifications from 'expo-notifications'
import {
  BLOCK_REMINDER_CHOICES,
  DEFAULT_EMAIL_PREFERENCES,
  DEFAULT_PUSH_PREFERENCES,
  deviceTimeZone,
  type BlockReminderMinutes,
  type EmailPreferences,
  type PushPreferences,
} from '@lifeos/shared'
// Sorgu fonksiyonlari kok barrel'dan DEGIL: dairesel bagimlilik olmasin diye
// supabase/* ayri giristen disa aciliyor (packages/shared/src/index.ts).
import {
  getEmailPreferences,
  getPushPreferences,
  updateEmailPreferences,
  updatePushPreferences,
} from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { ScreenHeader } from '@/src/components/ui/ScreenHeader'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { ReportNotifToggle } from '@/src/components/settings/ReportNotifToggle'
import { Button } from '@/src/components/ui/Button'
import { showError } from '@/src/components/ui/Notice'
import { HourStepper, SectionTitle, ToggleRow } from '@/src/components/settings/NotificationControls'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useBottomTabPadding } from '@/src/hooks/useBottomTabPadding'
import { useOnAppActive } from '@/src/hooks/useOnAppActive'
import { requestOrOpenSettings } from '@/src/utils/permissions'
import { registerForPushNotificationsAsync } from '@/src/notifications/setup'
import { fontSize, fontWeight, spacing, radius, tintOf, MIN_TOUCH } from '@/src/theme/tokens'

/**
 * Bildirim ayarları.
 *
 * Bu ekrana kadar mobil uygulamada bildirimleri kapatmanın hiçbir yolu yoktu:
 * push tercihleri yalnızca veritabanında, e-posta tercihleri yalnızca web
 * panelinde düzenlenebiliyordu. Kullanıcının tek çıkışı, işletim sistemi
 * seviyesinde uygulamanın TÜM bildirimlerini kapatmaktı.
 *
 * İki farklı depoya yazıyor (bkz. types/notifications.ts): push tercihleri
 * notification_preferences tablosuna, e-posta tercihleri user_profiles
 * .preferences JSONB'sine. Ekran bu ayrımı kullanıcıya göstermiyor ama kod
 * seviyesinde ayrı tutuyor.
 */

export default function NotificationSettingsScreen() {
  const { colors } = useTheme()
  const { t } = useLang()
  const bottomPadding = useBottomTabPadding()

  const [userId, setUserId] = useState<string | null>(null)
  const [push, setPush] = useState<PushPreferences | null>(null)
  const [email, setEmail] = useState<EmailPreferences>(DEFAULT_EMAIL_PREFERENCES)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [osGranted, setOsGranted] = useState<boolean | null>(null)
  // Tercihler okunamadiginda ekran, kapali anahtarlarla dolu bir form
  // gostermemeli: kullanici bildirimlerin kapali oldugunu sanir, sunucudaki
  // satir ise acik kalir. Bu durumda formu hic gostermiyoruz.
  const [unavailable, setUnavailable] = useState(false)

  const load = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        // Oturum dusmus ya da getUser aga ulasamamis olabilir. Ikisinde de
        // elimizde kullanicinin gercek tercihleri yok.
        setUnavailable(true)
        setLoading(false)
        return
      }
      setUserId(user.id)
      setUnavailable(false)
      const [pushPrefs, emailPrefs, permission] = await Promise.all([
        getPushPreferences(supabase, user.id),
        getEmailPreferences(supabase, user.id),
        Notifications.getPermissionsAsync(),
      ])
      setPush(pushPrefs)
      setEmail(emailPrefs)
      setOsGranted(permission.status === 'granted')
    } catch (error) {
      console.warn('Bildirim tercihleri okunamadi:', error)
      setUnavailable(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // Sistem ayarlarından dönünce izni iki yönde de yeniden oku; yeni verildiyse token'ı kaydet.
  useOnAppActive(() => {
    if (osGranted === null) return
    void Notifications.getPermissionsAsync().then(({ status }) => {
      const granted = status === 'granted'
      if (granted && !osGranted) void registerForPushNotificationsAsync()
      setOsGranted(granted)
    })
  })

  const askPermission = async () => {
    const granted = await requestOrOpenSettings(Notifications.requestPermissionsAsync, Linking.openSettings)
    if (!granted) return
    setOsGranted(true)
    // Token yalnız açılışta kaydediliyordu; izin burada verilince bildirim gelmiyordu.
    void registerForPushNotificationsAsync()
  }

  /**
   * Anahtar önce ekranda çevriliyor, sonra yazılıyor; yazma başarısız olursa
   * GERİ ALINIYOR. Aksi hâlde kullanıcı bildirimi kapattığını sanır, sunucu
   * hâlâ açık bilir ve ertesi sabah bildirim gelir. Bu, ayarın hiç olmamasından
   * daha kötü: kullanıcı ayarın çalışmadığını değil, kendisinin yanlış
   * hatırladığını düşünür.
   */
  const patchPush = useCallback(
    async (patch: Partial<PushPreferences>) => {
      if (!userId || !push) return
      const previous = push
      setPush({ ...push, ...patch })
      setSaving(true)
      try {
        await updatePushPreferences(supabase, userId, patch)
      } catch (error) {
        setPush(previous)
        showError(t.acc_nf_save_failed, { label: t.retry, onPress: () => void patchPush(patch) })
        console.warn('push tercihi yazilamadi:', error)
      } finally {
        setSaving(false)
      }
    },
    [userId, push, t],
  )

  const patchEmail = useCallback(
    async (patch: Partial<EmailPreferences>) => {
      if (!userId) return
      const previous = email
      setEmail({ ...email, ...patch })
      setSaving(true)
      try {
        await updateEmailPreferences(supabase, userId, patch)
      } catch (error) {
        setEmail(previous)
        showError(t.acc_nf_save_failed, { label: t.retry, onPress: () => void patchEmail(patch) })
        console.warn('e-posta tercihi yazilamadi:', error)
      } finally {
        setSaving(false)
      }
    },
    [userId, email, t],
  )

  const emailHour = (time: string): number => {
    const parsed = Number(time.split(':')[0])
    return Number.isFinite(parsed) ? Math.min(23, Math.max(0, parsed)) : 8
  }

  if (loading) {
    return (
      <ScreenBackground>
        <ScreenHeader title={t.acc_notifications} back />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </ScreenBackground>
    )
  }

  // Tercihler okunamadi. Varsayilanlarla dolu bir form gostermek burada yanlis
  // olurdu: anahtarlar kullanicinin gercek ayarini degil, uydurdugumuz bir
  // degeri gosterir ve dokunuldugunda hicbir yere yazilamaz.
  if (unavailable) {
    return (
      <ScreenBackground>
        <ScreenHeader title={t.acc_notifications} back />
        <View style={{ flex: 1, paddingHorizontal: spacing[5], paddingTop: spacing[3] }}>
          <GlassCard>
            <View style={{ flexDirection: 'row', gap: spacing[3], alignItems: 'flex-start' }}>
              <Ionicons name="cloud-offline-outline" size={20} color={colors.warning} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
                  {t.acc_nf_load_failed_title}
                </Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing[1], lineHeight: 20 }}>
                  {t.acc_nf_load_failed_body}
                </Text>
                <View style={{ marginTop: spacing[3] }}>
                  <Button
                    label={t.retry}
                    variant="secondary"
                    onPress={() => {
                      setLoading(true)
                      void load()
                    }}
                  />
                </View>
              </View>
            </View>
          </GlassCard>
        </View>
      </ScreenBackground>
    )
  }

  return (
    <ScreenBackground>
      <ScreenHeader
        title={t.acc_notifications}
        back
        right={saving ? <ActivityIndicator size="small" color={colors.accent} /> : null}
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing[5], paddingTop: spacing[3], paddingBottom: bottomPadding }} showsVerticalScrollIndicator={false}>
        {/* Cihaz izni kapalıysa buradaki hiçbir ayar bildirim ürettirmez.
            Ayarları açık görüp bildirim alamamak en kafa karıştırıcı durum,
            o yüzden en üstte söylüyoruz. */}
        {osGranted === false && (
          <GlassCard style={{ marginBottom: spacing[5] }}>
            <View style={{ flexDirection: 'row', gap: spacing[3], alignItems: 'flex-start' }}>
              <Ionicons name="alert-circle-outline" size={20} color={colors.warning} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
                  {t.acc_nf_perm_off_title}
                </Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing[1], lineHeight: 20 }}>
                  {t.acc_nf_perm_off_body}
                </Text>
                <View style={{ marginTop: spacing[3] }}>
                  <Button
                    label={t.acc_nf_ask_permission}
                    variant="secondary"
                    onPress={() => void askPermission()}
                  />
                </View>
              </View>
            </View>
          </GlassCard>
        )}

        <SectionTitle>{t.acc_nf_section_push}</SectionTitle>

        <GlassCard style={{ marginBottom: spacing[4] }}>
          <ToggleRow
            icon="sunny-outline"
            title={t.acc_nf_morning}
            subtitle={t.acc_nf_morning_sub}
            value={push?.morning_enabled ?? false}
            onValueChange={(next) => void patchPush({ morning_enabled: next })}
          />
          <HourStepper
            label={t.acc_nf_morning}
            hour={push?.morning_hour ?? DEFAULT_PUSH_PREFERENCES.morning_hour}
            disabled={!push?.morning_enabled}
            onChange={(h) => void patchPush({ morning_hour: h })}
          />
        </GlassCard>

        <GlassCard style={{ marginBottom: spacing[4] }}>
          <ToggleRow
            icon="partly-sunny-outline"
            title={t.acc_nf_midday}
            subtitle={t.acc_nf_midday_sub}
            value={push?.midday_enabled ?? false}
            onValueChange={(next) => void patchPush({ midday_enabled: next })}
          />
          <HourStepper
            label={t.acc_nf_midday}
            hour={push?.midday_hour ?? DEFAULT_PUSH_PREFERENCES.midday_hour}
            disabled={!push?.midday_enabled}
            onChange={(h) => void patchPush({ midday_hour: h })}
          />
        </GlassCard>

        <GlassCard style={{ marginBottom: spacing[4] }}>
          <ToggleRow
            icon="moon-outline"
            title={t.acc_nf_evening}
            subtitle={t.acc_nf_evening_sub}
            value={push?.evening_enabled ?? false}
            onValueChange={(next) => void patchPush({ evening_enabled: next })}
          />
          <HourStepper
            label={t.acc_nf_evening}
            hour={push?.evening_hour ?? DEFAULT_PUSH_PREFERENCES.evening_hour}
            disabled={!push?.evening_enabled}
            onChange={(h) => void patchPush({ evening_hour: h })}
          />
          {userId && <ReportNotifToggle userId={userId} />}
        </GlassCard>

        <GlassCard style={{ marginBottom: spacing[4] }}>
          <ToggleRow
            icon="scale-outline"
            title={t.acc_nf_weigh}
            subtitle={t.acc_nf_weigh_sub}
            value={push?.weight_enabled ?? false}
            onValueChange={(next) => void patchPush({ weight_enabled: next })}
          />
          <HourStepper
            label={t.acc_nf_weigh}
            hour={push?.weight_hour ?? DEFAULT_PUSH_PREFERENCES.weight_hour}
            disabled={!push?.weight_enabled}
            onChange={(h) => void patchPush({ weight_hour: h })}
          />
        </GlassCard>

        <GlassCard style={{ marginBottom: spacing[5] }}>
          <ToggleRow
            icon="alarm-outline"
            title={t.acc_nf_block}
            subtitle={t.acc_nf_block_sub}
            value={push?.block_reminder_enabled ?? false}
            onValueChange={(next) => void patchPush({ block_reminder_enabled: next })}
          />
          <View
            style={{
              flexDirection: 'row',
              gap: spacing[2],
              marginTop: spacing[3],
              opacity: push?.block_reminder_enabled ? 1 : 0.35,
            }}
          >
            {BLOCK_REMINDER_CHOICES.map((minutes) => {
              const active = push?.block_reminder_minutes === minutes
              return (
                <TouchableOpacity
                  key={minutes}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active, disabled: !push?.block_reminder_enabled }}
                  disabled={!push?.block_reminder_enabled}
                  onPress={() => void patchPush({ block_reminder_minutes: minutes as BlockReminderMinutes })}
                  style={{
                    minHeight: MIN_TOUCH,
                    justifyContent: 'center',
                    paddingHorizontal: spacing[3],
                    paddingVertical: spacing[2],
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: active ? colors.accent : colors.border,
                    backgroundColor: active ? tintOf(colors, colors.accent) : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      fontSize: fontSize.sm,
                      fontWeight: active ? fontWeight.semibold : fontWeight.medium,
                      color: active ? colors.accent : colors.textSecondary,
                    }}
                  >
                    {minutes} {t.acc_unit_min_short}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </GlassCard>

        <SectionTitle>{t.acc_nf_section_email}</SectionTitle>

        <GlassCard style={{ marginBottom: spacing[4] }}>
          <ToggleRow
            icon="mail-outline"
            title={t.acc_nf_email_morning}
            subtitle={t.acc_nf_email_morning_sub}
            value={email.morning_enabled}
            onValueChange={(next) => void patchEmail({ morning_enabled: next })}
          />
          <HourStepper
            label={t.acc_nf_email_morning}
            hour={emailHour(email.morning_time)}
            disabled={!email.morning_enabled}
            onChange={(h) => void patchEmail({ morning_time: `${String(h).padStart(2, '0')}:00` })}
          />
        </GlassCard>

        <GlassCard style={{ marginBottom: spacing[5] }}>
          <ToggleRow
            icon="mail-open-outline"
            title={t.acc_nf_email_evening}
            subtitle={t.acc_nf_email_evening_sub}
            value={email.evening_enabled}
            onValueChange={(next) => void patchEmail({ evening_enabled: next })}
          />
          <HourStepper
            label={t.acc_nf_email_evening}
            hour={emailHour(email.evening_time)}
            disabled={!email.evening_enabled}
            onChange={(h) => void patchEmail({ evening_time: `${String(h).padStart(2, '0')}:00` })}
          />
        </GlassCard>

        {/* Saat dilimi burada yalnızca GÖSTERİLİYOR: cihazın saat diliminden
            otomatik ayarlanıyor. Elle değiştirilebilir olsaydı, seyahat eden
            kullanıcı iki kaynak arasında sıkışır ve yanlış saatte bildirim
            alırdı. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], justifyContent: 'center' }}>
          <Ionicons name="globe-outline" size={14} color={colors.textSubtle} accessible={false} importantForAccessibility="no" />
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>
            {t.acc_nf_timezone}
            {push?.timezone ?? deviceTimeZone()}
          </Text>
        </View>
      </ScrollView>
    </ScreenBackground>
  )
}
