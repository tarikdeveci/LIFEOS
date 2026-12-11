import { useEffect, useState, useCallback } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { ageFromBirthYear, birthYearFromPreferences, calculateTDEE, formatWeightKg, normalizeFitnessGoal, normalizeGender, parseDecimal, suggestMacrosFromTDEE, todayDate, useNutritionStore } from '@lifeos/shared'
import type { BodyMetrics, FitnessGoal } from '@lifeos/shared'
import { getDisplayName, getLatestWeightKg, metadataDisplayName, patchProfilePreferences, upsertWeightLog } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { useBottomTabPadding } from '@/src/hooks/useBottomTabPadding'
import { useKeyboardScrollIntoView } from '@/src/hooks/useKeyboardScrollIntoView'
import { useSubscriptionStatus } from '@/src/contexts/SubscriptionContext'
import { useAuth } from '@/src/contexts/AuthContext'
import { useRequireAccount } from '@/src/hooks/useRequireAccount'
import { useSignOut } from '@/src/hooks/useSignOut'
import { AccountCards } from '@/src/components/profile/AccountCards'
import { ScreenHeader } from '@/src/components/ui/ScreenHeader'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { YearReviewRow } from '@/src/components/year/YearReviewRow'
import { HealthSettingsCard } from '@/src/components/health/HealthSettingsCard'
import { HealthCard } from '@/src/components/health/HealthCard'
import { AdaptiveTdeeCard } from '@/src/components/nutrition/AdaptiveTdeeCard'
import { NameSheet, PhysicalInfoSheet, NutritionTargetsSheet, nutritionDraftGrams } from '@/src/components/profile/ProfileSheets'
import type { ProfileState, NutritionState } from '@/src/components/profile/ProfileSheets'
import { useHealthStore } from '@/src/stores/healthStore'
import { Button } from '@/src/components/ui/Button'
import { showError, showNotice } from '@/src/components/ui/Notice'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { PRIVACY_URL } from '@/src/lib/legal'
import { fontSize, fontWeight, spacing, radius, tintOf, hitSlopFor } from '@/src/theme/tokens'

export default function ProfileScreen() {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const bottomPadding = useBottomTabPadding()
  const scrollRef = useKeyboardScrollIntoView()

  const ACTIVITY_LEVELS = [
    { key: 'sedentary', label: t.acc_act_sedentary, sub: t.acc_act_sedentary_sub },
    { key: 'lightly_active', label: t.acc_act_light, sub: t.acc_act_light_sub },
    { key: 'moderately_active', label: t.acc_act_mod, sub: t.acc_act_mod_sub },
    { key: 'very_active', label: t.acc_act_very, sub: t.acc_act_very_sub },
  ]

  const FITNESS_GOALS: { key: FitnessGoal; label: string; icon: string }[] = [
    { key: 'fat_loss', label: t.acc_goal_weight_loss, icon: 'trending-down-outline' },
    { key: 'muscle_gain', label: t.acc_goal_muscle_gain, icon: 'barbell-outline' },
    { key: 'general', label: t.acc_goal_maintenance, icon: 'fitness-outline' },
    { key: 'endurance', label: t.acc_goal_endurance, icon: 'timer-outline' },
  ]

  const [profile, setProfile] = useState<ProfileState>({
    displayName: '', email: '', height: '', weight: '', birthYear: '',
    gender: null,
    fitnessGoal: null, activityLevel: 'moderately_active',
  })
  const [nutrition, setNutrition] = useState<NutritionState>({
    calories: '', protein: '', carbs: '', fat: '', fiber: '',
  })
  const [userId, setUserId] = useState<string | null>(null)
  const subscription = useSubscriptionStatus()
  const { stage, isAnonymous } = useAuth()
  const { requireAccount } = useRequireAccount()
  const handleSignOut = useSignOut()
  const health = useHealthStore()
  const fetchDayNutrition = useNutritionStore((state) => state.fetchDayNutrition)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showName, setShowName] = useState(false)
  const [showPhysical, setShowPhysical] = useState(false)
  const [showNutrition, setShowNutrition] = useState(false)
  // Fiziksel bilgilerden yazılan tartı kilo kartına yansısın diye kart yeniden kurulur.
  const [weightRevision, setWeightRevision] = useState(0)

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setUserId(user.id)
    setProfile((p) => ({
      ...p,
      displayName: metadataDisplayName(user.user_metadata) ?? '',
      email: user.email ?? '',
    }))
    // Ad tek kaynaktan (user_profiles) okunur; metadata yukarıda yalnız ilk boyama içindir.
    void getDisplayName(supabase, user.id, user.user_metadata)
      .then((name) => setProfile((p) => ({ ...p, displayName: name ?? '' })))
      .catch(() => undefined)

    // maybeSingle() returns null instead of error when no row found
    const [{ data: profileData }, latestKg] = await Promise.all([
      supabase.from('user_profiles').select('preferences').eq('id', user.id).maybeSingle(),
      // Güncel kilo son tartıdır; profildeki kopya yalnız hiç tartı yokken kullanılır.
      getLatestWeightKg(supabase, user.id).catch(() => null),
    ])

    if (profileData?.preferences) {
      const p = profileData.preferences as Record<string, unknown>
      const savedKg = p['body_weight_kg'] ?? p['weight_kg']
      const weight = latestKg ?? (savedKg != null ? Number(savedKg) : null)
      const birthYear = birthYearFromPreferences(p)
      // Eski kayıt: sabit yaş bir kez doğum yılına çevrilir, sonra her yıl kendiliğinden artar.
      if (p['birth_year'] == null && birthYear !== null) {
        void patchProfilePreferences(supabase, user.id, { birth_year: birthYear, age: null }).catch(() => undefined)
      }
      setProfile((prev) => ({
        ...prev,
        height:        p['height_cm']      != null ? String(p['height_cm'])      : '',
        weight:        weight !== null && Number.isFinite(weight) ? String(weight) : '',
        birthYear:     birthYear !== null ? String(birthYear) : '',
        gender:        normalizeGender(p['gender']),
        fitnessGoal:   normalizeFitnessGoal(p['fitness_goal']),
        activityLevel: p['activity_level'] != null ? String(p['activity_level']) : 'moderately_active',
      }))
    }

    const { data: targetData } = await supabase
      .from('nutrition_targets')
      .select('calories, protein_g, carbs_g, fat_g, fiber_g')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (targetData) {
      setNutrition({
        calories: targetData.calories  != null ? String(targetData.calories)  : '',
        protein:  targetData.protein_g != null ? String(targetData.protein_g) : '',
        carbs:    targetData.carbs_g   != null ? String(targetData.carbs_g)   : '',
        fat:      targetData.fat_g     != null ? String(targetData.fat_g)     : '',
        fiber:    targetData.fiber_g   != null ? String(targetData.fiber_g)   : '',
      })
    }

  }, [])

  useEffect(() => { void load() }, [load])

  /** Kilo kartından tartı ya da hedef değişince hem bu ekranın kartları hem beslenme ekranı tazelenir. */
  function handleWeightDataChanged() {
    void load()
    if (userId) void fetchDayNutrition(supabase, userId)
  }

  async function savePhysical(draft: ProfileState, metrics: BodyMetrics): Promise<boolean> {
    if (!userId) return false
    setSaving(true)
    try {
      await patchProfilePreferences(supabase, userId, {
        ...metrics,
        weight_kg: null, // eski anahtar: kalırsa silinen kilo geri döner
        age: null, // eski sabit yaş; yerini birth_year aldı
        // Seçilmemiş cinsiyet ve hedef kayda yazılmaz; eski anahtarlar kanonik anahtarla değişir.
        ...(draft.gender ? { gender: draft.gender } : {}),
        ...(draft.fitnessGoal ? { fitness_goal: draft.fitnessGoal } : {}),
        activity_level: draft.activityLevel,
      })
      const weightKg = metrics.body_weight_kg
      if (weightKg !== null && weightKg !== parseDecimal(profile.weight)) {
        await upsertWeightLog(supabase, userId, { date: todayDate(), weight_kg: weightKg, source: 'manual' })
        setWeightRevision((n) => n + 1)
      }
      setProfile((p) => ({
        ...p,
        height: metrics.height_cm === null ? '' : String(metrics.height_cm),
        weight: weightKg === null ? '' : String(weightKg),
        birthYear: metrics.birth_year === null ? '' : String(metrics.birth_year),
        gender: draft.gender,
        fitnessGoal: draft.fitnessGoal,
        activityLevel: draft.activityLevel,
      }))
      setShowPhysical(false)
      showNotice({ message: t.acc_physical_info_updated, tone: 'info' })
      return true
    } catch {
      return false
    } finally {
      setSaving(false)
    }
  }

  async function saveNutrition(draft: NutritionState): Promise<boolean> {
    if (!userId) return false
    setSaving(true)
    try {
      // Kalori makrolardan gelir, ayrı girilmez; önizlemeyle aynı hesap (#11).
      const { protein_g, carbs_g, fat_g, calories } = nutritionDraftGrams(draft)
      if (calories <= 0) return false
      const payload = {
        calories,
        protein_g,
        carbs_g,
        fat_g,
        fiber_g: parseFloat(draft.fiber) || 30,
        is_active: true,
      }
      const { data: existing } = await supabase
        .from('nutrition_targets')
        .select('id')
        .eq('user_id', userId)
        .eq('is_active', true)
        .maybeSingle()

      const { error } = existing?.id
        ? await supabase.from('nutrition_targets').update(payload).eq('id', existing.id)
        : await supabase.from('nutrition_targets').insert({ user_id: userId, ...payload })

      if (error) throw error
      // Bugün ve Beslenme hedefi ortak store'dan okur; tazelenmezse yeni hedef yeniden açılışa kadar görünmez.
      void fetchDayNutrition(supabase, userId)
      setNutrition({
        calories: String(payload.calories),
        protein: String(payload.protein_g),
        carbs: String(payload.carbs_g),
        fat: String(payload.fat_g),
        fiber: String(payload.fiber_g),
      })
      setShowNutrition(false)
      showNotice({ message: t.acc_nutrition_goals_updated, tone: 'info' })
      return true
    } catch {
      return false
    } finally {
      setSaving(false)
    }
  }

  function calculateNutritionTargets(): NutritionState | null {
    const height = parseFloat(profile.height)
    const weight = parseFloat(profile.weight)
    const birthYear = parseInt(profile.birthYear, 10)
    const age = Number.isFinite(birthYear) ? ageFromBirthYear(birthYear) : NaN

    if (!profile.gender || !Number.isFinite(height) || !Number.isFinite(weight) || !Number.isFinite(age) || height <= 0 || weight <= 0 || age <= 0) {
      showError(t.acc_fill_info_for_calc)
      return null
    }

    const activityLevel =
      profile.activityLevel === 'sedentary' ||
      profile.activityLevel === 'lightly_active' ||
      profile.activityLevel === 'moderately_active' ||
      profile.activityLevel === 'very_active'
        ? profile.activityLevel
        : 'moderately_active'

    const tdee = calculateTDEE({
      weight_kg: weight,
      height_cm: height,
      age,
      gender: profile.gender,
      activity_level: activityLevel,
    })
    const suggested = suggestMacrosFromTDEE(tdee, profile.fitnessGoal ?? 'general')

    return {
      calories: String(suggested.calories),
      protein: String(suggested.protein_g),
      carbs: String(suggested.carbs_g),
      fat: String(suggested.fat_g),
      fiber: String(suggested.fiber_g),
    }
  }

  async function openExternalUrl(url: string) {
    try {
      await Linking.openURL(url)
    } catch {
      showError(`${t.acc_link_open_failed}. ${t.acc_link_open_failed_desc}`, { label: t.retry, onPress: () => void openExternalUrl(url) })
    }
  }

  async function deleteAccount() {
    setDeleting(true)
    try {
      const { error } = await supabase.functions.invoke('delete-account', { body: {} })
      if (error) throw error
      await supabase.auth.signOut()
      showNotice({ message: t.acc_delete_done, tone: 'info' })
    } catch {
      showError(t.acc_delete_failed, { label: t.retry, onPress: () => void deleteAccount() })
    } finally {
      setDeleting(false)
    }
  }

  function handleDeleteAccount() {
    Alert.alert(
      t.acc_delete_title,
      t.acc_delete_warning,
      [
        { text: t.switch_warn_cancel, style: 'cancel' },
        { text: t.acc_delete_button, style: 'destructive', onPress: () => {
          Alert.alert(t.acc_delete_final_title, t.acc_delete_final_body, [
            { text: t.acc_delete_final_no, style: 'cancel' },
            { text: t.acc_delete_final_yes, style: 'destructive', onPress: () => void deleteAccount() },
          ])
        } },
      ],
    )
  }

  const initials = profile.displayName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '?'
  const hasNutrition = !!(nutrition.calories || nutrition.protein)
  const membershipTitle = t.acc_membership
  const membershipSubtitle = subscription.isLoading
    ? t.acc_membership_checking
    : subscription.isPro
      ? t.acc_membership_pro
      : t.acc_membership_free

  return (
    <ScreenBackground>
      <ScreenHeader title={t.profile_title} back />
      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingHorizontal: spacing[5], paddingTop: spacing[3], paddingBottom: bottomPadding }} showsVerticalScrollIndicator={false}>
        {/* User card */}
        <GlassCard style={{ marginBottom: spacing[4] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[4] }}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: tintOf(colors, colors.accent), borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.accent }}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{profile.displayName || t.acc_user}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{isAnonymous ? t.guest_badge : profile.email}</Text>
            </View>
            <TouchableOpacity onPress={() => setShowName(true)} accessibilityRole="button" accessibilityLabel={t.acc_name_edit_a11y} hitSlop={hitSlopFor(32, 32)} style={{ padding: spacing[1] }}>
              <Ionicons name="pencil-outline" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        </GlassCard>

        <AccountCards stage={stage} />

        <GlassCard style={{ marginBottom: spacing[4] }}>
          <TouchableOpacity
            onPress={() => { if (requireAccount('paywall')) router.push('/paywall') }}
            activeOpacity={0.75}
            accessibilityRole="button"
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[3] }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
                {membershipTitle}
              </Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>
                {subscription.isPro ? membershipSubtitle : t.acc_see_pro_plans}
              </Text>
            </View>
            <View style={{ paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: subscription.isPro ? tintOf(colors, colors.success) : colors.glassInner, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: subscription.isPro ? colors.success : colors.textMuted }}>
                {subscription.isPro ? 'PRO' : 'FREE'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
          </TouchableOpacity>
        </GlassCard>

        {/* Vücut: günlük tartı ve sağlık verisi. Tartı hatırlatması bu ekrana açılır. */}
        {userId && <AdaptiveTdeeCard userId={userId} key={weightRevision} onDataChanged={handleWeightDataChanged} />}

        {health.settings?.enabled && (
          <HealthCard
            today={health.today}
            range={health.range}
            settings={health.settings}
            isSyncing={health.isSyncing}
            onSync={() => { if (userId) void health.sync(userId) }}
          />
        )}

        {/* Apple Health / Health Connect bağlantısı: izin öncesinde de görünür */}
        <HealthSettingsCard userId={userId} />

        {/* Physical info */}
        <SectionCard title={t.acc_physical_info} icon="body-outline" onEdit={() => setShowPhysical(true)} style={{ marginBottom: spacing[4] }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
            <InfoChip label={t.acc_height_label} value={profile.height ? `${profile.height} cm` : '-'} />
            <InfoChip label={t.acc_weight_label} value={profile.weight ? `${formatWeightKg(Number(profile.weight))} kg` : '-'} />
            <InfoChip label={t.acc_age_label} value={profile.birthYear ? String(ageFromBirthYear(Number(profile.birthYear))) : '-'} />
            <InfoChip label={t.acc_gender_label} value={profile.gender === 'female' ? t.profile_gender_female : profile.gender === 'male' ? t.profile_gender_male : t.acc_not_set} />
            <InfoChip label={t.acc_goal_label} value={FITNESS_GOALS.find((g) => g.key === profile.fitnessGoal)?.label ?? t.acc_not_set} />
            <InfoChip label={t.acc_activity_label} value={ACTIVITY_LEVELS.find((a) => a.key === profile.activityLevel)?.label ?? '-'} />
          </View>
        </SectionCard>

        {/* Nutrition targets */}
        <SectionCard title={t.acc_nutrition_goals} icon="nutrition-outline" onEdit={() => setShowNutrition(true)} style={{ marginBottom: spacing[4] }}>
          {hasNutrition ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
              <InfoChip label={t.acc_calorie_label} value={nutrition.calories ? `${nutrition.calories} kcal` : '-'} color={colors.domain.nutrition} />
              <InfoChip label={t.acc_protein_label} value={nutrition.protein ? `${nutrition.protein}g` : '-'} color={colors.domain.nutrition} />
              <InfoChip label={t.acc_carb_label} value={nutrition.carbs ? `${nutrition.carbs}g` : '-'} color={colors.domain.nutrition} />
              <InfoChip label={t.acc_fat_label} value={nutrition.fat ? `${nutrition.fat}g` : '-'} color={colors.domain.nutrition} />
              <InfoChip label={t.acc_fiber_label} value={nutrition.fiber ? `${nutrition.fiber}g` : '-'} color={colors.domain.nutrition} />
            </View>
          ) : (
            <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>{t.acc_no_nutrition_targets}</Text>
          )}
        </SectionCard>

        {/* Haftalık değerlendirme */}
        <TouchableOpacity onPress={() => router.push('/review' as never)} activeOpacity={0.7} accessibilityRole="button">
          <GlassCard style={{ marginBottom: spacing[4] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], flex: 1 }}>
                <Ionicons name="bar-chart-outline" size={18} color={colors.accent} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
                    {t.acc_weekly_review}
                  </Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>
                    {t.acc_weekly_review_sub}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textSubtle} />
            </View>
          </GlassCard>
        </TouchableOpacity>
        <YearReviewRow />

        <GlassCard style={{ marginBottom: spacing[4] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[3] }}>
            <Ionicons name="shield-checkmark-outline" size={19} color={colors.accent} />
            <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
              {t.acc_account_privacy}
            </Text>
          </View>
          <TouchableOpacity onPress={() => void openExternalUrl(PRIVACY_URL[lang])} accessibilityRole="link" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing[3] }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.textPrimary }}>{t.acc_privacy_title}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{t.acc_privacy_sub}</Text>
            </View>
            <Ionicons name="open-outline" size={17} color={colors.textMuted} />
          </TouchableOpacity>
          <View style={{ height: 1, backgroundColor: colors.border }} />
          <TouchableOpacity onPress={handleDeleteAccount} disabled={deleting} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing[3] }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.danger }}>{deleting ? t.acc_deleting : (isAnonymous ? t.guest_delete_title : t.acc_delete_title)}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{t.acc_delete_sub}</Text>
            </View>
            <Ionicons name="trash-outline" size={17} color={colors.danger} />
          </TouchableOpacity>
        </GlassCard>

        <Button label={t.profile_logout} onPress={handleSignOut} variant="danger" fullWidth />
      </ScrollView>

      <NameSheet visible={showName} onClose={() => setShowName(false)} userId={userId} name={profile.displayName}
        onSaved={(displayName) => { setProfile((p) => ({ ...p, displayName })); setShowName(false) }} />
      <PhysicalInfoSheet
        visible={showPhysical} onClose={() => setShowPhysical(false)}
        profile={profile} goals={FITNESS_GOALS} levels={ACTIVITY_LEVELS}
        saving={saving} onSave={savePhysical}
      />
      <NutritionTargetsSheet
        visible={showNutrition} onClose={() => setShowNutrition(false)}
        nutrition={nutrition} saving={saving}
        onCalculate={calculateNutritionTargets} onOpenUrl={openExternalUrl} onSave={saveNutrition}
      />
    </ScreenBackground>
  )
}

function SectionCard({ title, icon, onEdit, children, style }: { title: string; icon: string; onEdit: () => void; children: React.ReactNode; style?: object }) {
  const { colors } = useTheme()
  const { t } = useLang()
  return (
    <GlassCard style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing[4] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
          <Ionicons name={icon as never} size={18} color={colors.accent} />
          <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{title}</Text>
        </View>
        <TouchableOpacity onPress={onEdit} accessibilityRole="button" hitSlop={hitSlopFor(64, 20)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
          <Ionicons name="pencil-outline" size={14} color={colors.textMuted} />
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, fontWeight: fontWeight.medium }}>{t.acc_edit}</Text>
        </TouchableOpacity>
      </View>
      {children}
    </GlassCard>
  )
}

function InfoChip({ label, value, color }: { label: string; value: string; color?: string }) {
  const { colors } = useTheme()
  return (
    <View style={{ paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: radius.md, backgroundColor: color ? tintOf(colors, color) : colors.glassInner, borderWidth: 1, borderColor: colors.border }}>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing[1] }}>{label}</Text>
      <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: color ?? colors.textPrimary }}>{value}</Text>
    </View>
  )
}
