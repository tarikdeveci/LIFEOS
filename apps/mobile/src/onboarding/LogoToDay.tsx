import { useEffect } from 'react'
import { View, Text } from 'react-native'
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { useTheme } from '@/src/contexts/ThemeContext'
import { fontSize, logoBlocks, radius } from '@/src/theme/tokens'

/** Logo 120 birimlik karede çizilir (docs/handoff/2026-12-02-alan-renkleri-logo.md). */
const LOGO_BOX = 120
const LOGO_RADIUS = 5

/** Saat çizelgesinin kapsadığı aralık ve sol etiket sütunu. */
const FIRST_HOUR = 7
const LAST_HOUR = 21
const LABEL_WIDTH = 40
const GRID_HOURS = [8, 10, 12, 14, 16, 18, 20]

const START_DELAY = 550
const STAGGER = 90
const MOVE_MS = 850

type Rect = [x: number, y: number, w: number, h: number]

/** Üstten alta: Planlama, Antrenman, Beslenme, yatay ayak Görevler. */
const BLOCKS: { color: string; logo: Rect; from: number; to: number }[] = [
  { color: logoBlocks.plan,      logo: [27, 16.5, 33, 22], from: 7.5,  to: 8.25 },
  { color: logoBlocks.workout,   logo: [27, 41.5, 33, 15], from: 18,   to: 19.25 },
  { color: logoBlocks.nutrition, logo: [27, 59.5, 33, 21], from: 12.5, to: 13.5 },
  { color: logoBlocks.tasks,     logo: [27, 83.5, 66, 19], from: 9,    to: 11.5 },
]

interface Props {
  width: number
  height: number
}

/**
 * Açılışın imza hareketi: logodaki dört blok ayrılıp günün saatlerine yerleşir.
 * Bloklar süs (logo rengi, yazı taşımaz); "hareketi azalt" açıkken doğrudan gün görünür.
 */
export function LogoToDay({ width, height }: Props) {
  const { colors } = useTheme()
  const reduceMotion = useReducedMotion()
  const progress = [useSharedValue(0), useSharedValue(0), useSharedValue(0), useSharedValue(0)]
  const grid = useSharedValue(0)

  useEffect(() => {
    const ease = { duration: MOVE_MS, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }
    progress.forEach((p, i) => {
      p.value = reduceMotion ? 1 : withDelay(START_DELAY + i * STAGGER, withTiming(1, ease))
    })
    grid.value = reduceMotion ? 1 : withDelay(START_DELAY + 250, withTiming(1, { duration: 500 }))
    // Paylaşılan değerler kararlı; hareket yalnız açılışta bir kez oynar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion])

  const logoSize = Math.min(width, height) * 0.82
  const scale = logoSize / LOGO_BOX
  const ox = (width - logoSize) / 2
  const oy = (height - logoSize) / 2
  const hourY = (h: number) => ((h - FIRST_HOUR) / (LAST_HOUR - FIRST_HOUR)) * height

  const gridStyle = useAnimatedStyle(() => ({ opacity: grid.value }))

  return (
    <View style={{ width, height }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width, height }, gridStyle]}>
        {GRID_HOURS.map((h) => (
          <View key={h} style={{ position: 'absolute', left: 0, right: 0, top: hourY(h) - 8, height: 16, flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ width: LABEL_WIDTH, fontSize: fontSize.xs, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>
              {String(h).padStart(2, '0')}:00
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>
        ))}
      </Animated.View>
      {BLOCKS.map((b, i) => (
        <MovingBlock
          key={b.color}
          color={b.color}
          progress={progress[i] as SharedValue<number>}
          from={[ox + b.logo[0] * scale, oy + b.logo[1] * scale, b.logo[2] * scale, b.logo[3] * scale, LOGO_RADIUS * scale]}
          to={[LABEL_WIDTH + 8, hourY(b.from), width - LABEL_WIDTH - 8, hourY(b.to) - hourY(b.from), radius.xs]}
        />
      ))}
    </View>
  )
}

type Frame = [x: number, y: number, w: number, h: number, r: number]

function MovingBlock({ color, progress, from, to }: { color: string; progress: SharedValue<number>; from: Frame; to: Frame }) {
  const style = useAnimatedStyle(() => {
    const at = (k: number) => interpolate(progress.value, [0, 1], [from[k] as number, to[k] as number])
    return { left: at(0), top: at(1), width: at(2), height: at(3), borderRadius: at(4) }
  })
  return <Animated.View style={[{ position: 'absolute', backgroundColor: color }, style]} />
}
