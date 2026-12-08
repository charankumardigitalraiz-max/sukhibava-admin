import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  LifeBuoy,
  CheckCircle2,
  Clock,
  Search,
  X,
  Send,
  Tag,
  MessageCircle,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react'
import { useTickets, useResolveTicket, useReplyTicket } from '../../hooks/useTickets'
import type { TicketRecord, TicketReply } from '../../services/ticketService'
import { getSocket } from '../../lib/socket'
import { useToast } from '../../components/common/useToast'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'

type TicketStatusFilter = '' | 'Open' | 'Resolved'

const priorityBadgeClass = (priority: string) => {
  if (priority === 'High') return 'bg-rose-50 text-rose-700 border-rose-200'
  if (priority === 'Medium') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-surface-soft text-muted border-border'
}

export const TicketsPage: React.FC = () => {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<TicketStatusFilter>('')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const chatEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  const ticketsQuery = useTickets({
    page,
    limit: 12,
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  })
  const resolveTicket = useResolveTicket()
  const replyTicket = useReplyTicket()

  const tickets: TicketRecord[] = ticketsQuery.data?.data || []
  const pagination = ticketsQuery.data?.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 }
  const ticketStats = ticketsQuery.data?.stats || {
    total: tickets.length,
    open: tickets.filter((t) => t.status !== 'Resolved').length,
    resolved: tickets.filter((t) => t.status === 'Resolved').length,
  }

  useEffect(() => {
    if (!tickets.length) {
      setSelectedId(null)
      return
    }
    const exists = tickets.some((t) => String(t._id || t.id) === selectedId)
    if (!selectedId || !exists) {
      setSelectedId(String(tickets[0]._id || tickets[0].id))
    }
  }, [tickets, selectedId])

  const selectedTicket = useMemo(
    () => tickets.find((t) => String(t._id || t.id) === selectedId) || null,
    [tickets, selectedId]
  )

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [selectedId, selectedTicket?.replies?.length])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    const emitActive = () => {
      socket.emit('support:active', { ticketId: selectedId })
      if (selectedId) {
        void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      }
    }

    if (socket.connected) {
      emitActive()
    }
    socket.on('connect', emitActive)

    return () => {
      socket.off('connect', emitActive)
      socket.emit('support:active', { ticketId: null })
    }
  }, [selectedId, queryClient])

  const handleResolve = async (id: string) => {
    try {
      await resolveTicket.mutateAsync(id)
      toast.success('Ticket marked as resolved.')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to resolve ticket')
    }
  }

  const handleSendReply = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedTicket) return
    const trimmed = replyText.trim()
    if (!trimmed) return

    try {
      await replyTicket.mutateAsync({
        id: String(selectedTicket._id || selectedTicket.id),
        message: trimmed,
      })
      setReplyText('')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to send reply')
    }
  }

  const stats: StatItem[] = [
    {
      id: 'all_tickets',
      title: 'Total Tickets',
      value: ticketStats.total,
      icon: LifeBuoy,
      color: 'primary',
    },
    {
      id: 'open_tickets',
      title: 'Unsolved / Open',
      value: ticketStats.open,
      icon: Clock,
      color: 'amber',
    },
    {
      id: 'resolved_tickets',
      title: 'Resolved',
      value: ticketStats.resolved,
      icon: CheckCircle2,
      color: 'emerald',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-heading">Support Tickets</h1>
          <p className="text-sm text-muted">
            Select a ticket on the left to chat with the agent/member and resolve issues
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={
            <RefreshCw
              size={14}
              className={ticketsQuery.isFetching ? 'animate-spin' : ''}
            />
          }
          onClick={() => ticketsQuery.refetch()}
          disabled={ticketsQuery.isFetching}
          className="self-start sm:self-auto"
        >
          Refresh
        </Button>
      </div>

      <StatCardGrid stats={stats} columns={3} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Ticket-wise List */}
        <Card className="lg:col-span-5" padding="md">
          <div className="flex flex-col gap-3 mb-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-heading">All Tickets</h2>
                <p className="text-[11px] text-muted">
                  {pagination.total} matching tickets
                </p>
              </div>
              <div className="flex items-center gap-1">
                {(
                  [
                    { label: 'All', value: '' },
                    { label: 'Open', value: 'Open' },
                    { label: 'Resolved', value: 'Resolved' },
                  ] as { label: string; value: TicketStatusFilter }[]
                ).map((tab) => {
                  const active = statusFilter === tab.value
                  return (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => {
                        setStatusFilter(tab.value)
                        setPage(1)
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${active
                          ? 'bg-primary text-white border-primary'
                          : 'bg-surface-soft text-text border-transparent hover:border-border'
                        }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search by ticket ID, subject, category..."
                className="h-9 w-full rounded-lg border border-border bg-surface pl-8 pr-8 text-[13px] text-heading placeholder:text-muted focus:border-primary focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setPage(1)
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-surface-soft hover:text-heading cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {ticketsQuery.isLoading ? (
            <div className="py-12 text-center text-xs text-muted">Loading tickets…</div>
          ) : tickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-12 text-center">
              <LifeBuoy size={28} className="mx-auto text-muted/60 mb-2" />
              <p className="text-sm font-medium text-heading">No tickets found</p>
              <p className="text-xs text-muted mt-0.5">
                {debouncedSearch || statusFilter
                  ? 'Try adjusting your search or filter.'
                  : 'Support requests raised by agents or members will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
              {tickets.map((ticket) => {
                const id = String(ticket._id || ticket.id)
                const isSelected = id === selectedId
                const isResolved = ticket.status === 'Resolved'
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedId(id)}
                    className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${isSelected
                        ? 'border-primary bg-primary-50/50 shadow-xs'
                        : 'border-border-subtle bg-surface-soft/40 hover:bg-surface-soft'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-primary-700">
                        {ticket.ticketId || id}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${isResolved
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                      >
                        {ticket.status || 'Open'}
                      </span>
                    </div>
                    <div className="text-[13px] font-semibold text-heading mt-1 line-clamp-1">
                      {ticket.subject}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted">
                      <span className="truncate font-medium text-text">
                        {ticket.user?.name || 'Member'}
                        {ticket.user?.referralCode ? ` (${ticket.user.referralCode})` : ''}
                      </span>
                      <span className="shrink-0">
                        {ticket.createdAt
                          ? new Date(ticket.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                          })
                          : ''}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
                      <span className="inline-flex items-center gap-1 rounded border border-border bg-surface px-1.5 py-0.5 text-muted">
                        <Tag size={9} />
                        {ticket.category || 'General'}
                      </span>
                      <span
                        className={`inline-flex items-center rounded border px-1.5 py-0.5 font-medium ${priorityBadgeClass(
                          ticket.priority || 'Medium'
                        )}`}
                      >
                        {ticket.priority || 'Medium'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between text-xs">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-muted">
                Page {page} of {pagination.totalPages}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </Card>

        {/* Right: Conversation & Resolve Panel */}
        <Card className="lg:col-span-7 flex flex-col" padding="md">
          {!selectedTicket ? (
            <div className="py-24 text-center">
              <MessageCircle size={32} className="mx-auto text-muted/50 mb-2" />
              <p className="text-sm font-medium text-heading">No ticket selected</p>
              <p className="text-xs text-muted mt-0.5">
                Select a ticket from the left list to view messages and reply.
              </p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="pb-3 border-b border-border-subtle flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary-700">
                      {selectedTicket.ticketId || selectedTicket._id}
                    </span>
                    <span className="rounded-md border border-border bg-surface-soft px-2 py-0.5 text-[11px] font-medium text-muted">
                      {selectedTicket.category || 'General'}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${priorityBadgeClass(
                        selectedTicket.priority || 'Medium'
                      )}`}
                    >
                      {selectedTicket.priority || 'Medium'}
                    </span>
                  </div>
                  <h2 className="text-sm font-semibold text-heading mt-1">
                    {selectedTicket.subject}
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Raised by{' '}
                    <span className="font-medium text-heading">
                      {selectedTicket.user?.name || 'Member'}
                    </span>
                    {selectedTicket.user?.referralCode
                      ? ` · ${selectedTicket.user.referralCode}`
                      : ''}
                    {selectedTicket.user?.phone ? ` · ${selectedTicket.user.phone}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${selectedTicket.status === 'Resolved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                  >
                    {selectedTicket.status || 'Open'}
                  </span>
                  {selectedTicket.status !== 'Resolved' && (
                    <Button
                      size="sm"
                      variant="primary"
                      icon={<CheckCircle2 size={13} />}
                      disabled={resolveTicket.isPending}
                      onClick={() =>
                        handleResolve(String(selectedTicket._id || selectedTicket.id))
                      }
                    >
                      {resolveTicket.isPending ? 'Resolving…' : 'Mark Resolved'}
                    </Button>
                  )}
                </div>
              </div>

              {/* Chat Thread */}
              <div className="my-3 h-[360px] overflow-y-auto custom-scrollbar space-y-3 pr-1">
                {selectedTicket.message && (
                  <div className="flex justify-start">
                    <div className="max-w-[82%] rounded-2xl rounded-bl-xs border border-border-subtle bg-surface-soft px-3.5 py-2.5 text-xs text-heading shadow-xs">
                      <div className="text-[10px] font-semibold text-primary-700 mb-1">
                        {selectedTicket.user?.name || 'Member'} · Initial Request
                      </div>
                      <p className="whitespace-pre-line leading-relaxed">
                        {selectedTicket.message}
                      </p>
                      <div className="mt-1 text-[10px] text-muted">
                        {selectedTicket.createdAt
                          ? new Date(selectedTicket.createdAt).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                          : ''}
                      </div>
                    </div>
                  </div>
                )}

                {((selectedTicket.replies || []) as TicketReply[]).map((rep, idx) => {
                  const isAdmin = rep.senderRole === 'admin'
                  return (
                    <div
                      key={rep._id || `reply-${idx}`}
                      className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs shadow-xs ${isAdmin
                            ? 'rounded-br-xs bg-primary text-white'
                            : 'rounded-bl-xs border border-border-subtle bg-surface-soft text-heading'
                          }`}
                      >
                        <div
                          className={`flex items-center gap-1 text-[10px] font-semibold mb-1 ${isAdmin ? 'text-primary-100' : 'text-primary-700'
                            }`}
                        >
                          {isAdmin && <ShieldCheck size={11} />}
                          <span>
                            {isAdmin
                              ? `${rep.senderName || 'Admin Support'} (You)`
                              : rep.senderName || selectedTicket.user?.name || 'Member'}
                          </span>
                        </div>
                        <p className="whitespace-pre-line leading-relaxed">{rep.message}</p>
                        <div
                          className={`mt-1 text-[10px] ${isAdmin ? 'text-primary-100 text-right' : 'text-muted'
                            }`}
                        >
                          {rep.createdAt
                            ? new Date(rep.createdAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                            : ''}
                        </div>
                      </div>
                    </div>
                  )
                })}

                {!selectedTicket.message && !(selectedTicket.replies || []).length && (
                  <div className="py-16 text-center text-xs text-muted">
                    No messages yet. Send a reply below to respond to this ticket.
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Reply Input */}
              {selectedTicket.status === 'Resolved' ? (
                <div className="pt-3 border-t border-border-subtle text-center text-xs text-emerald-700 bg-emerald-50/60 rounded-lg py-2.5 font-medium">
                  This ticket has been marked as resolved
                  {selectedTicket.resolvedAt
                    ? ` on ${new Date(selectedTicket.resolvedAt).toLocaleDateString('en-IN')}`
                    : ''}
                  .
                </div>
              ) : (
                <form
                  onSubmit={handleSendReply}
                  className="pt-3 border-t border-border-subtle flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type a reply to the agent/member..."
                    className="h-9 flex-1 rounded-lg border border-border bg-surface px-3 text-[13px] text-heading placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    icon={<Send size={13} />}
                    disabled={replyTicket.isPending || !replyText.trim()}
                  >
                    {replyTicket.isPending ? 'Sending…' : 'Send'}
                  </Button>
                </form>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
