import { useEffect, useRef, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { best1RM, currentGroupIndex, estimate1RM, groupSetsByExercise, nextSetNumbers, parseSetEntry, recordSetId, suggestedWeight, useWorkoutStore } from '@lifeos/shared'
import type { Exercise, ExerciseSetGroup, Workout, WorkoutSet } from '@lifeos/shared'
import { getExerciseSessions } from '@lifeos/shared/supabase'
import { celebrate } from '../Celebration'
import { ExerciseImage } from './ExerciseImage'
import { ProgressionHint } from './ProgressionHint'
import { useTheme } from '../../contexts/ThemeContext'
import { useLang } from '../../contexts/LangContext'
import { supabase } from '../../lib/supabase'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '../../theme/tokens'
import { showError } from '@/src/components/ui/Notice'

interface Props {
  workout: Workout
  userId: string
  /** Harekete fazladan set: ekrandaki set ekleme penceresini açar. */
  onAddSet: (exercise: Exercise) => void
  /** Şimdiki hareketin ana kası; kas haritası onu vurgular. */
  onFocusMuscle: (muscleGroupId: number | null) => void
}

interface Draft { weight: string; reps: string }

/**
 * Süren antrenmanın ekranı: şimdiki hareketin setleri (ağırlık, tekrar,
 * tamamlandı), altında sıradaki ve biten hareketler. Sıradaki ya da biten bir
 * harekete dokunmak onu "şimdi" kartına alır; sıra zorunlu değil.
 */
export function LiveWorkout({ workout, userId, onAddSet, onFocusMuscle }: Props) {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const { updateSet, removeSet, addSets } = useWorkoutStore()
  /** Kullanıcının seçtiği hareket; null iken sıradaki tamamlanmamış hareket. */
  const [focusId, setFocusId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  /** Öneri uygulanırken set eklenemezse kartta görünür. */
  const [hintError, setHintError] = useState<string | null>(null)
  /** Hareket başına önceki antrenmanların en iyi tahmini 1RM'i; null geçmiş yok, eksik anahtar okunmadı. */
  const [prevBest, setPrevBest] = useState<Record<string, number | null>>({})
  /** Aynı karede gelen ikinci dokunuş, state güncellenmeden geçmesin. */
  const busy = useRef(false)

  const sets = workout.workout_sets ?? []
  const groups = groupSetsByExercise(sets)
  const autoIndex = currentGroupIndex(groups)
  const pickedIndex = focusId ? groups.findIndex((g) => g.exerciseId === focusId) : -1
  const focusIndex = pickedIndex >= 0 ? pickedIndex : autoIndex
  const focused = focusIndex >= 0 ? groups[focusIndex]! : null
  const doneCount = sets.filter((s) => s.completed).length
  const focusMuscle = focused?.exercise?.muscle_group_id ?? null

  useEffect(() => { onFocusMuscle(focusMuscle) }, [focusMuscle, onFocusMuscle])

  // Rekor kıyası için şimdiki hareketin geçmişi bir kez okunur. Okunamazsa etiket çıkmaz, akış sürer.
  const focusExerciseId = focused?.exerciseId ?? null
  useEffect(() => {
    if (!focusExerciseId || focusExerciseId in prevBest) return
    let cancelled = false
    void (async () => {
      try {
        // Geri bakılan antrenmanların hepsi: yalnız yakın seanslara bakmak eski rekoru görmez.
        const sessions = await getExerciseSessions(supabase, userId, focusExerciseId, 120, workout.id)
        if (!cancelled) setPrevBest((b) => ({ ...b, [focusExerciseId]: best1RM(sessions)?.value ?? null }))
      } catch {
        // Rekor süs; geçmiş okunamazsa sessizce atlanır.
      }
    })()
    return () => { cancelled = true }
  }, [focusExerciseId, prevBest, userId, workout.id])

  const nameOf = (e: WorkoutSet['exercise']) => (e ? (lang === 'en' ? (e.name_en ?? e.name) : e.name) : t.wk_exercise)
  const summaryOf = (g: ExerciseSetGroup) =>
    `${g.sets.filter((s) => s.completed).length}/${g.sets.length} · ${g.sets.length}×${g.sets[0]?.reps ?? '-'}`

  function draftOf(group: ExerciseSetGroup, set: WorkoutSet): Draft {
    return drafts[set.id] ?? {
      weight: String(suggestedWeight(group, set.id) ?? ''),
      reps: set.reps === null ? '' : String(set.reps),
    }
  }

  function editDraft(group: ExerciseSetGroup, set: WorkoutSet, patch: Partial<Draft>) {
    setDrafts((d) => ({ ...d, [set.id]: { ...draftOf(group, set), ...patch } }))
  }

  async function toggleSet(group: ExerciseSetGroup, set: WorkoutSet) {
    if (busy.current) return
    const draft = draftOf(group, set)
    const completed = !set.completed
    const entry = completed ? parseSetEntry(draft.weight, draft.reps) : {}
    if (!entry) {
      showError(t.wk_err_invalid_set)
      return
    }
    busy.current = true
    setSavingId(set.id)
    try {
      await updateSet(supabase, set.id, { completed, ...entry })
      setDrafts(({ [set.id]: _saved, ...rest }) => rest)
      // Kutlama yalnız çıta yükselince: geçmişin ve bu antrenmanda biten diğer setlerin en iyisini aşmalı.
      const best = prevBest[group.exerciseId] ?? null
      const weight = entry.weight_kg ?? set.weight_kg
      const reps = entry.reps ?? set.reps
      const value = completed && weight != null && reps != null ? estimate1RM(weight, reps) : null
      if (best !== null && value !== null) {
        const others = group.sets
          .filter((s) => s.id !== set.id && s.completed && s.weight_kg != null && s.reps != null)
          .map((s) => estimate1RM(s.weight_kg!, s.reps!) ?? 0)
        if (value > Math.max(best, ...others)) celebrate('root', 'medium')
      }
      // Hareketin son seti de bittiyse seçim bırakılır, kart sıradakine geçer.
      if (completed && group.sets.every((s) => s.id === set.id || s.completed)) setFocusId(null)
    } catch {
      showError(t.wk_err_save_set, { label: t.retry, onPress: () => void toggleSet(group, set) })
    } finally {
      busy.current = false
      setSavingId(null)
    }
  }

  function confirmDeleteSet(set: WorkoutSet) {
    Alert.alert(t.wkf_delete_set_title, t.wkf_delete_set_body, [
      { text: t.cancel, style: 'cancel' },
      { text: t.delete, style: 'destructive', onPress: () => void deleteSet(set) },
    ])
  }

  async function deleteSet(set: WorkoutSet) {
    if (busy.current) return
    busy.current = true
    try {
      await removeSet(supabase, set.id)
    } catch {
      showError(t.wk_err_remove_set, { label: t.retry, onPress: () => void deleteSet(set) })
    } finally {
      busy.current = false
    }
  }

  /** Öneriyi uygular: tamamlanmamış setlerin taslağı dolar, hedef set sayısına kadar eksik set eklenir. */
  async function applyHint(group: ExerciseSetGroup, targetSets: number, reps: number, weightKg: number | null) {
    setHintError(null)
    setDrafts((d) => {
      const next = { ...d }
      for (const s of group.sets) {
        if (!s.completed) next[s.id] = { reps: String(reps), weight: weightKg === null ? draftOf(group, s).weight : String(weightKg) }
      }
      return next
    })
    const missing = targetSets - group.sets.length
    if (missing <= 0 || busy.current) return
    busy.current = true
    try {
      await addSets(supabase, workout.id, nextSetNumbers(sets, group.exerciseId, missing).map((set_number) => ({
        workout_id: workout.id,
        exercise_id: group.exerciseId,
        set_number,
        reps,
        ...(weightKg !== null ? { weight_kg: weightKg } : {}),
      })))
    } catch {
      setHintError(t.wk_err_add_set)
    } finally {
      busy.current = false
    }
  }

  const inputStyle = {
    flex: 1, minHeight: MIN_TOUCH, paddingVertical: spacing[2], paddingHorizontal: spacing[2], borderRadius: radius.md, textAlign: 'center' as const,
    fontSize: fontSize.base, color: colors.inputText, backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.inputBorder,
  }
  const focusRecordId = focused ? recordSetId(focused.sets, prevBest[focused.exerciseId] ?? null) : null
  const upcoming = groups.filter((g, i) => i !== focusIndex && g.sets.some((s) => !s.completed))
  const finished = groups.filter((g, i) => i !== focusIndex && g.sets.every((s) => s.completed))

  function groupRow(group: ExerciseSetGroup, dim: boolean) {
    return (
      <TouchableOpacity
        key={group.exerciseId}
        onPress={() => setFocusId(group.exerciseId)}
        accessibilityRole="button"
        style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing[3], borderBottomWidth: 1, borderBottomColor: colors.border, opacity: dim ? 0.55 : 1 }}
      >
        <Ionicons name={dim ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={dim ? colors.success : colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
        <Text style={{ flex: 1, fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textPrimary }} numberOfLines={1}>{nameOf(group.exercise)}</Text>
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>{summaryOf(group)}</Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={{ marginBottom: spacing[4] }}>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing[2] }}>
        {t.wk_live_progress.replace('{done}', String(doneCount)).replace('{total}', String(sets.length))}
      </Text>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.glassInner, overflow: 'hidden', marginBottom: spacing[4] }}>
        <View style={{ width: `${sets.length ? (doneCount / sets.length) * 100 : 0}%`, height: '100%', backgroundColor: colors.success }} />
      </View>

      {focused ? (
        <View style={{ padding: spacing[3], borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: tintOf(colors, colors.workout), gap: spacing[2], marginBottom: spacing[4] }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: colors.workout }}>{t.wk_live_now}</Text>
          <Text style={{ fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.textPrimary }}>{nameOf(focused.exercise)}</Text>
          <ExerciseImage uri={focused.exercise?.image_url} startUri={focused.exercise?.image_start_url} style={{ width: '100%', height: 160, borderRadius: radius.md }} />

          <View style={{ flexDirection: 'row', gap: spacing[2], paddingRight: MIN_TOUCH * 2 + spacing[2] * 2 }}>
            <Text style={{ width: 26, fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' }}>Set</Text>
            <Text style={{ flex: 1, fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' }}>kg</Text>
            <Text style={{ flex: 1, fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' }}>{t.wk_live_reps}</Text>
          </View>
          {focused.sets.map((set) => {
            const draft = draftOf(focused, set)
            const isRecord = set.id === focusRecordId
            return (
              <View key={set.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], opacity: set.completed ? 0.6 : 1 }}>
                <Text style={{ width: 26, textAlign: 'center', fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: colors.workout }}>{set.set_number}</Text>
                <TextInput
                  value={set.completed ? String(set.weight_kg ?? '') : draft.weight}
                  onChangeText={(weight) => editDraft(focused, set, { weight })}
                  editable={!set.completed}
                  keyboardType="decimal-pad"
                  placeholder="-"
                  placeholderTextColor={colors.inputPlaceholder}
                  style={inputStyle}
                />
                <TextInput
                  value={set.completed ? String(set.reps ?? '') : draft.reps}
                  onChangeText={(reps) => editDraft(focused, set, { reps })}
                  editable={!set.completed}
                  keyboardType="number-pad"
                  placeholder="-"
                  placeholderTextColor={colors.inputPlaceholder}
                  style={inputStyle}
                />
                <TouchableOpacity
                  onPress={() => void toggleSet(focused, set)}
                  disabled={savingId !== null}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: set.completed, disabled: savingId !== null }}
                  accessibilityLabel={t.wk_live_done}
                  style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name={set.completed ? 'checkmark-circle' : 'checkmark-circle-outline'} size={32} color={set.completed ? colors.success : colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => confirmDeleteSet(set)}
                  accessibilityRole="button"
                  accessibilityLabel={t.wkf_delete_set_label}
                  style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="close-circle-outline" size={20} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                </TouchableOpacity>
              </View>
              {isRecord && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1], marginLeft: 26 + spacing[2], marginTop: spacing[1] }}>
                  <Ionicons name="trophy" size={12} color={colors.warning} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                  <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.warning }}>{t.wk_live_record}</Text>
                </View>
              )}
              </View>
            )
          })}

          {focused.exercise && (
            <TouchableOpacity onPress={() => onAddSet(focused.exercise!)} accessibilityRole="button" accessibilityLabel={t.wk_add_set} style={{ alignSelf: 'flex-start', minHeight: MIN_TOUCH, justifyContent: 'center' }}>
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.workout }}>+ Set</Text>
            </TouchableOpacity>
          )}
          {hintError && <Text accessibilityRole="alert" style={{ fontSize: fontSize.sm, color: colors.danger }}>{hintError}</Text>}
          {focused.exercise && (
            <ProgressionHint exercise={focused.exercise} userId={userId} excludeWorkoutId={workout.id} onApply={(n, reps, kg) => void applyHint(focused, n, reps, kg)} />
          )}
        </View>
      ) : (
        <Text style={{ fontSize: fontSize.sm, color: colors.success, textAlign: 'center', paddingVertical: spacing[3] }}>{t.wk_live_all_done}</Text>
      )}

      {upcoming.length > 0 && (
        <>
          <Text accessibilityRole="header" style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textMuted, marginBottom: spacing[1] }}>{t.wk_live_next}</Text>
          {upcoming.map((g) => groupRow(g, false))}
        </>
      )}
      {finished.length > 0 && (
        <>
          <Text accessibilityRole="header" style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textMuted, marginTop: spacing[3], marginBottom: spacing[1] }}>{t.wk_live_done}</Text>
          {finished.map((g) => groupRow(g, true))}
        </>
      )}
    </View>
  )
}
