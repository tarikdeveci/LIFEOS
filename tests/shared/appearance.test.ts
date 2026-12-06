import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { SupabaseClient } from '@supabase/supabase-js'

import { appearanceFromPreferences, parseLanguagePreference, parseThemePreference } from '../../packages/shared/src/utils/appearance.ts'
import { getSessionAppearance, saveSessionAppearance, watchSessionAppearance } from '../../packages/shared/src/supabase/profile.ts'

type Rec = Record<string, unknown>

function fakeClient(opts: { userId: string | null; prefs?: Rec }) {
  const rpcs: Rec[] = []
  const client = {
    auth: {
      getSession: async () => ({ data: { session: opts.userId ? { user: { id: opts.userId } } : null } }),
    },
    rpc: async (_name: string, args: Rec) => {
      rpcs.push(args)
      return { data: args['p_patch'], error: null }
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { preferences: opts.prefs ?? {} }, error: null }) }) }),
    }),
  }
  return { client: client as unknown as SupabaseClient, rpcs }
}

test('parse: yalnız bilinen tema ve dil değerleri geçer', () => {
  assert.equal(parseThemePreference('system'), 'system')
  assert.equal(parseThemePreference('blue'), null)
  assert.equal(parseLanguagePreference('tr'), 'tr')
  assert.equal(parseLanguagePreference('de'), null)
  assert.deepEqual(appearanceFromPreferences(null), { theme: null, language: null })
  assert.deepEqual(appearanceFromPreferences({ theme: 'dark', language: 'en' }), { theme: 'dark', language: 'en' })
})

test('getSessionAppearance: oturum yoksa null, varsa sunucu değerleri', async () => {
  assert.equal(await getSessionAppearance(fakeClient({ userId: null }).client), null)
  const db = fakeClient({ userId: 'u', prefs: { theme: 'light', language: 'xx' } })
  assert.deepEqual(await getSessionAppearance(db.client), { theme: 'light', language: null })
})

test('saveSessionAppearance: yalnız verilen anahtarı yamalar, oturumsuz yazmaz', async () => {
  const db = fakeClient({ userId: 'u' })
  await saveSessionAppearance(db.client, { language: 'en' })
  assert.deepEqual(db.rpcs, [{ p_user_id: 'u', p_patch: { language: 'en' } }])

  const guest = fakeClient({ userId: null })
  await saveSessionAppearance(guest.client, { theme: 'dark' })
  assert.equal(guest.rpcs.length, 0)
})

test('watchSessionAppearance: oturum varsa hemen bir kez uygular, kapatınca dinlemeyi bırakır', async () => {
  let listener: ((event: string) => void) | null = null
  let unsubscribed = false
  const applied: Rec[] = []
  const db = fakeClient({ userId: 'u', prefs: { theme: 'dark' } })
  const client = db.client as unknown as Rec
  ;(client['auth'] as Rec)['onAuthStateChange'] = (cb: (event: string) => void) => {
    listener = cb
    return { data: { subscription: { unsubscribe: () => { unsubscribed = true } } } }
  }
  const stop = watchSessionAppearance(db.client, (prefs) => applied.push(prefs as unknown as Rec))
  await new Promise((r) => setTimeout(r, 0))
  assert.deepEqual(applied, [{ theme: 'dark', language: null }])

  listener!('SIGNED_IN')
  await new Promise((r) => setTimeout(r, 5))
  assert.equal(applied.length, 1)

  stop()
  assert.equal(unsubscribed, true)
})

test('watchSessionAppearance: oturumsuz başlarsa ilk girişte uygular', async () => {
  let listener: ((event: string) => void) | null = null
  const session: { userId: string | null } = { userId: null }
  const applied: Rec[] = []
  const client = {
    auth: {
      getSession: async () => ({ data: { session: session.userId ? { user: { id: session.userId } } : null } }),
      onAuthStateChange: (cb: (event: string) => void) => {
        listener = cb
        return { data: { subscription: { unsubscribe: () => {} } } }
      },
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { preferences: { language: 'en' } }, error: null }) }) }),
    }),
  } as unknown as SupabaseClient
  watchSessionAppearance(client, (prefs) => applied.push(prefs as unknown as Rec))
  await new Promise((r) => setTimeout(r, 0))
  assert.equal(applied.length, 0)

  session.userId = 'u'
  listener!('SIGNED_IN')
  await new Promise((r) => setTimeout(r, 5))
  assert.deepEqual(applied, [{ theme: null, language: 'en' }])
})
