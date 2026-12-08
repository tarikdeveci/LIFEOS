// Hikâye sahnesinin ortak ortamı: ölçüler, mevsim, hareket tercihi ve manzara kaydırma değeri.
import { createContext, useContext, type ReactNode } from 'react'
import { useWindowDimensions } from 'react-native'
import { FadeInDown, useReducedMotion, type SharedValue } from 'react-native-reanimated'

/** Her sayfa geçişinde manzara bu kadar (ekran genişliği oranı) kayar; katman hızı bununla çarpılır. */
export const SCROLL_STEP = 0.18
/** Katmanların hızı: uzak dağ yavaş, köy orta, karlı ön plan hızlı. */
export const LAYER_SPEED = { far: 0.25, mid: 0.5, front: 0.9 } as const
export const ENTER_MS = 450

interface StoryEnvValue {
  festive: boolean
  reduceMotion: boolean
  width: number
  height: number
  /** Sayfa sırası, geçişte animasyonla değişir; manzara bundan kayar. */
  scroll: SharedValue<number>
  pageCount: number
  /** Karlı ön planın yüksekliği (dp); köy ve karakterler bunun üstünde durur. */
  groundHeight: number
  /** Karakterlerin ve evlerin tabanı: ön planın içine biraz gömülü. */
  baseline: number
}

const StoryEnv = createContext<StoryEnvValue | null>(null)

interface ProviderProps {
  festive: boolean
  scroll: SharedValue<number>
  pageCount: number
  children: ReactNode
}

export function StoryEnvProvider({ festive, scroll, pageCount, children }: ProviderProps) {
  const reduceMotion = useReducedMotion()
  const { width, height } = useWindowDimensions()
  const groundHeight = Math.round(height * 0.15)
  const value: StoryEnvValue = { festive, reduceMotion, width, height, scroll, pageCount, groundHeight, baseline: Math.round(groundHeight * 0.5) }
  return <StoryEnv.Provider value={value}>{children}</StoryEnv.Provider>
}

export function useStoryEnv(): StoryEnvValue {
  const env = useContext(StoryEnv)
  if (!env) throw new Error('useStoryEnv must be used inside StoryEnvProvider')
  return env
}

/** Metin girişi: aşağıdan yumuşakça gelir; hareketi azalt açıksa yok. */
export function useTextEntering(delayMs = 0) {
  const { reduceMotion } = useStoryEnv()
  return reduceMotion ? undefined : FadeInDown.duration(ENTER_MS).delay(delayMs)
}
