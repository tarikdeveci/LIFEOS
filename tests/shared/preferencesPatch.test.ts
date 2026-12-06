import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { SupabaseClient } from '@supabase/supabase-js'

import { isMissingFunctionError, patchProfilePreferences } from '../../packages/shared/src/supabase/profile.ts'
import { updateEmailPreferences } from '../../packages/shared/src/supabase/notifications.ts'
import { saveWorkoutEquipment } from '../../packages/shared/src/supabase/workouts.ts'

type Rec = Record<string, unknown>
type RpcMode = 'ok' | 'missing' | 'denied'

// Sahte istemci: rpc davranışı seçilir, tablo yazmaları kaydedilir.
function fakeClient(opts: { rpc: RpcMode; row?: Rec | null }) {
  const rpcs: Array<{ name: string; args: Rec }> = []
  const writes: Array<{ op: 'update' | 'upsert'; payload: Rec }> = []
  const row = opts.row === undefined ? { preferences: { theme: 'dark' } } : opts.row
  const client = {
    rpc: async (name: string, args: Rec) => {
      rpcs.push({ name, args })
      if (opts.rpc === 'ok') return { data: { theme: 'dark', ...(args['p_patch'] as Rec) }, error: null }
      if (opts.rpc === 'denied') return { data: null, error: { code: '42501', message: 'not_allowed' } }
      return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.patch_user_preferences' } }
    },
    from: (table: string) => {
      assert.equal(table, 'user_profiles')
      return {
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
        update: (payload: Rec) => ({
          eq: async () => { writes.push({ op: 'update', payload }); return { error: null } },
        }),
        upsert: async (payload: Rec) => { writes.push({ op: 'upsert', payload }); return { error: null } },
      }
    },
  }
  return { client: client as unknown as SupabaseClient, rpcs, writes }
}

test('patchProfilePreferences: 087 varsa yalnız patch rpc ile gider, tablo yazılmaz', async () => {
  const db = fakeClient({ rpc: 'ok' })
  const merged = await patchProfilePreferences(db.client, 'u', { language: 'en' })
  assert.deepEqual(db.rpcs, [{ name: 'patch_user_preferences', args: { p_user_id: 'u', p_patch: { language: 'en' } } }])
  assert.equal(db.writes.length, 0)
  assert.deepEqual(merged, { theme: 'dark', language: 'en' })
})

test('patchProfilePreferences: fonksiyon yoksa okuma-birleştirme-yazma yoluna düşer', async () => {
  const db = fakeClient({ rpc: 'missing' })
  const merged = await patchProfilePreferences(db.client, 'u', { language: 'en', age: null })
  assert.deepEqual(db.writes, [{ op: 'update', payload: { preferences: { theme: 'dark', language: 'en', age: null } } }])
  assert.deepEqual(merged, { theme: 'dark', language: 'en', age: null })
})

test('patchProfilePreferences: fonksiyon yok bilgisi istemci başına hatırlanır', async () => {
  const db = fakeClient({ rpc: 'missing' })
  await patchProfilePreferences(db.client, 'u', { a: 1 })
  await patchProfilePreferences(db.client, 'u', { b: 2 })
  assert.equal(db.rpcs.length, 1)
  assert.equal(db.writes.length, 2)

  const other = fakeClient({ rpc: 'ok' })
  await patchProfilePreferences(other.client, 'u', { c: 3 })
  assert.equal(other.rpcs.length, 1)
})

test('patchProfilePreferences: fallback yolunda satır yoksa upsert eder', async () => {
  const db = fakeClient({ rpc: 'missing', row: null })
  await patchProfilePreferences(db.client, 'u', { theme: 'light' })
  assert.deepEqual(db.writes, [{ op: 'upsert', payload: { id: 'u', preferences: { theme: 'light' } } }])
})

test('patchProfilePreferences: fonksiyon var ama hata verdiyse eski yola düşmez, hata fırlar', async () => {
  const db = fakeClient({ rpc: 'denied' })
  await assert.rejects(patchProfilePreferences(db.client, 'u', { theme: 'light' }), (e: unknown) => (e as Rec)['code'] === '42501')
  assert.equal(db.writes.length, 0)
})

test('isMissingFunctionError: 42883, PGRST202 ve PostgREST mesajı', () => {
  assert.equal(isMissingFunctionError({ code: '42883' }), true)
  assert.equal(isMissingFunctionError({ code: 'PGRST202' }), true)
  assert.equal(isMissingFunctionError({ message: 'Could not find the function public.x' }), true)
  assert.equal(isMissingFunctionError({ code: '42501', message: 'not_allowed' }), false)
  assert.equal(isMissingFunctionError(null), false)
})

test('updateEmailPreferences: yalnız değişen e-posta anahtarlarını gönderir, boş patch yazmaz', async () => {
  const db = fakeClient({ rpc: 'ok' })
  await updateEmailPreferences(db.client, 'u', { morning_enabled: true, evening_time: '21:00' })
  assert.deepEqual(db.rpcs[0]!.args['p_patch'], { email_morning_enabled: true, evening_summary_time: '21:00' })

  const empty = fakeClient({ rpc: 'ok' })
  await updateEmailPreferences(empty.client, 'u', {})
  assert.equal(empty.rpcs.length, 0)
})

test('saveWorkoutEquipment: tekrarları ve bilinmeyen aletleri atıp yalnız ekipman anahtarını gönderir', async () => {
  const db = fakeClient({ rpc: 'ok' })
  const saved = await saveWorkoutEquipment(db.client, 'u', ['dumbbell', 'dumbbell', 'lazer' as never])
  assert.deepEqual(saved, ['dumbbell'])
  assert.deepEqual(db.rpcs[0]!.args['p_patch'], { workout_equipment: ['dumbbell'] })
})
