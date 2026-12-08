// Hikâyenin sayfa gezgini: sıra, otomatik ilerleme, duraklatma ve ilerleme çubuğu değeri.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { Easing, cancelAnimation, runOnJS, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import type { YearStoryPage } from '@lifeos/shared'

/** Veri sayfası kendiliğinden bu sürede geçer. */
export const PAGE_MS = 6000

/** Sayfa çevirmeyi dokunuşla yapmayan sayfalar: metin alanı, düğme ya da uzun metin içerir. */
export const MANUAL_PAGES: ReadonlySet<YearStoryPage> = new Set<YearStoryPage>(['ai', 'plan', 'share'])

export function useScreenReader(): boolean {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    let alive = true
    void AccessibilityInfo.isScreenReaderEnabled().then((on) => { if (alive) setEnabled(on) })
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setEnabled)
    return () => {
      alive = false
      sub.remove()
    }
  }, [])
  return enabled
}

export function useStoryPager(pages: YearStoryPage[]) {
  const reduceMotion = useReducedMotion()
  const screenReader = useScreenReader()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const progress = useSharedValue(0)
  const elapsed = useRef(0)
  const last = Math.max(0, pages.length - 1)
  const current = Math.min(index, last)
  const page: YearStoryPage = pages[current] ?? 'plan'
  const assisted = reduceMotion || screenReader
  const auto = !assisted && !MANUAL_PAGES.has(page)

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last])
  const prev = useCallback(() => setIndex((i) => Math.max(0, Math.min(i, last) - 1)), [last])
  const jumpTo = useCallback((target: YearStoryPage) => {
    const at = pages.indexOf(target)
    if (at >= 0) setIndex(at)
  }, [pages])

  // Sayfa değişince çubuk sıfırlanır; otomatik geçmeyen sayfada dolu kalır.
  useEffect(() => {
    cancelAnimation(progress)
    elapsed.current = 0
    progress.value = auto ? 0 : 1
  }, [current, auto, progress])

  // Duraklatınca çubuk durur, bırakınca kalan süreyle devam eder.
  useEffect(() => {
    if (!auto || paused) return
    const startedAt = Date.now()
    progress.value = withTiming(1, { duration: Math.max(0, PAGE_MS - elapsed.current), easing: Easing.linear }, (finished) => {
      if (finished) runOnJS(next)()
    })
    return () => {
      elapsed.current += Date.now() - startedAt
      cancelAnimation(progress)
    }
  }, [auto, paused, current, next, progress])

  return { index: current, page, count: pages.length, progress, paused, setPaused, next, prev, jumpTo, auto, assisted }
}
