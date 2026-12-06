import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { isExerciseAvailable } from '@lifeos/shared'
import type { EquipmentKey, ProgramEquipmentFit, WorkoutProgram } from '@lifeos/shared'
import { useTheme } from '../../contexts/ThemeContext'
import { useLang } from '../../contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '../../theme/tokens'
import { Button } from '../ui/Button'
import { exerciseName } from './labels'
import { activeDays, programDayDisplay } from './programDays'

interface Props {
  /** Detay sayfasında açık olan programın güncel kaydı. */
  program: WorkoutProgram | null
  equipment: EquipmentKey[] | null
  fit: ProgramEquipmentFit | null
  canAdapt: boolean
  /** Şablon değil, kullanıcının kendi programı: hareket eklenir, silinir. */
  isOwnProgram: boolean
  expandedDay: string | null
  onExpandDay: (dayId: string | null) => void
  /** Bugün bitmemiş bir antrenman var: setler onun üstüne eklenir. */
  hasOpenWorkout: boolean
  starting: boolean
  onAdapt: () => void
  onPlan: () => void
  onAddMovement: (dayId: string) => void
  onRemoveExercise: (rowId: string) => void
  /** Kendi programında hareket satırına dokunmak: set, tekrar, dinlenme ve sıra. */
  onEditExercise: (dayId: string, rowId: string) => void
  onEditNames: () => void
  onStartDay: (program: WorkoutProgram, dayId: string) => void
  onDelete: (program: WorkoutProgram) => void
  /** Şablonu kendi programına kopyalar: düzenleme ancak kopyada yapılır. */
  onCopyTemplate: (program: WorkoutProgram) => void
  copying: boolean
}

/** Program detayının ana görünümü: uyarla ve takvime ekle düğmeleri, açılır gün listesi. */
export function ProgramDaysView({
  program, equipment, fit, canAdapt, isOwnProgram, expandedDay, onExpandDay, hasOpenWorkout, starting,
  onAdapt, onPlan, onAddMovement, onRemoveExercise, onEditExercise, onEditNames, onStartDay, onDelete, onCopyTemplate, copying,
}: Props) {
  const { colors } = useTheme()
  const { t, lang } = useLang()

  return (
    <View style={{ gap: spacing[2] }}>
      {/* Yalnızca gerçekten uyarlanacak bir şey varken: tamamı uygun
          programda düğme göstermek "bir şey eksik mi" diye düşündürür. */}
      {canAdapt && fit && (
        <TouchableOpacity
          onPress={onAdapt}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], paddingVertical: spacing[3], borderRadius: radius.lg, backgroundColor: tintOf(colors, colors.warning), borderWidth: 1, borderColor: colors.border }}
        >
          <Ionicons name="construct-outline" size={16} color={colors.warning} />
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.warning }}>
            {t.wk_adapt_btn.replace('{n}', String(fit.total - fit.available))}
          </Text>
        </TouchableOpacity>
      )}

      {activeDays(program).length > 0 && (
        <TouchableOpacity
          onPress={onPlan}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], paddingVertical: spacing[3], borderRadius: radius.lg, backgroundColor: tintOf(colors, colors.workout), borderWidth: 1, borderColor: colors.border, marginBottom: spacing[1] }}
        >
          <Ionicons name="calendar-outline" size={16} color={colors.workout} />
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.workout }}>
            {t.wk_add_to_calendar}
          </Text>
        </TouchableOpacity>
      )}

      {!isOwnProgram && program && (
        <Button
          tone="workout"
          variant="secondary"
          label={copying ? t.wk_copying : t.wk_copy_to_edit}
          onPress={() => onCopyTemplate(program)}
          loading={copying}
          fullWidth
        />
      )}

      {hasOpenWorkout && (
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing[1] }}>
          {t.wk_open_workout_note}
        </Text>
      )}
      {(program?.days ?? []).filter((d) => !d.is_rest).map((day) => {
        const exercises = [...(day.exercises ?? [])].sort((a, b) => a.order_index - b.order_index)
        const exCount = exercises.length
        const setCount = exercises.reduce((sum, ex) => sum + Math.min(12, Math.max(1, ex.sets ?? 3)), 0)
        const isOpen = expandedDay === day.id
        return (
          <View
            key={day.id}
            style={{ borderRadius: radius.lg, backgroundColor: colors.glassInner, borderWidth: 1, borderColor: isOpen ? colors.workout : colors.border, overflow: 'hidden' }}
          >
            {/* Başlığa dokunmak günü AÇAR, başlatmaz. Eskiden dokunmak
                antrenmanı anında başlatıyordu; programın içinde ne olduğunu
                görmenin hiçbir yolu yoktu. */}
            <TouchableOpacity
              onPress={() => onExpandDay(isOpen ? null : day.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing[3], paddingHorizontal: spacing[3] }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{programDayDisplay(day, program, t, lang)}</Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>
                  {exCount === 0 ? t.wk_no_exercises_defined : t.wk_ex_sets.replace('{e}', String(exCount)).replace('{s}', String(setCount))}
                </Text>
              </View>
              <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
            </TouchableOpacity>

            {isOpen && (
              <View style={{ paddingHorizontal: spacing[3], paddingBottom: spacing[3], gap: spacing[2] }}>
                <View style={{ height: 1, backgroundColor: colors.border }} />
                {exercises.map((ex, i) => {
                  const name = exerciseName(ex.exercise, lang, t)
                  return (
                    <View key={ex.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                      {/* Kendi programında satıra dokunmak hareketi düzenler; şablonda düz satır. */}
                      <TouchableOpacity
                        disabled={!isOwnProgram}
                        onPress={() => onEditExercise(day.id, ex.id)}
                        accessibilityRole={isOwnProgram ? 'button' : undefined}
                        accessibilityLabel={isOwnProgram ? t.ux_wk_edit_ex_label.replace('{name}', name) : undefined}
                        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing[2], minHeight: isOwnProgram ? MIN_TOUCH : undefined }}
                      >
                        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, width: 22 }}>{i + 1}.</Text>
                        <Text style={{ flex: 1, fontSize: fontSize.sm, color: colors.textSecondary }} numberOfLines={1}>{name}</Text>
                        {ex.exercise && !isExerciseAvailable(ex.exercise, equipment) && (
                          <Ionicons name="alert-circle-outline" size={14} color={colors.warning} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                        )}
                        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>
                          {ex.sets}×{ex.reps ?? '-'} · {ex.rest_seconds}{t.coach_rest_sec}
                        </Text>
                        {isOwnProgram && <Ionicons name="create-outline" size={15} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />}
                      </TouchableOpacity>
                      {isOwnProgram && (
                        <TouchableOpacity
                          onPress={() => onRemoveExercise(ex.id)}
                          style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
                          accessibilityRole="button"
                          accessibilityLabel={t.ux_wk_remove_ex.replace('{name}', name)}
                        >
                          <Ionicons name="close-circle" size={20} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                        </TouchableOpacity>
                      )}
                    </View>
                  )
                })}

                {exCount === 0 && (
                  <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>
                    {isOwnProgram ? t.wk_own_day_empty : t.wk_day_empty}
                  </Text>
                )}

                {/* Global template'ler düzenlenemez (RLS zaten engeller); düğme
                    yalnızca kullanıcının kendi programında görünür. */}
                {isOwnProgram && (
                  <TouchableOpacity
                    onPress={() => onAddMovement(day.id)}
                    accessibilityRole="button"
                    style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[1], minHeight: MIN_TOUCH, borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.borderStrong }}
                  >
                    <Ionicons name="add" size={16} color={colors.workout} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                    <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.workout }}>{t.wk_add_movement}</Text>
                  </TouchableOpacity>
                )}

                {exCount > 0 && (
                  <Button tone="workout"
                    label={starting ? t.wk_starting : t.wk_start_with_day}
                    onPress={() => onStartDay(program as WorkoutProgram, day.id)}
                    loading={starting}
                    fullWidth
                    style={{ marginTop: spacing[1] }}
                  />
                )}
              </View>
            )}
          </View>
        )
      })}

      {isOwnProgram && program && (
        <TouchableOpacity onPress={onEditNames} accessibilityRole="button" style={{ flexDirection: 'row', gap: spacing[2], minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginTop: spacing[2] }}>
          <Ionicons name="create-outline" size={16} color={colors.workout} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.workout }}>{t.ux_wk_edit_names}</Text>
        </TouchableOpacity>
      )}
      {isOwnProgram && program && (
        <TouchableOpacity onPress={() => onDelete(program)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.danger }}>{t.wk_delete_program}</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}
