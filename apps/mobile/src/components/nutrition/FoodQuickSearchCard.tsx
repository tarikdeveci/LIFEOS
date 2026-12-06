import { View, Text } from 'react-native'
import type { FoodSearchResult } from '@lifeos/shared'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { Input } from '@/src/components/ui/Input'
import { FoodChoiceRow } from '@/src/components/nutrition/FoodChoiceRow'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

interface FoodQuickSearchCardProps {
  query: string
  results: FoodSearchResult[]
  noResults: boolean
  onChangeQuery: (query: string) => void
  onPickFood: (food: FoodSearchResult) => void
}

/** Ekranın üstündeki hızlı besin araması: satıra dokununca öğün ekleme sayfası o besinle açılır. */
export function FoodQuickSearchCard({ query, results, noResults, onChangeQuery, onPickFood }: FoodQuickSearchCardProps) {
  const { colors } = useTheme()
  const { t } = useLang()

  return (
    <GlassCard style={{ marginBottom: spacing[4] }}>
      <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary, marginBottom: spacing[3] }}>{t.nutr_quick_search ?? t.nut_food_search_ph}</Text>
      <Input value={query} onChangeText={onChangeQuery} placeholder={t.nut_search_placeholder} />
      {noResults && (
        <Text accessibilityLiveRegion="polite" style={{ marginTop: spacing[2], fontSize: fontSize.sm, color: colors.textMuted }}>
          {t.nut_search_no_results}
        </Text>
      )}
      {results.length > 0 && (
        <View style={{ marginTop: spacing[3], gap: spacing[1] }}>
          {results.map((food) => (
            <FoodChoiceRow key={`${food.source}-${food.id}`} food={food} onPress={() => onPickFood(food)} />
          ))}
        </View>
      )}
    </GlassCard>
  )
}
