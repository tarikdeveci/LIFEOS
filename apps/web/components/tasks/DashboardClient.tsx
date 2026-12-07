'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { Task, TaskStatus, CreateTaskInput, WeeklyDayStat } from '@lifeos/shared'
import {
  todayDate,
  relativeDateLabel,
  toDateString,
  weekStart,
  shiftIsoDate,
  useTaskStore,
  usePlanningStore,
  useNutritionStore,
  useWorkoutStore,
  WORKOUT_STATUS_LABELS,
  APP_DEFAULTS,
} from '@lifeos/shared'
import {
  updateTaskDetails,
  getWeeklyTaskStats,
  getWeeklyNutritionSummary,
  getWeeklyWorkoutStats,
} from '@lifeos/shared/supabase'
import { supabase } from '@/lib/supabase/client'
import { TaskCard } from '@/components/tasks/TaskCard'
import { NextTaskRow } from '@/components/tasks/NextTaskRow'
import { TaskDetailDrawer } from '@/components/tasks/TaskDetailDrawer'
import { QuickTaskInput } from '@/components/tasks/QuickTaskInput'
import { BrainDumpModal } from '@/components/tasks/BrainDumpModal'
import { Button } from '@/components/ui/Button'
import { WeeklyStatsChart } from '@/components/WeeklyStatsChart'
import { TodayPlanCard } from '@/components/planning/TodayPlanCard'
import { useMinimumDay } from '@/lib/hooks/useMinimumDay'
import { CheckSquare, BarChart2, Dumbbell, Salad, TrendingUp } from 'lucide-react'
import { useLang } from '@/lib/contexts/LangContext'

interface DashboardClientProps {
  userId: string
  displayName: string | null
}

const WEEKDAY_LABELS = {
  tr: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
} as const

export default function DashboardClient({ userId, displayName }: DashboardClientProps) {
  const { t, lang } = useLang()
  const ENERGY_LABELS = ['', t.dash_energy_low, t.dash_energy_tired, t.dash_energy_ok, t.dash_energy_good, t.dash_energy_great]
  const days = WEEKDAY_LABELS[lang]

  const today = todayDate()
  const todayLabel = relativeDateLabel(today, lang)

  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [weekStats, setWeekStats] = useState<WeeklyDayStat[]>([])
  const [brainOpen, setBrainOpen] = useState(false)

  const { tasks, loading, fetchTasks, addTask, updateTask, deleteTask, setStatus } = useTaskStore()
  const { timeBlocks, dailyPlan, fetchDayData } = usePlanningStore()
  const { dailySummary, target: nutritionTarget, fetchDayNutrition } = useNutritionStore()
  const { todayWorkout, fetchTodayWorkout } = useWorkoutStore()

  const weekStartDate = toDateString(weekStart(new Date()))
  const calorieTarget = nutritionTarget?.calories ?? APP_DEFAULTS.DEFAULT_CALORIES

  const fetchWeeklyStats = useCallback(async () => {
    try {
      const [tasksByDay, nutritionByDay, workoutsByDay] = await Promise.all([
        getWeeklyTaskStats(supabase, userId, weekStartDate),
        getWeeklyNutritionSummary(supabase, userId, weekStartDate),
        getWeeklyWorkoutStats(supabase, userId, weekStartDate),
      ])

      const stats: WeeklyDayStat[] = Array.from({ length: 7 }, (_, i) => {
        const date = shiftIsoDate(weekStartDate, i)
        const taskStat = tasksByDay.find((t) => t.date === date)
        const nutritionStat = nutritionByDay.find((n) => n.date === date)
        const workoutStat = workoutsByDay.find((w) => w.date === date)

        const tasksTotal = taskStat?.total ?? 0
        const tasksCompleted = taskStat?.completed ?? 0
        const calories = nutritionStat?.calories ?? 0

        return {
          date,
          dayLabel: days[i] ?? date,
          tasksTotal,
          tasksCompleted,
          taskPercent: tasksTotal > 0 ? Math.round((tasksCompleted / tasksTotal) * 100) : 0,
          calories: Math.round(calories),
          caloriePercent: calorieTarget > 0 ? Math.round((calories / calorieTarget) * 100) : 0,
          workoutStatus: (workoutStat?.status ?? 'none') as WeeklyDayStat['workoutStatus'],
          caloriesBurned: workoutStat?.caloriesBurned ?? 0,
        }
      })
      setWeekStats(stats)
    } catch {
      // sessiz hata — haftalık chart eksik gösterilir
    }
  }, [userId, weekStartDate, calorieTarget, days])

  useEffect(() => {
    void fetchTasks(supabase, userId, { scheduled_date: today })
    void fetchDayData(supabase, userId, today)
    void fetchDayNutrition(supabase, userId, today)
    void fetchTodayWorkout(supabase, userId, today)
    void fetchWeeklyStats()
  }, [fetchTasks, fetchDayData, fetchDayNutrition, fetchTodayWorkout, fetchWeeklyStats, userId, today])

  const openTasks = tasks.filter((t) => t.status !== 'done' && t.status !== 'deferred')
  // Asgari günde korunmayan rutinlerin görevleri listeden çekilir (081).
  const minDay = useMinimumDay(userId, openTasks, timeBlocks)
  const todayTasks = minDay.active.tasks
  const completedTasks = tasks.filter((t) => t.status === 'done')
  const totalEffort = todayTasks.reduce((s, t) => s + t.effort_score, 0)

  const calorieConsumed = dailySummary?.calories ?? 0
  const calorieBurned = todayWorkout?.total_calories_burned ?? 0
  const calorieNet = calorieConsumed - calorieBurned
  const caloriePercent = Math.round((calorieNet / calorieTarget) * 100)
  const calorieBarWidth = `${Math.min(100, Math.max(0, caloriePercent))}%`
  const calorieBarColor =
    caloriePercent > 120 ? 'rgb(var(--color-warning))' :
    caloriePercent > 100 ? 'rgb(var(--color-warning))' :
    caloriePercent > 80  ? 'rgb(var(--color-success))' : 'rgb(var(--color-plan))'

  const handleCreate = useCallback(
    async (input: CreateTaskInput) =>
      // Metinde gün verilmediyse panodan eklenen görev bugüne düşer.
      await addTask(supabase, userId, { ...input, scheduled_date: input.scheduled_date ?? today }),
    [addTask, today, userId],
  )

  const handleStatusChange = useCallback(
    async (taskId: string, status: TaskStatus) => {
      await setStatus(supabase, taskId, status)
    },
    [setStatus],
  )


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">{todayLabel}</h1>
          <p className="text-sm text-muted">
            {t.dash_welcome}{displayName ? `, ${displayName}` : ''}
            {dailyPlan?.energy_level ? ` · ${ENERGY_LABELS[dailyPlan.energy_level]}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setBrainOpen(true)} title={t.brain_title}>🧠 {t.brain_button}</Button>
          <QuickTaskInput onCreateTask={handleCreate} />
        </div>
      </div>
      <BrainDumpModal open={brainOpen} onClose={() => setBrainOpen(false)} onCreateTask={handleCreate} userId={userId} />

      {/* Dashboard grid */}
      <div className="grid grid-cols-12 gap-6">
        <TodayPlanCard userId={userId} day={minDay} />

        {/* Bugünün görevleri — Orta */}
        <div className="col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-primary">
              <CheckSquare size={15} className="text-accent" /> {t.dash_todays_tasks}
              <span className="rounded-full bg-tint-tasks px-2 py-0.5 text-xs font-medium text-accent">
                {todayTasks.length}
              </span>
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            </div>
          ) : todayTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-12 text-center">
              <p className="text-muted">{t.dash_no_tasks_today}</p>
              <p className="mt-1 text-xs text-muted/60">
                {t.dash_no_tasks_hint}
              </p>
              <div className="px-4 text-left">
                <NextTaskRow userId={userId} onOpen={(task) => { setSelectedTask(task); setDrawerOpen(true) }} />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onClick={(t) => {
                    setSelectedTask(t)
                    setDrawerOpen(true)
                  }}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}

          {/* Tamamlananlar */}
          {completedTasks.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-muted">
                {t.dash_completed} ({completedTasks.length})
              </p>
              <div className="space-y-1">
                {completedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={(t) => {
                      setSelectedTask(t)
                      setDrawerOpen(true)
                    }}
                    onStatusChange={handleStatusChange}
                    compact
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* İstatistikler — Sağ */}
        <div className="col-span-3 space-y-4">
          {/* Progress */}
          <div className="glass rounded-2xl p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><BarChart2 size={14} /> {t.dash_summary}</h3>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">{t.dash_task_progress}</span>
                  <span className="font-medium text-primary">
                    {completedTasks.length}/{tasks.length}
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-border/40">
                  <div
                    className="h-2 rounded-full bg-success transition-all"
                    style={{
                      width: tasks.length > 0 ? `${(completedTasks.length / tasks.length) * 100}%` : '0%',
                    }}
                  />
                </div>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{t.dash_effort_total}</span>
                <span className="font-medium text-primary">{t.dash_points.replace('{n}', String(totalEffort))}</span>
              </div>
              {dailyPlan?.energy_level && (
                <div className="flex justify-between text-xs">
                  <span className="text-muted">{t.dash_energy}</span>
                  <span className="font-medium text-primary">
                    {ENERGY_LABELS[dailyPlan.energy_level]} ({dailyPlan.energy_level}/5)
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Antrenman özeti */}
          <div className="glass rounded-2xl p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><Dumbbell size={14} /> {t.dash_workout}</h3>
            {todayWorkout ? (
              <div className="space-y-2">
                <p className="truncate text-sm font-medium text-primary">
                  {todayWorkout.name ?? 'Antrenman'}
                </p>
                <span
                  className="inline-block rounded-full px-2 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor:
                      todayWorkout.status === 'completed' ? 'color-mix(in srgb, rgb(var(--color-success)) 13%, transparent)' :
                      todayWorkout.status === 'in_progress' ? 'color-mix(in srgb, rgb(var(--color-workout)) 13%, transparent)' : 'color-mix(in srgb, rgb(var(--color-muted)) 13%, transparent)',
                    color:
                      todayWorkout.status === 'completed' ? 'rgb(var(--color-success))' :
                      todayWorkout.status === 'in_progress' ? 'rgb(var(--color-workout))' : 'rgb(var(--color-muted))',
                  }}
                >
                  {WORKOUT_STATUS_LABELS[todayWorkout.status]}
                </span>
                {todayWorkout.workout_sets && (
                  <p className="text-xs text-muted">
                    {t.dash_sets_done.replace('{n}', String(todayWorkout.workout_sets.length))}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted">{t.dash_no_workout}</p>
            )}
            <Link
              href="/workout"
              className="mt-3 block text-center text-xs text-accent hover:underline"
            >
              {t.dash_go_workout}
            </Link>
          </div>

          {/* Beslenme özeti */}
          <div className="glass rounded-2xl p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><Salad size={14} /> {t.dash_nutrition}</h3>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">{t.dash_calories}</span>
                  <span className="font-medium text-primary">
                    {Math.round(calorieNet)} / {calorieTarget} kcal
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-border/40">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{ width: calorieBarWidth, backgroundColor: calorieBarColor }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between">
                  {calorieBurned > 0 && (
                    <p className="text-xs text-success">
                      {t.dash_kcal_workout.replace('{n}', String(Math.round(calorieBurned)))}
                    </p>
                  )}
                  {caloriePercent > 120 && (
                    <p className="ml-auto text-xs" style={{ color: 'rgb(var(--color-warning))' }}>
                      {t.dash_cal_over.replace('{n}', String(caloriePercent - 100))}
                    </p>
                  )}
                  {caloriePercent > 100 && caloriePercent <= 120 && (
                    <p className="ml-auto text-xs" style={{ color: 'rgb(var(--color-warning))' }}>
                      {t.dash_cal_slightly_over}
                    </p>
                  )}
                  {caloriePercent > 0 && caloriePercent < 80 && (
                    <p className="ml-auto text-xs" style={{ color: 'rgb(var(--color-plan))' }}>
                      {t.dash_cal_left.replace('{n}', String(100 - caloriePercent))}
                    </p>
                  )}
                </div>
              </div>
              {dailySummary && (
                <div className="grid grid-cols-3 gap-1 text-center">
                  {[
                    { label: t.dash_macro_p, value: dailySummary.protein, color: 'rgb(var(--color-plan))' },
                    { label: t.dash_macro_c, value: dailySummary.carbs, color: 'rgb(var(--color-success))' },
                    { label: t.dash_macro_f, value: dailySummary.fat, color: 'rgb(var(--color-success))' },
                  ].map((m) => (
                    <div key={m.label}>
                      <p
                        className="text-sm font-semibold"
                        style={{ color: m.color }}
                      >
                        {Math.round(m.value)}g
                      </p>
                      <p className="text-xs text-muted">{m.label}</p>
                    </div>
                  ))}
                </div>
              )}
              <Link
                href="/nutrition"
                className="block text-center text-xs text-accent hover:underline"
              >
                {t.dash_go_nutrition}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bu Hafta İstatistikleri */}
      <div className="glass rounded-2xl p-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-semibold text-primary"><TrendingUp size={15} /> {t.dash_this_week}</h3>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-sm bg-success" />
              {t.dash_task_percent}
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-0.5 w-4 bg-accent" />
              {t.dash_calories}
            </span>
          </div>
        </div>
        <WeeklyStatsChart data={weekStats} calorieTarget={calorieTarget} />
      </div>

      {/* Task Detail Drawer */}
      <TaskDetailDrawer
        task={selectedTask}
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false)
          setSelectedTask(null)
        }}
        onUpdate={async (taskId, updates) => {
          await updateTask(supabase, taskId, updates)
        }}
        onDelete={async (taskId) => {
          await deleteTask(supabase, taskId)
        }}
        onStatusChange={handleStatusChange}
        onUpdateChecklist={async (taskId, checklist) => {
          await updateTaskDetails(supabase, taskId, { checklist })
          // Refresh task to get updated details
          if (selectedTask?.id === taskId) {
            setSelectedTask({
              ...selectedTask,
              task_details: selectedTask.task_details
                ? { ...selectedTask.task_details, checklist }
                : undefined,
            })
          }
        }}
      />
    </div>
  )
}

