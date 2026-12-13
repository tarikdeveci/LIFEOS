import { useCallback, useEffect, useState, type ComponentProps } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { router, useFocusEffect } from 'expo-router'
import { supabase } from '@/src/lib/supabase'
import { useCalendarStore } from '@/src/stores/calendarStore'
import { useBottomTabPadding } from '@/src/hooks/useBottomTabPadding'
import { useOnAppActive } from '@/src/hooks/useOnAppActive'
import { ScreenHeader } from '@/src/components/ui/ScreenHeader'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { showError } from '@/src/components/ui/Notice'
import { CsvImportSheet } from '@/src/components/workout/CsvImportSheet'
import { IntegrationsLink } from '@/src/components/settings/IntegrationsLink'
import { SupportCard } from '@/src/components/settings/SupportCard'
import { DataSourcesCard } from '@/src/components/settings/DataSourcesCard'
import { PlanningRulesSheet } from '@/src/components/settings/PlanningRulesSheet'
import { useTheme } from '@/src/contexts/ThemeContext'
import type { ThemeMode } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import type { Language } from '@/src/i18n'
import { PRIVACY_URL, openLegalPage } from '@/src/lib/legal'
import { fontSize, fontWeight, spacing, radius, tintOf } from '@/src/theme/tokens'

type IconName = ComponentProps<typeof Ionicons>['name']

const THEME_OPTIONS: { mode: ThemeMode; labelKey: 'acc_theme_light' | 'acc_theme_dark' | 'acc_theme_system'; icon: IconName }[] = [
  { mode: 'light',  labelKey: 'acc_theme_light',  icon: 'sunny-outline' },
  { mode: 'dark',   labelKey: 'acc_theme_dark',   icon: 'moon-outline' },
  { mode: 'system', labelKey: 'acc_theme_system', icon: 'phone-portrait-outline' },
]

const LANG_OPTIONS: { lang: Language; label: string; flag: string }[] = [
  { lang: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { lang: 'en', label: 'English', flag: '🇬🇧' },
]

/** Uygulama ayarları; Profil başlığındaki "Ayarlar" düğmesiyle açılır (2026-10-29). */
export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme()
  const { lang, setLang, t } = useLang()
  const { hasPermission: calendarGranted, refreshPermission } = useCalendarStore()
  // Saklı bayrak bayatlayabiliyor (izin ayarlardan geri alınınca); her görünüşte cihazdan oku.
  useFocusEffect(useCallback(() => { void refreshPermission() }, [refreshPermission]))
  useOnAppActive(() => { void refreshPermission() })
  const bottomPadding = useBottomTabPadding()
  const [userId, setUserId] = useState<string | null>(null)
  const [showCsvImport, setShowCsvImport] = useState(false)
  const [showRules, setShowRules] = useState(false)

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUserId(user?.id ?? null)
    }
    void loadUser()
  }, [])

  async function openExternalUrl(url: string) {
    try {
      await Linking.openURL(url)
    } catch {
      showError(`${t.acc_link_open_failed}. ${t.acc_link_open_failed_desc}`, { label: t.retry, onPress: () => void openExternalUrl(url) })
    }
  }

  return (
    <ScreenBackground>
      <ScreenHeader title={t.settings_title} back />
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing[5], paddingTop: spacing[3], paddingBottom: bottomPadding }} showsVerticalScrollIndicator={false}>
        <GroupLabel label={t.settings_group_connections} first />

        <IntegrationsLink />

        <LinkRow
          icon="calendar-outline"
          title={t.acc_calendar_sync}
          sub={calendarGranted ? t.acc_access_granted : t.acc_no_permission}
          subColor={calendarGranted ? colors.success : undefined}
          trailing="chevron-forward"
          onPress={() => router.push('/(tabs)/settings/calendar' as never)}
        />

        {/* API ve Otomasyon: web panelinde yönetilir */}
        <LinkRow
          icon="key-outline"
          title={t.acc_api_automation}
          sub={t.acc_api_automation_desc}
          trailing="open-outline"
          role="link"
          onPress={() => void openExternalUrl('https://lifeos.tr/settings')}
        />

        {/* CSV içe aktarma: Strong/Hevy/FitNotes */}
        <LinkRow
          icon="cloud-upload-outline"
          title={t.acc_import_workout}
          sub={t.acc_import_workout_desc}
          trailing="chevron-forward"
          onPress={() => setShowCsvImport(true)}
        />

        <GroupLabel label={t.settings_group_app} />

        <LinkRow
          icon="notifications-outline"
          title={t.acc_notifications}
          sub={t.acc_notifications_desc}
          trailing="chevron-forward"
          onPress={() => router.push('/(tabs)/settings/notifications' as never)}
        />

        {userId && (
          <LinkRow icon="options-outline" title={t.acc_plan_rules_title} sub={t.acc_plan_rules_desc} trailing="chevron-forward" onPress={() => setShowRules(true)} />
        )}

        {/* Language */}
        <GlassCard style={{ marginBottom: spacing[4] }}>
          <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary, marginBottom: spacing[4] }}>{t.acc_language}</Text>
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            {LANG_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.lang}
                onPress={() => setLang(opt.lang)}
                accessibilityRole="radio"
                accessibilityState={{ checked: lang === opt.lang }}
                style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], paddingVertical: spacing[3], borderRadius: radius.lg, backgroundColor: lang === opt.lang ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: lang === opt.lang ? tintOf(colors, colors.accent) : colors.border }}
              >
                <Text accessible={false} style={{ fontSize: fontSize.xl }}>{opt.flag}</Text>
                <Text style={{ fontSize: fontSize.sm, fontWeight: lang === opt.lang ? fontWeight.bold : fontWeight.regular, color: lang === opt.lang ? colors.accent : colors.textMuted }}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

        {/* Theme */}
        <GlassCard style={{ marginBottom: spacing[4] }}>
          <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary, marginBottom: spacing[4] }}>{t.acc_theme}</Text>
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            {THEME_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.mode}
                onPress={() => setMode(opt.mode)}
                accessibilityRole="radio"
                accessibilityState={{ checked: mode === opt.mode }}
                style={{ flex: 1, alignItems: 'center', gap: spacing[2], paddingVertical: spacing[3], borderRadius: radius.lg, backgroundColor: mode === opt.mode ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: mode === opt.mode ? tintOf(colors, colors.accent) : colors.border }}
              >
                <Ionicons name={opt.icon} size={20} color={mode === opt.mode ? colors.accent : colors.textMuted} />
                <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: mode === opt.mode ? colors.accent : colors.textMuted }}>
                  {t[opt.labelKey]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

        <GroupLabel label={t.settings_group_support} />

        {/* Puanla / paylaş / geri bildirim (Play test raporu 2026-09-30) */}
        <SupportCard />

        <GroupLabel label={t.settings_group_about} />

        <LinkRow
          icon="shield-checkmark-outline"
          title={t.acc_privacy_title}
          sub={t.acc_privacy_sub}
          trailing="open-outline"
          role="link"
          onPress={() => openLegalPage(PRIVACY_URL[lang])}
        />

        <DataSourcesCard />
      </ScrollView>

      {userId && (
        <>
          <CsvImportSheet visible={showCsvImport} onClose={() => setShowCsvImport(false)} userId={userId} />
          <PlanningRulesSheet visible={showRules} onClose={() => setShowRules(false)} userId={userId} />
        </>
      )}
    </ScreenBackground>
  )
}

interface LinkRowProps {
  icon: IconName
  title: string
  sub: string
  /** Alt satırın rengi; verilmezse ikincil metin rengi (durum bilgisi için anlamsal renk). */
  subColor?: string
  trailing: 'chevron-forward' | 'open-outline'
  role?: 'button' | 'link'
  onPress: () => void
}

/** Ayarlar ekranının tek satırlık dokunulabilir kartı: ikon, başlık, açıklama, sağda ok. */
function LinkRow({ icon, title, sub, subColor, trailing, role = 'button', onPress }: LinkRowProps) {
  const { colors } = useTheme()
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} accessibilityRole={role}>
      <GlassCard style={{ marginBottom: spacing[4] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
          <Ionicons name={icon} size={18} color={colors.textSecondary} accessible={false} importantForAccessibility="no" />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{title}</Text>
            <Text style={{ fontSize: fontSize.sm, color: subColor ?? colors.textMuted, marginTop: spacing[1] }}>{sub}</Text>
          </View>
          <Ionicons name={trailing} size={16} color={colors.textSubtle} />
        </View>
      </GlassCard>
    </TouchableOpacity>
  )
}

function GroupLabel({ label, first = false }: { label: string; first?: boolean }) {
  const { colors } = useTheme()
  return (
    <Text accessibilityRole="header" style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textMuted, marginTop: first ? 0 : spacing[2], marginBottom: spacing[3] }}>
      {label}
    </Text>
  )
}
