import { calorieBudgetFromHealth, type CalorieBudget } from '@lifeos/shared'
import { useHealthStore } from '../stores/healthStore'

/**
 * Bugün ve Beslenme ekranlarının ortak kalori hedefi: ham hedef + (açıksa) aktif kalori.
 * Sağlık verisini Bugün ekranı yükler; yüklenmeden önce ham hedef döner.
 */
export function useCalorieBudget(targetCalories: number): CalorieBudget {
  const settings = useHealthStore((s) => s.settings)
  const today = useHealthStore((s) => s.today)
  return calorieBudgetFromHealth(targetCalories, settings, today)
}
