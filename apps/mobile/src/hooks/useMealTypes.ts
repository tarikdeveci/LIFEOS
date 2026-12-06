import type { MealType } from '@lifeos/shared'
import { useLang } from '@/src/contexts/LangContext'

/** Öğün türleri ve o dildeki adları, gün içi sırasıyla. */
export function useMealTypes(): { key: MealType; label: string }[] {
  const { t } = useLang()
  return [
    { key: 'breakfast', label: t.nutr_breakfast },
    { key: 'lunch',     label: t.nutr_lunch },
    { key: 'dinner',    label: t.nutr_dinner },
    { key: 'snack',     label: t.nutr_snack },
  ]
}
