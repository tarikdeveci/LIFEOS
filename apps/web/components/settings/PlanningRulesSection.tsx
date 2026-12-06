'use client'

import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_PLANNING_RULES, PLANNING_ABOUT_MAX } from '@lifeos/shared'
import type { PlanningRules, RolloverMode } from '@lifeos/shared'
import { getPlanningRules, updatePlanningRules } from '@lifeos/shared/supabase'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { useLang } from '@/lib/contexts/LangContext'

interface PlanningRulesSectionProps {
  userId: string
}

const DEEP_OPTIONS = [1, 2, 3, 4, 5]
const BUFFER_PRESETS = [0, 10, 15, 30, 60]
const ROLLOVER_OPTIONS: RolloverMode[] = ['carry', 'backlog']

function Segment<T extends string | number>({ options, value, label, onChange }: {
  options: { key: T; label: string }[]; value: T; label: string; onChange: (key: T) => void
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-primary">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex w-fit overflow-hidden rounded-xl border border-border">
        {options.map((o) => (
          <button
            key={String(o.key)}
            type="button"
            role="radio"
            aria-checked={o.key === value}
            onClick={() => onChange(o.key)}
            className={`min-h-[44px] px-4 text-sm transition-colors ${o.key === value ? 'bg-tint-tasks text-accent' : 'text-muted hover:text-primary'}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Kalıcı planlama kuralları (preferences.planning); sabah özeti, gece devri ve AI bunları okur. */
export function PlanningRulesSection({ userId }: PlanningRulesSectionProps) {
  const { t } = useLang()
  const { showToast } = useToast()
  const [draft, setDraft] = useState<PlanningRules>(DEFAULT_PLANNING_RULES)
  const [status, setStatus] = useState<'loading' | 'ready' | 'load_failed'>('loading')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      setDraft(await getPlanningRules(supabase, userId))
      setStatus('ready')
    } catch {
      setStatus('load_failed')
    }
  }, [userId])

  useEffect(() => { void load() }, [load])

  const save = async () => {
    setSaving(true)
    try {
      setDraft(await updatePlanningRules(supabase, userId, draft))
      showToast(t.plan_rules_saved, 'success')
    } catch {
      showToast(t.plan_rules_save_failed, 'error')
    } finally {
      setSaving(false)
    }
  }

  const bufferOptions = BUFFER_PRESETS.includes(draft.buffer_minutes)
    ? BUFFER_PRESETS
    : [...BUFFER_PRESETS, draft.buffer_minutes].sort((a, b) => a - b)

  return (
    <div className="glass rounded-2xl p-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-primary">{t.plan_rules_title}</h2>
        <p className="mt-1 text-xs text-muted">{t.plan_rules_desc}</p>
      </div>
      {status === 'loading' && <p className="text-sm text-muted">{t.plan_rules_loading}</p>}
      {status === 'load_failed' && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-danger">{t.plan_rules_load_failed}</p>
          <Button variant="secondary" onClick={() => void load()}>{t.plan_rules_retry}</Button>
        </div>
      )}
      {status === 'ready' && (
        <>
          <Segment
            label={t.plan_rules_deep}
            options={DEEP_OPTIONS.map((n) => ({ key: n, label: String(n) }))}
            value={draft.max_deep_tasks}
            onChange={(max_deep_tasks) => setDraft((d) => ({ ...d, max_deep_tasks }))}
          />
          <Segment
            label={t.plan_rules_rollover}
            options={ROLLOVER_OPTIONS.map((key) => ({ key, label: key === 'carry' ? t.plan_rules_carry : t.plan_rules_backlog }))}
            value={draft.rollover}
            onChange={(rollover) => setDraft((d) => ({ ...d, rollover }))}
          />
          <Segment
            label={t.plan_rules_buffer}
            options={bufferOptions.map((n) => ({ key: n, label: String(n) }))}
            value={draft.buffer_minutes}
            onChange={(buffer_minutes) => setDraft((d) => ({ ...d, buffer_minutes }))}
          />
          <Textarea
            label={t.plan_rules_about}
            value={draft.about}
            placeholder={t.plan_rules_about_ph}
            maxLength={PLANNING_ABOUT_MAX}
            rows={4}
            onChange={(e) => setDraft((d) => ({ ...d, about: e.target.value }))}
          />
          <div className="flex justify-end">
            <Button onClick={() => void save()} loading={saving}>{t.plan_rules_save}</Button>
          </div>
        </>
      )}
    </div>
  )
}
