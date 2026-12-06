import type { ReactNode } from 'react'

interface FigureProps {
  label: string
  caption: string
  children: ReactNode
}

export function Figure({ label, caption, children }: FigureProps) {
  return (
    <figure className="border-border bg-surface min-w-0 overflow-hidden rounded-2xl border">
      <figcaption className="border-border flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b px-5 py-4">
        <span className="text-muted shrink-0 font-mono text-xs">{label}</span>
        <span className="text-secondary text-sm">{caption}</span>
      </figcaption>
      <div className="p-5 md:p-6">{children}</div>
    </figure>
  )
}
