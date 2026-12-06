import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { SupabaseClient } from '@supabase/supabase-js'

import {
  DISPLAY_NAME_MAX, getDisplayName, metadataDisplayName, normalizeDisplayName, updateDisplayName,
} from '../../packages/shared/src/supabase/profile.ts'

type Rec = Record<string, unknown>

// Sahte istemci: profil satırı okunur, tablo ve auth yazmaları sırasıyla kaydedilir.
function fakeClient(opts: { stored?: string | null; authFails?: boolean; tableFails?: boolean } = {}) {
  const calls: Array<{ target: 'user_profiles' | 'auth'; payload: Rec }> = []
  const client = {
    from: (table: string) => {
      assert.equal(table, 'user_profiles')
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: opts.stored === undefined ? null : { display_name: opts.stored },
              error: null,
            }),
          }),
        }),
        update: (payload: Rec) => ({
          eq: async () => {
            if (opts.tableFails) return { error: { code: '42501', message: 'denied' } }
            calls.push({ target: 'user_profiles', payload })
            return { error: null }
          },
        }),
      }
    },
    auth: {
      updateUser: async (payload: Rec) => {
        calls.push({ target: 'auth', payload })
        return { data: null, error: opts.authFails ? { message: 'auth down' } : null }
      },
    },
  }
  return { client: client as unknown as SupabaseClient, calls }
}

test('normalizeDisplayName: boşlukları toplar, boş ve uzun adı reddeder', () => {
  assert.equal(normalizeDisplayName('  Ayşe   Nur  '), 'Ayşe Nur')
  assert.throws(() => normalizeDisplayName('   '), /empty_name/)
  assert.throws(() => normalizeDisplayName('a'.repeat(DISPLAY_NAME_MAX + 1)), /name_too_long/)
  assert.equal(normalizeDisplayName('a'.repeat(DISPLAY_NAME_MAX)).length, DISPLAY_NAME_MAX)
})

test('metadataDisplayName: yalnız dolu metni kabul eder', () => {
  assert.equal(metadataDisplayName({ display_name: ' Ali ' }), 'Ali')
  assert.equal(metadataDisplayName({ display_name: '' }), null)
  assert.equal(metadataDisplayName({ display_name: 3 }), null)
  assert.equal(metadataDisplayName(null), null)
})

test('getDisplayName: profil satırı kaynaktır, metadata yalnız yedektir', async () => {
  assert.equal(await getDisplayName(fakeClient({ stored: 'Profil Adı' }).client, 'u', { display_name: 'Eski' }), 'Profil Adı')
  assert.equal(await getDisplayName(fakeClient({ stored: '' }).client, 'u', { display_name: 'Eski' }), 'Eski')
  assert.equal(await getDisplayName(fakeClient({}).client, 'u'), null)
})

test('updateDisplayName: önce profile, sonra auth metadata aynasına yazar', async () => {
  const db = fakeClient()
  const saved = await updateDisplayName(db.client, 'u', '  Zeynep ')
  assert.equal(saved, 'Zeynep')
  assert.deepEqual(db.calls, [
    { target: 'user_profiles', payload: { display_name: 'Zeynep' } },
    { target: 'auth', payload: { data: { display_name: 'Zeynep' } } },
  ])
})

test('updateDisplayName: profil yazılamazsa auth da yazılmaz ve hata fırlar', async () => {
  const db = fakeClient({ tableFails: true })
  await assert.rejects(updateDisplayName(db.client, 'u', 'Zeynep'), (e: unknown) => (e as Rec)['code'] === '42501')
  assert.equal(db.calls.length, 0)
})

test('updateDisplayName: auth aynası düşerse ad yine kaydedilmiş sayılır', async () => {
  const db = fakeClient({ authFails: true })
  const warn = console.warn
  console.warn = () => undefined
  try {
    assert.equal(await updateDisplayName(db.client, 'u', 'Zeynep'), 'Zeynep')
  } finally {
    console.warn = warn
  }
  assert.equal(db.calls[0]!.target, 'user_profiles')
})

test('updateDisplayName: geçersiz adı hiçbir yere yazmaz', async () => {
  const db = fakeClient()
  await assert.rejects(updateDisplayName(db.client, 'u', '  '), /empty_name/)
  assert.equal(db.calls.length, 0)
})
