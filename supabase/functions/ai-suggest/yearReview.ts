// supabase/functions/ai-suggest/yearReview.ts
// year_review rotası (yalnız Pro): "Yılını planla" akışının iki AI parçası.
//   recap: year_reviews satırındaki sayılardan yılın yorumu. Yorum satıra yazılır,
//          sayılar 14 günden fazla ilerlemedikçe saklanan döner (model harcanmaz).
//   split: en çok 3 yıl hedefini dörder çeyreğe böler. Hiçbir şey yazmaz; istemci
//          kullanıcıya düzenletip hedefleri kendisi kaydeder.

import {
  buildQuarterSplitPrompt,
  buildYearRecapPrompt,
  parseQuarterSplit,
  parseYearRecap,
  readStoredYearNarrative,
  readYearFacts,
  readYearGoals,
} from '../_shared/ai/yearReview.ts'
import { loadPlanningRules } from './planningContext.ts'
import type { RouteContext } from './request.ts'

function isYear(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 2024 && value <= 2100
}

export async function handleYearReview(route: RouteContext): Promise<Response> {
  const { body, json } = route
  if (!isYear(body.year)) return json({ error: 'Geçersiz yıl', code: 'invalid_year' }, 400)
  if (body.part === 'recap') return await recap(route, body.year)
  if (body.part === 'split') return await split(route, body.year)
  return json({ error: 'Geçersiz istek', code: 'invalid_part' }, 400)
}

async function recap(route: RouteContext, year: number): Promise<Response> {
  const { supabase, userId, generate, ledger, lang, json } = route
  const { data: row, error } = await supabase
    .from('year_reviews')
    .select('stats, narrative')
    .eq('user_id', userId)
    .eq('year', year)
    .maybeSingle()
  if (error) throw new Error(`year_reviews okunamadı: ${error.message}`)
  const facts = row ? readYearFacts(row.stats, year) : null
  if (!facts) return json({ error: 'Yıl özeti bulunamadı', code: 'review_not_found' }, 404)

  const stored = readStoredYearNarrative(row?.narrative, facts.through)
  if (stored) return json({ narrative: stored })

  const rules = await loadPlanningRules(supabase, userId)
  const { system, messages } = buildYearRecapPrompt({ lang, facts, about: rules.about ?? '' })
  // Düşünme aynı bütçeyi paylaşıyor; çıktı kısa ama yarım kalmamalı.
  const result = await generate({ system, messages, maxTokens: 3000 })

  const narrative = parseYearRecap(result.text, facts.through)
  if (!narrative) {
    ledger.markFailed()
    return json({ error: 'AI yanıtı çözümlenemedi' }, 502)
  }

  // Yazılamazsa yorum yine döner: model parası harcandı. Bir sonraki açılışta yeniden
  // üretileceği için hata sessiz geçilmez.
  const { error: writeError } = await supabase
    .from('year_reviews')
    .update({ narrative })
    .eq('user_id', userId)
    .eq('year', year)
  if (writeError) console.error('year_reviews yorumu yazılamadı:', writeError.message)

  return json({ narrative })
}

async function split(route: RouteContext, year: number): Promise<Response> {
  const { supabase, userId, body, generate, ledger, lang, json } = route
  const goals = readYearGoals(body.goals)
  if (!goals) return json({ error: 'Geçersiz hedef listesi', code: 'invalid_goals' }, 400)

  const rules = await loadPlanningRules(supabase, userId)
  const { system, messages } = buildQuarterSplitPrompt({ lang, year, goals, about: rules.about ?? '' })
  const result = await generate({ system, messages, maxTokens: 3000 })

  const quarters = parseQuarterSplit(result.text, goals.length)
  if (!quarters) {
    ledger.markFailed()
    return json({ error: 'AI yanıtı çözümlenemedi' }, 502)
  }
  return json({ quarters })
}
