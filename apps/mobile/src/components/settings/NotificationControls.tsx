import type { ComponentProps } from 'react'
import { View, Text, Switch, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH } from '@/src/theme/tokens'

// Bildirim ayarı ekranının parçaları: anahtar satırı, saat seçici, bölüm başlığı.

const hourLabel = (hour: number): string => `${String(hour).padStart(2, '0')}:00`

type IconName = ComponentProps<typeof Ionicons>['name']

interface ToggleRowProps {
  icon: IconName
  title: string
  subtitle: string
  value: boolean
  onValueChange: (next: boolean) => void
}

export function ToggleRow({ icon, title, subtitle, value, onValueChange }: ToggleRowProps) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
      <Ionicons name={icon} size={18} color={colors.accent} accessible={false} importantForAccessibility="no" />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.textPrimary }}>
          {title}
        </Text>
        <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{subtitle}</Text>
      </View>
      <Switch
        accessibilityLabel={title}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.accent }}
        thumbColor={value ? colors.onFill : colors.textSubtle}
      />
    </View>
  )
}

/** Saat seçici: 0-23 arasında dolanan artır/azalt. Ek bağımlılık gerektirmez. */
export function HourStepper({ hour, onChange, disabled, label }: { hour: number; onChange: (h: number) => void; disabled?: boolean; label: string }) {
  const { colors } = useTheme()
  const { t } = useLang()
  const step = (delta: number) => onChange((hour + delta + 24) % 24)
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[1],
        opacity: disabled ? 0.35 : 1,
        marginTop: spacing[3],
        alignSelf: 'flex-start',
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <TouchableOpacity onPress={() => step(-1)} disabled={disabled} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
        accessibilityRole="button" accessibilityState={{ disabled }}
        accessibilityLabel={`${label}: ${t.acc_nf_hour_earlier}`}>
        <Ionicons name="chevron-back" size={16} color={colors.textSecondary} />
      </TouchableOpacity>
      <Text accessibilityLabel={`${label}: ${hourLabel(hour)}`} style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary, minWidth: 52, textAlign: 'center' }}>
        {hourLabel(hour)}
      </Text>
      <TouchableOpacity onPress={() => step(1)} disabled={disabled} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
        accessibilityRole="button" accessibilityState={{ disabled }}
        accessibilityLabel={`${label}: ${t.acc_nf_hour_later}`}>
        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
      </TouchableOpacity>
    </View>
  )
}

export function SectionTitle({ children }: { children: string }) {
  const { colors } = useTheme()
  return (
    <Text
      accessibilityRole="header"
      style={{
        fontSize: fontSize.sm,
        fontWeight: fontWeight.semibold,
        color: colors.textMuted,
        marginBottom: spacing[3],
      }}
    >
      {children}
    </Text>
  )
}
