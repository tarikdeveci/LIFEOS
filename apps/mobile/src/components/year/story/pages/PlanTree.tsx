// Plan sayfasının çamı: her hedef (kayıtlı ya da yazılmakta olan) çama bir süs asar.
import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { HOLIDAY_FILL, TREE, type HolidayFill } from '@lifeos/shared'
import { spacing } from '@/src/theme/tokens'
import { HolidayArtView } from '../../holiday/HolidayArtView'
import { useStoryEnv } from '../storyEnv'

const SIZE = spacing[12] * 2 + spacing[4]
const VIEWBOX = 64
const BALL = SIZE * (7 / VIEWBOX)
/** Çamın üç katında süslerin yeri (viewBox 64 içinde) ve rengi. */
const SPOTS: Array<{ x: number; y: number; fill: HolidayFill }> = [
  { x: 19, y: 52, fill: 'ribbon' },
  { x: 45, y: 50, fill: 'gold' },
  { x: 32, y: 35, fill: 'gift' },
]
const SPRING = { damping: 9, stiffness: 220, mass: 0.7 }

function Ornament({ x, y, fill, on }: { x: number; y: number; fill: HolidayFill; on: boolean }) {
  const { reduceMotion } = useStoryEnv()
  const scale = useSharedValue(on ? 1 : 0)
  useEffect(() => {
    scale.value = reduceMotion ? (on ? 1 : 0) : withSpring(on ? 1 : 0, SPRING)
  }, [on, reduceMotion, scale])
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: (x / VIEWBOX) * SIZE - BALL / 2,
          top: (y / VIEWBOX) * SIZE - BALL / 2,
          width: BALL,
          height: BALL,
          borderRadius: BALL / 2,
          backgroundColor: HOLIDAY_FILL[fill],
        },
        style,
      ]}
    />
  )
}

export function PlanTree({ goals }: { goals: number }) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: SIZE, height: SIZE }}
    >
      <HolidayArtView art={TREE} size={SIZE} />
      {SPOTS.map((spot, i) => (
        <Ornament key={i} x={spot.x} y={spot.y} fill={spot.fill} on={i < goals} />
      ))}
    </View>
  )
}
