import assert from 'node:assert/strict'
import { test } from 'node:test'

import { describeAiError } from '../../packages/shared/src/utils/aiError.ts'

// supabase-js FunctionsHttpError gövdeyi `context` içinde bir Response olarak taşır.
function httpError(status: number, body: unknown): Error {
  return Object.assign(new Error('Edge Function returned a non-2xx status code'), {
    context: new Response(JSON.stringify(body), { status }),
  })
}

test('misafire dönen 403 account_required oturum hatası sayılmaz', async () => {
  const info = await describeAiError(httpError(403, { error: 'Account required', code: 'account_required' }), 'tr')
  assert.equal(info.kind, 'account')
  assert.equal(info.status, 403)
})

test('kodsuz 401 ve 403 oturum hatası kalır', async () => {
  assert.equal((await describeAiError(httpError(401, { error: 'Unauthorized' }))).kind, 'auth')
  assert.equal((await describeAiError(httpError(403, { error: 'Forbidden' }))).kind, 'auth')
})

test('402 abonelik, 429 bütçe olarak sınıflanır', async () => {
  assert.equal((await describeAiError(httpError(402, { error: 'pro_required' }))).kind, 'subscription')
  assert.equal((await describeAiError(httpError(429, { error: 'ai_budget_exhausted' }))).kind, 'budget')
})
