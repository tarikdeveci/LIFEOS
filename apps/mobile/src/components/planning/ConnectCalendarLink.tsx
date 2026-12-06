import { useEffect, useState } from 'react'
import { Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { router, type Href } from 'expo-router'
import { getIntegrations } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { useAuth } from '@/src/contexts/AuthContext'
import { useLang } from '@/src/contexts/LangContext'
import { useRequireAccount } from '@/src/hooks/useRequireAccount'
import { useTheme } from '@/src/contexts/ThemeContext'
import { fontSize, fontWeight, spacing, MIN_TOUCH } from '@/src/theme/tokens'

/**
 * Boş gün ekranında Google Takvim bağlantısı. Bağlama yalnız Ayarlar > Entegrasyonlar'daydı,
 * planlayan kullanıcı orada aramıyordu (persona turu 2026-11-17). Bağlıysa hiç görünmez.
 */
export function ConnectCalendarLink() {
  const { userId } = useAuth()
  const { t } = useLang()
  const { colors } = useTheme()
  const { requireAccount } = useRequireAccount()
  const [connected, setConnected] = useState<boolean | null>(null)

  useEffect(() => {
    if (!userId) return
    let alive = true
    const check = async () => {
      try {
        const items = await getIntegrations(supabase, userId)
        if (alive) setConnected(items.some((i) => i.provider === 'google_calendar'))
      } catch {
        if (alive) setConnected(false)
      }
    }
    void check()
    return () => { alive = false }
  }, [userId])

  if (connected !== false) return null

  return (
    <TouchableOpacity
      onPress={() => { if (requireAccount('integration')) router.push('/(tabs)/settings/integrations' as Href) }}
      accessibilityRole="link"
      style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing[1], paddingHorizontal: spacing[2] }}
    >
      <Ionicons name="logo-google" size={14} color={colors.domain.plan} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.domain.plan }}>{t.integ_google_connect}</Text>
    </TouchableOpacity>
  )
}
