import React, { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  IndianRupee,
  Receipt,
  X,
} from 'lucide-react'
import type { AdminTransaction } from '../../types/dashboard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { Button } from '../../components/common/Button'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { useAdminTransactions } from '../../hooks/useFinance'

interface TransactionsPageProps {
  onSelectOrder?: (orderId: string) => void
  onSelectAgent?: (agentId: string) => void
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  onSelectOrder,
  onSelectAgent,
}) => {
  const pageSize = 7
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [direction, setDirection] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selectedTxn, setSelectedTxn] = useState<AdminTransaction | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300)
    return () => window.clearTimeout(timer)
  }, [search])
  const transactionResponse = useAdminTransactions({
    page,
    limit: pageSize,
    search: debouncedSearch || undefined,
    direction: direction || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
  })
  const transactions: AdminTransaction[] = transactionResponse.data?.items || []

  useEffect(() => {
    if (!selectedTxn) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTxn(null)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [selectedTxn])

  const totalCredits = transactionResponse.data?.summary?.credits ?? 0
  const totalDebits = transactionResponse.data?.summary?.debits ?? 0
  const stats: StatItem[] = [
    { id: 'total_credits', title: 'Total Credits', value: `₹${totalCredits.toLocaleString('en-IN')}`, icon: ArrowDownLeft, color: 'emerald' },
    { id: 'total_debits', title: 'Total Debits', value: `₹${totalDebits.toLocaleString('en-IN')}`, icon: ArrowUpRight, color: 'rose' },
    { id: 'net_volume', title: 'Total Volume', value: `₹${(totalCredits + totalDebits).toLocaleString('en-IN')}`, icon: IndianRupee, color: 'primary' },
    { id: 'total_txns', title: 'Transactions', value: transactionResponse.data?.summary?.total ?? 0, icon: Receipt, color: 'sky' },
  ]

  const columns: Column<AdminTransaction>[] = useMemo(
    () => [
      {
        key: 'id',
        header: 'Txn ID',
        render: (txn) => (
          <span className="font-mono text-xs font-semibold text-heading whitespace-nowrap">
            {txn.id}
          </span>
        ),
      },
      {
        key: 'type',
        header: 'Type',
        render: (txn) => {
          const isCredit = txn.direction === 'credit'
          return (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${isCredit
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-surface-soft text-text border border-border'
                }`}
            >
              {isCredit ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
              {txn.type}
            </span>
          )
        },
      },
      {
        key: 'memberName',
        header: 'Agent / Member',
        render: (txn) => (
          <div>
            <div className="font-medium text-heading">{txn.memberName}</div>
            <div className="text-[11px] font-mono text-muted">{txn.memberId}</div>
          </div>
        ),
      },
      {
        key: 'referenceId',
        header: 'Reference',
        render: (txn) => (
          <div>
            {txn.paymentReference ? (
              <>
                <span className="block font-mono text-xs font-semibold text-primary-700 whitespace-nowrap">{txn.paymentReference}</span>
                <span className="block text-[11px] text-muted">{txn.referenceId}</span>
              </>
            ) : (
              <span className="font-mono text-xs font-semibold text-primary-700 whitespace-nowrap">{txn.referenceId}</span>
            )}
          </div>
        ),
      },
      {
        key: 'paymentMethod',
        header: 'Channel',
        render: (txn) => (
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${txn.paymentMethod === 'Wallet' || txn.paymentMethod === 'Wallet Credit'
                ? 'bg-primary-50 text-primary-700 border-primary-200'
                : txn.paymentMethod === 'UPI / IMPS'
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : 'bg-surface-soft text-text border-border'
              }`}
          >
            {txn.paymentMethod}
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date & Time',
        render: (txn) => (
          <div className="whitespace-nowrap">
            <div className="font-medium text-heading">{txn.date}</div>
            <div className="text-[11px] text-muted tabular-nums">{txn.time}</div>
          </div>
        ),
      },
      {
        key: 'amount',
        header: 'Amount',
        align: 'right',
        render: (txn) => {
          const isCredit = txn.direction === 'credit'
          return (
            <span
              className={`font-semibold tabular-nums whitespace-nowrap ${isCredit ? 'text-emerald-700' : 'text-heading'
                }`}
            >
              {isCredit ? '+' : '-'}₹{txn.amount.toLocaleString('en-IN')}
            </span>
          )
        },
      },
      {
        key: 'status',
        header: 'Status',
        render: (txn) => (
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${txn.status === 'Completed'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : txn.status === 'Pending'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
          >
            {txn.status}
          </span>
        ),
      },
      {
        key: 'action',
        header: 'Action',
        align: 'right',
        render: (txn) => (
          <button
            type="button"
            onClick={() => setSelectedTxn(txn)}
            title="View transaction details"
            aria-label="View transaction details"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors cursor-pointer"
          >
            <Eye size={14} />
          </button>
        ),
      },
    ],
    []
  )

  const filterTabs = useMemo(
    () => [
      { label: 'All Entries', value: '' },
      { label: 'Credits', value: 'credit' },
      { label: 'Debits', value: 'debit' },
    ],
    []
  )

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Transactions
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Monitor order payments, wallet top-ups, commissions, and payout settlements
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="admin-txn-from-date"
              className="text-[11px] font-medium text-muted"
            >
              From
            </label>
            <input
              id="admin-txn-from-date"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => { setPage(1); setFromDate(e.target.value) }}
              className="input-field h-9 w-auto px-2.5 text-xs"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="admin-txn-to-date"
              className="text-[11px] font-medium text-muted"
            >
              To
            </label>
            <input
              id="admin-txn-to-date"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => { setPage(1); setToDate(e.target.value) }}
              className="input-field h-9 w-auto px-2.5 text-xs"
            />
          </div>
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate('')
                setToDate('')
                setPage(1)
              }}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <X size={13} />
              Clear
            </button>
          )}
        </div>
      </div>

      <StatCardGrid stats={stats} columns={4} />

      <DataTable
        data={transactions}
        columns={columns}
        keyExtractor={(txn) => txn.id}
        searchPlaceholder="Search txn ID, agent, reference..."
        searchKeys={['id', 'memberName', 'memberId', 'referenceId', 'paymentReference', 'description', 'type']}
        serverSide={{
          page,
          pageSize,
          totalItems: transactionResponse.data?.pagination?.total ?? 0,
          search,
          filter: direction,
          onPageChange: setPage,
          onSearchChange: (value) => { setPage(1); setSearch(value) },
          onFilterChange: (value) => { setPage(1); setDirection(value) },
          filterOptions: filterTabs,
        }}
      />

      {selectedTxn &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            onClick={() => setSelectedTxn(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Transaction ${selectedTxn.id}`}
              className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-modal animate-fade-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-border-subtle">
                <div>
                  <h3 className="text-base font-semibold text-heading">
                    Transaction Â·{' '}
                    <span className="font-mono text-primary">{selectedTxn.id}</span>
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    {selectedTxn.date} Â· {selectedTxn.time} Â· {selectedTxn.paymentMethod}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTxn(null)}
                  className="rounded-lg p-1.5 text-muted hover:bg-surface-soft hover:text-heading transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X size={16} />
                </button>
              </div>

              <div
                className={`rounded-xl border px-4 py-3 flex items-center justify-between ${selectedTxn.direction === 'credit'
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-border-subtle bg-surface-soft'
                  }`}
              >
                <span className="text-xs font-medium text-muted">
                  {selectedTxn.type}
                </span>
                <span
                  className={`text-lg font-bold tabular-nums ${selectedTxn.direction === 'credit'
                      ? 'text-emerald-700'
                      : 'text-heading'
                    }`}
                >
                  {selectedTxn.direction === 'credit' ? '+' : '-'}₹
                  {selectedTxn.amount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted shrink-0">Agent / Member</span>
                  <span className="font-medium text-heading text-right">
                    {selectedTxn.memberName} ({selectedTxn.memberId})
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted shrink-0">Reference ID</span>
                  <span className="font-mono font-semibold text-primary-700 text-right">
                    {selectedTxn.referenceId}
                  </span>
                </div>
                {selectedTxn.paymentReference && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted shrink-0">Payment Reference</span>
                    <span className="font-mono font-semibold text-heading text-right break-all">
                      {selectedTxn.paymentReference}
                    </span>
                  </div>
                )}
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted shrink-0">Channel</span>
                  <span className="font-medium text-heading text-right">
                    {selectedTxn.paymentMethod}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted shrink-0">Status</span>
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${selectedTxn.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : selectedTxn.status === 'Pending'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                  >
                    {selectedTxn.status}
                  </span>
                </div>
                <div className="pt-2 border-t border-border-subtle">
                  <span className="text-muted block mb-1">Description</span>
                  <p className="font-medium text-heading">
                    {selectedTxn.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-subtle">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSelectedTxn(null)}
                >
                  Close
                </Button>
                {onSelectAgent && selectedTxn.memberId.startsWith('AG') && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const id = selectedTxn.memberId
                      setSelectedTxn(null)
                      onSelectAgent(id)
                    }}
                  >
                    View Agent
                  </Button>
                )}
                {onSelectOrder && selectedTxn.referenceId.startsWith('ORD-') && (
                  <Button
                    size="sm"
                    variant="primary"
                    icon={<Eye size={13} />}
                    onClick={() => {
                      const refId = selectedTxn.referenceId
                      setSelectedTxn(null)
                      onSelectOrder(refId)
                    }}
                  >
                    View Order
                  </Button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
