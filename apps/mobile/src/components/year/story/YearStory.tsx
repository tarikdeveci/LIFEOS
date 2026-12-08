// Yılını planla: tam ekran, sayfa sayfa anlatı (Wrapped kalıbı) "Kış köyü gecesi".
// Üstte ilerleme çubukları ve geri düğmesi; sağa dokun ileri, sola dokun geri, basılı tut durdur.
// Plan, paylaşım ve AI sayfalarında dokunma katmanı yoktur (metin alanı ve düğmeler çalışsın diye).
import { useEffect, useMemo, type ReactNode } from 'react'
import { AccessibilityInfo, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { isNewYearSeason, isShortYear, todayDate, type YearStats, type YearStoryPage } from '@lifeos/shared'
import type { LoadedYearReview } from '@lifeos/shared/supabase'
import { useLang } from '@/src/contexts/LangContext'
import { ThemeOverride } from '@/src/contexts/ThemeContext'
import { BackButton } from '@/src/components/ui/BackButton'
import { Button } from '@/src/components/ui/Button'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { useGoBack } from '@/src/navigation/useGoBack'
import { MIN_TOUCH, radius, spacing, yearNight, yearNightColors } from '@/src/theme/tokens'
import { Snowfall } from '../holiday/Snowfall'
import { NightBack } from './NightScene'
import { HEADER_HEIGHT, StoryNav } from './StoryParts'
import { pageAnnouncement } from './storyCopy'
import { StoryEnvProvider } from './storyEnv'
import { MANUAL_PAGES, useStoryPager } from './useStoryPager'
import { AiPage } from './pages/AiPage'
import { PlanPage } from './pages/PlanPage'
import { SharePage } from './pages/SharePage'
import { AreaPage, FocusPage, IntroPage, MealsPage, MonthPage, TasksPage, WorkoutsPage } from './pages/StatPages'

/** Bu süreden uzun basış duraklatır; kısa dokunuş sayfa çevirir. */
const LONG_PRESS_MS = 200
/** Sol bu kadarı geri, kalanı ileri. */
const BACK_ZONE = 1 / 3
const SCROLL_MS = 700
const BAR_HEIGHT = spacing[1] - 1
/** Karın tanecik sayısı (Android performansı için sınırlı). */
const SNOW_FLAKES = 24

/** Gece teması, açık statü çubuğu ve klavye payı: ekranın bütün durumları (yükleme, hata, hikâye) bunun içinde. */
export function NightShell({ children }: { children: ReactNode }) {
  return (
    <ThemeOverride colors={yearNightColors}>
      <StatusBar style="light" />
      <ScreenBackground>{children}</ScreenBackground>
    </ThemeOverride>
  )
}

interface Props {
  pages: YearStoryPage[]
  stats: YearStats | null
  review: LoadedYearReview | null
  userId: string | null
  planYear: number
  planGoalCount: number
  narrativeBusy: boolean
  narrativeError: string | null
  onReadNarrative: () => void
}

function ProgressBars({ count, index, progress }: { count: number; index: number; progress: SharedValue<number> }) {
  const { t } = useLang()
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }))
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t.year_story_page.replace('{n}', String(index + 1)).replace('{total}', String(count))}
      style={{ flexDirection: 'row', gap: spacing[1], paddingHorizontal: spacing[4], paddingTop: spacing[2] }}
    >
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{ flex: 1, height: BAR_HEIGHT, borderRadius: BAR_HEIGHT, overflow: 'hidden', backgroundColor: yearNight.border }}
        >
          {i < index ? <View style={{ flex: 1, backgroundColor: yearNight.text }} /> : null}
          {i === index ? <Animated.View style={[{ height: '100%', backgroundColor: yearNight.text }, fill]} /> : null}
        </View>
      ))}
    </View>
  )
}

export function YearStory({ pages, stats, review, userId, planYear, planGoalCount, narrativeBusy, narrativeError, onReadNarrative }: Props) {
  const { t, lang } = useLang()
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US'
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const goBack = useGoBack()
  const pager = useStoryPager(pages)
  const festive = useMemo(() => isNewYearSeason(todayDate()), [])
  const short = stats ? isShortYear(stats) : false
  const scroll = useSharedValue(0)
  const { page, index, count, assisted } = pager

  useEffect(() => {
    scroll.value = assisted ? index : withTiming(index, { duration: SCROLL_MS, easing: Easing.out(Easing.cubic) })
  }, [index, assisted, scroll])

  useEffect(() => {
    const text = pageAnnouncement(page, { t, locale, stats, planYear, short })
    if (text) AccessibilityInfo.announceForAccessibility(text)
  }, [page, t, locale, stats, planYear, short])

  const canPrev = index > 0
  const canNext = index < count - 1
  const goNext = canNext ? pager.next : undefined
  const goPrev = canPrev ? pager.prev : undefined
  const hasPlanGoals = planGoalCount > 0
  const showJump = page === 'intro' && hasPlanGoals && pages.includes('plan')
  const interactive = MANUAL_PAGES.has(page)
  const showNav = assisted && !interactive

  function onTap(x: number) {
    if (x < width * BACK_ZONE) pager.prev()
    else pager.next()
  }

  function renderPage(): ReactNode {
    switch (page) {
      case 'intro': return stats ? <IntroPage stats={stats} short={short} /> : null
      case 'tasks': return stats ? <TasksPage stats={stats} /> : null
      case 'focus': return stats ? <FocusPage stats={stats} /> : null
      case 'month': return stats ? <MonthPage stats={stats} /> : null
      case 'workouts': return stats ? <WorkoutsPage stats={stats} /> : null
      case 'meals': return stats ? <MealsPage stats={stats} /> : null
      case 'area': return stats ? <AreaPage stats={stats} /> : null
      case 'ai':
        return (
          <AiPage
            narrative={review?.narrative ?? null}
            busy={narrativeBusy}
            error={narrativeError}
            onRead={onReadNarrative}
            onPrev={goPrev}
            onNext={goNext}
          />
        )
      case 'plan':
        return (
          <PlanPage
            userId={userId}
            planYear={planYear}
            onPrev={goPrev}
            onNext={goNext}
            onSaved={pages.includes('share') ? () => pager.jumpTo('share') : undefined}
          />
        )
      case 'share':
        return stats ? <SharePage stats={stats} planYear={planYear} planGoalCount={planGoalCount} onPrev={goPrev} onDone={goBack} /> : null
    }
  }

  return (
    <StoryEnvProvider festive={festive} scroll={scroll} pageCount={count}>
      <View style={{ flex: 1, backgroundColor: yearNight.sky }}>
        <NightBack moon={page !== 'plan' && page !== 'share'} />
        {/* Form ve düğmeli sayfalarda kar içeriğin arkasında yağar, alanların üstünden geçmez. */}
        {festive && interactive ? <Snowfall count={SNOW_FLAKES} color={yearNight.snow} /> : null}
        <View key={page} style={StyleSheet.absoluteFill}>{renderPage()}</View>
        {festive && !interactive ? <Snowfall count={SNOW_FLAKES} color={yearNight.snow} /> : null}

        {!interactive ? (
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            delayLongPress={LONG_PRESS_MS}
            onLongPress={() => pager.setPaused(true)}
            onPressOut={() => pager.setPaused(false)}
            onPress={(e) => onTap(e.nativeEvent.locationX)}
            style={{ position: 'absolute', left: 0, right: 0, top: HEADER_HEIGHT, bottom: 0 }}
          />
        ) : null}

        <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: 0 }}>
          <ProgressBars count={count} index={index} progress={pager.progress} />
          <View style={{ paddingHorizontal: spacing[4], minHeight: MIN_TOUCH }}>
            <BackButton onPress={goBack} />
          </View>
        </View>

        {showNav || showJump ? (
          <View pointerEvents="box-none" style={{ position: 'absolute', left: spacing[4], right: spacing[4], bottom: insets.bottom + spacing[4], gap: spacing[2] }}>
            {showJump ? (
              <View style={{ padding: spacing[2], borderRadius: radius.xl, backgroundColor: yearNight.surface, borderWidth: 1, borderColor: yearNight.border }}>
                <Button label={t.year_story_to_plan} variant="secondary" tone="plan" onPress={() => pager.jumpTo('plan')} fullWidth />
              </View>
            ) : null}
            {showNav ? <StoryNav onPrev={goPrev} onNext={goNext} /> : null}
          </View>
        ) : null}
      </View>
    </StoryEnvProvider>
  )
}
