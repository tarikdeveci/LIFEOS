import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import type { FoodSearchResult } from '@lifeos/shared'
import { useTheme } from '@/src/contexts/ThemeContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '@/src/theme/tokens'

interface FoodChoiceRowProps {
  food: FoodSearchResult
  onPress: () => void
}

/**
 * Arama sonucundaki tek satır. Küratörsüz (USDA) satırlar rozetle ayrılır ki
 * kullanıcı değerin nereden geldiğini görsün.
 */
export function FoodChoiceRow({ food, onPress }: FoodChoiceRowProps) {
  const { colors } = useTheme()
  const isCorpus = food.source === 'corpus'

  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[2], paddingVertical: spacing[3], borderBottomWidth: 1, borderBottomColor: colors.border }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: fontSize.base, color: colors.textSecondary }} numberOfLines={2}>{food.label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginTop: spacing[1] }}>
          <Text style={{ fontSize: fontSize.xs, color: colors.textMuted }}>
            {food.kcal_per_100g} kcal / 100 g
          </Text>
          {isCorpus && (
            <View style={{ paddingHorizontal: spacing[2], paddingVertical: spacing[1], borderRadius: radius.full, backgroundColor: tintOf(colors, colors.warning) }}>
              <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.warning }}>USDA</Text>
            </View>
          )}
        </View>
      </View>
      <Ionicons name="add-circle-outline" size={22} color={colors.domain.nutrition} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
    </TouchableOpacity>
  )
}
