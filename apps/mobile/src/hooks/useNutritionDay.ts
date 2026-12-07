import { useCallback, useEffect, useState } from 'react'
import { todayDate, useNutritionStore } from '@lifeos/shared'
import { supabase } from '@/src/lib/supabase'

/** Beslenme sekmesinin gün verisi: kullanıcı, ilk okuma, yenileme. */
export function useNutritionDay() {
  const { fetchDayNutrition } = useNutritionStore()
  const [userId, setUserId] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  // İlk okuma bitmeden gün boş görünür; ipucu o arada çıkmasın.
  const [loaded, setLoaded] = useState(false)
  const todayStr = todayDate()

  const load = useCallback(async (uid: string) => {
    await fetchDayNutrition(supabase, uid, todayStr)
  }, [todayStr, fetchDayNutrition])

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) { setUserId(data.user.id); void load(data.user.id).finally(() => setLoaded(true)) }
    })
  }, [load])

  const reload = useCallback(async () => {
    if (userId) await load(userId)
  }, [userId, load])

  async function handleRefresh() {
    if (!userId) return
    setRefreshing(true)
    await load(userId)
    setRefreshing(false)
  }

  return { userId, todayStr, loaded, refreshing, reload, handleRefresh }
}
