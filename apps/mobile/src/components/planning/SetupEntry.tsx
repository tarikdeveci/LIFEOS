import { View, Text, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { palette, fontSize, fontWeight, spacing, radius } from '@/src/theme/tokens'

interface Props {
  /** `card`: boş Bugün ekranındaki kart; `row`: Planlama'da rutinlerin üstündeki kalıcı giriş. */
  variant: 'card' | 'row'
}

/** "Haftanı anlat" kurulumuna giriş: kurulum artık Görevler'in üç kat altında saklı değil. */
export function SetupEntry({ variant }: Props) {
  const { colors } = useTheme()
  const { t } = useLang()
  // /setup yeni rota; expo-router tip üretimi güncellenene kadar cast gerekiyor.
  const open = () => router.push('/setup' as never)

  if (variant === 'row') {
    return (
      <TouchableOpacity
        onPress={open}
        accessibilityRole="button"
        style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingHorizontal: spacing[1], marginBottom: spacing[2] }}
      >
        <Ionicons name="sparkles-outline" size={18} color={palette.accent} />
        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: palette.accent }}>{t.setup_entry}</Text>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity
      onPress={open}
      accessibilityRole="button"
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3], padding: spacing[4], borderRadius: radius.lg, borderWidth: 1, borderColor: `${palette.accent}55`, backgroundColor: `${palette.accent}14` }}
    >
      <Ionicons name="sparkles-outline" size={22} color={palette.accent} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.bold, color: colors.textPrimary }}>{t.setup_card_title}</Text>
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, lineHeight: 20 }}>{t.setup_card_body}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
    </TouchableOpacity>
  )
}
