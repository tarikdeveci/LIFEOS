import { getLandingCopy } from './copy'

// Sayfa tek bir gün: bölüm başlıklarındaki saatler (data-clock) kaydırmanın saatidir.
// Menüdeki saat (DayClock) ve zemindeki gök (DaySky) aynı hesabı buradan okur.

// Sayfanın en üstü: gün doğmadan önce. İlk saat işaretine kadar hero bu aralığı kaydırır.
export const NIGHT_START = 5 * 60 + 30

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

export const fmt = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(Math.floor(min % 60)).padStart(2, '0')}`

// Bölüm saatleri metindeki "07:30 · ..." üst satırlarından okunur (iki dilde aynı saatler).
const MARKS = Object.entries(getLandingCopy('tr'))
  .filter(([key]) => key.endsWith('_eyebrow'))
  .map(([, value]) => (typeof value === 'string' ? /^(\d{2}:\d{2})/.exec(value)?.[1] : undefined))
  .filter((t): t is string => Boolean(t))
  .map(toMin)
  .sort((a, b) => a - b)

// Bir önceki bölümün saati; ilk bölüm gün doğmadan önceden başlar. Saat rakamı buradan yuvarlanır.
export const prevClock = (time: string) => fmt(MARKS.filter((m) => m < toMin(time)).at(-1) ?? NIGHT_START)

export interface DayReading {
  minutes: number
  label: string
  // İlk işaret ekranın altına girdi, alt bilgi henüz gelmedi.
  inDay: boolean
}

export function readDay(): DayReading {
  const marks = Array.from(document.querySelectorAll<HTMLElement>('[data-clock]'))
  const vh = window.innerHeight
  const anchor = vh * 0.55
  const tops = marks.map((m) => m.getBoundingClientRect().top)
  const footerTop = document.querySelector('footer')?.getBoundingClientRect().top ?? Infinity
  const first = tops[0]
  const inDay = first !== undefined && first < vh * 0.9 && footerTop > vh * 0.85

  let idx = -1
  tops.forEach((t, i) => {
    if (t <= anchor) idx = i
  })
  const at = (i: number) => toMin(marks[i]?.dataset.clock ?? '07:00')

  // İlk işarete varmadan: sayfanın tepesinden ilk işarete gece şafağa döner.
  if (idx < 0 || first === undefined) {
    const total = window.scrollY + (first ?? anchor) - anchor
    const frac = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0
    const firstMin = marks.length ? at(0) : NIGHT_START
    return { minutes: NIGHT_START + frac * (firstMin - NIGHT_START), label: '', inDay }
  }

  let minutes = at(idx)
  const nextTop = tops[idx + 1]
  if (nextTop !== undefined) {
    const span = nextTop - (tops[idx] ?? 0)
    const frac = span > 0 ? Math.min(1, Math.max(0, (anchor - (tops[idx] ?? 0)) / span)) : 0
    minutes += frac * (at(idx + 1) - minutes)
  }
  return { minutes, label: marks[idx]?.dataset.clockLabel ?? '', inDay }
}

// Kaydırma ve yeniden boyutlandırmada kare başına bir okuma.
export function onDayChange(cb: (r: DayReading) => void) {
  let frame = 0
  const run = () => {
    frame = 0
    cb(readDay())
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(run)
  }
  run()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  }
}
