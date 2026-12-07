'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import type { CreateMealInput, MealType, Meal, ParseMealResponse } from '@lifeos/shared'
import {
  todayDate, relativeDateLabel, shiftIsoDate,
  useNutritionStore, useWorkoutStore,
  compareMacrosToTarget,
  MEAL_TYPE_LABELS, MEAL_TYPE_ICONS, describeAiError } from '@lifeos/shared'
import { searchCuratedFoods } from '@lifeos/shared/supabase'
import { supabase } from '@/lib/supabase/client'
import { MacroDashboard, MacroNoTarget } from '@/components/nutrition/MacroProgress'
import { MealCard } from '@/components/nutrition/MealCard'
import { MealAddModal } from '@/components/nutrition/MealAddModal'
import { useSubscription } from '@/lib/hooks/useSubscription'
import { useCommandParam } from '@/lib/hooks/useCommandParam'
import { useLang } from '@/lib/contexts/LangContext'
import { Button } from '@/components/ui/Button'

import type { CuratedFoodMatch } from '@lifeos/shared/supabase'

type FoodResult = CuratedFoodMatch

interface NutritionClientProps { userId: string }

/** Koçun mesajın altına iliştirdiği "bunu öğün olarak ekle" önerisi. */
interface CoachAction { action: 'log_meal'; meal_type: MealType; text: string }
interface ChatMsg { role: 'user' | 'assistant'; text: string; actions?: CoachAction[] }

function isParseMealResponse(value: unknown): value is ParseMealResponse {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return Array.isArray(candidate['items'])
    && Array.isArray(candidate['questions'])
    && typeof candidate['version'] === 'string'
    && Array.isArray(candidate['trace'])
    && !!candidate['ai']
    && typeof candidate['ai'] === 'object'
}

function CoachActionButton({ action, onRun }: { action: CoachAction; onRun: (a: CoachAction) => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [failed, setFailed] = useState(false)

  const handleClick = async () => {
    if (busy || done) return
    setBusy(true)
    setFailed(false)
    try {
      await onRun(action)
      setDone(true)
    } catch {
      // Basarisizsa "eklendi"ye gecmiyoruz ki kullanici tekrar deneyebilsin.
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      onClick={() => void handleClick()}
      disabled={busy || done}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
        done
          ? 'border-border bg-tint-neutral text-muted'
          : 'border-success/30 bg-tint-nutrition text-success hover:bg-tint-nutrition'
      }`}
    >
      {done
        ? '✓ Günlüğe eklendi'
        : busy
          ? 'Ekleniyor...'
          : `${failed ? 'Tekrar dene: ' : '+ '}${MEAL_TYPE_LABELS[action.meal_type]} olarak ekle`}
    </button>
  )
}

export default function NutritionClient({ userId }: NutritionClientProps) {
  const { date, meals, target, dailySummary, loading, fetchDayNutrition, addMeal, editMeal, removeMeal } = useNutritionStore()
  const { todayWorkout, fetchTodayWorkout } = useWorkoutStore()
  const { isPro, loading: subLoading } = useSubscription()
  const { t, lang } = useLang()

  const [showAddMeal, setShowAddMeal]   = useState(false)
  // Komut paletinden gelen öğün metni (?meal=); modal bununla dolu açılır
  const [mealPrefill, setMealPrefill]   = useState('')
  const [editingMeal, setEditingMeal]   = useState<Meal | null>(null)

  useCommandParam('meal', (text) => {
    setMealPrefill(text)
    setShowAddMeal(true)
  })
  const [foodSearch, setFoodSearch]     = useState('')
  const [foodResults, setFoodResults]   = useState<FoodResult[]>([])
  const [quickAdd, setQuickAdd]         = useState<{ food: FoodResult; qty: number; mealType: MealType } | null>(null)
  const [quickAdding, setQuickAdding]   = useState(false)

  // Nutrition AI Chat
  const [chatOpen, setChatOpen]         = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([])
  const [chatInput, setChatInput]       = useState('')
  const [chatLoading, setChatLoading]   = useState(false)
  const chatEndRef                      = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (chatOpen) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, chatLoading, chatOpen])

  const today = todayDate()
  const dateLabel = relativeDateLabel(date, lang)
  const isToday = date === today

  useEffect(() => {
    void fetchDayNutrition(supabase, userId)
    void fetchTodayWorkout(supabase, userId, today)
  }, [fetchDayNutrition, fetchTodayWorkout, userId, today])

  const handleDateChange = useCallback((offset: number) => {
    void fetchDayNutrition(supabase, userId, shiftIsoDate(date, offset))
  }, [date, fetchDayNutrition, userId])

  const handleCreateMeal = useCallback(async (input: CreateMealInput) => {
    await addMeal(supabase, userId, { ...input, date })
  }, [addMeal, userId, date])

  const handleUpdateMeal = useCallback(async (mealId: string, updates: Partial<CreateMealInput>) => {
    await editMeal(supabase, mealId, updates)
    setEditingMeal(null)
  }, [editMeal])

  const handleParseMeal = useCallback(async (rawInput: string): Promise<ParseMealResponse> => {
    let { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      const { data: refreshData } = await supabase.auth.refreshSession()
      session = refreshData.session
    }
    if (!session?.access_token) throw new Error('Oturum bulunamadı. Lütfen tekrar giriş yapın.')
    const response = await fetch(`${process.env['NEXT_PUBLIC_SUPABASE_URL']}/functions/v1/parse-meal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ raw_input: rawInput, user_id: userId }),
    })
    if (!response.ok) throw new Error('Öğün ayrıştırma başarısız oldu')
    const data: unknown = await response.json()
    if (!isParseMealResponse(data)) {
      throw new Error('Öğün ayrıştırma yanıtı beklenen biçimde değil.')
    }
    return data
  }, [userId])

  const handleDeleteMeal = useCallback(async (mealId: string) => {
    if (window.confirm('Bu öğünü silmek istediğine emin misin?')) {
      await removeMeal(supabase, mealId)
    }
  }, [removeMeal])

  const handleSendChat = useCallback(async (preset?: string) => {
    const msg = (preset ?? chatInput).trim()
    if (!msg || chatLoading) return
    setChatInput('')
    setChatMessages((p) => [...p, { role: 'user', text: msg }])
    setChatLoading(true)
    try {
      let { data: { session } } = await supabase.auth.getSession()
      if (!session) { const { data: r } = await supabase.auth.refreshSession(); session = r.session }
      if (!session) throw new Error('Oturum yok')

      const consumed = {
        calories: dailySummary?.calories ?? 0, protein: dailySummary?.protein ?? 0,
        carbs: dailySummary?.carbs ?? 0, fat: dailySummary?.fat ?? 0, fiber: dailySummary?.fiber ?? 0,
      }
      // Hedef yoksa uydurma sayı göndermiyoruz; mobil gibi alan boş gider.
      const tgt = target
        ? { calories: target.calories, protein: target.protein, carbs: target.carbs, fat: target.fat, fiber: target.fiber }
        : undefined
      const meals_today = meals.map((m) => ({
        meal_type: m.meal_type,
        items: m.items.map((i) => ({ name: i.name, amount: i.amount, unit: i.unit, calories: i.calories })),
      }))

      const { data, error } = await supabase.functions.invoke('ai-suggest', {
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: {
          type: 'nutrition_chat',
          language: lang,
          user_message: msg,
          today: date,
          // Sunucu UTC'de calisiyor; "aksam ne yiyeyim" sorusunun cevabi
          // kullanicinin yerel saatine bagli.
          current_time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          nutrition_context: {
            target: tgt,
            consumed,
            meals_today,
            history: chatMessages.slice(-8),
          },
        },
      })
      if (error) throw error
      const result = data as { message: string; actions?: CoachAction[] }
      const actions = (result.actions ?? []).filter((a) => a.action === 'log_meal' && a.text?.trim())
      setChatMessages((p) => [...p, { role: 'assistant', text: result.message, ...(actions.length > 0 ? { actions } : {}) }])
    } catch (err) {
      const info = await describeAiError(err, lang)
      if (info.detail) console.error('ai-suggest nutrition:', info.status, info.detail)
      setChatMessages((p) => [...p, { role: 'assistant', text: info.message }])
    } finally {
      setChatLoading(false)
    }
  }, [chatInput, chatLoading, chatMessages, dailySummary, target, meals, lang, date])

  /** Koçun onerdigi ogunu parse-meal'den gecirip gunluge yazar. */
  const handleCoachAction = useCallback(async (action: CoachAction) => {
    const parsed = await handleParseMeal(action.text)
    if (parsed.items.length === 0) throw new Error('Öğün çözümlenemedi')
    await addMeal(supabase, userId, {
      date,
      meal_type: action.meal_type,
      raw_input: action.text,
      items: parsed.items,
      ...(parsed.trace ? { parse_trace: parsed.trace } : {}),
      ...(parsed.version ? { parse_version: parsed.version } : {}),
    })
  }, [handleParseMeal, addMeal, userId, date])

  const handleFoodSearch = useCallback(async (query: string) => {
    setFoodSearch(query)
    if (!query.trim() || query.length < 2) { setFoodResults([]); return }
    setFoodResults(await searchCuratedFoods(supabase, query, userId, 8))
  }, [userId])

  const handleQuickAdd = useCallback(async () => {
    if (!quickAdd) return
    setQuickAdding(true)
    const ratio = quickAdd.qty / quickAdd.food.serving_size
    try {
      await addMeal(supabase, userId, {
        meal_type: quickAdd.mealType,
        raw_input: `${quickAdd.qty}${quickAdd.food.serving_unit} ${quickAdd.food.name}`,
        date,
        items: [{
          name: quickAdd.food.name, amount: quickAdd.qty, unit: quickAdd.food.serving_unit,
          calories: Math.round(quickAdd.food.calories * ratio),
          protein:  Math.round(quickAdd.food.protein  * ratio * 10) / 10,
          carbs:    Math.round(quickAdd.food.carbs    * ratio * 10) / 10,
          fat:      Math.round(quickAdd.food.fat      * ratio * 10) / 10,
          fiber:    Math.round((quickAdd.food.fiber ?? 0) * ratio * 10) / 10,
        }],
      })
      setQuickAdd(null); setFoodSearch(''); setFoodResults([])
    } finally { setQuickAdding(false) }
  }, [quickAdd, addMeal, userId, date])

  const macroProgress = dailySummary && target
    ? compareMacrosToTarget(
        { calories: dailySummary.calories, protein: dailySummary.protein, carbs: dailySummary.carbs, fat: dailySummary.fat, fiber: dailySummary.fiber },
        { ...target, calories: target.calories, protein: target.protein, carbs: target.carbs, fat: target.fat, fiber: target.fiber },
      )
    : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => handleDateChange(-1)} className="rounded-lg p-1.5 text-muted hover:bg-border/40">←</button>
          <h1 className="text-2xl font-bold text-primary">{dateLabel}</h1>
          <button onClick={() => handleDateChange(1)} className="rounded-lg p-1.5 text-muted hover:bg-border/40">→</button>
          {!isToday && (
            <button onClick={() => void fetchDayNutrition(supabase, userId, today)}
              className="rounded-lg bg-tint-tasks px-3 py-1 text-xs font-medium text-accent">{t.nutr_today_btn}</button>
          )}
        </div>
        <Button onClick={() => setShowAddMeal(true)}>{t.nutr_add_meal}</Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        </div>
      ) : (
        <>
          {todayWorkout?.total_calories_burned && isToday && (
            <div className="flex items-center justify-between rounded-2xl border border-workout/30 bg-tint-workout px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">💪</span>
                <div>
                  <p className="text-sm font-medium text-workout">{todayWorkout.name ?? 'Antrenman'} tamamlandı</p>
                  <p className="text-xs text-workout">{todayWorkout.total_calories_burned} kcal {t.nutr_burned}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-workout">{t.nutr_net}: {Math.round((dailySummary?.calories ?? 0) - todayWorkout.total_calories_burned)} kcal</p>
                <Link href="/workout" className="text-xs text-workout hover:underline">Antrenman →</Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-5 space-y-4">
              {macroProgress ? (
                <MacroDashboard {...macroProgress} />
              ) : dailySummary ? (
                <MacroNoTarget
                  calories={dailySummary.calories} protein={dailySummary.protein}
                  carbs={dailySummary.carbs} fat={dailySummary.fat} fiber={dailySummary.fiber}
                />
              ) : null}

              {/* Yiyecek Ara & Ekle */}
              <div className="glass rounded-2xl p-4">
                <h3 className="mb-3 text-sm font-semibold text-primary">{t.nutr_search_title}</h3>
                <input
                  value={foodSearch}
                  onChange={(e) => void handleFoodSearch(e.target.value)}
                  placeholder={t.nutr_search_placeholder}
                  className="w-full rounded-xl border border-border px-3 py-2 text-sm text-primary outline-none focus:border-accent"
                />
                {foodResults.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {foodResults.map((food, i) => (
                      <div key={i}>
                        <div className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-background">
                          <div>
                            <p className="text-xs font-medium text-primary">
                              {lang === 'en' && food.name_en ? food.name_en : food.name}
                            </p>
                            {(lang === 'en' ? food.name : food.name_en) && (
                              <p className="text-xs text-muted/70">
                                {lang === 'en' ? food.name : food.name_en}
                              </p>
                            )}
                            <p className="text-xs text-muted">{food.serving_size}{food.serving_unit} · P:{Math.round(food.protein)}g K:{Math.round(food.carbs)}g Y:{Math.round(food.fat)}g</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-accent">{Math.round(food.calories)} kcal</span>
                            <button
                              onClick={() => setQuickAdd(quickAdd?.food.name === food.name ? null : { food, qty: food.serving_size, mealType: 'lunch' })}
                              className="rounded-full bg-tint-tasks px-2 py-0.5 text-xs font-bold text-accent hover:bg-tint-tasks"
                            >
                              {quickAdd?.food.name === food.name ? '✕' : '+'}
                            </button>
                          </div>
                        </div>

                        {quickAdd?.food.name === food.name && (
                          <div className="mx-2 mb-2 rounded-xl border border-accent/20 bg-tint-tasks p-3">
                            <div className="mb-2 flex flex-wrap gap-1">
                              {(Object.keys(MEAL_TYPE_LABELS) as MealType[]).map((type) => (
                                <button key={type}
                                  onClick={() => setQuickAdd((q) => q ? { ...q, mealType: type } : q)}
                                  className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors ${quickAdd.mealType === type ? 'bg-tint-nutrition text-success' : 'bg-surface text-muted hover:bg-border/40'}`}>
                                  {MEAL_TYPE_ICONS[type]} {MEAL_TYPE_LABELS[type]}
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <input type="number" value={quickAdd.qty}
                                onChange={(e) => setQuickAdd((q) => q ? { ...q, qty: parseFloat(e.target.value) || q.food.serving_size } : q)}
                                className="w-20 rounded-lg border border-border px-2 py-1 text-sm text-primary" />
                              <span className="text-xs text-muted">{food.serving_unit}</span>
                              <span className="text-xs font-semibold text-accent ml-auto">
                                ≈{Math.round(food.calories * quickAdd.qty / food.serving_size)} kcal
                              </span>
                              <button onClick={() => void handleQuickAdd()} disabled={quickAdding}
                                className="rounded-lg bg-ink px-3 py-1 text-xs font-medium text-on-ink hover:bg-ink/90 disabled:opacity-60">
                                {quickAdding ? '…' : 'Ekle'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {foodSearch.length >= 2 && foodResults.length === 0 && (
                  <p className="mt-2 text-xs text-muted">{t.nutr_no_results}</p>
                )}
              </div>
            </div>

            <div className="col-span-7 space-y-3">
              <h2 className="text-sm font-semibold text-muted">{t.nutr_meals}</h2>
              {meals.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border py-12 text-center">
                  <p className="text-lg text-muted">{t.nutr_no_meals}</p>
                  <p className="mt-1 text-xs text-muted/60">{t.nutr_no_meals_hint}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {meals.map((meal) => (
                    <MealCard key={meal.id} meal={meal}
                      onEdit={(m) => setEditingMeal(m)}
                      onDelete={(id) => void handleDeleteMeal(id)} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <MealAddModal
        open={showAddMeal}
        onClose={() => { setShowAddMeal(false); setMealPrefill('') }}
        userId={userId}
        onSubmit={handleCreateMeal}
        onParseMeal={handleParseMeal}
        initialText={mealPrefill}
      />
      <MealAddModal
        open={!!editingMeal}
        onClose={() => setEditingMeal(null)}
        userId={userId}
        onSubmit={handleCreateMeal}
        onParseMeal={handleParseMeal}
        editMeal={editingMeal}
        onUpdate={handleUpdateMeal}
      />

      {/* Nutrition AI Chat — floating panel */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {chatOpen && (
          <div className="flex w-96 flex-col overflow-hidden rounded-2xl bg-surface shadow-soft ring-1 ring-border">

            {/* Header */}
            <div className="flex items-center justify-between bg-tint-nutrition px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface/20 text-lg backdrop-blur-sm">
                  🥗
                </div>
                <div>
                  <p className="text-sm font-semibold text-success">{t.nutr_coach_title}</p>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    <span className="text-xs text-success">{t.nutr_ai_online}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)}
                className="rounded-lg p-1.5 text-success transition hover:bg-surface/10 hover:text-success">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Kalan makro şeridi */}
            {dailySummary && target && isPro && (
              <div className="flex items-center justify-between border-b border-border bg-tint-nutrition/50 px-4 py-2">
                {[
                  { label: 'Kalori', cur: dailySummary.calories, tgt: target.calories, unit: 'kcal' },
                  { label: 'Protein', cur: dailySummary.protein, tgt: target.protein, unit: 'g' },
                  { label: 'Karb', cur: dailySummary.carbs, tgt: target.carbs, unit: 'g' },
                ].map(({ label, cur, tgt, unit }) => (
                  <div key={label} className="text-center">
                    <p className="text-xs font-medium text-muted">{label}</p>
                    <p className="text-xs font-bold text-success">
                      {Math.max(0, Math.round(tgt - cur))}<span className="font-normal text-muted">{unit} kaldı</span>
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Pro paywall */}
            {!subLoading && !isPro && (
              <div className="flex flex-col items-center px-6 py-8 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-tint-tasks text-2xl">✨</div>
                <p className="mb-1 text-sm font-semibold text-primary">{t.nutr_pro_feature}</p>
                <p className="mb-4 text-xs text-muted">{t.nutr_pro_msg}</p>
                <Link href="/billing"
                  className="rounded-xl bg-ink px-5 py-2 text-xs font-semibold text-on-ink hover:bg-ink/90 transition-colors">
                  {t.nutr_go_pro}
                </Link>
              </div>
            )}

            {/* Mesajlar */}
            {isPro && (
              <div className="flex max-h-80 min-h-[200px] flex-col gap-3 overflow-y-auto p-4">
                {/* Karşılama balonu — her zaman görünür */}
                <div className="flex items-end gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tint-nutrition text-sm">
                    🥗
                  </div>
                  <div className="max-w-[85%] space-y-2">
                    <div className="rounded-2xl rounded-bl-sm bg-tint-neutral px-3.5 py-2.5 text-xs text-primary">
                      {t.nutr_ai_welcome}
                    </div>
                    {chatMessages.length === 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {[t.nutr_q1, t.nutr_q2, t.nutr_q3].map((q) => (
                          <button key={q}
                            onClick={() => void handleSendChat(q)}
                            className="rounded-full border border-success/30 bg-tint-nutrition px-3 py-1 text-xs font-medium text-success transition hover:bg-tint-nutrition">
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Konuşma balonları */}
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex items-end gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    {msg.role === 'assistant' && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tint-nutrition text-sm">
                        🥗
                      </div>
                    )}
                    <div className="flex max-w-[80%] flex-col gap-1.5">
                      <div className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'self-end rounded-br-sm bg-tint-nutrition text-success'
                          : 'rounded-bl-sm bg-tint-neutral text-primary'
                      }`}>
                        {msg.text}
                      </div>
                      {msg.actions?.map((action, ai) => (
                        <CoachActionButton key={ai} action={action} onRun={handleCoachAction} />
                      ))}
                    </div>
                  </div>
                ))}

                {/* Yazıyor animasyonu */}
                {chatLoading && (
                  <div className="flex items-end gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tint-nutrition text-sm">
                      🥗
                    </div>
                    <div className="rounded-2xl rounded-bl-sm bg-tint-neutral px-4 py-3">
                      <div className="flex items-center gap-1">
                        {[0, 150, 300].map((delay) => (
                          <span key={delay} className="h-1.5 w-1.5 rounded-full bg-border animate-bounce"
                            style={{ animationDelay: `${delay}ms` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}

            {/* Input */}
            {isPro && (
              <div className="border-t border-border p-3">
                <div className="flex items-center gap-2 rounded-xl border border-border bg-tint-neutral px-3 py-2 focus-within:border-success focus-within:bg-surface transition-colors">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void handleSendChat() } }}
                    placeholder={t.nutr_placeholder}
                    className="flex-1 bg-transparent text-xs text-primary outline-none placeholder:text-muted"
                    disabled={chatLoading}
                  />
                  <button onClick={() => void handleSendChat()}
                    disabled={chatLoading || !chatInput.trim()}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg coarse:h-11 coarse:w-11 bg-ink text-on-ink transition hover:bg-ink/90 disabled:opacity-40">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Floating button */}
        <div className="relative">
          {!chatOpen && (
            <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-30" />
          )}
          <button
            onClick={() => setChatOpen((o) => !o)}
            className={`relative flex h-14 w-14 items-center justify-center rounded-full text-xl shadow-soft transition-all duration-200 ${
              chatOpen
                ? 'bg-border text-secondary shadow-md'
                : 'bg-tint-nutrition text-success hover:scale-105'
            }`}
          >
            {chatOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : '🥗'}
          </button>
        </div>
      </div>
    </div>
  )
}
