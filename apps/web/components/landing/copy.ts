import type { Language } from '@/lib/i18n'

export type ChapterKey = 'mind' | 'day' | 'body'

export interface Chapter {
  key: ChapterKey
  title: string
  desc: string
  detail: string
  alt: string
}

export type ScreenKey = 'home' | 'plan' | 'tasks' | 'nutrition'

// Telefon ekran görüntüleri sayfa diliyle aynı dilde: uygulama o dilde çekildi.
const screens = (suffix: string): Record<ScreenKey, string> => ({
  home: `/landing/phone-home${suffix}.webp`,
  plan: `/landing/phone-plan${suffix}.webp`,
  tasks: `/landing/phone-tasks${suffix}.webp`,
  nutrition: `/landing/phone-nutrition${suffix}.webp`,
})

export interface LandingCopy {
  screens: Record<ScreenKey, string>
  // Web panelinin ekran görüntüsü; dosya public/landing altına eklenene kadar null, çerçeve çizilmez.
  web_screen: string | null
  hero_title: string
  hero_desc: string
  hero_platforms: string
  hero_alt: string
  badge_appstore_top: string
  badge_play_top: string
  chapters: readonly Chapter[]
  mobile_title: string
  mobile_desc: string
  mobile_sync: string
  // Canlı gün bölümü (LiveDay): telefondaki örnek gün dokunulabilir.
  demo_title: string
  demo_desc: string
  demo_note: string
  demo_reset: string
  pricing_note: string
  closing_title: string
  closing_desc: string
  legal_links: readonly string[]
  language_label: string
}

const tr: LandingCopy = {
  screens: screens(''),
  web_screen: '/landing/web-dashboard.webp',
  hero_title: 'En iyi halin, saat saat planlı.',
  hero_desc: 'Görevlerin, gün planın, öğünlerin ve antrenmanın tek uygulamada. Telefonunda ve bilgisayarında aynı gün.',
  hero_platforms: 'iPhone, Android ve web',
  hero_alt: 'LifeOS ana ekranı: bugünün görevleri, takvim ve beslenme',
  badge_appstore_top: 'İndir',
  badge_play_top: 'İndir',
  chapters: [
    {
      key: 'mind',
      title: 'Berrak bir zihin.',
      desc: 'Sabah neye başlayacağını düşünmezsin. Her görev değerine, aciliyetine ve emeğine göre tartılır; en önemlisi en üstte seni bekler.',
      detail: 'WSJF öncelik puanı',
      alt: 'LifeOS görev listesi, öncelik sırasıyla',
    },
    {
      key: 'day',
      title: 'Yerli yerinde bir gün.',
      desc: 'Her işin bir saati var. Görev, öğün ve antrenman aynı takvimde durur. Gün kayarsa kalan blokları tek dokunuşla kaydırırsın.',
      detail: 'Zaman blokları ve odak modu',
      alt: 'LifeOS günlük plan ekranı, şu anki blok ve sıradaki işler',
    },
    {
      key: 'body',
      title: 'Güçlü bir beden.',
      desc: 'Antrenmanını kaydedersin, kas haritası yükün nereye gittiğini gösterir. Öğününü kendi cümlenle yazarsın, makroların hesaplanır.',
      detail: 'Kas haritası ve beslenme',
      alt: 'LifeOS kas haritası, son 30 günün yük dağılımı',
    },
  ],
  demo_title: 'Kendin dene.',
  demo_desc:
    "Pazar akşamı, saat 18.54. Bir görevi bitir, liste toparlansın. Sunum uzadıysa Program kartında Geciktim'e bas: sıradaki bloklar kayar, aradaki boşluk gecikmeyi emer.",
  demo_note: 'Örnek veri, hiçbir şey kaydedilmez.',
  demo_reset: 'Baştan al',
  mobile_title: 'Telefonda ve masanda, aynı gün.',
  mobile_desc: 'Ana ekran ve kilit ekranı widget’larıyla planın hep bir bakış uzağında. Webde yaptığın değişiklik telefonunda anında görünür.',
  mobile_sync: 'Mobil uygulama ücretsiz. Pro, yalnız AI yardımı istediğinde.',
  pricing_note: 'Görevler, gün planı, beslenme ve antrenman ücretsiz. Pro yalnız AI özellikleri içindir.',
  closing_title: 'Yarın sabah ne yapacağını bilerek uyan.',
  closing_desc: 'İlk gününü bu akşam kur. Ücretsiz, iki dakika.',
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
  screens: screens('-en'),
  web_screen: '/landing/web-dashboard-en.webp',
  hero_title: 'Your best self, planned by the hour.',
  hero_desc: 'Your tasks, day plan, meals and workouts in one app. On your phone and your computer, the same day.',
  hero_platforms: 'iPhone, Android and web',
  hero_alt: 'LifeOS home screen: today’s tasks, calendar and nutrition',
  badge_appstore_top: 'Download on the',
  badge_play_top: 'Get it on',
  chapters: [
    {
      key: 'mind',
      title: 'A clear mind.',
      desc: 'You never wonder where to start. Every task is weighed by value, urgency and effort, and the one that matters most waits at the top.',
      detail: 'WSJF priority score',
      alt: 'LifeOS task list in priority order',
    },
    {
      key: 'day',
      title: 'A day in order.',
      desc: 'Everything has its hour. Tasks, meals and workouts share one calendar. When the day slips, shift what is left with a single tap.',
      detail: 'Time blocks and focus mode',
      alt: 'LifeOS day plan with the current block and what comes next',
    },
    {
      key: 'body',
      title: 'A strong body.',
      desc: 'Log your workout and the muscle map shows where the load went. Describe a meal in your own words and the macros are counted for you.',
      detail: 'Muscle map and nutrition',
      alt: 'LifeOS muscle map showing the last 30 days of load',
    },
  ],
  demo_title: 'Try it yourself.',
  demo_desc:
    "Sunday evening, 18:54. Finish a task and the list closes the gap. Slides running long? Tap I'm late on the Schedule card: the next blocks move and the free time in between absorbs the delay.",
  demo_note: 'Sample data, nothing is saved.',
  demo_reset: 'Start over',
  mobile_title: 'On your phone and your desk, the same day.',
  mobile_desc: 'Home and lock screen widgets keep your plan one glance away. Change it on the web and your phone shows it instantly.',
  mobile_sync: 'The mobile app is free. Pro is for when you want AI help.',
  pricing_note: 'Tasks, day planning, meals and workouts are free. Pro covers AI features only.',
  closing_title: 'Wake up knowing what tomorrow holds.',
  closing_desc: 'Build your first day tonight. Free, two minutes.',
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
