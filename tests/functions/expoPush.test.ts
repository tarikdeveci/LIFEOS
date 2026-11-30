import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'

import { sendExpoPush, type PushSupabase } from '../../supabase/functions/_shared/push.ts'

const message = { to: 'ExponentPushToken[test]', title: 'Başlık', body: 'Metin' }

const supabase: PushSupabase = {
  from: () => { throw new Error('Bu testlerde token silinmemeli') },
}

/** fetch sırayla verilen durum kodlarını döndürür; beklemeler anında biter, süreleri kaydedilir. */
function mockExpo(t: TestContext, statuses: number[]) {
  const delays: number[] = []
  const bodies: unknown[] = []
  t.mock.method(console, 'warn', () => {})
  t.mock.method(console, 'error', () => {})
  t.mock.method(globalThis, 'setTimeout', ((done: () => void, ms: number) => {
    delays.push(ms)
    queueMicrotask(done)
  }) as unknown as typeof setTimeout)
  t.mock.method(globalThis, 'fetch', (async (_url: unknown, init?: { body?: unknown }) => {
    bodies.push(init?.body)
    const status = statuses[bodies.length - 1]
    if (status === undefined) throw new Error('Beklenenden fazla istek')
    return status === 200
      ? Response.json({ data: [{ status: 'ok' }] })
      : new Response('upstream connect error', { status })
  }) as typeof fetch)
  return { delays, bodies }
}

for (const status of [429, 500, 503]) {
  test(`Expo push: ${status} sonrası aynı mesaj yeniden denenir ve gönderilmiş sayılır`, async (t) => {
    const { delays, bodies } = mockExpo(t, [status, 200])
    assert.deepEqual(await sendExpoPush([message], supabase), { sent: 1, dropped: 0, failed: [] })
    assert.deepEqual(bodies, [JSON.stringify([message]), JSON.stringify([message])])
    assert.deepEqual(delays, [1000])
  })
}

test('Expo push: hata sürerse üç denemeden sonra token başarısız döner', async (t) => {
  const { delays, bodies } = mockExpo(t, [503, 503, 503])
  assert.deepEqual(await sendExpoPush([message], supabase), { sent: 0, dropped: 0, failed: [message.to] })
  assert.equal(bodies.length, 3)
  assert.deepEqual(delays, [1000, 3000])
})

test('Expo push: kalıcı istek hatası (400) yeniden denenmez', async (t) => {
  const { delays, bodies } = mockExpo(t, [400])
  assert.deepEqual(await sendExpoPush([message], supabase), { sent: 0, dropped: 0, failed: [message.to] })
  assert.equal(bodies.length, 1)
  assert.deepEqual(delays, [])
})
