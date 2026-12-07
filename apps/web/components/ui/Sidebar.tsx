'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Salad,
  Dumbbell,
  Settings,
  CreditCard,
  ChartLine,
  Search,
  type LucideIcon,
} from 'lucide-react'
import { useSubscription } from '@/lib/hooks/useSubscription'
import { useLang } from '@/lib/contexts/LangContext'
import { OPEN_COMMAND_PALETTE } from '@/components/command/CommandPalette'

export default function Sidebar() {
  const pathname = usePathname()
  const { isPro, loading: subLoading } = useSubscription()
  const { t } = useLang()

  // Cerceve notr, alan rengi yalniz etkin sekmenin noktasinda (DESIGN 1).
  const NAV_ITEMS: { href: string; label: string; Icon: LucideIcon; dot: string }[] = [
    { href: '/dashboard',  label: t.dash_today,     Icon: LayoutDashboard, dot: 'bg-ink' },
    { href: '/tasks',      label: t.dash_tasks,     Icon: CheckSquare,     dot: 'bg-accent' },
    { href: '/planning',   label: t.dash_planning,  Icon: CalendarDays,    dot: 'bg-plan' },
    { href: '/review',     label: t.nav_review,     Icon: ChartLine,       dot: 'bg-accent' },
    { href: '/nutrition',  label: t.dash_nutrition, Icon: Salad,           dot: 'bg-success' },
    { href: '/workout',    label: t.dash_workout,   Icon: Dumbbell,        dot: 'bg-workout' },
    { href: '/settings',   label: t.dash_settings,  Icon: Settings,        dot: 'bg-muted' },
  ]
  const itemBase = 'group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150'
  const itemActive = 'bg-tint-neutral font-semibold text-primary'
  const itemIdle = 'text-secondary hover:bg-tint-neutral hover:text-primary'

  return (
    <aside className="glass-sidebar flex w-56 flex-col">
      {/* Logo */}
      <div className="px-5 pb-4 pt-6">
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="LifeOS" className="h-8 w-8 rounded-xl object-contain" />
          <span className="text-lg font-extrabold tracking-tight text-primary">
            LifeOS
          </span>
        </div>
        <div className="mt-4 h-px bg-border" />
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE))}
          className="mt-4 flex min-h-11 w-full items-center gap-2 rounded-xl border border-border px-3 text-sm text-muted transition-colors hover:bg-tint-neutral hover:text-primary"
        >
          <Search size={14} className="shrink-0" />
          <span className="flex-1 text-left">{t.cmd_open}</span>
          <kbd className="rounded border border-border px-1 text-xs">Ctrl K</kbd>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 px-3">
        {NAV_ITEMS.map(({ href, label, Icon, dot }) => {
          const isActive =
            href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href)

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={`${itemBase} ${isActive ? itemActive : itemIdle}`}
            >
              <Icon size={16} className="shrink-0" />
              <span className="flex-1">{label}</span>
              {isActive && (
                <div className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3">
        <div className="mb-3 h-px bg-border" />
        {!subLoading && !isPro && (
          <Link
            href="/billing"
            className={`${itemBase} ${pathname.startsWith('/billing') ? itemActive : itemIdle}`}
          >
            <CreditCard size={16} className="shrink-0" />
            <span className="flex-1">{t.dash_upgrade}</span>
          </Link>
        )}
        {isPro && pathname.startsWith('/billing') && (
          <Link
            href="/billing"
            className={`${itemBase} ${itemActive}`}
          >
            <CreditCard size={16} className="shrink-0" />
            <span>{t.dash_billing}</span>
          </Link>
        )}
      </div>
    </aside>
  )
}
