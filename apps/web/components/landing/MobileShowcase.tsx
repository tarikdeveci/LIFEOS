'use client'

import { useRef } from 'react'
import { motion } from 'motion/react'
import { APP_STORE_URL, GOOGLE_PLAY_URL, type LandingCopy } from './copy'
import { BrowserFrame, Phone, StoreBadges, useScrollRise } from './primitives'

interface MobileShowcaseProps {
  copy: LandingCopy
}

// Aynı gün iki cihazda: web paneli ve önünde telefon. Sayfadaki tek ikili cihaz sahnesi;
// telefondaki ekran sayfanın başka yerinde yok.
export function MobileShowcase({ copy }: MobileShowcaseProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Panel masaya yatık bir ekran gibi doğrulur; telefon biraz geriden gelip önüne oturur.
  const screen = useScrollRise(ref, { y: [80, 0], rotateX: [32, 0], scale: [0.86, 1] })
  const phone = useScrollRise(ref, { y: [220, 0], rotate: [10, 0] }, ['start end', 'start 0.25'])
  return (
    <section id="mobile" className="scroll-mt-20 px-6 py-32 md:py-44">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="font-display text-primary mx-auto max-w-3xl text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.025em] text-balance">
          {copy.mobile_title}
        </h2>
        <p className="text-secondary mx-auto mt-6 max-w-xl text-lg leading-relaxed text-pretty">
          {copy.mobile_desc}
        </p>

        <div ref={ref} className="relative mx-auto mt-20 max-w-5xl pb-[12%] md:pr-[10%]">
          {copy.web_screen ? (
            <motion.div className="origin-bottom" style={screen}>
              <BrowserFrame src={copy.web_screen} alt="" address="lifeos.tr/dashboard" />
            </motion.div>
          ) : null}
          <motion.div
            className="absolute right-0 bottom-0 w-[30%] max-w-[260px] md:w-[24%]"
            style={phone}
          >
            <Phone src={copy.screens.nutrition} alt="" sizes="(min-width: 768px) 260px, 30vw" />
          </motion.div>
        </div>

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
