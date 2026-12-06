'use client'

import { useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { getTranslations, type Language } from '@/lib/i18n'
import { Closing } from '@/components/landing/Closing'
import { formatTry, getLandingCopy, PRICE_TRY } from '@/components/landing/copy'
import { DayBuilder } from '@/components/landing/DayBuilder'
import { Hero } from '@/components/landing/Hero'
import { LandingNav } from '@/components/landing/LandingNav'
import { MobileShowcase } from '@/components/landing/MobileShowcase'
import { MuscleMapShowcase } from '@/components/landing/MuscleMapShowcase'
import { Faq, Pricing, type Plan } from '@/components/landing/PricingFaq'
import { buildLandingJsonLd } from '@/components/landing/structuredData'
import { WsjfPlayground } from '@/components/landing/WsjfPlayground'

const STORAGE_KEY = 'lifeos_lang'
// İki dil için bir kez üretilir; render başına JSON.stringify yok.
const LANDING_JSON_LD: Record<Language, string> = { tr: buildLandingJsonLd('tr'), en: buildLandingJsonLd('en') }
// Mercek kayma haritası (feImage): yatay ve dikey gradyan, ortası nötr gri.
const LENS_MAP =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>` +
      `<linearGradient id="x"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>` +
      `<linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient>` +
      `<radialGradient id="c"><stop offset=".62" stop-color="#808000"/><stop offset="1" stop-color="#808000" stop-opacity="0"/></radialGradient>` +
      `</defs><rect width="100" height="100" fill="url(#x)"/><rect width="100" height="100" fill="url(#y)" style="mix-blend-mode:screen"/>` +
      `<rect width="100" height="100" fill="url(#c)"/></svg>`,
  )

// Etkileşimli tanıtım sayfası. Sunucu tarafı (metadata, yapısal veri) app/page.tsx'te;
// burası dil seçimi ve animasyon yüzünden istemci bileşeni.
export function LandingPage() {
  // Varsayılan Türkçe: bu çeyrekte hedef pazar Türkiye ve gelen trafiğin
  // neredeyse tamamı TR. Kaydedilmiş tercih yoksa tarayıcı dili İngilizce
  // olanlar yine İngilizce görüyor.
  const [lang, setLangState] = useState<Language>('tr')
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null
    if (stored === 'tr' || stored === 'en') {
      setLangState(stored)
      return
    }
    if (!navigator.language.toLowerCase().startsWith('tr')) setLangState('en')
  }, [])

  // backdrop-filter içinde SVG filtresi sadece Chromium'da çalışıyor; diğerleri düz bulanık camda kalır.
  const [liquid, setLiquid] = useState(false)
  useEffect(() => {
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands
    setLiquid(Boolean(brands?.some((b) => b.brand === 'Chromium')))
  }, [])

  // Tek dinleyici: imlecin altındaki cam yüzey parıltıyı imlecin olduğu yere taşır.
  useEffect(() => {
    let lit: HTMLElement | null = null
    const onMove = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>('.landing-glass') : null
      if (lit && lit !== el) lit.style.removeProperty('--lit')
      lit = el
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
      el.style.setProperty('--lit', '1')
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  function toggleLang(l: Language) {
    setLangState(l)
    localStorage.setItem(STORAGE_KEY, l)
  }

  const t = getTranslations(lang)
  const copy = getLandingCopy(lang)

  const proFeatures = [
    t.pricing_current,
    t.feat_list_ai_nutrition,
    t.feat_list_ai_planning,
    t.feat_list_ai_wsjf,
    t.feat_list_ai_workout,
    t.feat_list_ai_parse,
    t.feat_list_support,
  ]
  const plans: Plan[] = [
    {
      name: t.pricing_free_name,
      price: '₺0',
      period: t.pricing_free_period,
      highlight: false,
      badge: null,
      features: [
        t.feat_list_tasks,
        t.feat_list_planning,
        t.feat_list_nutrition,
        t.feat_list_mobile,
        t.feat_list_reports,
      ],
      cta: t.pricing_free_cta,
      href: '/register',
    },
    {
      name: t.pricing_monthly_name,
      price: formatTry(PRICE_TRY.monthly),
      period: `/ ${t.pricing_monthly_period}`,
      highlight: false,
      badge: null,
      features: proFeatures,
      cta: t.pricing_monthly_cta,
      href: '/register?plan=pro_monthly',
    },
    {
      name: t.pricing_annual_name,
      price: formatTry(PRICE_TRY.annual),
      period: `/ ${t.pricing_annual_period}`,
      highlight: true,
      badge: t.pricing_annual_badge,
      features: proFeatures,
      cta: t.pricing_annual_cta,
      href: '/register?plan=pro_annual',
    },
  ]

  const faqs = [
    { q: t.faq_1_q, a: t.faq_1_a },
    { q: t.faq_2_q, a: t.faq_2_a },
    { q: t.faq_3_q, a: t.faq_3_a },
    { q: t.faq_4_q, a: t.faq_4_a },
    { q: t.faq_5_q, a: t.faq_5_a },
  ]

  return (
    // Hareket, işletim sisteminde "hareketi azalt" açık olan ziyaretçide kapanır.
    <MotionConfig reducedMotion="user">
      {/* Tek tema: koyu. Ziyaretçinin sistem teması sayfayı değiştirmez (DESIGN.md, Tanıtım sayfası). */}
      <div
        className="dark landing bg-background text-primary relative isolate min-h-screen overflow-x-clip font-sans"
        lang={lang}
        data-liquid={liquid || undefined}
      >
        <div aria-hidden className="landing-field">
          <i />
          <i />
          <i />
          <i />
        </div>
        {/* Sıvı cam kırılması: düşük frekanslı gürültü arkadaki görüntüyü kenarlarda büker. */}
        <svg aria-hidden className="absolute h-0 w-0">
          <filter id="landing-liquid" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed="11" result="noise" />
            <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
            <feDisplacementMap in="SourceGraphic" in2="soft" scale="48" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          {/* Mercek: kırmızı yatay, yeşil dikey kayma; merkez nötr (128), kenara doğru artar. */}
          <filter id="landing-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage href={LENS_MAP} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="38" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <div aria-hidden className="landing-grain pointer-events-none fixed inset-0 z-[60]" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: LANDING_JSON_LD[lang] }} />
        <LandingNav
          lang={lang}
          onLang={toggleLang}
          languageLabel={copy.language_label}
          labels={{
            features: t.nav_features,
            pricing: t.nav_pricing,
            mobile: t.nav_mobile,
            login: t.nav_login,
            signup: t.nav_signup,
          }}
        />

        <Hero cta={t.hero_cta_primary} note={t.hero_note} copy={copy} />

        <WsjfPlayground copy={copy} />
        <DayBuilder copy={copy} tr={lang === 'tr'} />
        <MuscleMapShowcase copy={copy} tr={lang === 'tr'} />
        <MobileShowcase t={t} copy={copy} />
        <Pricing
          eyebrow={copy.pricing_eyebrow}
          title={t.pricing_title}
          subtitle={t.pricing_subtitle}
          note={copy.pricing_note}
          plans={plans}
        />
        <Faq eyebrow={copy.faq_eyebrow} title={t.faq_title} items={faqs} />
        <Closing t={t} copy={copy} />
      </div>
    </MotionConfig>
  )
}
