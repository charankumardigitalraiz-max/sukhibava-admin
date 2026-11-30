import React from 'react'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Landmark,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  IndianRupee,
  Users,
  Percent,
} from 'lucide-react'
import { networkMembersList, productOrdersList } from '../data/mockData'
import type { AgentPartner, NetworkMember, ProductOrder } from '../types/dashboard'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Avatar } from '../components/common/Avatar'
import { DataTable, type Column } from '../components/common/DataTable'

interface PartnerDetailsPageProps {
  partner: AgentPartner
  onBack: () => void
  onEdit: (partner: AgentPartner) => void
  onRemove: (partner: AgentPartner) => void
}

export const PartnerDetailsPage: React.FC<PartnerDetailsPageProps> = ({
  partner,
  onBack,
  onEdit,
  onRemove,
}) => {
  const linkedUser = networkMembersList.find((u) => u.id === partner.userId)
  const referredMembers = networkMembersList.filter((m) => m.sponsorId === partner.userId)
  const partnerOrders = productOrdersList.filter((o) => o.partnerId === partner.agentId)
  const totalOrderValue = partnerOrders.reduce((sum, o) => sum + o.amount, 0)

  const statusStyle =
    partner.status === 'Active'
      ? 'bg-primary-50 text-primary-700 border-primary-200'
      : 'bg-rose-50 text-rose-700 border-rose-200'

  const summaryMetrics = [
    {
      id: 'orders_placed',
      label: 'Orders Placed',
      value: partnerOrders.length.toLocaleString(),
      hint: 'Partner order count',
      icon: ShoppingBag,
      iconBg: 'bg-primary-50 text-primary-700',
    },
    {
      id: 'order_value',
      label: 'Total Order Value',
      value: `₹${totalOrderValue.toLocaleString('en-IN')}`,
      hint: 'Across all placed orders',
      icon: IndianRupee,
      iconBg: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'referred_members',
      label: 'Referred Members',
      value: referredMembers.length.toLocaleString(),
      hint: `${partner.totalMembers} total network`,
      icon: Users,
      iconBg: 'bg-sky-50 text-sky-700',
    },
    {
      id: 'commission_rate',
      label: 'Commission Rate',
      value: `${partner.directCommission}% / ${partner.referralCommission}%`,
      hint: `${partner.designation} (Direct / Ref)`,
      icon: Percent,
      iconBg: 'bg-secondary-50 text-secondary-700',
    },
  ]

  const memberColumns: Column<NetworkMember>[] = [
    {
      key: 'id',
      header: 'User ID',
      sortable: true,
      render: (m) => (
        <span className="font-mono text-xs font-semibold text-primary">{m.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Member Name',
      sortable: true,
      render: (m) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={m.name} size="sm" />
          <div>
            <div className="text-sm font-medium text-heading">{m.name}</div>
            <div className="text-[11px] text-muted">{m.email || '—'}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (m) => (
        <span className="text-xs font-medium text-text tabular-nums">{m.phone || '—'}</span>
      ),
    },
    {
      key: 'personalBV',
      header: 'Personal BV',
      align: 'right',
      sortable: true,
      render: (m) => (
        <span className="text-[13px] font-semibold text-primary-700 tabular-nums">
          {m.personalBV.toLocaleString()} BV
        </span>
      ),
    },
    {
      key: 'joinDate',
      header: 'Join Date',
      sortable: true,
      render: (m) => (
        <span className="text-xs text-muted tabular-nums">{m.joinDate}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      render: (m) => {
        const badgeStyle =
          m.status === 'Active'
            ? 'bg-primary-50 text-primary-700 border-primary-200'
            : m.status === 'Grace Period'
              ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeStyle}`}
          >
            {m.status}
          </span>
        )
      },
    },
  ]

  const orderColumns: Column<ProductOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      sortable: true,
      className: 'min-w-[110px] whitespace-nowrap',
      render: (o) => (
        <span className="font-mono text-xs font-semibold text-heading whitespace-nowrap">
          {o.id}
        </span>
      ),
    },
    {
      key: 'orderedForName',
      header: 'Ordered For (User)',
      sortable: true,
      render: (o) => (
        <div>
          <div className="font-mono text-xs font-semibold text-primary">{o.orderedForId}</div>
          <div className="text-[11px] text-muted">{o.orderedForName}</div>
        </div>
      ),
    },
    {
      key: 'productName',
      header: 'Product',
      sortable: true,
      render: (o) => (
        <span className="text-[13px] font-medium text-heading">{o.productName}</span>
      ),
    },
    {
      key: 'qty',
      header: 'Qty',
      align: 'center',
      sortable: true,
      render: (o) => (
        <span className="text-[13px] font-medium text-heading tabular-nums">{o.qty}</span>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Payment',
      sortable: true,
      render: (o) => (
        <span className="text-[13px] text-text">
          {o.paymentMethod === 'Cash' ? 'COD' : o.paymentMethod}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortable: true,
      render: (o) => (
        <span className="text-[13px] font-semibold text-heading tabular-nums">
          ₹{o.amount.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'orderDate',
      header: 'Order Date',
      sortable: true,
      render: (o) => (
        <span className="text-[13px] text-muted tabular-nums">{o.orderDate}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      render: (o) => {
        const orderStyle =
          o.status === 'Completed'
            ? 'bg-primary-50 text-primary-700 border-primary-200'
            : o.status === 'Pending'
              ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${orderStyle}`}
          >
            {o.status}
          </span>
        )
      },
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

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            icon={<Pencil size={14} />}
            onClick={() => onEdit(partner)}
          >
            Edit Partner
          </Button>
          <button
            type="button"
            onClick={() => onRemove(partner)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
          >
            <Trash2 size={14} />
            <span>Remove Partner</span>
          </button>
        </div>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-border-subtle sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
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
            <h2 className="text-sm font-semibold text-heading">Profile Details</h2>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyle}`}
            >
              {partner.status}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Partner ID</span>
              <span className="mt-1 font-mono text-sm font-bold text-primary block">
                {partner.agentId}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Linked User ID</span>
              <span className="mt-1 font-mono font-medium text-heading block">
                {partner.userId}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Full Name</span>
              <span className="mt-1 font-medium text-heading block">{partner.name}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Designation</span>
              <span className="mt-1 inline-flex items-center rounded-md border border-secondary-200 bg-secondary-50 px-2 py-0.5 text-xs font-semibold text-secondary-700">
                {partner.designation} ({partner.directCommission}% / {partner.referralCommission}%)
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Phone size={12} />
                Phone
              </span>
              <span className="mt-1 font-medium text-heading block">{partner.phone || '—'}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Mail size={12} />
                Email
              </span>
              <span className="mt-1 font-medium text-heading break-all block">
                {partner.email || linkedUser?.email || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Calendar size={12} />
                Partner Since
              </span>
              <span className="mt-1 font-medium text-heading tabular-nums block">
                {partner.agentDate}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor</span>
              <span className="mt-1 font-mono font-semibold text-primary block">
                {partner.sponsorId}
              </span>
              <span className="text-xs text-muted block">{partner.sponsorName}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <MapPin size={12} />
                Address
              </span>
              <span className="mt-1 font-medium text-heading block">
                {partner.address || linkedUser?.address || '—'}
              </span>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-heading flex items-center gap-1.5">
              <Landmark size={15} className="text-primary" />
              Bank &amp; KYC Details
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-700">
              <ShieldCheck size={12} />
              Verified
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Bank Name</span>
              <span className="mt-1 font-medium text-heading block">
                {partner.bankName || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Account Holder</span>
              <span className="mt-1 font-medium text-heading block">
                {partner.accountHolder || partner.name}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <CreditCard size={12} />
                Account Number
              </span>
              <span className="mt-1 font-mono font-medium text-heading block">
                {partner.accountNumber || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">IFSC Code</span>
              <span className="mt-1 font-mono font-semibold text-heading block">
                {partner.ifscCode || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">UPI ID</span>
              <span className="mt-1 font-mono font-medium text-primary block">
                {partner.upiId || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">PAN Number</span>
              <span className="mt-1 font-mono font-semibold text-heading block">
                {partner.panNumber || '—'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-heading">Referred Members</h2>
          <p className="text-xs text-muted mt-0.5">
            Users &amp; partners sponsored by {partner.name} ({partner.userId})
          </p>
        </div>

        <DataTable
          data={referredMembers}
          columns={memberColumns}
          keyExtractor={(m) => m.id}
          searchPlaceholder="Search referred members by ID, name, or phone..."
          searchKeys={['id', 'name', 'phone', 'email']}
          filterTabs={[
            { label: 'All Members', filterFn: () => true },
            { label: 'Active', filterFn: (m) => m.status === 'Active' },
            { label: 'Inactive', filterFn: (m) => m.status === 'Inactive' },
          ]}
        />
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-heading">Orders Placed by Partner</h2>
          <p className="text-xs text-muted mt-0.5">
            Orders placed from {partner.name}&apos;s partner dashboard ({partner.agentId})
          </p>
        </div>

        <DataTable
          data={partnerOrders}
          columns={orderColumns}
          keyExtractor={(o) => o.id}
          searchPlaceholder="Search orders by ID, product, or customer..."
          searchKeys={['id', 'productName', 'orderedForId', 'orderedForName', 'paymentMethod']}
          filterTabs={[
            { label: 'All Orders', filterFn: () => true },
            { label: 'Completed', filterFn: (o) => o.status === 'Completed' },
            { label: 'Pending', filterFn: (o) => o.status === 'Pending' },
          ]}
        />
      </div>
    </div>
  )
}
