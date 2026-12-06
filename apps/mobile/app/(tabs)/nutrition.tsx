import { Alert, RefreshControl, ScrollView, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useNutritionStore } from '@lifeos/shared'
import { supabase } from '@/src/lib/supabase'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { ScreenHeader } from '@/src/components/ui/ScreenHeader'
import { AddMealSheet } from '@/src/components/nutrition/AddMealSheet'
import { EditMealSheet } from '@/src/components/nutrition/EditMealSheet'
import { FoodQuickSearchCard } from '@/src/components/nutrition/FoodQuickSearchCard'
import { MealList } from '@/src/components/nutrition/MealList'
import { NutritionSummaryCard } from '@/src/components/nutrition/NutritionSummaryCard'
import { AiChatSheet } from '@/src/components/ai/AiChatSheet'
import { AiHint } from '@/src/components/ai/AiHint'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useAddMeal } from '@/src/hooks/useAddMeal'
import { useAiHint } from '@/src/hooks/useAiHint'
import { useBottomTabPadding } from '@/src/hooks/useBottomTabPadding'
import { useEditMeal } from '@/src/hooks/useEditMeal'
import { useKeyboardScrollIntoView } from '@/src/hooks/useKeyboardScrollIntoView'
import { useNutritionCoach } from '@/src/hooks/useNutritionCoach'
import { useNutritionDay } from '@/src/hooks/useNutritionDay'
import { useProGate } from '@/src/hooks/useProGate'
import { spacing, radius, MIN_TOUCH, tintOf } from '@/src/theme/tokens'

export default function NutritionScreen() {
  const { colors } = useTheme()
  const { t } = useLang()
  const bottomPadding = useBottomTabPadding()
  const scrollRef = useKeyboardScrollIntoView()
  const { meals, target, dailySummary, removeMeal, error: nutritionError } = useNutritionStore()
  const { userId, todayStr, loaded, refreshing, reload, handleRefresh } = useNutritionDay()
  const { isPro, isCheckingPro, requirePro } = useProGate(userId)
  const add = useAddMeal(userId, todayStr)
  const edit = useEditMeal(userId, reload)
  const coach = useNutritionCoach(userId, todayStr, reload, requirePro)

  const todayMeals = meals.filter((m) => m.date === todayStr)
  // Gün boşken tek cümleyle öğün yazmak AI sohbetinin en çok işe yaradığı an.
  const mealHint = useAiHint('nutrition', loaded && !nutritionError && todayMeals.length === 0)

  function openCoach() {
    if (requirePro('nutrition_chat')) coach.setShowChat(true)
  }

  function confirmRemoveMeal(mealId: string) {
    Alert.alert(t.nut_del_meal_title, t.nut_del_meal_msg, [
      { text: t.nut_cancel, style: 'cancel' },
      { text: t.nut_delete, style: 'destructive', onPress: () => void removeMeal(supabase, mealId) },
    ])
  }

  return (
    <ScreenBackground>
      <ScreenHeader
        title={t.nutr_title}
        right={
          <>
            <TouchableOpacity onPress={openCoach} disabled={isCheckingPro} accessibilityRole="button" accessibilityLabel={t.nut_chat_a11y} style={{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.full, backgroundColor: tintOf(colors, colors.domain.nutrition), borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', opacity: isPro ? 1 : 0.55 }}>
              <Ionicons name={isPro ? 'sparkles-outline' : 'lock-closed-outline'} size={18} color={colors.domain.nutrition} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => add.setShowAdd(true)} accessibilityRole="button" accessibilityLabel={t.nut_add_meal_title} style={{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.full, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="add" size={22} color={colors.onInk} />
            </TouchableOpacity>
          </>
        }
      />
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: spacing[5], paddingBottom: bottomPadding }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.domain.nutrition} />}
        showsVerticalScrollIndicator={false}
      >
        {mealHint.visible && (
          <AiHint text={t.ai_hint_nutrition} onClose={mealHint.close} onPress={() => { mealHint.use(); openCoach() }} />
        )}

        <NutritionSummaryCard meals={todayMeals} dailySummary={dailySummary} target={target} />
        <FoodQuickSearchCard
          query={add.search.foodSearch}
          results={add.search.foodResults}
          noResults={add.search.noFoodResults}
          onChangeQuery={add.search.handleFoodSearch}
          onPickFood={add.openManualAdd}
        />
        <MealList meals={todayMeals} onDelete={confirmRemoveMeal} onEdit={edit.openEditMeal} />
      </ScrollView>

      <AddMealSheet add={add} />

      <AiChatSheet
        visible={coach.showChat}
        onClose={() => coach.setShowChat(false)}
        title={t.nut_coach_title}
        accent={colors.domain.nutrition}
        messages={coach.chatMsgs}
        loading={coach.chatLoading}
        input={coach.chatInput}
        onChangeInput={coach.setChatInput}
        onSend={() => { void coach.sendChat(coach.chatInput) }}
        placeholder={t.nut_coach_ph}
        emptyHint={t.nut_coach_hint}
        suggestions={[t.nut_coach_suggest_1, t.nut_coach_suggest_2, t.nut_coach_suggest_3, t.nut_coach_suggest_4]}
        onSuggestionPress={(text) => { void coach.sendChat(text) }}
      />

      <EditMealSheet edit={edit} />
    </ScreenBackground>
  )
}
