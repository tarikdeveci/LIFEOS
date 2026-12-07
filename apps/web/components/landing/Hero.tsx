'use client'

import { useEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import type { Language } from '@/lib/i18n'
import { APP_STORE_URL, GOOGLE_PLAY_URL, type LandingCopy } from './copy'
import { getDemoDay } from './demo/dayDemo'
import { PlanView } from './demo/PlanView'
import { Screen, StatusBar } from './demo/ui'
import {
  AppIcon,
  CtaLink,
  EASE,
  Phone,
  StoreBadges,
  usePointerTilt,
  useScrollRise,
  useWide,
} from './primitives'

interface HeroProps {
  cta: string
  note: string
  copy: LandingCopy
  lang: Language
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, delay, ease: EASE },
})

// İlk ekranda ürün: uygulama simgesi, gerçek telefonda gerçek ekran, mağaza bağlantıları.
export function Hero({ cta, note, copy, lang }: HeroProps) {
  const reduce = useReducedMotion()
  // Canlı katman yalnız istemcide: sunucu ve JS'siz ziyaretçi ekran görüntüsünü görür (LCP, SEO).
  const { mounted, wide } = useWide()

  // "Şu an" kartı telefon yerine oturduktan sonra bir kez kalkar, telefon hafifçe döner.
  // Kaydırmaya bağlı değil: ziyaretçi hero'dayken görür. Dar ekranda kapsayıcı maske ve kırpma
  // 3B'yi düzleştirir; orada ve hareketi azalt açıkken durağan.
  const rotateY = useMotionValue(-10)
  const rotateX = useMotionValue(4)
  const z = useMotionValue(6)
  const shadow = useTransform(
    z,
    (v) =>
      `0 ${Math.round(v * 0.45)}px ${Math.round(v * 0.9 + 12)}px -${Math.round(v * 0.15)}px rgb(0 0 0 / ${(0.12 + v / 300).toFixed(2)})`,
  )
  const deep = mounted && wide && !reduce
  useEffect(() => {
    if (!deep) return
    const opts = { duration: 1.6, delay: 1.7, ease: EASE }
    const runs = [animate(rotateY, -20, opts), animate(rotateX, 10, opts), animate(z, 84, opts)]
    return () => runs.forEach((r) => r.stop())
  }, [deep, rotateX, rotateY, z])
  const day = getDemoDay(lang)
  // Hero'dan çıkarken derinlik: öndeki telefon arkadakinden hızlı yükselir. İlk yüklemede
  // ilerleme 0, yani etkisiz; yalnız geniş ekranda (dar ekranda maske telefonun üstünü keser).
  const section = useRef<HTMLElement>(null)
  const near = useScrollRise(section, { y: [0, -110] }, ['start start', 'end start'])
  const far = useScrollRise(section, { y: [0, -35], rotate: [0, 3] }, ['start start', 'end start'])
  // İmleç telefonları birkaç derece çevirir; arkadaki ters yöne kayar, derinlik hissi.
  const tilt = usePointerTilt(section, 6)
  const backX = useTransform(tilt.x, [-0.5, 0.5], [16, -16])
  const backY = useTransform(tilt.y, [-0.5, 0.5], [10, -10])

  return (
    <section
      ref={section}
      className="relative overflow-hidden px-6 pt-20 md:pt-28 lg:flex lg:min-h-[100svh] lg:items-center lg:pb-10"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 md:gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
        <div>
          <motion.div className="flex items-center gap-4" {...rise(0)}>
            <AppIcon className="h-12 w-12 md:h-16 md:w-16" />
            <div>
              <p className="text-primary text-xl font-semibold tracking-tight">LifeOS</p>
              <p className="text-muted mt-0.5 text-sm">{copy.hero_platforms}</p>
            </div>
          </motion.div>

          <motion.h1
            className="font-display text-primary mt-7 max-w-xl text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.04] font-semibold tracking-[-0.025em] text-balance md:mt-12"
            {...rise(0.12)}
          >
            {copy.hero_title}
          </motion.h1>

          <motion.p
            className="text-secondary mt-5 max-w-md text-base leading-relaxed text-pretty md:mt-8 md:text-lg"
            {...rise(0.24)}
          >
            {copy.hero_desc}
          </motion.p>

          <motion.div className="mt-7 flex flex-col gap-4 md:mt-10" {...rise(0.36)}>
            <div className="flex flex-wrap items-center gap-3">
              <CtaLink label={cta} />
              <StoreBadges
                appStore={{ top: copy.badge_appstore_top, name: 'App Store', href: APP_STORE_URL }}
                googlePlay={{
                  top: copy.badge_play_top,
                  name: 'Google Play',
                  href: GOOGLE_PLAY_URL,
                }}
              />
            </div>
            <p className="text-muted text-sm">{note}</p>
          </motion.div>
        </div>

        {/* Dar ekranda telefonun üst kısmı görünür, alt kenar sayfaya karışır. */}
        <div className="relative mx-auto h-[460px] w-full max-w-[420px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)] lg:h-[720px] lg:max-w-none lg:overflow-visible lg:[mask-image:none]">
          <motion.div
            className="absolute top-[6%] left-[54%] w-[210px] lg:top-[4%] lg:left-[52%] lg:w-[262px]"
            style={deep ? far : undefined}
          >
            <motion.div style={deep ? { x: backX, y: backY } : undefined}>
              <motion.div
                initial={{ opacity: 0, x: 40, rotate: 0 }}
                animate={{ opacity: 1, x: 0, rotate: 7 }}
                transition={{ duration: 1.4, delay: 0.5, ease: EASE }}
              >
                <Phone
                  src={copy.screens.home}
                  alt={copy.hero_alt}
                  priority
                  sizes="(min-width: 1024px) 262px, 210px"
                  className="brightness-[0.82]"
                />
              </motion.div>
            </motion.div>
          </motion.div>
          {/* Öndeki telefon: Planlama ekranı. Görüntü altta kalır, canlı katman hidrasyondan sonra üstüne biner. */}
          <motion.div
            className="absolute top-[2%] left-[8%] w-[230px] [perspective:1400px] lg:top-0 lg:left-[8%] lg:w-[300px]"
            style={deep ? near : undefined}
          >
            <motion.div
              className="[transform-style:preserve-3d]"
              style={deep ? { rotateX: tilt.rotateX, rotateY: tilt.rotateY } : undefined}
            >
              <motion.div
                className="[transform-style:preserve-3d]"
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.3, delay: 0.25, ease: EASE }}
              >
                <motion.div
                  className="[transform-style:preserve-3d]"
                  style={deep ? { rotateX, rotateY } : undefined}
                >
                  <Phone
                    src={copy.screens.plan}
                    alt={copy.chapters[1]?.alt ?? ''}
                    priority
                    open={mounted}
                    sizes="(min-width: 1024px) 300px, 230px"
                  >
                    {mounted && (
                      <div aria-hidden className="absolute inset-0 [transform-style:preserve-3d]">
                        <Screen>
                          <StatusBar />
                          <PlanView
                            strings={day.strings}
                            lang={lang}
                            blocks={day.blocks}
                            nextTask={day.nextTask}
                            lift={deep ? { z, shadow } : undefined}
                          />
                        </Screen>
                      </div>
                    )}
                  </Phone>
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
