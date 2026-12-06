'use client'

import type { ReactNode } from 'react'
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

interface SectionHeadingProps {
  eyebrow: string
  title: string
  desc?: string
  align?: 'left' | 'center'
}

export function SectionHeading({ eyebrow, title, desc, align = 'left' }: SectionHeadingProps) {
  return (
    <Reveal className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
      <p className="text-muted mb-4 font-mono text-xs font-semibold tracking-widest">{eyebrow}</p>
      <h2 className="text-primary text-3xl leading-tight font-bold tracking-tight text-balance md:text-5xl">{title}</h2>
      {desc && <p className="text-secondary mt-5 text-base leading-relaxed text-pretty md:text-lg">{desc}</p>}
    </Reveal>
  )
}
