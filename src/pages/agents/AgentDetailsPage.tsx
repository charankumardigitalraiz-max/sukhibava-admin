import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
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
} from 'lucide-react'
import { useOrders } from '../../hooks/useOrders'
import { useDeleteMember, useMember, useUsers } from '../../hooks/useUsers'
import { useToast } from '../../components/common/useToast'
import type { Agent, NetworkMember, ProductOrder } from '../../types/dashboard'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { Avatar } from '../../components/common/Avatar'
import { PageLoader } from '../../components/common/PageLoader'
import { DataTable, type Column } from '../../components/common/DataTable'

interface AgentDetailsPageProps {
  agent?: Agent
  onBack?: () => void
  onEdit?: (agent: Agent) => void
  onRemove?: (agent: Agent) => void
}

export const AgentDetailsPage: React.FC<AgentDetailsPageProps> = ({
  agent: propAgent,
  onBack,
  onEdit,
  onRemove,
}) => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const deleteMember = useDeleteMember()

  const agentId = searchParams.get('id') || undefined
  const needsFetch = !propAgent && Boolean(agentId)
  const { data: memberData, isLoading: isAgentLoading } = useMember(needsFetch ? agentId : undefined)

  const agent: Agent | null = useMemo(() => {
    if (propAgent) return propAgent
    const u = (memberData as any)?.user || memberData
    if (!u) return null
    return {
      id: u._id || u.id,
      agentId: u.referralCode || u._id || u.id,
      userId: u.referralCode || u._id || u.id,
      name: u.name || 'Unnamed Agent',
      phone: u.phone || '',
      email: u.email || '',
      address: u.address?.line1 || u.address?.city || '',
      designation: (u.designation as 'SO' | 'AO' | 'DO') || 'SO',
      directCommission: 5,
      referralCommission: 2,
      sponsorId: u.sponsorDetails?.referralCode || u.sponsor || u.referredBy || '—',
      sponsorName: u.sponsorDetails?.name || u.referredDetails?.name || 'Direct',
      agentDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—',
      totalMembers: (u.leftCount ?? 0) + (u.rightCount ?? 0),
      status: u.status === 'active' ? 'Active' : 'Inactive',
      bankName: u.bankDetails?.bankName || '',
      accountHolder: u.bankDetails?.accountHolder || '',
      accountNumber: u.bankDetails?.accountNumber || '',
      ifscCode: u.bankDetails?.ifscCode || '',
      upiId: u.bankDetails?.upiId || '',
      panNumber: u.bankDetails?.panNumber || '',
    }
  }, [propAgent, memberData])

  const handleBack = () => {
    if (onBack) return onBack()
    navigate('/agents')
  }

  const handleEdit = (target: Agent) => {
    if (onEdit) return onEdit(target)
    navigate('/agents', { state: { editAgent: target } })
  }

  const handleRemove = async (target: Agent) => {
    if (onRemove) return onRemove(target)
    try {
      await deleteMember.mutateAsync(target.id)
      toast.success(`${target.name} removed from Agents.`)
      navigate('/agents')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to remove agent')
    }
  }
  const pageSize = 7
  const [memberPage, setMemberPage] = useState(1)
  const [memberSearch, setMemberSearch] = useState('')
  const [debouncedMemberSearch, setDebouncedMemberSearch] = useState('')
  const [memberStatus, setMemberStatus] = useState('')
  const [orderPage, setOrderPage] = useState(1)
  const [orderSearch, setOrderSearch] = useState('')
  const [debouncedOrderSearch, setDebouncedOrderSearch] = useState('')
  const [orderStatus, setOrderStatus] = useState('')


  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedMemberSearch(memberSearch), 300)
    return () => window.clearTimeout(timer)
  }, [memberSearch])



  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedOrderSearch(orderSearch), 300)
    return () => window.clearTimeout(timer)
  }, [orderSearch])



  const { data: memberResponse, isFetching: isMembersFetching } = useUsers({
    sponsorId: agent?.id,
    page: memberPage,
    limit: pageSize,
    search: debouncedMemberSearch || undefined,
    status: memberStatus || undefined,
  })
  const { data: ordersResponse, isFetching: isOrdersFetching } = useOrders({
    agentId: agent?.id,
    page: orderPage,
    limit: pageSize,
    search: debouncedOrderSearch || undefined,
    status: orderStatus || undefined,
  })

  if (needsFetch && isAgentLoading) {
    return (
      <PageLoader
        title="Loading agent details"
        subtitle="Fetching agent profile, members, and orders"
      />
    )
  }

  if (!agent) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-3">
        <p className="text-sm font-medium text-heading">Agent not found</p>
        <Button size="sm" variant="secondary" onClick={handleBack}>
          Back to Agents
        </Button>
      </div>
    )
  }

  const linkedUser = agent
  const referredMembers: NetworkMember[] = (memberResponse?.data || []).map((member: any) => ({
    ...member,
    id: member._id || member.id,
    referralCode: member.referralCode || '',
    sponsorId: member.sponsorDetails?.referralCode || member.referredDetails?.referralCode || '',
    sponsorName: member.sponsorDetails?.name || member.referredDetails?.name || '',
    joinDate: member.createdAt ? new Date(member.createdAt).toLocaleDateString('en-IN') : '',
    placementLeg: member.position === 'RIGHT' ? 'Right' : 'Left',
    rank: 'Distributor',
    personalBV: Number(member.personalBV) || 0,
    teamBV: Number(member.teamBV) || 0,
    status: member.status === 'active' ? 'Active' : 'Inactive',
  }))
  const agentOrders: ProductOrder[] = ordersResponse?.items || []
  const totalOrderValue = Number(ordersResponse?.summary?.totalAmount) || 0

  const statusStyle =
    agent.status === 'Active'
      ? 'bg-primary-50 text-primary-700 border-primary-200'
      : 'bg-rose-50 text-rose-700 border-rose-200'

  const summaryMetrics = [
    {
      id: 'orders_placed',
      label: 'Orders Placed',
      value: (ordersResponse?.pagination?.total ?? 0).toLocaleString(),
      hint: 'Agent order count',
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
      value: (memberResponse?.pagination?.total ?? 0).toLocaleString(),
      hint: `${agent.totalMembers} total network`,
      icon: Users,
      iconBg: 'bg-sky-50 text-sky-700',
    },
  ]

  const memberColumns: Column<NetworkMember>[] = [
    {
      key: 'id',
      header: 'User ID',
      sortable: true,
      render: (m) => (
        <span className="font-mono text-xs font-semibold text-primary">{m.referralCode || m.id}</span>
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
          onClick={handleBack}
        >
          Back
        </Button>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            icon={<Pencil size={14} />}
            onClick={() => handleEdit(agent)}
          >
            Edit Agent
          </Button>
          <button
            type="button"
            onClick={() => handleRemove(agent)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
          >
            <Trash2 size={14} />
            <span>Remove Agent</span>
          </button>
        </div>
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
            <h2 className="text-sm font-semibold text-heading">Profile Details</h2>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyle}`}
            >
              {agent.status}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Agent ID</span>
              <span className="mt-1 font-mono text-sm font-bold text-primary block">
                {agent.agentId}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Linked User ID</span>
              <span className="mt-1 font-mono font-medium text-heading block">
                {agent.userId}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Full Name</span>
              <span className="mt-1 font-medium text-heading block">{agent.name}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Designation</span>
              <span className="mt-1 inline-flex items-center rounded-md border border-secondary-200 bg-secondary-50 px-2 py-0.5 text-xs font-semibold text-secondary-700">
                {agent.designation} ({agent.directCommission}% / {agent.referralCommission}%)
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Phone size={12} />
                Phone
              </span>
              <span className="mt-1 font-medium text-heading block">{agent.phone || '—'}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Mail size={12} />
                Email
              </span>
              <span className="mt-1 font-medium text-heading break-all block">
                {agent.email || linkedUser?.email || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <Calendar size={12} />
                Agent Since
              </span>
              <span className="mt-1 font-medium text-heading tabular-nums block">
                {agent.agentDate}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor</span>
              <span className="mt-1 font-mono font-semibold text-primary block">
                {agent.sponsorId}
              </span>
              <span className="text-xs text-muted block">{agent.sponsorName}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <MapPin size={12} />
                Address
              </span>
              <span className="mt-1 font-medium text-heading block">
                {agent.address || linkedUser?.address || '—'}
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
                {agent.bankName || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Account Holder</span>
              <span className="mt-1 font-medium text-heading block">
                {agent.accountHolder || agent.name}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted flex items-center gap-1.5">
                <CreditCard size={12} />
                Account Number
              </span>
              <span className="mt-1 font-mono font-medium text-heading block">
                {agent.accountNumber || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">IFSC Code</span>
              <span className="mt-1 font-mono font-semibold text-heading block">
                {agent.ifscCode || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">UPI ID</span>
              <span className="mt-1 font-mono font-medium text-primary block">
                {agent.upiId || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">PAN Number</span>
              <span className="mt-1 font-mono font-semibold text-heading block">
                {agent.panNumber || '—'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-heading">Referred Members</h2>
          <p className="text-xs text-muted mt-0.5">
            Users &amp; agents sponsored by {agent.name} ({agent.userId})
          </p>
        </div>

        <DataTable
          data={referredMembers}
          columns={memberColumns}
          keyExtractor={(m) => m.id}
          searchPlaceholder="Search referred members by ID, name, or phone..."
          searchKeys={['id', 'name', 'phone', 'email']}
          serverSide={{
            page: memberPage,
            pageSize,
            totalItems: memberResponse?.pagination?.total ?? 0,
            search: memberSearch,
            filter: memberStatus,
            isLoading: isMembersFetching,
            onPageChange: setMemberPage,
            onSearchChange: (value) => { setMemberPage(1); setMemberSearch(value) },
            onFilterChange: (value) => { setMemberPage(1); setMemberStatus(value) },
            filterOptions: [
              { label: 'All Members', value: '' },
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
            ],
          }}
        />
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-heading">Orders Placed by Agent</h2>
          <p className="text-xs text-muted mt-0.5">
            Orders placed from {agent.name}&apos;s agent dashboard ({agent.agentId})
          </p>
        </div>

        <DataTable
          data={agentOrders}
          columns={orderColumns}
          keyExtractor={(o) => o.id}
          searchPlaceholder="Search orders by ID, product, or customer..."
          searchKeys={['id', 'productName', 'orderedForId', 'orderedForName', 'paymentMethod']}
          serverSide={{
            page: orderPage,
            pageSize,
            totalItems: ordersResponse?.pagination?.total ?? 0,
            search: orderSearch,
            filter: orderStatus,
            isLoading: isOrdersFetching,
            onPageChange: setOrderPage,
            onSearchChange: (value) => { setOrderPage(1); setOrderSearch(value) },
            onFilterChange: (value) => { setOrderPage(1); setOrderStatus(value) },
            filterOptions: [
              { label: 'All Orders', value: '' },
              { label: 'Completed', value: 'Completed' },
              { label: 'Pending', value: 'Pending' },
              { label: 'Cancelled', value: 'Cancelled' },
            ],
          }}
        />
      </div>
    </div>
  )
}
