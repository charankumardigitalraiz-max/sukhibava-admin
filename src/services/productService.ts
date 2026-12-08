import api from '../api/axios'
import type { ProductCategory, ProductItem } from '../types/dashboard'

export type QueryParams = Record<string, string | number | boolean | undefined>

export interface MappedCategory {
  id: string
  dbId: string
  name: string
  description: string
  productCount: number
  status: ProductCategory['status']
  createdAt: string
}

export interface MappedProduct {
  id: string
  dbId: string
  name: string
  category: string
  categoryId: string
  price: number
  discountPrice?: number | null
  bv: number
  stock: number
  status: ProductItem['status']
  description: string
  image: string
}

export interface MappedProductOrder {
  id: string
  dbId: string
  agentName: string
  agentCode: string
  customerName: string
  customerCode: string
  qty: number
  amount: number
  bv: number
  paymentMethod: string
  status: string
  orderDate: string
}

export interface MappedProductDetails {
  product: MappedProduct
  stats: {
    totalOrders: number
    totalQtySold: number
    totalRevenue: number
    totalBVGenerated: number
  }
  recentOrders: MappedProductOrder[]
}

const formatDate = (value: unknown): string =>
  value ? new Date(String(value)).toLocaleDateString('en-IN') : ''
const apiOrigin = new URL(api.defaults.baseURL || 'http://localhost:5000').origin
const resolveImageUrl = (image?: string): string =>
  image && image.startsWith('/') ? `${apiOrigin}${image}` : image || ''

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapCategory = (category: any): MappedCategory => ({
  id: category.categoryCode || category.id || category._id,
  dbId: category._id || category.dbId,
  name: category.name,
  description: category.description || '',
  productCount: category.productCount ?? 0,
  status: category.status,
  createdAt: formatDate(category.createdAt),
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapProduct = (product: any): MappedProduct => ({
  id: product.sku || product.id || product._id,
  dbId: product._id || product.dbId,
  name: product.name,
  category: product.category?.name || '',
  categoryId: product.category?._id || product.categoryId || product.category,
  price: Number(product.price) || 0,
  discountPrice: product.discountPrice != null ? Number(product.discountPrice) : null,
  bv: Number(product.bv) || 0,
  stock: Number(product.stock) || 0,
  status: product.status,
  description: product.description || '',
  image: resolveImageUrl(product.image),
})

export const productService = {
  listProducts: async (
    params: QueryParams = {}
  ): Promise<{
    items: MappedProduct[]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    summary: Record<string, any>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pagination: Record<string, any>
  }> => {
    const { data } = await api.get('/products', { params })
    if (!data.success) throw new Error(data.message || 'Failed to fetch products')
    return {
      items: data.data.items.map(mapProduct),
      summary: data.data.summary || {},
      pagination: data.pagination,
    }
  },
  getProduct: async (id: string): Promise<MappedProductDetails> => {
    const { data } = await api.get(`/products/${id}`)
    if (!data.success) throw new Error(data.message || 'Failed to fetch product')
    const rawOrders = data.data.recentOrders || []
    return {
      product: mapProduct(data.data.product),
      stats: {
        totalOrders: Number(data.data.stats?.totalOrders) || 0,
        totalQtySold: Number(data.data.stats?.totalQtySold) || 0,
        totalRevenue: Number(data.data.stats?.totalRevenue) || 0,
        totalBVGenerated: Number(data.data.stats?.totalBVGenerated) || 0,
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recentOrders: rawOrders.map((o: any) => ({
        id: o.id,
        dbId: o.dbId,
        agentName: o.agentName || 'Unknown Agent',
        agentCode: o.agentCode || '',
        customerName: o.customerName || 'Unknown Customer',
        customerCode: o.customerCode || '',
        qty: Number(o.qty) || 0,
        amount: Number(o.amount) || 0,
        bv: Number(o.bv) || 0,
        paymentMethod: o.paymentMethod || '',
        status: o.status || 'Completed',
        orderDate: formatDate(o.orderDate),
      })),
    }
  },
  createProduct: async (payload: FormData): Promise<MappedProduct> => {
    const { data } = await api.post('/products', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    if (!data.success) throw new Error(data.message || 'Failed to create product')
    return mapProduct(data.data.product)
  },
  updateProduct: async ({
    id,
    dbId,
    formData,
  }: {
    id?: string
    dbId?: string
    formData: FormData
  }): Promise<MappedProduct> => {
    const { data } = await api.put(`/products/${dbId || id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    if (!data.success) throw new Error(data.message || 'Failed to update product')
    return mapProduct(data.data.product)
  },
  deleteProduct: async (id: string): Promise<void> => {
    const { data } = await api.delete(`/products/${id}`)
    if (!data.success) throw new Error(data.message || 'Failed to delete product')
  },
  listCategories: async (
    params: QueryParams = {}
  ): Promise<{
    items: MappedCategory[]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    summary: Record<string, any>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pagination: Record<string, any>
  }> => {
    const { data } = await api.get('/products/categories', { params })
    if (!data.success) throw new Error(data.message || 'Failed to fetch product categories')
    return {
      items: data.data.items.map(mapCategory),
      summary: data.data.summary || {},
      pagination: data.pagination,
    }
  },
  createCategory: async (payload: Record<string, unknown>): Promise<MappedCategory> => {
    const { data } = await api.post('/products/categories', payload)
    if (!data.success) throw new Error(data.message || 'Failed to create category')
    return mapCategory(data.data.category)
  },
  updateCategory: async ({
    id,
    dbId,
    ...payload
  }: { id?: string; dbId?: string } & Record<string, unknown>): Promise<MappedCategory> => {
    const { data } = await api.put(`/products/categories/${dbId || id}`, payload)
    if (!data.success) throw new Error(data.message || 'Failed to update category')
    return mapCategory(data.data.category)
  },
  deleteCategory: async (id: string): Promise<void> => {
    const { data } = await api.delete(`/products/categories/${id}`)
    if (!data.success) throw new Error(data.message || 'Failed to delete category')
  },
}
