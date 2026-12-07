/** Profil ve elle tartı girişinin kabul aralığı. Cihaz senkronu weight_logs CHECK aralığına tabidir. */
export const BODY_LIMITS = {
  age: { min: 13, max: 100 },
  weightKg: { min: 30, max: 300 },
  heightCm: { min: 100, max: 250 },
} as const

export type BodyMetricField = 'height' | 'weight' | 'birthYear'

/**
 * Yaş saklanmaz, doğum yılı saklanır: sabit yaş her yıl bir eskir ve kalori
 * hesabını (Mifflin-St Jeor, yaş başına 5 kcal) sessizce bozar.
 */
export interface BodyMetrics {
  height_cm: number | null
  body_weight_kg: number | null
  birth_year: number | null
}

/** Kabul edilen doğum yılı aralığı: yaş sınırlarının bu yıla çevrilmiş hali. */
export function birthYearLimits(now: Date = new Date()): { min: number; max: number } {
  const year = now.getFullYear()
  return { min: year - BODY_LIMITS.age.max, max: year - BODY_LIMITS.age.min }
}

/** Doğum yılından yaş; ay bilinmediği için en fazla bir yaş sapar, kalori hesabı için yeterli. */
export function ageFromBirthYear(birthYear: number, now: Date = new Date()): number {
  return now.getFullYear() - birthYear
}

function wholeNumber(value: unknown): number | null {
  const n = typeof value === 'string' ? Number.parseInt(value, 10) : value
  return typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : null
}

/**
 * preferences'tan doğum yılı. Eski kayıtlarda yalnız sabit `age` var; o zaman
 * yaş bu yıl girilmiş sayılır (uygulama bir yıldan genç, sapma en fazla bir yıl).
 */
export function birthYearFromPreferences(preferences: unknown, now: Date = new Date()): number | null {
  const p = (preferences && typeof preferences === 'object' ? preferences : {}) as Record<string, unknown>
  const birthYear = wholeNumber(p['birth_year'])
  if (birthYear !== null) return birthYear
  const legacyAge = wholeNumber(p['age'])
  return legacyAge === null ? null : now.getFullYear() - legacyAge
}

/** preferences'tan bugünkü yaş; doğum yılı ya da eski yaş yoksa null. */
export function ageFromPreferences(preferences: unknown, now: Date = new Date()): number | null {
  const birthYear = birthYearFromPreferences(preferences, now)
  return birthYear === null ? null : ageFromBirthYear(birthYear, now)
}

/** "72,5" ve "72.5" kabul eder; boş ya da sayı olmayan metin için null döner. */
export function parseDecimal(text: string): number | null {
  const trimmed = text.trim()
  if (!/^\d+([.,]\d+)?$/.test(trimmed)) return null
  return Number(trimmed.replace(',', '.'))
}

function inRange(value: number | null, limits: { min: number; max: number }): value is number {
  return value !== null && value >= limits.min && value <= limits.max
}

/** Boş alan geçerlidir ve null kalır; dolu alan aralık dışındaysa invalid listesine girer. */
export function parseBodyMetrics(
  input: Record<BodyMetricField, string>,
  now: Date = new Date(),
): { values: BodyMetrics; invalid: BodyMetricField[] } {
  const values: BodyMetrics = { height_cm: null, body_weight_kg: null, birth_year: null }
  const invalid: BodyMetricField[] = []

  if (input.height.trim()) {
    const height = parseDecimal(input.height)
    if (inRange(height, BODY_LIMITS.heightCm)) values.height_cm = height
    else invalid.push('height')
  }
  if (input.weight.trim()) {
    const weight = parseDecimal(input.weight)
    if (inRange(weight, BODY_LIMITS.weightKg)) values.body_weight_kg = Math.round(weight * 10) / 10
    else invalid.push('weight')
  }
  if (input.birthYear.trim()) {
    const birthYear = parseDecimal(input.birthYear)
    if (inRange(birthYear, birthYearLimits(now)) && Number.isInteger(birthYear)) values.birth_year = birthYear
    else invalid.push('birthYear')
  }

  return { values, invalid }
}
