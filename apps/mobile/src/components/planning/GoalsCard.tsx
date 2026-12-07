import { useCallback, useMemo, useState } from 'react'
import { View, Text, TouchableOpacity, Alert } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useFocusEffect } from 'expo-router'
import type { GoalCountMode } from '@lifeos/shared'
import { goalPeriodStart, goalTreeProgress, todayDate, useGoalStore, yearReviewSeason } from '@lifeos/shared'
import { supabase } from '@/src/lib/supabase'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { CollapsibleTitle } from '@/src/components/planning/CollapsibleTitle'
import { BottomSheet } from '@/src/components/ui/BottomSheet'
import { Input } from '@/src/components/ui/Input'
import { Button } from '@/src/components/ui/Button'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '@/src/theme/tokens'
import { GoalProgressEntries } from './GoalProgressEntries'
import { GoalSteps } from './GoalSteps'
import { showError } from '@/src/components/ui/Notice'
import { YearGoalList, yearGoalTree } from '@/src/components/year/YearGoalList'

interface Props { userId: string }

interface Draft { title: string; target: string; unit: string; tags: string; countMode: GoalCountMode }
const EMPTY: Draft = { title: '', target: '3', unit: '', tags: '', countMode: 'tasks' }

/**
 * Bu haftanın hedefleri ve ilerlemesi; üstte Yılını planla'dan gelen yıl hedefleri ve çeyrekleri.
 * Ay hedefleri web'de düzenlenir.
 * Kapalı başlar: haftada bir bakılan şey günlük akışı uzatmasın.
 */
export function GoalsCard({ userId }: Props) {
  const { colors } = useTheme()
  const { t } = useLang()
  const { goals, tasks, entries, habitEntries, error, fetchGoals, addGoal, removeGoal } = useGoalStore()
  const [ui, setUi] = useState({ sheet: false, saving: false })
  const [draft, setDraft] = useState<Draft>(() => ({ ...EMPTY, unit: t.misc_days }))
  const [open, setOpen] = useState(false)
  const { sheet, saving } = ui
  const setSheet = (sheet: boolean) => setUi((state) => ({ ...state, sheet }))
  const setSaving = (saving: boolean) => setUi((state) => ({ ...state, saving }))
  const week = goalPeriodStart('week', todayDate())
  const planYear = yearReviewSeason(todayDate()).planYear

  // Sekmeye her dönüşte: başka sekmede tamamlanan bağlı görev ilerlemeye yansısın.
  useFocusEffect(useCallback(() => { void fetchGoals(supabase, userId) }, [userId, fetchGoals]))

  const progress = useMemo(() => goalTreeProgress(goals, tasks, [...entries, ...habitEntries]), [goals, tasks, entries, habitEntries])
  const weekly = goals.filter((g) => g.horizon === 'week' && g.period_start === week && g.status !== 'dropped')
  const isDone = (g: (typeof weekly)[number]) => (progress.get(g.id)?.pct ?? 0) >= 100 || g.status === 'done'
  // Yükleme hatası boş liste gibi görünmesin: "henüz hedef yok" mevcut hedefleri saklıyordu.
  const loadFailed = error !== null && goals.length === 0
  const hasYear = yearGoalTree(goals, planYear).length > 0
  const summary = loadFailed ? t.goals_load_error
    : weekly.length === 0 && hasYear
    ? t.year_section_title.replace('{year}', String(planYear))
    : weekly.length === 0
    ? t.goals_none_yet
    : t.goals_summary.replace('{done}', String(weekly.filter(isDone).length)).replace('{n}', String(weekly.length))
  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }))

  const save = async () => {
    const target = Number(draft.target.replace(',', '.'))
    // Sessiz ret yok: pencere açık kalıp hiçbir şey olmaması bozuk düğme gibi görünüyordu.
    if (!draft.title.trim()) { showError(t.plan_err_name_required); return }
    if (!Number.isFinite(target) || !(target > 0)) { showError(t.goals_err_target); return }
    setSaving(true)
    try {
      await addGoal(supabase, userId, {
        horizon: 'week', title: draft.title.trim(), period_start: week, target,
        unit: draft.unit.trim() || null, count_mode: draft.countMode,
        tag_filter: draft.tags.split(',').map((x) => x.trim()).filter(Boolean),
      })
      setDraft({ ...EMPTY, unit: t.misc_days })
      setSheet(false)
    } catch {
      showError(t.goals_error, { label: t.retry, onPress: () => void save() })
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = (goalId: string) => {
    Alert.alert(t.goals_delete_confirm, undefined, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.goals_delete, style: 'destructive',
        onPress: async () => {
          try { await removeGoal(supabase, goalId) } catch { showError(t.misc_goal_delete_error, { label: t.retry, onPress: () => void confirmDelete(goalId) }) }
        },
      },
    ])
  }

  const chip = (active: boolean) => ({
    paddingHorizontal: spacing[3], minHeight: MIN_TOUCH, justifyContent: 'center' as const, borderRadius: radius.md, borderWidth: 1,
    backgroundColor: active ? tintOf(colors, colors.domain.plan) : colors.glassInner,
    borderColor: active ? tintOf(colors, colors.domain.plan) : colors.border,
  })

  return (
    <GlassCard style={{ marginBottom: spacing[3] }}>
      <CollapsibleTitle title={t.goals_title} summary={summary} open={open} onToggle={() => { if (!loadFailed && weekly.length === 0 && !hasYear) setSheet(true); else setOpen((v) => !v) }}
        onAdd={() => setSheet(true)} addLabel={t.goals_add} />

      {open && error && !loadFailed && <Text style={{ color: colors.danger, fontSize: fontSize.sm }}>{t.goals_error}</Text>}

      {open && loadFailed && (
        <TouchableOpacity onPress={() => void fetchGoals(supabase, userId)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing[3] }}>
          <Text style={{ fontSize: fontSize.sm, color: colors.domain.plan, fontWeight: fontWeight.semibold }}>{t.retry}</Text>
        </TouchableOpacity>
      )}

      {open && !loadFailed && hasYear && (
        <View style={{ gap: spacing[2], marginBottom: spacing[4] }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textMuted }}>
            {t.year_section_title.replace('{year}', String(planYear))}
          </Text>
          <YearGoalList planYear={planYear} />
        </View>
      )}

      {open && !loadFailed && weekly.length === 0 && (
        <TouchableOpacity onPress={() => setSheet(true)} accessibilityRole="button" style={{ alignItems: 'center', gap: spacing[2], paddingVertical: spacing[3] }}>
          <Ionicons name="flag-outline" size={26} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' }}>{t.goals_empty}</Text>
        </TouchableOpacity>
      )}

      {open && <View style={{ gap: spacing[3] }}>
        {weekly.map((g) => {
          const p = progress.get(g.id)
          const pct = p?.pct ?? 0
          const done = isDone(g)
          const tint = done ? colors.success : colors.domain.plan
          return (
            <View key={g.id}>
            <TouchableOpacity onLongPress={() => confirmDelete(g.id)} delayLongPress={400}
              // Satır tek odak olursa içindeki Sil düğmesi ekran okuyucuya ulaşmaz.
              accessible={false}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 38, height: 38, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: tintOf(colors, tint) }}>
                {g.icon
                  ? <Text style={{ fontSize: fontSize.lg }}>{g.icon}</Text>
                  : <Ionicons name="flag-outline" size={18} color={tint} />}
              </View>
              <View style={{ flex: 1, gap: spacing[2] }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ flex: 1, fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }} numberOfLines={1}>{g.title}</Text>
                  <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: done ? colors.success : colors.textMuted, fontVariant: ['tabular-nums'] }}>
                    {done ? '✓ ' : ''}{p?.current ?? 0}/{p?.total ?? g.target ?? 0}{g.unit ? ` ${g.unit}` : ''}
                  </Text>
                </View>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: tintOf(colors, tint) }}>
                  <View style={{ height: 6, borderRadius: 3, width: `${pct}%`, backgroundColor: tint }} />
                </View>
              </View>
              {/* Silme yalnız uzun basışta gizliydi; görünür düğme, onay yine sorulur. */}
              <TouchableOpacity onPress={() => confirmDelete(g.id)} accessibilityRole="button" accessibilityLabel={t.ux_goal_delete.replace('{name}', g.title)}
                style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginRight: -spacing[2] }}>
                <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </TouchableOpacity>
            {g.target != null && g.count_mode && <GoalProgressEntries goal={g} userId={userId} />}
            <GoalSteps goal={g} userId={userId} />
            </View>
          )
        })}
      </View>}

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title={t.goals_add} scrollable>
        <View style={{ gap: spacing[3] }}>
          <Input label={t.goals_name} value={draft.title} onChangeText={(v) => patch({ title: v })} maxLength={200} />
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            <Input label={t.goals_target} value={draft.target} keyboardType="decimal-pad"
              onChangeText={(v) => patch({ target: v })} containerStyle={{ flex: 1 }} />
            <Input label={t.goals_unit} value={draft.unit} maxLength={20} placeholder={draft.countMode === 'units' ? t.goal_unit_custom : undefined}
              onChangeText={(v) => patch({ unit: v })} containerStyle={{ flex: 1 }} />
          </View>
          <Input label={t.goals_tags} value={draft.tags} onChangeText={(v) => patch({ tags: v })} placeholder={t.misc_sports_running} />
          <View style={{ flexDirection: 'row', gap: spacing[2] }}>
            {(['tasks', 'hours', 'units'] as const).map((m) => (
              <TouchableOpacity key={m} onPress={() => patch({ countMode: m })} style={chip(draft.countMode === m)}
                accessibilityRole="radio" accessibilityState={{ selected: draft.countMode === m }}>
                <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: draft.countMode === m ? colors.domain.plan : colors.textMuted }}>
                  {m === 'tasks' ? t.goals_count_tasks : m === 'hours' ? t.goals_count_hours : t.goal_count_units}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Button tone="plan" label={t.goals_save} onPress={() => void save()} loading={saving} fullWidth />
        </View>
      </BottomSheet>
    </GlassCard>
  )
}
