'use client'

import type { Task, TaskStatus } from '@lifeos/shared'
import { TASK_STATUS_COLORS, todayDate, hasCustomPriority, wsjfToPriorityLabel } from '@lifeos/shared'
import { useLang } from '@/lib/contexts/LangContext'
import { Badge } from '@/components/ui/Badge'

interface TaskCardProps {
  task: Task
  onClick?: (task: Task) => void
  onStatusChange?: (taskId: string, status: TaskStatus) => void
  compact?: boolean
  /** Rutin kartının arkasına katlanan sonraki örnek sayısı. */
  repeatMore?: number
}

function PriorityIndicator({ score }: { score: number }) {
  const { t } = useLang()
  const label = wsjfToPriorityLabel(score)
  const config = {
    critical: { color: 'bg-tint-tasks text-accent', label: t.tcard_priority_critical },
    high: { color: 'bg-tint-tasks text-accent', label: t.tcard_priority_high },
    medium: { color: 'bg-tint-tasks text-accent', label: t.tcard_priority_medium },
    low: { color: 'bg-tint-neutral text-muted', label: t.tcard_priority_low },
  }[label]

  return (
    <span title={t.tcard_priority.replace('{score}', score.toFixed(2))} className={`rounded-full px-2 py-0.5 text-xs font-semibold ${config.color}`}>
      {config.label}
    </span>
  )
}

function EffortBar({ effort }: { effort: number }) {
  const { t } = useLang()
  return (
    <div className="flex gap-0.5" title={t.tcard_effort.replace('{n}', String(effort))}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={`h-1.5 w-2 rounded-full ${i <= effort ? 'bg-accent' : 'bg-border'}`}
        />
      ))}
    </div>
  )
}

export function TaskCard({ task, onClick, onStatusChange, compact = false, repeatMore }: TaskCardProps) {
  const { t } = useLang()
  const statusColors = TASK_STATUS_COLORS[task.status]
  // todayDate() yerel takvim günü. toISOString() UTC verdiği için UTC+3'te gece
  // 00:00–03:00 arasında dünü döndürüyordu: dün vadesi dolan görev o saatlerde
  // "gecikmiş" işaretlenmiyordu.
  const isPastDue = task.due_date && task.due_date < todayDate()
  const isDone = task.status === 'done'

  function handleCheckbox(e: React.MouseEvent) {
    e.stopPropagation()
    if (onStatusChange) {
      onStatusChange(task.id, isDone ? 'planned' : 'done')
    }
  }

  return (
    <div
      onClick={() => onClick?.(task)}
      className={`group rounded-xl border border-border bg-surface p-3 transition-all duration-150 ${
        onClick ? 'cursor-pointer hover:border-accent/30 hover:shadow-md' : ''
      } ${isDone ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={handleCheckbox}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
            isDone
              ? 'border-success bg-success text-on-fill'
              : 'border-border hover:border-accent'
          }`}
        >
          {isDone && (
            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {/* Varsayılan görev 1.5 ile "Yüksek" görünmesin: etiket yalnız öncelik ayarlanınca (mobildeki gibi). */}
            {hasCustomPriority(task) && <PriorityIndicator score={task.priority_score} />}
            <h3 className={`text-sm font-medium ${isDone ? 'line-through text-muted' : 'text-primary'}`}>
              {task.title}
            </h3>
          </div>

          {!compact && task.description && (
            <p className="mt-1 line-clamp-1 text-xs text-muted">{task.description}</p>
          )}

          {/* Meta row */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge color={statusColors}>{t[`tasks_status_${task.status}`]}</Badge>

            {repeatMore != null && (
              <span title={t.tcard_repeat_more.replace('{n}', String(repeatMore))} className="text-xs text-muted">↻ +{repeatMore}</span>
            )}

            <EffortBar effort={task.effort_score} />

            {task.estimated_minutes && (
              <span className="text-xs text-muted">{t.tcard_duration.replace('{n}', String(task.estimated_minutes))}</span>
            )}

            {task.due_date && (
              <span className={`text-xs ${isPastDue ? 'font-medium text-warning' : 'text-muted'}`}>
                {t.tcard_due.replace('{date}', task.due_date)}
              </span>
            )}

            {/* Tags */}
            {task.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline">#{tag}</Badge>
            ))}
            {task.tags.length > 3 && (
              <span className="text-xs text-muted">+{task.tags.length - 3}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
