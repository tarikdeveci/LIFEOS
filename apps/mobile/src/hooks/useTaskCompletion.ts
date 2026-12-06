import { useCallback } from 'react'
import { useTaskStore } from '@lifeos/shared'
import type { Task } from '@lifeos/shared'
import { supabase } from '../lib/supabase'
import { recordValueMoment } from '../lib/review'
import { useLang } from '../contexts/LangContext'
import { celebrate, type CelebrationSize } from '../components/Celebration'
import { showError } from '../components/ui/Notice'

/**
 * Görevi tamamla veya geri al. Bugün, Görevler ve görev ayrıntısı aynı yolu kullanır:
 * store önce ekranı günceller, yazma başarısızsa eski hâline döner ve kullanıcı bunu görür.
 */
export function useTaskCompletion() {
  const setStatus = useTaskStore((s) => s.setStatus)
  const { t } = useLang()
  return useCallback(async function completeTask(task: Pick<Task, 'id' | 'status'>, done = task.status !== 'done', size: CelebrationSize = 'small'): Promise<boolean> {
    // Store önce ekranı güncellediği için kutlama da beklemeden başlar.
    if (done) celebrate('root', size)
    try {
      await setStatus(supabase, task.id, done ? 'done' : 'planned')
      if (done) void recordValueMoment()
      return true
    } catch {
      showError(t.task_status_error, { label: t.retry, onPress: () => void completeTask(task, done, size) })
      return false
    }
  }, [setStatus, t])
}
