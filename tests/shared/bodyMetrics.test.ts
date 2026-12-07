import assert from 'node:assert/strict'
import test from 'node:test'

import {
  BODY_LIMITS,
  ageFromBirthYear,
  ageFromPreferences,
  birthYearFromPreferences,
  birthYearLimits,
  parseBodyMetrics,
  parseDecimal,
} from '../../packages/shared/src/utils/bodyMetrics.ts'
import { profileFromPreferences } from '../../packages/shared/src/utils/adaptiveTdee.ts'
import { getLatestWeightKg, syncProfileWeightToLatest } from '../../packages/shared/src/supabase/health.ts'
import { patchProfilePreferences } from '../../packages/shared/src/supabase/profile.ts'

const NOW = new Date(2026, 11, 6)

test('parseDecimal virgül ve noktayı kabul eder, sayı olmayanı reddeder', () => {
  assert.equal(parseDecimal('72,5'), 72.5)
  assert.equal(parseDecimal('72.5'), 72.5)
  assert.equal(parseDecimal(' 80 '), 80)
  assert.equal(parseDecimal(''), null)
  assert.equal(parseDecimal('72,5kg'), null)
  assert.equal(parseDecimal('1.2.3'), null)
  assert.equal(parseDecimal('-5'), null)
})

test('parseBodyMetrics geçerli değerleri sayıya çevirir, kiloyu tek ondalığa yuvarlar', () => {
  const result = parseBodyMetrics({ height: '175,5', weight: '72,46', birthYear: '1996' }, NOW)
  assert.deepEqual(result.invalid, [])
  assert.deepEqual(result.values, { height_cm: 175.5, body_weight_kg: 72.5, birth_year: 1996 })
})

test('parseBodyMetrics boş alanı null bırakır, hata saymaz', () => {
  const result = parseBodyMetrics({ height: '', weight: ' ', birthYear: '' }, NOW)
  assert.deepEqual(result.invalid, [])
  assert.deepEqual(result.values, { height_cm: null, body_weight_kg: null, birth_year: null })
})

test('parseBodyMetrics aralık sınırlarını dahil sayar, dışını reddeder', () => {
  const { weightKg, heightCm } = BODY_LIMITS
  const years = birthYearLimits(NOW)
  assert.deepEqual(years, { min: 1926, max: 2013 })
  const edge = parseBodyMetrics({ height: String(heightCm.max), weight: String(weightKg.min), birthYear: String(years.max) }, NOW)
  assert.deepEqual(edge.invalid, [])

  const out = parseBodyMetrics({ height: '99', weight: '301', birthYear: '2014' }, NOW)
  assert.deepEqual(out.invalid, ['height', 'weight', 'birthYear'])
})

test('parseBodyMetrics ondalıklı yılı, iki haneli yılı ve metni reddeder', () => {
  assert.deepEqual(parseBodyMetrics({ height: 'abc', weight: '70', birthYear: '1990,5' }, NOW).invalid, ['height', 'birthYear'])
  assert.deepEqual(parseBodyMetrics({ height: '170', weight: '70', birthYear: '95' }, NOW).invalid, ['birthYear'])
})

test('yaş doğum yılından her yıl kendiliğinden artar', () => {
  assert.equal(ageFromBirthYear(1996, NOW), 30)
  assert.equal(ageFromBirthYear(1996, new Date(2027, 0, 1)), 31)
  assert.equal(ageFromPreferences({ birth_year: 1996 }, new Date(2030, 5, 1)), 34)
})

test('eski sabit yaş bu yıl girilmiş sayılıp doğum yılına çevrilir, doğum yılı varsa o kazanır', () => {
  assert.equal(birthYearFromPreferences({ age: 30 }, NOW), 1996)
  assert.equal(birthYearFromPreferences({ age: '30' }, NOW), 1996)
  assert.equal(birthYearFromPreferences({ birth_year: 1990, age: 22 }, NOW), 1990)
  assert.equal(birthYearFromPreferences({ birth_year: null, age: null }, NOW), null)
  assert.equal(birthYearFromPreferences(null, NOW), null)
  assert.equal(ageFromPreferences({ age: 0 }, NOW), null)
})

test('profileFromPreferences kalori hesabına doğum yılından bugünkü yaşı verir', () => {
  const thisYear = new Date().getFullYear()
  assert.equal(profileFromPreferences({ birth_year: thisYear - 40, age: 25 }).age, 40)
  assert.equal(profileFromPreferences({ age: 25 }).age, 25)
  assert.equal(profileFromPreferences({}).age, null)
})

// 087 canlıda değilken üretim yolu: rpc yok, okuma-birleştirme-yazma. Satır varsa update, yoksa upsert.
const missingRpc = async () => ({ data: null, error: { code: 'PGRST202', message: 'Could not find the function' } })

function preferencesDb(row: { preferences: unknown } | null, readError: unknown = null) {
  const writes: Array<{ id: string; preferences: Record<string, unknown> }> = []
  const client = {
    rpc: missingRpc,
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: readError }) }) }),
      upsert: async (payload: { id: string; preferences: Record<string, unknown> }) => {
        writes.push(payload)
        return { error: null }
      },
      update: (payload: { preferences: Record<string, unknown> }) => ({
        eq: async (_column: string, id: string) => {
          writes.push({ id, ...payload })
          return { error: null }
        },
      }),
    }),
  }
  return { client: client as never, writes }
}

test('patchProfilePreferences planlama ve tema gibi diğer anahtarları korur', async () => {
  const { client, writes } = preferencesDb({ preferences: { theme: 'dark', planning: { max_deep_tasks: 2 }, body_weight_kg: 70 } })
  await patchProfilePreferences(client, 'u1', { body_weight_kg: 72.5 })
  assert.deepEqual(writes, [{ id: 'u1', preferences: { theme: 'dark', planning: { max_deep_tasks: 2 }, body_weight_kg: 72.5 } }])
})

test('patchProfilePreferences profil satırı yoksa yenisini yazar', async () => {
  const { client, writes } = preferencesDb(null)
  await patchProfilePreferences(client, 'u1', { age: 30 })
  assert.deepEqual(writes, [{ id: 'u1', preferences: { age: 30 } }])
})

test('patchProfilePreferences okuma hatasında hiçbir şey yazmaz', async () => {
  const { client, writes } = preferencesDb(null, new Error('okunamadı'))
  await assert.rejects(patchProfilePreferences(client, 'u1', { age: 30 }), /okunamadı/)
  assert.equal(writes.length, 0)
})

function weightDb(latestRow: { weight_kg: number | string } | null, preferences: Record<string, unknown> = {}) {
  const writes: Array<{ id: string; preferences: Record<string, unknown> }> = []
  const calls: string[] = []
  const client = {
    rpc: missingRpc,
    from: (table: string) => {
      if (table === 'weight_logs') {
        const chain = {
          select: () => chain,
          eq: () => chain,
          order: (column: string, opts: { ascending: boolean }) => { calls.push(`order:${column}:${opts.ascending}`); return chain },
          limit: (n: number) => { calls.push(`limit:${n}`); return chain },
          maybeSingle: async () => ({ data: latestRow, error: null }),
        }
        return chain
      }
      return {
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { preferences }, error: null }) }) }),
        upsert: async (payload: { id: string; preferences: Record<string, unknown> }) => {
          writes.push(payload)
          return { error: null }
        },
        update: (payload: { preferences: Record<string, unknown> }) => ({
          eq: async (_column: string, id: string) => {
            writes.push({ id, ...payload })
            return { error: null }
          },
        }),
      }
    },
  }
  return { client: client as never, writes, calls }
}

test('getLatestWeightKg en yeni tarihli tartıyı sayıya çevirip döner', async () => {
  const { client, calls } = weightDb({ weight_kg: '81.4' })
  assert.equal(await getLatestWeightKg(client, 'u1'), 81.4)
  assert.deepEqual(calls, ['order:date:false', 'limit:1'])
  assert.equal(await getLatestWeightKg(weightDb(null).client, 'u1'), null)
})

test('syncProfileWeightToLatest profildeki kopyayı son tartıya çeker, tartı kalmadıysa siler', async () => {
  const synced = weightDb({ weight_kg: 80 }, { body_weight_kg: 85, planning: { max_deep_tasks: 2 } })
  assert.equal(await syncProfileWeightToLatest(synced.client, 'u1'), 80)
  assert.deepEqual(synced.writes, [{ id: 'u1', preferences: { body_weight_kg: 80, weight_kg: null, planning: { max_deep_tasks: 2 } } }])

  const emptied = weightDb(null, { body_weight_kg: 57 })
  await syncProfileWeightToLatest(emptied.client, 'u1')
  assert.equal(emptied.writes[0]?.preferences['body_weight_kg'], null)
})
