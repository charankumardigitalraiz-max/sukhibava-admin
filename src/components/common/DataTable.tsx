import React, { useEffect, useMemo, useRef, useState } from 'react'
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
  isLoading?: boolean
  serverSide?: {
    page: number
    pageSize: number
    totalItems: number
    search: string
    filter: string
    filterOptions: { label: string; value: string }[]
    isLoading?: boolean
    onPageChange: (page: number) => void
    onSearchChange: (search: string) => void
    onFilterChange: (filter: string) => void
  }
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
  isLoading = false,
  serverSide,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTabIdx, setActiveTabIdx] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const transitionTimerRef = useRef<number | null>(null)

  const triggerSmoothTransition = () => {
    setIsTransitioning(true)
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current)
    }
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false)
      transitionTimerRef.current = null
    }, 1500)
  }

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current)
      }
    }
  }, [])

  const showLoader = Boolean(isLoading || serverSide?.isLoading || isTransitioning)

  // 1. Tab Filter
  const tabFiltered = useMemo(() => {
    if (serverSide) return data
    if (!filterTabs || filterTabs.length === 0) return data
    const activeTab = filterTabs[activeTabIdx]
    return activeTab ? data.filter(activeTab.filterFn) : data
  }, [data, filterTabs, activeTabIdx, serverSide])

  // 2. Search Query Filter
  const searchFiltered = useMemo(() => {
    if (serverSide || !searchQuery.trim()) return tabFiltered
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
  }, [tabFiltered, searchQuery, searchKeys, serverSide])

  // 3. Pagination Slicing
  const paginatedData = useMemo(() => {
    if (serverSide) return data
    const start = (currentPage - 1) * pageSize
    return searchFiltered.slice(start, start + pageSize)
  }, [data, searchFiltered, currentPage, pageSize, serverSide])

  const displayedSearch = serverSide ? serverSide.search : searchQuery
  const displayedPage = serverSide ? serverSide.page : currentPage
  const displayedPageSize = serverSide ? serverSide.pageSize : pageSize
  const totalItems = serverSide ? serverSide.totalItems : searchFiltered.length

  return (
    <Card padding="none" className="rounded-lg overflow-hidden">
      {/* Table Header with Search & Filters */}
      {(searchKeys || filterTabs || headerActions || serverSide) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border p-5">
          {/* Left: Search Bar */}
          <div className="flex flex-1 items-center">
            {((searchKeys && searchKeys.length > 0) || Boolean(serverSide)) && (
              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  value={displayedSearch}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                    triggerSmoothTransition()
                    serverSide?.onSearchChange(e.target.value)
                  }}
                  placeholder={searchPlaceholder}
                  className="input-field pl-9 pr-3"
                />
              </div>
            )}
          </div>

          {/* Right: Filter Dropdown & Other Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {serverSide ? (
              serverSide.filterOptions.length > 0 && (
                <div className="relative inline-flex items-center">
                  <select
                    value={serverSide.filter}
                    onChange={(e) => {
                      setCurrentPage(1)
                      triggerSmoothTransition()
                      serverSide.onFilterChange(e.target.value)
                    }}
                    className="input-field appearance-none pr-8 cursor-pointer"
                  >
                    {serverSide.filterOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} strokeWidth={1.75} className="pointer-events-none absolute right-2.5 text-muted" />
                </div>
              )
            ) : filterTabs && filterTabs.length > 0 && (
              <div className="relative inline-flex items-center">
                <select
                  value={activeTabIdx}
                  onChange={(e) => {
                    setActiveTabIdx(Number(e.target.value))
                    setCurrentPage(1)
                    triggerSmoothTransition()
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
      <div className="relative overflow-x-auto custom-scrollbar">
        {/* Top indeterminate smooth progress bar */}
        <div
          aria-hidden="true"
          className={`h-0.5 w-full overflow-hidden bg-primary-100/70 transition-opacity duration-200 ${
            showLoader ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {showLoader && (
            <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary-600 via-secondary-500 to-primary-600 animate-loader-bar" />
          )}
        </div>

        {/* Floating smooth status pill over table data area only */}
        {showLoader && paginatedData.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-11 bottom-0 z-10 flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/95 px-4 py-2 text-xs font-medium text-heading shadow-md backdrop-blur-xs animate-fade-up">
              <span className="relative flex h-4 w-4 items-center justify-center">
                <span className="absolute inset-0 rounded-full border-2 border-primary-100 border-t-primary-600 animate-loader-spin" />
                <span className="h-1.5 w-1.5 rounded-full bg-secondary-500" />
              </span>
              <span>Updating results…</span>
            </div>
          </div>
        )}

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
          <tbody
            className={`divide-y divide-border text-text transition-opacity duration-200 ${
              showLoader && paginatedData.length > 0 ? 'opacity-45 pointer-events-none select-none' : 'opacity-100'
            }`}
          >
            {showLoader && paginatedData.length === 0 ? (
              Array.from({ length: Math.min(displayedPageSize, 5) }).map((_, skIdx) => (
                <tr key={`skeleton-${skIdx}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5">
                      <div className="h-4 w-full max-w-[140px] rounded animate-loader-shimmer" />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginatedData.length > 0 ? (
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
        currentPage={displayedPage}
        totalItems={totalItems}
        pageSize={displayedPageSize}
        onPageChange={(page) => {
          triggerSmoothTransition()
          if (serverSide) {
            serverSide.onPageChange(page)
          } else {
            setCurrentPage(page)
          }
        }}
      />
    </Card>
  )
}

