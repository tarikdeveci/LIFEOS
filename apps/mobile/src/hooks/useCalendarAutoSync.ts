import { useEffect, useRef } from 'react'
import { AppState, type AppStateStatus } from 'react-native'
import { useCalendarStore } from '../stores/calendarStore'

// App her foreground'a geldiğinde calendar sync tetikler
export function useCalendarAutoSync(): void {
  const syncEvents = useCalendarStore((s) => s.syncEvents)
  const refreshPermission = useCalendarStore((s) => s.refreshPermission)
  const appState = useRef(AppState.currentState)

  useEffect(() => {
    const refresh = async () => {
      const wasGranted = useCalendarStore.getState().hasPermission
      await refreshPermission()
      // Yeni izin initialize içinde hemen senkronize edilir.
      if (wasGranted) await syncEvents()
    }
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        void refresh()
      }
      appState.current = nextState
    })

    return () => subscription.remove()
  }, [syncEvents, refreshPermission])
}
