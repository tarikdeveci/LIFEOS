import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'

import { Button } from '@/src/components/ui/Button'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { Input } from '@/src/components/ui/Input'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { showError, showNotice } from '@/src/components/ui/Notice'
import { useKeyboardScrollIntoView } from '@/src/hooks/useKeyboardScrollIntoView'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { supabase } from '@/src/lib/supabase'
import { fontSize, fontWeight, radius, spacing } from '@/src/theme/tokens'

export default function ResetPasswordScreen() {
  const { colors } = useTheme()
  const { t } = useLang()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [loading, setLoading] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [confirmationError, setConfirmationError] = useState<string | null>(null)
  const scrollRef = useKeyboardScrollIntoView({ revealFormEnd: true })

  async function updatePassword() {
    setPasswordError(null)
    setConfirmationError(null)
    if (password.length < 8) {
      setPasswordError(t.acc_password_min_length)
      return
    }
    if (password !== confirmation) {
      setConfirmationError(t.acc_passwords_match_desc)
      return
    }
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password, data: { password_set: true } })
      if (error) throw error
      showNotice({ message: t.acc_password_updated_desc, tone: 'info' })
      router.replace('/(auth)/login')
    } catch {
      showError(`${t.acc_password_update_failed}. ${t.acc_request_link_again}`, { label: t.retry, onPress: () => void updatePassword() })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenBackground edges={['top', 'bottom']}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing[5] }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <GlassCard borderRadius={radius['2xl']} padding={spacing[6]}>
          <Text accessibilityRole="header" style={{ fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary }}>{t.acc_create_new_password}</Text>
          <Text style={{ marginTop: spacing[2], marginBottom: spacing[5], fontSize: fontSize.sm, color: colors.textMuted, lineHeight: 20 }}>{t.acc_create_new_password_desc}</Text>
          <View style={{ gap: spacing[3] }}>
            <Input label={t.acc_new_password} value={password} onChangeText={(value) => { setPassword(value); setPasswordError(null) }} error={passwordError ?? undefined} secureTextEntry autoComplete="new-password" placeholder={t.acc_password_min_placeholder} />
            <Input label={t.acc_new_password_repeat} value={confirmation} onChangeText={(value) => { setConfirmation(value); setConfirmationError(null) }} error={confirmationError ?? undefined} secureTextEntry autoComplete="new-password" placeholder={t.acc_repeat_password_placeholder} onSubmitEditing={updatePassword} returnKeyType="done" />
            <Button label={loading ? t.acc_updating : t.acc_update_password} onPress={updatePassword} loading={loading} fullWidth style={{ marginTop: spacing[2] }} />
          </View>
        </GlassCard>
      </ScrollView>
    </ScreenBackground>
  )
}
