import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { light, dark } from '../../apps/mobile/src/theme/tokens.ts'

// Web tema degiskenleri mobil tokenlarin kopyasi; biri degisip digeri unutulursa bu test kirilir.
const css = readFileSync(new URL('../../apps/web/app/globals.css', import.meta.url), 'utf8')

type Scheme = typeof light

const MAP: Record<string, (c: Scheme) => string> = {
  background: (c) => c.bg,
  surface: (c) => c.bgSurface,
  elevated: (c) => c.bgElevated,
  border: (c) => c.border,
  primary: (c) => c.textPrimary,
  secondary: (c) => c.textSecondary,
  muted: (c) => c.textMuted,
  subtle: (c) => c.textSubtle,
  ink: (c) => c.ink,
  'on-ink': (c) => c.onInk,
  'on-fill': (c) => c.onFill,
  accent: (c) => c.domain.tasks,
  plan: (c) => c.domain.plan,
  success: (c) => c.domain.nutrition,
  workout: (c) => c.domain.workout,
  warning: (c) => c.warning,
  danger: (c) => c.danger,
  'tint-tasks': (c) => c.tint.tasks,
  'tint-plan': (c) => c.tint.plan,
  'tint-nutrition': (c) => c.tint.nutrition,
  'tint-workout': (c) => c.tint.workout,
  'tint-danger': (c) => c.tint.danger,
  'tint-warning': (c) => c.tint.warning,
  'tint-neutral': (c) => c.tint.neutral,
}

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`)
  assert.ok(start >= 0, `${selector} blogu yok`)
  return css.slice(start, css.indexOf('}', start))
}

function cssVar(body: string, name: string): string {
  const m = body.match(new RegExp(`--color-${name}:\\s*([^;]+);`))
  assert.ok(m, `--color-${name} tanimli degil`)
  return m[1].trim().replace(/\s+/g, ' ')
}

function triplet(hex: string): string {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ')
}

for (const [selector, scheme] of [[':root', light], ['.dark', dark]] as const) {
  test(`tema esligi: ${selector} mobil tokenlarla ayni`, () => {
    const body = block(selector)
    for (const [name, pick] of Object.entries(MAP)) {
      assert.equal(cssVar(body, name), triplet(pick(scheme)), `${selector} --color-${name}`)
    }
  })
}
