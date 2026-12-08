import { useEffect } from 'react'
import { StyleSheet, View, useWindowDimensions } from 'react-native'
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import { useTheme } from '@/src/contexts/ThemeContext'

const FLAKE_COUNT = 14
const MIN_SIZE = 3
const SIZE_STEPS = 4
const MIN_OPACITY = 0.45
const OPACITY_STEP = 0.1
const MIN_DURATION_MS = 9000
const DURATION_SPREAD_MS = 7000
const BASE_SWAY = 8
const SWAY_STEP = 4
/** İndeksten sabit, düzgün dağılan 0..1 değeri (Math.random yok: her açılışta aynı kar). */
const spread = (i: number, ratio: number) => (i * ratio) % 1

function Flake({ index, width, height, color }: { index: number; width: number; height: number; color: string }) {
  const progress = useSharedValue(0)
  const size = MIN_SIZE + (index % SIZE_STEPS)
  const x = spread(index + 1, 0.618034) * width
  const phase = spread(index + 1, 0.2718)
  const duration = MIN_DURATION_MS + spread(index + 1, 0.381966) * DURATION_SPREAD_MS
  const sway = BASE_SWAY + (index % 3) * SWAY_STEP
  const cycles = 1 + (index % 2)

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false)
    return () => cancelAnimation(progress)
  }, [progress, duration])

  const style = useAnimatedStyle(() => {
    const u = (progress.value + phase) % 1
    return {
      transform: [
        { translateX: x + Math.sin(u * Math.PI * 2 * cycles) * sway },
        { translateY: u * (height + size * 2) - size },
      ],
    }
  })

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: 0,
          top: 0,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: MIN_OPACITY + (index % SIZE_STEPS) * OPACITY_STEP,
        },
        style,
      ]}
    />
  )
}

interface SnowfallProps {
  /** Tanecik sayısı; verilmezse 14. */
  count?: number
  /** Tanecik rengi; verilmezse temanın kar rengi. */
  color?: string
  /** Karın yağdığı alan; verilmezse ekranın tamamı. Kart içinde kullanılır. */
  area?: { width: number; height: number }
}

/** Yılbaşı karı: içeriğin arkasında, dokunuşu engellemez. Hareketi azalt açıksa hiç çizilmez. */
export function Snowfall({ count = FLAKE_COUNT, color, area }: SnowfallProps) {
  const { colors } = useTheme()
  const reduceMotion = useReducedMotion()
  const window = useWindowDimensions()
  const { width, height } = area ?? window
  if (reduceMotion) return null
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      {Array.from({ length: count }, (_, i) => (
        <Flake key={i} index={i} width={width} height={height} color={color ?? colors.snow} />
      ))}
    </View>
  )
}
