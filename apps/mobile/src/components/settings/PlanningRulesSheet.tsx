import { useEffect, useState } from 'react'
import { View, Text, ActivityIndicator } from 'react-native'
import { DEFAULT_PLANNING_RULES, PLANNING_ABOUT_MAX } from '@lifeos/shared'
import type { PlanningRules, RolloverMode } from '@lifeos/shared'
import { getPlanningRules, updatePlanningRules } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { BottomSheet } from '@/src/components/ui/BottomSheet'
import { Segmented } from '@/src/components/ui/Segmented'
import { Input } from '@/src/components/ui/Input'
import { Button } from '@/src/components/ui/Button'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

const DEEP_OPTIONS = ['1', '2', '3', '4', '5']
const BUFFER_PRESETS = [0, 10, 15, 30, 60]

interface Props {
  visible: boolean
  onClose: () => void
  userId: string
}

/** Kalıcı planlama kuralları (preferences.planning); sabah özeti, gece devri ve AI bunları okur. */
export function PlanningRulesSheet({ visible, onClose, userId }: Props) {
  const { colors } = useTheme()
  const { t } = useLang()
  const [draft, setDraft] = useState<PlanningRules>(DEFAULT_PLANNING_RULES)
  const [status, setStatus] = useState<'loading' | 'ready' | 'load_failed'>('loading')
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  async function load() {
    setStatus('loading')
    try {
      setDraft(await getPlanningRules(supabase, userId))
      setStatus('ready')
    } catch {
      setStatus('load_failed')
    }
  }

  useEffect(() => {
    if (!visible) return
    setSaveFailed(false)
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, userId])

  async function save() {
    if (saving) return
    setSaving(true)
    setSaveFailed(false)
    try {
      await updatePlanningRules(supabase, userId, draft)
      onClose()
    } catch {
      setSaveFailed(true)
    } finally {
      setSaving(false)
    }
  }

  const bufferOptions = BUFFER_PRESETS.includes(draft.buffer_minutes)
    ? BUFFER_PRESETS
    : [...BUFFER_PRESETS, draft.buffer_minutes].sort((a, b) => a - b)
  const label = (text: string) => (
    <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary, marginBottom: spacing[2] }}>{text}</Text>
  )

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t.acc_plan_rules_title} scrollable>
      {status === 'loading' && <ActivityIndicator color={colors.accent} style={{ paddingVertical: spacing[6] }} />}
      {status === 'load_failed' && (
        <View style={{ gap: spacing[3] }}>
          <Text style={{ fontSize: fontSize.sm, color: colors.danger, textAlign: 'center' }}>{t.acc_plan_rules_load_failed}</Text>
          <Button label={t.retry} onPress={() => void load()} variant="secondary" fullWidth />
        </View>
      )}
      {status === 'ready' && (
        <View>
          {label(t.acc_plan_rules_deep)}
          <Segmented
            options={DEEP_OPTIONS.map((key) => ({ key, label: key }))}
            value={String(draft.max_deep_tasks)}
            onChange={(key) => setDraft((d) => ({ ...d, max_deep_tasks: Number(key) }))}
          />
          {label(t.acc_plan_rules_rollover)}
          <Segmented<RolloverMode>
            options={[{ key: 'carry', label: t.acc_plan_rules_carry }, { key: 'backlog', label: t.acc_plan_rules_backlog }]}
            value={draft.rollover}
            onChange={(rollover) => setDraft((d) => ({ ...d, rollover }))}
          />
          {label(t.acc_plan_rules_buffer)}
          <Segmented
            options={bufferOptions.map((n) => ({ key: String(n), label: String(n) }))}
            value={String(draft.buffer_minutes)}
            onChange={(key) => setDraft((d) => ({ ...d, buffer_minutes: Number(key) }))}
          />
          <Input
            label={t.acc_plan_rules_about} value={draft.about} placeholder={t.acc_plan_rules_about_ph}
            onChangeText={(about) => setDraft((d) => ({ ...d, about }))}
            multiline maxLength={PLANNING_ABOUT_MAX} style={{ minHeight: 96, textAlignVertical: 'top' }}
          />
          {saveFailed && (
            <Text accessibilityLiveRegion="polite" style={{ fontSize: fontSize.sm, color: colors.danger, textAlign: 'center', marginTop: spacing[3] }}>{t.profile_save_failed}</Text>
          )}
          <Button label={saving ? t.acc_saving : t.acc_save} onPress={() => void save()} loading={saving} fullWidth style={{ marginTop: spacing[4] }} />
        </View>
      )}
    </BottomSheet>
  )
}
