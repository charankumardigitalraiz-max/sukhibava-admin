import React from 'react'
import { Eye, Pencil, Trash2 } from 'lucide-react'

interface TableActionsProps {
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
  viewTitle?: string
  editTitle?: string
  deleteTitle?: string
}

export const TableActions: React.FC<TableActionsProps> = ({
  onView,
  onEdit,
  onDelete,
  viewTitle = 'View',
  editTitle = 'Edit',
  deleteTitle = 'Delete',
}) => {
  return (
    <div className="inline-flex items-center gap-1.5">
      {onView && (
        <button
          type="button"
          onClick={onView}
          title={viewTitle}
          aria-label={viewTitle}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-primary-200/80 bg-primary-50/70 text-primary-700 hover:bg-primary-100 cursor-pointer transition-colors"
        >
          <Eye size={14} strokeWidth={1.9} />
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          title={editTitle}
          aria-label={editTitle}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-sky-200/80 bg-sky-50/70 text-sky-700 hover:bg-sky-100 cursor-pointer transition-colors"
        >
          <Pencil size={14} strokeWidth={1.9} />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          title={deleteTitle}
          aria-label={deleteTitle}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200/80 bg-rose-50/70 text-rose-600 hover:bg-rose-100 cursor-pointer transition-colors"
        >
          <Trash2 size={14} strokeWidth={1.9} />
        </button>
      )}
    </div>
  )
}
