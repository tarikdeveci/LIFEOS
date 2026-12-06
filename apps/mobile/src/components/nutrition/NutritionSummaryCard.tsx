import { View, Text } from 'react-native'
import type { Meal, MacroSummary, NutritionTarget } from '@lifeos/shared'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { ProgressBar } from '@/src/components/ui/ProgressBar'
import { StatGrid } from '@/src/components/ui/StatCard'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useCalorieBudget } from '@/src/hooks/useCalorieBudget'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

interface NutritionSummaryCardProps {
  meals: Meal[]
  dailySummary: MacroSummary | null
  target: NutritionTarget | null
}

/** Günün makro özeti: dört makro sayı kutusunda, altında hedefe göre ilerleme çubukları. */
export function NutritionSummaryCard({ meals, dailySummary, target }: NutritionSummaryCardProps) {
  const { colors } = useTheme()
  const { t } = useLang()
  const totalCal   = dailySummary?.calories ?? meals.reduce((s, m) => s + (m.total_calories ?? 0), 0)
  const totalProt  = dailySummary?.protein  ?? meals.reduce((s, m) => s + (m.total_protein ?? 0), 0)
  const totalCarbs = dailySummary?.carbs    ?? meals.reduce((s, m) => s + (m.total_carbs ?? 0), 0)
  const totalFat   = dailySummary?.fat      ?? meals.reduce((s, m) => s + (m.total_fat ?? 0), 0)
  const totalFiber = dailySummary?.fiber    ?? meals.reduce((s, m) => s + (m.total_fiber ?? 0), 0)
  // Bugün ekranıyla aynı kalori hedefi (aktif kalori eklenmişse etiketle gösterilir)
  const calorieTarget = useCalorieBudget(target?.calories ?? 0)
  const macros = [
    { label: t.nutr_calories, value: `${totalCal}` },
    { label: t.nutr_protein, value: `${Math.round(totalProt)}g` },
    { label: t.nutr_carbs, value: `${Math.round(totalCarbs)}g` },
    { label: t.nutr_fat, value: `${Math.round(totalFat)}g` },
  ]

  return (
    <GlassCard style={{ marginBottom: spacing[4] }}>
      <Text style={{ fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.textPrimary, marginBottom: spacing[4] }}>{t.today}</Text>

      <View style={{ marginBottom: spacing[4] }}>
        <StatGrid items={macros} />
      </View>

      {/* Progress bars against targets */}
      {target ? (
        <View style={{ gap: spacing[3] }}>
          {(target.calories ?? 0) > 0 && (
            <ProgressBar label={t.nutr_calories} value={totalCal} target={calorieTarget.budget} unit=" kcal" color={colors.domain.nutrition} />
          )}
          {(target.calories ?? 0) > 0 && calorieTarget.bonus > 0 && (
            <Text style={{ fontSize: fontSize.xs, color: colors.success, marginTop: -spacing[1] }}>
              +{calorieTarget.bonus} {t.health_budget_bonus}
            </Text>
          )}
          {(target.protein ?? 0) > 0 && (
            <ProgressBar label={t.nutr_protein} value={totalProt} target={target.protein} color={colors.domain.nutrition} />
          )}
          {(target.carbs ?? 0) > 0 && (
            <ProgressBar label={t.nutr_carbs} value={totalCarbs} target={target.carbs} color={colors.domain.nutrition} />
          )}
          {(target.fat ?? 0) > 0 && (
            <ProgressBar label={t.nutr_fat} value={totalFat} target={target.fat} color={colors.domain.nutrition} />
          )}
          {(target.fiber ?? 0) > 0 && (
            <ProgressBar label={t.nutr_fiber} value={totalFiber} target={target.fiber} color={colors.domain.nutrition} />
          )}
        </View>
      ) : (
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' }}>
          {t.today_set_goals}
        </Text>
      )}
    </GlassCard>
  )
}
