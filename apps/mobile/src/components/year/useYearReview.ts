// Yılını planla ekranının veri katmanı: yıl özeti (sayılar ücretsiz) ve AI yorumu (Pro).
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  describeAiError,
  todayDate,
  yearReviewSeason,
} from '@lifeos/shared'
import { loadYearReview, requestYearNarrative, type LoadedYearReview } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { useLang } from '@/src/contexts/LangContext'
import { useProGate } from '@/src/hooks/useProGate'

interface State {
  loading: boolean
  failed: boolean
  review: LoadedYearReview | null
  narrativeBusy: boolean
  narrativeError: string | null
}

const INITIAL: State = { loading: true, failed: false, review: null, narrativeBusy: false, narrativeError: null }

/** Hesap özetlenen yıldan sonra açıldıysa özet yok, yalnızca plan gösterilir. */
export function hasRecap(recapYear: number, accountCreatedAt: string | null | undefined): boolean {
  if (!accountCreatedAt) return true
  return accountCreatedAt.slice(0, 10) <= `${recapYear}-12-31`
}

export function useYearReview(userId: string | null, accountCreatedAt: string | null | undefined) {
  const { t, lang } = useLang()
  const { requirePro } = useProGate()
  const [today] = useState(todayDate)
  const season = yearReviewSeason(today)
  const showRecap = hasRecap(season.recapYear, accountCreatedAt)
  const [state, setState] = useState<State>(INITIAL)
  const lock = useRef(false)

  const reload = useCallback(async () => {
    if (!userId || !showRecap) {
      setState({ ...INITIAL, loading: false })
      return
    }
    setState((s) => ({ ...s, loading: true, failed: false }))
    try {
      const review = await loadYearReview(supabase, userId, season.recapYear, accountCreatedAt ?? '', today)
      setState((s) => ({ ...s, loading: false, review }))
    } catch {
      setState((s) => ({ ...s, loading: false, failed: true }))
    }
  }, [userId, showRecap, season.recapYear, accountCreatedAt, today])

  useEffect(() => { void reload() }, [reload])

  const readNarrative = useCallback(async () => {
    if (lock.current || !state.review) return
    if (!state.review.saved) {
      setState((s) => ({ ...s, narrativeError: t.year_ai_not_saved }))
      return
    }
    if (!requirePro('year_review')) return
    lock.current = true
    setState((s) => ({ ...s, narrativeBusy: true, narrativeError: null }))
    try {
      const narrative = await requestYearNarrative(supabase, season.recapYear, lang)
      setState((s) => (s.review ? { ...s, review: { ...s.review, narrative } } : s))
    } catch (err) {
      const info = await describeAiError(err, lang)
      let message: string | null = info.message
      if (info.kind === 'subscription') message = requirePro('year_review') ? t.year_ai_error : null
      else if (info.status === 502 || info.kind === 'unknown') message = t.year_ai_error
      setState((s) => ({ ...s, narrativeError: message }))
    } finally {
      lock.current = false
      setState((s) => ({ ...s, narrativeBusy: false }))
    }
  }, [state.review, requirePro, season.recapYear, lang, t])

  return { season, showRecap, state, reload, readNarrative }
}
