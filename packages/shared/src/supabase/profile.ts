import type { SupabaseClient } from '@supabase/supabase-js'
import type { PlanningRules } from '../types/user'
import { resolvePlanningRules } from '../utils/planningRules'
import { appearanceFromPreferences, type AppearancePreferences, type LanguagePreference, type ThemePreference } from '../utils/appearance'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Supabase = SupabaseClient<any>

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

async function readPreferences(supabase: Supabase, userId: string): Promise<Record<string, unknown> | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('preferences')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data ? asRecord(data.preferences) : null
}

/** Profil tercihlerini okur; satır yoksa boş nesne. */
export async function getProfilePreferences(supabase: Supabase, userId: string): Promise<Record<string, unknown>> {
  return (await readPreferences(supabase, userId)) ?? {}
}

const PATCH_RPC = 'patch_user_preferences'

// Fonksiyon canlıda yoksa (087 push edilmedi) her yazmada boşa istek atmamak için istemci başına hatırlanır.
const rpcMissing = new WeakSet<object>()

/** PostgREST "fonksiyon yok" hatası: 42883 (Postgres) veya PGRST202 (şema önbelleği). */
export function isMissingFunctionError(error: unknown): boolean {
  const { code, message } = asRecord(error)
  if (code === '42883' || code === 'PGRST202') return true
  return typeof message === 'string' && message.includes('Could not find the function')
}

/**
 * Profil tercihlerinin yalnız verilen anahtarlarını değiştirir, birleşmiş tercihleri döner.
 * preferences tek JSONB: tamamını yazmak planlama, tema gibi diğer ayarları siler.
 *
 * Birleştirme sunucuda tek ifadeyle yapılır (087, `preferences || patch`): iki istemci aynı
 * anda farklı anahtar yazınca biri diğerini ezmez. `||` sığdır, iç içe nesne (planning)
 * her zaman tam gönderilir. Fonksiyon yoksa eski okuma-birleştirme-yazma yoluna düşer.
 */
export async function patchProfilePreferences(
  supabase: Supabase,
  userId: string,
  patch: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  if (!rpcMissing.has(supabase)) {
    const { data, error } = await supabase.rpc(PATCH_RPC, { p_user_id: userId, p_patch: patch })
    if (!error) return asRecord(data)
    if (!isMissingFunctionError(error)) throw error
    rpcMissing.add(supabase)
  }

  const current = await readPreferences(supabase, userId)
  const next = { ...(current ?? {}), ...patch }
  const { error } = current
    ? await supabase.from('user_profiles').update({ preferences: next }).eq('id', userId)
    : await supabase.from('user_profiles').upsert({ id: userId, preferences: next }, { onConflict: 'id' })
  if (error) throw error
  return next
}

/** Planlama kuralları; kayıt yoksa varsayılanlar. */
export async function getPlanningRules(supabase: Supabase, userId: string): Promise<PlanningRules> {
  const prefs = await readPreferences(supabase, userId)
  return resolvePlanningRules(asRecord(prefs?.['planning']) as Partial<PlanningRules>)
}

/**
 * Kuralları günceller: yalnızca patch'teki alanlar değişir, sonuç sınırlanıp tam nesne olarak
 * yazılır. Diğer tercih anahtarlarına dokunulmaz (patchProfilePreferences).
 */
export async function updatePlanningRules(
  supabase: Supabase,
  userId: string,
  patch: Partial<PlanningRules>,
): Promise<PlanningRules> {
  const prefs = await readPreferences(supabase, userId)
  // Profil satırı yoksa update sessizce 0 satır etkiler; kural kaydedildi sanılmasın.
  if (!prefs) throw new Error('profile_not_found')

  const defined = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined),
  ) as Partial<PlanningRules>
  const next = resolvePlanningRules({ ...asRecord(prefs['planning']), ...defined } as Partial<PlanningRules>)

  await patchProfilePreferences(supabase, userId, { planning: next })
  return next
}

async function sessionUserId(supabase: Supabase): Promise<string | null> {
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id ?? null
}

/**
 * Oturumdaki kullanıcının sunucudaki tema/dil tercihi. Oturum yoksa null. Uygulamalar bunu
 * yalnız cihazda yerel seçim yokken okur (yeni cihaz, yeniden kurulum).
 */
export async function getSessionAppearance(supabase: Supabase): Promise<AppearancePreferences | null> {
  const userId = await sessionUserId(supabase)
  if (!userId) return null
  return appearanceFromPreferences(await readPreferences(supabase, userId))
}

/**
 * Cihazda yerel seçim yokken sunucudaki tercihi bir kez uygular: oturum varsa hemen, yoksa
 * ilk girişte (SIGNED_IN). Aboneliği kapatan fonksiyon döner. Auth olayının içinde Supabase
 * çağrısı kilitlenebildiği için okuma bir sonraki tura ertelenir.
 */
export function watchSessionAppearance(
  supabase: Supabase,
  apply: (prefs: AppearancePreferences) => void,
): () => void {
  let done = false
  const pull = async (): Promise<void> => {
    if (done) return
    try {
      const prefs = await getSessionAppearance(supabase)
      if (prefs && !done) {
        done = true
        apply(prefs)
      }
    } catch (err) {
      console.warn('[appearance] sunucu tercihi okunamadı', err)
    }
  }
  void pull()
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_IN') setTimeout(() => { void pull() }, 0)
  })
  return () => {
    done = true
    data.subscription.unsubscribe()
  }
}

/**
 * Kullanıcının açıkça seçtiği tema/dili sunucuya yazar; yalnız verilen anahtar yamalanır.
 * Oturum yoksa (misafir, çıkış yapılmış) hiçbir şey yazmaz.
 */
export async function saveSessionAppearance(
  supabase: Supabase,
  patch: { theme?: ThemePreference; language?: LanguagePreference },
): Promise<void> {
  const userId = await sessionUserId(supabase)
  if (!userId) return
  const defined = Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined))
  if (Object.keys(defined).length === 0) return
  await patchProfilePreferences(supabase, userId, defined)
}

/** Görünen adın üst sınırı; web ve mobil formları aynı değeri kullanır. */
export const DISPLAY_NAME_MAX = 60

/** Baştaki/sondaki boşluğu atar, içteki boşlukları teke indirir. Boş veya uzunsa hata fırlatır. */
export function normalizeDisplayName(raw: string): string {
  const name = raw.trim().replace(/\s+/g, ' ')
  if (!name) throw new Error('empty_name')
  if (name.length > DISPLAY_NAME_MAX) throw new Error('name_too_long')
  return name
}

/** Auth metadata'sındaki eski ad; yalnız profil satırında ad yokken yedek olarak okunur. */
export function metadataDisplayName(metadata: unknown): string | null {
  const value = asRecord(metadata)['display_name']
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

/**
 * Görünen adın tek kaynağı user_profiles.display_name. Satırda ad yoksa (eski hesap)
 * verilen metadata yedeğine düşer.
 */
export async function getDisplayName(supabase: Supabase, userId: string, metadata?: unknown): Promise<string | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('display_name')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  const stored = typeof data?.display_name === 'string' ? data.display_name.trim() : ''
  return stored || metadataDisplayName(metadata)
}

/**
 * Adı önce user_profiles'a (kaynak), sonra auth metadata'sına (ayna) yazar. Ayna yazılamazsa
 * ad yine kaydedilmiş sayılır; okuyucular profili okur. Kaydedilen adı döndürür.
 */
export async function updateDisplayName(supabase: Supabase, userId: string, raw: string): Promise<string> {
  const name = normalizeDisplayName(raw)
  const { error } = await supabase.from('user_profiles').update({ display_name: name }).eq('id', userId)
  if (error) throw error

  const { error: authError } = await supabase.auth.updateUser({ data: { display_name: name } })
  if (authError) console.warn('[profile] auth metadata adı güncellenemedi', authError)
  return name
}
