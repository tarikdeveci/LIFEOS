import { View, Text } from 'react-native'
import { useCountUp } from '../../hooks/useCountUp'
import { useTheme } from '../../contexts/ThemeContext'
import { radius, fontSize, spacing } from '../../theme/tokens'

interface Props {
  label: string
  value: string | number
  /** Alan rengi: sadece etiketin yanindaki noktada gorunur (DESIGN: renk veride). */
  color?: string
  flex?: number
}

export function StatCard({ label, value, color, flex = 1 }: Props) {
  const { colors } = useTheme()
  const counted = useCountUp(typeof value === 'number' ? value : 0)
  const shown = typeof value === 'number' ? (Number.isInteger(value) ? Math.round(counted) : counted.toFixed(1)) : value

  return (
    <View
      style={{
        flex,
        backgroundColor: colors.glassInner,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing[3],
        gap: 4,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {color && <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: color }} />}
        <Text style={{ fontSize: fontSize.xs, color: colors.textMuted, fontWeight: '500' }}>{label}</Text>
      </View>
      <Text style={{ fontSize: fontSize.xl, fontWeight: '800', color: colors.textPrimary }}>{shown}</Text>
    </View>
  )
}
