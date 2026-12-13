import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')

const middleware = read('apps/web/middleware.ts')
const publicRoutes = middleware.slice(middleware.indexOf('PUBLIC_ROUTES = ['), middleware.indexOf('AUTH_ROUTES'))

// Mağaza kayıtlarında duran adresler: kaydı değiştirmeden taşınamaz.
const STORE_PATHS = ['/gizlilik-kvkk', '/hesap-silme', '/iletisim', '/en/privacy', '/en/account-deletion', '/en/contact']
const APP_PATHS = [...read('apps/mobile/src/lib/legal.ts').matchAll(/https:\/\/lifeos\.tr(\/[\w/-]+)/g)].map((m) => m[1]!)

test('yasal adresler: sayfası var ve middleware açık rota listesinde', () => {
  assert.ok(APP_PATHS.length >= 3)
  for (const path of new Set([...STORE_PATHS, ...APP_PATHS])) {
    const page = ['app/(legal)', 'app'].some((dir) => existsSync(new URL(`../../apps/web/${dir}${path}/page.tsx`, import.meta.url)))
    assert.ok(page, `${path}: sayfa yok`)
    assert.ok(publicRoutes.includes(`'${path}'`), `${path}: middleware PUBLIC_ROUTES içinde değil`)
  }
})
