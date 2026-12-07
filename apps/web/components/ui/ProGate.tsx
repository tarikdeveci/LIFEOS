'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { track } from '@lifeos/shared/supabase'
import { supabase } from '@/lib/supabase/client'
import { useSubscription } from '@/lib/hooks/useSubscription'

interface ProGateProps {
  children: React.ReactNode
  featureName?: string
}

export function ProGate({ children, featureName = 'Bu özellik' }: ProGateProps) {
  const { isPro, loading } = useSubscription()
  const locked = !loading && !isPro

  // Paywall gerçekten gösterildi — dönüşüm oranının paydası bu. Hook koşulsuz
  // çağrılır (React kuralı), yazma yalnızca kilitli durumda yapılır.
  useEffect(() => {
    if (!locked) return
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void track(supabase, data.user.id, 'paywall_view', { feature: featureName })
    })
  }, [locked, featureName])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    )
  }

  if (locked) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <div className="mb-3 text-3xl">✨</div>
        <h3 className="mb-1 text-sm font-semibold text-primary">Pro Özellik</h3>
        <p className="mb-4 text-sm text-muted">
          {featureName} Pro abonelik gerektirir.
        </p>
        <Link
          href="/billing"
          className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-sm font-semibold text-on-ink hover:bg-ink/90"
        >
          Pro&apos;ya Geç →
        </Link>
      </div>
    )
  }

  return <>{children}</>
}
