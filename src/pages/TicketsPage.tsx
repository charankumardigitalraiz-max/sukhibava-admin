import React, { useState } from 'react'
import { LifeBuoy, CheckCircle2, Clock } from 'lucide-react'
import { supportTicketsList } from '../data/mockData'
import type { SupportTicket } from '../types/dashboard'
import { DataTable, type Column } from '../components/common/DataTable'
import { StatCardGrid, type StatItem } from '../components/common/StatCard'

export const TicketsPage: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>(supportTicketsList)

  const handleResolve = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'Resolved' } : t))
    )
  }

  const openCount = tickets.filter((t) => t.status === 'Open').length
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length

  const stats: StatItem[] = [
    {
      id: 'all_tickets',
      title: 'Total Tickets',
      value: tickets.length,
      icon: LifeBuoy,
      color: 'primary',
    },
    {
      id: 'open_tickets',
      title: 'Unsolved / Open',
      value: openCount,
      icon: Clock,
      color: 'amber',
    },
    {
      id: 'resolved_tickets',
      title: 'Resolved',
      value: resolvedCount,
      icon: CheckCircle2,
      color: 'emerald',
    },
  ]

  const columns: Column<SupportTicket>[] = [
    {
      key: 'id',
      header: 'Ticket ID',
      sortable: true,
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-heading">{item.id}</span>
      ),
    },
    {
      key: 'userName',
      header: 'Member',
      sortable: true,
      render: (item) => (
        <div>
          <div className="text-sm font-medium text-heading">{item.userName}</div>
          <div className="text-xs font-mono text-muted">{item.userId}</div>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      render: (item) => <span className="text-sm text-text">{item.subject}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      render: (item) => (
        <span className="rounded-md border border-border bg-surface-soft px-2 py-0.5 text-xs font-medium text-muted">
          {item.category}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (item) => <span className="text-xs text-muted">{item.createdAt}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
            item.status === 'Open'
              ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
              : 'bg-primary-50 text-primary-700 border-primary-200'
          }`}
        >
          {item.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (item) =>
        item.status === 'Open' ? (
          <button
            onClick={() => handleResolve(item.id)}
            className="inline-flex items-center gap-1 rounded-md border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100 cursor-pointer transition-colors"
          >
            <CheckCircle2 size={13} />
            <span>Mark Resolved</span>
          </button>
        ) : (
          <span className="text-xs text-muted">Closed</span>
        ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Support Tickets
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Track and resolve member and partner inquiries
        </p>
      </div>

      <StatCardGrid stats={stats} columns={3} />

      <DataTable
        title="Tickets Queue"
        data={tickets}
        columns={columns}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search by ticket ID, member, or subject..."
        searchKeys={['id', 'userId', 'userName', 'subject', 'category']}
        filterTabs={[
          { label: 'All Tickets', filterFn: () => true },
          { label: 'Open', filterFn: (item) => item.status === 'Open' },
          { label: 'Resolved', filterFn: (item) => item.status === 'Resolved' },
        ]}
      />
    </div>
  )
}
