import type { SupabaseClient } from '@supabase/supabase-js'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Supabase = SupabaseClient<any>

/**
 * İstemcinin yazabildiği olaylar. Küme migration 078'deki events_insert_own
 * izin listesiyle birebir aynı; buraya yeni bir ad eklemek tek başına yetmez,
 * migration da gerekir. `ai_used` sunucuda (service role) yazılır.
 *
 * Liste kasıtlı olarak kısa. Kayıt, ilk plan, tamamlanan görev ve kaydedilen
 * öğün zaten kendi tablolarında tarihleriyle duruyor; onlar `analytics`
 * şemasındaki görünümlerden okunuyor. Buraya yalnızca hiçbir tabloda izi
 * olmayan olaylar yazılır — aynı olguyu iki yere yazmak, sayılar çeliştiğinde
 * ölçümün tamamına olan güveni bitirir.
 *
 * Abonelik olayları (deneme, ödeme, iptal) da aynı gerekçeyle yok:
 * RevenueCat onları zaten ölçüyor.
 */
export type EventName =
  | 'paywall_view'
  | 'account_gate_shown'
  // "Haftanı anlat" adımı (085): gösterildi ve atlandı. Uygulanan plan kendi
  // tablolarında, plan çıkarma `ai_used` (life_setup) satırında zaten görünüyor.
  | 'setup_shown'
  | 'setup_skipped'

type EventProps = Record<string, string | number | boolean | null>

/**
 * Web'de `document` var, React Native'de yok. Web için ayrıca bir başlatma
 * çağrısı gerekmesin diye sezgiyle doldurulur; mobil açılışta
 * `configureEvents(Platform.OS)` ile 'ios'/'android' olarak ezer.
 */
// Paylaşılan paket 'dom' tiplerini içermiyor; globalThis üzerinden okunuyor.
let platform: string | null = 'document' in globalThis ? 'web' : null

/**
 * Mobil uygulama açılışında bir kez çağrılır: `configureEvents(Platform.OS)`.
 * Play yayına çıktığında iOS ve Android hunilerini ayrı okuyabilmek için
 * gerekli — tek bir birleşik oran hangi platformun tıkandığını gizler.
 */
export function configureEvents(value: string): void {
  platform = value
}

/**
 * Bir ürün olayı yaz.
 *
 * ASLA hata fırlatmaz ve çağıranı bloklamaz: ölçüm, ölçtüğü işin yan işidir.
 * Bir görevin tamamlanması, analitik isteği başarısız oldu diye başarısız
 * olamaz. Çağrı yerlerinde `void track(...)` biçiminde kullan.
 *
 * `props` içine KİŞİSEL VERİ YAZMA — görev başlığı, öğün metni, e-posta.
 * Ölçüm için sayılar ve kategoriler yeterli.
 */
export async function track(
  supabase: Supabase,
  userId: string,
  name: EventName,
  props: EventProps = {},
): Promise<void> {
  try {
    await supabase.from('events').insert({ user_id: userId, name, props, platform })
  } catch {
    // Sessiz. Ölçüm isteğinin başarısız olması, ölçtüğü işi başarısız edemez.
  }
}

export interface AiAllowance {
  /** Free kullanıcının kalan ücretsiz AI planlama hakkı (ömür boyu 3) */
  freePlansLeft: number
  /** Bu takvim ayında (UTC) harcanan AI maliyeti, USD */
  monthCostUsd: number
}

/**
 * Kullanıcının AI hakkı, `ai_used` olaylarından sunucuda sayılır
 * (`ai_allowance()`, migration 052). Kapı edge function'da uygulanıyor;
 * bu yalnızca arayüzde kalan hakkı göstermek için.
 */
export async function getAiAllowance(supabase: Supabase): Promise<AiAllowance> {
  const { data, error } = await supabase.rpc('ai_allowance')
  if (error) throw error
  const row: unknown = Array.isArray(data) ? data[0] : null
  if (typeof row !== 'object' || row === null) throw new Error('ai_allowance boş döndü')
  const { free_plans_left: freePlansLeft, month_cost_usd: monthCost } = row as Record<string, unknown>
  if (typeof freePlansLeft !== 'number') throw new Error('ai_allowance beklenen biçimde değil')
  // numeric kolonu PostgREST'ten string olarak da gelebilir
  return { freePlansLeft, monthCostUsd: Number(monthCost) || 0 }
}
