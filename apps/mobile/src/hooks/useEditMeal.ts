import { useState } from 'react'
import { Keyboard } from 'react-native'
import { rescaleItemToAmount, useNutritionStore } from '@lifeos/shared'
import type { Meal, MealItem, ParseTraceEntry } from '@lifeos/shared'
import { callParseMeal } from '@/src/lib/ai'
import { supabase } from '@/src/lib/supabase'
import { showError, showNotice } from '@/src/components/ui/Notice'
import { useLang } from '@/src/contexts/LangContext'

/** Kaydedilmiş bir öğünün düzenleme sayfası: metin, kalemler, onaylar, yeniden çözümleme. */
export function useEditMeal(userId: string | null, reload: () => Promise<void>) {
  const { t } = useLang()
  const { editMeal } = useNutritionStore()
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null)
  const [editRawInput, setEditRawInput] = useState('')
  const [editItems, setEditItems] = useState<MealItem[]>([])
  const [editBase, setEditBase] = useState<MealItem[]>([])
  const [editApprovals, setEditApprovals] = useState<boolean[]>([])
  const [editTrace, setEditTrace] = useState<ParseTraceEntry[] | null>(null)
  const [editVersion, setEditVersion] = useState<string | null>(null)
  const [editLoading, setEditLoading] = useState(false)

  function openEditMeal(meal: Meal) {
    const items = meal.items ?? []
    setEditingMeal(meal)
    setEditRawInput(meal.raw_input ?? '')
    setEditItems(items)
    setEditBase(items)
    setEditApprovals(items.map((item) => item.disposition !== 'confirm'))
    setEditTrace(meal.parse_trace ?? null)
    setEditVersion(meal.parse_version ?? null)
  }

  function closeEditMeal() {
    setEditingMeal(null)
    setEditItems([])
    setEditBase([])
    setEditApprovals([])
    setEditTrace(null)
    setEditVersion(null)
    setEditRawInput('')
  }

  /** Kaydedilmiş öğündeki bir kalemin gramajı. */
  function updateEditItemAmount(index: number, nextAmount: number) {
    const base = editBase[index]
    if (!base) return
    setEditItems((items) => items.map((item, i) => i === index ? rescaleItemToAmount(base, nextAmount) : item))
  }

  function approveEditItem(index: number) {
    setEditApprovals((approvals) => approvals.map((approved, i) => i === index ? true : approved))
  }

  async function handleSaveMealEdit() {
    if (!editingMeal) return
    if (editApprovals.some((approved) => !approved)) {
      showError(t.nut_approval_required_msg)
      return
    }
    setEditLoading(true)
    try {
      await editMeal(supabase, editingMeal.id, {
        raw_input: editRawInput.trim(),
        items: editItems,
        ...(editTrace ? { parse_trace: editTrace } : {}),
        ...(editVersion ? { parse_version: editVersion } : {}),
      })
      closeEditMeal()
      await reload()
    } catch {
      showError(t.nut_err_edit_meal_msg, { label: t.retry, onPress: () => void handleSaveMealEdit() })
    } finally {
      setEditLoading(false)
    }
  }

  async function handleReparseEditMeal() {
    if (!editingMeal || !userId || !editRawInput.trim()) return
    setEditLoading(true)
    Keyboard.dismiss()
    try {
      const result = await callParseMeal({ raw_input: editRawInput.trim(), user_id: userId })
      setEditItems(result.items)
      setEditBase(result.items)
      setEditApprovals(result.items.map((item) => item.disposition !== 'confirm'))
      setEditTrace(result.trace)
      setEditVersion(result.version)
      if (result.questions.length > 0) {
        showNotice({ message: t.nut_check_required_msg.replace('{n}', String(result.questions.length)), tone: 'info' })
      }
    } catch {
      showError(t.nut_err_reparse_meal_msg, { label: t.retry, onPress: () => void handleReparseEditMeal() })
    } finally {
      setEditLoading(false)
    }
  }

  return {
    editingMeal, editRawInput, setEditRawInput, editItems, editApprovals, editLoading,
    openEditMeal, closeEditMeal, updateEditItemAmount, approveEditItem, handleSaveMealEdit, handleReparseEditMeal,
  }
}

export type EditMeal = ReturnType<typeof useEditMeal>
