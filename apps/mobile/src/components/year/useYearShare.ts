// Yıl özetini paylaşır: önce görsel kart (1080x1920 PNG), yakalama ya da paylaşım olmazsa metin.
import { useCallback, useRef } from 'react'
import { Share, type View } from 'react-native'
import { captureRef } from 'react-native-view-shot'
import * as Sharing from 'expo-sharing'
import { formatYearShare, type YearShareCopy, type YearStats } from '@lifeos/shared'
import { useLang } from '@/src/contexts/LangContext'
import { showError } from '@/src/components/ui/Notice'
import type { Translations } from '@/src/i18n'
import { SHARE_CARD_PX } from './YearShareCard'

export function shareCopy(t: Translations): YearShareCopy {
  return {
    titleYear: t.year_share_title,
    titleShort: t.year_share_title_short,
    titleShortOne: t.year_share_title_short_one,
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

export function useYearShare(stats: YearStats, planGoalCount: number, planYear: number) {
  const { t } = useLang()
  const cardRef = useRef<View>(null)

  const share = useCallback(async () => {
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
      await Share.share({ message: formatYearShare(stats, shareCopy(t), planGoalCount, planYear) })
    } catch {
      showError(t.year_load_error)
    }
  }, [stats, planGoalCount, planYear, t])

  return { cardRef, share }
}
