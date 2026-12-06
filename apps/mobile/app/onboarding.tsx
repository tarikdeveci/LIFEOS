import { useRef, useState } from 'react'
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated'
import { useTaskStore, DEFAULT_WSJF_SCORES } from '@lifeos/shared'
import { createTimeBlocks } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { Button } from '@/src/components/ui/Button'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useSubscriptionStatus } from '@/src/contexts/SubscriptionContext'
import { useAuth } from '@/src/contexts/AuthContext'
import { markOnboardingSeen } from '@/src/onboarding/storage'
import { LogoToDay } from '@/src/onboarding/LogoToDay'
import { TaskStep, stepScore, type StepScores } from '@/src/onboarding/TaskStep'
import { DayStep } from '@/src/onboarding/DayStep'
import { firstSlot, FIRST_BLOCK_MINUTES, type FirstSlot } from '@/src/onboarding/slot'
import { PRIVACY_URL, openLegalPage } from '@/src/lib/legal'
import { promptPushNow } from '@/src/notifications/firstActionPrompt'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH } from '@/src/theme/tokens'

const STEPS = 3

/**
 * İlk açılış: anlatmak yerine yaptırır. Logo güne dönüşür, kullanıcı kendi
 * işini yazıp önceliğini görür, iş gerçek saatine oturur. Kaydedilen görev ve
 * blok gerçektir; tanıtım bittiğinde Bugün ekranında durur.
 */
export default function OnboardingScreen() {
  const { colors } = useTheme()
  const { t } = useLang()
  const subscription = useSubscriptionStatus()
  const { isAnonymous, userId } = useAuth()
  const { addTask } = useTaskStore()
  const insets = useSafeAreaInsets()

  const [step, setStep] = useState(0)
  const [title, setTitle] = useState('')
  const [scores, setScores] = useState<StepScores>({
    value: DEFAULT_WSJF_SCORES.value_score,
    urgency: DEFAULT_WSJF_SCORES.urgency_score,
    effort: DEFAULT_WSJF_SCORES.effort_score,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [slot, setSlot] = useState<FirstSlot | null>(null)
  const [stage, setStage] = useState({ width: 0, height: 0 })
  // Görev kaydedilip blok kaydı düşerse, yeniden denemede ikinci görev açılmasın.
  const savedTask = useRef<{ id: string; title: string } | null>(null)

  async function finish(notify = false) {
    setSaving(true)
    try {
      if (notify) await promptPushNow()
    } catch {
      // İzin penceresi açılmazsa tanıtım yine biter; izin sonra Ayarlar'dan verilir.
    }
    const { data } = await supabase.auth.getUser()
    if (data.user) await markOnboardingSeen(data.user.id)
    router.replace('/(tabs)/today')
    // Turun sonunda (atlansa da) deneme teklifi bir kez, kapatılabilir
    // biçimde gösterilir. Misafirde zorla açılmaz: Pro hesap ister, ilk
    // izlenim hesap duvarı olmasın.
    if (!subscription.isPro && !isAnonymous) {
      router.push({ pathname: '/paywall', params: { source: 'onboarding' } })
    }
  }

  async function place() {
    const name = title.trim()
    if (!name || !userId || saving) return
    setSaving(true)
    setError(null)
    try {
      const at = firstSlot(new Date())
      if (!savedTask.current || savedTask.current.title !== name) {
        const task = await addTask(supabase, userId, {
          title: name,
          scheduled_date: at.date,
          estimated_minutes: FIRST_BLOCK_MINUTES,
          value_score: scores.value,
          urgency_score: scores.urgency,
          effort_score: scores.effort,
          status: 'planned',
        })
        savedTask.current = { id: task.id, title: task.title }
      }
      await createTimeBlocks(supabase, userId, [{
        date: at.date, start_time: at.start, end_time: at.end,
        block_type: 'task', label: savedTask.current.title, task_id: savedTask.current.id,
      }])
      setSlot(at)
      setStep(2)
    } catch {
      setError(t.onb_save_error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScreenBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, paddingTop: insets.top + spacing[2], paddingBottom: insets.bottom + spacing[5] }}
      >
        {/* Üst satır: ilerleme ve Atla tek hatta, içerikle aynı kenar boşluğu. Son adımda atlanacak şey kalmaz. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[4], paddingHorizontal: spacing[6], minHeight: MIN_TOUCH }}>
          <View style={{ flex: 1, flexDirection: 'row', gap: spacing[1] }} accessibilityRole="progressbar"
            accessibilityValue={{ min: 1, max: STEPS, now: step + 1 }}>
            {Array.from({ length: STEPS }, (_, i) => (
              <View key={i} style={{ height: 4, flex: 1, borderRadius: radius.full, backgroundColor: i <= step ? colors.ink : colors.border }} />
            ))}
          </View>
          {step < 2 && (
            <TouchableOpacity
              onPress={() => void finish()}
              disabled={saving}
              accessibilityRole="button"
              style={{ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
              accessibilityLabel={t.onb_skip}
            >
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textMuted }}>{t.onb_skip}</Text>
            </TouchableOpacity>
          )}
        </View>

        {step === 0 && (
          <Animated.View entering={FadeIn.duration(250)} style={{ flex: 1 }}>
            <View
              style={{ flex: 1, marginHorizontal: spacing[6], marginVertical: spacing[6] }}
              onLayout={(e) => setStage({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
            >
              {stage.width > 0 && <LogoToDay width={stage.width} height={stage.height} />}
            </View>
            <View style={{ paddingHorizontal: spacing[6], gap: spacing[2] }}>
              <Text accessibilityRole="header" style={{ fontSize: fontSize['4xl'], fontWeight: fontWeight.bold, color: colors.textPrimary }}>
                {t.onb_welcome_title}
              </Text>
              <Text style={{ fontSize: fontSize.lg, color: colors.textMuted }}>{t.onb_welcome_body}</Text>
              <Button label={t.onb_start} onPress={() => setStep(1)} size="lg" fullWidth style={{ marginTop: spacing[4] }} />
              {/* Mevcut hesabı olan misafir girişe geçebilir; veri uyarısı giriş ekranında. Gizlilik bağlantısı aynı satırda, ekran altına taşmasın. */}
              <View style={{ minHeight: MIN_TOUCH, flexDirection: 'row', justifyContent: 'center', gap: spacing[6] }}>
                {isAnonymous && (
                  <TouchableOpacity
                    onPress={() => router.push('/(auth)/login')}
                    accessibilityRole="button"
                    style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
                  >
                    <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{t.guest_have_account}</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => openLegalPage(PRIVACY_URL)}
                  accessibilityRole="link"
                  style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
                >
                  <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, textDecorationLine: 'underline' }}>{t.onb_privacy}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        )}

        {step === 1 && (
          <Animated.View entering={FadeInRight.duration(250)} style={{ flex: 1 }}>
            <TaskStep
              title={title}
              onTitle={(v) => { setTitle(v); if (error) setError(null) }}
              scores={scores}
              onScore={(key, n) => setScores((s) => ({ ...s, [key]: n }))}
              saving={saving}
              error={error}
              onSubmit={() => void place()}
            />
          </Animated.View>
        )}

        {step === 2 && slot && (
          <Animated.View entering={FadeInRight.duration(250)} style={{ flex: 1 }}>
            <DayStep title={title.trim()} slot={slot} score={stepScore(scores)} busy={saving} onFinish={(notify) => void finish(notify)} />
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </ScreenBackground>
  )
}
