import { useState } from 'react'
import { Keyboard } from 'react-native'
import type { FoodSearchResult, MealItem, MealType, ParseTraceEntry } from '@lifeos/shared'
import { useNutritionStore } from '@lifeos/shared'
import { buildItemFromChoice, saveFoodAlias, savePortionMemory } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { promptPushAfterFirstAction } from '@/src/notifications/firstActionPrompt'
import { recordValueMoment } from '@/src/lib/review'
import { showError } from '@/src/components/ui/Notice'
import { useLang } from '@/src/contexts/LangContext'
import { useFoodSearch } from '@/src/hooks/useFoodSearch'
import { useMealDraft } from '@/src/hooks/useMealDraft'
import { useSaveRecipe } from '@/src/hooks/useSaveRecipe'

export type AddMode = 'text' | 'search' | 'manual'

/** Öğün ekleme sayfasının durumu ve kaydı; arama, taslak ve tarif kaydı alt hook'larda. */
export function useAddMeal(userId: string | null, todayStr: string) {
  const { t } = useLang()
  const { addMeal } = useNutritionStore()
  const [showAdd, setShowAdd] = useState(false)
  const [rawInput, setRawInput] = useState('')
  const [mealType, setMealType] = useState<MealType>('lunch')
  // Elle ekleme akışı, model çağrısı yok, ücretsiz kullanıcı için de açık.
  const [addMode, setAddMode] = useState<AddMode>('text')
  const [adding, setAdding] = useState(false)

  const search = useFoodSearch(userId)
  const draft = useMealDraft(userId, rawInput)
  const recipe = useSaveRecipe(userId, draft.parsedItems)

  /**
   * Sheet'i kapatır ve taslağın tamamını sıfırlar (#38). Metin, mod ve seçili arama sonucu da
   * temizlenir: yarım temizlik yeniden açılışta eski metinden hesap yaptırıyordu.
   */
  function closeMealSheet() {
    setShowAdd(false)
    setRawInput('')
    setAddMode('text')
    draft.resetDraft()
    search.resetSearch()
  }

  /**
   * Aramadan seçilen satırı öğün sepetine ekler. Besin değeri yine veritabanı
   * satırından hesaplanır; model çağrısı yok, bu yüzden ücretsiz kullanıcıda da
   * çalışır. Kullanıcı satırı bizzat seçtiği için ayrıca onay istenmez.
   * Hata kartın içinde gösterilir; başarılıysa true döner.
   */
  async function handleAddChoice(grams: number): Promise<boolean> {
    const choice: FoodSearchResult | null = search.pendingChoice
    if (!choice || !userId) return false
    try {
      const item = await buildItemFromChoice(supabase, choice, grams)
      draft.appendItem(item, true)
      // Seçim + gramaj kullanıcının alışkanlığı olarak hatırlanır; bir dahaki
      // sefere serbest metin hattı da aynı satırı bulur.
      await saveFoodAlias(supabase, userId, choice.label,
        choice.source === 'curated'
          ? { food_item_id: choice.id }
          : { corpus_fdc_id: choice.id })
      await savePortionMemory(supabase, userId, choice.label, grams)
      search.resetSearch()
      return true
    } catch {
      return false
    }
  }

  /** Elle girilen kalem (#25): onay gerektirmez, kullanıcının kendi değeri. */
  function handleAddManual(item: MealItem) {
    draft.appendItem(item, true)
  }

  /** Hızlı aramadan bir satıra dokunulunca sayfayı o besin seçili açar. */
  function openManualAdd(choice: FoodSearchResult) {
    Keyboard.dismiss()
    setAddMode('search')
    search.setPendingChoice(choice)
    setShowAdd(true)
  }

  async function saveMeal(items: MealItem[], trace: ParseTraceEntry[] | null, version: string | null) {
    if (!userId) return
    setAdding(true)
    try {
      // Elle ekleme akışında serbest metin girilmez; kalem adları özet olur.
      const summary = rawInput.trim() || items.map((item) => item.name).join(', ')
      await addMeal(supabase, userId, {
        date: todayStr, meal_type: mealType, raw_input: summary,
        items,
        ...(trace ? { parse_trace: trace } : {}),
        ...(version ? { parse_version: version } : {}),
      })
      closeMealSheet()
      // Öğün kaydedildi, kullanıcının uygulamadan değer gördüğü an. Beklenmez:
      // puanlama istemi kaydın tamamlanmasını geciktirmemeli.
      void recordValueMoment()
      void promptPushAfterFirstAction()
    } catch {
      showError(t.nut_err_add_meal_msg, { label: t.retry, onPress: () => void saveMeal(items, trace, version) })
    } finally { setAdding(false) }
  }

  async function handleAddMeal() {
    if (!userId) return
    // Hesapla'ya basılmadan Kaydet: önce çözümle. Soru veya onay bekleyen kalem
    // varsa kaydetme, sonucu göster; kullanıcı gözden geçirip tekrar Kaydet der.
    if (!draft.parsedItems && addMode === 'text' && rawInput.trim()) {
      const result = await draft.handleParse()
      if (!result || result.items.length === 0) return
      if (result.questions.length > 0 || result.items.some((item) => item.disposition === 'confirm')) return
      await saveMeal(result.items, result.trace, result.version)
      return
    }
    if (draft.itemApprovals.some((approved) => !approved)) {
      showError(t.nut_approval_required_msg)
      return
    }
    await saveMeal(draft.parsedItems ?? [], draft.parseTrace, draft.parseVersion)
  }

  const canSave = !draft.parsing
    && (draft.parsedItems ? draft.parsedItems.length > 0 : addMode === 'text' && !!rawInput.trim())
    && !draft.itemApprovals.some((approved) => !approved)

  return {
    showAdd, setShowAdd, rawInput, setRawInput, mealType, setMealType, addMode, setAddMode, adding, canSave,
    search, draft, recipe,
    closeMealSheet, handleAddChoice, handleAddManual, openManualAdd, handleAddMeal,
  }
}

export type AddMeal = ReturnType<typeof useAddMeal>
