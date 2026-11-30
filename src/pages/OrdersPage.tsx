import React, { useState } from 'react'
import {
  ShoppingBag,
  Plus,
  IndianRupee,
  TrendingUp,
  Clock,
  ArrowLeft,
  Trash2,
  X,
} from 'lucide-react'
import {
  productOrdersList,
  agentsPartnersList,
  networkMembersList,
  productsList,
} from '../data/mockData'
import type { ProductOrder } from '../types/dashboard'
import { DataTable, type Column } from '../components/common/DataTable'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { StatCardGrid, type StatItem } from '../components/common/StatCard'
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal'
import { TableActions } from '../components/common/TableActions'

interface OrdersPageProps {
  initialOrderId?: string | null
  onClearInitialOrder?: () => void
}

export const OrdersPage: React.FC<OrdersPageProps> = ({
  initialOrderId,
  onClearInitialOrder,
}) => {
  const [orders, setOrders] = useState<ProductOrder[]>(productOrdersList)
  const [selectedOrder, setSelectedOrder] = useState<ProductOrder | null>(() =>
    initialOrderId
      ? productOrdersList.find((o) => o.id === initialOrderId) ?? null
      : null
  )
  const [orderToDelete, setOrderToDelete] = useState<ProductOrder | null>(null)
  const [isPlaceOrderOpen, setIsPlaceOrderOpen] = useState(false)

  // Place Order form state
  const [partnerId, setPartnerId] = useState(agentsPartnersList[0]?.agentId || 'AG260201')
  const [orderForType, setOrderForType] = useState<'self' | 'user'>('user')
  const [targetUserId, setTargetUserId] = useState(networkMembersList[2]?.id || 'SB260103')
  const [productId, setProductId] = useState(productsList[0]?.id || 'PRD-101')
  const [qty, setQty] = useState('1')
  const [paymentMethod, setPaymentMethod] = useState<ProductOrder['paymentMethod']>('Wallet')

  const selectedProductObj = productsList.find((p) => p.id === productId) || productsList[0]
  const parsedQty = Math.max(1, Number(qty) || 1)
  const computedAmount = (selectedProductObj?.price || 0) * parsedQty
  const computedBV = (selectedProductObj?.bv || 0) * parsedQty

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault()
    const partner = agentsPartnersList.find((a) => a.agentId === partnerId) || agentsPartnersList[0]
    const targetUser =
      orderForType === 'self'
        ? { id: partner.userId, name: `${partner.name} (Self)` }
        : networkMembersList.find((u) => u.id === targetUserId) || networkMembersList[0]

    const created: ProductOrder = {
      id: `ORD-${5012 + orders.length}`,
      partnerId: partner.agentId,
      partnerName: partner.name,
      orderedForId: targetUser.id,
      orderedForName: targetUser.name,
      productName: selectedProductObj.name,
      qty: parsedQty,
      amount: computedAmount,
      bv: computedBV,
      paymentMethod,
      orderDate: '30 Nov 2026',
      status: paymentMethod === 'Wallet' ? 'Completed' : 'Pending',
    }
    setOrders([created, ...orders])
    setQty('1')
    setIsPlaceOrderOpen(false)
  }

  const confirmDelete = () => {
    if (!orderToDelete) return
    setOrders((prev) => prev.filter((o) => o.id !== orderToDelete.id))
    if (selectedOrder?.id === orderToDelete.id) {
      setSelectedOrder(null)
    }
    setOrderToDelete(null)
  }

  const totalAmount = orders.reduce((s, o) => s + o.amount, 0)
  const totalBV = orders.reduce((s, o) => s + o.bv, 0)

  const stats: StatItem[] = [
    {
      id: 'total_orders',
      title: 'Total Orders',
      value: orders.length,
      icon: ShoppingBag,
      color: 'primary',
    },
    {
      id: 'order_value',
      title: 'Total Order Value',
      value: `₹${totalAmount.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'emerald',
    },
    {
      id: 'order_bv',
      title: 'BV Generated',
      value: `${totalBV.toLocaleString()} BV`,
      icon: TrendingUp,
      color: 'sky',
    },
    {
      id: 'pending_orders',
      title: 'Pending Verification',
      value: orders.filter((o) => o.status === 'Pending').length,
      icon: Clock,
      color: 'amber',
    },
  ]

  const columns: Column<ProductOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      sortable: true,
      className: 'min-w-[110px] whitespace-nowrap',
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-heading whitespace-nowrap">
          {item.id}
        </span>
      ),
    },
    {
      key: 'partnerName',
      header: 'Partner (Placed By)',
      sortable: true,
      render: (item) => (
        <div>
          <div className="text-sm font-medium text-heading">{item.partnerName}</div>
          <div className="text-xs font-mono text-primary font-semibold">{item.partnerId}</div>
        </div>
      ),
    },
    {
      key: 'orderedForName',
      header: 'Ordered For',
      sortable: true,
      render: (item) => (
        <div>
          <div className="text-sm font-medium text-heading">{item.orderedForName}</div>
          <div className="text-xs font-mono text-muted">{item.orderedForId}</div>
        </div>
      ),
    },
    {
      key: 'productName',
      header: 'Product',
      render: (item) => (
        <div>
          <div className="text-sm font-medium text-text">{item.productName}</div>
          <div className="text-xs text-muted">Qty: {item.qty}</div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount & BV',
      sortable: true,
      render: (item) => (
        <div>
          <div className="text-sm font-semibold text-heading tabular-nums">
            ₹{item.amount.toLocaleString('en-IN')}
          </div>
          <div className="text-xs font-semibold text-primary-700 tabular-nums">
            {item.bv.toLocaleString()} BV
          </div>
        </div>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Payment',
      render: (item) => {
        const payStyles: Record<string, string> = {
          Wallet: 'border-primary-200 bg-primary-50 text-primary-700',
          'UPI / IMPS': 'border-secondary-200 bg-secondary-50 text-secondary-700',
          Cash: 'border-sky-200 bg-sky-50 text-sky-700',
        }
        return (
          <span
            className={`inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${
              payStyles[item.paymentMethod] || 'border-border bg-surface-soft text-muted'
            }`}
          >
            {item.paymentMethod}
          </span>
        )
      },
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (item) => {
        const style =
          item.status === 'Completed'
            ? 'bg-primary-50 text-primary-700 border-primary-200'
            : item.status === 'Pending'
              ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
        return (
          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style}`}>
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
          onView={() => setSelectedOrder(item)}
          onDelete={() => setOrderToDelete(item)}
          viewTitle="View Order"
          deleteTitle="Delete Order"
        />
      ),
    },
  ]

  if (selectedOrder) {
    return (
      <div className="space-y-6 animate-fade-up">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="secondary"
              icon={<ArrowLeft size={14} />}
              onClick={() => {
                setSelectedOrder(null)
                onClearInitialOrder?.()
              }}
            >
              Back
            </Button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-heading">
                Order Details · {selectedOrder.id}
              </h1>
              <p className="text-xs text-muted">
                Placed by {selectedOrder.partnerName} ({selectedOrder.partnerId})
              </p>
            </div>
          </div>

          <button
            onClick={() => setOrderToDelete(selectedOrder)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors self-start sm:self-auto"
          >
            <Trash2 size={14} />
            <span>Delete Order</span>
          </button>
        </div>

        <Card padding="lg">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Partner (Placed By)</span>
              <span className="mt-1 font-semibold text-heading block">
                {selectedOrder.partnerName} ({selectedOrder.partnerId})
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Ordered For</span>
              <span className="mt-1 font-semibold text-heading block">
                {selectedOrder.orderedForName} ({selectedOrder.orderedForId})
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Order Date</span>
              <span className="mt-1 font-medium text-heading block">{selectedOrder.orderDate}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Product</span>
              <span className="mt-1 font-medium text-heading block">
                {selectedOrder.productName} × {selectedOrder.qty}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Amount</span>
              <span className="mt-1 font-semibold text-heading tabular-nums block">
                ₹{selectedOrder.amount.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">BV Credited</span>
              <span className="mt-1 font-semibold text-primary-700 tabular-nums block">
                {selectedOrder.bv.toLocaleString()} BV
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Payment Method</span>
              <span className="mt-1 font-medium text-heading block">{selectedOrder.paymentMethod}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Status</span>
              <span className="mt-1 font-medium text-heading block">{selectedOrder.status}</span>
            </div>
          </div>
        </Card>

        <ConfirmDeleteModal
          isOpen={Boolean(orderToDelete)}
          title="Delete Order"
          message={`Are you sure you want to delete order ${orderToDelete?.id}?`}
          onConfirm={confirmDelete}
          onCancel={() => setOrderToDelete(null)}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Product Orders
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Track partner self-orders and orders placed for other users
          </p>
        </div>

        <Button
          size="sm"
          variant="primary"
          icon={<Plus size={14} />}
          onClick={() => setIsPlaceOrderOpen(true)}
        >
          Place Order
        </Button>
      </div>

      <StatCardGrid stats={stats} columns={4} />

      <DataTable
        data={orders}
        columns={columns}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search by Order ID, partner, user ID, or product..."
        searchKeys={['id', 'partnerName', 'partnerId', 'orderedForName', 'orderedForId', 'productName']}
        filterTabs={[
          { label: 'All Orders', filterFn: () => true },
          { label: 'Completed', filterFn: (item) => item.status === 'Completed' },
          { label: 'Pending', filterFn: (item) => item.status === 'Pending' },
        ]}
      />

      {/* Place Order Modal (Partner orders for Self or Another User) */}
      {isPlaceOrderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={handlePlaceOrder}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-base font-semibold text-heading">Place Product Order</h3>
              <button
                type="button"
                onClick={() => setIsPlaceOrderOpen(false)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <div>
                <label className="block text-muted mb-1 font-medium">Partner Account (Placed By)</label>
                <select
                  value={partnerId}
                  onChange={(e) => setPartnerId(e.target.value)}
                  className="input-field"
                >
                  {agentsPartnersList.map((a) => (
                    <option key={a.id} value={a.agentId}>
                      {a.agentId} — {a.name} ({a.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-muted mb-1 font-medium">Order For</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderForType('self')}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      orderForType === 'self'
                        ? 'border-primary bg-primary-50 text-primary-700'
                        : 'border-border bg-surface text-muted'
                    }`}
                  >
                    Self (Partner Account)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderForType('user')}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      orderForType === 'user'
                        ? 'border-primary bg-primary-50 text-primary-700'
                        : 'border-border bg-surface text-muted'
                    }`}
                  >
                    Another User
                  </button>
                </div>
              </div>

              {orderForType === 'user' && (
                <div>
                  <label className="block text-muted mb-1 font-medium">Target User ID</label>
                  <select
                    value={targetUserId}
                    onChange={(e) => setTargetUserId(e.target.value)}
                    className="input-field"
                  >
                    {networkMembersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.id} — {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-muted mb-1 font-medium">Product</label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="input-field"
                >
                  {productsList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (₹{p.price.toLocaleString('en-IN')} · {p.bv} BV)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted mb-1 font-medium">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1 font-medium">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as ProductOrder['paymentMethod'])}
                    className="input-field"
                  >
                    <option value="Wallet">Wallet</option>
                    <option value="UPI / IMPS">UPI / IMPS</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              <div className="rounded-lg border border-primary-200 bg-primary-50 p-3 flex items-center justify-between">
                <span className="font-medium text-primary-800">Calculated Total</span>
                <span className="font-semibold text-primary-800 tabular-nums">
                  ₹{computedAmount.toLocaleString('en-IN')} · {computedBV.toLocaleString()} BV
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsPlaceOrderOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                Confirm Order
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(orderToDelete)}
        title="Delete Order"
        message={`Are you sure you want to delete order ${orderToDelete?.id}?`}
        onConfirm={confirmDelete}
        onCancel={() => setOrderToDelete(null)}
      />
    </div>
  )
}
