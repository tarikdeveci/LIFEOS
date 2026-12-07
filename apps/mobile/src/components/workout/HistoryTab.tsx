import { useState } from 'react'
import { ActivityIndicator, View, Text } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { fromDateString } from '@lifeos/shared'
import type { Workout } from '@lifeos/shared'
import { Button } from '../ui/Button'
import { GlassCard } from '../ui/GlassCard'
import { useTheme } from '../../contexts/ThemeContext'
import { useLang } from '../../contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '../../theme/tokens'

interface Props {
  history: Workout[]
  loading?: boolean
  error?: string | null
  /** Veri sahibi hatayi temizler ve basarisizlikta reject eder. */
  onRetry?: () => Promise<void>
}

/** Antrenman ekranının Geçmiş sekmesi: geçmiş antrenmanlar, tarih, süre ve durum rozetiyle. */
export function HistoryTab({ history, loading = false, error = null, onRetry }: Props) {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const HISTORY_COLOR: Record<string, string> = {
    completed: colors.success,
    in_progress: colors.workout,
    planned: colors.workout,
    skipped: colors.warning,
  }
  const [retrying, setRetrying] = useState(false)

  async function handleRetry() {
    if (!onRetry || retrying || loading) return
    setRetrying(true)
    try {
      await onRetry()
    } catch {
      // Hata store'a yazıldı, error prop'u ile görünür.
    } finally {
      setRetrying(false)
    }
  }

  if (error !== null) {
    return (
      <GlassCard padding={spacing[5]} noShadow>
        <View style={{ alignItems: 'center', gap: spacing[3] }}>
          <Text accessibilityRole="alert" style={{ fontSize: fontSize.base, color: colors.textPrimary, textAlign: 'center' }}>{t.wkf_history_error}</Text>
          <Button tone="workout" label={t.wkf_retry} onPress={() => void handleRetry()} loading={retrying || loading} disabled={!onRetry} style={{ minHeight: MIN_TOUCH, alignSelf: 'center' }} />
        </View>
      </GlassCard>
    )
  }

  if (loading || retrying) {
    return (
      <View accessible accessibilityRole="progressbar" accessibilityLabel={t.wkf_history_loading} accessibilityState={{ busy: true }} style={{ padding: spacing[8], alignItems: 'center', gap: spacing[3] }}>
        <ActivityIndicator color={colors.workout} />
        <Text style={{ fontSize: fontSize.base, color: colors.textSecondary }}>{t.wkf_history_loading}</Text>
      </View>
    )
  }
  const historyLabel = (s: string) => ({
    completed: t.wk_hist_completed, in_progress: t.wk_hist_in_progress, planned: t.wk_hist_planned, skipped: t.wk_hist_skipped,
  } as Record<string, string>)[s] ?? s

  if (history.length === 0) {
    return (
      <View style={{ paddingTop: spacing[8], alignItems: 'center', gap: spacing[3] }}>
        <Ionicons name="time-outline" size={48} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
        <Text style={{ fontSize: fontSize.base, color: colors.textSecondary, textAlign: 'center' }}>{t.wkf_history_empty}</Text>
      </View>
    )
  }

  return (
    <View style={{ gap: spacing[3] }}>
      {history.map((w) => (
        <GlassCard key={w.id} padding={spacing[4]} noShadow>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{w.name?.trim() || t.wk_workout}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>
                {fromDateString(w.date).toLocaleDateString(lang === 'en' ? 'en-US' : 'tr-TR', { day: 'numeric', month: 'short', weekday: 'short' })}
                {w.duration_minutes ? ` · ${t.wk_min_n.replace('{n}', String(w.duration_minutes))}` : ''}
              </Text>
            </View>
            <View style={{ paddingHorizontal: spacing[3], paddingVertical: spacing[1], borderRadius: radius.md, backgroundColor: tintOf(colors, HISTORY_COLOR[w.status] ?? colors.warning) }}>
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: HISTORY_COLOR[w.status] ?? colors.warning }}>
                {historyLabel(w.status)}
              </Text>
            </View>
          </View>
        </GlassCard>
      ))}
    </View>
  )
}
