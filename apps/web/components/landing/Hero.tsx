'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { APP_STORE_URL, GOOGLE_PLAY_URL, type LandingCopy } from './copy'
import { AppIcon, CtaLink, EASE, Phone, StoreBadges } from './primitives'

interface HeroProps {
  cta: string
  note: string
  copy: LandingCopy
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, delay, ease: EASE },
})

// İlk ekranda ürün: uygulama simgesi, gerçek telefonda gerçek ekran, mağaza bağlantıları.
export function Hero({ cta, note, copy }: HeroProps) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const frontY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const backY = useTransform(scrollYProgress, [0, 1], [0, -140])

  return (
    <section ref={ref} className="relative overflow-hidden px-6 pt-24 md:pt-28 lg:flex lg:min-h-[100svh] lg:items-center lg:pb-10">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
        <div>
          <motion.div className="flex items-center gap-4" {...rise(0)}>
            <AppIcon className="h-14 w-14 md:h-16 md:w-16" />
            <div>
              <p className="text-primary text-xl font-semibold tracking-tight">LifeOS</p>
              <p className="text-muted mt-0.5 text-sm">{copy.hero_platforms}</p>
            </div>
          </motion.div>

          <motion.h1
            className="font-display text-primary mt-9 text-[clamp(2.6rem,5.4vw,5.1rem)] font-normal leading-[1.02] tracking-[-0.02em] md:mt-12"
            {...rise(0.12)}
          >
            {copy.hero_title}
            <span className="text-secondary block italic">{copy.hero_title_soft}</span>
          </motion.h1>

          <motion.p className="text-secondary mt-6 max-w-md text-pretty text-lg leading-relaxed md:mt-8" {...rise(0.24)}>
            {copy.hero_desc}
          </motion.p>

          <motion.div className="mt-8 flex flex-col gap-4 md:mt-10" {...rise(0.36)}>
            <div className="flex flex-wrap items-center gap-3">
              <CtaLink label={cta} />
              <StoreBadges
                appStore={{ top: copy.badge_appstore_top, name: 'App Store', href: APP_STORE_URL }}
                googlePlay={{ top: copy.badge_play_top, name: 'Google Play', href: GOOGLE_PLAY_URL }}
              />
            </div>
            <p className="text-muted text-sm">{note}</p>
          </motion.div>
        </div>

        {/* Dar ekranda telefonun üst kısmı görünür, alt kenar sayfaya karışır. */}
        <div className="relative mx-auto h-[460px] w-full max-w-[420px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)] lg:h-[720px] lg:max-w-none lg:overflow-visible lg:[mask-image:none]">
          <div
            aria-hidden
            className="landing-glow pointer-events-none absolute left-1/2 top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2"
          />
          <motion.div style={{ y: backY }} className="absolute left-[54%] top-[6%] w-[210px] lg:left-[52%] lg:top-[4%] lg:w-[262px]">
            <motion.div
              initial={{ opacity: 0, x: 40, rotate: 0 }}
              animate={{ opacity: 1, x: 0, rotate: 7 }}
              transition={{ duration: 1.4, delay: 0.5, ease: EASE }}
            >
              <Phone src="/landing/phone-plan.webp" alt="" sizes="(min-width: 1024px) 262px, 210px" className="brightness-[0.82]" />
            </motion.div>
          </motion.div>
          <motion.div style={{ y: frontY }} className="absolute left-[8%] top-[2%] w-[230px] lg:left-[8%] lg:top-0 lg:w-[300px]">
            <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, delay: 0.25, ease: EASE }}>
              <Phone src="/landing/phone-home.webp" alt={copy.hero_alt} priority sizes="(min-width: 1024px) 300px, 230px" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
