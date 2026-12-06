import type { ReactNode } from 'react'

interface FigureProps {
  label: string
  caption: string
  children: ReactNode
}

// Kutu yok: içerik sahnede durur, altında müze etiketi gibi tek satır açıklama.
export function Figure({ label, caption, children }: FigureProps) {
  return (
    <figure className="min-w-0">
      {children}
      <figcaption className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-white/[0.06] pt-4">
        <span className="text-subtle shrink-0 font-mono text-xs">{label}</span>
        <span className="text-muted text-sm">{caption}</span>
      </figcaption>
    </figure>
  )
}
