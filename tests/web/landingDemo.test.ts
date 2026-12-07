import { test } from 'node:test'
import assert from 'node:assert/strict'

import { getDemoDay, nowState, shiftDemo } from '../../apps/web/components/landing/demo/dayDemo.ts'

const tr = getDemoDay('tr')
const times = (blocks: readonly { id: string; start_time: string; end_time: string }[]) =>
  Object.fromEntries(blocks.map((b) => [b.id, `${b.start_time}-${b.end_time}`]))

test('canlı gün: 15 dk gecikme art arda blokları birlikte kaydırır, boşluk sonrakini korur', () => {
  const { blocks, moved } = shiftDemo(tr.blocks, 15)
  const t = times(blocks)
  assert.equal(t.b4, '18:45-19:45')
  assert.equal(t.b5, '19:45-20:45')
  assert.equal(t.b6, '20:45-21:15')
  // 21:15 ile 22:00 arası boşluk gecikmeyi emer.
  assert.equal(t.b7, '22:00-22:30')
  assert.equal(moved, 3)
})

test('canlı gün: tamamlanan bloklar kaymaz', () => {
  const { blocks } = shiftDemo(tr.blocks, 60)
  const t = times(blocks)
  assert.equal(t.b0, '08:30-09:15')
  assert.equal(t.b3, '15:00-16:00')
})

test('canlı gün: şu an kartı 18:54 için doğru blok, kalan süre ve ilerleme', () => {
  const now = nowState(tr.blocks, tr.strings, 'tr')
  assert.equal(now.current?.id, 'b4')
  assert.equal(now.next?.id, 'b5')
  assert.match(now.label, /kaldı$/)
  assert.ok(Math.abs(now.progress - 24 / 60) < 1e-9)
})

test('canlı gün: kaydırmadan sonra şu anki blok henüz başlamadıysa "sonra başlıyor" der', () => {
  const { blocks } = shiftDemo(tr.blocks, 30)
  const now = nowState(blocks, tr.strings, 'tr')
  assert.equal(now.current?.start_time, '19:00')
  assert.match(now.label, /sonra başlıyor$/)
  assert.equal(now.progress, 0)
})

test('canlı gün: şu anki blok bitince şu an sıradakine geçer ve kaydırma onu atlar', () => {
  const blocks = tr.blocks.map((b) => (b.id === 'b4' ? { ...b, completed_at: '2026-12-06T00:00:00Z' } : b))
  assert.equal(nowState(blocks, tr.strings, 'tr').current?.id, 'b5')
  const t = times(shiftDemo(blocks, 15).blocks)
  assert.equal(t.b4, '18:30-19:30')
  assert.equal(t.b5, '19:45-20:45')
})

test('canlı gün: iki dilde aynı saatler ve aynı sıradaki görev', () => {
  const en = getDemoDay('en')
  assert.deepEqual(times(en.blocks), times(tr.blocks))
  assert.equal(en.nextTask.id, tr.nextTask.id)
})
