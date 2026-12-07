import type { Language } from '@/lib/i18n'

export type ChapterKey = 'mind' | 'day' | 'body'

export interface Chapter {
  key: ChapterKey
  numeral: string
  title: string
  desc: string
  detail: string
  alt: string
}

export interface LandingCopy {
  hero_title: string
  hero_title_soft: string
  hero_desc: string
  hero_platforms: string
  hero_alt: string
  badge_appstore_top: string
  badge_play_top: string
  chapters_label: string
  chapters: readonly Chapter[]
  manifesto: string
  mobile_eyebrow: string
  mobile_title: string
  mobile_desc: string
  mobile_sync: string
  pricing_eyebrow: string
  pricing_note: string
  faq_eyebrow: string
  closing_title: string
  closing_title_soft: string
  closing_desc: string
  legal_links: readonly string[]
  language_label: string
}

const tr: LandingCopy = {
  hero_title: 'Olmak istediğin kişi,',
  hero_title_soft: 'her gün biraz daha.',
  hero_desc: 'Görevlerin, gün planın, öğünlerin ve antrenmanın tek uygulamada. Telefonunda ve bilgisayarında aynı gün.',
  hero_platforms: 'iPhone · Android · Web',
  hero_alt: 'LifeOS ana ekranı: bugünün görevleri, takvim ve beslenme',
  badge_appstore_top: 'İndir',
  badge_play_top: 'İndir',
  chapters_label: 'Üç his',
  chapters: [
    {
      key: 'mind',
      numeral: 'I',
      title: 'Berrak bir zihin.',
      desc: 'Sabah neye başlayacağını düşünmezsin. Her görev değerine, aciliyetine ve emeğine göre tartılır; en önemlisi en üstte seni bekler.',
      detail: 'Öncelik puanı · WSJF',
      alt: 'LifeOS görev listesi, öncelik sırasıyla',
    },
    {
      key: 'day',
      numeral: 'II',
      title: 'Yerli yerinde bir gün.',
      desc: 'Her işin bir saati var. Görev, öğün ve antrenman aynı takvimde durur. Gün kayarsa kalan blokları tek dokunuşla kaydırırsın.',
      detail: 'Zaman blokları · Odak modu',
      alt: 'LifeOS günlük plan ekranı, şu anki blok ve sıradaki işler',
    },
    {
      key: 'body',
      numeral: 'III',
      title: 'Güçlü bir beden.',
      desc: 'Antrenmanını kaydedersin, kas haritası yükün nereye gittiğini gösterir. Öğününü kendi cümlenle yazarsın, makroların hesaplanır.',
      detail: 'Kas haritası · Beslenme',
      alt: 'LifeOS kas haritası, son 30 günün yük dağılımı',
    },
  ],
  manifesto: 'Disiplin bir his değil. İyi kurulmuş bir günün sonucu.',
  mobile_eyebrow: 'Her yerde',
  mobile_title: 'Telefonda ve masanda, aynı gün.',
  mobile_desc: 'Ana ekran ve kilit ekranı widget’larıyla planın hep bir bakış uzağında. Webde yaptığın değişiklik telefonunda anında görünür.',
  mobile_sync: 'Mobil uygulama ücretsiz. Pro, yalnız AI yardımı istediğinde.',
  pricing_eyebrow: 'Üyelik',
  pricing_note: 'Görevler, gün planı, beslenme ve antrenman ücretsiz. Pro yalnız AI özellikleri içindir.',
  faq_eyebrow: 'Sorular',
  closing_title: 'Yarın sabah,',
  closing_title_soft: 'en iyi halinle uyan.',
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
  hero_title: 'The person you want to be,',
  hero_title_soft: 'a little more every day.',
  hero_desc: 'Your tasks, day plan, meals and workouts in one app. On your phone and your computer, the same day.',
  hero_platforms: 'iPhone · Android · Web',
  hero_alt: 'LifeOS home screen: today’s tasks, calendar and nutrition',
  badge_appstore_top: 'Download on the',
  badge_play_top: 'Get it on',
  chapters_label: 'Three feelings',
  chapters: [
    {
      key: 'mind',
      numeral: 'I',
      title: 'A clear mind.',
      desc: 'You never wonder where to start. Every task is weighed by value, urgency and effort, and the one that matters most waits at the top.',
      detail: 'Priority score · WSJF',
      alt: 'LifeOS task list in priority order',
    },
    {
      key: 'day',
      numeral: 'II',
      title: 'A day in order.',
      desc: 'Everything has its hour. Tasks, meals and workouts share one calendar. When the day slips, shift what is left with a single tap.',
      detail: 'Time blocks · Focus mode',
      alt: 'LifeOS day plan with the current block and what comes next',
    },
    {
      key: 'body',
      numeral: 'III',
      title: 'A strong body.',
      desc: 'Log your workout and the muscle map shows where the load went. Describe a meal in your own words and the macros are counted for you.',
      detail: 'Muscle map · Nutrition',
      alt: 'LifeOS muscle map showing the last 30 days of load',
    },
  ],
  manifesto: 'Discipline is not a feeling. It is what a well built day leaves behind.',
  mobile_eyebrow: 'Everywhere',
  mobile_title: 'On your phone and your desk, the same day.',
  mobile_desc: 'Home and lock screen widgets keep your plan one glance away. Change it on the web and your phone shows it instantly.',
  mobile_sync: 'The mobile app is free. Pro is for when you want AI help.',
  pricing_eyebrow: 'Membership',
  pricing_note: 'Tasks, day planning, meals and workouts are free. Pro covers AI features only.',
  faq_eyebrow: 'Questions',
  closing_title: 'Tomorrow morning,',
  closing_title_soft: 'wake up as your best self.',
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
