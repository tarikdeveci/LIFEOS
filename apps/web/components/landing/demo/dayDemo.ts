import { clockToMinutes, formatDuration, shiftRemaining } from '@lifeos/shared/utils'
import type { Language } from '@/lib/i18n'

// Tanıtım sayfasındaki canlı gün: uygulamanın Planlama ve Görevler ekranlarının örnek veriyle
// HTML kopyası. Davranış uygulamanınki: kaydırma shared'deki shiftRemaining ile yapılır,
// tamamlanan görev gizlenir (uygulamada "Tamamlananlar gizli" varsayılan), sıra öncelik sırasıdır.
// Saat sabittir (18:54, telefon ekran görüntüsüyle aynı an): gerçek saat sunucu ve tarayıcıda
// farklı içerik üretir, ziyaretçinin saat dilimine göre de değişirdi.

export const DEMO_NOW = 18 * 60 + 54

// Uygulamanın "Geciktim" seçenekleri (CapacityRow.tsx, DELAYS).
export const DEMO_DELAYS = [10, 15, 30, 60] as const

export type DemoBlockType = 'task' | 'meal' | 'workout' | 'routine'

export interface DemoBlock {
  id: string
  title: string
  type: DemoBlockType
  start_time: string
  end_time: string
  completed_at: string | null
}

export type DemoPriority = 'critical' | 'high' | 'medium' | 'low'

export interface DemoTask {
  id: string
  title: string
  minutes: number
  priority: DemoPriority
}

export interface DemoStrings {
  plan_title: string
  date: string
  month: string
  week_days: readonly string[]
  week_dates: readonly number[]
  add: string
  now_badge: string
  remaining: (d: string) => string
  starts_in: (d: string) => string
  focus: string
  next: string
  next_task: string
  today: string
  agenda: string
  cap_summary: string
  shift_btn: string
  shift_title: string
  shift_done: (n: number) => string
  shift_nothing: string
  tasks_title: string
  new_task: string
  filters: readonly string[]
  hidden_done: string
  sort: string
  stat_open: string
  stat_done: string
  stat_total: string
  status_planned: string
  priority: Record<DemoPriority, string>
  tab_plan: string
  tab_tasks: string
  done_label: string
  minutes: (n: number) => string
}

export interface DemoDay {
  strings: DemoStrings
  blocks: readonly DemoBlock[]
  tasks: readonly DemoTask[]
}

const DONE = '2026-12-06T00:00:00Z'

const block = (id: string, title: string, type: DemoBlockType, start: string, end: string, done = false): DemoBlock => ({
  id,
  title,
  type,
  start_time: start,
  end_time: end,
  completed_at: done ? DONE : null,
})

// Saatler iki dilde aynı; yalnız adlar çevrilir. Akşam blokları art arda: gecikme zincirleme kayar.
const SLOTS = [
  ['08:30', '09:15', 'meal', true],
  ['09:30', '11:00', 'task', true],
  ['12:30', '13:15', 'meal', true],
  ['15:00', '16:00', 'task', true],
  ['18:30', '19:30', 'task', false],
  ['19:30', '20:30', 'workout', false],
  ['20:30', '21:00', 'meal', false],
  ['22:00', '22:30', 'routine', false],
] as const

const blocksFrom = (titles: readonly string[]): DemoBlock[] =>
  SLOTS.map(([start, end, type, done], i) => block(`b${i}`, titles[i] ?? '', type, start, end, done))

const TASK_SHAPE: readonly { minutes: number; priority: DemoPriority }[] = [
  { minutes: 10, priority: 'critical' },
  { minutes: 45, priority: 'critical' },
  { minutes: 90, priority: 'critical' },
  { minutes: 30, priority: 'high' },
  { minutes: 60, priority: 'low' },
]

const tasksFrom = (titles: readonly string[]): DemoTask[] =>
  TASK_SHAPE.map((s, i) => ({ id: `t${i}`, title: titles[i] ?? '', ...s }))

const tr: DemoDay = {
  strings: {
    plan_title: 'Planlama',
    date: '6 Aralık Pazar',
    month: 'Aralık 2026',
    week_days: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Pzr'],
    week_dates: [30, 1, 2, 3, 4, 5, 6],
    add: 'Ekle',
    now_badge: 'ŞU AN',
    remaining: (d) => `${d} kaldı`,
    starts_in: (d) => `${d} sonra başlıyor`,
    focus: 'Odaklan · 25 dk',
    next: 'Sıradaki',
    next_task: 'Sıradaki görev',
    today: 'Bugün',
    agenda: 'Program',
    cap_summary: '3 sa 55 dk görev · 1 sa boş',
    shift_btn: 'Geciktim',
    shift_title: 'Günün kalanını kaydır',
    shift_done: (n) => `${n} blok kaydırıldı`,
    shift_nothing: 'Kaydırılacak blok yok',
    tasks_title: 'Görevler',
    new_task: 'Yeni Görev',
    filters: ['Bugün', 'Bu hafta', 'Gecikmiş', 'Tarihsiz'],
    hidden_done: 'Tamamlananlar gizli',
    sort: 'Sırala: Öncelik',
    stat_open: 'Bugün açık',
    stat_done: 'Tamamlandı',
    stat_total: 'Toplam',
    status_planned: 'Planlandı',
    priority: { critical: 'Öncelik: Kritik', high: 'Öncelik: Yüksek', medium: 'Öncelik: Orta', low: 'Öncelik: Düşük' },
    tab_plan: 'Planlama',
    tab_tasks: 'Görevler',
    done_label: 'Tamamla',
    minutes: (n) => `${n} dk`,
  },
  blocks: blocksFrom([
    'Kalk, kahvaltı',
    'Haftalık rapor',
    'Öğle yemeği',
    'E-postaları bitir',
    'Sunum slaytları',
    'Antrenman: itiş günü',
    'Akşam yemeği',
    'Günü kapat',
  ]),
  tasks: tasksFrom([
    'Doktor randevusu al',
    'Vergi beyannamesini gönder',
    'Sunum slaytlarını bitir',
    'Kitaptan 20 sayfa oku',
    'Mutfak dolabını tamir et',
  ]),
}

const en: DemoDay = {
  strings: {
    plan_title: 'Planning',
    date: 'Sunday, December 6',
    month: 'December 2026',
    week_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    week_dates: [30, 1, 2, 3, 4, 5, 6],
    add: 'Add',
    now_badge: 'NOW',
    remaining: (d) => `${d} left`,
    starts_in: (d) => `starts in ${d}`,
    focus: 'Focus · 25 min',
    next: 'Next',
    next_task: 'Next task',
    today: 'Today',
    agenda: 'Schedule',
    cap_summary: '3 h 55 min of tasks · 1 h free',
    shift_btn: "I'm late",
    shift_title: 'Shift the rest of the day',
    shift_done: (n) => `${n} blocks shifted`,
    shift_nothing: 'Nothing left to shift',
    tasks_title: 'Tasks',
    new_task: 'New Task',
    filters: ['Today', 'This week', 'Overdue', 'No date'],
    hidden_done: 'Completed hidden',
    sort: 'Sort: Priority',
    stat_open: 'Open today',
    stat_done: 'Completed',
    stat_total: 'Total',
    status_planned: 'Planned',
    priority: { critical: 'Priority: Critical', high: 'Priority: High', medium: 'Priority: Medium', low: 'Priority: Low' },
    tab_plan: 'Planning',
    tab_tasks: 'Tasks',
    done_label: 'Complete',
    minutes: (n) => `${n} min`,
  },
  blocks: blocksFrom([
    'Wake up, breakfast',
    'Weekly report',
    'Lunch',
    'Clear the inbox',
    'Presentation slides',
    'Workout: push day',
    'Dinner',
    'Close the day',
  ]),
  tasks: tasksFrom([
    'Book a doctor visit',
    'File the tax return',
    'Finish the presentation slides',
    'Read 20 pages',
    'Fix the kitchen cabinet',
  ]),
}

export function getDemoDay(lang: Language): DemoDay {
  return lang === 'tr' ? tr : en
}

const startOf = (b: DemoBlock) => clockToMinutes(b.start_time)
const endOf = (b: DemoBlock) => clockToMinutes(b.end_time)

export interface NowState {
  current: DemoBlock | null
  next: DemoBlock | null
  // Şu anki bloğun sağ üst yazısı ve ilerleme çubuğu (0..1).
  label: string
  progress: number
  nextIn: string | null
}

// Uygulamadaki gibi: bitmemiş ve bitişi şimdiden sonra olan ilk blok "şu an" kartında durur.
export function nowState(blocks: readonly DemoBlock[], strings: DemoStrings, lang: Language): NowState {
  const pending = blocks.filter((b) => !b.completed_at && endOf(b) > DEMO_NOW).sort((a, b) => startOf(a) - startOf(b))
  const current = pending[0] ?? null
  const next = pending[1] ?? null
  const fmt = (m: number) => formatDuration(m, lang)
  if (!current) return { current, next, label: '', progress: 0, nextIn: null }
  const started = startOf(current) <= DEMO_NOW
  const label = started ? strings.remaining(fmt(endOf(current) - DEMO_NOW)) : strings.starts_in(fmt(startOf(current) - DEMO_NOW))
  const progress = started ? (DEMO_NOW - startOf(current)) / (endOf(current) - startOf(current)) : 0
  const nextIn = next ? strings.starts_in(fmt(startOf(next) - DEMO_NOW)) : null
  return { current, next, label, progress, nextIn }
}

export interface ShiftOutcome {
  blocks: DemoBlock[]
  moved: number
}

// "Geciktim": uygulamanın kendi kaydırma kuralı. Boşluklar gecikmeyi emer, art arda olanlar birlikte kayar.
export function shiftDemo(blocks: readonly DemoBlock[], delay: number): ShiftOutcome {
  const { updates } = shiftRemaining(blocks, delay, DEMO_NOW)
  const byId = new Map(updates.map((u) => [u.id, u]))
  const next = blocks.map((b) => {
    const u = byId.get(b.id)
    return u ? { ...b, start_time: u.start_time, end_time: u.end_time } : b
  })
  return { blocks: next, moved: updates.length }
}

// Görev listesi: açık olanlar öncelik sırasıyla, tamamlananlar gizli.
export function openTasks(tasks: readonly DemoTask[], done: ReadonlySet<string>): DemoTask[] {
  return tasks.filter((t) => !done.has(t.id))
}
