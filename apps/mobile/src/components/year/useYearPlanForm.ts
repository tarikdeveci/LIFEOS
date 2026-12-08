// Yıl hedefi formu: elle yazılan hedefler ve çeyrekleri, AI ile çeyreklere bölme (Pro), kaydetme.
import { useCallback, useRef, useState } from 'react'
import {
  describeAiError,
  quarterGoalInputs,
  useGoalStore,
  yearGoalInput,
} from '@lifeos/shared'
import { requestQuarterSplit } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { useLang } from '@/src/contexts/LangContext'
import { useProGate } from '@/src/hooks/useProGate'
import { showError, showNotice } from '@/src/components/ui/Notice'

export interface YearDraft {
  title: string
  quarters: string[]
}

interface State {
  drafts: YearDraft[]
  busy: 'split' | 'save' | null
  error: string | null
}

const emptyDraft = (): YearDraft => ({ title: '', quarters: ['', '', '', ''] })

/** AI bölmesi yalnız dolu hedeflere döner; sonuç aynı sırayla dolu taslaklara yazılır. */
export function applySplit(drafts: YearDraft[], quarters: string[][]): YearDraft[] {
  let next = 0
  return drafts.map((d) => {
    if (!d.title.trim()) return d
    const split = quarters[next++]
    return split ? { ...d, quarters: split.slice(0, 4) } : d
  })
}

export function useYearPlanForm(userId: string | null, planYear: number, slots: number) {
  const { t, lang } = useLang()
  const { requirePro } = useProGate()
  const { addGoal, importGoals, removeGoal } = useGoalStore()
  const [state, setState] = useState<State>({ drafts: [emptyDraft()], busy: null, error: null })
  const lock = useRef(false)
  const drafts = state.drafts.slice(0, Math.max(0, slots))

  const update = useCallback((index: number, patch: (d: YearDraft) => YearDraft) => {
    setState((s) => ({ ...s, error: null, drafts: s.drafts.map((d, i) => (i === index ? patch(d) : d)) }))
  }, [])

  const setTitle = useCallback((index: number, title: string) => update(index, (d) => ({ ...d, title })), [update])
  const setQuarter = useCallback((index: number, q: number, value: string) => {
    update(index, (d) => ({ ...d, quarters: d.quarters.map((x, i) => (i === q ? value : x)) }))
  }, [update])
  const addDraft = useCallback(() => {
    setState((s) => (s.drafts.length < slots ? { ...s, drafts: [...s.drafts, emptyDraft()] } : s))
  }, [slots])

  const split = useCallback(async () => {
    if (lock.current) return
    const titles = drafts.map((d) => d.title.trim()).filter(Boolean)
    if (titles.length === 0) {
      setState((s) => ({ ...s, error: t.year_split_need_goal }))
      return
    }
    if (!requirePro('year_review')) return
    lock.current = true
    setState((s) => ({ ...s, busy: 'split', error: null }))
    try {
      const quarters = await requestQuarterSplit(supabase, planYear, titles, lang)
      setState((s) => ({ ...s, drafts: applySplit(s.drafts.slice(0, Math.max(0, slots)), quarters) }))
    } catch (err) {
      const info = await describeAiError(err, lang)
      let message: string | null = info.message
      if (info.kind === 'subscription') message = requirePro('year_review') ? t.year_split_error : null
      else if (info.status === 502 || info.kind === 'unknown') message = t.year_split_error
      setState((s) => ({ ...s, error: message }))
    } finally {
      lock.current = false
      setState((s) => ({ ...s, busy: null }))
    }
  }, [drafts, slots, planYear, lang, requirePro, t])

  /** Başarıyla kaydedildiyse true döner. */
  const save = useCallback(async (): Promise<boolean> => {
    if (lock.current || !userId) return false
    const filled = drafts.filter((d) => d.title.trim())
    if (filled.length === 0) {
      setState((s) => ({ ...s, error: t.year_split_need_goal }))
      return false
    }
    lock.current = true
    setState((s) => ({ ...s, busy: 'save', error: null }))
    const saved = new Set<YearDraft>()
    let ok = false
    try {
      for (const draft of filled) {
        const goal = await addGoal(supabase, userId, yearGoalInput(planYear, draft.title))
        const quarters = quarterGoalInputs(planYear, goal.id, draft.quarters)
        if (quarters.length > 0) {
          try {
            await importGoals(supabase, userId, quarters)
          } catch (err) {
            // Çeyreksiz yarım hedef bırakma: yıl hedefini geri al, taslak formda kalsın.
            await removeGoal(supabase, goal.id).catch(() => undefined)
            throw err
          }
        }
        saved.add(draft)
      }
      showNotice({ message: t.year_saved, tone: 'info' })
      ok = true
    } catch {
      showError(t.year_save_error)
    } finally {
      // Kaydedilenler formdan düşer: tekrar denemede aynı hedef iki kez açılmaz.
      setState((s) => {
        const rest = s.drafts.filter((d) => !saved.has(d))
        return { ...s, busy: null, drafts: rest.length > 0 ? rest : [emptyDraft()] }
      })
      lock.current = false
    }
    return ok
  }, [drafts, userId, planYear, addGoal, importGoals, removeGoal, t])

  return { drafts, busy: state.busy, error: state.error, canAdd: drafts.length < slots, setTitle, setQuarter, addDraft, split, save }
}

export type YearPlanForm = ReturnType<typeof useYearPlanForm>
