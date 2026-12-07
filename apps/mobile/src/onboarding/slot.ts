import { addMinutesToClock, toDateString } from '@lifeos/shared'

/** İlk görevin bloğu bir saat sürer; kullanıcı sonra Planlama'da değiştirir. */
export const FIRST_BLOCK_MINUTES = 60
const LAST_START_HOUR = 21
const MORNING_HOUR = 9

export interface FirstSlot {
  date: string
  start: string
  end: string
  hour: number
  tomorrow: boolean
}

/**
 * İlk görevin oturacağı saat: bir sonraki tam saat. Akşam geç saatse ertesi sabah.
 * Saat cihazın yerel saatidir; tanıtım kullanıcının kendi telefonunda çalışır.
 */
export function firstSlot(now: Date): FirstSlot {
  const next = new Date(now)
  next.setMinutes(0, 0, 0)
  next.setHours(now.getHours() + 1)
  const tomorrow = next.getHours() > LAST_START_HOUR || next.getDate() !== now.getDate()
  if (tomorrow) {
    next.setTime(now.getTime())
    next.setDate(now.getDate() + 1)
    next.setHours(MORNING_HOUR, 0, 0, 0)
  } else if (next.getHours() < MORNING_HOUR) {
    // Gece yarısından sonra açılırsa iş sabaha oturur, saat 03:00'e değil.
    next.setHours(MORNING_HOUR)
  }
  const start = `${String(next.getHours()).padStart(2, '0')}:00`
  return { date: toDateString(next), start, end: addMinutesToClock(start, FIRST_BLOCK_MINUTES), hour: next.getHours(), tomorrow }
}
