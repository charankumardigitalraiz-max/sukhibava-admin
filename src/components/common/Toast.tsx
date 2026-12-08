import React, { useCallback, useMemo, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { ToastContext, type ToastContextValue, type ToastVariant } from './useToast'

interface ToastItem {
  id: number
  variant: ToastVariant
  title?: string
  message: string
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (variant: ToastVariant, message: string, title?: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000)
      setToasts((prev) => [...prev.slice(-3), { id, variant, title, message }])
      window.setTimeout(() => {
        dismiss(id)
      }, 3800)
    },
    [dismiss]
  )

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (message, title) => showToast('success', message, title),
      error: (message, title) => showToast('error', message, title),
      info: (message, title) => showToast('info', message, title),
    }),
    [showToast]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed top-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5"
      >
        {toasts.map((item) => {
          const config =
            item.variant === 'success'
              ? {
                  Icon: CheckCircle2,
                  accent: 'border-l-emerald-500',
                  iconWrap: 'bg-emerald-50 text-emerald-600 border-emerald-200',
                  bar: 'bg-emerald-500',
                  defaultTitle: 'Success',
                }
              : item.variant === 'error'
                ? {
                    Icon: AlertCircle,
                    accent: 'border-l-rose-500',
                    iconWrap: 'bg-rose-50 text-rose-600 border-rose-200',
                    bar: 'bg-rose-500',
                    defaultTitle: 'Error',
                  }
                : {
                    Icon: Info,
                    accent: 'border-l-primary-600',
                    iconWrap: 'bg-primary-50 text-primary-700 border-primary-200',
                    bar: 'bg-primary-600',
                    defaultTitle: 'Notice',
                  }

          const Icon = config.Icon

          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto relative overflow-hidden rounded-xl border border-border border-l-4 ${config.accent} bg-surface/95 shadow-lg backdrop-blur-md animate-fade-up`}
            >
              <div className="flex items-start gap-3 px-3.5 py-3">
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${config.iconWrap}`}
                >
                  <Icon size={16} strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-heading leading-snug">
                    {item.title || config.defaultTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-muted leading-relaxed line-clamp-3">
                    {item.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label="Close notification"
                  className="rounded-lg p-1 text-muted hover:bg-surface-soft hover:text-heading cursor-pointer transition-colors shrink-0"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="h-0.5 w-full bg-surface-soft">
                <div className={`h-full w-full ${config.bar} animate-toast-progress`} />
              </div>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
