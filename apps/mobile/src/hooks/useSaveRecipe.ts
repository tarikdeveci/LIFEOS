import { useState } from 'react'
import type { MealItem } from '@lifeos/shared'
import { createFoodItem } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { showError, showNotice } from '@/src/components/ui/Notice'
import { useLang } from '@/src/contexts/LangContext'

/**
 * Kendi yaptığın yemeği kişisel veritabanına kaydetme.
 *
 * "Kafama göre bir şey pişirdim" durumunun cevabı: içine ne girdiğini zaten
 * biliyorsun. Kalemleri normal akışla (metin ya da arama) topluyoruz, sonra
 * ada ve porsiyon sayısına bağlayıp tek satıra dönüştürüyoruz. Böylece besin
 * değeri yine gerçek veritabanı satırlarının TOPLAMI oluyor, model tahmini
 * değil. Bir dahaki sefere yemeğin adını yazman yetiyor.
 */
export function useSaveRecipe(userId: string | null, parsedItems: MealItem[] | null) {
  const { t } = useLang()
  const [showSaveRecipe, setShowSaveRecipe] = useState(false)
  const [recipeName, setRecipeName] = useState('')
  const [recipePortions, setRecipePortions] = useState('1')
  const [savingRecipe, setSavingRecipe] = useState(false)

  /**
   * Şu anki kalem listesini kişisel bir yiyecek satırına dönüştürür.
   *
   * Gramaj şartı bilerek katı: bir kalemin ağırlığı bilinmiyorsa porsiyon
   * ağırlığı da bilinmiyor demektir, o satırdan sonra yapılacak her ölçekleme
   * (100 g'a çevirme, gramaj değiştirme) sessizce yanlış sonuç verir. Uydurmak
   * yerine kullanıcıya söylüyoruz.
   */
  async function handleSaveRecipe() {
    const items = parsedItems ?? []
    if (!userId || savingRecipe || items.length === 0) return

    const name = recipeName.trim()
    if (name.length < 2) {
      showError(t.nut_name_required_msg)
      return
    }

    const missingGrams = items.filter((item) => !item.grams || item.grams <= 0)
    if (missingGrams.length > 0) {
      showError(t.nut_grams_missing_msg.replace('{items}', missingGrams.map((i) => i.name).join(', ')))
      return
    }

    const portions = Math.max(0.5, parseFloat(recipePortions.replace(',', '.')) || 1)
    const totalGrams = items.reduce((sum, item) => sum + (item.grams ?? 0), 0)
    const servingSize = Math.round(totalGrams / portions)
    if (servingSize <= 0) {
      showError(t.nut_calc_failed_msg)
      return
    }

    const per = (pick: (item: MealItem) => number, decimals: number) => {
      const total = items.reduce((sum, item) => sum + pick(item), 0) / portions
      const factor = 10 ** decimals
      return Math.round(total * factor) / factor
    }

    setSavingRecipe(true)
    try {
      await createFoodItem(supabase, userId, {
        name,
        aliases: [name.toLocaleLowerCase('tr')],
        serving_size: servingSize,
        serving_unit: 'g',
        calories: Math.round(per((i) => i.calories, 0)),
        protein: per((i) => i.protein, 1),
        carbs: per((i) => i.carbs, 1),
        fat: per((i) => i.fat, 1),
        fiber: per((i) => i.fiber, 1),
        category: null,
      })

      setShowSaveRecipe(false)
      setRecipeName('')
      setRecipePortions('1')
      showNotice({
        message: t.nut_meal_saved_msg.replace('{name}', name).replace('{servingSize}', String(servingSize)).replace('{kcal}', String(Math.round(per((i) => i.calories, 0)))),
        tone: 'info',
      })
    } catch (error) {
      console.warn('Tarif kaydedilemedi:', error)
      showError(t.nut_err_save_recipe_msg, { label: t.retry, onPress: () => void handleSaveRecipe() })
    } finally {
      setSavingRecipe(false)
    }
  }

  /** Tarif kaydetme kutusundaki canlı porsiyon önizlemesi. */
  const recipePreview = (() => {
    const items = parsedItems ?? []
    const grams = items.reduce((sum, item) => sum + (item.grams ?? 0), 0)
    const kcal = items.reduce((sum, item) => sum + item.calories, 0)
    if (items.some((item) => !item.grams || item.grams <= 0)) {
      return t.nut_recipe_missing_grams
    }
    const portions = Math.max(0.5, parseFloat(recipePortions.replace(',', '.')) || 1)
    return t.nut_recipe_portion_calc.replace('{g}', String(Math.round(grams / portions))).replace('{kcal}', String(Math.round(kcal / portions)))
  })()

  return {
    showSaveRecipe, setShowSaveRecipe, recipeName, setRecipeName, recipePortions, setRecipePortions,
    savingRecipe, recipePreview, handleSaveRecipe,
  }
}

export type SaveRecipe = ReturnType<typeof useSaveRecipe>
