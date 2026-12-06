'use client'

import Image from 'next/image'
import { APP_STORE_URL, GOOGLE_PLAY_URL, type LandingCopy } from './copy'
import { Figure } from './Figure'
import { Reveal, SectionHeading } from './primitives'

interface MobileShowcaseProps {
  copy: LandingCopy
  t: { mobile_appstore: string; mobile_googleplay: string }
}

export function MobileShowcase({ copy, t }: MobileShowcaseProps) {
  return (
    <section id="mobile" className="mx-auto grid max-w-6xl scroll-mt-24 items-center gap-12 px-6 py-20 lg:grid-cols-2">
      <div>
        <SectionHeading eyebrow={copy.mobile_eyebrow} title={copy.mobile_title} desc={copy.mobile_desc} />
        <p className="text-secondary mt-6 text-sm leading-relaxed">{copy.mobile_sync}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={APP_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="border-border bg-tint-neutral text-primary inline-flex min-h-11 items-center rounded-xl border px-4 py-3 text-sm font-semibold"
          >
            {t.mobile_appstore}
          </a>
          <a
            href={GOOGLE_PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="border-border bg-tint-neutral text-primary inline-flex min-h-11 items-center rounded-xl border px-4 py-3 text-sm font-semibold"
          >
            {t.mobile_googleplay}
          </a>
        </div>
      </div>
      <Reveal>
        <Figure label="Fig. 5" caption={copy.mobile_caption}>
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            {copy.mobile_shots.map((shot, i) => (
              <div
                key={shot.key}
                className={`border-border bg-background overflow-hidden rounded-2xl border shadow-card ${
                  i === 1 ? 'md:-translate-y-4' : ''
                }`}
              >
                <Image
                  src={`/landing/screen-${shot.key}.webp`}
                  alt={shot.alt}
                  width={540}
                  height={805}
                  sizes="(min-width: 1024px) 180px, 30vw"
                  className="h-auto w-full"
                />
              </div>
            ))}
          </div>
        </Figure>
      </Reveal>
    </section>
  )
}
