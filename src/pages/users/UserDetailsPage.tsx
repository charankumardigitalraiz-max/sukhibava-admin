import React, { useEffect, useState } from 'react'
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
import type { NetworkMember, ProductOrder } from '../../types/dashboard'
import { useOrders } from '../../hooks/useOrders'
import { useMember } from '../../hooks/useUsers'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { DataTable, type Column } from '../../components/common/DataTable'
import { TableActions } from '../../components/common/TableActions'
import { formatCurrency } from '../../utils/formatters'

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
  const { data: memberResult, isLoading: memberLoading, isError: memberError } = useMember(user.id)
  const member = memberResult?.user
  const referredBy = member?.referredDetails || (typeof member?.referredBy === 'object' ? member.referredBy : null)
  const displayUser: NetworkMember = member ? {
    ...user,
    id: member._id || user.id,
    referralCode: member.referralCode || user.referralCode,
    name: member.name || user.name,
    phone: member.phone || '',
    email: member.email || '',
    address: [member.address?.line1, member.address?.line2, member.address?.city, member.address?.state, member.address?.zip].filter(Boolean).join(', '),
    sponsorId: referredBy?.referralCode || referredBy?._id || '',
    sponsorDbId: referredBy?._id || '',
    sponsorName: referredBy?.name || 'Direct',
    sponsorPhone: referredBy?.phone || '',
    sponsorJoinDate: referredBy?.createdAt ? new Date(referredBy.createdAt).toLocaleDateString('en-IN') : '',
    joinDate: member.createdAt ? new Date(member.createdAt).toLocaleDateString('en-IN') : user.joinDate,
    placementLeg: member.position === 'RIGHT' ? 'Right' : 'Left',
    personalBV: Number(member.personalBV) || 0,
    teamBV: Number(member.personalBV) || 0,
    downlineCount: Number(member.leftCount || 0) + Number(member.rightCount || 0),
    upiTxnId: member.upiTransactionReference || member.bankDetails?.upiTxnId || '',
    status: member.status === 'active' ? 'Active' : member.status === 'blocked' ? 'Inactive' : 'Grace Period',
  } : user
  const sponsorUser = allUsers.find((item) => item.id === displayUser.sponsorDbId || item.referralCode === displayUser.sponsorId)
  const ordersPageSize = 7
  const [ordersPage, setOrdersPage] = useState(1)
  const [ordersSearch, setOrdersSearch] = useState('')
  const [debouncedOrdersSearch, setDebouncedOrdersSearch] = useState('')
  const [ordersStatus, setOrdersStatus] = useState('')
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedOrdersSearch(ordersSearch), 300)
    return () => window.clearTimeout(timer)
  }, [ordersSearch])
  const { data: ordersResult, isLoading: ordersLoading, isError: ordersError } = useOrders({
    customerId: user.id,
    page: ordersPage,
    limit: ordersPageSize,
    search: debouncedOrdersSearch || undefined,
    status: ordersStatus || undefined,
  })
  const userOrders = ordersResult?.items ?? []
  const completedOrders = ordersResult?.summary?.completed ?? 0
  const totalSpend = ordersResult?.summary?.totalAmount ?? 0

  if (memberLoading) return <Card padding="lg"><p className="text-sm text-muted">Loading user details...</p></Card>
  if (memberError) return <Card padding="lg"><p className="text-sm text-rose-600">Could not load full user details.</p></Card>

  const statusStyle =
    displayUser.status === 'Active'
      ? 'bg-primary-50 text-primary-700 border-primary-200'
      : displayUser.status === 'Grace Period'
        ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
        : 'bg-rose-50 text-rose-700 border-rose-200'

  const summaryMetrics = [
    {
      id: 'total_orders',
      label: 'Total Orders',
      value: (ordersResult?.pagination?.total ?? 0).toLocaleString(),
      hint: `${completedOrders} completed`,
      icon: ShoppingBag,
      iconBg: 'bg-primary-50 text-primary-700',
    },
    {
      id: 'total_spend',
      label: 'Total Spend',
      value: formatCurrency(totalSpend),
      hint: 'Lifetime purchases',
      icon: IndianRupee,
      iconBg: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'personal_bv',
      label: 'Personal BV',
      value: `${displayUser.personalBV.toLocaleString()} BV`,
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
      key: 'agentName',
      header: 'Ordered By (Agent)',
      sortable: true,
      align: 'center',
      render: (order) => (
        <div>
          {onSelectAgent ? (
            <button
              type="button"
              onClick={() => onSelectAgent(order.agentId)}
              className="font-mono text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              {order.agentId}
            </button>
          ) : (
            <div className="font-mono text-xs font-semibold text-primary">
              {order.agentId}
            </div>
          )}
          <div className="text-[11px] text-muted">{order.agentName}</div>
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
          {formatCurrency(order.amount)}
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
          onClick={() => onEdit(displayUser)}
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
              {displayUser.status}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">User ID</span>
              <span className="mt-1 font-mono text-sm font-bold text-primary block">
                {displayUser.referralCode || displayUser.id}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Full Name</span>
              <span className="mt-1 font-medium text-heading block">
                {displayUser.name}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Phone size={12} />
                Phone
              </span>
              <span className="mt-1 font-medium text-heading block">
                {displayUser.phone || 'Not provided'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Mail size={12} />
                Email
              </span>
              <span className="mt-1 font-medium text-heading break-all block">
                {displayUser.email || 'Not provided'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Calendar size={12} />
                Join Date
              </span>
              <span className="mt-1 font-medium text-heading tabular-nums block">
                {displayUser.joinDate}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Hash size={12} />
                UPI Transaction Reference
              </span>
              <span className="mt-1 font-mono font-medium text-heading block">
                {displayUser.upiTxnId || 'Not provided'}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <MapPin size={12} />
                Address
              </span>
              <span className="mt-1 font-medium text-heading block">
                {displayUser.address || 'Not provided'}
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
                  {sponsorUser?.referralCode || referredBy?.referralCode || displayUser.sponsorId}
                </button>
              ) : (
                <span className="mt-1 font-mono text-sm font-bold text-primary block">
                  {displayUser.sponsorId}
                </span>
              )}
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor Name</span>
              <span className="mt-1 font-medium text-heading block">
                {sponsorUser?.name || referredBy?.name || displayUser.sponsorName || 'Not provided'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor Phone</span>
              <span className="mt-1 font-medium text-heading block">
                {sponsorUser?.phone || referredBy?.phone || displayUser.sponsorPhone || 'Not provided'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor Join Date</span>
              <span className="mt-1 font-medium text-heading tabular-nums block">
                {sponsorUser?.joinDate || (referredBy?.createdAt ? new Date(referredBy.createdAt).toLocaleDateString('en-IN') : '') || displayUser.sponsorJoinDate || 'Not provided'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-heading">Orders List</h2>
          <p className="text-xs text-muted mt-0.5">
            Products ordered for {displayUser.name} ({displayUser.referralCode || displayUser.id})
          </p>
        </div>

        {ordersLoading ? (
          <Card padding="lg"><p className="text-sm text-muted">Loading orders...</p></Card>
        ) : ordersError ? (
          <Card padding="lg"><p className="text-sm text-rose-600">Could not load this user's orders.</p></Card>
        ) : (
          <DataTable
            data={userOrders}
            columns={orderColumns}
            keyExtractor={(order) => order.id}
            searchPlaceholder="Search by order ID, product, or agent..."
            searchKeys={['id', 'productName', 'agentId', 'agentName', 'paymentMethod']}
            serverSide={{
              page: ordersPage,
              pageSize: ordersPageSize,
              totalItems: ordersResult?.pagination?.total ?? 0,
              search: ordersSearch,
              filter: ordersStatus,
              onPageChange: setOrdersPage,
              onSearchChange: (value) => { setOrdersPage(1); setOrdersSearch(value) },
              onFilterChange: (value) => { setOrdersPage(1); setOrdersStatus(value) },
              filterOptions: [
                { label: 'All Orders', value: '' },
                { label: 'Completed', value: 'Completed' },
                { label: 'Pending', value: 'Pending' },
                { label: 'Cancelled', value: 'Cancelled' },
              ],
            }}
          />
        )}
      </div>
    </div>
  )
}
