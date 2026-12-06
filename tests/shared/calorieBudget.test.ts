import assert from 'node:assert/strict'
import { test } from 'node:test'

import { calorieBudget, calorieBudgetFromHealth } from '../../packages/shared/src/utils/health.ts'

const on = { enabled: true, add_active_energy_to_budget: true }

test('calorieBudget: kapalıyken hedef aynen, açıkken aktif kalori eklenir', () => {
  assert.deepEqual(calorieBudget(2000, 350.4, false), { budget: 2000, bonus: 0 })
  assert.deepEqual(calorieBudget(2000, 350.4, true), { budget: 2350, bonus: 350 })
  assert.deepEqual(calorieBudget(2000, null, true), { budget: 2000, bonus: 0 })
  assert.deepEqual(calorieBudget(2000, -5, true), { budget: 2000, bonus: 0 })
})

test('calorieBudgetFromHealth: senkron ve bütçe seçeneği açıksa bonus ekler', () => {
  assert.deepEqual(calorieBudgetFromHealth(1800, on, { active_energy_kcal: 220 }), { budget: 2020, bonus: 220 })
})

test('calorieBudgetFromHealth: senkron kapalıysa seçenek açık olsa da bonus yok', () => {
  const off = { enabled: false, add_active_energy_to_budget: true }
  assert.deepEqual(calorieBudgetFromHealth(1800, off, { active_energy_kcal: 220 }), { budget: 1800, bonus: 0 })
})

test('calorieBudgetFromHealth: ayar veya günlük veri yüklenmemişse ham hedef', () => {
  assert.deepEqual(calorieBudgetFromHealth(1800, null, { active_energy_kcal: 220 }), { budget: 1800, bonus: 0 })
  assert.deepEqual(calorieBudgetFromHealth(1800, on, null), { budget: 1800, bonus: 0 })
  assert.deepEqual(calorieBudgetFromHealth(1800, { enabled: true, add_active_energy_to_budget: false }, { active_energy_kcal: 220 }), { budget: 1800, bonus: 0 })
})
