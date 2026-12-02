import React, { useState } from 'react'
import { Download, Users, UserCheck, TrendingUp, Wallet, Trash2, ArrowLeft, Eye, ShoppingBag } from 'lucide-react'
import {
  summaryMetrics,
  weeklyTrends,
  monthlyTrends,
  hourlyTraffic,
  networkMembersList,
  productOrdersList,
} from '../data/mockData'
import type { NetworkMember } from '../types/dashboard'
import { StatCardGrid, type StatItem } from '../components/common/StatCard'
import { Card } from '../components/common/Card'
import { Avatar } from '../components/common/Avatar'
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal'
import { AnalyticsChart } from '../components/dashboard/AnalyticsChart'
import { HourlyTrafficBarChart } from '../components/dashboard/HourlyTrafficBarChart'
import { Button } from '../components/common/Button'

interface DashboardPageProps {
  onSelectOrder?: (orderId: string) => void
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectOrder }) => {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('week')

  const [allNewUsers, setAllNewUsers] = useState<NetworkMember[]>(networkMembersList)
  const [selectedUser, setSelectedUser] = useState<NetworkMember | null>(null)
  const [userToDelete, setUserToDelete] = useState<NetworkMember | null>(null)

  const confirmDeleteUser = () => {
    if (!userToDelete) return
    setAllNewUsers((prev) => prev.filter((u) => u.id !== userToDelete.id))
    if (selectedUser?.id === userToDelete.id) {
      setSelectedUser(null)
    }
    setUserToDelete(null)
  }

  const handleOpenSponsor = (sponsorId: string, sponsorName: string) => {
    const found =
      allNewUsers.find((u) => u.id === sponsorId) ||
      networkMembersList.find((u) => u.id === sponsorId)
    if (found) {
      setSelectedUser(found)
      return
    }
    setSelectedUser({
      id: sponsorId,
      name: sponsorName,
      phone: '+91 98480 00000',
      sponsorId: 'GENESIS-01',
      sponsorName: 'System Genesis',
      designation: 'Crown',
      joinDate: '15 Jan 2024',
      placementLeg: 'Left',
      rank: 'Crown',
      personalBV: 2500,
      teamBV: 463000,
      downlineCount: 18492,
      status: 'Active',
    })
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

  const rangeMetricsMap = {
    today: [
      { id: 'total_users', title: 'Total Users', value: '148', period: 'Today', change: '+12.4%', isPositive: true, accentColor: 'primary' as const },
      { id: 'active_agents', title: 'Active Agents', value: '36', period: 'Today', change: '+5.2%', isPositive: true, accentColor: 'emerald' as const },
      { id: 'total_bv', title: 'Business Volume', value: '18,400', period: 'Today', change: '+9.8%', isPositive: true, accentColor: 'sky' as const },
      { id: 'total_payouts', title: 'Payouts', value: '₹42,500', period: 'Today', change: '+6.1%', isPositive: true, accentColor: 'amber' as const },
    ],
    week: summaryMetrics,
    month: [
      { id: 'total_users', title: 'Total Users', value: '18,492', period: 'This Month', change: '+18.6%', isPositive: true, accentColor: 'primary' as const },
      { id: 'active_agents', title: 'Active Agents', value: '1,240', period: 'This Month', change: '+11.3%', isPositive: true, accentColor: 'emerald' as const },
      { id: 'total_bv', title: 'Business Volume', value: '1,840,000', period: 'This Month', change: '+22.1%', isPositive: true, accentColor: 'sky' as const },
      { id: 'total_payouts', title: 'Payouts', value: '₹14,80,000', period: 'This Month', change: '+15.4%', isPositive: true, accentColor: 'amber' as const },
    ],
  }

  const dashboardStats: StatItem[] = rangeMetricsMap[timeRange].map((item) => ({
    id: item.id,
    title: item.title,
    value: item.value,
    subtitle: item.period || undefined,
    change: item.change || undefined,
    isPositive: item.isPositive,
    icon: iconMap[item.accentColor],
    color: colorMap[item.accentColor],
  }))

  const filteredNewUsers =
    timeRange === 'today'
      ? allNewUsers.slice(-2).reverse()
      : timeRange === 'week'
        ? allNewUsers.slice(0, 5)
        : allNewUsers.slice(0, 6)

  const filteredLatestOrders =
    timeRange === 'today'
      ? productOrdersList.slice(0, 2)
      : timeRange === 'week'
        ? productOrdersList.slice(0, 5)
        : productOrdersList.slice(0, 6)

  const filteredWeeklyTrends =
    timeRange === 'today'
      ? weeklyTrends.slice(-3)
      : timeRange === 'week'
        ? weeklyTrends
        : monthlyTrends

  const filteredHourlyTraffic =
    timeRange === 'today'
      ? hourlyTraffic
      : timeRange === 'week'
        ? hourlyTraffic.map((item) => ({ ...item, count: Math.round(item.count * 1.4), capacity: Math.round(item.capacity * 1.4) }))
        : hourlyTraffic.map((item) => ({ ...item, count: Math.round(item.count * 2.1), capacity: Math.round(item.capacity * 2.1) }))

  const handleExportLedger = () => {
    const headers = ['User ID', 'Name', 'Phone', 'Sponsor ID', 'Sponsor Name', 'Package BV', 'Join Date', 'Status']
    const rows = filteredNewUsers.map((u) => [
      u.id,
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
                  {selectedUser.id} · Sponsor: {selectedUser.sponsorId}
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
              <span className="mt-1 font-medium text-heading block">{selectedUser.phone || '—'}</span>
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
          <AnalyticsChart
            weeklyData={filteredWeeklyTrends}
            monthlyData={monthlyTrends}
          />
        </div>
        <div>
          <HourlyTrafficBarChart data={filteredHourlyTraffic} />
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
            {filteredNewUsers.map((item) => (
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
                      <span>{item.phone || '—'}</span>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => handleOpenSponsor(item.sponsorId, item.sponsorName)}
                        className="font-mono font-semibold text-primary hover:text-primary-800 hover:underline underline-offset-2 cursor-pointer"
                      >
                        {item.sponsorId}
                      </button>
                      <span>·</span>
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
                      onClick={() => setSelectedUser(item)}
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
            {filteredLatestOrders.map((order) => (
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
                      <span>·</span>
                      <span className="font-mono">{order.agentId}</span>
                      <span>·</span>
                      <span className="tabular-nums">{order.orderDate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-sm font-semibold text-heading tabular-nums">
                    ₹{order.amount.toLocaleString('en-IN')}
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
