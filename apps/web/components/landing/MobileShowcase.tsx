'use client'

import { APP_STORE_URL, GOOGLE_PLAY_URL, type LandingCopy } from './copy'
import { BrowserFrame, Phone, Reveal, StoreBadges } from './primitives'

interface MobileShowcaseProps {
  copy: LandingCopy
}

// Üç gerçek ekran yan yana; ortadaki önde. Sayfanın kaydırma hareketi yalnız yapışkan telefonda.
export function MobileShowcase({ copy }: MobileShowcaseProps) {
  return (
    <section id="mobile" className="scroll-mt-20 px-6 py-32 md:py-44">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="font-display text-primary mx-auto max-w-3xl text-balance text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.025em]">
          {copy.mobile_title}
        </h2>
        <p className="text-secondary mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed">{copy.mobile_desc}</p>

        <Reveal className="relative mx-auto mt-20 grid max-w-3xl grid-cols-3 items-end gap-3 md:gap-10">
          <div className="origin-bottom-right translate-y-8 -rotate-6 opacity-90">
            <Phone src={copy.screens.nutrition} alt="" sizes="(min-width: 768px) 240px, 30vw" />
          </div>
          <div className="relative z-10">
            <Phone src={copy.screens.plan} alt="" sizes="(min-width: 768px) 240px, 30vw" />
          </div>
          <div className="origin-bottom-left translate-y-8 rotate-6 opacity-90">
            <Phone src={copy.screens.tasks} alt="" sizes="(min-width: 768px) 240px, 30vw" />
          </div>
        </Reveal>

        {copy.web_screen && (
          <Reveal className="mx-auto mt-24 max-w-5xl">
            <BrowserFrame src={copy.web_screen} alt="" address="lifeos.tr/dashboard" />
          </Reveal>
        )}

        <StoreBadges
          className="mt-20 justify-center"
          appStore={{ top: copy.badge_appstore_top, name: 'App Store', href: APP_STORE_URL }}
          googlePlay={{ top: copy.badge_play_top, name: 'Google Play', href: GOOGLE_PLAY_URL }}
        />
        <p className="text-muted mt-6 text-sm">{copy.mobile_sync}</p>
      </div>
    </section>
  )
}
