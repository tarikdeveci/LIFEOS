import { View, Text } from 'react-native'
import { useCountUp } from '../../hooks/useCountUp'
import { useTheme } from '../../contexts/ThemeContext'
import { radius, fontSize, spacing, fontWeight } from '../../theme/tokens'

interface Props {
  label: string
  value: string | number
  flex?: number
}

/**
 * Nötr sayı kutusu. Alan rengi taşımaz (DESIGN: renk veride); renk, hedefe göre dolan
 * çubukta ve sekme ikonunda. Etiket yanındaki renk karesi bilgi taşımadığı için kaldırıldı.
 */
export function StatCard({ label, value, flex = 1 }: Props) {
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
        gap: spacing[1],
      }}
    >
      <Text style={{ fontSize: fontSize.xs, color: colors.textMuted, fontWeight: fontWeight.medium }}>{label}</Text>
      <Text style={{ fontSize: fontSize.xl, fontWeight: fontWeight.extrabold, color: colors.textPrimary }}>{shown}</Text>
    </View>
  )
}

interface StatGridProps {
  items: { label: string; value: string | number }[]
}

/** Kutuları ikişerli satırlara dizer; tek kalan kutu satırın yarısını kaplar. */
export function StatGrid({ items }: StatGridProps) {
  const rows: StatGridProps['items'][] = []
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2))
  return (
    <View style={{ gap: spacing[2] }}>
      {rows.map((row) => (
        <View key={row.map((item) => item.label).join('|')} style={{ flexDirection: 'row', gap: spacing[2] }}>
          {row.map((item) => <StatCard key={item.label} label={item.label} value={item.value} />)}
          {row.length === 1 && <View style={{ flex: 1 }} />}
        </View>
      ))}
    </View>
  )
}
