'use client'

import type { WeeklyDayStat } from '@lifeos/shared'
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts'
import { useLang } from '@/lib/contexts/LangContext'

interface WeeklyStatsChartProps {
  data: WeeklyDayStat[]
  calorieTarget: number
}

interface TooltipPayloadItem {
  name: string
  value: number
  color: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayloadItem[]
  label?: string
}

function getCalorieDotColor(calories: number, target: number): string {
  if (target === 0 || calories === 0) return 'rgb(var(--color-border))'
  const ratio = calories / target
  // Kirmizi yalniz hata icin (DESIGN 1): hedef asimi uyari rengi.
  if (ratio > 1.0) return 'rgb(var(--color-warning))'  // >100%: uyari
  if (ratio > 0.8) return 'rgb(var(--color-success))'  // 80-100%: hedefte
  return 'rgb(var(--color-plan))'                      // <80%: kalori acigi
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 shadow-soft text-xs">
      <p className="mb-1 font-semibold text-primary">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <span className="font-medium">{p.value}</span>
        </p>
      ))}
    </div>
  )
}

export function WeeklyStatsChart({ data, calorieTarget }: WeeklyStatsChartProps) {
  const { t } = useLang()
  if (data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center">
        <p className="text-xs text-muted">{t.chart_no_data}</p>
      </div>
    )
  }

  const chartData = data.map((d) => ({
    day: d.dayLabel,
    taskPercent: d.taskPercent,
    calories: d.calories,
    workoutStatus: d.workoutStatus,
    caloriesBurned: d.caloriesBurned,
    _full: d,
  }))

  const kcalDomainMax = Math.max(calorieTarget * 1.3, 100)

  return (
    <div className="space-y-1">
      <ResponsiveContainer width="100%" height={180}>
        <ComposedChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-tint-neutral))" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="percent"
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${v}%`}
          />
          <YAxis
            yAxisId="kcal"
            orientation="right"
            domain={[0, kcalDomainMax]}
            tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${v}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            iconType="circle"
            iconSize={7}
          />

          {/* Kalori hedef referans çizgisi */}
          {calorieTarget > 0 && (
            <ReferenceLine
              yAxisId="kcal"
              y={calorieTarget}
              stroke="rgb(var(--color-muted))"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
          )}

          {/* Görev tamamlama % */}
          <Bar yAxisId="percent" dataKey="taskPercent" name={t.dash_task_percent} fill="rgb(var(--color-accent))" radius={[4, 4, 0, 0]} maxBarSize={28}>
            {chartData.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.taskPercent >= 80 ? 'rgb(var(--color-accent))' : entry.taskPercent >= 40 ? 'rgb(var(--color-muted))' : 'rgb(var(--color-border))'}
              />
            ))}
          </Bar>

          {/* Kalori tüketim çizgisi — nokta rengi kalori/hedef oranını gösterir */}
          <Line
            yAxisId="kcal"
            type="monotone"
            dataKey="calories"
            name={t.dash_calories}
            stroke="rgb(var(--color-plan))"
            strokeWidth={2}
            dot={(props) => {
              const { cx = 0, cy = 0, index = 0 } = props as { cx?: number; cy?: number; index?: number }
              const d = chartData[index]
              const color = d ? getCalorieDotColor(d.calories, calorieTarget) : 'rgb(var(--color-muted))'
              return (
                <circle
                  key={index}
                  cx={cx}
                  cy={cy}
                  r={5}
                  fill={color}
                  stroke="rgb(var(--color-surface))"
                  strokeWidth={1.5}
                />
              )
            }}
            activeDot={{ r: 6 }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Kalori durum renk açıklaması */}
      <div className="flex flex-wrap gap-3 px-1 text-xs text-muted">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-warning" />
          {t.chart_over}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-success" />
          {t.chart_on_target}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: 'rgb(var(--color-plan))' }} />
          {t.chart_under}
        </span>
        <span className="ml-auto opacity-60">--- {t.chart_target}</span>
      </div>
    </div>
  )
}
