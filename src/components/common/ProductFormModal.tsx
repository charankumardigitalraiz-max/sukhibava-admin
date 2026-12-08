import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Upload, X } from 'lucide-react'
import type { ProductCategory, ProductItem } from '../../types/dashboard'
import { Button } from './Button'
import { useToast } from './useToast'
import {
  useCreateProduct,
  useProductCategories,
  useUpdateProduct,
} from '../../hooks/useProducts'

export interface ProductFormModalProps {
  isOpen: boolean
  editingProduct?: ProductItem | null
  onClose: () => void
  onSaved?: () => void
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  editingProduct = null,
  onClose,
  onSaved,
}) => {
  const toast = useToast()
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()

  const { data: categoryOptionsResponse } = useProductCategories({ page: 1, limit: 100 })
  const categories: ProductCategory[] = categoryOptionsResponse?.items || []

  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')
  const [discountPrice, setDiscountPrice] = useState('')
  const [bv, setBv] = useState('')
  const [stock, setStock] = useState('')
  const [status, setStatus] = useState<ProductItem['status']>('Selling')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')

  useEffect(() => {
    if (!isOpen) return

    if (editingProduct) {
      setName(editingProduct.name)
      setCategory(editingProduct.categoryId || '')
      setPrice(String(editingProduct.price))
      setDiscountPrice(
        editingProduct.discountPrice != null ? String(editingProduct.discountPrice) : ''
      )
      setBv(String(editingProduct.bv))
      setStock(String(editingProduct.stock))
      setStatus(editingProduct.status)
      setDescription(editingProduct.description || '')
      setImageFile(null)
    } else {
      setName('')
      setCategory(categories[0]?.dbId || categories[0]?.id || '')
      setPrice('')
      setDiscountPrice('')
      setBv('')
      setStock('')
      setStatus('Selling')
      setDescription('')
      setImageFile(null)
    }
  }, [isOpen, editingProduct])

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('')
      return
    }
    const preview = URL.createObjectURL(imageFile)
    setImagePreview(preview)
    return () => URL.revokeObjectURL(preview)
  }, [imageFile])

  if (!isOpen) return null

  const isSaving = createProduct.isPending || updateProduct.isPending

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const parsedPrice = Number(price) || 0
    const parsedDiscount = discountPrice.trim() !== '' ? Number(discountPrice) : null
    if (parsedDiscount !== null && parsedDiscount > parsedPrice) {
      toast.error('Discount price cannot be greater than regular price.')
      return
    }

    const parsedStock = Number(stock) || 0
    const computedStatus = parsedStock === 0 && status === 'Selling' ? 'Out of Stock' : status

    const payload = new FormData()
    const fields = {
      name: name.trim(),
      category,
      price: parsedPrice,
      discountPrice: parsedDiscount !== null ? parsedDiscount : '',
      bv: Number(bv) || 0,
      stock: parsedStock,
      status: computedStatus,
      description: description.trim(),
    }

    Object.entries(fields).forEach(([key, value]) => payload.append(key, String(value)))
    if (imageFile) payload.append('image', imageFile)

    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({
          id: editingProduct.id,
          dbId: editingProduct.dbId,
          formData: payload,
        })
        toast.success('Product updated successfully')
      } else {
        await createProduct.mutateAsync(payload)
        toast.success('Product created successfully')
      }
      onSaved?.()
      onClose()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to save product')
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-3 sm:p-4">
      <form
        onSubmit={handleSaveProduct}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border-subtle pb-3">
          <h3 className="text-base font-semibold text-heading">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 py-3.5 pr-1 text-xs">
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
                required
                onChange={(e) => setCategory(e.target.value)}
                className="input-field"
              >
                <option value="">Select category</option>
                {categories
                  .filter((item) => item.status === 'Active' || item.dbId === category)
                  .map((item) => (
                    <option key={item.dbId || item.id} value={item.dbId || item.id}>
                      {item.name}
                    </option>
                  ))}
              </select>
              {categories.length === 0 && (
                <p className="mt-1 text-[11px] text-muted">
                  Create a category before adding products.
                </p>
              )}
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

          <div className="grid grid-cols-2 gap-3">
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
              <label className="block text-muted mb-1 font-medium">Discount Price (₹)</label>
              <input
                type="number"
                min="0"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="Optional (e.g. 1299)"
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

          <div>
            <label className="block text-muted mb-1.5 font-medium">Product Image</label>
            <label
              htmlFor="product-image-upload"
              className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-border bg-muted/10 p-3 transition-colors hover:border-primary/60 hover:bg-muted/20"
            >
              {imagePreview || editingProduct?.image ? (
                <>
                  <img
                    src={imagePreview || editingProduct?.image}
                    alt="Product preview"
                    className="h-16 w-16 shrink-0 rounded-lg border border-border object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-heading">
                      {imageFile ? imageFile.name : 'Current product image'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Click to replace · JPG, PNG or WEBP up to 5 MB
                    </p>
                  </div>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        setImageFile(null)
                      }}
                      className="rounded-md p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-500"
                      title="Remove selected image"
                    >
                      <X size={14} />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Upload size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-heading">
                      Click to upload product image
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      JPG, PNG or WEBP, up to 5 MB
                    </p>
                  </div>
                </>
              )}
              <input
                id="product-image-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  if (file && file.size > 5 * 1024 * 1024) {
                    toast.error('Product image must be 5 MB or smaller.')
                    e.currentTarget.value = ''
                    setImageFile(null)
                    return
                  }
                  setImageFile(file)
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t border-border-subtle pt-3">
          <Button type="button" size="sm" variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" size="sm" variant="primary" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Product'}
          </Button>
        </div>
      </form>
    </div>,
    document.body
  )
}
