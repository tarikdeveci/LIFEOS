import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Input } from '@/src/components/ui/Input'
import { Button } from '@/src/components/ui/Button'
import type { SaveRecipe } from '@/src/hooks/useSaveRecipe'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH } from '@/src/theme/tokens'

interface SaveRecipeBoxProps {
  recipe: SaveRecipe
}

/**
 * Kendi yaptığın yemeği kişisel veritabanına yaz. Kalemler zaten ekranda;
 * eksik olan tek şey ada ve porsiyona bağlamak.
 */
export function SaveRecipeBox({ recipe }: SaveRecipeBoxProps) {
  const { colors } = useTheme()
  const { t } = useLang()

  if (!recipe.showSaveRecipe) {
    return (
      <TouchableOpacity
        onPress={() => recipe.setShowSaveRecipe(true)}
        accessibilityRole="button"
        style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2] }}
      >
        <Ionicons name="bookmark-outline" size={14} color={colors.domain.nutrition} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.domain.nutrition }}>
          {t.nut_save_as_my_food_btn}
        </Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={{ gap: spacing[3], padding: spacing[3], borderRadius: radius.lg, backgroundColor: colors.glassInner, borderWidth: 1, borderColor: colors.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
          {t.nut_save_as_own_food}
        </Text>
        <TouchableOpacity onPress={() => recipe.setShowSaveRecipe(false)} accessibilityRole="button" accessibilityLabel={t.close} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginRight: -spacing[3] }}>
          <Ionicons name="close" size={16} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>
        {t.nut_recipe_explain}
      </Text>

      <Input
        label={t.nut_recipe_name_label}
        value={recipe.recipeName}
        onChangeText={recipe.setRecipeName}
        placeholder={t.nut_recipe_name_ph}
      />
      <Input
        label={t.nut_recipe_portions_label}
        value={recipe.recipePortions}
        onChangeText={recipe.setRecipePortions}
        keyboardType="decimal-pad"
        placeholder={t.nut_recipe_portions_ph}
      />

      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>{recipe.recipePreview}</Text>

      <Button tone="nutrition"
        label={recipe.savingRecipe ? t.nut_saving_recipe : t.nut_save_recipe}
        onPress={() => void recipe.handleSaveRecipe()}
        loading={recipe.savingRecipe}
        variant="secondary"
        fullWidth
      />
    </View>
  )
}
