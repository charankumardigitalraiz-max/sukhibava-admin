import React from 'react'
import {
  ArrowLeft,
  Trash2,
  UserCheck,
  User,
  MapPin,
  Phone,
  Mail,
  Package,
} from 'lucide-react'
import { agentsPartnersList, networkMembersList, productsList } from '../data/mockData'
import type { OrderLineItem, ProductOrder } from '../types/dashboard'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'

interface OrderDetailsPageProps {
  order: ProductOrder
  onBack: () => void
  onUpdateStatus: (orderId: string, nextStatus: ProductOrder['status']) => void
  onDelete: (order: ProductOrder) => void
}

export const OrderDetailsPage: React.FC<OrderDetailsPageProps> = ({
  order,
  onBack,
  onUpdateStatus,
  onDelete,
}) => {
  const partner = agentsPartnersList.find((a) => a.agentId === order.partnerId)
  const customer = networkMembersList.find((u) => u.id === order.orderedForId)
  const fallbackProduct = productsList.find((p) => p.name === order.productName)
  const orderItems: OrderLineItem[] =
    order.items && order.items.length > 0
      ? order.items
      : [
        {
          productId: fallbackProduct?.id || 'PRD',
          productName: order.productName,
          category: fallbackProduct?.category,
          image: fallbackProduct?.image,
          qty: order.qty,
          price: order.qty > 0 ? Math.round(order.amount / order.qty) : order.amount,
          bv: order.bv,
        },
      ]

  const paymentLabel = order.paymentMethod === 'Cash' ? 'COD' : order.paymentMethod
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
          onClick={onBack}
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
                onUpdateStatus(order.id, e.target.value as ProductOrder['status'])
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
            onClick={() => onDelete(order)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
          >
            <Trash2 size={14} />
            <span>Delete Order</span>
          </button>
        </div>
      </div>

      <Card padding="lg">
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
            const matchedProduct = productsList.find(
              (p) => p.id === item.productId || p.name === item.productName
            )
            const imgSrc = item.image || matchedProduct?.image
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

        <div className="mt-2 grid grid-cols-2 gap-4 border-t border-border-subtle pt-4 sm:grid-cols-4 text-sm">
          <div>
            <span className="text-xs font-medium text-muted block">Total Items</span>
            <span className="mt-1 font-semibold text-heading tabular-nums block">
              {orderItems.length} ({order.qty} qty)
            </span>
          </div>
          <div>
            <span className="text-xs font-medium text-muted block">Payment Method</span>
            <span className="mt-1 font-medium text-heading block">{paymentLabel}</span>
          </div>
          <div>
            <span className="text-xs font-medium text-muted block">BV Credited</span>
            <span className="mt-1 font-semibold text-primary-700 tabular-nums block">
              {order.bv.toLocaleString()} BV
            </span>
          </div>
          <div className="w-fit sm:justify-self-end rounded-lg border border-primary-200 bg-primary-50/70 px-4 py-2 text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary-700 block">
              Total Amount
            </span>
            <span className="mt-0.5 text-xl font-bold text-primary-700 tabular-nums block">
              ₹{order.amount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="lg">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-heading flex items-center gap-1.5">
              <UserCheck size={15} className="text-primary" />
              Placed By (Partner)
            </h2>
            {partner && (
              <span className="rounded-md border border-secondary-200 bg-secondary-50 px-2 py-0.5 text-[11px] font-semibold text-secondary-700">
                {partner.designation} ({partner.directCommission}% / {partner.referralCommission}%)
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Partner ID</span>
              <span className="mt-1 font-mono text-sm font-bold text-primary block">
                {order.partnerId}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Partner Name</span>
              <span className="mt-1 font-medium text-heading block">{order.partnerName}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Phone size={12} />
                Phone
              </span>
              <span className="mt-1 font-medium text-heading block">
                {partner?.phone || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Mail size={12} />
                Email
              </span>
              <span className="mt-1 font-medium text-heading break-all block">
                {partner?.email || '—'}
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
    </div>
  )
}
