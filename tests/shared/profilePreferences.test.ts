import { test } from 'node:test'
import assert from 'node:assert/strict'

import { profileFromPreferences } from '../../packages/shared/src/utils/adaptiveTdee.ts'
import { FITNESS_GOALS, normalizeFitnessGoal, normalizeGender } from '../../packages/shared/src/utils/nutrition.ts'

test('normalizeFitnessGoal: eski mobil anahtarlar kanonik kümeye eşlenir', () => {
  assert.equal(normalizeFitnessGoal('weight_loss'), 'fat_loss')
  assert.equal(normalizeFitnessGoal('fat_loss'), 'fat_loss')
  assert.equal(normalizeFitnessGoal('maintenance'), 'general')
  assert.equal(normalizeFitnessGoal('general'), 'general')
  assert.equal(normalizeFitnessGoal('muscle_gain'), 'muscle_gain')
  assert.equal(normalizeFitnessGoal('endurance'), 'endurance')
})

test('normalizeFitnessGoal: boş ve tanınmayan değer seçilmedi (null) sayılır', () => {
  for (const raw of [undefined, null, '', 'bulk', 42, {}]) {
    assert.equal(normalizeFitnessGoal(raw), null)
  }
})

test('normalizeFitnessGoal: kanonik kümenin her üyesi kendine eşlenir', () => {
  for (const goal of FITNESS_GOALS) assert.equal(normalizeFitnessGoal(goal), goal)
})

test('normalizeGender: yalnız male ve female geçerli, gerisi null', () => {
  assert.equal(normalizeGender('male'), 'male')
  assert.equal(normalizeGender('female'), 'female')
  for (const raw of [undefined, null, '', 'other', 1]) assert.equal(normalizeGender(raw), null)
})

test('profileFromPreferences: web ve mobil aynı hedefi aynı hesaba çevirir', () => {
  assert.equal(profileFromPreferences({ fitness_goal: 'weight_loss' }).goal, 'fat_loss')
  assert.equal(profileFromPreferences({ fitness_goal: 'fat_loss' }).goal, 'fat_loss')
  assert.equal(profileFromPreferences({ fitness_goal: 'maintenance' }).goal, 'general')
  assert.equal(profileFromPreferences({ fitness_goal: 'endurance' }).goal, 'endurance')
})

test('profileFromPreferences: seçilmemiş cinsiyet null, hedef hesapta general kalır', () => {
  const p = profileFromPreferences({})
  assert.equal(p.gender, null)
  assert.equal(p.goal, 'general')
})
