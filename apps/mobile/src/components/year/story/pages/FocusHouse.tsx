// Odak sayfasının sahnesi: penceresinde mum yanan bir ev (yılbaşında çatıda ışık dizisi).
import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import Svg, { Path, Polygon } from 'react-native-svg'
import { HOLIDAY_FILL, LIGHTS } from '@lifeos/shared'
import { spacing, yearNight } from '@/src/theme/tokens'
import { HolidayArtView } from '../../holiday/HolidayArtView'
import { useStoryEnv } from '../storyEnv'

const BODY_W = spacing[12] * 2
const BODY_H = spacing[12] + spacing[10]
const ROOF_H = spacing[8] + spacing[4]
const WINDOW_W = spacing[8]
const WINDOW_H = spacing[10]
const FLICKER_MS = 900

export function FocusHouse() {
  const { reduceMotion, baseline, festive } = useStoryEnv()
  const glow = useSharedValue(1)
  useEffect(() => {
    if (reduceMotion) return
    glow.value = withRepeat(withTiming(0.55, { duration: FLICKER_MS, easing: Easing.inOut(Easing.sin) }), -1, true)
  }, [reduceMotion, glow])
  const halo = useAnimatedStyle(() => ({ opacity: glow.value * 0.5, transform: [{ scale: 0.9 + glow.value * 0.15 }] }))
  const flame = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.85 + glow.value * 0.25 }] }))

  return (
    <View pointerEvents="none" style={{ position: 'absolute', right: spacing[6], bottom: baseline, alignItems: 'center' }}>
      {festive ? (
        <View style={{ position: 'absolute', top: ROOF_H - spacing[2], zIndex: 1 }}>
          <HolidayArtView art={LIGHTS} size={spacing[4]} />
        </View>
      ) : null}
      <Svg width={BODY_W + spacing[3]} height={ROOF_H} viewBox={`0 0 ${BODY_W + spacing[3]} ${ROOF_H}`}>
        <Polygon points={`0,${ROOF_H} ${(BODY_W + spacing[3]) / 2},0 ${BODY_W + spacing[3]},${ROOF_H}`} fill={yearNight.roof} />
      </Svg>
      <View style={{ width: BODY_W, height: BODY_H, backgroundColor: yearNight.houseTop, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={[
            { position: 'absolute', width: WINDOW_W * 2, height: WINDOW_W * 2, borderRadius: WINDOW_W, backgroundColor: yearNight.windowLit },
            halo,
          ]}
        />
        <View style={{ width: WINDOW_W, height: WINDOW_H, backgroundColor: yearNight.windowLit, alignItems: 'center', justifyContent: 'flex-end', borderRadius: 2 }}>
          <View style={{ width: spacing[1] + 2, height: spacing[3], backgroundColor: yearNight.text, borderRadius: 1 }} />
          <Animated.View style={[{ position: 'absolute', bottom: spacing[3] }, flame]}>
            <Svg width={spacing[2]} height={spacing[3]} viewBox="0 0 8 12">
              <Path d="M4 0 C7 4 8 7 4 11 C0 7 1 4 4 0 Z" fill={HOLIDAY_FILL.suit} />
            </Svg>
          </Animated.View>
        </View>
      </View>
    </View>
  )
}
