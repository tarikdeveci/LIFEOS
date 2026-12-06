import { View, Text } from 'react-native'
import { BottomSheet } from '@/src/components/ui/BottomSheet'
import { Input } from '@/src/components/ui/Input'
import { Button } from '@/src/components/ui/Button'
import { AmountField } from '@/src/components/nutrition/AmountField'
import type { EditMeal } from '@/src/hooks/useEditMeal'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

interface EditMealSheetProps {
  edit: EditMeal
}

/** Kaydedilmiş öğünü düzenleme sayfası: metin, yeniden hesaplama, gramaj ve onaylar. */
export function EditMealSheet({ edit }: EditMealSheetProps) {
  const { colors } = useTheme()
  const { t } = useLang()

  return (
    <BottomSheet
      visible={!!edit.editingMeal}
      onClose={edit.closeEditMeal}
      title={t.nut_edit_meal_title}
      scrollable
    >
      <View style={{ gap: spacing[4] }}>
        <Input
          label={t.nut_meal_text_label}
          value={edit.editRawInput}
          onChangeText={edit.setEditRawInput}
          placeholder={t.nut_meal_text_ph}
          multiline
          numberOfLines={3}
          style={{ minHeight: 80, textAlignVertical: 'top' }}
        />

        <Button tone="nutrition"
          label={edit.editLoading ? t.nut_recalc_loading : t.nut_recalc}
          onPress={() => void edit.handleReparseEditMeal()}
          loading={edit.editLoading}
          variant="secondary"
          fullWidth
        />

        <View style={{ gap: spacing[2] }}>
          {edit.editItems.map((item, index) => (
            <View key={`${item.name}-${index}`} style={{ paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary, marginBottom: spacing[2] }}>{item.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[3] }}>
                <AmountField
                  value={item.amount}
                  unit={item.unit}
                  onCommit={(amount) => edit.updateEditItemAmount(index, amount)}
                />
                <Text style={{ fontSize: fontSize.sm, color: colors.warning }}>{Math.round(item.calories)} kcal</Text>
              </View>
              {item.calories_min !== undefined && item.calories_max !== undefined && (
                <Text style={{ marginTop: spacing[1], fontSize: fontSize.xs, color: colors.textMuted }}>
                  {item.calories_min}-{item.calories_max} kcal {item.source === 'corpus' ? `· USDA${item.source_label ? ': ' + item.source_label : ''}` : ''}
                </Text>
              )}
              {item.disposition === 'confirm' && !edit.editApprovals[index] && (
                <Button size="sm" variant="secondary" tone="nutrition" label={t.nut_approve_match} onPress={() => edit.approveEditItem(index)} style={{ marginTop: spacing[2] }} />
              )}
            </View>
          ))}
        </View>

        <Button tone="nutrition"
          label={edit.editLoading ? t.nut_save_changes_loading : t.nut_save_changes}
          onPress={() => void edit.handleSaveMealEdit()}
          loading={edit.editLoading}
          disabled={edit.editItems.length === 0 || edit.editApprovals.some((approved) => !approved)}
          fullWidth
        />
      </View>
    </BottomSheet>
  )
}
