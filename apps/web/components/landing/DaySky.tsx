'use client'

import { useEffect, useRef } from 'react'
import { onDayChange } from './dayTime'

type RGB = readonly [number, number, number]

// Günün göğü: dakika, tepe rengi, ufuk rengi, yıldız görünürlüğü. Her renk beyaz yazıyla en az
// 4.5:1 karşıtlıkta kalacak kadar koyu (DESIGN.md, Tanıtım sayfası: gök açık temaya dönmez).
const SKY: readonly (readonly [number, RGB, RGB, number])[] = [
  [330, [6, 9, 20], [10, 14, 34], 1],
  [415, [9, 13, 34], [70, 44, 82], 0.5],
  [450, [14, 22, 52], [146, 80, 76], 0],
  [540, [15, 33, 72], [54, 100, 146], 0],
  [780, [18, 42, 90], [58, 108, 156], 0],
  [1080, [32, 25, 68], [186, 86, 50], 0],
  [1170, [17, 15, 42], [92, 42, 80], 0.3],
  [1260, [6, 9, 20], [16, 18, 40], 1],
  [1440, [6, 9, 20], [12, 14, 32], 1],
]

const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => Math.round(v + ((b[i] ?? v) - v) * t)).join(' ')

function skyAt(min: number) {
  let i = 0
  while (i < SKY.length - 2 && min > (SKY[i + 1]?.[0] ?? 0)) i++
  const [m0, top0, hor0, s0] = SKY[i]!
  const [m1, top1, hor1, s1] = SKY[i + 1]!
  const t = Math.min(1, Math.max(0, (min - m0) / (m1 - m0)))
  return { top: mix(top0, top1, t), horizon: mix(hor0, hor1, t), stars: s0 + (s1 - s0) * t }
}

// Yıldızlar sabit: aynı tohumla her açılışta aynı gökyüzü.
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453
    return x - Math.floor(x)
  }
  // Sunucu ve istemci aynı metni üretsin diye yuvarlanır (hidrasyon uyuşmazlığı).
  const q = (v: number) => Math.round(v * 100) / 100
  return { x: q(r(1) * 100), y: q(r(2) * 62), s: r(3) > 0.85 ? 1.6 : 1, o: q(0.35 + r(4) * 0.6) }
})

// Sayfanın arkasındaki gök. Saat kaydırmayla ilerler; renk CSS değişkeniyle güncellenir,
// React yeniden çizmez. Kaydırmaya bağlı tek geçiş olduğu için hareketi azalt ayarında da kalır.
export function DaySky() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    return onDayChange(({ minutes }) => {
      const sky = skyAt(minutes)
      el.style.setProperty('--sky-top', sky.top)
      el.style.setProperty('--sky-horizon', sky.horizon)
      el.style.setProperty('--stars', sky.stars.toFixed(3))
    })
  }, [])

  return (
    <div ref={ref} aria-hidden className="landing-sky">
      <div className="landing-stars">
        {STARS.map((s, i) => (
          <i
            key={i}
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.s * 2}px`, height: `${s.s * 2}px`, opacity: s.o }}
          />
        ))}
      </div>
    </div>
  )
}
