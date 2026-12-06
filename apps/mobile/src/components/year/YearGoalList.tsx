// Kayıtlı yıl hedefleri ve çeyrekleri. Çeyreğe dokununca tamamlandı olur ya da geri açılır;
// dört çeyrek bitince yıl hedefi kendiliğinden tamamlanır (goalStore reconcile).
import { Alert, Text, TouchableOpacity, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useGoalStore, type Goal } from '@lifeos/shared'
import { supabase } from '@/src/lib/supabase'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { showError } from '@/src/components/ui/Notice'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '@/src/theme/tokens'

interface Props {
  planYear: number
  /** Silme yalnızca Yılını planla ekranında; Hedefler kartında yalnız işaretleme. */
  allowDelete?: boolean
}

/** Planlanan yılın hedefleri (bırakılanlar hariç) ve her birinin çeyrekleri, sırayla. */
export function yearGoalTree(goals: Goal[], planYear: number): Array<{ goal: Goal; quarters: Goal[] }> {
  return goals
    .filter((g) => g.horizon === 'year' && g.period_start === `${planYear}-01-01` && g.status !== 'dropped')
    .map((goal) => ({
      goal,
      quarters: goals
        .filter((q) => q.parent_id === goal.id && q.horizon === 'quarter' && q.status !== 'dropped')
        .sort((a, b) => a.period_start.localeCompare(b.period_start)),
    }))
}

function quarterIndex(periodStart: string): number {
  return Math.floor((Number(periodStart.slice(5, 7)) - 1) / 3) + 1
}

export function YearGoalList({ planYear, allowDelete = false }: Props) {
  const { colors } = useTheme()
  const { t } = useLang()
  const { goals, editGoal, removeGoal } = useGoalStore()
  const tree = yearGoalTree(goals, planYear)
  if (tree.length === 0) return null

  async function toggle(quarter: Goal) {
    try {
      await editGoal(supabase, quarter.id, { status: quarter.status === 'done' ? 'active' : 'done' })
    } catch {
      showError(t.year_quarter_save_error)
    }
  }

  function confirmDelete(goal: Goal, quarters: Goal[]) {
    Alert.alert(t.year_goal_delete_confirm, goal.title, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: async () => {
          try {
            // Çeyrekler önce: üst hedef silinince bağı kopar, öksüz kalırlar.
            for (const q of quarters) await removeGoal(supabase, q.id)
            await removeGoal(supabase, goal.id)
          } catch {
            showError(t.year_goal_delete_error)
          }
        },
      },
    ])
  }

  return (
    <View style={{ gap: spacing[3] }}>
      {tree.map(({ goal, quarters }) => (
        <View key={goal.id} style={{ gap: spacing[1] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
            {goal.status === 'done' ? <Ionicons name="checkmark-circle" size={18} color={colors.success} /> : null}
            <Text style={{ flex: 1, fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{goal.title}</Text>
            {allowDelete ? (
              <TouchableOpacity
                onPress={() => confirmDelete(goal, quarters)}
                accessibilityRole="button"
                accessibilityLabel={t.year_goal_delete.replace('{name}', goal.title)}
                style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>
          {quarters.map((q) => {
            const done = q.status === 'done'
            const name = `${t.year_quarter.replace('{n}', String(quarterIndex(q.period_start)))}: ${q.title}`
            return (
              <TouchableOpacity
                key={q.id}
                onPress={() => void toggle(q)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={(done ? t.year_quarter_untoggle : t.year_quarter_toggle).replace('{name}', name)}
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: spacing[2], minHeight: MIN_TOUCH,
                  paddingHorizontal: spacing[3], borderRadius: radius.md,
                  backgroundColor: done ? tintOf(colors, colors.success) : colors.glassInner,
                }}
              >
                <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={done ? colors.success : colors.textMuted} />
                <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.semibold, color: colors.textMuted, width: 64 }}>
                  {t.year_quarter.replace('{n}', String(quarterIndex(q.period_start)))}
                </Text>
                <Text style={{ flex: 1, fontSize: fontSize.sm, color: colors.textPrimary, textDecorationLine: done ? 'line-through' : 'none' }}>
                  {q.title}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>
      ))}
    </View>
  )
}
