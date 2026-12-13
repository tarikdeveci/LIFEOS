// Veri sayfaları: her sayfa tek bilgi. Sayılar yukarı sayar, sahne karakterleri mevsimde girer.
import { View } from 'react-native'
import { ELF_GIFT, ELF_WAVE, TREE, yearSpanWeeks, type YearStats } from '@lifeos/shared'
import { useLang } from '@/src/contexts/LangContext'
import { useCountUp } from '@/src/hooks/useCountUp'
import { spacing } from '@/src/theme/tokens'
import type { Translations } from '@/src/i18n'
import { BigNumber, Eyebrow, StoryFrame, StoryLine } from '../StoryParts'
import { GiftStack, JoggingSanta, SantaSleigh, StoryChar } from '../characters'
import { VillageChart } from '../VillageChart'
import { monthName } from '../storyCopy'
import { useStoryEnv } from '../storyEnv'
import { FocusHouse } from './FocusHouse'

interface StatProps {
  stats: YearStats
}

const TEXT_GAP = spacing[2]

/** Sayıyı sayarak gösteren sayfa gövdesi; okuyucuya yalnız son değer okunur. */
function CountBlock({ value, label }: { value: number; label: string }) {
  const { lang } = useLang()
  const shown = Math.round(useCountUp(value))
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US'
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={`${value.toLocaleString(locale)} ${label}`} style={{ gap: TEXT_GAP }}>
      <BigNumber text={shown.toLocaleString(locale)} />
      <StoryLine text={label} />
    </View>
  )
}

export function IntroPage({ stats, short }: StatProps & { short: boolean }) {
  const { t } = useLang()
  const weeks = yearSpanWeeks(stats)
  const big = short ? String(weeks) : String(stats.year)
  const label = !short ? t.year_story_intro_year : weeks === 1 ? t.year_story_intro_short_one : t.year_story_intro_short
  return (
    <StoryFrame scene={<SantaSleigh />}>
      <View accessible accessibilityRole="header" accessibilityLabel={`${big} ${label}`} style={{ gap: TEXT_GAP }}>
        <BigNumber text={big} />
        <StoryLine text={label} />
      </View>
    </StoryFrame>
  )
}

export function TasksPage({ stats }: StatProps) {
  const { t } = useLang()
  const { baseline } = useStoryEnv()
  return (
    <StoryFrame
      scene={
        <>
          <GiftStack count={stats.tasksDone} />
          <StoryChar art={ELF_GIFT} size={spacing[12] + spacing[8]} from="right" style={{ right: spacing[12] + spacing[10], bottom: baseline }} />
        </>
      }
    >
      <CountBlock value={stats.tasksDone} label={t.year_story_tasks} />
    </StoryFrame>
  )
}

export function FocusPage({ stats }: StatProps) {
  const { t } = useLang()
  return (
    <StoryFrame scene={<FocusHouse />}>
      <CountBlock value={Math.round(stats.focusMinutes / 60)} label={t.year_story_focus} />
    </StoryFrame>
  )
}

export function MonthPage({ stats }: StatProps) {
  const { t, lang } = useLang()
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US'
  const name = (m: number) => monthName(stats.year, m, locale)
  const busiest = stats.busiestMonth ?? 1
  const peak = Math.max(0, ...stats.monthlyTasks)
  const line = t.year_story_month_line.replace('{n}', peak.toLocaleString(locale))
  return (
    <StoryFrame scene={<VillageChart monthly={stats.monthlyTasks} busiest={stats.busiestMonth} monthNames={Array.from({ length: 12 }, (_, i) => name(i))} />}>
      <View accessible accessibilityRole="header" accessibilityLabel={`${t.year_story_month_eyebrow}: ${name(busiest - 1)}. ${line}`} style={{ gap: TEXT_GAP }}>
        <Eyebrow text={t.year_story_month_eyebrow} />
        <BigNumber text={name(busiest - 1)} />
        <StoryLine text={line} />
      </View>
    </StoryFrame>
  )
}

export function WorkoutsPage({ stats }: StatProps) {
  const { t } = useLang()
  return (
    <StoryFrame scene={<JoggingSanta />}>
      <CountBlock value={stats.workoutsDone} label={t.year_story_workouts} />
    </StoryFrame>
  )
}

export function MealsPage({ stats }: StatProps) {
  const { t } = useLang()
  const { baseline } = useStoryEnv()
  return (
    <StoryFrame scene={<StoryChar art={ELF_WAVE} size={spacing[12] + spacing[8]} from="right" style={{ right: spacing[6], bottom: baseline }} />}>
      <CountBlock value={stats.mealsLogged} label={t.year_story_meals} />
    </StoryFrame>
  )
}

export function AreaPage({ stats }: StatProps) {
  const { t } = useLang()
  const { baseline } = useStoryEnv()
  if (!stats.topArea) return null
  const area = t[`setup_area_${stats.topArea}` as keyof Translations]
  return (
    <StoryFrame scene={<StoryChar art={TREE} size={spacing[12] * 2} from="right" style={{ right: spacing[6], bottom: baseline }} />}>
      <View accessible accessibilityRole="header" accessibilityLabel={`${t.year_story_area_eyebrow}: ${area}`} style={{ gap: TEXT_GAP }}>
        <Eyebrow text={t.year_story_area_eyebrow} />
        <BigNumber text={area} />
      </View>
    </StoryFrame>
  )
}
