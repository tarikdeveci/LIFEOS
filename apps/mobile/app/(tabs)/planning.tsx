import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { supabase } from '@/src/lib/supabase'
import { AiAccessError, aiErrorMessage, callAiSuggest } from '@/src/lib/ai'
import { applyAiActions, describeAiActions, validAiActions, type AiPlanAction } from '@/src/lib/aiPlanActions'
import { getDayPosition, shiftIsoDate, todayDate, usePlanningStore, useTaskStore, type BlockType, type TimeBlock } from '@lifeos/shared'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { ScreenHeader } from '@/src/components/ui/ScreenHeader'
import { Button } from '@/src/components/ui/Button'
import { AiChatSheet, type AiChatMessage } from '@/src/components/ai/AiChatSheet'
import { NowCard } from '@/src/components/planning/NowCard'
import { FocusCard } from '@/src/components/planning/FocusCard'
import { DayBlockList } from '@/src/components/planning/DayBlockList'
import { BlockSheet } from '@/src/components/planning/BlockSheet'
import { DayCloseCard } from '@/src/components/planning/DayCloseCard'
import { HabitsCard } from '@/src/components/planning/HabitsCard'
import { ConnectCalendarLink } from '@/src/components/planning/ConnectCalendarLink'
import { NextTaskRow } from '@/src/components/tasks/NextTaskRow'
import { RitualSheet } from '@/src/components/planning/RitualSheet'
import { CapacityRow } from '@/src/components/planning/CapacityRow'
import { WeekStrip } from '@/src/components/planning/WeekStrip'
import { WeeklyRoutines } from '@/src/components/planning/WeeklyRoutines'
import { GoalsCard } from '@/src/components/planning/GoalsCard'
import { SetupEntry } from '@/src/components/planning/SetupEntry'
import { useAuth } from '@/src/contexts/AuthContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, MIN_TOUCH, tintOf } from '@/src/theme/tokens'
import { useCalendarStore } from '@/src/stores/calendarStore'
import { useCalendarAutoSync } from '@/src/hooks/useCalendarAutoSync'
import { useBottomTabPadding } from '@/src/hooks/useBottomTabPadding'
import { useNow } from '@/src/hooks/useNow'
import { useProGate } from '@/src/hooks/useProGate'
import { useRequireAccount } from '@/src/hooks/useRequireAccount'
import { useFreeAiPlans } from '@/src/hooks/useFreeAiPlans'
import { useProgramDays } from '@/src/hooks/useProgramDays'
import { celebrate } from '@/src/components/Celebration'
import { showError } from '@/src/components/ui/Notice'

function getWeekDays(anchor: Date): Date[] {
  const start = new Date(anchor)
  const day = anchor.getDay()
  start.setDate(anchor.getDate() - (day === 0 ? 6 : day - 1))
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d })
}



function inferRequestedDate(input: string, fallbackDate: string): string {
  const normalized = input.toLocaleLowerCase('tr-TR')
  if (/\b(bugun|bugün|today)\b/.test(normalized)) return todayDate()
  if (/\b(yarin|yarın|tomorrow)\b/.test(normalized)) return shiftIsoDate(todayDate(), 1)
  if (/\b(ertesi gun|ertesi gün|after tomorrow)\b/.test(normalized)) return shiftIsoDate(todayDate(), 2)
  return fallbackDate
}

export default function PlanningScreen() {
  const { colors } = useTheme()
  const BLOCK_COLORS = useMemo<Record<BlockType, string>>(
    () => ({ task: colors.task, routine: colors.routine, break: colors.break, focus: colors.focus, meal: colors.meal, workout: colors.workout }),
    [colors],
  )
  const { t, lang } = useLang()
  const bottomPadding = useBottomTabPadding()
  const { timeBlocks, dailyPlan, busy, fetchDayData, removeTimeBlock, setBlockDone } = usePlanningStore()
  const BLOCK_LABELS: Record<BlockType, string> = {
    task: t.block_task, routine: t.block_routine, break: t.block_break,
    focus: t.block_focus, meal: t.block_meal, workout: t.block_workout,
  }
  const { localEvents, initialize, syncEvents } = useCalendarStore()
  const [userId, setUserId] = useState<string | null>(null)
  const { isPro, isCheckingPro, requirePro } = useProGate(userId)
  const { requireAccount } = useRequireAccount()
  const { isAnonymous } = useAuth()
  // Free kullanıcı ürünün vaadini (gününü AI kursun) görebilsin diye AI
  // planlama ilk 3 kez ücretsiz; sayaç ve kapı sunucuda.
  const { freePlansLeft, refreshFreePlans } = useFreeAiPlans(isPro, isCheckingPro)
  // freePlansLeft null = sayaç okunamadı (çevrimdışı, RPC hatası, abonelik
  // durumu yükleniyor). Bu KİLİT DEĞİL: kararı sunucu verir, hak bittiyse 402
  // döner ve aşağıdaki paywall yolu çalışır. "Bilinmiyor"u "hak yok" saymak,
  // hakkı duran free kullanıcıya ürünün asıl vaadini kapatıyordu, web de
  // (PlanningView) kilitlemiyor, iki platform aynı davranmalı.
  const hasFreePlan = !isPro && freePlansLeft !== 0
  const aiUnlocked = isPro || hasFreePlan
  const freePlansLabel = hasFreePlan && freePlansLeft !== null
    ? `${freePlansLeft} ${t.plan_free_label}`
    : null
  const aiPlanLabel = isAnonymous ? t.plan_ai_account_required : aiUnlocked
    ? (freePlansLabel ? `${t.plan_ai_plan} · ${freePlansLabel}` : t.plan_ai_plan)
    : `Pro · ${t.plan_ai_plan}`
  function requirePlanAccess(): boolean {
    // Ücretsiz plan hakkı hesap ister: misafir önce hesap kapısından geçer.
    if (!requireAccount('ai')) return false
    if (hasFreePlan) return true
    return requirePro('free_limit')
  }
  const [selectedDate, setSelectedDate] = useState(() => todayDate())
  const [weekAnchor, setWeekAnchor] = useState(new Date())
  const [refreshing, setRefreshing] = useState(false)
  /** null: kapalı; 'new': yeni blok; blok: düzenleme. */
  const [blockSheet, setBlockSheet] = useState<TimeBlock | 'new' | null>(null)
  const [showAiChat, setShowAiChat] = useState(false)
  const [showPlanSheet, setShowPlanSheet] = useState(false)
  const [aiInput, setAiInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiChatMsgs, setAiChatMsgs] = useState<AiChatMessage[]>([])
  const scrollRef = useRef<ScrollView | null>(null)
  const nowAnchorY = useRef<number | null>(null)

  // Foreground'a her dönüşte takvimi senkronize et
  useCalendarAutoSync()

  // 30sn'de bir tazelenir, aktif blok ve kalan süre canlı kalsın
  const now = useNow()

  const todayStr = todayDate()
  const weekDays = getWeekDays(weekAnchor)

  // Seçili güne ait local takvim etkinlikleri
  const localEventsForDate = useMemo(
    // localDate ile eşleştir: startsAt UTC'dir, ilk 10 karakteri gece yarısından
    // sonraki etkinlikleri bir önceki güne düşürüyordu.
    () => localEvents.filter((e) => e.localDate === selectedDate),
    [localEvents, selectedDate],
  )

  const load = useCallback(async (uid: string, date: string) => {
    await fetchDayData(supabase, uid, date)
  }, [fetchDayData])

  useEffect(() => {
    // İzin önceden verildiyse cihaz takvimini yükle (diyalog açmaz)
    void initialize()

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUserId(data.user.id)
    })
  }, [initialize])

  // Sekmeye her dönüşte ve gün değişince: Görevler sekmesinde açılan blok buraya
  // ancak elle yenileyince geliyordu.
  useFocusEffect(useCallback(() => {
    if (userId) void load(userId, selectedDate)
  }, [userId, selectedDate, load]))

  /** Kullanıcı başka güne geçince AI sohbeti sıfırlanır: önceki günün bağlamı yeni günü planlamasın. */
  function selectDay(date: string) {
    if (date !== selectedDate) setAiChatMsgs([])
    setSelectedDate(date)
  }

  async function handleRefresh() {
    if (!userId) return
    setRefreshing(true)
    try {
      await Promise.all([load(userId, selectedDate), syncEvents()])
    } catch {
      showError(t.plan_refresh_error, { label: t.retry, onPress: () => void handleRefresh() })
      return
    } finally {
      setRefreshing(false)
    }
    // Okunamayan takvimi sessizce yutma: senkronun neden boş kaldığı görünmüyordu.
    const syncError = useCalendarStore.getState().lastSyncError
    if (syncError) showError(t.misc_calendar_sync_error, { label: t.retry, onPress: () => void handleRefresh() })
  }

  async function handleAiReplan(text?: string) {
    const userMessage = (text ?? aiInput).trim()
    if (!userId || !userMessage) return
    if (!requirePlanAccess()) return
    const requestedDate = inferRequestedDate(userMessage, selectedDate)
    // Sohbet geçmişi sunucuya gönderilir: eskiden her mesaj sıfırdan
    // başlıyordu ve "biraz daha geç yap" gibi bir düzeltme neyi
    // kastettiğini bilemediği için boşuna gidiyordu.
    const history = aiChatMsgs.slice(-8).map((m) => ({ role: m.role, text: m.content }))
    setAiChatMsgs((messages) => [...messages, { role: 'user', content: userMessage }])
    setAiInput('')
    setAiLoading(true)
    try {
      const { data: targetBlocks } = await supabase
        .from('time_blocks')
        .select('id, start_time, end_time, label')
        .eq('user_id', userId)
        .eq('date', requestedDate)
        .order('start_time')

      const data = await callAiSuggest<{ message?: string; actions?: AiPlanAction[] }>({
        type: 'replan',
        current_time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        date: requestedDate,
        existing_blocks: (targetBlocks ?? []).map((b) => ({ id: b.id, start: b.start_time, end: b.end_time, label: b.label ?? '' })),
        user_message: userMessage,
        history,
      })
      // Sunucu hakkı bu çağrıda düştü; blokların uygulanması başarısız olsa da sayaç güncel kalsın.
      if (!isPro) void refreshFreePlans()
      const actions = validAiActions(data.actions)
      const reply = data.message ?? t.plan_ai_no_reply
      // Değişiklikler hemen yazılmaz: önce sohbette listelenir, kullanıcı onaylayınca uygulanır.
      // Eski önerilerin düğmesi kaldırılır; onların blok kimlikleri artık geçerli olmayabilir.
      setAiChatMsgs((messages) => [
        ...messages.map((m) => (m.actions ? { ...m, actions: undefined } : m)),
        actions.length === 0 ? { role: 'assistant', content: reply } : {
          role: 'assistant',
          content: `${reply}

${t.plan_ai_changes.replace('{n}', String(actions.length))}
${describeAiActions(actions, targetBlocks ?? [])}`,
          actions: [{
            label: t.plan_ai_apply, doneLabel: t.plan_ai_applied, icon: 'checkmark-done',
            onPress: () => applyAiPlan(actions, requestedDate),
          }],
        },
      ])
    } catch (error) {
      if (error instanceof AiAccessError && error.code === 'account_required') {
        // Sunucu hesap istedi (istemci aşamayı geç öğrenmiş olabilir): sheet kapanır, kapı açılır.
        setShowAiChat(false)
        setTimeout(() => requireAccount('ai'), 400)
      } else if (!isPro && error instanceof AiAccessError && error.code === 'pro_required') {
        // Ücretsiz hak bitti (başka cihazda harcanmış da olabilir). iOS iç
        // içe modal açmıyor: önce sheet kapanır, sonra paywall.
        void refreshFreePlans()
        setShowAiChat(false)
        setTimeout(() => router.push({ pathname: '/paywall', params: { source: 'free_limit' } }), 400)
      } else {
        setAiChatMsgs((messages) => [...messages, { role: 'assistant', content: aiErrorMessage(error, t.plan_ai_failed) }])
      }
    }
    finally { setAiLoading(false) }
  }

  /** Onay düğmesi: hata olursa düğme "uygulandı"ya geçmez, kullanıcı tekrar deneyebilir. */
  async function applyAiPlan(actions: AiPlanAction[], requestedDate: string) {
    if (!userId) return
    try {
      const affectedDate = await applyAiActions(userId, actions, requestedDate)
      setSelectedDate(affectedDate)
      await load(userId, affectedDate)
    } catch (error) {
      showError(t.plan_ai_apply_error, { label: t.retry, onPress: () => { void applyAiPlan(actions, requestedDate).catch(() => {}) } })
      void load(userId, requestedDate)
      throw error
    }
  }

  /**
   * Blok kutucuğu. Hata durumunda store işareti geri sarıyor; kullanıcıya da
   * söylüyoruz, yoksa dokunuş sessizce geri alınmış gibi görünüyor.
   */
  async function handleToggleBlockDone(blockId: string, done: boolean) {
    try {
      await setBlockDone(supabase, blockId, done)
      if (done) celebrate('root', 'medium')
    } catch {
      showError(t.plan_block_update_error, { label: t.retry, onPress: () => void handleToggleBlockDone(blockId, done) })
    }
  }

  const dayBlocks = useMemo(
    () =>
      timeBlocks
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [timeBlocks, selectedDate],
  )
  const programDays = useProgramDays(userId, dayBlocks)

  const isViewingToday = selectedDate === todayStr
  // Bugüne ait blok ya da görev yoksa "Günü kapat" kartı çıkmaz: verisi olmayan kullanıcıda ekran değişmez.
  const allTasks = useTaskStore((s) => s.tasks)
  const hasTodayTasks = allTasks.some((task) => task.scheduled_date === todayStr)
  const hasTodayItems = hasTodayTasks || timeBlocks.some((b) => b.date === todayStr)
  const dayTitle = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })
  // Konum sadece bugün için anlamlı; başka gün seçiliyken hesaplamaya gerek yok
  const dayPosition = useMemo(
    () => (isViewingToday ? getDayPosition(dayBlocks, now) : null),
    [isViewingToday, dayBlocks, now],
  )

  // Sabah bildirimi `?ritual=1` ile açar (notifications/setup.ts); ritüel bittiyse tekrar sorma.
  const { ritual } = useLocalSearchParams<{ ritual?: string }>()
  const ritualPending = !!dailyPlan && !dailyPlan.ritual_completed_at
  // Açınca parametre temizlenir: sekme geçmişi (fullHistory) geri dönüşte ziyaretin `ritual=1`'ini geri yükleyip sayfayı yeniden açmasın.
  useEffect(() => {
    if (ritual !== '1' || !ritualPending) return
    setShowPlanSheet(true)
    router.setParams({ ritual: undefined })
  }, [ritual, ritualPending])

  // Bugün için tek giriş "Günü planla" penceresi; ritüel bugüne özel olduğundan başka günde doğrudan AI.
  function openPlanning() {
    if (isViewingToday) setShowPlanSheet(true)
    else if (requirePlanAccess()) setShowAiChat(true)
  }

  function openAiFromPlanSheet() {
    setShowPlanSheet(false)
    // Bir Modal kapanırken diğeri açılırsa iOS ikincisini göstermiyor; kapanış animasyonunu bekle.
    setTimeout(() => { if (requirePlanAccess()) setShowAiChat(true) }, 400)
  }

  function handleJumpToNow() {
    const y = nowAnchorY.current
    if (y === null) return
    scrollRef.current?.scrollTo({ y: Math.max(0, y - spacing[5]), animated: true })
  }

  return (
    <ScreenBackground>
      <ScreenHeader
        title={t.plan_title}
        subtitle={dayTitle}
        right={
          <>
            <TouchableOpacity onPress={openPlanning} disabled={isCheckingPro} accessibilityRole="button" accessibilityLabel={t.ritual_start} style={{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: MIN_TOUCH / 2, backgroundColor: tintOf(colors, colors.domain.plan), alignItems: 'center', justifyContent: 'center', opacity: aiUnlocked || isViewingToday ? 1 : 0.55 }}>
              <Ionicons name={aiUnlocked || isViewingToday ? 'sparkles-outline' : 'lock-closed-outline'} size={18} color={colors.domain.plan} />
              {!isAnonymous && hasFreePlan && freePlansLeft !== null && (
                <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, paddingHorizontal: spacing[1], borderRadius: 9, backgroundColor: colors.domain.plan, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.onFill }}>{freePlansLeft}</Text>
                </View>
              )}
            </TouchableOpacity>
            {/* Yazılı düğme: tek başına + işareti ne eklediğini söylemiyordu. */}
            <TouchableOpacity onPress={() => setBlockSheet('new')} accessibilityRole="button" accessibilityLabel={t.plan_new_block} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1], minHeight: MIN_TOUCH, paddingHorizontal: spacing[4], borderRadius: MIN_TOUCH / 2, backgroundColor: colors.ink }}>
              <Ionicons name="add" size={20} color={colors.onInk} />
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.onInk }}>{t.add}</Text>
            </TouchableOpacity>
          </>
        }
      />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ padding: spacing[5], paddingBottom: bottomPadding }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.domain.plan} />}
        showsVerticalScrollIndicator={false}
        // İçindeki kartların açtığı pencereler (rutin, alışkanlık, hedef) React ağacında bu
        // listenin çocuğu: varsayılan değerde klavye açıkken ilk dokunuşu bu liste yutar.
        keyboardShouldPersistTaps="handled"
        // Hedef ilerlemesi gibi kartlar listenin dibinde ve sayı klavyesinde (iOS) kapatma
        // tuşu yok: liste klavyenin üstüne kayar, aşağı sürükleyince klavye iner.
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="interactive"
      >
        <WeekStrip
          days={weekDays}
          selectedDate={selectedDate}
          today={todayStr}
          hasBlocks={(date) => timeBlocks.some((b) => b.date === date)}
          onSelect={selectDay}
          onShiftWeek={(weeks) => setWeekAnchor((a) => { const d = new Date(a); d.setDate(d.getDate() + weeks * 7); return d })}
        />

        {/* Şu an: aktif blok, kalan süre ve odak eylemi tek kartta; sadece bugün */}
        {userId && (dayPosition && dayBlocks.length > 0 ? (
          <NowCard position={dayPosition} blockColors={BLOCK_COLORS} blockLabels={BLOCK_LABELS} onJumpToNow={handleJumpToNow}>
            <FocusCard userId={userId} date={selectedDate} activeBlock={dayPosition.activeBlock} />
          </NowCard>
        ) : (
          <FocusCard wrap userId={userId} date={selectedDate} activeBlock={null} />
        ))}
        {isViewingToday && userId && <NextTaskRow tasks={allTasks} style={{ marginBottom: spacing[4] }} />}
        {isViewingToday && userId && hasTodayItems && <DayCloseCard userId={userId} now={now} date={todayStr} />}
        {isViewingToday && userId && <HabitsCard userId={userId} />}

        <DayBlockList
          blocks={dayBlocks}
          events={localEventsForDate}
          busy={busy}
          isToday={isViewingToday}
          now={now}
          blockColors={BLOCK_COLORS}
          blockLabels={BLOCK_LABELS}
          programDays={programDays}
          // Silme yazılamazsa store bloğu geri koyar; satırın geri gelmesi hatayı gösterir.
          onDelete={(blockId) => { removeTimeBlock(supabase, blockId).catch(() => undefined) }}
          onEdit={(block) => setBlockSheet(block)}
          onToggleDone={handleToggleBlockDone}
          onNowAnchorLayout={(y) => {
            nowAnchorY.current = y
          }}
          header={dayPosition && dayBlocks.length > 0 ? <CapacityRow /> : undefined}
          emptyContent={
            <View style={{ alignItems: 'center', gap: spacing[2], paddingTop: spacing[2] }}>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: tintOf(colors, colors.domain.plan), alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="calendar-outline" size={26} color={colors.domain.plan} />
              </View>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center', marginBottom: spacing[2] }}>{t.plan_no_blocks}</Text>
              <Button tone="plan"
                label={isViewingToday ? t.ritual_start : aiPlanLabel}
                onPress={openPlanning}
                // Abonelik durumu okunurken kullanıcı da henüz yüklenmemiş
                // olabilir; sohbet açılsa gönderim sessizce düşerdi. Başlıktaki
                // düğme de aynı koşulda kapalı.
                disabled={isCheckingPro}
                size="sm"
                style={{ alignSelf: 'center' }}
              />
              <ConnectCalendarLink />
            </View>
          }
        />

        {/* Bu hafta: hedefler ve tekrarlayan şablonlar günün altında, her zaman görünür */}
        {userId && (
          <>
            <Text accessibilityRole="header" style={{ fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: colors.textMuted, marginTop: spacing[4], marginBottom: spacing[2] }}>{t.plan_week_section}</Text>
            <SetupEntry variant="row" />
            <GoalsCard userId={userId} />
            <WeeklyRoutines userId={userId} blockColors={BLOCK_COLORS} onChanged={() => void load(userId, selectedDate)} />
          </>
        )}
      </ScrollView>

      <BlockSheet
        target={blockSheet}
        userId={userId}
        date={selectedDate}
        blockColors={BLOCK_COLORS}
        blockLabels={BLOCK_LABELS}
        onClose={() => setBlockSheet(null)}
      />

      {userId && (
        <RitualSheet userId={userId} visible={showPlanSheet} onClose={() => setShowPlanSheet(false)}
          onAiPlan={openAiFromPlanSheet} aiLabel={aiPlanLabel} />
      )}

      {/* AI Chat modal */}
      <AiChatSheet
        visible={showAiChat}
        onClose={() => setShowAiChat(false)}
        title={freePlansLabel ? `${t.plan_ai_planning} · ${freePlansLabel}` : t.plan_ai_planning}
        accent={colors.domain.plan}
        messages={aiChatMsgs}
        loading={aiLoading}
        input={aiInput}
        onChangeInput={setAiInput}
        onSend={() => { void handleAiReplan() }}
        placeholder={t.plan_ai_placeholder}
        emptyHint={t.plan_ai_hint}
        suggestions={[t.plan_ai_suggest_1, t.plan_ai_suggest_2, t.plan_ai_suggest_3, t.plan_ai_suggest_4]}
        onSuggestionPress={(text) => { void handleAiReplan(text) }}
      />
    </ScreenBackground>
  )
}
