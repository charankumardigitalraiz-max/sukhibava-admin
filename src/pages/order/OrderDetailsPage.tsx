import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Trash2,
  UserCheck,
  User,
  MapPin,
  Phone,
  Mail,
  Package,
  CreditCard,
  FileText,
  Receipt,
} from 'lucide-react'
import type { OrderLineItem, ProductOrder } from '../../types/dashboard'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { PageLoader } from '../../components/common/PageLoader'
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal'
import { useToast } from '../../components/common/useToast'
import { useDeleteOrder, useOrder, useUpdateOrderStatus } from '../../hooks/useOrders'

interface OrderDetailsPageProps {
  order?: ProductOrder
  onBack?: () => void
  onUpdateStatus?: (orderId: string, nextStatus: ProductOrder['status']) => void
  onDelete?: (order: ProductOrder) => void
}

export const OrderDetailsPage: React.FC<OrderDetailsPageProps> = ({
  order: propOrder,
  onBack,
  onUpdateStatus,
  onDelete,
}) => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const orderIdParam = searchParams.get('id') || undefined

  const { data: fetchedOrder, isLoading, isError } = useOrder(!propOrder ? orderIdParam : undefined)
  const updateOrderStatus = useUpdateOrderStatus()
  const deleteOrder = useDeleteOrder()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const order = propOrder || (fetchedOrder as ProductOrder | undefined)

  if (!propOrder && isLoading) {
    return (
      <PageLoader
        title="Loading order details"
        subtitle="Fetching order items, billing, and customer info"
      />
    )
  }

  if (isError || !order) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-3">
        <p className="text-sm font-medium text-heading">Order not found</p>
        <Button size="sm" variant="secondary" onClick={() => (onBack ? onBack() : navigate('/orders'))}>
          Back to Orders
        </Button>
      </div>
    )
  }

  const handleBack = () => {
    if (onBack) return onBack()
    navigate('/orders')
  }

  const handleStatusChange = async (nextStatus: ProductOrder['status']) => {
    if (onUpdateStatus) return onUpdateStatus(order.id, nextStatus)
    try {
      await updateOrderStatus.mutateAsync({ id: order.dbId || order.id, status: nextStatus })
      toast.success('Order status updated')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to update order status')
    }
  }

  const confirmDeleteOrder = async () => {
    try {
      await deleteOrder.mutateAsync(order.dbId || order.id)
      toast.success('Order deleted')
      navigate('/orders')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to delete order')
    } finally {
      setIsDeleteOpen(false)
    }
  }
  const agent = order.agentDetails
  const customer = order.customerDetails
  const orderItems: OrderLineItem[] =
    order.items && order.items.length > 0
      ? order.items
      : [
        {
          productId: 'PRD',
          productName: order.productName,
          qty: order.qty,
          price: order.qty > 0 ? Math.round(order.amount / order.qty) : order.amount,
          bv: order.bv,
        },
      ]

  const paymentLabel = order.paymentMethod === 'Cash' ? 'COD' : order.paymentMethod
  const itemsSubtotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  const discountAmount = Math.max(0, itemsSubtotal - order.amount)
  const statusStyle =
    order.status === 'Completed'
      ? 'bg-primary-50 text-primary-700 border-primary-200'
      : order.status === 'Pending'
        ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
        : 'bg-rose-50 text-rose-700 border-rose-200'

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-4">
        <Button
          size="sm"
          variant="secondary"
          icon={<ArrowLeft size={14} />}
          onClick={handleBack}
        >
          Back
        </Button>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label
              htmlFor="order-status-select"
              className="text-xs font-medium text-muted whitespace-nowrap"
            >
              Order Status:
            </label>
            <select
              id="order-status-select"
              aria-label="Order Status"
              value={order.status}
              onChange={(e) =>
                handleStatusChange(e.target.value as ProductOrder['status'])
              }
              className="input-field w-36 text-xs font-medium"
            >
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => (onDelete ? onDelete(order) : setIsDeleteOpen(true))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
          >
            <Trash2 size={14} />
            <span>Delete Order</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <Card padding="lg" className="lg:col-span-8">
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <div>
            <h2 className="text-sm font-semibold text-heading">
              Order Details · <span className="font-mono text-primary">{order.id}</span>
            </h2>
            <p className="text-xs text-muted mt-0.5">Ordered on {order.orderDate}</p>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyle}`}
          >
            {order.status}
          </span>
        </div>

        <div className="hidden sm:grid sm:grid-cols-12 sm:gap-6 border-b border-border-subtle pt-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
          <div className="sm:col-span-4">Product</div>
          <div className="sm:col-span-2 sm:text-center">Unit Price</div>
          <div className="sm:col-span-2 sm:text-center">Qty</div>
          <div className="sm:col-span-2 sm:text-center">BV</div>
          <div className="sm:col-span-2 sm:text-right">Subtotal</div>
        </div>

        <div className="divide-y divide-border-subtle">
          {orderItems.map((item, idx) => {
            const imgSrc = item.image
            const lineTotal = item.price * item.qty

            return (
              <div
                key={`${item.productId}-${idx}`}
                className="grid grid-cols-1 gap-3 py-3.5 sm:grid-cols-12 sm:items-center sm:gap-6"
              >
                <div className="flex items-center gap-3.5 min-w-0 sm:col-span-4">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-soft flex items-center justify-center">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package size={18} className="text-muted" />
                    )}
                  </div>
                  <p className="text-sm font-semibold text-heading truncate">
                    {item.productName}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs sm:col-span-2 sm:block sm:text-center">
                  <span className="text-muted sm:hidden">Unit Price</span>
                  <span className="font-semibold text-heading tabular-nums">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs sm:col-span-2 sm:block sm:text-center">
                  <span className="text-muted sm:hidden">Qty</span>
                  <span className="font-semibold text-heading tabular-nums">
                    {item.qty}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs sm:col-span-2 sm:block sm:text-center">
                  <span className="text-muted sm:hidden">BV</span>
                  <span className="font-semibold text-primary-700 tabular-nums">
                    {item.bv.toLocaleString()} BV
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs sm:col-span-2 sm:block sm:text-right">
                  <span className="text-muted sm:hidden">Subtotal</span>
                  <span className="text-sm font-semibold text-heading tabular-nums">
                    ₹{lineTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {order.notes && (
          <div className="mt-4 border-t border-border-subtle pt-4">
            <span className="text-[11px] font-medium text-muted flex items-center gap-1.5">
              <FileText size={12} />
              Order Notes
            </span>
            <p className="mt-1 text-xs text-text leading-relaxed">{order.notes}</p>
          </div>
        )}
        </Card>

        {/* Right: Separate Billing Details Card */}
        <Card padding="lg" className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-heading flex items-center gap-1.5">
              <Receipt size={15} className="text-primary" />
              <span>Billing Details</span>
            </h2>
            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-soft px-2 py-0.5 text-[11px] font-medium text-heading">
              <CreditCard size={11} className="text-muted" />
              {paymentLabel}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted">Items &amp; Quantity</span>
              <span className="font-medium text-heading tabular-nums">
                {orderItems.length} {orderItems.length === 1 ? 'item' : 'items'} · {order.qty} qty
              </span>
            </div>

            {order.paymentReference && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted shrink-0">Payment Ref</span>
                <span className="font-mono font-medium text-heading truncate">
                  {order.paymentReference}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
              <span className="text-muted">Items Subtotal</span>
              <span className="font-medium text-heading tabular-nums">
                ₹{itemsSubtotal.toLocaleString('en-IN')}
              </span>
            </div>

            {discountAmount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-muted">Discount</span>
                <span className="font-medium text-emerald-700 tabular-nums">
                  -₹{discountAmount.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-muted">BV Credited</span>
              <span className="font-semibold text-primary-700 tabular-nums">
                +{order.bv.toLocaleString()} BV
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-primary-200 bg-primary-50/70 px-3.5 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-700">
              Total Amount
            </span>
            <span className="text-lg font-bold text-primary-700 tabular-nums">
              ₹{order.amount.toLocaleString('en-IN')}
            </span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="lg">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-heading flex items-center gap-1.5">
              <UserCheck size={15} className="text-primary" />
              Placed By (Agent)
            </h2>
            {agent?.designation && (
              <span className="rounded-md border border-secondary-200 bg-secondary-50 px-2 py-0.5 text-[11px] font-semibold text-secondary-700">
                {agent.designation}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Agent ID</span>
              <span className="mt-1 font-mono text-sm font-bold text-primary block">
                {order.agentId}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Agent Name</span>
              <span className="mt-1 font-medium text-heading block">{order.agentName}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Phone size={12} />
                Phone
              </span>
              <span className="mt-1 font-medium text-heading block">
                {agent?.phone || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Mail size={12} />
                Email
              </span>
              <span className="mt-1 font-medium text-heading break-all block">
                {agent?.email || '—'}
              </span>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-heading flex items-center gap-1.5">
              <User size={15} className="text-primary" />
              Ordered For (Customer)
            </h2>
            {customer && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${customer.status === 'Active'
                  ? 'bg-primary-50 text-primary-700 border-primary-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
              >
                {customer.status}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">User ID</span>
              <span className="mt-1 font-mono text-sm font-bold text-primary block">
                {order.orderedForId}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Customer Name</span>
              <span className="mt-1 font-medium text-heading block">{order.orderedForName}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Phone size={12} />
                Phone
              </span>
              <span className="mt-1 font-medium text-heading block">
                {customer?.phone || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor</span>
              <span className="mt-1 font-mono font-semibold text-primary block">
                {customer?.sponsorId || '—'}
              </span>
              <span className="text-xs text-muted block">{customer?.sponsorName || ''}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <MapPin size={12} />
                Delivery Address
              </span>
              <span className="mt-1 font-medium text-heading block">
                {customer?.address || '—'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        title="Delete Order"
        message={`Are you sure you want to delete order ${order.id}?`}
        onConfirm={confirmDeleteOrder}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  )
}
