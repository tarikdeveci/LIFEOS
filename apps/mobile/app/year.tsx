// Yılını planla: yılın özeti sayfa sayfa anlatılır (Spotify Wrapped kalıbı, "Kış köyü gecesi"), en sonda
// yeni yılın en çok 3 hedefi ve paylaşım kartı. Sayılar ücretsiz, AI yorumu Pro. Plan Planlama > Hedefler'de de görünür.
import { useCallback, useMemo } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { isShortYear, useGoalStore, yearStoryPages } from '@lifeos/shared'
import { supabase } from '@/src/lib/supabase'
import { useAuth } from '@/src/contexts/AuthContext'
import { useLang } from '@/src/contexts/LangContext'
import { useProGate } from '@/src/hooks/useProGate'
import { BackButton } from '@/src/components/ui/BackButton'
import { Button } from '@/src/components/ui/Button'
import { fontSize, spacing, yearNight } from '@/src/theme/tokens'
import { yearGoalTree } from '@/src/components/year/YearGoalList'
import { useYearReview } from '@/src/components/year/useYearReview'
import { NightShell, YearStory } from '@/src/components/year/story/YearStory'

export default function YearScreen() {
  const { t } = useLang()
  const { session, userId } = useAuth()
  const { isPro } = useProGate()
  const { season, showRecap, state, reload, readNarrative } = useYearReview(userId, session?.user.created_at)
  const goals = useGoalStore((s) => s.goals)
  const fetchGoals = useGoalStore((s) => s.fetchGoals)
  const planGoalCount = yearGoalTree(goals, season.planYear).length
  const stats = showRecap ? (state.review?.stats ?? null) : null
  const pages = useMemo(
    () => yearStoryPages(stats, { pro: isPro, short: stats ? isShortYear(stats) : false }),
    [stats, isPro],
  )

  useFocusEffect(useCallback(() => {
    if (userId) void fetchGoals(supabase, userId)
  }, [userId, fetchGoals]))

  const waiting = showRecap && (state.loading || (!state.review && !state.failed))
  const failed = showRecap && state.failed && !state.review

  return (
    <NightShell>
      {waiting || failed ? (
        <View style={{ flex: 1, paddingHorizontal: spacing[4] }}>
          <BackButton />
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[4] }}>
            {waiting ? (
              <ActivityIndicator color={yearNight.text} />
            ) : (
              <>
                <Text style={{ fontSize: fontSize.base, color: yearNight.text, textAlign: 'center' }}>{t.year_load_error}</Text>
                <Button label={t.retry} variant="secondary" tone="plan" onPress={() => void reload()} />
              </>
            )}
          </View>
        </View>
      ) : (
        <YearStory
          pages={pages}
          stats={stats}
          review={showRecap ? state.review : null}
          userId={userId}
          planYear={season.planYear}
          planGoalCount={planGoalCount}
          narrativeBusy={state.narrativeBusy}
          narrativeError={state.narrativeError}
          onReadNarrative={() => void readNarrative()}
        />
      )}
    </NightShell>
  )
}
