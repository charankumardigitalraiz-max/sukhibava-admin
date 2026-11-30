import React, { useState } from 'react'
import {
  Package,
  Plus,
  CheckCircle2,
  AlertCircle,
  Boxes,
  Trash2,
  X,
  ArrowLeft,
} from 'lucide-react'
import { productsList } from '../data/mockData'
import type { ProductItem } from '../types/dashboard'
import { DataTable, type Column } from '../components/common/DataTable'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { StatCardGrid, type StatItem } from '../components/common/StatCard'
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal'
import { TableActions } from '../components/common/TableActions'

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<ProductItem[]>(productsList)
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null)
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null)
  const [productToDelete, setProductToDelete] = useState<ProductItem | null>(null)
  const [isAddOpen, setIsAddOpen] = useState(false)

  // Add/Edit Product form state
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ProductItem['category']>('Agro Produce')
  const [price, setPrice] = useState('')
  const [bv, setBv] = useState('')
  const [stock, setStock] = useState('')
  const [status, setStatus] = useState<ProductItem['status']>('Selling')
  const [description, setDescription] = useState('')

  const openAddModal = () => {
    setEditingProduct(null)
    setName('')
    setCategory('Agro Produce')
    setPrice('')
    setBv('')
    setStock('')
    setStatus('Selling')
    setDescription('')
    setIsAddOpen(true)
  }

  const openEditModal = (item: ProductItem) => {
    setEditingProduct(item)
    setName(item.name)
    setCategory(item.category)
    setPrice(String(item.price))
    setBv(String(item.bv))
    setStock(String(item.stock))
    setStatus(item.status)
    setDescription(item.description || '')
    setIsAddOpen(true)
  }

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    const parsedStock = Number(stock) || 0
    const computedStatus = parsedStock === 0 && status === 'Selling' ? 'Out of Stock' : status

    if (editingProduct) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? {
              ...p,
              name: name.trim(),
              category,
              price: Number(price) || 0,
              bv: Number(bv) || 0,
              stock: parsedStock,
              status: computedStatus,
              description: description.trim() || undefined,
            }
            : p
        )
      )
    } else {
      const nextNum = 101 + products.length
      const created: ProductItem = {
        id: `PRD-${nextNum}`,
        name: name.trim(),
        category,
        price: Number(price) || 0,
        bv: Number(bv) || 0,
        stock: parsedStock,
        status: computedStatus,
        description: description.trim() || undefined,
      }
      setProducts([created, ...products])
    }

    setEditingProduct(null)
    setName('')
    setPrice('')
    setBv('')
    setStock('')
    setDescription('')
    setStatus('Selling')
    setIsAddOpen(false)
  }

  const confirmDelete = () => {
    if (!productToDelete) return
    setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id))
    if (selectedProduct?.id === productToDelete.id) {
      setSelectedProduct(null)
    }
    setProductToDelete(null)
  }

  const stats: StatItem[] = [
    {
      id: 'total_products',
      title: 'Total Products',
      value: products.length,
      icon: Package,
      color: 'primary',
    },
    {
      id: 'selling_products',
      title: 'Active Selling',
      value: products.filter((p) => p.status === 'Selling').length,
      icon: CheckCircle2,
      color: 'emerald',
    },
    {
      id: 'out_of_stock',
      title: 'Out of Stock',
      value: products.filter((p) => p.status === 'Out of Stock').length,
      icon: AlertCircle,
      color: 'amber',
    },
    {
      id: 'total_units',
      title: 'Total Stock Units',
      value: products.reduce((sum, p) => sum + p.stock, 0).toLocaleString(),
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
        }
        return (
          <span
            className={`inline-flex items-center whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium ${categoryStyles[item.category] || 'border-border bg-surface-soft text-muted'
              }`}
          >
            {item.category}
          </span>
        )
      },
    },
    {
      key: 'price',
      header: 'Price',
      sortable: true,
      render: (item) => (
        <span className="text-sm font-medium text-heading tabular-nums">
          ₹{item.price.toLocaleString('en-IN')}
        </span>
      ),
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
        const badgeStyle =
          item.status === 'Selling'
            ? 'bg-primary-50 text-primary-700 border-primary-200'
            : item.status === 'Out of Stock'
              ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
              : 'bg-surface-soft text-muted border-border'
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeStyle}`}
          >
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
          onView={() => setSelectedProduct(item)}
          onEdit={() => openEditModal(item)}
          onDelete={() => setProductToDelete(item)}
          viewTitle="View Product"
          editTitle="Edit Product"
          deleteTitle="Delete Product"
        />
      ),
    },
  ]

  if (selectedProduct) {
    return (
      <div className="space-y-6 animate-fade-up">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="secondary"
              icon={<ArrowLeft size={14} />}
              onClick={() => setSelectedProduct(null)}
            >
              Back
            </Button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-heading">
                {selectedProduct.name}
              </h1>
              <p className="text-xs font-mono text-muted">{selectedProduct.id}</p>
            </div>
          </div>

          <button
            onClick={() => setProductToDelete(selectedProduct)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors self-start sm:self-auto"
          >
            <Trash2 size={14} />
            <span>Delete Product</span>
          </button>
        </div>

        <Card padding="lg">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Category</span>
              <span className="mt-1 font-medium text-heading block">{selectedProduct.category}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Status</span>
              <span className="mt-1 font-medium text-heading block">{selectedProduct.status}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Price</span>
              <span className="mt-1 font-semibold text-heading tabular-nums block">
                ₹{selectedProduct.price.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">BV / Points</span>
              <span className="mt-1 font-semibold text-primary-700 tabular-nums block">
                {selectedProduct.bv.toLocaleString()} BV
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Available Stock</span>
              <span className="mt-1 font-medium text-heading block">{selectedProduct.stock} units</span>
            </div>
            {selectedProduct.description && (
              <div className="sm:col-span-3">
                <span className="text-xs font-medium text-muted block">Description</span>
                <span className="mt-1 text-text block">{selectedProduct.description}</span>
              </div>
            )}
          </div>
        </Card>

        <ConfirmDeleteModal
          isOpen={Boolean(productToDelete)}
          title="Delete Product"
          message={`Are you sure you want to delete "${productToDelete?.name}" (${productToDelete?.id})?`}
          onConfirm={confirmDelete}
          onCancel={() => setProductToDelete(null)}
        />
      </div>
    )
  }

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
        filterTabs={[
          { label: 'All Products', filterFn: () => true },
          { label: 'Selling', filterFn: (item) => item.status === 'Selling' },
          { label: 'Out of Stock', filterFn: (item) => item.status === 'Out of Stock' },
          { label: 'Draft', filterFn: (item) => item.status === 'Draft' },
        ]}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(productToDelete)}
        title="Delete Product"
        message={`Are you sure you want to delete "${productToDelete?.name}" (${productToDelete?.id})?`}
        onConfirm={confirmDelete}
        onCancel={() => setProductToDelete(null)}
      />

      {/* Add Product Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-base font-semibold text-heading">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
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
                <label className="block text-muted mb-1 font-medium">Product Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Organic Macadamia Oil (250ml)"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted mb-1 font-medium">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductItem['category'])}
                    className="input-field"
                  >
                    <option value="Agro Produce">Agro Produce</option>
                    <option value="Essential Oils">Essential Oils</option>
                    <option value="Farmland Package">Farmland Package</option>
                    <option value="Wellness">Wellness</option>
                  </select>
                </div>
                <div>
                  <label className="block text-muted mb-1 font-medium">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProductItem['status'])}
                    className="input-field"
                  >
                    <option value="Selling">Selling</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-muted mb-1 font-medium">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="1450"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1 font-medium">BV / Points</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={bv}
                    onChange={(e) => setBv(e.target.value)}
                    placeholder="150"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1 font-medium">Stock Qty</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="50"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-muted mb-1 font-medium">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short product description..."
                  className="textarea-field"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                Save Product
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
