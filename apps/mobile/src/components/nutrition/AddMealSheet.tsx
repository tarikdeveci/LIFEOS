import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { BottomSheet } from '@/src/components/ui/BottomSheet'
import { Input } from '@/src/components/ui/Input'
import { Button } from '@/src/components/ui/Button'
import { FoodChoiceAmount } from '@/src/components/nutrition/FoodChoiceAmount'
import { FoodChoiceRow } from '@/src/components/nutrition/FoodChoiceRow'
import { ManualMacroForm } from '@/src/components/nutrition/ManualMacroForm'
import { ParsedItemsPreview } from '@/src/components/nutrition/ParsedItemsPreview'
import type { AddMeal, AddMode } from '@/src/hooks/useAddMeal'
import { useMealTypes } from '@/src/hooks/useMealTypes'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '@/src/theme/tokens'

interface AddMealSheetProps {
  add: AddMeal
}

/** Öğün ekleme sayfası: tür seçimi, ekleme yolu (metin, arama, elle), önizleme ve kaydet. */
export function AddMealSheet({ add }: AddMealSheetProps) {
  const { colors } = useTheme()
  const { t } = useLang()
  const mealTypes = useMealTypes()
  const { search, draft, recipe } = add
  const modes: { key: AddMode; label: string; icon: 'create-outline' | 'search-outline' | 'calculator-outline' }[] = [
    { key: 'text', label: t.nutr_mode_text, icon: 'create-outline' },
    { key: 'search', label: t.nutr_mode_search, icon: 'search-outline' },
    { key: 'manual', label: t.ux_nutr_mode_manual, icon: 'calculator-outline' },
  ]

  return (
    <BottomSheet
      visible={add.showAdd}
      onClose={add.closeMealSheet}
      title={t.nut_add_meal_title}
      scrollable
    >
      <View style={{ gap: spacing[4] }}>
        <View>
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textMuted, marginBottom: spacing[2] }}>{t.nutr_meal_type}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
            {mealTypes.map(({ key, label }) => (
              <TouchableOpacity key={key} onPress={() => add.setMealType(key)} accessibilityRole="button" accessibilityState={{ selected: add.mealType === key }} style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing[3], borderRadius: radius.md, backgroundColor: add.mealType === key ? tintOf(colors, colors.domain.nutrition) : colors.glassInner, borderWidth: 1, borderColor: add.mealType === key ? tintOf(colors, colors.domain.nutrition) : colors.border }}>
                <Text style={{ fontSize: fontSize.sm, fontWeight: add.mealType === key ? fontWeight.bold : fontWeight.medium, color: add.mealType === key ? colors.domain.nutrition : colors.textMuted }}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Ekleme yolu: serbest metin (çözümleme hattı) ya da listeden seçim.
            Listeden seçim model çağırmaz, bu yüzden ücretsiz planda da açıktır. */}
        <View style={{ flexDirection: 'row', gap: spacing[2], padding: spacing[1], borderRadius: radius.lg, backgroundColor: colors.glassInner, borderWidth: 1, borderColor: colors.border }}>
          {modes.map(({ key, label, icon }) => (
            <TouchableOpacity
              key={key}
              onPress={() => add.setAddMode(key)}
              accessibilityRole="radio"
              accessibilityState={{ selected: add.addMode === key, checked: add.addMode === key }}
              style={{ flex: 1, minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], borderRadius: radius.md, backgroundColor: add.addMode === key ? tintOf(colors, colors.domain.nutrition) : 'transparent' }}
            >
              <Ionicons name={icon} size={15} color={add.addMode === key ? colors.domain.nutrition : colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: add.addMode === key ? colors.domain.nutrition : colors.textMuted }}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {add.addMode === 'text' ? (
          <>
            <Input
              label={t.nutr_what_did_you_eat}
              value={add.rawInput}
              onChangeText={add.setRawInput}
              placeholder={t.nut_meal_text_ph}
              multiline
              numberOfLines={3}
              style={{ minHeight: 80, textAlignVertical: 'top' }}
              autoFocus
            />

            {/* Sonuç geldikten sonra da görünür kalır: çözümleme yanlışsa
                kullanıcı metni düzeltip tekrar çalıştırabilmeli. Buton
                gizlendiğinde tek çıkış yolu modalı kapatmaktı. */}
            <Button tone="nutrition"
              label={draft.parsing ? t.nutr_analyzing : draft.parsedItems ? t.nut_recalc : t.nut_calc}
              onPress={draft.handleParse}
              loading={draft.parsing}
              variant="secondary"
              fullWidth
            />
          </>
        ) : add.addMode === 'manual' ? (
          <ManualMacroForm onAdd={add.handleAddManual} />
        ) : (
          <View style={{ gap: spacing[3] }}>
            <Input
              label={t.nutr_search_food}
              value={search.foodSearch}
              onChangeText={search.handleFoodSearch}
              placeholder={t.nut_search_placeholder}
            />

            {search.pendingChoice ? (
              <FoodChoiceAmount
                key={`${search.pendingChoice.source}-${search.pendingChoice.id}`}
                choice={search.pendingChoice}
                onAdd={add.handleAddChoice}
                onClear={() => search.setPendingChoice(null)}
              />
            ) : search.foodResults.length > 0 ? (
              <View style={{ gap: spacing[1] }}>
                {search.foodResults.map((food) => (
                  <FoodChoiceRow
                    key={`${food.source}-${food.id}`}
                    food={food}
                    onPress={() => search.setPendingChoice(food)}
                  />
                ))}
              </View>
            ) : (
              <Text accessibilityLiveRegion="polite" style={{ fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing[2] }}>
                {search.noFoodResults ? t.nut_search_no_results : t.nutr_search_hint}
              </Text>
            )}
          </View>
        )}

        {draft.parsedItems && (
          <ParsedItemsPreview items={draft.parsedItems} draft={draft} recipe={recipe} />
        )}

        <Button tone="nutrition"
          label={add.adding ? t.nutr_saving : t.nutr_save}
          onPress={add.handleAddMeal}
          loading={add.adding}
          disabled={!add.canSave}
          fullWidth
        />
      </View>
    </BottomSheet>
  )
}
