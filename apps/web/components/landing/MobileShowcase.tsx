'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { APP_STORE_URL, GOOGLE_PLAY_URL, type LandingCopy } from './copy'
import { Eyebrow, MaskLine, Phone, Reveal, StoreBadges } from './primitives'

interface MobileShowcaseProps {
  copy: LandingCopy
}

// Üç gerçek ekran yelpaze gibi açılır; ortadaki önde. Kaydırma yelpazeyi açar.
export function MobileShowcase({ copy }: MobileShowcaseProps) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const spread = useTransform(scrollYProgress, [0, 1], [0, 1])
  const leftX = useTransform(spread, [0, 1], ['18%', '0%'])
  const rightX = useTransform(spread, [0, 1], ['-18%', '0%'])
  const sideRotL = useTransform(spread, [0, 1], [0, -6])
  const sideRotR = useTransform(spread, [0, 1], [0, 6])

  return (
    <section ref={ref} id="mobile" className="scroll-mt-20 px-6 py-32 md:py-44">
      <div className="mx-auto max-w-6xl text-center">
        <Reveal className="flex justify-center">
          <Eyebrow>{copy.mobile_eyebrow}</Eyebrow>
        </Reveal>
        <h2 className="font-display text-primary mx-auto mt-8 max-w-4xl text-[clamp(2.4rem,5vw,4.5rem)] font-normal leading-[1.04] tracking-[-0.015em]">
          <MaskLine text={copy.mobile_title} />
        </h2>
        <Reveal delay={0.15}>
          <p className="text-secondary mx-auto mt-8 max-w-xl text-pretty text-lg leading-relaxed">{copy.mobile_desc}</p>
        </Reveal>

        <div className="relative mx-auto mt-20 grid max-w-3xl grid-cols-3 items-end gap-3 md:gap-10">
          <motion.div style={{ x: leftX, rotate: sideRotL }} className="origin-bottom-right translate-y-8 opacity-90">
            <Phone src="/landing/phone-nutrition.webp" alt="" sizes="(min-width: 768px) 240px, 30vw" />
          </motion.div>
          <div className="relative z-10">
            <Phone src="/landing/phone-plan.webp" alt="" sizes="(min-width: 768px) 240px, 30vw" />
          </div>
          <motion.div style={{ x: rightX, rotate: sideRotR }} className="origin-bottom-left translate-y-8 opacity-90">
            <Phone src="/landing/phone-tasks.webp" alt="" sizes="(min-width: 768px) 240px, 30vw" />
          </motion.div>
        </div>

        <Reveal className="mt-20">
          <StoreBadges
            className="justify-center"
            appStore={{ top: copy.badge_appstore_top, name: 'App Store', href: APP_STORE_URL }}
            googlePlay={{ top: copy.badge_play_top, name: 'Google Play', href: GOOGLE_PLAY_URL }}
          />
        </Reveal>
        <p className="text-muted mt-6 text-sm">{copy.mobile_sync}</p>
      </div>
    </section>
  )
}
