import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Package,
  Plus,
  CheckCircle2,
  AlertCircle,
  Boxes,
  X,
  ChevronDown,
  Search,
  Check,
} from 'lucide-react'
import type { ProductCategory, ProductItem } from '../../types/dashboard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { Button } from '../../components/common/Button'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal'
import { ProductFormModal } from '../../components/common/ProductFormModal'
import { TableActions } from '../../components/common/TableActions'
import { useToast } from '../../components/common/useToast'
import {
  useDeleteProduct,
  useProductCategories,
  useProducts,
} from '../../hooks/useProducts'

export const ProductsPage: React.FC = () => {
  const toast = useToast()
  const navigate = useNavigate()
  const pageSize = 10
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [selectedCategoryName, setSelectedCategoryName] = useState('')
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false)
  const [categorySearch, setCategorySearch] = useState('')
  const [debouncedCategorySearch, setDebouncedCategorySearch] = useState('')
  const categoryDropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedCategorySearch(categorySearch.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [categorySearch])

  useEffect(() => {
    if (!categoryDropdownOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target as Node)) {
        setCategoryDropdownOpen(false)
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCategoryDropdownOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [categoryDropdownOpen])

  const { data: productsResponse, isFetching: isProductsFetching } = useProducts({
    page,
    limit: pageSize,
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
    category: categoryFilter || undefined,
  })
  const products: ProductItem[] = productsResponse?.items || []

  const { data: categoryOptionsResponse } = useProductCategories({ page: 1, limit: 100 })
  const categories: ProductCategory[] = categoryOptionsResponse?.items || []

  const { data: filterCategoryResponse, isFetching: isCategoriesFetching } = useProductCategories({
    page: 1,
    limit: 25,
    search: debouncedCategorySearch || undefined,
  })
  const dynamicCategoryOptions: ProductCategory[] = filterCategoryResponse?.items || []

  const selectedCategoryLabel =
    selectedCategoryName ||
    categories.find((c) => (c.dbId || c.id) === categoryFilter)?.name ||
    'All Categories'

  const deleteProduct = useDeleteProduct()

  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null)
  const [productToDelete, setProductToDelete] = useState<ProductItem | null>(null)
  const [isAddOpen, setIsAddOpen] = useState(false)

  const openAddModal = () => {
    setEditingProduct(null)
    setIsAddOpen(true)
  }

  const openEditModal = (item: ProductItem) => {
    setEditingProduct(item)
    setIsAddOpen(true)
  }

  const confirmDelete = async () => {
    if (!productToDelete) return
    try {
      await deleteProduct.mutateAsync(productToDelete.dbId || productToDelete.id)
      toast.success('Product deleted successfully')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to delete product')
    } finally {
      setProductToDelete(null)
    }
  }

  const stats: StatItem[] = [
    {
      id: 'total_products',
      title: 'Total Products',
      value: productsResponse?.summary?.total ?? 0,
      icon: Package,
      color: 'primary',
    },
    {
      id: 'selling_products',
      title: 'Active Selling',
      value: productsResponse?.summary?.selling ?? 0,
      icon: CheckCircle2,
      color: 'emerald',
    },
    {
      id: 'out_of_stock',
      title: 'Out of Stock',
      value: productsResponse?.summary?.outOfStock ?? 0,
      icon: AlertCircle,
      color: 'amber',
    },
    {
      id: 'total_units',
      title: 'Total Stock Units',
      value: (productsResponse?.summary?.totalStock ?? 0).toLocaleString(),
      icon: Boxes,
      color: 'sky',
    },
  ]

  const columns: Column<ProductItem>[] = [
    {
      key: 'id',
      header: 'Product ID',
      sortable: true,
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-heading">{item.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Product Name',
      sortable: true,
      render: (item) => (
        <div>
          <div className="text-sm font-medium text-heading leading-snug">{item.name}</div>
          {item.description && (
            <div className="text-xs text-muted truncate max-w-xs">{item.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      className: 'min-w-[150px] whitespace-nowrap',
      render: (item) => {
        const categoryStyles: Record<string, string> = {
          'Agro Produce': 'border-primary-200 bg-primary-50 text-primary-700',
          'Essential Oils': 'border-secondary-200 bg-secondary-50 text-secondary-700',
          'Farmland Package': 'border-sky-200 bg-sky-50 text-sky-700',
          Wellness: 'border-purple-200 bg-purple-50 text-purple-700',
          Organic: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        }
        const fallbackPalette = [
          'border-primary-200 bg-primary-50 text-primary-700',
          'border-emerald-200 bg-emerald-50 text-emerald-700',
          'border-sky-200 bg-sky-50 text-sky-700',
          'border-secondary-200 bg-secondary-50 text-secondary-700',
          'border-purple-200 bg-purple-50 text-purple-700',
          'border-amber-200 bg-amber-50 text-amber-700',
        ]
        const label = item.category || 'Uncategorized'
        const hash = Array.from(label).reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
        const badgeStyle =
          categoryStyles[label] || fallbackPalette[hash % fallbackPalette.length]

        return (
          <span
            className={`inline-flex items-center whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium ${badgeStyle}`}
          >
            {label}
          </span>
        )
      },
    },
    {
      key: 'price',
      header: 'Price',
      sortable: true,
      render: (item) => {
        const hasDiscount =
          item.discountPrice != null && item.discountPrice > 0 && item.discountPrice < item.price
        return hasDiscount ? (
          <div className="tabular-nums">
            <span className="text-sm font-semibold text-heading">
              ₹{item.discountPrice!.toLocaleString('en-IN')}
            </span>
            <span className="ml-1.5 text-xs text-muted line-through">
              ₹{item.price.toLocaleString('en-IN')}
            </span>
          </div>
        ) : (
          <span className="text-sm font-medium text-heading tabular-nums">
            ₹{item.price.toLocaleString('en-IN')}
          </span>
        )
      },
    },
    {
      key: 'bv',
      header: 'BV / Points',
      sortable: true,
      render: (item) => (
        <span className="text-xs font-semibold text-primary-700 tabular-nums">
          {item.bv.toLocaleString()} BV
        </span>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      align: 'center',
      sortable: true,
      render: (item) => (
        <span className="text-xs font-medium text-text tabular-nums">{item.stock}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (item) => {
        const statusConfig =
          item.status === 'Selling'
            ? {
              badge: 'bg-sky-50 text-sky-700 border-sky-200',
              dot: 'bg-sky-500',
            }
            : item.status === 'Out of Stock'
              ? {
                badge: 'bg-rose-50 text-rose-700 border-rose-200',
                dot: 'bg-rose-500',
              }
              : {
                badge: 'bg-amber-50 text-amber-700 border-amber-200',
                dot: 'bg-amber-500',
              }
        return (
          <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusConfig.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
            {item.status}
          </span>
        )
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <TableActions
          onView={() => navigate(`/products/details?id=${item.dbId || item.id}`)}
          onEdit={() => openEditModal(item)}
          onDelete={() => setProductToDelete(item)}
          viewTitle="View Product"
          editTitle="Edit Product"
          deleteTitle="Delete Product"
        />
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Products
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Manage agro produce, wellness kits, and farmland packages
          </p>
        </div>

        <Button
          size="sm"
          variant="primary"
          icon={<Plus size={14} />}
          onClick={openAddModal}
        >
          Add Product
        </Button>
      </div>

      {/* Summary Stats */}
      <StatCardGrid stats={stats} columns={4} />

      {/* Products Table */}
      <DataTable
        title="Product Catalog"
        data={products}
        columns={columns}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search by ID, product name, or category..."
        searchKeys={['id', 'name', 'category', 'status']}
        headerActions={
          <div ref={categoryDropdownRef} className="relative">
            <button
              type="button"
              aria-label="Filter by category"
              aria-expanded={categoryDropdownOpen}
              onClick={() => setCategoryDropdownOpen((prev) => !prev)}
              className="input-field flex items-center justify-between gap-2 min-w-[165px] cursor-pointer text-left"
            >
              <span className="truncate text-xs font-medium text-heading">
                {selectedCategoryLabel}
              </span>
              <span className="flex items-center gap-1 shrink-0">
                {categoryFilter && (
                  <span
                    role="button"
                    aria-label="Clear category filter"
                    onClick={(e) => {
                      e.stopPropagation()
                      setPage(1)
                      setCategoryFilter('')
                      setSelectedCategoryName('')
                      setCategorySearch('')
                    }}
                    className="rounded p-0.5 text-muted hover:bg-surface-soft hover:text-heading"
                  >
                    <X size={12} />
                  </span>
                )}
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  className={`text-muted transition-transform duration-150 ${categoryDropdownOpen ? 'rotate-180' : ''
                    }`}
                />
              </span>
            </button>

            {categoryDropdownOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-60 rounded-xl border border-border bg-surface p-2 shadow-modal animate-fade-up">
                <div className="relative mb-1.5">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="text"
                    autoFocus
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    placeholder="Search category..."
                    className="input-field py-1.5 pl-8 pr-2.5 text-xs"
                  />
                </div>
                <div className="max-h-52 overflow-y-auto custom-scrollbar space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPage(1)
                      setCategoryFilter('')
                      setSelectedCategoryName('')
                      setCategoryDropdownOpen(false)
                      setCategorySearch('')
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${categoryFilter === ''
                      ? 'bg-primary-50 font-semibold text-primary-700'
                      : 'text-text hover:bg-surface-soft'
                      }`}
                  >
                    <span>All Categories</span>
                    {categoryFilter === '' && <Check size={13} />}
                  </button>

                  {isCategoriesFetching ? (
                    <div className="flex items-center justify-center gap-2 px-2.5 py-3 text-xs text-muted">
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-primary-100 border-t-primary-600 animate-loader-spin" />
                      <span>Searching…</span>
                    </div>
                  ) : dynamicCategoryOptions.length > 0 ? (
                    dynamicCategoryOptions.map((cat) => {
                      const val = cat.dbId || cat.id
                      const isSelected = categoryFilter === val
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => {
                            setPage(1)
                            setCategoryFilter(val)
                            setSelectedCategoryName(cat.name)
                            setCategoryDropdownOpen(false)
                            setCategorySearch('')
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${isSelected
                            ? 'bg-primary-50 font-semibold text-primary-700'
                            : 'text-text hover:bg-surface-soft'
                            }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          {isSelected && <Check size={13} className="shrink-0" />}
                        </button>
                      )
                    })
                  ) : (
                    <p className="px-2.5 py-3 text-center text-xs text-muted">
                      No matching categories
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        }
        serverSide={{
          page,
          pageSize,
          totalItems: productsResponse?.pagination?.total ?? 0,
          search,
          filter: statusFilter,
          isLoading: isProductsFetching,
          onPageChange: setPage,
          onSearchChange: (value) => { setPage(1); setSearch(value) },
          onFilterChange: (value) => { setPage(1); setStatusFilter(value) },
          filterOptions: [
            { label: 'All Products', value: '' },
            { label: 'Selling', value: 'Selling' },
            { label: 'Out of Stock', value: 'Out of Stock' },
            { label: 'Draft', value: 'Draft' },
          ],
        }}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(productToDelete)}
        title="Delete Product"
        message={`Are you sure you want to delete "${productToDelete?.name}" (${productToDelete?.id})?`}
        onConfirm={confirmDelete}
        onCancel={() => setProductToDelete(null)}
      />

      <ProductFormModal
        isOpen={isAddOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setIsAddOpen(false)
          setEditingProduct(null)
        }}
      />
    </div>
  )
}
