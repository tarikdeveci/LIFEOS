import { useEffect } from 'react'
import { View, Text } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useTheme } from '../../contexts/ThemeContext'
import { radius, fontSize, fontWeight, tintOf, spacing } from '../../theme/tokens'

interface Props {
  label: string
  value: number
  target: number
  unit?: string
  color: string
}

export function ProgressBar({ label, value, target, unit = 'g', color }: Props) {
  const { colors } = useTheme()
  const pct = target > 0 ? Math.min(value / target, 1) : 0
  const over = target > 0 && value > target
  const barColor = over ? colors.warning : color
  // Cubuk acilista ve deger degisince dolar; "hareketi azalt" acikken aninda.
  const reduceMotion = useReducedMotion()
  const fill = useSharedValue(reduceMotion ? pct : 0)
  useEffect(() => {
    fill.value = reduceMotion ? pct : withTiming(pct, { duration: 700, easing: Easing.out(Easing.cubic) })
  }, [pct, reduceMotion, fill])
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }))

  // Short display values, avoid long text that causes layout shifts
  const displayValue = unit === ' kcal' ? `${value}` : `${Math.round(value)}${unit}`
  const displayTarget = unit === ' kcal' ? `${target} kcal` : `${target}${unit}`

  return (
    <View style={{ gap: spacing[1] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textSecondary, flex: 1 }}>
          {label}
        </Text>
        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: over ? colors.warning : colors.textMuted, marginLeft: spacing[2] }} numberOfLines={1}>
          {displayValue} / {displayTarget}
        </Text>
      </View>
      <View style={{ height: 7, backgroundColor: tintOf(colors, barColor), borderRadius: radius.full, overflow: 'hidden' }}>
        <Animated.View style={[{ height: '100%', backgroundColor: barColor, borderRadius: radius.full }, fillStyle]} />
      </View>
    </View>
  )
}
