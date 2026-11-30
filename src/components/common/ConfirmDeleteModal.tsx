import React from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { Button } from './Button'

interface ConfirmDeleteModalProps {
  isOpen: boolean
  title?: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  title = 'Confirm Delete',
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 border border-rose-200 text-rose-600">
              <AlertTriangle size={18} />
            </div>
            <h3 className="text-base font-semibold text-heading">{title}</h3>
          </div>
          <button
            onClick={onCancel}
            className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted">{message}</p>

        <div className="mt-5 flex justify-end gap-2 border-t border-border-subtle pt-3">
          <Button size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <button
            onClick={onConfirm}
            className="inline-flex h-8 items-center justify-center rounded-lg bg-rose-600 px-3 text-xs font-medium text-white hover:bg-rose-700 transition-colors cursor-pointer shadow-xs"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
