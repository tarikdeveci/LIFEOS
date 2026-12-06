// Yılını planla: geçen yılın özeti (sayılar ücretsiz, AI yorumu Pro) ve gelecek yılın
// en çok 3 hedefi, dörder çeyrekle. Plan Planlama > Hedefler kartında da görünür.
import { useCallback } from 'react'
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { isNewYearSeason, todayDate, useGoalStore } from '@lifeos/shared'
import { supabase } from '@/src/lib/supabase'
import { useAuth } from '@/src/contexts/AuthContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { ScreenHeader } from '@/src/components/ui/ScreenHeader'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { Button } from '@/src/components/ui/Button'
import { spacing } from '@/src/theme/tokens'
import { YearRecap } from '@/src/components/year/YearRecap'
import { YearGoals } from '@/src/components/year/YearGoals'
import { yearGoalTree } from '@/src/components/year/YearGoalList'
import { useYearReview } from '@/src/components/year/useYearReview'
import { HolidayFooterDecor, HolidayHeaderDecor, Snowfall } from '@/src/components/year/holiday'

export default function YearScreen() {
  const { colors } = useTheme()
  const { t } = useLang()
  const { session, userId } = useAuth()
  const { season, showRecap, state, reload, readNarrative } = useYearReview(userId, session?.user.created_at)
  const goals = useGoalStore((s) => s.goals)
  const fetchGoals = useGoalStore((s) => s.fetchGoals)
  const planGoalCount = yearGoalTree(goals, season.planYear).length
  const festive = isNewYearSeason(todayDate())

  useFocusEffect(useCallback(() => {
    if (userId) void fetchGoals(supabase, userId)
  }, [userId, fetchGoals]))

  return (
    <ScreenBackground>
      {festive ? <Snowfall /> : null}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScreenHeader title={t.year_title} back right={festive ? <HolidayHeaderDecor /> : undefined} />
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: spacing[4], paddingTop: spacing[3], paddingBottom: spacing[10], gap: spacing[8] }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {showRecap ? (
            <View>
              {state.loading ? (
                <ActivityIndicator color={colors.domain.plan} style={{ paddingVertical: spacing[6] }} />
              ) : state.review ? (
                <YearRecap
                  review={state.review}
                  planYear={season.planYear}
                  planGoalCount={planGoalCount}
                  narrativeBusy={state.narrativeBusy}
                  narrativeError={state.narrativeError}
                  onReadNarrative={() => void readNarrative()}
                />
              ) : state.failed ? (
                <Button label={`${t.year_load_error} ${t.retry}`} variant="secondary" onPress={() => void reload()} fullWidth />
              ) : null}
            </View>
          ) : null}
          <YearGoals userId={userId} planYear={season.planYear} />
          {festive ? <HolidayFooterDecor /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  )
}
