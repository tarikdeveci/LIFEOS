// Plan sayfası: yeni yılın en çok üç hedefi ve çeyrekleri. Dokunarak sayfa çevirme kapalı (StoryFrame üstünde
// dokunma katmanı yok); form YearGoals ile aynı. Yılbaşında çam her hedefle bir süs kazanır.
import { ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MAX_YEAR_GOALS, useGoalStore } from '@lifeos/shared'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, yearNight } from '@/src/theme/tokens'
import { YearGoals } from '../../YearGoals'
import { yearGoalTree } from '../../YearGoalList'
import { useYearPlanForm } from '../../useYearPlanForm'
import { StoryFrame, StoryNav } from '../StoryParts'
import { useStoryEnv } from '../storyEnv'
import { PlanTree } from './PlanTree'

interface Props {
  userId: string | null
  planYear: number
  onPrev?: () => void
  onNext?: () => void
  /** Plan kaydedilince. */
  onSaved?: () => void
}

export function PlanPage({ userId, planYear, onPrev, onNext, onSaved }: Props) {
  const { t } = useLang()
  const { festive } = useStoryEnv()
  const insets = useSafeAreaInsets()
  const goals = useGoalStore((s) => s.goals)
  const existing = yearGoalTree(goals, planYear).length
  const form = useYearPlanForm(userId, planYear, MAX_YEAR_GOALS - existing)
  const written = form.drafts.filter((d) => d.title.trim()).length

  return (
    <StoryFrame compact>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: spacing[4], paddingBottom: spacing[6] }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing[3] }}>
          <Text
            accessibilityRole="header"
            style={{ flex: 1, fontSize: fontSize['3xl'], fontWeight: fontWeight.extrabold, color: yearNight.text }}
          >
            {t.year_story_plan_title.replace('{year}', String(planYear))}
          </Text>
          {festive ? <PlanTree goals={Math.min(MAX_YEAR_GOALS, existing + written)} /> : null}
        </View>
        <YearGoals userId={userId} planYear={planYear} form={form} existing={existing} onSaved={onSaved} />
      </ScrollView>
      <View style={{ paddingTop: spacing[2], paddingBottom: insets.bottom + spacing[4] }}>
        <StoryNav onPrev={onPrev} onNext={onNext} quiet />
      </View>
    </StoryFrame>
  )
}
