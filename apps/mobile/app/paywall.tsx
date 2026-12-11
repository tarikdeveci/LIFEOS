import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import * as WebBrowser from 'expo-web-browser'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { Button } from '@/src/components/ui/Button'
import { showError, showNotice } from '@/src/components/ui/Notice'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useSubscriptionStatus } from '@/src/contexts/SubscriptionContext'
import { useAuth } from '@/src/contexts/AuthContext'
import { useRequireAccount } from '@/src/hooks/useRequireAccount'
import { useFreeAiPlans } from '@/src/hooks/useFreeAiPlans'
import { aiBenefitKey, shouldShowFreeLeft } from '@/src/ai/benefit'
import { supabase } from '@/src/lib/supabase'
import { track } from '@lifeos/shared/supabase'
import { fetchProPlans, purchasePlan, restorePurchases, type ProPeriod, type ProPlan, type TrialOffer } from '@/src/utils/purchases'
import { fontSize, fontWeight, spacing, radius, tintOf, MIN_TOUCH, hitSlopFor } from '@/src/theme/tokens'
import { useGoBack } from '@/src/navigation/useGoBack'
import { PRIVACY_URL, SALES_TERMS_URL } from '@/src/lib/legal'
import type { Translations } from '@/src/i18n'

// Apple'in standart EULA'si, ASC'de ozel bir sozlesme tanimli degil.
const EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'

const BENEFITS: Array<{ icon: keyof typeof Ionicons.glyphMap; key: keyof Translations }> = [
  { icon: 'restaurant-outline', key: 'acc_pw_benefit_1' },
  { icon: 'nutrition-outline', key: 'acc_pw_benefit_2' },
  { icon: 'flash-outline', key: 'acc_pw_benefit_3' },
  { icon: 'calendar-outline', key: 'acc_pw_benefit_4' },
  { icon: 'barbell-outline', key: 'acc_pw_benefit_5' },
]

/** "7 gün" / "7 days": deneme süresi, düğmede ve açıklamada aynı ifade. */
const TRIAL_UNIT_KEYS = {
  day: ['acc_pw_day', 'acc_pw_days'],
  month: ['acc_pw_month', 'acc_pw_months'],
  year: ['acc_pw_year', 'acc_pw_years'],
} as const satisfies Record<string, readonly [keyof Translations, keyof Translations]>

function trialDuration(trial: TrialOffer, t: Translations): string {
  const { count, unit } = trial
  const [one, many] = TRIAL_UNIT_KEYS[unit === 'day' || unit === 'month' ? unit : 'year']
  return t[count === 1 ? one : many].replace('{n}', String(count))
}

export default function PaywallScreen() {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const subscription = useSubscriptionStatus()
  const { userId, stage } = useAuth()
  const { requireAccount } = useRequireAccount()
  const goBack = useGoBack()
  // Ekranı kim açtı: 'onboarding' (ilk açılış), 'free_limit' (ücretsiz AI
  // planlama hakkı bitti) ya da yok (profil, Pro kilidi).
  const { source, freeLeft } = useLocalSearchParams<{ source?: string; freeLeft?: string }>()
  const fromOnboarding = source === 'onboarding'
  const accountReady = stage === 'ready'
  // Kalan ücretsiz AI hakkı ilk AI sonucundan önce de görünür: "ücretsiz kullanamıyorum" yanlış okumasını önler.
  const { freePlansLeft } = useFreeAiPlans(subscription.isPro, subscription.isLoading || !accountReady)
  const freeLeftCount = freeLeft !== undefined && Number.isFinite(Number(freeLeft)) ? Number(freeLeft) : freePlansLeft

  // Paywall yalnızca hesabı hazır kullanıcıya açılır; misafir ve onaysız e-posta kapıya yönlenir.
  useEffect(() => {
    if (stage && !accountReady) requireAccount('paywall', { replace: true })
  }, [stage, accountReady, requireAccount])

  const [plans, setPlans] = useState<ProPlan[] | null>(null)
  const [selected, setSelected] = useState<ProPeriod>('annual')

  // Paywall gerçekten gösterildi, dönüşüm oranının paydası bu. Ekran
  // açılışında bir kez; ödeme tarafını RevenueCat ölçtüğü için buraya
  // yalnızca "gördü" bilgisi ve nereden açıldığı yazılıyor.
  useEffect(() => {
    if (userId && accountReady) void track(supabase, userId, 'paywall_view', { source: source ?? 'direct' })
  }, [source, userId, accountReady])
  const [busy, setBusy] = useState(false)

  // Okuma hatası da "plan yok" ile aynı sonuçlanır: ekran tekrar dene düğmesini gösterir.
  const loadPlans = useCallback(async (isActive: () => boolean = () => true) => {
    setPlans(null)
    const result = await fetchProPlans().catch(() => [])
    if (!isActive()) return
    setPlans(result)
    if (result.length > 0 && !result.some((p) => p.period === 'annual')) setSelected(result[0]!.period)
  }, [])

  useEffect(() => {
    if (!accountReady) return
    let active = true
    void loadPlans(() => active)
    return () => {
      active = false
    }
  }, [accountReady, loadPlans])

  const openLink = useCallback((url: string) => {
    void WebBrowser.openBrowserAsync(url)
  }, [])

  async function handlePurchase() {
    const plan = plans?.find((p) => p.period === selected)
    if (!plan || !userId) return

    setBusy(true)
    const outcome = await purchasePlan(plan, userId)
    setBusy(false)

    if (outcome === 'purchased') {
      await subscription.refresh()
      // Webhook `subscriptions` satırını yazana kadar bekle; edge function'lar
      // yalnızca o satıra bakıyor, yoksa AI özellikleri 402 döner.
      // Yetişmese de satın alma geçerli, kullanıcıya başarı gösteririz.
      await subscription.waitForBackendSync()
      const trial = plan.trial
      showNotice({
        message: trial ? t.acc_pw_trial_started.replace('{duration}', trialDuration(trial, t)) : t.acc_pw_pro_active,
        tone: 'info',
      })
      goBack()
    } else if (outcome === 'error') {
      showError(t.acc_pw_purchase_failed, { label: t.retry, onPress: () => void handlePurchase() })
    } else if (outcome === 'unavailable') {
      showError(t.acc_pw_unavailable)
    }
  }

  async function handleRestore() {
    if (!userId) return
    setBusy(true)
    const outcome = await restorePurchases(userId)
    setBusy(false)

    if (outcome === 'restored') {
      await subscription.refresh()
      await subscription.waitForBackendSync()
      showNotice({ message: t.acc_pw_restored, tone: 'info' })
      goBack()
    } else if (outcome === 'nothing') {
      showNotice({ message: t.acc_pw_restore_nothing, tone: 'info' })
    } else {
      showError(t.acc_pw_restore_failed, { label: t.retry, onPress: () => void handleRestore() })
    }
  }

  const monthly = plans?.find((p) => p.period === 'monthly')
  const annual = plans?.find((p) => p.period === 'annual')

  // Yıllık tasarruf yalnızca iki fiyat da gerçekten store'dan geldiyse gösterilir
  let savingPercent: number | null = null
  if (monthly && annual) {
    const monthlyYear = monthly.product?.price * 12
    const annualPrice = annual.product?.price
    if (monthlyYear > 0 && annualPrice > 0 && annualPrice < monthlyYear) {
      savingPercent = Math.round((1 - annualPrice / monthlyYear) * 100)
    }
  }

  const perLabel = (period: ProPeriod) =>
    period === 'monthly' ? t.acc_pw_per_month : t.acc_pw_per_year

  const selectedPlan = plans?.find((p) => p.period === selected) ?? null
  const trialText = selectedPlan?.trial ? trialDuration(selectedPlan.trial, t) : null

  // Apple 3.1.2: denemeli teklifte deneme sonrası tutar ve ne zaman
  // ödeneceği satın alma düğmesinin hemen üstünde, açıkça yazmalı.
  const trialNotice = selectedPlan && trialText
    ? t.acc_pw_trial_notice.replace('{trial}', trialText).replace('{price}', selectedPlan.priceString).replace('{per}', perLabel(selectedPlan.period))
    : null

  const storeName = Platform.OS === 'ios' ? 'App Store' : 'Google Play'
  const renewalNotice = (trialText ? t.acc_pw_renewal_trial : t.acc_pw_renewal_plain).replace(/\{store\}/g, storeName)

  return (
    <ScreenBackground>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: spacing[5], paddingTop: spacing[2] }}>
        <TouchableOpacity onPress={goBack} hitSlop={hitSlopFor(26, 26)} accessibilityRole="button" accessibilityLabel={t.close}>
          <Ionicons name="close" size={26} color={colors.textMuted} accessible={false} importantForAccessibility="no" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing[5], paddingBottom: spacing[10] }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', marginBottom: spacing[6] }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: tintOf(colors, colors.accent), borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginBottom: spacing[4] }}>
            <Ionicons name="sparkles" size={30} color={colors.accent} accessible={false} importantForAccessibility="no" />
          </View>
          <Text accessibilityRole="header" style={{ fontSize: fontSize['3xl'], fontWeight: fontWeight.bold, color: colors.textPrimary, textAlign: 'center' }}>
            LifeOS Pro
          </Text>
          <Text style={{ fontSize: fontSize.base, color: colors.textMuted, textAlign: 'center', marginTop: spacing[2] }}>
            {source && aiBenefitKey(source) !== 'ai_benefit_default'
              ? t[aiBenefitKey(source)]
              : t.acc_pw_subtitle}
          </Text>
          {source !== 'free_limit' && shouldShowFreeLeft(subscription.isPro, freeLeftCount) && (
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.accent, textAlign: 'center', marginTop: spacing[3] }}>
              {t.paywall_free_left.replace('{n}', String(freeLeftCount))}
            </Text>
          )}
          {source === 'free_limit' && (
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.accent, textAlign: 'center', marginTop: spacing[3] }}>
              {t.acc_pw_free_limit_used}
            </Text>
          )}
        </View>

        <GlassCard style={{ marginBottom: spacing[5] }}>
          {BENEFITS.map((benefit, index) => (
            <View
              key={benefit.icon}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingVertical: spacing[3], borderTopWidth: index === 0 ? 0 : 1, borderTopColor: colors.border }}
            >
              <Ionicons name={benefit.icon} size={20} color={colors.accent} accessible={false} importantForAccessibility="no" />
              <Text style={{ flex: 1, fontSize: fontSize.base, color: colors.textSecondary }}>
                {t[benefit.key]}
              </Text>
            </View>
          ))}
        </GlassCard>

        {subscription.isPro ? (
          <GlassCard style={{ marginBottom: spacing[5] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
              <Ionicons name="checkmark-circle" size={24} color={colors.success} accessible={false} importantForAccessibility="no" />
              <Text style={{ flex: 1, fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
                {t.acc_pw_already_active}
              </Text>
            </View>
          </GlassCard>
        ) : plans === null ? (
          <View style={{ paddingVertical: spacing[8], alignItems: 'center' }}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : plans.length === 0 ? (
          <GlassCard style={{ marginBottom: spacing[5] }}>
            <Text style={{ fontSize: fontSize.base, color: colors.textSecondary, textAlign: 'center' }}>
              {t.acc_pw_plans_failed}
            </Text>
            <Button label={t.retry} onPress={() => void loadPlans()} variant="ghost" style={{ alignSelf: 'center', marginTop: spacing[3] }} />
          </GlassCard>
        ) : (
          <View style={{ gap: spacing[3], marginBottom: spacing[5] }}>
            {plans.map((plan) => {
              const active = plan.period === selected
              const title = plan.period === 'monthly' ? t.acc_pw_monthly : t.acc_pw_annual
              const per = perLabel(plan.period)
              const planTrial = plan.trial ? trialDuration(plan.trial, t) : null

              return (
                <TouchableOpacity
                  key={plan.productId}
                  onPress={() => setSelected(plan.period)}
                  activeOpacity={0.8}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing[3],
                    padding: spacing[4],
                    borderRadius: radius.xl,
                    borderWidth: 1.5,
                    borderColor: active ? colors.accent : colors.border,
                    backgroundColor: active ? tintOf(colors, colors.accent) : colors.glassInner,
                  }}
                >
                  <Ionicons
                    name={active ? 'radio-button-on' : 'radio-button-off'}
                    size={22}
                    color={active ? colors.accent : colors.textSubtle}
                    accessible={false}
                    importantForAccessibility="no"
                  />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                      <Text style={{ fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{title}</Text>
                      {plan.period === 'annual' && savingPercent !== null && (
                        <View style={{ paddingHorizontal: spacing[2], paddingVertical: spacing[1], borderRadius: radius.full, backgroundColor: tintOf(colors, colors.success), borderWidth: 1, borderColor: colors.border }}>
                          <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.success }}>
                            {t.acc_pw_saving.replace('{n}', String(savingPercent))}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ fontSize: fontSize.sm, color: planTrial ? colors.success : colors.textMuted, marginTop: spacing[1] }}>
                      {planTrial ? t.acc_pw_trial_renews.replace('{trial}', planTrial) : t.acc_pw_renews}
                    </Text>
                  </View>
                  <Text style={{ fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.textPrimary }}>
                    {plan.priceString}
                    <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.regular, color: colors.textMuted }}> {per}</Text>
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        )}

        {!subscription.isPro && trialNotice && (
          <Text style={{ fontSize: fontSize.sm, lineHeight: 20, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing[3] }}>
            {trialNotice}
          </Text>
        )}

        {!subscription.isPro && (
          <Button
            label={trialText ? t.acc_pw_try_free.replace('{trial}', trialText) : t.acc_pw_start_pro}
            onPress={() => void handlePurchase()}
            size="lg"
            fullWidth
            loading={busy}
            disabled={busy || !plans || plans.length === 0 || !subscription.canPurchase}
            style={{ marginBottom: spacing[3] }}
          />
        )}

        {/* İlk açılışta gösterilen paywall kapatılabilir olmalı: uygulamanın
            ücretsiz sürümü gerçek ve kullanıcı neyi kaçırdığını bilmeli. */}
        {fromOnboarding && !subscription.isPro && (
          <TouchableOpacity
            onPress={goBack}
            accessibilityRole="button"
            style={{ alignItems: 'center', justifyContent: 'center', minHeight: MIN_TOUCH, paddingVertical: spacing[2], marginBottom: spacing[3] }}
          >
            <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textMuted }}>
              {t.acc_pw_continue_free}
            </Text>
            <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1], textAlign: 'center' }}>
              {t.acc_pw_continue_free_sub}
            </Text>
          </TouchableOpacity>
        )}

        <Button
          label={t.acc_pw_restore}
          onPress={() => void handleRestore()}
          variant="ghost"
          fullWidth
          disabled={busy || !subscription.canPurchase}
          style={{ marginBottom: spacing[5] }}
        />

        <Text style={{ fontSize: fontSize.sm, lineHeight: 20, color: colors.textMuted, textAlign: 'center', marginBottom: spacing[4] }}>
          {renewalNotice}
        </Text>

        <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: spacing[4] }}>
          <TouchableOpacity onPress={() => openLink(EULA_URL)} accessibilityRole="link" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
            <Text style={{ fontSize: fontSize.sm, color: colors.accent, textDecorationLine: 'underline' }}>
              {t.acc_pw_terms}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openLink(PRIVACY_URL[lang])} accessibilityRole="link" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
            <Text style={{ fontSize: fontSize.sm, color: colors.accent, textDecorationLine: 'underline' }}>
              {t.acc_pw_privacy}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openLink(SALES_TERMS_URL)} accessibilityRole="link" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
            <Text style={{ fontSize: fontSize.sm, color: colors.accent, textDecorationLine: 'underline' }}>
              {t.acc_pw_sales}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenBackground>
  )
}
