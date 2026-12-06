import type { ComponentProps } from 'react'
import { Pressable, Text, ActivityIndicator, type ViewStyle, type StyleProp } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useTheme } from '../../contexts/ThemeContext'
import { radius, fontSize, fontWeight, spacing, tintOf, MIN_TOUCH, type Domain } from '../../theme/tokens'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)
// Basinca kucul, birakinca hafif yaylanarak geri gel; "hareketi azalt" acikken yok.
const PRESS_SCALE = 0.96
const SPRING = { damping: 14, stiffness: 420, mass: 0.6 }

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface Props {
  label: string
  onPress: () => void
  variant?: Variant
  size?: Size
  loading?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  fullWidth?: boolean
  icon?: ComponentProps<typeof Ionicons>['name']
  accessibilityLabel?: string
  /** secondary için alan rengi; yoksa görevlerin rengi (accent). primary her zaman mürekkep rengi. */
  tone?: Domain
}

// Her boyut en az MIN_TOUCH yüksekliğinde (DESIGN.md 3); sm sadece yazıyı küçültür.
const sizeMap = {
  sm: { px: spacing[3], py: spacing[2], fontSize: fontSize.sm, radius: radius.md },
  md: { px: spacing[5], py: 13, fontSize: fontSize.base, radius: radius.lg },
  lg: { px: spacing[6], py: 16, fontSize: fontSize.lg, radius: radius.xl },
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  fullWidth = false,
  icon,
  accessibilityLabel,
  tone,
}: Props) {
  const { colors } = useTheme()
  const s = sizeMap[size]
  const isDisabled = disabled || loading
  const tint = tone ? colors.domain[tone] : colors.accent
  const reduceMotion = useReducedMotion()
  const scale = useSharedValue(1)
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))
  const press = (to: number) => { if (!reduceMotion) scale.value = withSpring(to, SPRING) }

  const bg: Record<Variant, string> = {
    primary: colors.ink,
    secondary: tintOf(colors, tint),
    ghost: 'transparent',
    danger: colors.danger,
  }

  const textColor: Record<Variant, string> = {
    primary: colors.onInk,
    secondary: tint,
    ghost: colors.textMuted,
    danger: colors.onFill,
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => press(PRESS_SCALE)}
      onPressOut={() => press(1)}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        {
          backgroundColor: bg[variant],
          borderRadius: s.radius,
          paddingHorizontal: s.px,
          paddingVertical: s.py,
          minHeight: MIN_TOUCH,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: spacing[2],
          opacity: isDisabled ? 0.55 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
        pressStyle,
      ]}
    >
      {loading && <ActivityIndicator size="small" color={textColor[variant]} />}
      {!loading && icon && <Ionicons name={icon} size={s.fontSize + 2} color={textColor[variant]} />}
      <Text style={{ flexShrink: 1, textAlign: 'center', fontSize: s.fontSize, fontWeight: fontWeight.semibold, color: textColor[variant] }}>
        {label}
      </Text>
    </AnimatedPressable>
  )
}
