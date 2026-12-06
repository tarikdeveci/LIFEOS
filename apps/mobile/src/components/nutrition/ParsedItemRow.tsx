import { View, Text, TouchableOpacity } from 'react-native'
import type { MealItem, NutritionFeedbackKind } from '@lifeos/shared'
import { Button } from '@/src/components/ui/Button'
import { AmountField } from '@/src/components/nutrition/AmountField'
import { portionRungLabel } from '@/src/utils/portionRung'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '@/src/theme/tokens'

interface ParsedItemRowProps {
  item: MealItem
  approved: boolean
  feedbackSent: boolean
  feedbackOpen: boolean
  onAmountChange: (amount: number) => void
  onApprove: () => void
  onOpenFeedback: () => void
  onCloseFeedback: () => void
  onSendFeedback: (kind: NutritionFeedbackKind) => void
}

/** Çözümlenen tek kalem: gramaj, kalori, onay ve "Bu yanlış" bildirimi. */
export function ParsedItemRow({
  item, approved, feedbackSent, feedbackOpen,
  onAmountChange, onApprove, onOpenFeedback, onCloseFeedback, onSendFeedback,
}: ParsedItemRowProps) {
  const { colors } = useTheme()
  const { t } = useLang()
  const feedbackKinds: { kind: NutritionFeedbackKind; label: string }[] = [
    { kind: 'missing_item', label: t.nut_feedback_1 },
    { kind: 'wrong_food', label: t.nut_feedback_2 },
    { kind: 'wrong_portion', label: t.nut_feedback_3 },
    { kind: 'wrong_macros', label: t.nut_feedback_4 },
  ]

  return (
    <View style={{ paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary }}>{item.name}</Text>
      {/* Gramaj kaydetmeden önce düzeltilebilmeli: hattın 200 g
          dediği levreği kaydedip sonra düzenlemeye girmek, yanlış
          sayıyı önce onaylatıp sonra geri almak demek. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing[1] }}>
        <AmountField value={item.amount} unit={item.unit} onCommit={onAmountChange} />
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>{item.calories} kcal</Text>
      </View>
      {item.calories_min !== undefined && item.calories_max !== undefined && (
        <Text style={{ marginTop: spacing[1], fontSize: fontSize.xs, color: colors.textMuted }}>
          {item.calories_min}-{item.calories_max} kcal · {item.source === 'corpus' ? (item.source_label ? t.ux_nut_usda_label.replace('{label}', item.source_label) : t.ux_nut_usda_check) : portionRungLabel(t, item.portion_rung)}
        </Text>
      )}
      {item.disposition === 'confirm' && !approved && (
        <Button size="sm" variant="secondary" tone="nutrition" label={t.nut_approve_match} onPress={onApprove} style={{ marginTop: spacing[2] }} />
      )}
      {item.disposition === 'confirm' && approved && (
        <Text style={{ marginTop: spacing[1], fontSize: fontSize.xs, color: colors.success }}>{t.nut_approved}</Text>
      )}

      {feedbackSent ? (
        <Text style={{ marginTop: spacing[2], fontSize: fontSize.xs, color: colors.success }}>
          {t.nut_reported}
        </Text>
      ) : feedbackOpen ? (
        <View style={{ marginTop: spacing[2], flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
          {feedbackKinds.map(({ kind, label }) => (
            <TouchableOpacity
              key={kind}
              onPress={() => onSendFeedback(kind)}
              accessibilityRole="button"
              style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing[3], borderRadius: radius.full, backgroundColor: tintOf(colors, colors.domain.nutrition), borderWidth: 1, borderColor: colors.border }}
            >
              <Text style={{ fontSize: fontSize.sm, color: colors.domain.nutrition, fontWeight: fontWeight.medium }}>{label}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity onPress={onCloseFeedback} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing[2] }}>
            <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>{t.nut_give_up}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity onPress={onOpenFeedback} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: MIN_TOUCH, justifyContent: 'center' }}>
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>{t.nut_wrong_item_q}</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}
