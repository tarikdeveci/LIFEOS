// Yıl özeti: öne çıkan sayılar (ücretsiz), AI yorumu (Pro) ve metin paylaşımı.
import { useRef } from 'react'
import { View, Text, Share } from 'react-native'
import { captureRef } from 'react-native-view-shot'
import * as Sharing from 'expo-sharing'
import {
  formatYearShare,
  isShortYear,
  yearHighlights,
  yearShareCard,
  yearSpanWeeks,
  type YearHighlightKey,
  type YearShareCopy,
} from '@lifeos/shared'
import type { LoadedYearReview } from '@lifeos/shared/supabase'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { Button } from '@/src/components/ui/Button'
import { showError } from '@/src/components/ui/Notice'
import { YearShareCard, SHARE_CARD_PX } from './YearShareCard'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'
import type { Translations } from '@/src/i18n'

interface Props {
  review: LoadedYearReview
  planYear: number
  planGoalCount: number
  narrativeBusy: boolean
  narrativeError: string | null
  onReadNarrative: () => void
}

const LABEL: Record<YearHighlightKey, keyof Translations> = {
  tasks: 'year_hl_tasks',
  focusHours: 'year_hl_focusHours',
  workouts: 'year_hl_workouts',
  routines: 'year_hl_routines',
  meals: 'year_hl_meals',
  goals: 'year_hl_goals',
  activeDays: 'year_hl_activeDays',
  streak: 'year_hl_streak',
}

export function shareCopy(t: Translations): YearShareCopy {
  return {
    titleYear: t.year_share_title,
    titleShort: t.year_share_title_short,
    lines: {
      tasks: t.year_share_tasks,
      focusHours: t.year_share_focusHours,
      workouts: t.year_share_workouts,
      routines: t.year_share_routines,
      meals: t.year_share_meals,
      goals: t.year_share_goals,
      activeDays: t.year_share_activeDays,
      streak: t.year_share_streak,
    },
    goalsLine: t.year_share_goals_line,
    footer: t.year_share_footer,
  }
}

function formatDay(iso: string, locale: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long' })
}

export function YearRecap({ review, planYear, planGoalCount, narrativeBusy, narrativeError, onReadNarrative }: Props) {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US'
  const { stats, narrative } = review
  const short = isShortYear(stats)
  const highlights = yearHighlights(stats)
  const title = short
    ? t.year_recap_short.replace('{weeks}', String(yearSpanWeeks(stats)))
    : t.year_recap_title.replace('{year}', String(stats.year))
  const month = stats.busiestMonth
    ? new Date(stats.year, stats.busiestMonth - 1, 15).toLocaleDateString(locale, { month: 'long' })
    : null

  const cardRef = useRef<View>(null)

  async function shareText() {
    await Share.share({ message: formatYearShare(stats, shareCopy(t), planGoalCount, planYear) })
  }

  /** Görsel kart; yakalama ya da paylaşım olmazsa metne düşer. */
  async function share() {
    try {
      if (cardRef.current && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(cardRef, { format: 'png', result: 'tmpfile', ...SHARE_CARD_PX })
        await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' })
        return
      }
    } catch {
      // Görsel olmadı: aşağıda metin paylaşımına düşülür.
    }
    try {
      await shareText()
    } catch {
      showError(t.year_load_error)
    }
  }

  return (
    <View style={{ gap: spacing[3] }}>
      <View>
        <Text accessibilityRole="header" style={{ fontSize: fontSize['3xl'], fontWeight: fontWeight.bold, color: colors.textPrimary }}>
          {title}
        </Text>
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>
          {t.year_recap_range.replace('{since}', formatDay(stats.since, locale)).replace('{through}', formatDay(stats.through, locale))}
        </Text>
      </View>

      {highlights.length === 0 ? (
        <GlassCard padding={spacing[4]}>
          <Text style={{ fontSize: fontSize.base, color: colors.textMuted, lineHeight: 22 }}>{t.year_recap_empty}</Text>
        </GlassCard>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
          {highlights.map((h) => (
            <GlassCard key={h.key} padding={spacing[4]} style={{ flexBasis: '48%', flexGrow: 1 }}>
              <Text style={{ fontSize: fontSize['4xl'], fontWeight: fontWeight.bold, color: colors.domain.plan }}>{h.value}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{t[LABEL[h.key]]}</Text>
            </GlassCard>
          ))}
        </View>
      )}

      {month ? (
        <Text style={{ fontSize: fontSize.base, color: colors.textPrimary }}>{t.year_busiest_month.replace('{month}', month)}</Text>
      ) : null}

      {narrative ? (
        <GlassCard padding={spacing[4]} style={{ gap: spacing[2] }}>
          <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.semibold, color: colors.textMuted }}>{t.year_ai_title}</Text>
          <Text style={{ fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{narrative.headline}</Text>
          {narrative.lines.map((line) => (
            <Text key={line} style={{ fontSize: fontSize.base, color: colors.textPrimary, lineHeight: 22 }}>{`• ${line}`}</Text>
          ))}
          {narrative.next_year_hint ? (
            <Text style={{ fontSize: fontSize.base, color: colors.textPrimary, lineHeight: 22, marginTop: spacing[1] }}>
              <Text style={{ fontWeight: fontWeight.semibold }}>{`${t.year_ai_hint_label}: `}</Text>
              {narrative.next_year_hint}
            </Text>
          ) : null}
        </GlassCard>
      ) : highlights.length > 0 ? (
        <View style={{ gap: spacing[2] }}>
          <Button label={t.year_ai_cta} icon="sparkles-outline" variant="secondary" tone="plan" onPress={onReadNarrative} loading={narrativeBusy} fullWidth />
          {narrativeError ? <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>{narrativeError}</Text> : null}
        </View>
      ) : null}

      {highlights.length > 0 ? (
        <Button label={t.year_share} icon="share-outline" variant="ghost" onPress={() => void share()} fullWidth />
      ) : null}

      {highlights.length > 0 ? (
        <YearShareCard cardRef={cardRef} content={yearShareCard(stats, shareCopy(t), planGoalCount, planYear)} />
      ) : null}
    </View>
  )
}
