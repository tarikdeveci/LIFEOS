import { test } from 'node:test'
import assert from 'node:assert/strict'

import { appendChip } from '../../apps/mobile/src/onboarding/setupChips.ts'

test('çip boş metne başlangıç olarak eklenir', () => {
  assert.equal(appendChip('', 'Sabahlarım:', 100), 'Sabahlarım: ')
})

test('çip yazılanı silmeden yeni satıra eklenir', () => {
  assert.equal(appendChip('Pzt spor  ', 'Bu ayki hedefim:', 100), 'Pzt spor\nBu ayki hedefim: ')
})

test('aynı çip iki kez eklenmez', () => {
  const once = appendChip('', 'Spor günlerim:', 100)
  assert.equal(appendChip(`${once}Pzt, Çar`, 'Spor günlerim:', 100), `${once}Pzt, Çar`)
})

test('sınırı aşacaksa metin değişmez', () => {
  assert.equal(appendChip('x'.repeat(95), 'Sabahlarım:', 100), 'x'.repeat(95))
})
