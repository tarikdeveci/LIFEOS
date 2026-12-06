import { useState } from 'react'
import { useNutritionStore } from '@lifeos/shared'
import type { MealType } from '@lifeos/shared'
import { aiErrorMessage, callAiSuggest, callParseMeal } from '@/src/lib/ai'
import { supabase } from '@/src/lib/supabase'
import { promptPushAfterFirstAction } from '@/src/notifications/firstActionPrompt'
import { showError } from '@/src/components/ui/Notice'
import type { AiChatMessage } from '@/src/components/ai/AiChatSheet'
import { useLang } from '@/src/contexts/LangContext'

/** ai-suggest'in beslenme koçundan dönen aksiyon. */
interface CoachAction { action: 'log_meal'; meal_type: MealType; text: string }

/** Beslenme koçu sohbeti: bugünkü hedef ve öğünlerle soru sorar, önerilen öğünü tek dokunuşla kaydeder. */
export function useNutritionCoach(
  userId: string | null,
  todayStr: string,
  reload: () => Promise<void>,
  requirePro: (source?: string) => boolean,
) {
  const { t } = useLang()
  const { meals, target, dailySummary, addMeal } = useNutritionStore()
  const [showChat, setShowChat] = useState(false)
  const [chatMsgs, setChatMsgs] = useState<AiChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  /**
   * Koçun önerdiği öğünü besin çözümleyicisinden geçirip güne kaydeder.
   * Koç serbest metin üretiyor ("180g yoğurt, 30g ceviz"); aynı hat elle
   * eklemede de kullanıldığı için makrolar tutarlı çıkıyor.
   */
  async function logMealFromCoach(mealTypeForLog: MealType, text: string) {
    if (!userId) return
    const result = await callParseMeal({ raw_input: text, user_id: userId })
    if (result.items.length === 0) throw new Error(t.nut_err_parse_meal_msg)
    await addMeal(supabase, userId, {
      date: todayStr,
      meal_type: mealTypeForLog,
      raw_input: text,
      items: result.items,
      ...(result.trace ? { parse_trace: result.trace } : {}),
      ...(result.version ? { parse_version: result.version } : {}),
    })
    void promptPushAfterFirstAction()
  }

  async function sendChat(text: string) {
    const trimmed = text.trim()
    if (!trimmed || !userId || chatLoading) return
    if (!requirePro('nutrition_chat')) return

    // Geçmiş, kullanıcının yeni mesajı eklenmeden önce alınır: sunucu son turu
    // ayrıca user_message olarak ekliyor, iki kez göndermek modeli tekrarlatıyor.
    const history = chatMsgs.slice(-8).map((m) => ({ role: m.role, text: m.content }))
    setChatMsgs((m) => [...m, { role: 'user', content: trimmed }])
    setChatInput('')
    setChatLoading(true)
    try {
      const dayMeals = meals.filter((m) => m.date === todayStr)
      const data = await callAiSuggest<{ message?: string; actions?: CoachAction[] }>({
        type: 'nutrition_chat',
        current_time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', hour12: false }),
        user_message: trimmed,
        nutrition_context: {
          target: target
            ? { calories: target.calories, protein: target.protein, carbs: target.carbs, fat: target.fat, fiber: target.fiber }
            : undefined,
          consumed: {
            calories: dailySummary?.calories ?? 0,
            protein: dailySummary?.protein ?? 0,
            carbs: dailySummary?.carbs ?? 0,
            fat: dailySummary?.fat ?? 0,
            fiber: dailySummary?.fiber ?? 0,
          },
          meals_today: dayMeals.map((m) => ({ meal_type: m.meal_type, items: m.items })),
          history,
        },
      })

      const actions = (data.actions ?? [])
        .filter((a) => a.action === 'log_meal' && !!a.text)
        .map((a) => ({
          label: t.nut_coach_save_as_meal.replace('{meal}', (t['nutr_' + a.meal_type as keyof typeof t] as string) ?? t.nut_meal_fallback),
          icon: 'add-circle-outline' as const,
          doneLabel: t.nut_coach_saved,
          onPress: async () => {
            try {
              await logMealFromCoach(a.meal_type, a.text)
              await reload()
            } catch {
              showError(t.nut_err_save_coach_meal_msg)
              throw new Error('log failed')
            }
          },
        }))

      setChatMsgs((m) => [...m, { role: 'assistant', content: data.message ?? t.nut_ai_no_response, actions }])
    } catch (error) {
      setChatMsgs((m) => [...m, { role: 'assistant', content: aiErrorMessage(error, t.nut_ai_err) }])
    } finally { setChatLoading(false) }
  }

  return { showChat, setShowChat, chatMsgs, chatInput, setChatInput, chatLoading, sendChat }
}
