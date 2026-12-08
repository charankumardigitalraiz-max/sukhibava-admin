import api from '../api/axios'
import type { ProductOrder } from '../types/dashboard'

export type QueryParams = Record<string, string | number | boolean | undefined>

export interface MappedOrderItem {
  productId: string
  productName: string
  category?: string
  image: string
  qty: number
  price: number
  bv: number
}

export interface MappedOrder {
  id: string
  dbId: string
  agentId: string
  agentName: string
  orderedForId: string
  orderedForName: string
  productName: string
  qty: number
  amount: number
  bv: number
  paymentMethod: ProductOrder['paymentMethod']
  paymentReference: string
  notes: string
  orderDate: string
  status: ProductOrder['status']
  agentDetails: {
    phone: string
    email: string
    designation: string
  }
  customerDetails: {
    phone: string
    status: string
    address: string
    sponsorId: string
    sponsorName: string
  }
  items: MappedOrderItem[]
}

const formatDate = (value: unknown): string =>
  value ? new Date(String(value)).toLocaleDateString('en-IN') : ''
const apiOrigin = new URL(api.defaults.baseURL || 'http://localhost:5000').origin
const resolveImageUrl = (image?: string): string =>
  image && image.startsWith('/') ? `${apiOrigin}${image}` : image || ''

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapOrder = (order: any): MappedOrder => {
  const agent = order.agent || {}
  const customer = order.customer || {}
  const sponsor = customer.sponsor || customer.referredBy
  return {
    id: order.orderCode || order.id || order._id,
    dbId: order._id || order.dbId,
    agentId: agent.referralCode || agent._id || '',
    agentName: agent.name || 'Unknown agent',
    orderedForId: customer.referralCode || customer._id || '',
    orderedForName: customer.name || 'Unknown customer',
    productName: order.productName || '',
    qty: Number(order.qty) || 0,
    amount: Number(order.amount) || 0,
    bv: Number(order.bv) || 0,
    paymentMethod: order.paymentMethod,
    paymentReference: order.paymentReference || '',
    notes: order.notes || '',
    orderDate: formatDate(order.createdAt),
    status: order.status,
    agentDetails: {
      phone: agent.phone || '',
      email: agent.email || '',
      designation: agent.designation || '',
    },
    customerDetails: {
      phone: customer.phone || '',
      status: customer.status === 'active' ? 'Active' : customer.status ? 'Inactive' : '',
      address: [
        customer.address?.line1,
        customer.address?.line2,
        customer.address?.city,
        customer.address?.state,
        customer.address?.zip,
      ]
        .filter(Boolean)
        .join(', '),
      sponsorId: sponsor?.referralCode || '',
      sponsorName: sponsor?.name || '',
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    items: (order.items || []).map((item: any) => ({
      productId: item.productCode || item.product?._id || '',
      productName: item.productName,
      category: item.categoryName || item.product?.category?.name,
      image: resolveImageUrl(item.image || item.product?.image),
      qty: Number(item.qty) || 0,
      price: Number(item.unitPrice) || 0,
      bv: Number(item.bv) || 0,
    })),
  }
}

export const orderService = {
  listOrders: async (
    params: QueryParams = {}
  ): Promise<{
    items: MappedOrder[]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    summary: Record<string, any>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pagination: Record<string, any>
  }> => {
    const { data } = await api.get('/orders', { params })
    if (!data.success) throw new Error(data.message || 'Failed to fetch orders')
    return {
      items: data.data.items.map(mapOrder),
      summary: data.data.summary || {},
      pagination: data.pagination,
    }
  },
  getOrder: async (id: string): Promise<MappedOrder> => {
    const { data } = await api.get(`/orders/${id}`)
    if (!data.success) throw new Error(data.message || 'Failed to fetch order')
    return mapOrder(data.data.order)
  },
  updateOrderStatus: async ({
    id,
    status,
  }: {
    id: string
    status: string
  }): Promise<MappedOrder> => {
    const { data } = await api.patch(`/orders/${id}/status`, { status })
    if (!data.success) throw new Error(data.message || 'Failed to update order status')
    return mapOrder(data.data.order)
  },
  deleteOrder: async (id: string): Promise<void> => {
    const { data } = await api.delete(`/orders/${id}`)
    if (!data.success) throw new Error(data.message || 'Failed to delete order')
  },
}
