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
import { Reveal } from '@/components/landing/primitives'
import { buildLandingJsonLd } from '@/components/landing/structuredData'
import { WsjfPlayground } from '@/components/landing/WsjfPlayground'

const STORAGE_KEY = 'lifeos_lang'
// İki dil için bir kez üretilir; render başına JSON.stringify yok.
const LANDING_JSON_LD: Record<Language, string> = { tr: buildLandingJsonLd('tr'), en: buildLandingJsonLd('en') }

// Etkileşimli tanıtım sayfası. Sunucu tarafı (metadata, yapısal veri) app/page.tsx'te;
// burası dil seçimi ve animasyon yüzünden istemci bileşeni.
export function LandingPage() {
  // Varsayılan Türkçe: bu çeyrekte hedef pazar Türkiye ve gelen trafiğin
  // neredeyse tamamı TR. Kaydedilmiş tercih yoksa tarayıcı dili İngilizce
  // olanlar yine İngilizce görüyor.
  const [lang, setLangState] = useState<Language>('tr')
  const [systemDark, setSystemDark] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null
    if (stored === 'tr' || stored === 'en') {
      setLangState(stored)
      return
    }
    if (!navigator.language.toLowerCase().startsWith('tr')) setLangState('en')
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
      <div
        className={`${systemDark ? 'dark' : ''} bg-background text-primary isolate min-h-screen overflow-x-clip font-sans`}
        lang={lang}
      >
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

        <section className="border-border bg-surface border-y py-12">
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 px-6 text-center sm:grid-cols-3">
            {[
              { value: '₺0', label: t.stat_tasks },
              { value: 'AI', label: t.stat_ai },
              { value: 'iOS + Android', label: t.stat_platforms },
            ].map(({ value, label }, i) => (
              <Reveal key={value} delay={i * 0.1} y={16}>
                <p className="text-primary text-xl font-bold md:text-4xl">{value}</p>
                <p className="text-secondary mt-1.5 text-sm">{label}</p>
              </Reveal>
            ))}
          </div>
        </section>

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
