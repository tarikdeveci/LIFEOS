import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { SupabaseClient } from '@supabase/supabase-js'

import { deviceTimeZone, isValidTimeZone } from '../../packages/shared/src/utils/date.ts'
import { getUserTimezone, updateUserTimezone } from '../../packages/shared/src/supabase/notifications.ts'

type Rec = Record<string, unknown>

// Sahte istemci: notification_preferences okuması ve iki tablodaki yazmalar kaydedilir.
function fakeClient(stored: unknown) {
  const writes: Array<{ table: string; op: 'upsert' | 'update'; payload: Rec }> = []
  const client = {
    from: (table: string) => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: stored === undefined ? null : { timezone: stored }, error: null }) }),
      }),
      upsert: async (payload: Rec) => { writes.push({ table, op: 'upsert', payload }); return { error: null } },
      update: (payload: Rec) => ({
        eq: async () => { writes.push({ table, op: 'update', payload }); return { error: null } },
      }),
    }),
  }
  return { client: client as unknown as SupabaseClient, writes }
}

test('isValidTimeZone: IANA adlarını kabul eder, gerisini reddeder', () => {
  assert.equal(isValidTimeZone('Europe/Istanbul'), true)
  assert.equal(isValidTimeZone('America/New_York'), true)
  assert.equal(isValidTimeZone('Mars/Olympus'), false)
  assert.equal(isValidTimeZone(''), false)
  assert.equal(isValidTimeZone(null), false)
  assert.equal(isValidTimeZone(42), false)
})

test('deviceTimeZone: Intl saat dilimini döndürür ve geçerlidir', () => {
  const tz = deviceTimeZone()
  assert.equal(isValidTimeZone(tz), true)
  assert.equal(tz, Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
})

test('getUserTimezone: kayıtlı geçerli değeri döndürür', async () => {
  const db = fakeClient('Asia/Tokyo')
  assert.equal(await getUserTimezone(db.client, 'u'), 'Asia/Tokyo')
})

test('getUserTimezone: kayıt yoksa veya geçersizse cihaz saat dilimine düşer, İstanbul sabitine değil', async () => {
  assert.equal(await getUserTimezone(fakeClient(undefined).client, 'u'), deviceTimeZone())
  assert.equal(await getUserTimezone(fakeClient('Mars/Olympus').client, 'u'), deviceTimeZone())
})

test('updateUserTimezone: önce tek kaynağa, sonra user_profiles aynasına yazar', async () => {
  const db = fakeClient(undefined)
  await updateUserTimezone(db.client, 'u', 'Europe/Berlin')
  assert.deepEqual(db.writes, [
    { table: 'notification_preferences', op: 'upsert', payload: { user_id: 'u', timezone: 'Europe/Berlin' } },
    { table: 'user_profiles', op: 'update', payload: { timezone: 'Europe/Berlin' } },
  ])
})

test('updateUserTimezone: geçersiz saat dilimini hiçbir yere yazmaz', async () => {
  const db = fakeClient(undefined)
  await assert.rejects(updateUserTimezone(db.client, 'u', 'Mars/Olympus'), /invalid_timezone/)
  assert.equal(db.writes.length, 0)
})
