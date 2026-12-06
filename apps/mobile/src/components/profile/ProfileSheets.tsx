import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { BODY_LIMITS, birthYearLimits, caloriesFromMacros, parseBodyMetrics } from '@lifeos/shared'
import { DISPLAY_NAME_MAX, updateDisplayName } from '@lifeos/shared/supabase'
import type { BodyMetricField, BodyMetrics, FitnessGoal, Gender } from '@lifeos/shared'
import { Input } from '@/src/components/ui/Input'
import { Button } from '@/src/components/ui/Button'
import { BottomSheet } from '@/src/components/ui/BottomSheet'
import { supabase } from '@/src/lib/supabase'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, tintOf, MIN_TOUCH, hitSlopFor } from '@/src/theme/tokens'

// Profil ekranının düzenleme sheet'leri; profile.tsx 500 satırın altında kalsın diye ayrı dosya.
// İkisi de kendi taslağında çalışır: Kaydet başarılı olmadan ekrandaki değerler değişmez,
// kapatmak taslağı atar.

export interface ProfileState {
  displayName: string; email: string
  height: string; weight: string; birthYear: string
  /** null: kullanıcı seçmedi; kayda yazılmaz, ekranda "Seçilmedi" görünür. */
  gender: Gender | null
  fitnessGoal: FitnessGoal | null; activityLevel: string
}

export interface NutritionState {
  calories: string; protein: string; carbs: string; fat: string; fiber: string
}

/** Taslaktaki makro gramları; önizleme ve kayıt aynı kuralı kullanır (boş ya da geçersiz alan 0). */
export function nutritionDraftGrams(draft: NutritionState): { protein_g: number; carbs_g: number; fat_g: number; calories: number } {
  const grams = (text: string) => { const n = parseFloat(text); return Number.isFinite(n) && n >= 0 ? n : 0 }
  const protein_g = grams(draft.protein)
  const carbs_g = grams(draft.carbs)
  const fat_g = grams(draft.fat)
  return { protein_g, carbs_g, fat_g, calories: caloriesFromMacros(protein_g, carbs_g, fat_g) }
}

interface PhysicalInfoSheetProps {
  visible: boolean
  onClose: () => void
  profile: ProfileState
  goals: { key: FitnessGoal; label: string; icon: string }[]
  levels: { key: string; label: string; sub: string }[]
  saving: boolean
  /** Başarılıysa true döner; false dönerse sheet açık kalır ve kayıt hatası gösterilir. */
  onSave: (draft: ProfileState, metrics: BodyMetrics) => Promise<boolean>
}

function SaveError({ text }: { text: string }) {
  const { colors } = useTheme()
  return <Text accessibilityLiveRegion="polite" style={{ fontSize: fontSize.sm, color: colors.danger, textAlign: 'center' }}>{text}</Text>
}

interface NameSheetProps {
  visible: boolean
  onClose: () => void
  userId: string | null
  name: string
  /** Kayıt başarılıysa kaydedilen (boşlukları toplanmış) adla çağrılır. */
  onSaved: (name: string) => void
}

/** Görünen ad; kaydı user_profiles'a (kaynak) ve auth metadata'sına (ayna) yazılır. */
export function NameSheet({ visible, onClose, userId, name, onSaved }: NameSheetProps) {
  const { t } = useLang()
  const [draft, setDraft] = useState(name)
  const [empty, setEmpty] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!visible) return
    setDraft(name)
    setEmpty(false)
    setSaveFailed(false)
  }, [visible, name])

  async function handleSave() {
    setSaveFailed(false)
    if (!draft.trim()) { setEmpty(true); return }
    if (!userId || saving) return
    setSaving(true)
    try {
      onSaved(await updateDisplayName(supabase, userId, draft))
    } catch {
      setSaveFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t.acc_name_title}>
      <View style={{ gap: spacing[3] }}>
        <Input
          label={t.acc_name_label} value={draft} maxLength={DISPLAY_NAME_MAX} autoCapitalize="words" autoFocus
          onChangeText={(v) => { setDraft(v); setEmpty(false) }} error={empty ? t.acc_name_required : undefined}
          returnKeyType="done" onSubmitEditing={() => void handleSave()}
        />
        {saveFailed && <SaveError text={t.profile_save_failed} />}
        <Button label={saving ? t.acc_saving : t.acc_save} onPress={() => void handleSave()} loading={saving} fullWidth />
      </View>
    </BottomSheet>
  )
}

export function PhysicalInfoSheet({ visible, onClose, profile, goals, levels, saving, onSave }: PhysicalInfoSheetProps) {
  const { colors } = useTheme()
  const { t } = useLang()
  const [draft, setDraft] = useState(profile)
  const [invalid, setInvalid] = useState<BodyMetricField[]>([])
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    if (!visible) return
    setDraft(profile)
    setInvalid([])
    setSaveFailed(false)
  }, [visible, profile])

  function editMetric(field: BodyMetricField, value: string) {
    setDraft((d) => ({ ...d, [field]: value }))
    setInvalid((list) => list.filter((f) => f !== field))
  }

  function metricError(field: BodyMetricField, text: string, limits: { min: number; max: number }) {
    if (!invalid.includes(field)) return undefined
    return text.replace('{min}', String(limits.min)).replace('{max}', String(limits.max))
  }

  async function handleSave() {
    const { values, invalid: bad } = parseBodyMetrics(draft)
    setInvalid(bad)
    setSaveFailed(false)
    if (bad.length > 0) return
    if (!(await onSave(draft, values))) setSaveFailed(true)
  }

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t.acc_physical_info} scrollable>
      <View style={{ gap: spacing[3] }}>
        <View style={{ flexDirection: 'row', gap: spacing[3] }}>
          <Input label={t.acc_height_cm} value={draft.height} onChangeText={(v) => editMetric('height', v)} error={metricError('height', t.profile_err_height, BODY_LIMITS.heightCm)} keyboardType="decimal-pad" placeholder="175" containerStyle={{ flex: 1 }} returnKeyType="next" />
          <Input label={t.acc_weight_kg} value={draft.weight} onChangeText={(v) => editMetric('weight', v)} error={metricError('weight', t.profile_err_weight, BODY_LIMITS.weightKg)} keyboardType="decimal-pad" placeholder="75" containerStyle={{ flex: 1 }} returnKeyType="next" />
        </View>
        <Input label={t.acc_birth_year_label} value={draft.birthYear} onChangeText={(v) => editMetric('birthYear', v)} error={metricError('birthYear', t.profile_err_birth_year, birthYearLimits())} keyboardType="number-pad" placeholder="1995" maxLength={4} returnKeyType="done" />

        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary, marginTop: spacing[2] }}>{t.acc_gender_label}</Text>
        <View style={{ flexDirection: 'row', gap: spacing[2] }}>
          {(['male', 'female'] as const).map((gender) => (
            <TouchableOpacity
              key={gender}
              onPress={() => setDraft((p) => ({ ...p, gender }))}
              accessibilityRole="button"
              accessibilityState={{ selected: draft.gender === gender }}
              style={{ flex: 1, minHeight: MIN_TOUCH, justifyContent: 'center', paddingVertical: spacing[3], borderRadius: radius.lg, alignItems: 'center', backgroundColor: draft.gender === gender ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: draft.gender === gender ? tintOf(colors, colors.accent) : colors.border }}
            >
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: draft.gender === gender ? colors.accent : colors.textMuted }}>
                {gender === 'female' ? t.profile_gender_female : t.profile_gender_male}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary, marginTop: spacing[2] }}>{t.acc_goal_label}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
          {goals.map((g) => (
            <TouchableOpacity key={g.key} onPress={() => setDraft((p) => ({ ...p, fitnessGoal: g.key }))}
              accessibilityRole="button" accessibilityState={{ selected: draft.fitnessGoal === g.key }}
              style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: radius.lg, backgroundColor: draft.fitnessGoal === g.key ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: draft.fitnessGoal === g.key ? tintOf(colors, colors.accent) : colors.border }}>
              <Ionicons name={g.icon as never} size={14} color={draft.fitnessGoal === g.key ? colors.accent : colors.textMuted} />
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: draft.fitnessGoal === g.key ? colors.accent : colors.textMuted }}>{g.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary, marginTop: spacing[2] }}>{t.acc_activity_label}</Text>
        <View style={{ gap: spacing[2] }}>
          {levels.map((a) => (
            <TouchableOpacity key={a.key} onPress={() => setDraft((p) => ({ ...p, activityLevel: a.key }))}
              accessibilityRole="button" accessibilityState={{ selected: draft.activityLevel === a.key }}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing[4], borderRadius: radius.lg, backgroundColor: draft.activityLevel === a.key ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: draft.activityLevel === a.key ? tintOf(colors, colors.accent) : colors.border }}>
              <View>
                <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.textPrimary }}>{a.label}</Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{a.sub}</Text>
              </View>
              {draft.activityLevel === a.key && <Ionicons name="checkmark-circle" size={20} color={colors.accent} />}
            </TouchableOpacity>
          ))}
        </View>

        {saveFailed && <SaveError text={t.profile_save_failed} />}
        <Button label={saving ? t.acc_saving : t.acc_save} onPress={() => void handleSave()} loading={saving} fullWidth style={{ marginTop: spacing[3] }} />
      </View>
    </BottomSheet>
  )
}

interface NutritionTargetsSheetProps {
  visible: boolean
  onClose: () => void
  nutrition: NutritionState
  saving: boolean
  /** Fiziksel bilgilerden öneri üretir; eksik bilgi varsa null döner. */
  onCalculate: () => NutritionState | null
  onOpenUrl: (url: string) => Promise<void>
  /** Başarılıysa true döner; false dönerse sheet açık kalır ve kayıt hatası gösterilir. */
  onSave: (draft: NutritionState) => Promise<boolean>
}

export function NutritionTargetsSheet({ visible, onClose, nutrition, saving, onCalculate, onOpenUrl, onSave }: NutritionTargetsSheetProps) {
  const { colors } = useTheme()
  const { t } = useLang()
  const [draft, setDraft] = useState(nutrition)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    if (!visible) return
    setDraft(nutrition)
    setSaveFailed(false)
  }, [visible, nutrition])

  function handleCalculate() {
    const suggested = onCalculate()
    if (suggested) setDraft(suggested)
  }

  async function handleSave() {
    setSaveFailed(false)
    if (!(await onSave(draft))) setSaveFailed(true)
  }

  const draftCalories = nutritionDraftGrams(draft).calories

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t.acc_nutrition_goals} scrollable>
      <View style={{ gap: spacing[3] }}>
        <View style={{ padding: spacing[3], borderRadius: radius.lg, backgroundColor: tintOf(colors, colors.accent), borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary, lineHeight: 20 }}>
            {t.acc_nutrition_calc_desc}
          </Text>
        </View>
        <Button label={t.acc_auto_calculate} onPress={handleCalculate} variant="secondary" fullWidth />

        {/* Kaynak / citation, App Store Guideline 1.4.1 (sağlık bilgisi kaynağı) */}
        <View style={{ padding: spacing[3], borderRadius: radius.lg, backgroundColor: colors.glassInner, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, lineHeight: 18 }}>
            {t.acc_nutrition_info}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[4], marginTop: spacing[2] }}>
            <TouchableOpacity accessibilityRole="link" hitSlop={hitSlopFor(80, 18)} onPress={() => void onOpenUrl('https://en.wikipedia.org/wiki/Harris%E2%80%93Benedict_equation')}>
              <Text style={{ fontSize: fontSize.sm, color: colors.accent, textDecorationLine: 'underline' }}>
                {t.acc_source_harris}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="link" hitSlop={hitSlopFor(80, 18)} onPress={() => void onOpenUrl('https://en.wikipedia.org/wiki/Atwater_system')}>
              <Text style={{ fontSize: fontSize.sm, color: colors.accent, textDecorationLine: 'underline' }}>
                {t.acc_atwater}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing[3] }}>
          <Input label={t.acc_protein_g} value={draft.protein} onChangeText={(v) => setDraft((n) => ({ ...n, protein: v }))} keyboardType="number-pad" placeholder="150" containerStyle={{ flex: 1 }} returnKeyType="next" />
          <Input label={t.acc_carbs_g} value={draft.carbs} onChangeText={(v) => setDraft((n) => ({ ...n, carbs: v }))} keyboardType="number-pad" placeholder="250" containerStyle={{ flex: 1 }} returnKeyType="next" />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing[3] }}>
          <Input label={t.acc_fat_g} value={draft.fat} onChangeText={(v) => setDraft((n) => ({ ...n, fat: v }))} keyboardType="number-pad" placeholder="70" containerStyle={{ flex: 1 }} returnKeyType="next" />
          <Input label={t.acc_fiber_g} value={draft.fiber} onChangeText={(v) => setDraft((n) => ({ ...n, fiber: v }))} keyboardType="number-pad" placeholder="30" containerStyle={{ flex: 1 }} returnKeyType="done" />
        </View>
        {/* Kalori elle girilmez: makrolardan gelir, tek doğruluk kaynağı makrolardır (#11). */}
        <View
          accessible
          accessibilityLabel={`${t.acc_daily_calories_kcal}: ${draftCalories}. ${t.ux_calories_from_macros}`}
          style={{ padding: spacing[3], borderRadius: radius.lg, backgroundColor: colors.glassInner, borderWidth: 1, borderColor: colors.border }}
        >
          <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary }}>{t.acc_daily_calories_kcal}</Text>
          <Text style={{ fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.textPrimary, marginTop: spacing[1] }}>{draftCalories} kcal</Text>
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{t.ux_calories_from_macros}</Text>
        </View>
        {saveFailed && <SaveError text={t.profile_save_failed} />}
        <Button label={saving ? t.acc_saving : t.acc_save} onPress={() => void handleSave()} loading={saving} disabled={draftCalories <= 0} fullWidth style={{ marginTop: spacing[3] }} />
      </View>
    </BottomSheet>
  )
}
