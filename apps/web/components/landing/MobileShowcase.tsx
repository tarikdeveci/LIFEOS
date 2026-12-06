'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { APP_STORE_URL, GOOGLE_PLAY_URL, type LandingCopy } from './copy'
import { Figure } from './Figure'
import { SectionHeading } from './primitives'

interface MobileShowcaseProps {
  copy: LandingCopy
  t: { mobile_appstore: string; mobile_googleplay: string }
}

export function MobileShowcase({ copy, t }: MobileShowcaseProps) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  // Üç ekran ortada üst üste başlar, bölüm ekranın ortasına gelirken yelpaze gibi açılır.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  return (
    <section ref={ref} id="mobile" className="mx-auto grid max-w-7xl scroll-mt-24 items-center gap-14 px-6 py-24 lg:grid-cols-2">
      <div>
        <SectionHeading eyebrow={copy.mobile_eyebrow} title={copy.mobile_title} desc={copy.mobile_desc} />
        <p className="text-secondary mt-6 text-sm leading-relaxed">{copy.mobile_sync}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={APP_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary inline-flex min-h-11 items-center rounded-full px-5 py-3 text-sm font-semibold ring-1 ring-white/15 transition-colors hover:bg-white/5"
          >
            {t.mobile_appstore}
          </a>
          <a
            href={GOOGLE_PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary inline-flex min-h-11 items-center rounded-full px-5 py-3 text-sm font-semibold ring-1 ring-white/15 transition-colors hover:bg-white/5"
          >
            {t.mobile_googleplay}
          </a>
        </div>
      </div>
      <Figure label="Fig. 5" caption={copy.mobile_caption}>
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {copy.mobile_shots.map((shot, i) => (
            <Phone key={shot.key} index={i} progress={scrollYProgress} still={Boolean(reduce)}>
              <Image
                src={`/landing/screen-${shot.key}.webp`}
                alt={shot.alt}
                width={540}
                height={805}
                sizes="(min-width: 1024px) 180px, 30vw"
                className="h-auto w-full"
              />
            </Phone>
          ))}
        </div>
      </Figure>
    </section>
  )
}

// Kenar ekranlar ortadakinin arkasından kayarak çıkar ve hafifçe dışa yatar.
const FAN = [
  { x: ['105%', '0%'], rotate: [0, -5], y: [0, 6] },
  { x: ['0%', '0%'], rotate: [0, 0], y: [24, -16] },
  { x: ['-105%', '0%'], rotate: [0, 5], y: [0, 6] },
] as const

interface PhoneProps {
  index: number
  progress: MotionValue<number>
  still: boolean
  children: React.ReactNode
}

function Phone({ index, progress, still, children }: PhoneProps) {
  const f = FAN[index] ?? FAN[1]
  const x = useTransform(progress, [0.15, 1], [...f.x])
  const rotate = useTransform(progress, [0.15, 1], [...f.rotate])
  const y = useTransform(progress, [0.15, 1], [...f.y])
  return (
    <motion.div
      style={still ? undefined : { x, rotate, y, zIndex: index === 1 ? 2 : 1 }}
      className="relative overflow-hidden rounded-2xl bg-[rgb(6_9_20)] ring-1 ring-white/10"
    >
      {children}
    </motion.div>
  )
}
