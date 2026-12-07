'use client'

import { motion, type Variants } from 'motion/react'
import type { ChapterKey } from './copy'
import { EASE } from './primitives'

// Telefonun içindeki gerçek arayüzün kısa hareketi. Yeni arayüz çizilmez: ekran görüntüsünün
// kendi parçaları (dilim) yer değiştirir ya da çubukların üstündeki ince maske açılır.
// Koordinatlar 720x1600 ekran görüntüsüne göre; ekran değişirse burası da güncellenir.
// Ebeveyn `rest` ve `live` durumlarını verir; `rest` gecikmeli ve anlık döner, ekran o sırada görünmez.

const W = 720
const H = 1600
const SCREEN_BG = 'rgb(243 243 245)'
const pct = (v: number, of: number) => `${(v / of) * 100}%`
const RESET = { duration: 0, delay: 1 }

interface BandProps {
  src: string
  top: number
  height: number
}

// Ekranın top..top+height bandını gösteren dilim; yerleşimi saran motion kutusu belirler.
function Band({ src, top, height }: BandProps) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-x-0 bg-[length:100%_100%]"
        style={{ backgroundImage: `url(${src})`, top: pct(-top, height), height: pct(H, height) }}
      />
    </div>
  )
}

const box = (top: number, height: number) => ({ top: pct(top, H), height: pct(height, H) })

// Görevler: liste karışık başlar, en önemlisi üste çıkacak şekilde öncelik sırasına oturur.
const ROW_TOP = 455
const ROW = 166.75
const START_SLOT = [2, 4, 1, 3, 0]

function Tasks({ src }: { src: string }) {
  return (
    <div className="absolute inset-x-0" style={{ ...box(ROW_TOP, ROW * 5), background: SCREEN_BG }}>
      {START_SLOT.map((slot, i) => {
        const v: Variants = {
          rest: { y: `${(slot - i) * 100}%`, transition: RESET },
          live: { y: '0%', transition: { duration: 1.1, delay: 0.35 + i * 0.06, ease: EASE } },
        }
        return (
          <motion.div key={i} variants={v} className="absolute inset-x-0" style={{ top: pct(i * ROW, ROW * 5), height: pct(ROW, ROW * 5) }}>
            <Band src={src} top={ROW_TOP + i * ROW} height={ROW} />
          </motion.div>
        )
      })}
    </div>
  )
}

// Maske: çubuğun dolu kısmını kendi zemin rengiyle örter, soldan sağa açılır.
interface BarProps {
  x0: number
  x1: number
  y0: number
  y1: number
  color: string
  delay: number
  frame?: { top: number; height: number }
}

function Bar({ x0, x1, y0, y1, color, delay, frame = { top: 0, height: H } }: BarProps) {
  const v: Variants = {
    rest: { scaleX: 1, transition: RESET },
    live: { scaleX: 0, transition: { duration: 1.3, delay, ease: EASE } },
  }
  return (
    <motion.span
      variants={v}
      className="absolute origin-right rounded-full"
      style={{
        left: pct(x0, W),
        width: pct(x1 - x0, W),
        top: pct(y0 - frame.top, frame.height),
        height: pct(y1 - y0, frame.height),
        background: color,
      }}
    />
  )
}

// Planlama: günün blokları sırayla yerine oturur, şu anki bloğun ilerleme çubuğu dolar.
const PLAN_BANDS = [
  [403, 427],
  [835, 115],
  [958, 142],
  [1106, 326],
] as const

// Çubuğun sağ ucu dile göre: iki dilin ekranı farklı saatlerde çekildi, ilerleme farklı.
const PLAN_BAR_END = { tr: 302, en: 237 }

function Plan({ src, tr }: { src: string; tr: boolean }) {
  return (
    <div className="absolute inset-x-0" style={{ ...box(400, 1032), background: SCREEN_BG }}>
      {PLAN_BANDS.map(([top, height], i) => {
        const v: Variants = {
          rest: { opacity: 0, y: '14%', transition: RESET },
          live: { opacity: 1, y: '0%', transition: { duration: 0.9, delay: 0.3 + i * 0.12, ease: EASE } },
        }
        return (
          <motion.div key={top} variants={v} className="absolute inset-x-0" style={{ top: pct(top - 400, 1032), height: pct(height, 1032) }}>
            <Band src={src} top={top} height={height} />
            {i === 0 && <Bar x0={62} x1={PLAN_BAR_END[tr ? 'tr' : 'en']} y0={595} y1={608} color="rgb(240 243 253)" delay={0.9} frame={{ top, height }} />}
          </motion.div>
        )
      })}
    </div>
  )
}

// Beslenme: makro çubukları günün toplamına kadar dolar.
// Türkçe ekranda kalori çubuğunun altında aktivite satırı var, sonraki çubuklar aşağıda.
const MACRO_BARS = {
  tr: [
    [620, 631, 345],
    [732, 743, 359],
    [804, 815, 316],
    [875, 886, 401],
    [946, 958, 492],
  ],
  en: [
    [620, 631, 351],
    [691, 702, 359],
    [763, 775, 316],
    [834, 846, 401],
    [906, 918, 492],
  ],
} as const

function Nutrition({ tr }: { tr: boolean }) {
  return (
    <>
      {MACRO_BARS[tr ? 'tr' : 'en'].map(([y0, y1, x1], i) => (
        <Bar key={y0} x0={62} x1={x1} y0={y0} y1={y1} color="rgb(228 251 232)" delay={0.35 + i * 0.08} />
      ))}
    </>
  )
}

// tr: ekran görüntüsü dili; iki dilde yerleşim birkaç noktada farklı.
export function LiveScreen({ chapter, src, tr }: { chapter: ChapterKey; src: string; tr: boolean }) {
  if (chapter === 'mind') return <Tasks src={src} />
  if (chapter === 'day') return <Plan src={src} tr={tr} />
  return <Nutrition tr={tr} />
}
