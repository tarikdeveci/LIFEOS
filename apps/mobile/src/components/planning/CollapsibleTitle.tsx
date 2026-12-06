import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useTheme } from '@/src/contexts/ThemeContext'
import { fontSize, fontWeight, spacing, MIN_TOUCH, tintOf } from '@/src/theme/tokens'

interface Props {
  title: string
  /** Kapalıyken başlığın yanında görünen tek satırlık durum, ör. "1/3 tamam". */
  summary: string
  open: boolean
  onToggle: () => void
  onAdd: () => void
  addLabel: string
}

/** Haftalık kartların başlığı: kapalıyken tek satır özet, dokununca içerik açılır. */
export function CollapsibleTitle({ title, summary, open, onToggle, onAdd, addLabel }: Props) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3], marginBottom: open ? spacing[3] : 0 }}>
      <TouchableOpacity onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} hitSlop={8}
        style={{ flex: 1, minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
        <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.bold, color: colors.textPrimary }} numberOfLines={1}>{title}</Text>
        <Text style={{ flex: 1, fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'right' }} numberOfLines={2}>{summary}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      </TouchableOpacity>
      <TouchableOpacity onPress={onAdd} accessibilityRole="button" accessibilityLabel={addLabel} hitSlop={6}
        style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: tintOf(colors, colors.domain.plan), alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="add" size={18} color={colors.domain.plan} />
      </TouchableOpacity>
    </View>
  )
}
