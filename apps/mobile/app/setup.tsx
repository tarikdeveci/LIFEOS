import { useCallback, useEffect, useRef } from 'react'
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, BackHandler } from 'react-native'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useLifeSetup } from '@lifeos/shared'
import { track } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { LifeSetupForm } from '@/src/components/tasks/LifeSetupForm'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useAuth } from '@/src/contexts/AuthContext'
import { useSubscriptionStatus } from '@/src/contexts/SubscriptionContext'
import { useProGate } from '@/src/hooks/useProGate'
import { promptPushAfterFirstAction } from '@/src/notifications/firstActionPrompt'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

/**
 * "Haftanı anlat": yeni kullanıcı rutinlerini, alışkanlıklarını ve hedeflerini kendi
 * cümleleriyle yazar, hayat planı kurulumu (life_setup) bunları plana çevirir.
 *
 * NEDEN: canlı veride (2026-11-26) yeni kullanıcıların çoğu ilk gün hiçbir şey
 * oluşturmuyor; kurulum Görevler sekmesinin üç kat altındaydı ve AI'yı 60 günde
 * 5 kişi kullandı. Tanıtımdan hemen sonra bu adım gelir; Planlama ve boş Bugün
 * ekranı da buraya açılır (`from` yoksa önceki ekrana döner).
 */
export default function SetupScreen() {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const insets = useSafeAreaInsets()
  const { userId, isAnonymous } = useAuth()
  const subscription = useSubscriptionStatus()
  const { requirePro } = useProGate(userId)
  const { from } = useLocalSearchParams<{ from?: string }>()
  const fromOnboarding = from === 'onboarding'
  const shown = useRef(false)

  // Çıkış bir kez: art arda dokunuş veya geri tuşu olayı çoğaltmasın, router.back()
  // açan ekranı da geçmesin. Çıktıktan sonra dönen AI cevabı Pro uyarısı açmaz.
  const left = useRef(false)
  const leave = useCallback(() => {
    if (left.current) return
    left.current = true
    if (!fromOnboarding) { router.back(); return }
    router.replace('/(tabs)/today')
    // Deneme teklifi tanıtımın değil kurulumun ardından, bir kez ve kapatılabilir.
    // Misafirde açılmaz: Pro hesap ister, ilk izlenim hesap duvarı olmasın.
    if (!subscription.isPro && !isAnonymous) {
      router.push({ pathname: '/paywall', params: { source: 'onboarding' } })
    }
  }, [fromOnboarding, subscription.isPro, isAnonymous])

  const ls = useLifeSetup({
    supabase, userId, lang, t,
    requirePro: (source) => (left.current ? false : requirePro(source)),
    onDone: () => { void promptPushAfterFirstAction(); leave() },
  })

  useEffect(() => {
    if (!userId || shown.current) return
    shown.current = true
    void track(supabase, userId, 'setup_shown', { from: from ?? 'app' })
  }, [userId, from])

  const skip = useCallback(() => {
    if (ls.busy === 'apply' || left.current) return
    if (userId) void track(supabase, userId, 'setup_skipped', { from: from ?? 'app' })
    leave()
  }, [ls.busy, userId, from, leave])

  // Donanım geri tuşu "şimdilik geç" ile aynı: tanıtımdan gelende geri dönülecek ekran yok.
  useFocusEffect(useCallback(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { skip(); return true })
    return () => sub.remove()
  }, [skip]))

  return (
    <ScreenBackground>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: insets.top + spacing[2], paddingBottom: insets.bottom + spacing[6], paddingHorizontal: spacing[6], gap: spacing[4] }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <TouchableOpacity
              onPress={skip}
              disabled={ls.busy === 'apply'}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityRole="button"
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textMuted }}>{t.setup_skip}</Text>
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize: fontSize['3xl'], fontWeight: fontWeight.bold, color: colors.textPrimary }}>{t.setup_step_title}</Text>
          <LifeSetupForm ls={ls} chips hint={t.setup_step_body} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  )
}
