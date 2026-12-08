import React, { useEffect, useState } from 'react'
import { FolderTree, Plus, CheckCircle2, XCircle, X } from 'lucide-react'
import type { ProductCategory } from '../../types/dashboard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { Button } from '../../components/common/Button'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal'
import { TableActions } from '../../components/common/TableActions'
import { useToast } from '../../components/common/useToast'
import {
  useCreateProductCategory,
  useDeleteProductCategory,
  useProductCategories,
  useUpdateProductCategory,
} from '../../hooks/useProducts'

export const ProductCategoriesPage: React.FC = () => {
  const toast = useToast()
  const pageSize = 7
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300)
    return () => window.clearTimeout(timer)
  }, [search])
  const { data: categoriesResponse } = useProductCategories({
    page,
    limit: pageSize,
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
  })
  const categories: ProductCategory[] = categoriesResponse?.items || []
  const createCategory = useCreateProductCategory()
  const updateCategory = useUpdateProductCategory()
  const deleteCategory = useDeleteProductCategory()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null)
  const [categoryToDelete, setCategoryToDelete] = useState<ProductCategory | null>(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active')

  const openAddModal = () => {
    setEditingCategory(null)
    setName('')
    setDescription('')
    setStatus('Active')
    setIsAddOpen(true)
  }

  const openEditModal = (item: ProductCategory) => {
    setEditingCategory(item)
    setName(item.name)
    setDescription(item.description)
    setStatus(item.status)
    setIsAddOpen(true)
  }

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    const payload = { name: name.trim(), description: description.trim(), status }
    try {
      if (editingCategory) {
        await updateCategory.mutateAsync({ id: editingCategory.id, dbId: editingCategory.dbId, ...payload })
        toast.success('Category updated successfully')
      } else {
        await createCategory.mutateAsync(payload)
        toast.success('Category created successfully')
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to save category')
      return
    }
    setEditingCategory(null)
    setName('')
    setDescription('')
    setStatus('Active')
    setIsAddOpen(false)
  }

  const confirmDelete = async () => {
    if (!categoryToDelete) return
    try {
      await deleteCategory.mutateAsync(categoryToDelete.dbId || categoryToDelete.id)
      toast.success('Category deleted successfully')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to delete category')
    } finally {
      setCategoryToDelete(null)
    }
  }

  const stats: StatItem[] = [
    {
      id: 'total_categories',
      title: 'Total Categories',
      value: categoriesResponse?.summary?.total ?? 0,
      icon: FolderTree,
      color: 'sky',
    },
    {
      id: 'active_categories',
      title: 'Active Categories',
      value: categoriesResponse?.summary?.active ?? 0,
      icon: CheckCircle2,
      color: 'emerald',
    },
    {
      id: 'inactive_categories',
      title: 'Inactive Categories',
      value: categoriesResponse?.summary?.inactive ?? 0,
      icon: XCircle,
      color: 'rose',
    },
  ]

  const columns: Column<ProductCategory>[] = [
    {
      key: 'id',
      header: 'Category ID',
      sortable: true,
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-heading">{item.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Category Name',
      sortable: true,
      render: (item) => (
        <span className="text-sm font-medium text-heading">{item.name}</span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (item) => (
        <span className="text-xs text-muted line-clamp-1">{item.description}</span>
      ),
    },
    {
      key: 'productCount',
      header: 'Products',
      align: 'center',
      sortable: true,
      render: (item) => (
        <span className="text-xs font-semibold text-heading tabular-nums">
          {item.productCount}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      render: (item) => <span className="text-[13px] font-medium text-text tabular-nums">{item.createdAt}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${item.status === 'Active'
              ? 'bg-primary-50 text-primary-700 border-primary-200'
              : 'bg-surface-soft text-muted border-border'
            }`}
        >
          {item.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <TableActions
          onEdit={() => openEditModal(item)}
          onDelete={() => setCategoryToDelete(item)}
          editTitle="Edit Category"
          deleteTitle="Delete Category"
        />
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Product Categories
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Organize products into clear categories for catalog and commissions
          </p>
        </div>

        <Button
          size="sm"
          variant="primary"
          icon={<Plus size={14} />}
          onClick={openAddModal}
        >
          Add Category
        </Button>
      </div>

      <StatCardGrid stats={stats} columns={3} />

      <DataTable
        title="Categories"
        data={categories}
        columns={columns}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search categories..."
        searchKeys={['id', 'name', 'description']}
        serverSide={{
          page,
          pageSize,
          totalItems: categoriesResponse?.pagination?.total ?? 0,
          search,
          filter: statusFilter,
          onPageChange: setPage,
          onSearchChange: (value) => { setPage(1); setSearch(value) },
          onFilterChange: (value) => { setPage(1); setStatusFilter(value) },
          filterOptions: [
            { label: 'All Categories', value: '' },
            { label: 'Active', value: 'Active' },
            { label: 'Inactive', value: 'Inactive' },
          ],
        }}
      />

      {/* Add Category Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveCategory}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-base font-semibold text-heading">
                {editingCategory ? 'Edit Product Category' : 'Add Product Category'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <div>
                <label className="block text-muted mb-1 font-medium">Category Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Organic Seeds"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-muted mb-1 font-medium">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive')}
                  className="input-field"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-muted mb-1 font-medium">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of this category..."
                  className="textarea-field"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                Save Category
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(categoryToDelete)}
        title="Delete Category"
        message={`Are you sure you want to delete "${categoryToDelete?.name}" (${categoryToDelete?.id})?`}
        onConfirm={confirmDelete}
        onCancel={() => setCategoryToDelete(null)}
      />
    </div>
  )
}
