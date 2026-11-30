import React from 'react'
import {
  ArrowLeft,
  Pencil,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Hash,
  TrendingUp,
  ShoppingBag,
  IndianRupee,
  UserCheck,
} from 'lucide-react'
import { productOrdersList } from '../data/mockData'
import type { NetworkMember, ProductOrder } from '../types/dashboard'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { DataTable, type Column } from '../components/common/DataTable'
import { TableActions } from '../components/common/TableActions'

interface UserDetailsPageProps {
  user: NetworkMember
  allUsers: NetworkMember[]
  onBack: () => void
  onEdit: (user: NetworkMember) => void
  onSelectUser: (user: NetworkMember) => void
  onSelectAgent?: (agentId: string) => void
  onSelectOrder?: (orderId: string) => void
}

export const UserDetailsPage: React.FC<UserDetailsPageProps> = ({
  user,
  allUsers,
  onBack,
  onEdit,
  onSelectUser,
  onSelectAgent,
  onSelectOrder,
}) => {
  const sponsorUser = allUsers.find((item) => item.id === user.sponsorId)
  const userOrders = productOrdersList.filter((order) => order.orderedForId === user.id)
  const completedOrders = userOrders.filter((order) => order.status === 'Completed').length
  const totalSpend = userOrders.reduce((sum, order) => sum + order.amount, 0)

  const statusStyle =
    user.status === 'Active'
      ? 'bg-primary-50 text-primary-700 border-primary-200'
      : user.status === 'Grace Period'
        ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
        : 'bg-rose-50 text-rose-700 border-rose-200'

  const summaryMetrics = [
    {
      id: 'total_orders',
      label: 'Total Orders',
      value: userOrders.length.toLocaleString(),
      hint: `${completedOrders} completed`,
      icon: ShoppingBag,
      iconBg: 'bg-primary-50 text-primary-700',
    },
    {
      id: 'total_spend',
      label: 'Total Spend',
      value: `₹${totalSpend.toLocaleString('en-IN')}`,
      hint: 'Lifetime purchases',
      icon: IndianRupee,
      iconBg: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'personal_bv',
      label: 'Personal BV',
      value: `${user.personalBV.toLocaleString()} BV`,
      hint: 'Self business volume',
      icon: TrendingUp,
      iconBg: 'bg-sky-50 text-sky-700',
    },
  ]

  const orderColumns: Column<ProductOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      sortable: true,
      render: (order) => (
        <span className="font-mono text-xs font-semibold text-heading">{order.id}</span>
      ),
    },
    {
      key: 'productName',
      header: 'Product',
      sortable: true,
      render: (order) => (
        <span className="text-[13px] font-medium text-heading">{order.productName}</span>
      ),
    },
    {
      key: 'qty',
      header: 'Qty',
      align: 'center',
      sortable: true,
      render: (order) => (
        <span className="text-[13px] font-medium text-heading tabular-nums">{order.qty}</span>
      ),
    },
    {
      key: 'partnerName',
      header: 'Ordered By (Partner)',
      sortable: true,
      align: 'center',
      render: (order) => (
        <div>
          {onSelectAgent ? (
            <button
              type="button"
              onClick={() => onSelectAgent(order.partnerId)}
              className="font-mono text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              {order.partnerId}
            </button>
          ) : (
            <div className="font-mono text-xs font-semibold text-primary">
              {order.partnerId}
            </div>
          )}
          <div className="text-[11px] text-muted">{order.partnerName}</div>
        </div>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Payment',
      sortable: true,
      render: (order) => (
        <span className="text-[13px] text-text">
          {order.paymentMethod === 'Cash' ? 'COD' : order.paymentMethod}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortable: true,
      render: (order) => (
        <span className="text-[13px] font-semibold text-heading tabular-nums">
          ₹{order.amount.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'orderDate',
      header: 'Order Date',
      sortable: true,
      render: (order) => (
        <span className="text-[13px] text-muted tabular-nums">{order.orderDate}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      render: (order) => {
        const orderStatusStyle =
          order.status === 'Completed'
            ? 'bg-primary-50 text-primary-700 border-primary-200'
            : order.status === 'Pending'
              ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${orderStatusStyle}`}
          >
            {order.status}
          </span>
        )
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (order) => (
        <TableActions
          onView={() => onSelectOrder?.(order.id)}
          viewTitle="View Order"
        />
      ),
    },
  ]

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between gap-4">
        <Button
          size="sm"
          variant="secondary"
          icon={<ArrowLeft size={14} />}
          onClick={onBack}
        >
          Back
        </Button>

        <Button
          size="sm"
          variant="primary"
          icon={<Pencil size={14} />}
          onClick={() => onEdit(user)}
        >
          Edit User
        </Button>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-border-subtle sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          {summaryMetrics.map((metric) => {
            const Icon = metric.icon
            return (
              <div key={metric.id} className="flex items-start justify-between p-4 sm:p-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted block">
                    {metric.label}
                  </span>
                  <span className="mt-1.5 text-xl font-semibold tracking-tight text-heading tabular-nums block">
                    {metric.value}
                  </span>
                  <span className="mt-1 text-xs text-muted block">{metric.hint}</span>
                </div>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${metric.iconBg}`}
                >
                  <Icon size={17} />
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="lg">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-heading">
              Profile Details
            </h2>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyle}`}
            >
              {user.status}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">User ID</span>
              <span className="mt-1 font-mono text-sm font-bold text-primary block">
                {user.id}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Full Name</span>
              <span className="mt-1 font-medium text-heading block">
                {user.name}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Phone size={12} />
                Phone
              </span>
              <span className="mt-1 font-medium text-heading block">
                {user.phone || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Mail size={12} />
                Email
              </span>
              <span className="mt-1 font-medium text-heading break-all block">
                {user.email || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Calendar size={12} />
                Join Date
              </span>
              <span className="mt-1 font-medium text-heading tabular-nums block">
                {user.joinDate}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Hash size={12} />
                UPI / Txn ID
              </span>
              <span className="mt-1 font-mono font-medium text-heading block">
                {user.upiTxnId || '—'}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <MapPin size={12} />
                Address
              </span>
              <span className="mt-1 font-medium text-heading block">
                {user.address || '—'}
              </span>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-heading flex items-center gap-1.5">
              <UserCheck size={15} className="text-primary" />
              Sponsor Details
            </h2>
            {sponsorUser && (
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${sponsorUser.status === 'Active'
                  ? 'bg-primary-50 text-primary-700 border-primary-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
              >
                {sponsorUser.status}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor ID</span>
              {sponsorUser ? (
                <button
                  type="button"
                  onClick={() => onSelectUser(sponsorUser)}
                  className="mt-1 font-mono text-sm font-bold text-primary hover:underline cursor-pointer"
                >
                  {user.sponsorId}
                </button>
              ) : (
                <span className="mt-1 font-mono text-sm font-bold text-primary block">
                  {user.sponsorId}
                </span>
              )}
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor Name</span>
              <span className="mt-1 font-medium text-heading block">
                {sponsorUser?.name || user.sponsorName || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor Phone</span>
              <span className="mt-1 font-medium text-heading block">
                {sponsorUser?.phone || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor Join Date</span>
              <span className="mt-1 font-medium text-heading tabular-nums block">
                {sponsorUser?.joinDate || '—'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-heading">Orders List</h2>
          <p className="text-xs text-muted mt-0.5">
            Products ordered for {user.name} ({user.id})
          </p>
        </div>

        <DataTable
          data={userOrders}
          columns={orderColumns}
          keyExtractor={(order) => order.id}
          searchPlaceholder="Search by order ID, product, or partner..."
          searchKeys={['id', 'productName', 'partnerId', 'partnerName', 'paymentMethod']}
          filterTabs={[
            { label: 'All Orders', filterFn: () => true },
            { label: 'Completed', filterFn: (order) => order.status === 'Completed' },
            { label: 'Pending', filterFn: (order) => order.status === 'Pending' },
          ]}
        />
      </div>
    </div>
  )
}
