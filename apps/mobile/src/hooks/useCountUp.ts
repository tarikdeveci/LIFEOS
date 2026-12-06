import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'react-native-reanimated'

const DURATION_MS = 700

/**
 * Sayiyi onceki degerinden yenisine yumusakca sayar (ease-out). Ilk gosterimde
 * 0'dan baslar. "Hareketi azalt" acikken dogrudan hedef deger doner.
 */
export function useCountUp(target: number): number {
  const reduceMotion = useReducedMotion()
  const [shown, setShown] = useState(reduceMotion ? target : 0)
  const from = useRef(reduceMotion ? target : 0)

  useEffect(() => {
    if (reduceMotion || !Number.isFinite(target)) {
      from.current = target
      setShown(target)
      return
    }
    const start = from.current
    const t0 = Date.now()
    let frame = 0
    const step = () => {
      const p = Math.min(1, (Date.now() - t0) / DURATION_MS)
      const eased = 1 - Math.pow(1 - p, 3)
      const v = start + (target - start) * eased
      from.current = v
      setShown(v)
      if (p < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, reduceMotion])

  return shown
}
