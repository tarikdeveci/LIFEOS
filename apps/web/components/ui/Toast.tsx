'use client'

import { useState, useEffect, useCallback, createContext, useContext } from 'react'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: number
  message: string
  type: ToastType
  duration: number
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, duration?: number) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

let nextId = 0

// Yuzey notr, anlam ikonun renginde ve ikonla birlikte (DESIGN 1: renk tek basina bilgi tasimaz).
const TYPE_STYLES: Record<ToastType, string> = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-accent',
  warning: 'text-warning',
}

const TYPE_ICONS: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback((message: string, type: ToastType = 'info', duration = 4000) => {
    const id = nextId++
    setToasts((prev) => [...prev, { id, message, type, duration }])
  }, [])

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, toast.duration)
    return () => clearTimeout(timer)
  }, [toast.duration, onDismiss])

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className="flex items-center gap-2 rounded-xl border border-border bg-elevated py-1 pl-4 pr-1 text-sm font-medium text-primary shadow-soft"
    >
      <span className={`text-base ${TYPE_STYLES[toast.type]}`} aria-hidden="true">{TYPE_ICONS[toast.type]}</span>
      <span className="max-w-xs py-2">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Kapat"
        className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-tint-neutral hover:text-primary"
      >
        ×
      </button>
    </div>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    // Fallback: no-op if not in provider
    return { showToast: () => {} }
  }
  return ctx
}
