// Kış köyü gecesi: üç katmanlı manzara. Arka katman (gökyüzü, ay, uzak dağ, orta tepe ve çamlar)
// içeriğin arkasında, karlı ön plan içeriğin önünde durur; sayfa değişince katmanlar farklı hızda kayar.
import { memo, type ReactNode } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { TREE } from '@lifeos/shared'
import { spacing, yearNight } from '@/src/theme/tokens'
import { HolidayArtView } from '../holiday/HolidayArtView'
import { mountainPath, hillPath, unit } from './sceneArt'
import { LAYER_SPEED, SCROLL_STEP, useStoryEnv } from './storyEnv'

const MOON = spacing[12] + spacing[4]
const MOON_TOP = spacing[12] + spacing[8]
const MOON_RIGHT = spacing[6]
const HALO_GROW = spacing[5]
const STAR_COUNT = 16
const STAR_SIZE = 2
const PINE_MIN = spacing[6] + spacing[2]
const PINE_SPREAD = spacing[6]

interface LayerProps {
  speed: number
  height: number
  bottom: number
  children: (width: number) => ReactNode
}

/** Ekrandan geniş, sayfa değişince sola kayan katman. Hareketi azalt açıkken durur. */
function Layer({ speed, height, bottom, children }: LayerProps) {
  const { scroll, width: screen, pageCount, reduceMotion } = useStoryEnv()
  const shift = reduceMotion ? 0 : SCROLL_STEP * screen * speed
  const width = Math.ceil(screen + Math.max(0, pageCount - 1) * shift)
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: -scroll.value * shift }] }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, bottom, width, height }, style]}>
      {children(width)}
    </Animated.View>
  )
}

function Pine({ size }: { size: number }) {
  const { festive } = useStoryEnv()
  if (festive) return <HolidayArtView art={TREE} size={size} />
  return (
    <Svg width={size * 0.6} height={size} viewBox="0 0 30 50">
      <Path d="M15 0 L30 38 L18 38 L18 50 L12 50 L12 38 L0 38Z" fill={yearNight.far} />
    </Svg>
  )
}

const Sky = memo(function Sky({ width, height, moon }: { width: number; height: number; moon: boolean }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width, height }}>
      {Array.from({ length: STAR_COUNT }, (_, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: unit(i, 3) * width,
            top: unit(i, 7) * height * 0.5,
            width: STAR_SIZE + (i % 2),
            height: STAR_SIZE + (i % 2),
            borderRadius: STAR_SIZE,
            backgroundColor: yearNight.text,
            opacity: 0.35 + (i % 3) * 0.2,
          }}
        />
      ))}
      {moon ? (
        <>
          <View
            style={{
              position: 'absolute',
              top: MOON_TOP - HALO_GROW,
              right: MOON_RIGHT - HALO_GROW,
              width: MOON + HALO_GROW * 2,
              height: MOON + HALO_GROW * 2,
              borderRadius: MOON,
              backgroundColor: yearNight.moon,
              opacity: 0.08,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: MOON_TOP,
              right: MOON_RIGHT,
              width: MOON,
              height: MOON,
              borderRadius: MOON / 2,
              backgroundColor: yearNight.moon,
            }}
          />
        </>
      ) : null}
    </View>
  )
})

/** Gökyüzünden orta tepelere kadar olan arka katmanlar. `moon` kapalıyken ay çizilmez: form sayfalarında başlığın yanındaki çamla çakışmasın. */
export function NightBack({ moon = true }: { moon?: boolean }) {
  const { width, height, groundHeight } = useStoryEnv()
  const midHeight = Math.round(height * 0.12)
  const farHeight = Math.round(height * 0.2)
  const midBottom = Math.round(groundHeight * 0.5)
  const farBottom = midBottom + Math.round(midHeight * 0.4)
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
      <Sky width={width} height={height} moon={moon} />
      <Layer speed={LAYER_SPEED.far} height={farHeight} bottom={farBottom}>
        {(w) => (
          <Svg width={w} height={farHeight}>
            <Path d={mountainPath(w, farHeight, 5)} fill={yearNight.far} />
          </Svg>
        )}
      </Layer>
      <Layer speed={LAYER_SPEED.mid} height={midHeight} bottom={midBottom}>
        {(w) => (
          <>
            <Svg width={w} height={midHeight} style={{ position: 'absolute', left: 0, bottom: 0 }}>
              <Path d={hillPath(w, midHeight, 11, 0.3, 0.6)} fill={yearNight.mid} />
            </Svg>
            {Array.from({ length: Math.ceil(w / (width * 0.28)) }, (_, i) => (
              <View key={i} style={{ position: 'absolute', left: (i + 0.3 + unit(i, 9) * 0.5) * width * 0.28, bottom: midHeight * 0.18 }}>
                <Pine size={PINE_MIN + unit(i, 13) * PINE_SPREAD} />
              </View>
            ))}
          </>
        )}
      </Layer>
    </View>
  )
}

/** Karlı ön plan: içeriğin önünde, dokunuşu engellemez. */
export function NightFront() {
  const { groundHeight } = useStoryEnv()
  return (
    <Layer speed={LAYER_SPEED.front} height={groundHeight} bottom={0}>
      {(w) => (
        <Svg width={w} height={groundHeight}>
          <Path d={hillPath(w, groundHeight, 21, 0.18, 0.5)} fill={yearNight.snowBank} />
        </Svg>
      )}
    </Layer>
  )
}
