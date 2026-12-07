import { useEffect } from 'react'
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { calculateWsjf, DEFAULT_WSJF_SCORES, wsjfToPriorityLabel } from '@lifeos/shared'
import { Button } from '@/src/components/ui/Button'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useCountUp } from '@/src/hooks/useCountUp'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '@/src/theme/tokens'

export interface StepScores { value: number; urgency: number; effort: number }
type ScoreKey = keyof StepScores

/** Risk ve sürtünme tanıtımda sorulmaz, varsayılanla girer; görev ekranında değiştirilebilir. */
export function stepScore(s: StepScores): number {
  return calculateWsjf({
    value_score: s.value, urgency_score: s.urgency, effort_score: s.effort,
    risk_score: DEFAULT_WSJF_SCORES.risk_score, friction_score: DEFAULT_WSJF_SCORES.friction_score,
  })
}

const MIN_SCORE = stepScore({ value: 1, urgency: 1, effort: 5 })
const MAX_SCORE = stepScore({ value: 5, urgency: 5, effort: 1 })

interface Props {
  title: string
  onTitle: (title: string) => void
  scores: StepScores
  onScore: (key: ScoreKey, value: number) => void
  saving: boolean
  error: string | null
  onSubmit: () => void
}

/**
 * Tanıtımın değer anı: kullanıcı kendi işini yazar, üç soruya dokunur, öncelik
 * skoru gözünün önünde değişir. Görevler ekranındaki aynı WSJF hesabı.
 */
export function TaskStep({ title, onTitle, scores, onScore, saving, error, onSubmit }: Props) {
  const { colors } = useTheme()
  const { t } = useLang()
  const score = stepScore(scores)
  const shown = useCountUp(score)
  const level = wsjfToPriorityLabel(score)
  const verdict = level === 'critical' ? t.onb_verdict_now : level === 'low' ? t.onb_verdict_later : t.onb_verdict_soon

  const reduceMotion = useReducedMotion()
  const pct = (score - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)
  const fill = useSharedValue(reduceMotion ? pct : 0)
  useEffect(() => {
    fill.value = reduceMotion ? pct : withTiming(pct, { duration: 450, easing: Easing.out(Easing.cubic) })
  }, [pct, reduceMotion, fill])
  const fillStyle = useAnimatedStyle(() => ({ width: `${Math.max(0.04, fill.value) * 100}%` }))

  const rows: { key: ScoreKey; label: string; hint: string }[] = [
    { key: 'value', label: t.onb_value, hint: t.onb_value_hint },
    { key: 'urgency', label: t.onb_urgency, hint: t.onb_urgency_hint },
    { key: 'effort', label: t.onb_effort, hint: t.onb_effort_hint },
  ]

  return (
    <View style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: spacing[6], paddingTop: spacing[6], paddingBottom: spacing[6] }}>
        <Text style={{ fontSize: fontSize.base, color: colors.textMuted }}>{t.onb_task_question}</Text>
        <TextInput
          value={title}
          onChangeText={onTitle}
          placeholder={t.onb_task_placeholder}
          placeholderTextColor={colors.textSubtle}
          autoFocus
          maxLength={200}
          returnKeyType="done"
          submitBehavior="blurAndSubmit"
          accessibilityLabel={t.onb_task_question}
          style={{
            marginTop: spacing[2], paddingVertical: spacing[2], fontSize: fontSize['3xl'], fontWeight: fontWeight.bold,
            color: colors.textPrimary, borderBottomWidth: 2, borderBottomColor: title ? colors.ink : colors.border,
          }}
        />

        <View style={{ marginTop: spacing[6], gap: spacing[3] }}>
          {rows.map((row) => (
            <View key={row.key} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{row.label}</Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }} numberOfLines={2}>{row.hint}</Text>
              </View>
              <View style={{ flexDirection: 'row' }} accessibilityRole="radiogroup" accessibilityLabel={row.label}>
                {[1, 2, 3, 4, 5].map((n) => {
                  const on = n <= scores[row.key]
                  return (
                    <Pressable key={n} onPress={() => onScore(row.key, n)} accessibilityRole="radio"
                      accessibilityLabel={`${row.label} ${n}`} accessibilityState={{ selected: n === scores[row.key] }}
                      style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
                      <View style={{
                        width: 22, height: 22, borderRadius: 11, borderWidth: 2,
                        borderColor: on ? colors.domain.tasks : colors.border,
                        backgroundColor: on ? colors.domain.tasks : 'transparent',
                      }} />
                    </Pressable>
                  )
                })}
              </View>
            </View>
          ))}
        </View>

        <View style={{ marginTop: spacing[8], flexDirection: 'row', alignItems: 'flex-end', gap: spacing[4] }}
          accessible accessibilityLabel={`${t.onb_score_label} ${score.toFixed(1)}, ${verdict}`}>
          <Text style={{ fontSize: fontSize.display, lineHeight: fontSize.display + 4, fontWeight: fontWeight.bold, color: colors.textPrimary, fontVariant: ['tabular-nums'], letterSpacing: -2 }}>
            {shown.toFixed(1)}
          </Text>
          <View style={{ paddingBottom: spacing[3], gap: spacing[1] }}>
            <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>{t.onb_score_label}</Text>
            <View style={{ alignSelf: 'flex-start', paddingHorizontal: spacing[2], paddingVertical: spacing[1], borderRadius: radius.xs, backgroundColor: tintOf(colors, colors.domain.tasks) }}>
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.domain.tasks }}>{verdict}</Text>
            </View>
          </View>
        </View>
        <View style={{ marginTop: spacing[3], height: 6, borderRadius: 3, backgroundColor: tintOf(colors, colors.domain.tasks), overflow: 'hidden' }}>
          <Animated.View style={[{ height: 6, borderRadius: 3, backgroundColor: colors.domain.tasks }, fillStyle]} />
        </View>
        <Text style={{ marginTop: spacing[3], fontSize: fontSize.sm, color: colors.textMuted }}>{t.onb_score_explain}</Text>
      </ScrollView>

      <View style={{ paddingHorizontal: spacing[6], gap: spacing[2] }}>
        {error && <Text style={{ fontSize: fontSize.sm, color: colors.danger }} accessibilityLiveRegion="polite">{error}</Text>}
        <Button label={t.onb_place} onPress={onSubmit} loading={saving} disabled={!title.trim()} size="lg" fullWidth />
      </View>
    </View>
  )
}
