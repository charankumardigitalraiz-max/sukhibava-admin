import React, { useState } from 'react'
import { Download, Users, UserCheck, TrendingUp, Wallet, Trash2, ArrowLeft, Eye, ShoppingBag } from 'lucide-react'
import { useAdminDashboard } from '../../hooks/useDashboard'
import { useDeleteMember } from '../../hooks/useUsers'
import { useToast } from '../../components/common/useToast'
import { formatCurrency, formatNumber } from '../../utils/formatters'
import type { NetworkMember } from '../../types/dashboard'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { Card } from '../../components/common/Card'
import { PageLoader } from '../../components/common/PageLoader'
import { Avatar } from '../../components/common/Avatar'
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal'
import { AnalyticsChart } from '../../components/dashboard/AnalyticsChart'
import { HourlyTrafficBarChart } from '../../components/dashboard/HourlyTrafficBarChart'
import { Button } from '../../components/common/Button'

interface DashboardPageProps {
  onSelectOrder?: (orderId: string) => void
  onSelectUser?: (user: NetworkMember) => void
}

type DashboardMember = NetworkMember & { sponsorDetails?: Record<string, any> | null }

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectOrder, onSelectUser }) => {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('week')
  const { data: dashboard, isLoading, isError } = useAdminDashboard(timeRange)
  const deleteMember = useDeleteMember()
  const toast = useToast()
  const allNewUsers: DashboardMember[] = (dashboard?.newUsers || []).map((user: any) => ({
    id: user._id,
    referralCode: user.referralCode || '',
    name: user.name || 'Unnamed User',
    phone: user.phone || '',
    email: user.email || '',
    address: [user.address?.line1, user.address?.city, user.address?.state].filter(Boolean).join(', '),
    sponsorId: user.sponsorId || user.sponsorDetails?.referralCode || 'Direct',
    sponsorDbId: user.sponsorDetails?._id || '',
    sponsorName: user.sponsorName || user.sponsorDetails?.name || 'Direct',
    sponsorDetails: user.sponsorDetails || null,
    joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : '',
    placementLeg: user.position === 'RIGHT' ? 'Right' : 'Left',
    rank: 'Distributor',
    personalBV: Number(user.personalBV) || 0,
    teamBV: 0,
    status: (user.status === 'active' ? 'Active' : 'Inactive') as NetworkMember['status'],
  }))
  const latestOrders = (dashboard?.latestOrders || []).map((order: any) => ({
    id: order.orderCode || order.id,
    productName: order.productName || '',
    amount: Number(order.amount) || 0,
    status: order.status,
    orderDate: order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : '',
    agentId: order.agent?.referralCode || '',
    orderedForName: order.customer?.name || 'Unknown customer',
  }))
  const [selectedUser, setSelectedUser] = useState<NetworkMember | null>(null)
  const [userToDelete, setUserToDelete] = useState<NetworkMember | null>(null)

  const confirmDeleteUser = () => {
    if (!userToDelete) return
    deleteMember.mutate(userToDelete.id, {
      onSuccess: () => {
        toast.success('User deleted successfully')
        if (selectedUser?.id === userToDelete.id) setSelectedUser(null)
        setUserToDelete(null)
      },
      onError: (error) => toast.error(error instanceof Error ? error.message : 'Could not delete user'),
    })
  }

  const handleOpenSponsor = (sponsor: DashboardMember['sponsorDetails']) => {
    if (!sponsor) {
      toast.info('Sponsor details are unavailable')
      return
    }
    const found = allNewUsers.find((user) => user.id === sponsor._id || user.referralCode === sponsor.referralCode)
    if (found) setSelectedUser(found)
    else {
      setSelectedUser({
        id: sponsor._id,
        referralCode: sponsor.referralCode || '',
        name: sponsor.name || 'Unknown sponsor',
        phone: sponsor.phone || '',
        sponsorId: '',
        sponsorName: 'Direct',
        joinDate: sponsor.createdAt ? new Date(sponsor.createdAt).toLocaleDateString('en-IN') : '',
        placementLeg: 'Left',
        rank: 'Distributor',
        personalBV: Number(sponsor.personalBV) || 0,
        teamBV: 0,
        status: sponsor.status === 'active' ? 'Active' : 'Inactive',
      })
    }
  }

  const iconMap = {
    primary: Users,
    indigo: Users,
    emerald: UserCheck,
    sky: TrendingUp,
    amber: Wallet,
  } as const

  const colorMap: Record<keyof typeof iconMap, StatItem['color']> = {
    primary: 'primary',
    indigo: 'primary',
    emerald: 'emerald',
    sky: 'sky',
    amber: 'amber',
  }

  const metricRows: { id: string; title: string; value: string; accentColor: keyof typeof iconMap }[] = [
    { id: 'total_users', title: 'Total Users', value: isLoading ? '...' : formatNumber(dashboard?.metrics?.totalUsers || 0), accentColor: 'primary' },
    { id: 'active_agents', title: 'Active Agents', value: isLoading ? '...' : formatNumber(dashboard?.metrics?.activeAgents || 0), accentColor: 'emerald' },
    { id: 'total_bv', title: 'Business Volume', value: isLoading ? '...' : `${formatNumber(dashboard?.metrics?.businessVolume || 0)}`, accentColor: 'sky' },
    { id: 'total_payouts', title: 'Payouts', value: isLoading ? '...' : formatCurrency(dashboard?.metrics?.payouts || 0), accentColor: 'amber' },
  ]
  const dashboardStats: StatItem[] = metricRows.map((item) => ({
    id: item.id,
    title: item.title,
    value: item.value,
    subtitle: timeRange === 'today' ? 'Today' : timeRange === 'week' ? 'This Cycle' : 'This Month',
    icon: iconMap[item.accentColor],
    color: colorMap[item.accentColor],
  }))

  const filteredNewUsers = allNewUsers
  const filteredLatestOrders = latestOrders
  const weeklyData = dashboard?.charts?.weeklyTrends || []
  const monthlyData = dashboard?.charts?.monthlyTrends || []
  const hourlyData = dashboard?.charts?.hourlyTraffic || []
  const handleExportLedger = () => {
    const headers = ['User ID', 'Name', 'Phone', 'Sponsor ID', 'Sponsor Name', 'Package BV', 'Join Date', 'Status']
    const rows = filteredNewUsers.map((u) => [
      u.referralCode || u.id,
      `"${u.name}"`,
      `"${u.phone || ''}"`,
      u.sponsorId,
      `"${u.sponsorName}"`,
      String(u.personalBV),
      `"${u.joinDate}"`,
      u.status,
    ])
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `sukhibava-ledger-${timeRange}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const getOrderStatusClass = (status: 'Completed' | 'Pending' | 'Cancelled') => {
    if (status === 'Completed') {
      return 'bg-primary text-white'
    }
    if (status === 'Pending') {
      return 'bg-amber-500 text-white'
    }
    return 'bg-rose-600 text-white'
  }

  if (selectedUser) {
    return (
      <div className="space-y-6 animate-fade-up">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="secondary"
              icon={<ArrowLeft size={14} />}
              onClick={() => setSelectedUser(null)}
            >
              Back
            </Button>
            <div className="flex items-center gap-2.5">
              <Avatar name={selectedUser.name} size="md" />
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-heading">
                  {selectedUser.name}
                </h1>
                <p className="text-xs font-mono text-muted">
                  {selectedUser.referralCode || selectedUser.id} | Sponsor: {selectedUser.sponsorId}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setUserToDelete(selectedUser)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors self-start sm:self-auto"
          >
            <Trash2 size={14} />
            <span>Delete User</span>
          </button>
        </div>

        <Card padding="lg">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 text-sm">
            <div>
              <span className="text-xs font-medium text-muted block">Phone</span>
              <span className="mt-1 font-medium text-heading block">{selectedUser.phone || 'Not provided'}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Sponsor ID</span>
              <span className="mt-1 font-mono font-semibold text-primary-700 block">
                {selectedUser.sponsorId} ({selectedUser.sponsorName})
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Join Date</span>
              <span className="mt-1 font-medium text-heading block">{selectedUser.joinDate}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Downline</span>
              <span className="mt-1 font-semibold text-heading tabular-nums block">
                {selectedUser.downlineCount ?? 0}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Personal BV</span>
              <span className="mt-1 font-semibold text-primary-700 tabular-nums block">
                {selectedUser.personalBV.toLocaleString()} BV
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted block">Status</span>
              <span className="mt-1 font-medium text-heading block">{selectedUser.status}</span>
            </div>
          </div>
        </Card>

        <ConfirmDeleteModal
          isOpen={Boolean(userToDelete)}
          title="Delete User"
          message={`Are you sure you want to delete user ${userToDelete?.name} (${userToDelete?.id})?`}
          onConfirm={confirmDeleteUser}
          onCancel={() => setUserToDelete(null)}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up mb-5">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Network Overview
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Real-time summary of members, business volume, and payouts
          </p>
        </div>

        {/* Filters and Export Button */}
        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-border bg-surface p-0.5 text-xs font-normal text-muted shadow-card">
            <button
              onClick={() => setTimeRange('today')}
              className={`rounded-md px-2.5 py-1.5 transition-colors cursor-pointer ${timeRange === 'today'
                ? 'bg-primary text-white font-medium'
                : 'hover:text-heading'
                }`}
            >
              Today
            </button>
            <button
              onClick={() => setTimeRange('week')}
              className={`rounded-md px-2.5 py-1.5 transition-colors cursor-pointer ${timeRange === 'week'
                ? 'bg-primary text-white font-medium'
                : 'hover:text-heading'
                }`}
            >
              This Cycle
            </button>
            <button
              onClick={() => setTimeRange('month')}
              className={`rounded-md px-2.5 py-1.5 transition-colors cursor-pointer ${timeRange === 'month'
                ? 'bg-primary text-white font-medium'
                : 'hover:text-heading'
                }`}
            >
              Monthly Rank
            </button>
          </div>

          <Button
            size="sm"
            variant="optional"
            icon={<Download size={14} strokeWidth={1.75} />}
            onClick={handleExportLedger}
          >
            Export Ledger
          </Button>
        </div>
      </div>

      {/* 1. Metric Cards */}
      <StatCardGrid stats={dashboardStats} columns={4} />

      {/* 2. Two Core MLM Graphs: Product Sales & BV + New Users Joined */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 animate-fade-up-delay-1">
        <div className="lg:col-span-2">
          {isLoading ? (
            <PageLoader
              variant="compact"
              title="Loading sales charts"
              subtitle="Fetching weekly and monthly BV trends"
            />
          ) : isError ? (
            <Card padding="lg"><p className="text-sm text-rose-600">Could not load dashboard analytics.</p></Card>
          ) : (
            <AnalyticsChart weeklyData={weeklyData} monthlyData={monthlyData} />
          )}
        </div>
        <div>
          {isLoading ? (
            <PageLoader
              variant="compact"
              title="Loading user activity"
              subtitle="Gathering hourly signup data"
            />
          ) : isError ? (
            <Card padding="lg"><p className="text-sm text-rose-600">Could not load user activity.</p></Card>
          ) : <HourlyTrafficBarChart data={hourlyData} />}
        </div>
      </div>

      {/* 3. New Users & Latest Orders Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 animate-fade-up-delay-2">
        {/* Left Card: New Users */}
        <Card padding="lg" className="flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-50 border border-primary-200/70 text-primary">
                <Users size={15} strokeWidth={2} />
              </div>
              <h2 className="text-sm font-semibold text-heading">New Users</h2>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {isLoading ? (
              <p className="py-6 text-center text-xs text-muted">Loading new users...</p>
            ) : isError ? (
              <p className="py-6 text-center text-xs text-rose-600">Could not load new users.</p>
            ) : filteredNewUsers.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No new users for this period.</p>
            ) : filteredNewUsers.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface p-3.5 shadow-xs transition-all duration-150 hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={item.name} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-heading truncate">{item.name}</span>
                      {/* <span className="font-mono text-[11px] font-semibold text-muted shrink-0">
                        {item.id}
                      </span> */}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                      <span>{item.phone || 'Not provided'}</span>
                      <span>|</span>
                      <button
                        type="button"
                        onClick={() => handleOpenSponsor(item.sponsorDetails)}
                        className="font-mono font-semibold text-primary hover:text-primary-800 hover:underline underline-offset-2 cursor-pointer"
                      >
                        {item.sponsorId}
                      </button>
                      <span>|</span>
                      <span className="tabular-nums">{item.joinDate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="rounded-lg bg-primary-50 border border-primary-200/70 px-2.5 py-1 text-xs font-semibold text-primary-700 tabular-nums">
                    {item.personalBV.toLocaleString()} BV
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectUser ? onSelectUser(item) : setSelectedUser(item)}
                      title="View User"
                      aria-label={`View ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 hover:text-primary-800 transition-colors cursor-pointer"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserToDelete(item)}
                      title="Delete User"
                      aria-label={`Delete ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right Card: Latest Orders */}
        <Card padding="lg" className="flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary-50 border border-secondary-200/70 text-secondary">
                <ShoppingBag size={15} strokeWidth={2} />
              </div>
              <h2 className="text-sm font-semibold text-heading">Latest Orders</h2>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {isLoading ? (
              <p className="py-6 text-center text-xs text-muted">Loading latest orders...</p>
            ) : isError ? (
              <p className="py-6 text-center text-xs text-rose-600">Could not load latest orders.</p>
            ) : filteredLatestOrders.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No orders for this period.</p>
            ) : filteredLatestOrders.map((order) => (
              <div
                key={order.id}
                className="relative overflow-hidden flex items-center justify-between gap-3 rounded-md border border-border bg-surface p-3.5 pr-16 shadow-xs transition-all duration-150 hover:border-primary/40 hover:shadow-sm"
              >
                <span
                  className={`pointer-events-none absolute top-[15px] -right-[40px] w-32 rotate-45 py-0.5 text-center text-[8.5px] font-bold uppercase tracking-wide shadow-xs ${getOrderStatusClass(order.status)}`}
                >
                  {order.status}
                </span>

                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface border border-border-subtle text-secondary">
                    <ShoppingBag size={15} strokeWidth={1.85} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-heading truncate">
                        {order.productName}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-primary shrink-0">
                        {order.id}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                      <span className="truncate">{order.orderedForName}</span>
                      <span>|</span>
                      <span className="font-mono">{order.agentId}</span>
                      <span>|</span>
                      <span className="tabular-nums">{order.orderDate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-sm font-semibold text-heading tabular-nums">
                    {formatCurrency(order.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectOrder?.(order.id)}
                    title="View Order"
                    aria-label={`View order ${order.id}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 hover:text-primary-800 transition-colors cursor-pointer"
                  >
                    <Eye size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(userToDelete)}
        title="Delete User"
        message={`Are you sure you want to delete user ${userToDelete?.name} (${userToDelete?.id})?`}
        onConfirm={confirmDeleteUser}
        onCancel={() => setUserToDelete(null)}
      />
    </div>
  )
}
