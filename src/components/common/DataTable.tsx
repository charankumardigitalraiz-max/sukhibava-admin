import React, { useState, useMemo } from 'react'
import { Search, ChevronDown } from 'lucide-react'
import { Card } from './Card'
import { Pagination } from './Pagination'

export interface Column<T> {
  key: string
  header: string
  render?: (item: T, index: number) => React.ReactNode
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  className?: string
}

export interface DataTableProps<T> {
  title?: string
  data: T[]
  columns: Column<T>[]
  keyExtractor: (item: T) => string | number
  searchPlaceholder?: string
  searchKeys?: (keyof T)[]
  filterTabs?: { label: string; filterFn: (item: T) => boolean }[]
  pageSize?: number
  headerActions?: React.ReactNode
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  searchPlaceholder = 'Search...',
  searchKeys,
  filterTabs,
  pageSize = 7,
  headerActions,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTabIdx, setActiveTabIdx] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)

  // 1. Tab Filter
  const tabFiltered = useMemo(() => {
    if (!filterTabs || filterTabs.length === 0) return data
    const activeTab = filterTabs[activeTabIdx]
    return activeTab ? data.filter(activeTab.filterFn) : data
  }, [data, filterTabs, activeTabIdx])

  // 2. Search Query Filter
  const searchFiltered = useMemo(() => {
    if (!searchQuery.trim()) return tabFiltered
    const q = searchQuery.toLowerCase()

    return tabFiltered.filter((item) => {
      if (searchKeys && searchKeys.length > 0) {
        return searchKeys.some((k) => {
          const val = item[k]
          return val !== undefined && val !== null && String(val).toLowerCase().includes(q)
        })
      }
      return Object.values(item as Record<string, unknown>).some((val) =>
        val !== undefined && val !== null && String(val).toLowerCase().includes(q)
      )
    })
  }, [tabFiltered, searchQuery, searchKeys])

  // 3. Pagination Slicing
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return searchFiltered.slice(start, start + pageSize)
  }, [searchFiltered, currentPage, pageSize])

  return (
    <Card padding="none" className="rounded-lg overflow-hidden">
      {/* Table Header with Search & Filters */}
      {(searchKeys || filterTabs || headerActions) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border p-5">
          {/* Left: Search Bar */}
          <div className="flex flex-1 items-center">
            {searchKeys && searchKeys.length > 0 && (
              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                  }}
                  placeholder={searchPlaceholder}
                  className="input-field pl-9 pr-3"
                />
              </div>
            )}
          </div>

          {/* Right: Filter Dropdown & Other Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {filterTabs && filterTabs.length > 0 && (
              <div className="relative inline-flex items-center">
                <select
                  value={activeTabIdx}
                  onChange={(e) => {
                    setActiveTabIdx(Number(e.target.value))
                    setCurrentPage(1)
                  }}
                  className="input-field appearance-none pr-8 cursor-pointer"
                >
                  {filterTabs.map((tab, idx) => (
                    <option key={tab.label} value={idx}>
                      {tab.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  className="pointer-events-none absolute right-2.5 text-muted"
                />
              </div>
            )}
            {headerActions}
          </div>
        </div>
      )}

      {/* Table Content */}
      <div className="overflow-x-auto custom-scrollbar">
        <table className="data-table w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-soft">
              {columns.map((col) => {
                const alignClass =
                  col.align === 'center'
                    ? 'text-center'
                    : col.align === 'right'
                      ? 'text-right'
                      : 'text-left'

                return (
                  <th
                    key={col.key}
                    className={`px-4 py-3 ${alignClass} text-heading/75 ${col.className || ''}`}
                  >
                    <span>{col.header}</span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-text">
            {paginatedData.length > 0 ? (
              paginatedData.map((item, rowIdx) => (
                <tr
                  key={keyExtractor(item)}
                  className="transition-colors hover:bg-primary-50"
                >
                  {columns.map((col) => {
                    const alignClass =
                      col.align === 'center'
                        ? 'text-center'
                        : col.align === 'right'
                          ? 'text-right'
                          : 'text-left'

                    return (
                      <td
                        key={col.key}
                        className={`px-4 py-3.5 ${alignClass} ${col.className || ''}`}
                      >
                        {col.render
                          ? col.render(item, rowIdx)
                          : String((item as Record<string, unknown>)[col.key] ?? '')}
                      </td>
                    )
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Search className="h-8 w-8 text-subtle/50" />
                    <p className="text-sm font-medium text-muted">No matching entries found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Global Reusable Pagination Footer */}
      <Pagination
        currentPage={currentPage}
        totalItems={searchFiltered.length}
        pageSize={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
      />
    </Card>
  )
}

