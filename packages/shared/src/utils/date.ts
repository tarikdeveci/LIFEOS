/**
 * Tarih yardımcıları — timezone-safe, Türkçe formatting
 */


/**
 * Cihazın/tarayıcının yerel saatine göre bugünün tarihini döndürür (YYYY-MM-DD).
 * getFullYear/getMonth/getDate yerel saat dilimini otomatik kullanır.
 */
export function todayDate(): string {
  return toDateString(new Date())
}

/** Geçerli bir IANA saat dilimi mi (Intl kabul ediyor mu). */
export function isValidTimeZone(timeZone: unknown): timeZone is string {
  if (typeof timeZone !== 'string' || timeZone.length === 0) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return true
  } catch {
    return false
  }
}

/**
 * Cihazın/tarayıcının saat dilimi. Sabit bir şehir varsayılmaz: kayıt yoksa kullanıcının
 * gerçekten bulunduğu dilim gösterilir. Intl çözemezse UTC.
 */
export function deviceTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    return isValidTimeZone(tz) ? tz : 'UTC'
  } catch {
    return 'UTC'
  }
}

/**
 * Verilen an için belirtilen IANA timezone'unda takvim tarihi (YYYY-MM-DD).
 */
export function calendarDateInTimeZone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const y = parts.find((p) => p.type === 'year')?.value
  const m = parts.find((p) => p.type === 'month')?.value
  const d = parts.find((p) => p.type === 'day')?.value
  if (!y || !m || !d) {
    return toDateString(date)
  }
  return `${y}-${m}-${d}`
}

/**
 * YYYY-MM-DD string'inden gün kaydırır, yerel saat diliminde hesaplar.
 */
export function shiftIsoDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number) as [number, number, number]
  return toDateString(new Date(y, m - 1, d + deltaDays))
}

/**
 * Postgres TIME / `HH:MM` / `HH:MM:SS` için saat-dakika ayrıştırır.
 */
export function parseClockParts(time: string): { h: number; m: number } {
  const hit = /^(\d{1,2}):(\d{2})/.exec(time.trim())
  if (!hit) return { h: 0, m: 0 }
  return { h: Number(hit[1]), m: Number(hit[2]) }
}

/**
 * Date objesini 'YYYY-MM-DD' string'ine dönüştürür
 */
export function toDateString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * 'YYYY-MM-DD' string'ini Date objesine dönüştürür (midnight local time)
 */
export function fromDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number) as [number, number, number]
  return new Date(year, month - 1, day)
}

/** İki 'YYYY-MM-DD' arasındaki gün farkı (b - a); yaz saati geçişinden etkilenmez. */
export function daysBetween(a: string, b: string): number {
  return Math.round((fromDateString(b).getTime() - fromDateString(a).getTime()) / 86_400_000)
}

/** '2026-09-12' → '12 Eyl' */
export function shortDateLabel(dateStr: string, lang: 'tr' | 'en' = 'tr'): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'tr-TR', { day: 'numeric', month: 'short' }).format(fromDateString(dateStr))
}

const RELATIVE_WORDS = {
  tr: { today: 'Bugün', tomorrow: 'Yarın', yesterday: 'Dün', locale: 'tr-TR' },
  en: { today: 'Today', tomorrow: 'Tomorrow', yesterday: 'Yesterday', locale: 'en-US' },
} as const

/** Tarih için kısa etiket: bugün/yarın/dün ya da "Pzt 12 Ekim". Dil verilmezse Türkçe. */
export function relativeDateLabel(dateStr: string, lang: 'tr' | 'en' = 'tr'): string {
  const words = RELATIVE_WORDS[lang]
  const today = todayDate()
  if (dateStr === today) return words.today
  if (dateStr === shiftIsoDate(today, 1)) return words.tomorrow
  if (dateStr === shiftIsoDate(today, -1)) return words.yesterday

  return new Intl.DateTimeFormat(words.locale, {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
  }).format(fromDateString(dateStr))
}

/**
 * İki 'HH:MM' zaman arasındaki farkı dakika olarak hesaplar
 */
export function minutesBetween(startTime: string, endTime: string): number {
  const s = parseClockParts(startTime)
  const e = parseClockParts(endTime)
  const diff = e.h * 60 + e.m - (s.h * 60 + s.m)
  // Bitiş başlangıçtan küçükse blok gece yarısını geçer (23:00 - 07:00 = 480).
  return diff < 0 ? diff + 1440 : diff
}

/** Bitiş saati başlangıçtan küçükse blok ertesi gün biter (23:00 - 07:00). */
export function crossesMidnight(startTime: string, endTime: string): boolean {
  const s = parseClockParts(startTime)
  const e = parseClockParts(endTime)
  return e.h * 60 + e.m < s.h * 60 + s.m
}

/**
 * 'HH:MM' + dakika → 'HH:MM'. Gün taşarsa 23:59'da durur.
 */
export function addMinutesToClock(time: string, minutes: number): string {
  const { h, m } = parseClockParts(time)
  const total = Math.min(23 * 60 + 59, h * 60 + m + Math.max(0, minutes))
  const hh = String(Math.floor(total / 60)).padStart(2, '0')
  const mm = String(total % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

/**
 * Şu anki yerel saatin YUKARI yuvarlanmış hâli ('HH:MM').
 *
 * Yeni blok/görev formları sabit '09:00' ile açılıyordu. Öğleden sonra bir şey
 * planlayan herkes o alanı elle siliyordu; sabit değer neredeyse hiçbir zaman
 * doğru cevap değil. Şimdiki saatin bir sonraki tam yarım saatine yuvarlamak
 * vakaların çoğunda doğrudan kaydedilebilir bir değer veriyor.
 *
 * Tam bir dilimin üstündeysek (14:00) olduğu gibi kalır; 14:03 → 14:30.
 * Gece geç saatte taşma olmasın diye üst sınır 23:30.
 */
export function nextSlotTime(now: Date = new Date(), stepMinutes = 30): string {
  const step = Math.min(60, Math.max(5, stepMinutes))
  const minutes = now.getHours() * 60 + now.getMinutes()
  const ceiled = Math.ceil(minutes / step) * step
  const capped = Math.min(23 * 60 + 30, ceiled)
  const hh = String(Math.floor(capped / 60)).padStart(2, '0')
  const mm = String(capped % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

/**
 * Haftanın başlangıç tarihini döndürür (Pazartesi)
 */
export function weekStart(date: Date = new Date()): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day // Pazartesi = 1
  d.setDate(d.getDate() + diff)
  return d
}

/** 'YYYY-MM-DD' gününün haftasındaki pazartesi, 'YYYY-MM-DD'. Yerel takvimle hesaplar. */
export function weekStartOf(dateStr: string): string {
  return toDateString(weekStart(fromDateString(dateStr)))
}
