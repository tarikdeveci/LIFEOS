import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import type { Meal } from '@lifeos/shared'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useMealTypes } from '@/src/hooks/useMealTypes'
import { fontSize, fontWeight, spacing, MIN_TOUCH } from '@/src/theme/tokens'

interface MealListProps {
  meals: Meal[]
  onDelete: (mealId: string) => void
  onEdit: (meal: Meal) => void
}

/** Günün öğünleri türe göre gruplu; hiç öğün yoksa boş durum. */
export function MealList({ meals, onDelete, onEdit }: MealListProps) {
  const { colors } = useTheme()
  const { t } = useLang()
  const mealTypes = useMealTypes()

  return (
    <>
      {mealTypes.map(({ key, label }) => {
        const typeMeals = meals.filter((m) => m.meal_type === key)
        if (typeMeals.length === 0) return null
        return (
          <View key={key} style={{ marginBottom: spacing[4] }}>
            <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textMuted, marginBottom: spacing[2] }}>{label}</Text>
            {typeMeals.map((meal) => (
              <GlassCard key={meal.id} padding={spacing[4]} style={{ marginBottom: spacing[2] }} noShadow>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.base, color: colors.textSecondary, marginBottom: spacing[1] }} numberOfLines={2}>{meal.raw_input}</Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.textMuted }}>
                      {meal.total_calories} kcal · {t.nut_macro_p}:{meal.total_protein}g · {t.nut_macro_c}:{meal.total_carbs}g · {t.nut_macro_f}:{meal.total_fat}g
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => onDelete(meal.id)} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={t.nut_del_meal_a11y}>
                    <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => onEdit(meal)} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={t.nut_edit_meal_a11y}>
                    <Ionicons name="create-outline" size={16} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            ))}
          </View>
        )
      })}

      {meals.length === 0 && (
        <View style={{ paddingTop: spacing[8], alignItems: 'center', gap: spacing[3] }}>
          <Ionicons name="restaurant-outline" size={48} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
          <Text style={{ fontSize: fontSize.base, color: colors.textMuted }}>{t.nutr_no_meals}</Text>
        </View>
      )}
    </>
  )
}
