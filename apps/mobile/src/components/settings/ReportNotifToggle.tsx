import { useEffect, useState } from 'react'
import { View, Text, Switch } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { supabase } from '@/src/lib/supabase'
import { showError } from '@/src/components/ui/Notice'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

interface Props { userId: string }

/**
 * "Gün raporu" anahtarı (notification_preferences.report_enabled, 065). Kolon yoksa
 * okuma hata verir ve anahtar hiç görünmez. Yazma hatasında anahtar geri alınır.
 */
export function ReportNotifToggle({ userId }: Props) {
  const { colors } = useTheme()
  const { t } = useLang()
  const [enabled, setEnabled] = useState<boolean | null>(null)

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('notification_preferences')
          .select('report_enabled')
          .eq('user_id', userId)
          .maybeSingle()
        if (!alive || error) return
        setEnabled(data?.report_enabled ?? false)
      } catch {
        // Okunamadı: anahtar gösterilmez.
      }
    })()
    return () => { alive = false }
  }, [userId])

  if (enabled === null) return null

  const change = async (next: boolean) => {
    const previous = enabled
    setEnabled(next)
    const { error } = await supabase
      .from('notification_preferences')
      .upsert({ user_id: userId, report_enabled: next }, { onConflict: 'user_id' })
    if (error) {
      setEnabled(previous)
      showError(t.report_notif_save_failed, { label: t.retry, onPress: () => void change(next) })
    }
  }

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3], marginTop: spacing[4], paddingTop: spacing[4], borderTopWidth: 1, borderTopColor: colors.border }}>
      <Ionicons name="document-text-outline" size={18} color={colors.accent} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.textPrimary }}>{t.report_notif_title}</Text>
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{t.report_notif_sub}</Text>
      </View>
      <Switch
        accessibilityLabel={t.report_notif_title}
        value={enabled}
        onValueChange={(next) => void change(next)}
        trackColor={{ false: colors.border, true: colors.accent }}
        thumbColor={enabled ? colors.onFill : colors.textSubtle}
      />
    </View>
  )
}
