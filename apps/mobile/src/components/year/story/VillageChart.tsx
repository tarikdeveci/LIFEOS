// En yoğun ay sayfasının verisi: 12 ay 12 ev. Ev boyu o ayın biten görevi, yanan pencere sayısı aynı oran;
// en yoğun ayın çatısında yıldız. Evler sırayla yükselir.
import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import Svg, { Polygon } from 'react-native-svg'
import { STAR } from '@lifeos/shared'
import { spacing, yearNight } from '@/src/theme/tokens'
import { HolidayArtView } from '../holiday/HolidayArtView'
import { useStoryEnv } from './storyEnv'

const RISE_MS = 900
const STAGGER_MS = 70
const START_MS = 300
const WINDOW_H = spacing[2]
const WINDOW_GAP = spacing[1]
const STAR_SIZE = spacing[5] + spacing[1]
const OVERHANG = spacing[1] / 2

interface HouseProps {
  index: number
  value: number
  max: number
  width: number
  minHeight: number
  maxHeight: number
  top: boolean
}

function House({ index, value, max, width, minHeight, maxHeight, top }: HouseProps) {
  const { reduceMotion } = useStoryEnv()
  const rise = useSharedValue(reduceMotion ? 1 : 0)
  const star = useSharedValue(reduceMotion ? 1 : 0)
  useEffect(() => {
    if (reduceMotion) return
    const at = START_MS + index * STAGGER_MS
    rise.value = withDelay(at, withTiming(1, { duration: RISE_MS, easing: Easing.out(Easing.cubic) }))
    star.value = withDelay(at + RISE_MS, withTiming(1, { duration: RISE_MS / 2, easing: Easing.out(Easing.back(2)) }))
  }, [reduceMotion, index, rise, star])

  const bodyHeight = value > 0 ? minHeight + (value / max) * (maxHeight - minHeight) : spacing[4]
  const rows = Math.max(1, Math.floor((bodyHeight - spacing[2]) / (WINDOW_H + WINDOW_GAP)))
  const lit = value > 0 ? Math.min(rows, Math.max(1, Math.ceil((value / max) * rows))) : 0
  const roofWidth = width + OVERHANG * 2
  const roofHeight = Math.round(width * 0.55)
  const body = useAnimatedStyle(() => ({ height: bodyHeight * rise.value }))
  const starStyle = useAnimatedStyle(() => ({ opacity: star.value, transform: [{ scale: star.value }] }))

  return (
    <View style={{ width: roofWidth, alignItems: 'center', justifyContent: 'flex-end' }}>
      {top ? (
        <Animated.View style={[{ marginBottom: spacing[1] }, starStyle]}>
          <HolidayArtView art={STAR} size={STAR_SIZE} />
        </Animated.View>
      ) : null}
      <Svg width={roofWidth} height={roofHeight} viewBox={`0 0 ${roofWidth} ${roofHeight}`}>
        <Polygon points={`0,${roofHeight} ${roofWidth / 2},0 ${roofWidth},${roofHeight}`} fill={yearNight.roof} />
      </Svg>
      <Animated.View style={[{ width, overflow: 'hidden', backgroundColor: top ? yearNight.houseTop : yearNight.house, alignItems: 'center' }, body]}>
        <View style={{ paddingTop: spacing[1], gap: WINDOW_GAP }}>
          {Array.from({ length: lit }, (_, k) => (
            <View key={k} style={{ width: Math.round(width * 0.4), height: WINDOW_H, borderRadius: 1, backgroundColor: yearNight.windowLit }} />
          ))}
        </View>
      </Animated.View>
    </View>
  )
}

interface Props {
  monthly: number[]
  /** 1-12; yıldız bu ayın evinde. */
  busiest: number | null
  /** Ay adları ve değerleri okuyucuya tek cümlede verilir. */
  monthNames: string[]
}

export function VillageChart({ monthly, busiest, monthNames }: Props) {
  const { width, height, baseline } = useStoryEnv()
  const available = width - spacing[4] * 2
  const houseWidth = Math.floor(available / 12 - spacing[1])
  const max = Math.max(1, ...monthly)
  const label = monthly.map((n, i) => `${monthNames[i] ?? ''}: ${n}`).join(', ')
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={{
        position: 'absolute',
        left: spacing[4],
        right: spacing[4],
        bottom: baseline,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
      }}
    >
      {monthly.slice(0, 12).map((value, i) => (
        <House
          key={i}
          index={i}
          value={value}
          max={max}
          width={houseWidth}
          minHeight={spacing[8]}
          maxHeight={Math.round(height * 0.2)}
          top={busiest === i + 1}
        />
      ))}
    </View>
  )
}
