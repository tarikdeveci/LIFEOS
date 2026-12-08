// Sayfaların ortak parçaları: çerçeve, dev sayı, satırlar ve ileri geri düğmeleri.
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useLang } from '@/src/contexts/LangContext'
import { Button } from '@/src/components/ui/Button'
import { MIN_TOUCH, fontSize, fontWeight, radius, spacing, yearNight } from '@/src/theme/tokens'
import { NightFront } from './NightScene'
import { useStoryEnv, useTextEntering } from './storyEnv'

/** Üstteki ilerleme çubukları ve geri düğmesinin kapladığı yükseklik. */
export const HEADER_HEIGHT = MIN_TOUCH + spacing[4]
/** Metin bloğu ekranın üstünden bu oranda aşağıda başlar (ay ve kızak üstte kalır). */
const TEXT_TOP = 0.22

interface FrameProps {
  /** Sahne nesneleri (evler, karakterler): karlı ön planın arkasında çizilir. */
  scene?: ReactNode
  /** Uzun sayfalar (form, AI yorumu): metin üstten başlar. */
  compact?: boolean
  children: ReactNode
}

export function StoryFrame({ scene, compact = false, children }: FrameProps) {
  const { height } = useStoryEnv()
  return (
    <View style={StyleSheet.absoluteFill}>
      {scene ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {scene}
        </View>
      ) : null}
      <NightFront />
      <View
        pointerEvents="box-none"
        style={{ flex: 1, paddingHorizontal: spacing[6], paddingTop: compact ? HEADER_HEIGHT : Math.max(HEADER_HEIGHT, height * TEXT_TOP) }}
      >
        {children}
      </View>
    </View>
  )
}

/** Dev sayı ya da ad: tek satır, sığmazsa küçülür. */
export function BigNumber({ text }: { text: string }) {
  const entering = useTextEntering(0)
  return (
    <Animated.View entering={entering}>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.5}
        style={{ fontSize: fontSize.story, fontWeight: fontWeight.extrabold, color: yearNight.text, letterSpacing: -spacing[1] / 2 }}
      >
        {text}
      </Text>
    </Animated.View>
  )
}

export function Eyebrow({ text }: { text: string }) {
  const entering = useTextEntering(0)
  return (
    <Animated.Text entering={entering} style={{ fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: yearNight.textMuted }}>
      {text}
    </Animated.Text>
  )
}

export function StoryLine({ text, delay = 200 }: { text: string; delay?: number }) {
  const entering = useTextEntering(delay)
  return (
    <Animated.Text entering={entering} style={{ fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: yearNight.text }}>
      {text}
    </Animated.Text>
  )
}

interface NavProps {
  onPrev?: () => void
  onNext?: () => void
  nextLabel?: string
  /** Sayfanın kendi ana düğmesi varsa "Sonraki" ikincil görünür. */
  quiet?: boolean
}

/** Görünür "Önceki" ve "Sonraki": gece yüzeyinde, karlı zeminde de okunur. */
export function StoryNav({ onPrev, onNext, nextLabel, quiet = false }: NavProps) {
  const { t } = useLang()
  if (!onPrev && !onNext) return null
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: spacing[2],
        padding: spacing[2],
        borderRadius: radius.xl,
        backgroundColor: yearNight.surface,
        borderWidth: 1,
        borderColor: yearNight.border,
      }}
    >
      {onPrev ? (
        <View style={{ flex: 1 }}>
          <Button label={t.year_story_prev} icon="chevron-back" variant="ghost" onPress={onPrev} fullWidth />
        </View>
      ) : null}
      {onNext ? (
        <View style={{ flex: 1 }}>
          <Button label={nextLabel ?? t.year_story_next} variant={quiet ? 'secondary' : 'primary'} onPress={onNext} fullWidth />
        </View>
      ) : null}
    </View>
  )
}
