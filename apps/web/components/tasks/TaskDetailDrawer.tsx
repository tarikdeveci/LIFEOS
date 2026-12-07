'use client'

import { useState, useCallback, useEffect } from 'react'
import type { Task, TaskStatus, WsjfScores, UpdateTaskInput, ChecklistItem } from '@lifeos/shared'
import { describeAiError, valueScoreForGoal } from '@lifeos/shared'
import { Sheet } from '@/components/ui/Sheet'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { TaskStatusSelect } from './TaskStatusSelect'
import { WsjfSliders } from './WsjfSliders'
import { TaskGoalSelect } from './TaskGoalSelect'
import { supabase } from '@/lib/supabase/client'
import { useLang } from '@/lib/contexts/LangContext'

interface TaskDetailDrawerProps {
  task: Task | null
  open: boolean
  onClose: () => void
  onUpdate: (taskId: string, updates: UpdateTaskInput) => Promise<void>
  onDelete: (taskId: string) => Promise<void>
  onStatusChange: (taskId: string, status: TaskStatus) => Promise<void>
  onUpdateChecklist?: (taskId: string, checklist: ChecklistItem[]) => Promise<void>
}

export function TaskDetailDrawer({
  task,
  open,
  onClose,
  onUpdate,
  onDelete,
  onStatusChange,
  onUpdateChecklist,
}: TaskDetailDrawerProps) {
  const { t, lang } = useLang()
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US'
  const [editingTitle, setEditingTitle] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [checklistText, setChecklistText] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiReasoning, setAiReasoning] = useState<string | null>(null)

  // Task değiştiğinde form state'ini senkronize et
  useEffect(() => {
    if (!task) return
    setTitle(task.title)
    setDescription(task.description ?? '')
    setEditingTitle(false)
  }, [task])

  const handleSaveTitle = useCallback(async () => {
    if (!task || !title.trim()) return
    setSaving(true)
    await onUpdate(task.id, { title: title.trim() })
    setEditingTitle(false)
    setSaving(false)
  }, [task, title, onUpdate])

  const handleSaveDescription = useCallback(async () => {
    if (!task) return
    await onUpdate(task.id, { description })
  }, [task, description, onUpdate])

  const handleScoreChange = useCallback(
    async (scores: WsjfScores) => {
      if (!task) return
      await onUpdate(task.id, {
        value_score: scores.value_score,
        urgency_score: scores.urgency_score,
        risk_score: scores.risk_score,
        effort_score: scores.effort_score,
        friction_score: scores.friction_score,
      })
    },
    [task, onUpdate],
  )

  const handleAddTag = useCallback(async () => {
    if (!task || !tagInput.trim()) return
    const newTag = tagInput.trim().toLowerCase().replace(/^#/, '')
    if (task.tags.includes(newTag)) return
    await onUpdate(task.id, { tags: [...task.tags, newTag] })
    setTagInput('')
  }, [task, tagInput, onUpdate])

  const handleRemoveTag = useCallback(
    async (tag: string) => {
      if (!task) return
      await onUpdate(task.id, { tags: task.tags.filter((t) => t !== tag) })
    },
    [task, onUpdate],
  )

  const handleDelete = useCallback(async () => {
    if (!task) return
    if (window.confirm(t.tdetail_delete_confirm.replace('{title}', task.title))) {
      await onDelete(task.id)
      onClose()
    }
  }, [task, onDelete, onClose, t])

  const handleAiPriority = useCallback(async () => {
    if (!task) return
    setAiLoading(true)
    setAiReasoning(null)
    try {
      let { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        const { data: refreshData } = await supabase.auth.refreshSession()
        session = refreshData.session
      }
      if (!session) throw new Error(t.tdetail_no_session)
      const { data, error } = await supabase.functions.invoke('ai-suggest', {
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { type: 'task_priority', task_id: task.id },
      })
      if (error) {
        throw error
      }
      const suggestion = data as {
        suggestion?: {
          value_score?: number
          urgency_score?: number
          risk_score?: number
          effort_score?: number
          friction_score?: number
          reasoning?: string
        }
      }
      if (suggestion.suggestion) {
        const s = suggestion.suggestion
        setAiReasoning(s.reasoning ?? null)
        if (s.value_score && s.urgency_score && s.risk_score && s.effort_score && s.friction_score) {
          await onUpdate(task.id, {
            value_score: s.value_score,
            urgency_score: s.urgency_score,
            risk_score: s.risk_score,
            effort_score: s.effort_score,
            friction_score: s.friction_score,
          })
        }
      }
    } catch (err) {
      const info = await describeAiError(err)
      if (info.detail) console.error('ai-suggest task_priority:', info.status, info.detail)
      setAiReasoning(info.message)
    } finally {
      setAiLoading(false)
    }
  }, [task, onUpdate, t])

  if (!task) return null

  return (
    <Sheet open={open} onClose={onClose} title={t.tdetail_title}>
      <div className="space-y-6">
        {/* Başlık */}
        <div>
          {editingTitle ? (
            <div className="flex gap-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 rounded-lg border border-accent px-3 py-2 text-lg font-semibold text-primary outline-none"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleSaveTitle()
                  if (e.key === 'Escape') setEditingTitle(false)
                }}
              />
              <Button size="sm" onClick={() => void handleSaveTitle()} loading={saving}>
                {t.tdetail_save}
              </Button>
            </div>
          ) : (
            <h2
              onClick={() => setEditingTitle(true)}
              className="cursor-pointer rounded-lg px-1 py-0.5 text-xl font-bold text-primary transition-colors hover:bg-tint-neutral"
            >
              {task.title}
            </h2>
          )}
        </div>

        {/* Status */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted">{t.tdetail_status}</span>
          <TaskStatusSelect
            value={task.status}
            onChange={(status) => void onStatusChange(task.id, status)}
          />
        </div>

        {/* Açıklama */}
        <div>
          <Textarea
            label={t.qtask_desc_label}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => void handleSaveDescription()}
            rows={3}
            placeholder={t.tdetail_desc_placeholder}
          />
        </div>

        {/* WSJF Sliders */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-primary">{t.tdetail_wsjf}</h3>
            <button
              onClick={() => void handleAiPriority()}
              disabled={aiLoading}
              className="flex items-center gap-1.5 rounded-lg bg-tint-tasks px-2.5 py-1 text-xs font-medium text-accent hover:bg-tint-tasks disabled:opacity-40"
            >
              {aiLoading ? t.tdetail_ai_loading : t.tdetail_ai_suggest}
            </button>
          </div>
          {aiReasoning && (
            <div className="mb-3 rounded-lg bg-tint-tasks px-3 py-2 text-xs text-accent">
              {aiReasoning}
            </div>
          )}
          <WsjfSliders
            scores={{
              value_score: task.value_score,
              urgency_score: task.urgency_score,
              risk_score: task.risk_score,
              effort_score: task.effort_score,
              friction_score: task.friction_score,
            }}
            onChange={(scores) => void handleScoreChange(scores)}
          />
        </div>

        {/* Planlama */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t.qtask_due_label}
            type="date"
            value={task.due_date ?? ''}
            onChange={(e) => void onUpdate(task.id, { ...(e.target.value && { due_date: e.target.value }) })}
          />
          <Input
            label={t.qtask_scheduled_label}
            type="date"
            value={task.scheduled_date ?? ''}
            onChange={(e) => void onUpdate(task.id, { ...(e.target.value && { scheduled_date: e.target.value }) })}
          />
          <Input
            label={t.tdetail_minutes}
            type="number"
            value={task.estimated_minutes ?? ''}
            onChange={(e) =>
              void onUpdate(task.id, {
                ...(e.target.value && { estimated_minutes: parseInt(e.target.value) }),
              })
            }
            min={0}
            step={5}
          />
          <TaskGoalSelect
            userId={task.user_id}
            goalId={task.goal_id ?? null}
            onChange={(goalId) =>
              void onUpdate(task.id, { goal_id: goalId, value_score: valueScoreForGoal(task.value_score, goalId) })
            }
          />
        </div>

        {/* Etiketler */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-primary">{t.tdetail_tags}</h3>
          <div className="flex flex-wrap gap-2">
            {task.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-tint-neutral px-2.5 py-1 text-xs text-primary"
              >
                #{tag}
                <button
                  onClick={() => void handleRemoveTag(tag)}
                  className="ml-0.5 text-muted hover:text-danger"
                >
                  ×
                </button>
              </span>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void handleAddTag()
              }}
              className="inline-flex"
            >
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder={t.tdetail_tag_add}
                className="w-24 rounded-full bg-tint-neutral px-2.5 py-1 text-xs outline-none focus:bg-tint-neutral"
              />
            </form>
          </div>
        </div>

        {/* Checklist — task_details'ten */}
        {task.task_details && (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">{t.tdetail_checklist}</h3>
            <div className="space-y-1">
              {(task.task_details.checklist ?? []).map((item) => (
                <div key={item.id} className="group flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-tint-neutral">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => {
                      if (!onUpdateChecklist) return
                      const updated = (task.task_details!.checklist ?? []).map((ci) =>
                        ci.id === item.id ? { ...ci, checked: !ci.checked } : ci,
                      )
                      void onUpdateChecklist(task.id, updated)
                    }}
                    className="rounded border-border"
                  />
                  <span className={`flex-1 text-sm ${item.checked ? 'text-muted line-through' : 'text-primary'}`}>
                    {item.text}
                  </span>
                  <button
                    onClick={() => {
                      if (!onUpdateChecklist) return
                      const updated = (task.task_details!.checklist ?? []).filter(
                        (ci) => ci.id !== item.id,
                      )
                      void onUpdateChecklist(task.id, updated)
                    }}
                    className="shrink-0 rounded p-1 text-muted opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                    title={t.tdetail_delete_item}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!checklistText.trim() || !onUpdateChecklist) return
                const newItem: ChecklistItem = {
                  id: crypto.randomUUID(),
                  text: checklistText.trim(),
                  checked: false,
                }
                const updated = [...(task.task_details!.checklist ?? []), newItem]
                void onUpdateChecklist(task.id, updated)
                setChecklistText('')
              }}
              className="mt-2"
            >
              <input
                value={checklistText}
                onChange={(e) => setChecklistText(e.target.value)}
                placeholder={t.tdetail_item_add}
                className="w-full rounded-lg bg-tint-neutral px-3 py-2 text-sm outline-none focus:bg-tint-neutral"
              />
            </form>
          </div>
        )}

        {/* Meta bilgi */}
        <div className="border-t border-border pt-4 text-xs text-muted">
          <p>{t.tdetail_created.replace('{date}', new Date(task.created_at).toLocaleDateString(locale))}</p>
          <p>{t.tdetail_updated.replace('{date}', new Date(task.updated_at).toLocaleDateString(locale))}</p>
          {task.completed_at && (
            <p>{t.tdetail_completed.replace('{date}', new Date(task.completed_at).toLocaleDateString(locale))}</p>
          )}
        </div>

        {/* Sil */}
        <div className="border-t border-border pt-4">
          <Button variant="danger" size="sm" onClick={() => void handleDelete()}>
            {t.tdetail_delete}
          </Button>
        </div>
      </div>
    </Sheet>
  )
}
