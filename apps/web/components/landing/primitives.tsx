'use client'

import { Fragment, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}

export function Reveal({ children, delay = 0, className, y = 16 }: RevealProps) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : delay }}
    >
      {children}
    </motion.div>
  )
}

const RISE_EASE = [0.16, 1, 0.3, 1] as const

interface WordsProps {
  text: string
  className?: string
  start?: number
  // true: görünür alana girince bir kez yükselir. false: yüklenince (hero).
  inView?: boolean
}

// Kelimeler maskenin altından tek tek yükselir; hero başlığı ve tüm bölüm başlıkları aynı imzayı taşır.
export function Words({ text, className = '', start = 0, inView = false }: WordsProps) {
  const trigger = inView
    ? { whileInView: 'show', viewport: { once: true, amount: 0.6 } }
    : { animate: 'show' }
  return (
    <motion.span className={`block ${className}`} initial="hidden" {...trigger}>
      {text.split(' ').map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: '105%' },
                show: { y: 0, transition: { delay: start + i * 0.07, duration: 0.7, ease: RISE_EASE } },
              }}
            >
              {word}
            </motion.span>
          </span>{' '}
        </Fragment>
      ))}
    </motion.span>
  )
}

interface SectionHeadingProps {
  eyebrow: string
  title: string
  desc?: string
  align?: 'left' | 'center'
}

// Üst satır "07:30 · Sabah planı" biçiminde; saat kısmı gün saatinin (DayClock) okuduğu işarettir.
export function SectionHeading({ eyebrow, title, desc, align = 'left' }: SectionHeadingProps) {
  const [time, label] = splitEyebrow(eyebrow)
  const center = align === 'center'
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
      <motion.p
        initial={{ opacity: 0, x: center ? 0 : -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.5 }}
        className={`mb-4 flex items-center gap-3 font-mono text-xs font-semibold tracking-widest ${center ? 'justify-center' : ''}`}
      >
        {time && (
          <span data-clock={time} data-clock-label={label} className="text-primary">
            {time}
          </span>
        )}
        {time && (
          <motion.span
            aria-hidden
            className="bg-border h-px w-8 origin-left"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6, ease: RISE_EASE }}
          />
        )}
        <span className="text-muted">{label}</span>
      </motion.p>
      <h2 className="text-primary text-3xl leading-tight font-bold tracking-tight text-balance md:text-5xl">
        <Words text={title} inView start={0.1} />
      </h2>
      {desc && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className="text-secondary mt-5 text-base leading-relaxed text-pretty md:text-lg"
        >
          {desc}
        </motion.p>
      )}
    </div>
  )
}

const TIME_RE = /^(\d{2}:\d{2})\s*·\s*(.+)$/

function splitEyebrow(eyebrow: string): [string | null, string] {
  const m = TIME_RE.exec(eyebrow)
  return m ? [m[1] ?? null, m[2] ?? eyebrow] : [null, eyebrow]
}

// logo-mark.svg ile aynı geometri (120 birimlik kare). Hero durağan modu ve kapanış bunu kullanır.
export const LOGO_PARTS = [
  { id: 'plan', y: 14.5, w: 33, h: 22, top: '#1BBEF4', bottom: '#159DCA' },
  { id: 'workout', y: 39.5, w: 33, h: 15, top: '#FD8B4B', bottom: '#DF6711' },
  { id: 'nutrition', y: 57.5, w: 33, h: 21, top: '#1CCF6D', bottom: '#15AB59' },
  { id: 'tasks', y: 81.5, w: 66, h: 19, top: '#9BA5FD', bottom: '#787EFC' },
] as const

export function LogoMark({ title, className }: { title: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={title} className={className}>
      <defs>
        {LOGO_PARTS.map((p) => (
          <linearGradient key={p.id} id={`logo-${p.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.top} />
            <stop offset="1" stopColor={p.bottom} />
          </linearGradient>
        ))}
      </defs>
      {LOGO_PARTS.map((p) => (
        <rect key={p.id} x="31" y={p.y} width={p.w} height={p.h} rx="5" fill={`url(#logo-${p.id})`} />
      ))}
    </svg>
  )
}
