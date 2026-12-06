import { View, Text } from 'react-native'
import type { MealItem } from '@lifeos/shared'
import { ParsedItemRow } from '@/src/components/nutrition/ParsedItemRow'
import { MealQuestionCard } from '@/src/components/nutrition/MealQuestionCard'
import { SaveRecipeBox } from '@/src/components/nutrition/SaveRecipeBox'
import { questionKey, type MealDraft } from '@/src/hooks/useMealDraft'
import type { SaveRecipe } from '@/src/hooks/useSaveRecipe'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, tintOf } from '@/src/theme/tokens'

interface ParsedItemsPreviewProps {
  items: MealItem[]
  draft: MealDraft
  recipe: SaveRecipe
}

/** Kaydetmeden önce çözümlenen kalemler, hattın soruları, toplam kalori ve tarif kaydı. */
export function ParsedItemsPreview({ items, draft, recipe }: ParsedItemsPreviewProps) {
  const { colors } = useTheme()
  const { t } = useLang()

  return (
    <View style={{ gap: spacing[2] }}>
      {draft.aiDegraded && (
        <View style={{ padding: spacing[3], borderRadius: radius.lg, backgroundColor: tintOf(colors, colors.warning) }}>
          <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary }}>
            {draft.aiDegraded === 'budget' ? t.nut_ai_budget : t.nut_ai_down}
          </Text>
        </View>
      )}
      <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{items.length === 1 ? t.nut_nutrient_found_one : `${items.length} ${t.nutr_nutrients_found}`}</Text>
      {items.map((item, i) => (
        <ParsedItemRow
          key={`${item.name}-${i}`}
          item={item}
          approved={!!draft.itemApprovals[i]}
          feedbackSent={!!draft.feedbackSent[i]}
          feedbackOpen={draft.feedbackFor === i}
          onAmountChange={(amount) => draft.updateItemAmount(i, amount)}
          onApprove={() => draft.approveItem(i)}
          onOpenFeedback={() => draft.setFeedbackFor(i)}
          onCloseFeedback={() => draft.setFeedbackFor(null)}
          onSendFeedback={(kind) => void draft.sendItemFeedback(i, item, kind)}
        />
      ))}

      {draft.parsedQuestions.length > 0 && (
        <View style={{ gap: spacing[2], marginTop: spacing[2] }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
            {t.nut_unsure_items.replace('{n}', String(draft.parsedQuestions.length))}
          </Text>
          {draft.parsedQuestions.map((question, questionIndex) => {
            const key = questionKey(question)
            return (
              <MealQuestionCard
                key={key}
                question={question}
                amountDraft={draft.amountDrafts[key] ?? ''}
                onAmountDraftChange={(value) => draft.setAmountDraft(key, value)}
                onPickChoice={(choice) => void draft.handleQuestionChoice(questionIndex, question, choice)}
                onSubmitAmount={() => void draft.handleQuestionAmount(questionIndex, question)}
                onSkip={() => draft.dismissQuestion(questionIndex, key)}
              />
            )
          })}
        </View>
      )}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing[2] }}>
        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: colors.textPrimary }}>{t.nutr_total}</Text>
        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: colors.warning }}>
          {items.reduce((s, i) => s + i.calories, 0)} kcal
        </Text>
      </View>

      <SaveRecipeBox recipe={recipe} />
    </View>
  )
}
