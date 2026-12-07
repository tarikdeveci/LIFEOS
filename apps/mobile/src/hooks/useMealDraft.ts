import { useRef, useState } from 'react'
import { Keyboard } from 'react-native'
import { rescaleItemToAmount } from '@lifeos/shared'
import type { MealItem, MealQuestion, NutritionFeedbackKind, ParseTraceEntry, QuestionChoice } from '@lifeos/shared'
import { buildItemFromChoice, saveFoodAlias, savePortionMemory, submitNutritionFeedback } from '@lifeos/shared/supabase'
import { callParseMeal } from '@/src/lib/ai'
import { supabase } from '@/src/lib/supabase'
import { showError } from '@/src/components/ui/Notice'
import { useLang } from '@/src/contexts/LangContext'

export type ParseMealResult = Awaited<ReturnType<typeof callParseMeal>>

export function questionKey(question: MealQuestion): string {
  return `${question.kind}:${question.phrase}:${question.raw}`
}

function resolveTraceQuestion(
  entries: ParseTraceEntry[] | null,
  question: MealQuestion,
  item: MealItem,
): ParseTraceEntry[] | null {
  if (!entries) return null
  return entries.map((entry) => entry.phrase === question.phrase && entry.raw === question.raw
    ? {
        ...entry,
        resolve_rung: item.resolve_rung ?? 'user_alias',
        portion_rung: item.portion_rung ?? 'unknown',
        confidence: item.confidence ?? 0.95,
      }
    : entry)
}

/**
 * Öğün ekleme sayfasındaki taslak: çözümlenen kalemler, hattın sorduğu sorular,
 * onaylar ve "Bu yanlış" bildirimi. Kayıt ve sayfa durumu useAddMeal'da.
 */
export function useMealDraft(userId: string | null, rawInput: string) {
  const { t } = useLang()
  const [parsing, setParsing] = useState(false)
  const [parsedItems, setParsedItems] = useState<MealItem[] | null>(null)
  // Kalemlerin DÜZENLENMEMİŞ hâli. Gramaj her değiştiğinde oranlama buradan
  // yapılır, bir önceki düzenlemeden değil: "2" → "20" → "200" yazan biri
  // zincirleme oranlamada üç kez yuvarlanmış bir kalori görür.
  const [parsedBase, setParsedBase] = useState<MealItem[]>([])
  const [parsedQuestions, setParsedQuestions] = useState<MealQuestion[]>([])
  const [itemApprovals, setItemApprovals] = useState<boolean[]>([])
  const [amountDrafts, setAmountDrafts] = useState<Record<string, string>>({})
  const [parseTrace, setParseTrace] = useState<ParseTraceEntry[] | null>(null)
  const [parseVersion, setParseVersion] = useState<string | null>(null)
  // Model katmanı çalışmadıysa nedeni: 'budget' aylık AI sınırı doldu, 'down' sağlayıcı hatası
  const [aiDegraded, setAiDegraded] = useState<'budget' | 'down' | null>(null)

  // "Bu yanlış" bildirimi. Hattın soru sorduğu kalemler zaten food_gaps'e
  // düşüyor; buradaki amaç hattın EMİN olduğu ama yanıldığı kalemleri
  // yakalamak, başka hiçbir yerde iz bırakmıyorlar.
  const [feedbackFor, setFeedbackFor] = useState<number | null>(null)
  const [feedbackSent, setFeedbackSent] = useState<Record<number, boolean>>({})

  // Tekrar dene, hata anındaki değil güncel metinle çalışsın.
  const parseRef = useRef<() => Promise<ParseMealResult | null>>(async () => null)

  /** Kalem listesine ekleme: taban kopya da birlikte büyür, indeksler kaymaz. */
  function appendItem(item: MealItem, approved: boolean) {
    setParsedItems((items) => [...(items ?? []), item])
    setParsedBase((base) => [...base, item])
    setItemApprovals((approvals) => [...approvals, approved])
  }

  /** Henüz kaydedilmemiş (önizlemedeki) kalemin gramajı. */
  function updateItemAmount(index: number, nextAmount: number) {
    const base = parsedBase[index]
    if (!base) return
    setParsedItems((items) =>
      (items ?? []).map((item, i) => i === index ? rescaleItemToAmount(base, nextAmount) : item))
  }

  function approveItem(index: number) {
    setItemApprovals((approvals) => approvals.map((approved, i) => i === index ? true : approved))
  }

  function setAmountDraft(key: string, value: string) {
    setAmountDrafts((drafts) => ({ ...drafts, [key]: value }))
  }

  /** Çözümleme sonuçlarını temizler; tekrar hesaplama temiz sayfadan başlar. */
  function clearResults() {
    setParsedItems(null)
    setParsedBase([])
    setParsedQuestions([])
    setItemApprovals([])
    setFeedbackFor(null)
    setFeedbackSent({})
    // Önceki turun yarım kalan gramaj taslakları ve izi yeni sonuca karışmamalı.
    setAmountDrafts({})
    setParseTrace(null)
  }

  /** Sayfa kapanırken taslağın tamamını sıfırlar (#38). */
  function resetDraft() {
    clearResults()
    setParseVersion(null)
    setAiDegraded(null)
  }

  async function handleParse(): Promise<ParseMealResult | null> {
    if (!rawInput.trim() || !userId) return null
    setParsing(true)
    clearResults()
    // Yazma bitti, sıra kontrolde: klavye kapanınca sayfa ~300px büyüyor ve
    // çözümleme sonuçları dar bir şeride sıkışmak yerine bir bakışta görünüyor.
    Keyboard.dismiss()
    try {
      const result = await callParseMeal({ raw_input: rawInput, user_id: userId })
      setParsedItems(result.items)
      setParsedBase(result.items)
      setParsedQuestions(result.questions)
      setItemApprovals(result.items.map((item) => item.disposition !== 'confirm'))
      setParseTrace(result.trace)
      setParseVersion(result.version)
      setAiDegraded(result.ai.pro && !result.ai.enabled ? (result.ai.error === 'budget' ? 'budget' : 'down') : null)
      return result
    } catch {
      showError(t.nut_err_parse_meal_msg, { label: t.retry, onPress: () => void parseRef.current() })
      return null
    } finally {
      setParsing(false)
    }
  }
  parseRef.current = handleParse

  /**
   * Tek dokunuşla bildirim: serbest metin istemez. Etiket, gramaj, kalori ve
   * çözümleme izi o anki hâliyle dondurulur, sözlük sonradan düzelse bile
   * neyin şikâyet edildiği okunabilir kalır. Hata olursa öğün akışı bozulmaz.
   */
  async function sendItemFeedback(index: number, item: MealItem, kind: NutritionFeedbackKind) {
    if (!userId) return
    setFeedbackFor(null)
    setFeedbackSent((sent) => ({ ...sent, [index]: true }))

    const phrase = item.phrase ?? item.name
    try {
      await submitNutritionFeedback(supabase, userId, {
        raw_input: rawInput.trim() || null,
        phrase,
        item_label: item.name,
        item_source: item.source === 'corpus' ? 'corpus' : 'curated',
        item_ref_id: item.corpus_fdc_id ?? item.food_item_id ?? null,
        item_grams: item.grams ?? item.amount,
        item_kcal: item.calories,
        kind,
        parse_version: parseVersion,
        trace: parseTrace?.find((entry) => entry.phrase === phrase) ?? null,
      })
    } catch {
      setFeedbackSent((sent) => ({ ...sent, [index]: false }))
      showError(t.nut_err_send_feedback_msg, { label: t.retry, onPress: () => void sendItemFeedback(index, item, kind) })
    }
  }

  function dismissQuestion(index: number, key: string) {
    setParsedQuestions((questions) => questions.filter((_, questionIndex) => questionIndex !== index))
    setAmountDrafts((drafts) => {
      const next = { ...drafts }
      delete next[key]
      return next
    })
  }

  async function handleQuestionChoice(index: number, question: MealQuestion, choice: QuestionChoice) {
    if (!userId) return
    try {
      const item = await buildItemFromChoice(supabase, choice)
      await saveFoodAlias(
        supabase,
        userId,
        question.phrase,
        choice.source === 'curated' ? { food_item_id: choice.id } : { corpus_fdc_id: choice.id },
      )
      appendItem({ ...item, phrase: question.phrase }, true)
      setParseTrace((entries) => resolveTraceQuestion(entries, question, item))
      dismissQuestion(index, questionKey(question))
    } catch {
      showError(t.nut_err_apply_choice_msg, { label: t.retry, onPress: () => void handleQuestionChoice(index, question, choice) })
    }
  }

  async function handleQuestionAmount(index: number, question: MealQuestion) {
    if (!userId) return
    const key = questionKey(question)
    const grams = Number((amountDrafts[key] ?? '').replace(',', '.'))
    const id = question.food_item_id ?? question.corpus_fdc_id
    if (!Number.isFinite(grams) || grams <= 0 || !id) return

    try {
      const item = await buildItemFromChoice(
        supabase,
        {
          id,
          source: question.food_item_id ? 'curated' : 'corpus',
          label: question.food_label ?? question.phrase,
          kcal_per_100g: 0,
        },
        grams,
      )
      await savePortionMemory(supabase, userId, question.phrase, grams)
      const resolvedItem: MealItem = {
        ...item,
        phrase: question.phrase,
        resolve_rung: question.resolve_rung ?? item.resolve_rung,
        disposition: question.resolve_rung === 'corpus_verified' ? 'confirm' : 'auto',
        confidence: question.resolve_rung === 'corpus_verified' ? 0.6 : item.confidence,
      }
      appendItem(resolvedItem, resolvedItem.disposition !== 'confirm')
      setParseTrace((entries) => resolveTraceQuestion(entries, question, resolvedItem))
      dismissQuestion(index, key)
    } catch {
      showError(t.nut_err_apply_amount_msg, { label: t.retry, onPress: () => void handleQuestionAmount(index, question) })
    }
  }

  return {
    parsing, parsedItems, parsedQuestions, itemApprovals, amountDrafts, parseTrace, parseVersion, aiDegraded,
    feedbackFor, feedbackSent, setFeedbackFor,
    appendItem, updateItemAmount, approveItem, setAmountDraft, resetDraft,
    handleParse, sendItemFeedback, dismissQuestion, handleQuestionChoice, handleQuestionAmount,
  }
}

export type MealDraft = ReturnType<typeof useMealDraft>
