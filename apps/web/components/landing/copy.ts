import type { Language } from '@/lib/i18n'

export type BlockType = 'routine' | 'focus' | 'task' | 'meal' | 'workout'
export type MuscleMode = 'balance' | 'recovery' | 'strength'

export interface LandingCopy {
  hero_eyebrow: string
  hero_title_mess: string
  hero_title_plan: string
  hero_desc: string
  hero_scroll: string
  /** Hero sahnesinin üç durumu: dağınık bloklar, gün şeritleri, logo. */
  hero_stages: readonly [string, string, string]
  hero_scene_alt: string
  /** Dağınık bloklara yapışan etiketler, şerit sırasıyla: planlama, antrenman, beslenme, görevler. */
  hero_chaos: readonly [readonly string[], readonly string[], readonly string[], readonly string[]]
  hero_day_caption: string
  hero_lock_title: string
  wsjf_eyebrow: string
  wsjf_title: string
  wsjf_desc: string
  wsjf_caption: string
  wsjf_hint: string
  wsjf_formula: string
  wsjf_value: string
  wsjf_urgency: string
  wsjf_risk: string
  wsjf_effort: string
  wsjf_friction: string
  wsjf_levels: Record<'critical' | 'high' | 'medium' | 'low', string>
  wsjf_tasks: readonly string[]
  build_eyebrow: string
  build_title: string
  build_desc: string
  build_caption: string
  build_steps: readonly { title: string; desc: string }[]
  build_pool: string
  build_late: string
  build_shifted: string
  muscle_eyebrow: string
  muscle_title: string
  muscle_desc: string
  muscle_caption: string
  muscle_tabs: readonly { key: MuscleMode; label: string; desc: string }[]
  muscle_alt: string
  muscle_free: string
  nutrition_title: string
  nutrition_input: string
  nutrition_desc: string
  mobile_eyebrow: string
  mobile_title: string
  mobile_desc: string
  mobile_sync: string
  mobile_caption: string
  mobile_shots: readonly { key: 'plan' | 'tasks' | 'nutrition'; alt: string }[]
  pricing_eyebrow: string
  pricing_note: string
  faq_eyebrow: string
  closing_eyebrow: string
  closing_title: string
  closing_desc: string
  closing_caption: string
  closing_task: string
  legal_links: readonly string[]
  language_label: string
}

const tr: LandingCopy = {
  hero_eyebrow: 'Bir gün, tek yer',
  hero_title_mess: 'Dağınık listeni',
  hero_title_plan: 'planlı bir güne çevir.',
  hero_desc:
    'Görevlerini önceliklendir, zaman bloklarına yerleştir. Beslenmeni ve antrenmanını aynı yerde takip et. Karar verirken AI’dan yardım al.',
  hero_scroll: 'Günün akışını gör',
  hero_stages: ['Dağınık liste', 'Planlı gün', 'LifeOS'],
  hero_scene_alt: 'Dört renkli zaman bloğundan oluşan LifeOS logosu',
  hero_chaos: [
    ['Ekip toplantısı', 'Sunum hazırla'],
    ['Bacak günü'],
    ['2 yumurta, ekmek', 'Su iç'],
    ['Vergi beyannamesi', 'Dişçi randevusu', 'Annemi ara', 'Faturayı öde', 'Mutfak dolabı'],
  ],
  hero_day_caption: 'Her biri gününde bir yere oturur.',
  hero_lock_title: 'Kafandaki her şey, tek bir günde.',
  wsjf_eyebrow: '07:30 · Sabah planı',
  wsjf_title: 'Önce hangi görev?',
  wsjf_desc:
    'WSJF, değer, aciliyet ve riski çaba ve engele göre tartar. Puanları değiştir, öncelik sırasının nasıl değiştiğini gör. Son karar sende.',
  wsjf_caption: 'Deneme listesi: bir görev seç ve puanlarını değiştir.',
  wsjf_hint: 'Bu örnekte yaptığın değişiklikler kaydedilmez.',
  wsjf_formula: 'Öncelik',
  wsjf_value: 'Değer',
  wsjf_urgency: 'Aciliyet',
  wsjf_risk: 'Risk',
  wsjf_effort: 'Çaba',
  wsjf_friction: 'Engel',
  wsjf_levels: {
    critical: 'Kritik',
    high: 'Yüksek',
    medium: 'Orta',
    low: 'Düşük',
  },
  wsjf_tasks: [
    'Vergi beyannamesini gönder',
    'Sunum slaytlarını bitir',
    'Doktor randevusu al',
    'Mutfak dolabını düzenle',
  ],
  build_eyebrow: '09:00 · Günün blokları',
  build_title: 'Listene gün içinde yer aç.',
  build_desc: 'Ne yapacağını seçtin. Şimdi ne zaman yapacağını gör: görev, öğün ve antrenman tek planda.',
  build_caption: 'Örnek plan: toplantı uzayınca kalan bloklar 30 dakika kaydırıldı.',
  build_steps: [
    {
      title: 'Sırala',
      desc: 'Öncelik puanına bak, bugünün görevlerini seç.',
    },
    {
      title: 'Takvime yerleştir',
      desc: 'Görevlerine süre ayır. Öğün ve antrenman için de yer bırak.',
    },
    {
      title: 'Gün değişince planı güncelle',
      desc: 'Toplantı uzadıysa kalan blokları kaydır, yeni saatleri gör.',
    },
  ],
  build_pool: 'Sıradaki görevler',
  build_late: 'Toplantı 30 dk uzadı',
  build_shifted: 'Kalan bloklar kaydırıldı',
  muscle_eyebrow: '18:00 · Antrenman ve beslenme',
  muscle_title: 'Kendine ayırdığın zaman da planda.',
  muscle_desc:
    'Antrenmanını ve setlerini kaydet. Kas haritasıyla yük dağılımını takip et, öğünlerini kendi cümlenle ekle.',
  muscle_caption: 'Uygulamadan kas haritası: denge, toparlanma ve güç.',
  muscle_tabs: [
    {
      key: 'balance',
      label: 'Denge',
      desc: 'Son 30 günde hangi kası ne kadar çalıştırdığını gör.',
    },
    {
      key: 'recovery',
      label: 'Toparlanma',
      desc: 'Çalıştırdığın kasların toparlanma durumunu takip et.',
    },
    {
      key: 'strength',
      label: 'Güç',
      desc: 'Kas gruplarının güç durumunu ve zaman içindeki değişimini gör.',
    },
  ],
  muscle_alt: 'LifeOS kas haritası',
  muscle_free: 'Antrenman ve kas haritası ücretsiz.',
  nutrition_title: 'Öğününü yaz, kaydın hazır olsun.',
  nutrition_input: '2 yumurta, 1 dilim tam buğday ekmeği',
  nutrition_desc: 'Besin veritabanından öğün kaydı ve makro takibi ücretsiz. AI ile beslenme analizi Pro’da.',
  mobile_eyebrow: '19:30 · Planın yanında',
  mobile_title: 'Aynı gün, telefonunda.',
  mobile_desc: 'Web’de kurduğun planı iOS ve Android’de takip et. Görevlerin, öğünlerin ve antrenmanın yanında.',
  mobile_sync: 'Mobil uygulama ücretsiz. Pro, yalnız AI yardımı istediğinde.',
  mobile_caption: 'Uygulamadan gerçek ekranlar (Türkçe arayüz, örnek veri).',
  mobile_shots: [
    { key: 'plan', alt: 'Planlama ekranı: şu anki blok, kalan süre ve sıradaki blok' },
    { key: 'tasks', alt: 'Görevler ekranı: bugünün görevleri öncelik sırasıyla' },
    { key: 'nutrition', alt: 'Beslenme ekranı: günün kalori ve makro ilerlemesi' },
  ],
  pricing_eyebrow: '20:00 · Planını seç',
  pricing_note: 'Görevler, gün planı, beslenme ve antrenman ücretsiz. Pro yalnız AI özellikleri içindir.',
  faq_eyebrow: '20:30 · Aklındaki sorular',
  closing_eyebrow: '21:00 · Akşam kapanışı',
  closing_title: 'Bugünü kapat, yarına yer aç.',
  closing_desc: 'Tamamladıklarını gör. Kalanları yarına yerleştir. İlk gününü ücretsiz kur.',
  closing_caption: 'Yarın için küçük bir başlangıç.',
  closing_task: 'Yarının ilk görevini seç',
  legal_links: [
    'İletişim',
    'Mesafeli Satış Sözleşmesi',
    'İptal ve İade Koşulları',
    'Teslimat ve Hizmet Koşulları',
    'Gizlilik ve KVKK',
  ],
  language_label: 'Dil',
}

const en: LandingCopy = {
  hero_eyebrow: 'One day, one place',
  hero_title_mess: 'Turn a scattered list',
  hero_title_plan: 'into a planned day.',
  hero_desc:
    'Prioritize tasks and give them time blocks. Track meals and workouts in the same place. Ask AI for help with decisions.',
  hero_scroll: 'Follow the day',
  hero_stages: ['Scattered list', 'Planned day', 'LifeOS'],
  hero_scene_alt: 'The LifeOS logo, built from four colored time blocks',
  hero_chaos: [
    ['Team meeting', 'Prep the slides'],
    ['Leg day'],
    ['2 eggs, toast', 'Drink water'],
    ['Tax return', 'Dentist', 'Call mom', 'Pay the bill', 'Kitchen cabinet'],
  ],
  hero_day_caption: 'Each one finds its place in your day.',
  hero_lock_title: 'Everything on your mind, in one day.',
  wsjf_eyebrow: '07:30 · Morning plan',
  wsjf_title: 'Which task comes first?',
  wsjf_desc:
    'WSJF weighs value, urgency and risk against effort and friction. Change the scores to see the order shift. The final decision is yours.',
  wsjf_caption: 'Try the sample list: pick a task and change its scores.',
  wsjf_hint: 'Changes in this example are not saved.',
  wsjf_formula: 'Priority',
  wsjf_value: 'Value',
  wsjf_urgency: 'Urgency',
  wsjf_risk: 'Risk',
  wsjf_effort: 'Effort',
  wsjf_friction: 'Friction',
  wsjf_levels: {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  },
  wsjf_tasks: ['File the tax return', 'Finish the slide deck', 'Book a doctor visit', 'Sort the kitchen cabinet'],
  build_eyebrow: '09:00 · Time blocks',
  build_title: 'Make room for your list.',
  build_desc: 'You chose what to do. Now see when to do it: tasks, meals and training in one plan.',
  build_caption: 'Sample plan: remaining blocks moved by 30 minutes after a longer meeting.',
  build_steps: [
    {
      title: 'Rank',
      desc: "Use priority scores to choose today's tasks.",
    },
    {
      title: 'Place in your calendar',
      desc: 'Give tasks time. Leave room for meals and training too.',
    },
    {
      title: 'Adjust as the day changes',
      desc: 'Meeting ran long? Shift the remaining blocks and see their new times.',
    },
  ],
  build_pool: 'Up next',
  build_late: 'Meeting ran 30 min over',
  build_shifted: 'Remaining blocks shifted',
  muscle_eyebrow: '18:00 · Training and meals',
  muscle_title: 'Time for yourself belongs in the plan.',
  muscle_desc: 'Log workouts and sets. Track training load on the muscle map and add meals in your own words.',
  muscle_caption: "The app's muscle map: balance, recovery and strength.",
  muscle_tabs: [
    {
      key: 'balance',
      label: 'Balance',
      desc: 'See how much you trained each muscle over the last 30 days.',
    },
    {
      key: 'recovery',
      label: 'Recovery',
      desc: 'Follow the recovery status of the muscles you trained.',
    },
    {
      key: 'strength',
      label: 'Strength',
      desc: 'See muscle group strength and how it changes over time.',
    },
  ],
  muscle_alt: 'LifeOS muscle map',
  muscle_free: 'Workouts and the muscle map are free.',
  nutrition_title: 'Write your meal. Keep a record.',
  nutrition_input: '2 eggs, 1 slice of whole wheat bread',
  nutrition_desc:
    'Meal logging from the food database and macro tracking are free. AI nutrition analysis is part of Pro.',
  mobile_eyebrow: '19:30 · Take your plan along',
  mobile_title: 'The same day, on your phone.',
  mobile_desc: 'Follow the plan you built on the web on iOS and Android. Keep tasks, meals and workouts with you.',
  mobile_sync: 'The mobile app is free. Pro is for when you want AI help.',
  mobile_caption: 'Real screens from the app (Turkish interface, sample data).',
  mobile_shots: [
    { key: 'plan', alt: 'Planning screen: the current block, time left and what comes next' },
    { key: 'tasks', alt: 'Tasks screen: today’s tasks sorted by priority' },
    { key: 'nutrition', alt: 'Nutrition screen: calories and macros for the day' },
  ],
  pricing_eyebrow: '20:00 · Choose your plan',
  pricing_note: 'Tasks, day planning, meals and workouts are free. Pro covers AI features only.',
  faq_eyebrow: '20:30 · Your questions',
  closing_eyebrow: '21:00 · Close the day',
  closing_title: 'Close today. Make room for tomorrow.',
  closing_desc: 'See what you finished. Move what remains to tomorrow. Build your first day for free.',
  closing_caption: 'A small start for tomorrow.',
  closing_task: "Choose tomorrow's first task",
  legal_links: [
    'Contact',
    'Distance Sales Agreement',
    'Cancellation and Refunds',
    'Delivery and Service Terms',
    'Privacy and KVKK',
  ],
  language_label: 'Language',
}

export function getLandingCopy(lang: Language): LandingCopy {
  return lang === 'tr' ? tr : en
}

export const APP_STORE_ID = '6789708836'
export const APP_STORE_URL = `https://apps.apple.com/tr/app/lifeos/id${APP_STORE_ID}`
export const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=tr.lifeos.app'

export const PRICE_TRY = { monthly: 99.9, annual: 790 } as const

export function formatTry(amount: number): string {
  const digits = Number.isInteger(amount) ? 0 : 2
  return `₺${amount.toLocaleString('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}
