import { useRef, useState } from 'react'
import type { FoodSearchResult } from '@lifeos/shared'
import { searchFoodChoices } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'

/** Besin arama kutusu: gecikmeli arama, "sonuç yok" durumu ve listeden seçilen satır. */
export function useFoodSearch(userId: string | null) {
  const [foodSearch, setFoodSearch] = useState('')
  const [foodResults, setFoodResults] = useState<FoodSearchResult[]>([])
  // Son biten aramanın sorgusu: "sonuç yok" yalnızca arama gerçekten bitince görünür.
  const [searchedQuery, setSearchedQuery] = useState('')
  const [pendingChoice, setPendingChoice] = useState<FoodSearchResult | null>(null)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const noFoodResults = foodSearch.trim().length >= 2 && searchedQuery === foodSearch && foodResults.length === 0

  function handleFoodSearch(q: string) {
    setFoodSearch(q)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    if (!q.trim() || !userId) { setFoodResults([]); return }
    const uid = userId
    searchTimer.current = setTimeout(async () => {
      try {
        setFoodResults(await searchFoodChoices(supabase, q, uid, 12))
      } catch {
        setFoodResults([])
      }
      setSearchedQuery(q)
    }, 300)
  }

  function resetSearch() {
    setPendingChoice(null)
    setFoodSearch('')
    setFoodResults([])
  }

  return { foodSearch, foodResults, noFoodResults, pendingChoice, setPendingChoice, handleFoodSearch, resetSearch }
}
