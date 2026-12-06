import { View, Text, TouchableOpacity } from 'react-native'
import type { MealQuestion, QuestionChoice } from '@lifeos/shared'
import { Button } from '@/src/components/ui/Button'
import { Input } from '@/src/components/ui/Input'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '@/src/theme/tokens'

interface MealQuestionCardProps {
  question: MealQuestion
  amountDraft: string
  onAmountDraftChange: (value: string) => void
  onPickChoice: (choice: QuestionChoice) => void
  onSubmitAmount: () => void
  onSkip: () => void
}

/** Hattın emin olamadığı kalem için soru: "hangisi?" seçimi ya da "kaç gram?" girişi. */
export function MealQuestionCard({ question, amountDraft, onAmountDraftChange, onPickChoice, onSubmitAmount, onSkip }: MealQuestionCardProps) {
  const { colors } = useTheme()
  const { t } = useLang()

  return (
    <View style={{ padding: spacing[3], borderRadius: radius.lg, backgroundColor: tintOf(colors, colors.domain.nutrition), borderWidth: 1, borderColor: colors.border, gap: spacing[2] }}>
      <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textPrimary }}>
        {question.kind === 'amount'
          ? t.nut_how_many_grams.replace('{raw}', question.raw).replace('{food}', String(question.food_label ?? question.phrase))
          : t.nut_which_one.replace('{raw}', question.raw)}
      </Text>

      {question.kind === 'choice' && question.choices.map((choice) => (
        <TouchableOpacity
          key={`${choice.source}:${choice.id}`}
          onPress={() => onPickChoice(choice)}
          accessibilityRole="button"
          style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing[3], borderRadius: radius.sm, backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.border }}
        >
          <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary }}>
            {choice.label} · {choice.kcal_per_100g} kcal/100g
          </Text>
        </TouchableOpacity>
      ))}

      {question.kind === 'choice' && question.choices.length === 0 && (
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>{t.nut_food_not_in_db}</Text>
      )}

      {question.kind === 'amount' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
          <Input
            value={amountDraft}
            onChangeText={onAmountDraftChange}
            placeholder={t.nut_grams_ph}
            keyboardType="decimal-pad"
            containerStyle={{ flex: 1 }}
          />
          <Button size="sm" label={t.nut_add_btn} onPress={onSubmitAmount} />
        </View>
      )}

      <Button size="sm" variant="ghost" label={t.nut_skip} onPress={onSkip} />
    </View>
  )
}
