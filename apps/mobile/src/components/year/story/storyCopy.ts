// Sayfa başlıklarının tek cümlelik okunuşu: sayfa değişince ekran okuyucuya duyurulur.
import { yearSpanWeeks, type YearStats, type YearStoryPage } from '@lifeos/shared'
import type { Translations } from '@/src/i18n'

interface Context {
  t: Translations
  locale: string
  stats: YearStats | null
  planYear: number
  short: boolean
}

export function monthName(year: number, month: number, locale: string): string {
  const raw = new Date(year, month, 15).toLocaleDateString(locale, { month: 'long' })
  return raw.charAt(0).toLocaleUpperCase(locale) + raw.slice(1)
}

export function pageAnnouncement(page: YearStoryPage, { t, locale, stats, planYear, short }: Context): string {
  const n = (v: number) => v.toLocaleString(locale)
  switch (page) {
    case 'intro': {
      if (!stats) return ''
      if (!short) return `${stats.year} ${t.year_story_intro_year}`
      const weeks = yearSpanWeeks(stats)
      return `${weeks} ${weeks === 1 ? t.year_story_intro_short_one : t.year_story_intro_short}`
    }
    case 'tasks':
      return stats ? `${n(stats.tasksDone)} ${t.year_story_tasks}` : ''
    case 'focus':
      return stats ? `${n(Math.round(stats.focusMinutes / 60))} ${t.year_story_focus}` : ''
    case 'month':
      return stats?.busiestMonth ? `${t.year_story_month_eyebrow}: ${monthName(stats.year, stats.busiestMonth - 1, locale)}` : ''
    case 'workouts':
      return stats ? `${n(stats.workoutsDone)} ${t.year_story_workouts}` : ''
    case 'meals':
      return stats ? `${n(stats.mealsLogged)} ${t.year_story_meals}` : ''
    case 'area':
      return stats?.topArea ? `${t.year_story_area_eyebrow}: ${t[`setup_area_${stats.topArea}` as keyof Translations]}` : ''
    case 'ai':
      return t.year_ai_title
    case 'plan':
      return t.year_story_plan_title.replace('{year}', String(planYear))
    case 'share':
      return t.year_story_share_title
  }
}
