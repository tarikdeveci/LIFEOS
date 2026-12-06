// Gelecek yılın hedefleri: kayıtlılar çeyrekleriyle, boş yer kaldıysa yeni hedef formu.
// Elle bölmek ücretsiz; "AI ile çeyreklere böl" Pro.
import { Text, View } from 'react-native'
import { MAX_YEAR_GOALS, useGoalStore } from '@lifeos/shared'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { Button } from '@/src/components/ui/Button'
import { Input } from '@/src/components/ui/Input'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'
import type { Translations } from '@/src/i18n'
import { YearGoalList, yearGoalTree } from './YearGoalList'
import { useYearPlanForm } from './useYearPlanForm'

interface Props {
  userId: string | null
  planYear: number
}

const MONTHS: Array<keyof Translations> = ['year_quarter_months_1', 'year_quarter_months_2', 'year_quarter_months_3', 'year_quarter_months_4']

export function YearGoals({ userId, planYear }: Props) {
  const { colors } = useTheme()
  const { t } = useLang()
  const goals = useGoalStore((s) => s.goals)
  const existing = yearGoalTree(goals, planYear).length
  const slots = MAX_YEAR_GOALS - existing
  const form = useYearPlanForm(userId, planYear, slots)
  const busy = form.busy !== null

  return (
    <View style={{ gap: spacing[3] }}>
      <View>
        <Text accessibilityRole="header" style={{ fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary }}>
          {t.year_goals_title.replace('{year}', String(planYear))}
        </Text>
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1], lineHeight: 20 }}>{t.year_goals_sub}</Text>
      </View>

      {existing > 0 ? (
        <GlassCard padding={spacing[4]}>
          <YearGoalList planYear={planYear} allowDelete />
        </GlassCard>
      ) : null}

      {slots > 0 ? (
        <>
          {form.drafts.map((draft, i) => (
            <GlassCard key={i} padding={spacing[4]} style={{ gap: spacing[2] }}>
              <Input
                label={t.year_goal_label.replace('{n}', String(existing + i + 1))}
                placeholder={t.year_goal_placeholder}
                value={draft.title}
                onChangeText={(v) => form.setTitle(i, v)}
                maxLength={200}
                editable={!busy}
              />
              {draft.quarters.map((q, qi) => (
                <Input
                  key={qi}
                  label={`${t.year_quarter.replace('{n}', String(qi + 1))} · ${t[MONTHS[qi] ?? 'year_quarter_months_1']}`}
                  value={q}
                  onChangeText={(v) => form.setQuarter(i, qi, v)}
                  maxLength={200}
                  editable={!busy}
                />
              ))}
            </GlassCard>
          ))}
          {form.canAdd ? (
            <Button label={t.year_goal_add} icon="add" variant="ghost" onPress={form.addDraft} disabled={busy} fullWidth />
          ) : null}
          {form.error ? <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>{form.error}</Text> : null}
          <Button
            label={t.year_split_ai}
            icon="sparkles-outline"
            variant="secondary"
            tone="plan"
            onPress={() => void form.split()}
            loading={form.busy === 'split'}
            disabled={busy}
            fullWidth
          />
          <Button
            label={t.year_save}
            tone="plan"
            onPress={() => void form.save()}
            loading={form.busy === 'save'}
            disabled={busy || !userId}
            fullWidth
          />
        </>
      ) : null}
    </View>
  )
}
