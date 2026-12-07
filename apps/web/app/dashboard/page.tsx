import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getDisplayName, metadataDisplayName } from '@lifeos/shared/supabase'
import { createServerClient } from '@/lib/supabase/server'
import DashboardClient from '@/components/tasks/DashboardClient'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Ad tek kaynaktan (user_profiles) okunur; metadata yalnız eski hesaplarda yedek.
  const displayName = await getDisplayName(supabase, user.id, user.user_metadata)
    .catch(() => metadataDisplayName(user.user_metadata))

  return <DashboardClient userId={user.id} displayName={displayName} />
}
