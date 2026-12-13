// Sahne karakterleri: yalnız yılbaşı mevsiminde çizilir, kenardan girer (yalnız transform), metne dokunmaz.
import { useEffect } from 'react'
import { View, type ViewStyle } from 'react-native'
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { GIFT, HOLIDAY_FILL, SANTA, type HolidayArt } from '@lifeos/shared'
import { spacing } from '@/src/theme/tokens'
import { HolidayArtView } from '../holiday/HolidayArtView'
import { useStoryEnv } from './storyEnv'

const ENTER_MS = 400
const HIDDEN = {
  pointerEvents: 'none' as const,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants' as const,
}
const MOON_LINE = spacing[12] + spacing[8]

interface CharProps {
  art: HolidayArt
  size: number
  from: 'left' | 'right'
  delay?: number
  /** Yatay yer: `left` ya da `right` verilir; dikeyde taban çizgisi (`bottom`) ya da `top`. */
  style: ViewStyle
}

/** Kenardan sahneye kayarak giren karakter. Mevsim dışında hiç çizilmez; hareketi azalt açıkken yerinde durur. */
export function StoryChar({ art, size, from, delay = 250, style }: CharProps) {
  const { festive, reduceMotion, width } = useStoryEnv()
  const x = useSharedValue(reduceMotion ? 0 : from === 'left' ? -width : width)
  useEffect(() => {
    if (reduceMotion) return
    x.value = withDelay(delay, withTiming(0, { duration: ENTER_MS, easing: Easing.out(Easing.cubic) }))
  }, [reduceMotion, delay, x])
  const motion = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))
  if (!festive) return null
  return (
    <Animated.View {...HIDDEN} style={[{ position: 'absolute' }, style, motion]}>
      <HolidayArtView art={art} size={size} />
    </Animated.View>
  )
}

const SLEIGH_W = spacing[12] * 2 + spacing[2]
const SLEIGH_H = spacing[12]
const CROSS_MS = 6500

/** Açılışta bir kez ayın önünden geçen kızak. */
export function SantaSleigh() {
  const { festive, reduceMotion, width } = useStoryEnv()
  const p = useSharedValue(0)
  useEffect(() => {
    if (reduceMotion) return
    p.value = withDelay(500, withTiming(1, { duration: CROSS_MS, easing: Easing.inOut(Easing.sin) }))
  }, [reduceMotion, p])
  const motion = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(p.value, [0, 1], [-SLEIGH_W, width]) },
      { translateY: interpolate(p.value, [0, 0.6, 1], [spacing[8], -spacing[1], -spacing[6]]) },
      { rotate: '-4deg' },
    ],
  }))
  if (!festive || reduceMotion) return null
  return (
    <Animated.View
      {...HIDDEN}
      style={[{ position: 'absolute', left: 0, top: MOON_LINE, width: SLEIGH_W, height: SLEIGH_H + spacing[2] }, motion]}
    >
      <View style={{ position: 'absolute', left: spacing[8], top: 0 }}>
        <HolidayArtView art={SANTA} size={spacing[10]} />
      </View>
      <Svg width={SLEIGH_W} height={spacing[6]} viewBox="0 0 90 24" style={{ position: 'absolute', left: 0, top: spacing[6] + spacing[2] }}>
        <Path d="M10 2 H70 C76 2 78 8 74 12 L70 16 H12 Z" fill={HOLIDAY_FILL.suit} />
        <Path d="M4 22 H78 C84 22 88 18 86 14" stroke={HOLIDAY_FILL.gold} strokeWidth={3} fill="none" strokeLinecap="round" />
      </Svg>
    </Animated.View>
  )
}

const RUN_MS = 3200
const RUN_SIZE = spacing[12] + spacing[8]
const BOBS = 8

/** Antrenman sayfasında soldan koşup duran Noel Baba; koşarken hafifçe zıplar. */
export function JoggingSanta() {
  const { festive, reduceMotion, width, baseline } = useStoryEnv()
  const stop = width * 0.58
  const p = useSharedValue(reduceMotion ? 1 : 0)
  useEffect(() => {
    if (reduceMotion) return
    p.value = withDelay(300, withTiming(1, { duration: RUN_MS, easing: Easing.out(Easing.quad) }))
  }, [reduceMotion, p])
  const motion = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(p.value, [0, 1], [-RUN_SIZE, stop]) },
      { translateY: -Math.abs(Math.sin(p.value * Math.PI * BOBS)) * spacing[2] },
    ],
  }))
  if (!festive) return null
  return (
    <Animated.View {...HIDDEN} style={[{ position: 'absolute', left: 0, bottom: baseline }, motion]}>
      <HolidayArtView art={SANTA} size={RUN_SIZE} />
    </Animated.View>
  )
}

const BOX = spacing[8] + spacing[1]
const MAX_BOXES = 6
const DROP_MS = 420

function Box({ index, lean }: { index: number; lean: number }) {
  const { reduceMotion, baseline } = useStoryEnv()
  const p = useSharedValue(reduceMotion ? 1 : 0)
  useEffect(() => {
    if (reduceMotion) return
    p.value = withDelay(500 + index * 140, withTiming(1, { duration: DROP_MS, easing: Easing.out(Easing.back(1.6)) }))
  }, [reduceMotion, index, p])
  const motion = useAnimatedStyle(() => ({
    opacity: p.value > 0 ? 1 : 0,
    transform: [{ translateY: interpolate(p.value, [0, 1], [-spacing[10] * 3, 0]) }, { translateX: lean }],
  }))
  return (
    <Animated.View style={[{ position: 'absolute', right: spacing[8], bottom: baseline + index * (BOX - spacing[1]) }, motion]}>
      <HolidayArtView art={GIFT} size={BOX} />
    </Animated.View>
  )
}

/** Biten görevler: elf hediye taşır, paketler üst üste dizilir. */
export function GiftStack({ count }: { count: number }) {
  const { festive } = useStoryEnv()
  if (!festive) return null
  const boxes = Math.max(1, Math.min(count, MAX_BOXES))
  return (
    <View {...HIDDEN} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      {Array.from({ length: boxes }, (_, i) => (
        <Box key={i} index={i} lean={i % 2 === 0 ? 0 : spacing[1]} />
      ))}
    </View>
  )
}
