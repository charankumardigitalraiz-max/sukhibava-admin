import React, { useCallback, useState } from 'react'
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
      setToasts((prev) => [...prev, { id, variant, title, message }])
      setTimeout(() => {
        dismiss(id)
      }, 3500)
    },
    [dismiss]
  )

  const value: ToastContextValue = {
    showToast,
    success: (message, title) => showToast('success', message, title),
    error: (message, title) => showToast('error', message, title),
    info: (message, title) => showToast('info', message, title),
  }

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Floating Dark Pill Toaster Stack (Top Center) */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-5 left-1/2 -translate-x-1/2 z-[100] flex w-full max-w-md flex-col items-center gap-2.5 px-4"
      >
        {toasts.map((item) => {
          const config =
            item.variant === 'success'
              ? {
                  Icon: CheckCircle2,
                  iconWrap: 'bg-primary-500/20 text-primary-300 border-primary-400/30',
                  ring: 'border-primary-400/30',
                  defaultTitle: 'Success',
                }
              : item.variant === 'error'
                ? {
                    Icon: AlertCircle,
                    iconWrap: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
                    ring: 'border-rose-400/30',
                    defaultTitle: 'Error',
                  }
                : {
                    Icon: Info,
                    iconWrap: 'bg-secondary/25 text-secondary-300 border-secondary/40',
                    ring: 'border-secondary/40',
                    defaultTitle: 'Notice',
                  }

          const Icon = config.Icon

          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex w-full items-center gap-3 rounded-2xl border ${config.ring} bg-primary-950/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md animate-fade-up`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${config.iconWrap}`}
              >
                <Icon size={17} strokeWidth={2.1} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white">
                  {item.title || config.defaultTitle}
                </p>
                <p className="mt-0.5 text-xs text-white/75 leading-snug truncate">
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Close notification"
                className="rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white cursor-pointer transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
