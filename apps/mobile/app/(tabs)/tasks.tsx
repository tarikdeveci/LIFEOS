import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Switch } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { supabase } from '@/src/lib/supabase'
import { promptPushAfterFirstAction } from '@/src/notifications/firstActionPrompt'
import { addMinutesToClock, DEFAULT_TASK_MINUTES, DEFAULT_WSJF_SCORES, fromDateString, hasCustomPriority, parseQuickTask, relativeDateLabel, shiftIsoDate, todayDate, toDateString, useTaskStore, weekStart } from '@lifeos/shared'
import { createTimeBlocks } from '@lifeos/shared/supabase'
import type { Task } from '@lifeos/shared'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { CarryPrompt } from '@/src/components/tasks/CarryPrompt'
import { BrainDumpSheet } from '@/src/components/tasks/BrainDumpSheet'
import { AiHint } from '@/src/components/ai/AiHint'
import { Button } from '@/src/components/ui/Button'
import { Input } from '@/src/components/ui/Input'
import { DateField, TimeField } from '@/src/components/ui/PickerField'
import { StatusBadge } from '@/src/components/ui/Badge'
import { TaskCheckbox } from '@/src/components/ui/TaskCheckbox'
import { StatCard } from '@/src/components/ui/StatCard'
import { BottomSheet } from '@/src/components/ui/BottomSheet'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useBottomTabPadding } from '@/src/hooks/useBottomTabPadding'
import { useProGate } from '@/src/hooks/useProGate'
import { useAiHint } from '@/src/hooks/useAiHint'
import { useTaskCompletion } from '@/src/hooks/useTaskCompletion'
import { fontSize, fontWeight, spacing, radius, hitSlopFor, tintOf } from '@/src/theme/tokens'
import { PriorityLabel } from '@/src/components/tasks/PriorityLabel'
import { ScreenHeader, HeaderIconButton } from '@/src/components/ui/ScreenHeader'
import { filterTasks, sortTasks, type TaskFilter, type TaskSort } from '@/src/lib/taskFilters'
import { showError } from '@/src/components/ui/Notice'

interface Draft {
  title: string
  scheduled_date: string
  estimated_minutes: string
  value_score: number
  urgency_score: number
  effort_score: number
  // Öncelik katlıyken skorlar varsayılan gider (#21); açıp kapatmak seçilenleri unutturmaz.
  priority_open: boolean
  // Metinde saat yoksa takvime bu saatle blok olarak eklenir (#34).
  add_to_calendar: boolean
  start_time: string
}

// Tarih ve süre boş başlar (bugün ve 30 dk yalnızca ipucu): dolu gelseydi metindeki
// "yarın 15:00 ... 45dk" her zaman bu varsayılanlara yenilirdi.
function emptyDraft(): Draft {
  return {
    title: '', scheduled_date: '',
    estimated_minutes: '', value_score: 3, urgency_score: 3, effort_score: 3,
    priority_open: false, add_to_calendar: false, start_time: '',
  }
}

export default function TasksScreen() {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const bottomPadding = useBottomTabPadding()
  const { tasks, fetchTasks, addTask, error: tasksError } = useTaskStore()
  const [userId, setUserId] = useState<string | null>(null)
  const [filter, setFilter] = useState<TaskFilter>('today')
  const [sort, setSort] = useState<TaskSort>('priority')
  const FILTER_LABEL: Record<TaskFilter, string> = {
    today: t.ux_tasks_filter_today, week: t.ux_tasks_filter_week, overdue: t.ux_tasks_filter_overdue,
    unscheduled: t.ux_tasks_filter_unscheduled, all: t.ux_tasks_filter_all,
  }
  const SORT_LABEL: Record<TaskSort, string> = {
    priority: t.ux_tasks_sort_priority, due: t.ux_tasks_sort_due, created: t.ux_tasks_sort_created,
  }
  const [showAdd, setShowAdd] = useState(false)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [adding, setAdding] = useState(false)
  // Durum bir sonraki çizimde güncellenir: hızlı ikinci dokunuş onu görmeden görevi ikinci kez ekliyordu.
  const addingRef = useRef(false)
  const [refreshing, setRefreshing] = useState(false)
  const [hideDone, setHideDone] = useState(true)
  const [showBrain, setShowBrain] = useState(false)
  // Görev başka güne eklenince Bugün boş kalır; nereye gittiği kısa süre görünür.
  const [notice, setNotice] = useState<string | null>(null)
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => setNotice(null), 3500)
    return () => clearTimeout(id)
  }, [notice])
  // İlk okuma bitmeden liste boş görünür; ipucu o arada çıkmasın.
  const [loaded, setLoaded] = useState(false)
  const { isPro, requirePro } = useProGate(userId)

  // toISOString() UTC verir: UTC+3'te gece yarısı ile 03:00 arasında bir önceki
  // günü gösteriyordu. todayDate() yerel takvim gününü döndürür.
  const todayStr = todayDate()
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US'

  // Hafta = içinde bulunulan takvim haftası, pazartesi başlangıçlı. planning.tsx
  // da haftayı pazartesiden başlatıyor; iki ekran farklı hafta gösterirse
  // "bu hafta" ifadesi anlamını kaybeder.
  const weekDays = useMemo(() => {
    const start = toDateString(weekStart(new Date()))
    return Array.from({ length: 7 }, (_, i) => shiftIsoDate(start, i))
  }, [todayStr])

  const weekRange = useMemo(() => {
    const first = weekDays[0]
    const last = weekDays[6]
    if (!first || !last) return ''
    const fmt = (d: string) => fromDateString(d).toLocaleDateString(locale, { day: 'numeric', month: 'short' })
    return `${fmt(first)} - ${fmt(last)}`
  }, [weekDays, locale])

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) { setUserId(data.user.id); void fetchTasks(supabase, data.user.id).finally(() => setLoaded(true)) }
    })
  }, [fetchTasks])

  async function handleRefresh() {
    if (!userId) return
    setRefreshing(true)
    await fetchTasks(supabase, userId)
    setRefreshing(false)
  }

  const displayed = useMemo(() => {
    let list = filterTasks(tasks, filter, todayStr, weekDays)
    if (hideDone) list = list.filter((t) => t.status !== 'done')
    return sortTasks(list, sort)
  }, [tasks, filter, hideDone, sort, todayStr, weekDays])

  // Hafta düz liste olarak okunmuyor: "salı ne kadar dolu" sorusunun cevabı gün
  // gruplarında. Boş günler atlanıyor, tamamlananlar gizliyken haftanın yarısı
  // boş başlıktan ibaret kalırdı.
  const weekSections = useMemo(() => {
    if (filter !== 'week') return []
    return weekDays
      .map((date) => ({ date, items: displayed.filter((task) => task.scheduled_date === date) }))
      .filter((section) => section.items.length > 0)
  }, [filter, weekDays, displayed])

  const dayLabel = useCallback((date: string) => {
    if (date === todayStr) return t.today
    return fromDateString(date).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'short' })
  }, [todayStr, locale, t])

  const done = tasks.filter((t) => t.scheduled_date === todayStr && t.status === 'done').length
  const open = tasks.filter((t) => t.scheduled_date === todayStr && t.status !== 'done').length
  // Bugün açık görev yokken aklındakileri tek seferde dökmek işe yarar.
  const brainHint = useAiHint('tasks', loaded && !tasksError && open === 0)

  // Kartın üstünden tamamlama. Detay ekranına girmeden bitirilemiyordu; bir
  // görevi kapatmak üç dokunuş + iki ekran geçişi demekti, kimse yapmıyordu.
  const completeTask = useTaskCompletion()
  const handleToggle = useCallback(async (task: Task) => {
    await completeTask(task)
  }, [completeTask])

  // Başlıkta "yarın" gibi tarih varsa alan da aynı günü gösterir; elle seçim önce gelir.
  const parsedDay = useMemo(() => parseQuickTask(draft.title, todayDate()).scheduled_date || todayStr, [draft.title, todayStr])

  const quickPreview = useMemo(() => {
    if (!draft.title.trim()) return null
    const p = parseQuickTask(draft.title, todayDate())
    const parts = [
      p.scheduled_date && `${relativeDateLabel(p.scheduled_date, lang)}${p.start_time ? ` ${p.start_time}` : ''}`,
      p.due_date && `${t.qtask_due_short}: ${relativeDateLabel(p.due_date, lang)}`,
      p.estimated_minutes && `${p.estimated_minutes} ${t.misc_min_short}`,
      ...p.tags.map((tag) => `#${tag}`),
    ].filter(Boolean)
    return parts.length > 0 ? parts.join(' · ') : null
  }, [draft.title, t.qtask_due_short])

  // Görev her zaman bir güne düşer (boşsa bugün); metinde saat varsa blok zaten açılır, anahtar gereksiz.
  const showCalendarToggle = useMemo(() => !parseQuickTask(draft.title, todayDate()).start_time, [draft.title])

  async function handleAdd() {
    if (!userId || !draft.title.trim() || addingRef.current) return
    addingRef.current = true
    setAdding(true)
    try {
      // Türkçe doğal dil: "yarın 15:00 rapor 30dk"; elle doldurulan alanlar önce gelir.
      const parsed = parseQuickTask(draft.title, todayDate())
      const day = draft.scheduled_date.trim() || parsed.scheduled_date || todayDate()
      const minutes = parseInt(draft.estimated_minutes) || parsed.estimated_minutes || DEFAULT_TASK_MINUTES
      const scores = draft.priority_open
        ? { value_score: draft.value_score, urgency_score: draft.urgency_score, effort_score: draft.effort_score }
        : { value_score: DEFAULT_WSJF_SCORES.value_score, urgency_score: DEFAULT_WSJF_SCORES.urgency_score, effort_score: DEFAULT_WSJF_SCORES.effort_score }
      const startTime = parsed.start_time ?? (draft.add_to_calendar && draft.start_time ? draft.start_time : null)
      const task = await addTask(supabase, userId, {
        title: parsed.title,
        scheduled_date: day || undefined,
        ...(parsed.due_date ? { due_date: parsed.due_date } : {}),
        ...(parsed.tags.length > 0 ? { tags: parsed.tags } : {}),
        estimated_minutes: minutes,
        value_score: scores.value_score,
        urgency_score: scores.urgency_score,
        effort_score: parsed.effort_score ?? scores.effort_score,
        status: 'planned',
      })
      if (startTime && day) {
        await createTimeBlocks(supabase, userId, [{
          date: day, start_time: startTime, end_time: addMinutesToClock(startTime, minutes),
          block_type: 'task', label: task.title, task_id: task.id,
        }])
      }
      setDraft(emptyDraft())
      setShowAdd(false)
      setNotice(
        day === todayStr ? t.task_added_today
          : day === shiftIsoDate(todayStr, 1) ? t.task_added_tomorrow
            : t.task_added_date.replace('{d}', fromDateString(day).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long' })),
      )
      void promptPushAfterFirstAction()
    } catch {
      showError(t.task_add_error, { label: t.retry, onPress: () => void handleAdd() })
    } finally {
      addingRef.current = false
      setAdding(false)
    }
  }

  return (
    <ScreenBackground>
      <View style={{ flex: 1 }}>
        <ScreenHeader
          title={t.tasks_title}
          right={
            <>
              <HeaderIconButton icon="bulb-outline" label={t.brain_button} onPress={() => setShowBrain(true)} color={colors.accent} />
              <TouchableOpacity
                onPress={() => setShowAdd(true)}
                accessibilityRole="button"
                accessibilityLabel={t.tasks_new}
                style={{ height: 40, paddingHorizontal: spacing[4], borderRadius: 20, backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}
                hitSlop={hitSlopFor(40)}
              >
                <Ionicons name="add" size={20} color={colors.onInk} />
                <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.onInk }}>{t.tasks_new}</Text>
              </TouchableOpacity>
            </>
          }
        >
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing[2], paddingRight: spacing[5] }}
              style={{ marginHorizontal: -spacing[5], paddingHorizontal: spacing[5], marginBottom: spacing[3] }}
            >
              {(['today', 'week', 'overdue', 'unscheduled', 'all'] as TaskFilter[]).map((f) => {
                const isSel = filter === f
                const label = FILTER_LABEL[f]
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setFilter(f)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSel }}
                    hitSlop={hitSlopFor(32)}
                    style={{
                      height: 32,
                      paddingHorizontal: spacing[3],
                      borderRadius: radius.full,
                      backgroundColor: isSel ? tintOf(colors, colors.accent) : colors.glassInner,
                      borderWidth: 1,
                      borderColor: isSel ? tintOf(colors, colors.accent) : colors.border,
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: isSel ? colors.accent : colors.textPrimary }}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                )
              })}
            </ScrollView>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[2] }}>
              <TouchableOpacity
                onPress={() => setHideDone((v) => !v)}
                accessibilityRole="button"
                accessibilityState={{ selected: hideDone }}
                hitSlop={hitSlopFor(28)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: hideDone ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: hideDone ? tintOf(colors, colors.accent) : colors.border }}
              >
                <Ionicons name={hideDone ? 'eye-off-outline' : 'eye-outline'} size={13} color={hideDone ? colors.accent : colors.textMuted} />
                <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.medium, color: hideDone ? colors.accent : colors.textMuted }}>
                  {hideDone ? t.tasks_done_hidden : t.tasks_done_visible}
                </Text>
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                {filter === 'week' && (
                  <Text style={{ fontSize: fontSize.xs, color: colors.textMuted }}>{weekRange}</Text>
                )}
                <TouchableOpacity
                  hitSlop={hitSlopFor(28)}
                  accessibilityRole="button"
                  onPress={() => {
                    if (sort === 'priority') setSort('due')
                    else if (sort === 'due') setSort('created')
                    else setSort('priority')
                  }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1], paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: colors.glassInner, borderWidth: 1, borderColor: colors.border }}
                >
                  <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.medium, color: colors.textSecondary }}>
                    {t.ux_tasks_sort_label.replace('{sort}', SORT_LABEL[sort])}
                  </Text>
                  <Ionicons name="swap-vertical" size={12} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScreenHeader>

        {notice && (
          <Text accessibilityLiveRegion="polite" style={{ marginHorizontal: spacing[5], marginTop: spacing[2], paddingVertical: spacing[2], paddingHorizontal: spacing[3], borderRadius: radius.sm, backgroundColor: colors.glassInner, fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textPrimary }}>{notice}</Text>
        )}

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: spacing[5], paddingBottom: bottomPadding, gap: spacing[3] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', gap: spacing[3], marginTop: spacing[1] }}>
            <StatCard label={t.tasks_open} value={open} />
            <StatCard label={t.tasks_completed} value={done} />
            <StatCard label={t.tasks_total} value={tasks.length} />
          </View>

          {brainHint.visible && (
            <AiHint text={t.ai_hint_tasks} onClose={brainHint.close} onPress={() => { brainHint.use(); setShowBrain(true) }} />
          )}

          {filter === 'today' && <CarryPrompt tasks={tasks} />}
          {displayed.length === 0 ? (
            <View style={{ paddingTop: spacing[10], alignItems: 'center', gap: spacing[3] }}>
              <Ionicons name="checkmark-done-circle-outline" size={48} color={colors.textSubtle} accessible={false} importantForAccessibility="no" />
              <Text style={{ fontSize: fontSize.base, color: colors.textMuted, textAlign: 'center' }}>
                {filter === 'week' ? t.tasks_week_empty :
                 filter === 'overdue' ? t.ux_tasks_empty_overdue :
                 filter === 'unscheduled' ? t.ux_tasks_empty_unscheduled :
                 t.tasks_empty}
              </Text>
            </View>
          ) : filter === 'week' ? (
            weekSections.map((section) => (
              <View key={section.date} style={{ gap: spacing[3] }}>
                <DayHeader
                  label={dayLabel(section.date)}
                  count={section.items.length}
                  minutes={section.items.reduce((sum, task) => sum + (task.estimated_minutes ?? 0), 0)}
                  isToday={section.date === todayStr}
                />
                {section.items.map((task) => (
                  <TaskRow key={task.id} task={task} onPress={() => router.push(`/task/${task.id}` as never)} onToggle={() => void handleToggle(task)} />
                ))}
              </View>
            ))
          ) : displayed.map((task) => (
            <TaskRow key={task.id} task={task} onPress={() => router.push(`/task/${task.id}` as never)} onToggle={() => void handleToggle(task)} />
          ))}
        </ScrollView>
      </View>

      <BrainDumpSheet visible={showBrain} onClose={() => setShowBrain(false)} userId={userId} isPro={isPro} requirePro={requirePro} />

      <BottomSheet visible={showAdd} onClose={() => { setShowAdd(false); setDraft(emptyDraft()) }} title={t.tasks_new} scrollable>
        <View style={{ gap: spacing[3] }}>
          <Input label={t.task_field_title} value={draft.title} onChangeText={(v) => setDraft((d) => ({ ...d, title: v }))} placeholder={t.qtask_nl_placeholder} autoFocus returnKeyType="next" />
          {quickPreview && <Text style={{ fontSize: fontSize.xs, color: colors.accent, fontWeight: fontWeight.medium, marginTop: -spacing[2] }}>{quickPreview}</Text>}
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            <DateField label={t.task_field_date} value={draft.scheduled_date} onChange={(v) => setDraft((d) => ({ ...d, scheduled_date: v }))} placeholder={relativeDateLabel(parsedDay, lang)} onClear={() => setDraft((d) => ({ ...d, scheduled_date: '' }))} containerStyle={{ flex: 1 }} />
            <Input label={t.task_field_minutes} value={draft.estimated_minutes} onChangeText={(v) => setDraft((d) => ({ ...d, estimated_minutes: v }))} keyboardType="number-pad" placeholder={String(DEFAULT_TASK_MINUTES)} containerStyle={{ flex: 1 }} returnKeyType="done" />
          </View>

          {showCalendarToggle && (
            <View style={{ gap: spacing[2] }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
                <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary, fontWeight: fontWeight.medium }}>{t.task_add_to_calendar}</Text>
                <Switch
                  value={draft.add_to_calendar}
                  onValueChange={(next) => setDraft((d) => ({ ...d, add_to_calendar: next, start_time: next && !d.start_time ? '09:00' : d.start_time }))}
                  accessibilityLabel={t.task_add_to_calendar}
                  trackColor={{ false: colors.glassBorder, true: colors.accent }}
                  thumbColor={draft.add_to_calendar ? colors.accent : colors.textSubtle}
                />
              </View>
              {draft.add_to_calendar && (
                <TimeField label={t.field_start} value={draft.start_time} onChange={(v) => setDraft((d) => ({ ...d, start_time: v }))} defaultTime="09:00" />
              )}
            </View>
          )}

          {/* Birincil eylem öncelikten önce: klavye açıkken de görünür kalır. */}
          <Button label={adding ? t.adding : t.add} onPress={handleAdd} loading={adding} fullWidth />

          <TouchableOpacity
            onPress={() => setDraft((d) => ({ ...d, priority_open: !d.priority_open }))}
            accessibilityRole="button"
            accessibilityLabel={t.task_priority_set}
            accessibilityState={{ expanded: draft.priority_open }}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], minHeight: 44 }}
          >
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.accent }}>{t.task_priority_set}</Text>
            <Ionicons name={draft.priority_open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.accent} />
          </TouchableOpacity>
          {draft.priority_open && (
            <>
              <Text style={{ fontSize: fontSize.xs, color: colors.textMuted, textAlign: 'center' }}>{t.task_priority_explain}</Text>
              <ScoreRow label={t.task_score_value} value={draft.value_score} onChange={(v) => setDraft((d) => ({ ...d, value_score: v }))} />
              <ScoreRow label={t.task_score_urgency} value={draft.urgency_score} onChange={(v) => setDraft((d) => ({ ...d, urgency_score: v }))} />
              <ScoreRow label={t.task_score_effort} value={draft.effort_score} onChange={(v) => setDraft((d) => ({ ...d, effort_score: v }))} />
            </>
          )}
        </View>
      </BottomSheet>
    </ScreenBackground>
  )
}

function DayHeader({ label, count, minutes, isToday }: { label: string; count: number; minutes: number; isToday: boolean }) {
  const { colors } = useTheme()
  const { t } = useLang()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing[2] }}>
      <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: isToday ? colors.accent : colors.textSecondary }}>
        {label}
      </Text>
      <Text style={{ fontSize: fontSize.xs, color: colors.textMuted }}>
        {count}{minutes > 0 ? ` · ${minutes} ${t.misc_min_short}` : ''}
      </Text>
    </View>
  )
}

function TaskRow({ task, onPress, onToggle }: { task: Task; onPress: () => void; onToggle: () => void }) {
  const { colors } = useTheme()
  const { t } = useLang()
  const isDone = task.status === 'done'
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} accessibilityRole="button">
      <GlassCard padding={spacing[4]} noShadow style={isDone ? { opacity: 0.6 } : undefined}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing[3] }}>
          <View style={{ paddingTop: spacing[1] }}>
            <TaskCheckbox done={isDone} onToggle={onToggle} />
          </View>
          <View style={{ flex: 1, gap: spacing[2] }}>
            <Text
              style={{
                fontSize: fontSize.base,
                fontWeight: fontWeight.medium,
                color: isDone ? colors.textSubtle : colors.textPrimary,
                textDecorationLine: isDone ? 'line-through' : 'none',
              }}
              numberOfLines={2}
            >
              {task.title}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], flexWrap: 'wrap' }}>
              <StatusBadge status={task.status as never} />
              {task.estimated_minutes && <Text style={{ fontSize: fontSize.xs, color: colors.textMuted }}>{task.estimated_minutes} {t.misc_min_short}</Text>}
              {task.priority_score != null && hasCustomPriority(task) && <PriorityLabel score={task.priority_score} />}
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textSubtle} style={{ marginTop: spacing[1] }} />
        </View>
      </GlassCard>
    </TouchableOpacity>
  )
}

function ScoreRow({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary, fontWeight: fontWeight.medium }}>{label}</Text>
      <View style={{ flexDirection: 'row', gap: spacing[2] }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableOpacity key={n} onPress={() => onChange(n)} hitSlop={hitSlopFor(32)} accessibilityRole="button" accessibilityLabel={`${label} ${n}`} accessibilityState={{ selected: value === n }} style={{ width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: value === n ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: value === n ? tintOf(colors, colors.accent) : colors.border }}>
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: value === n ? colors.accent : colors.textMuted }}>{n}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}
