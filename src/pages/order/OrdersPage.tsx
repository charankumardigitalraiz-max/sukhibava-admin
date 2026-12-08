import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShoppingBag,
  IndianRupee,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react'
import type { ProductOrder } from '../../types/dashboard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal'
import { TableActions } from '../../components/common/TableActions'
import { useToast } from '../../components/common/useToast'
import { useDeleteOrder, useOrders } from '../../hooks/useOrders'

interface OrdersPageProps {
  initialOrderId?: string | null
  onClearInitialOrder?: () => void
}

export const OrdersPage: React.FC<OrdersPageProps> = ({
  initialOrderId: _initialOrderId,
  onClearInitialOrder: _onClearInitialOrder,
}) => {
  const toast = useToast()
  const navigate = useNavigate()
  const pageSize = 7
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300)
    return () => window.clearTimeout(timer)
  }, [search])
  const { data: ordersResponse, isFetching: isOrdersFetching } = useOrders({
    page,
    limit: pageSize,
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
  })
  const orders: ProductOrder[] = ordersResponse?.items || []
  const deleteOrder = useDeleteOrder()
  const [orderToDelete, setOrderToDelete] = useState<ProductOrder | null>(null)

  const confirmDelete = async () => {
    if (!orderToDelete) return
    try {
      await deleteOrder.mutateAsync(orderToDelete.dbId || orderToDelete.id)
      toast.success('Order deleted')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to delete order')
    } finally {
      setOrderToDelete(null)
    }
  }

  const stats: StatItem[] = [
    {
      id: 'total_orders',
      title: 'Total Orders',
      value: ordersResponse?.summary?.total ?? 0,
      icon: ShoppingBag,
      color: 'primary',
    },
    {
      id: 'order_value',
      title: 'Total Orders Value',
      value: `₹${(ordersResponse?.summary?.totalAmount ?? 0).toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'emerald',
    },
    {
      id: 'order_bv',
      title: 'BV Generated',
      value: `${(ordersResponse?.summary?.totalBV ?? 0).toLocaleString()}`,
      icon: TrendingUp,
      color: 'sky',
    },
    {
      id: 'completed_orders',
      title: 'Completed Orders',
      value: ordersResponse?.summary?.completed ?? 0,
      icon: CheckCircle2,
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
      key: 'agentName',
      header: 'Agent (Placed By)',
      sortable: true,
      render: (item) => (
        <div>
          <div className="text-sm font-medium text-heading">{item.agentName}</div>
          <div className="text-xs font-mono text-primary font-semibold">{item.agentId}</div>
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
            className={`inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${payStyles[item.paymentMethod] || 'border-border bg-surface-soft text-muted'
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
          onView={() => navigate(`/orders/details?id=${item.dbId || item.id}`)}
          onDelete={() => setOrderToDelete(item)}
          viewTitle="View Order"
          deleteTitle="Delete Order"
        />
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Product Orders
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Track agent self-orders and orders placed for other users
          </p>
        </div>
      </div>

      <StatCardGrid stats={stats} columns={4} />

      <DataTable
        data={orders}
        columns={columns}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search by Order ID, agent, user ID, or product..."
        searchKeys={['id', 'agentName', 'agentId', 'orderedForName', 'orderedForId', 'productName']}
        serverSide={{
          page,
          pageSize,
          totalItems: ordersResponse?.pagination?.total ?? 0,
          search,
          filter: statusFilter,
          isLoading: isOrdersFetching,
          onPageChange: setPage,
          onSearchChange: (value) => { setPage(1); setSearch(value) },
          onFilterChange: (value) => { setPage(1); setStatusFilter(value) },
          filterOptions: [
            { label: 'All Orders', value: '' },
            { label: 'Completed', value: 'Completed' },
            { label: 'Pending', value: 'Pending' },
            { label: 'Cancelled', value: 'Cancelled' },
          ],
        }}
      />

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
