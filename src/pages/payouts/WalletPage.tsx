import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Receipt,
  X,
} from 'lucide-react'
import type {
  AgentWalletAccount,
  WalletWithdrawalRequest,
} from '../../types/dashboard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { Button } from '../../components/common/Button'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { useToast } from '../../components/common/useToast'
import { useAdjustWallet, useAgentWallets, useProcessWithdrawal, useWithdrawalRequests } from '../../hooks/useFinance'

export const WalletPage: React.FC = () => {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState<'requests' | 'wallets'>('requests')
  const pageSize = 7
  const [requestPage, setRequestPage] = useState(1)
  const [requestSearch, setRequestSearch] = useState('')
  const [requestFilter, setRequestFilter] = useState('')
  const [walletPage, setWalletPage] = useState(1)
  const [walletSearch, setWalletSearch] = useState('')
  const [debouncedWalletSearch, setDebouncedWalletSearch] = useState('')
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedWalletSearch(walletSearch), 300)
    return () => window.clearTimeout(timer)
  }, [walletSearch])
  const requestResponse = useWithdrawalRequests({ page: requestPage, limit: pageSize, search: requestSearch || undefined, status: requestFilter || undefined })
  const walletResponse = useAgentWallets({ page: walletPage, limit: pageSize, search: debouncedWalletSearch || undefined })
  const walletOptionsResponse = useAgentWallets({ page: 1, limit: 100 })
  const requests: WalletWithdrawalRequest[] = requestResponse.data?.items || []
  const wallets: AgentWalletAccount[] = walletResponse.data?.items || []
  const walletOptions: AgentWalletAccount[] = walletOptionsResponse.data?.items || []
  const processWithdrawal = useProcessWithdrawal()
  const adjustWallet = useAdjustWallet()

  const [isAdjustOpen, setIsAdjustOpen] = useState(false)
  const [adjustAgentId, setAdjustAgentId] = useState('')
  const [adjustType, setAdjustType] = useState<'credit' | 'debit'>('credit')
  const [adjustAmount, setAdjustAmount] = useState('')
  const [adjustReason, setAdjustReason] = useState('')

  useEffect(() => {
    if (!adjustAgentId && walletOptions.length > 0) setAdjustAgentId(walletOptions[0].agentId)
  }, [adjustAgentId, walletOptions])

  const handleRequestDecision = async (reqId: string, decision: 'Approved' | 'Rejected') => {
    const target = requests.find((request) => request.id === reqId)
    if (!target || target.status !== 'Pending' || !target.dbId) return
    try {
      await processWithdrawal.mutateAsync({ id: target.dbId, status: decision === 'Approved' ? 'approved' : 'rejected' })
      if (decision === 'Approved') {
        toast.success(`Approved ₹${target.amount.toLocaleString('en-IN')} withdrawal for ${target.agentName}.`, 'Withdrawal Approved')
      } else {
        toast.info(`Rejected withdrawal request ${target.id}.`, 'Withdrawal Rejected')
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to process withdrawal')
    }
  }

  const handleWalletAdjust = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Number(adjustAmount)
    if (!adjustAgentId || !amount || amount <= 0) {
      toast.error('Please enter a valid amount greater than 0.')
      return
    }
    const target = walletOptions.find((wallet) => wallet.agentId === adjustAgentId)
    if (!target) return
    if (!target.userId) {
      toast.error('Could not resolve this agent account.')
      return
    }
    if (adjustType === 'debit' && amount > target.balance) {
      toast.error('Debit amount exceeds agent wallet balance.')
      return
    }
    try {
      await adjustWallet.mutateAsync({
        userId: target.userId,
        type: adjustType === 'credit' ? 'CREDIT' : 'DEBIT',
        amount,
        description: adjustReason.trim() || undefined,
      })
      toast.success(`${adjustType === 'credit' ? 'Credited' : 'Debited'} ₹${amount.toLocaleString('en-IN')} ${adjustType === 'credit' ? 'to' : 'from'} ${target.agentName}.`, 'Wallet Updated')
      setAdjustAmount('')
      setAdjustReason('')
      setIsAdjustOpen(false)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to adjust wallet')
    }
  }

  const summary = walletResponse.data?.summary || {}
  const stats: StatItem[] = [
    { id: 'total_balance', title: 'Total Agent Wallets', value: `₹${(summary.totalBalance || 0).toLocaleString('en-IN')}`, icon: Wallet, color: 'primary' },
    { id: 'total_credited', title: 'Total Credited', value: `₹${(summary.totalCredited || 0).toLocaleString('en-IN')}`, icon: ArrowDownLeft, color: 'emerald' },
    { id: 'total_debited', title: 'Total Debited', value: `₹${(summary.totalDebited || 0).toLocaleString('en-IN')}`, icon: ArrowUpRight, color: 'rose' },
    { id: 'total_transactions', title: 'Transactions', value: (summary.totalTransactions || 0).toLocaleString('en-IN'), icon: Receipt, color: 'sky' },
    { id: 'pending_amount', title: 'Pending Withdrawals', value: `₹${(summary.pendingAmount || 0).toLocaleString('en-IN')}`, icon: ArrowUpRight, color: 'amber' },
    { id: 'pending_count', title: 'Pending Requests', value: summary.pendingCount || 0, icon: Clock, color: 'rose' },
  ]

  const requestColumns: Column<WalletWithdrawalRequest>[] = [
    {
      key: 'id',
      header: 'Request ID',
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-heading">{r.id}</span>
      ),
    },
    {
      key: 'agentName',
      header: 'Agent',
      render: (r) => (
        <div>
          <div className="font-medium text-heading">{r.agentName}</div>
          <div className="text-[11px] font-mono text-muted">{r.agentId}</div>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Payout Mode',
      render: (r) => (
        <div>
          <span className="inline-flex items-center rounded-md border border-border bg-surface-soft px-2 py-0.5 text-[11px] font-medium text-text">
            {r.method}
          </span>
          <div className="text-[11px] text-muted mt-0.5">{r.accountInfo}</div>
        </div>
      ),
    },
    {
      key: 'requestedAt',
      header: 'Requested At',
      render: (r) => <span className="text-xs text-muted">{r.requestedAt}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (r) => (
        <span className="font-semibold text-heading tabular-nums">
          ₹{r.amount.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${r.status === 'Approved'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : r.status === 'Pending'
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
        >
          {r.status}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (r) =>
        r.status === 'Pending' ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleRequestDecision(r.id, 'Approved')}
              title="Approve withdrawal"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer transition-colors"
            >
              <CheckCircle2 size={12} />
              Approve
            </button>
            <button
              type="button"
              onClick={() => handleRequestDecision(r.id, 'Rejected')}
              title="Reject withdrawal"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
            >
              <XCircle size={12} />
              Reject
            </button>
          </div>
        ) : (
          <span className="text-[11px] text-muted">Processed</span>
        ),
    },
  ]

  const walletColumns: Column<AgentWalletAccount>[] = [
    {
      key: 'agentId',
      header: 'Agent ID',
      render: (w) => (
        <span className="font-mono text-xs font-semibold text-primary">
          {w.agentId}
        </span>
      ),
    },
    {
      key: 'agentName',
      header: 'Agent Name',
      render: (w) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-heading">{w.agentName}</span>
          <span className="rounded border border-secondary-200 bg-secondary-50 px-1.5 py-0.5 text-[10px] font-semibold text-secondary-700">
            {w.designation}
          </span>
        </div>
      ),
    },
    {
      key: 'totalCredited',
      header: 'Total Credited',
      align: 'right',
      render: (w) => (
        <span className="font-medium text-emerald-700 tabular-nums">
          +₹{w.totalCredited.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'totalDebited',
      header: 'Total Debited',
      align: 'right',
      render: (w) => (
        <span className="font-medium text-muted tabular-nums">
          -₹{w.totalDebited.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'balance',
      header: 'Available Balance',
      align: 'right',
      render: (w) => (
        <span className="font-bold text-heading tabular-nums">
          ₹{w.balance.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'lastUpdated',
      header: 'Last Updated',
      render: (w) => <span className="text-xs text-muted">{w.lastUpdated}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (w) => (
        <button
          type="button"
          onClick={() => {
            setAdjustAgentId(w.agentId)
            setIsAdjustOpen(true)
          }}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-primary-200 bg-primary-50 px-2.5 text-[11px] font-semibold text-primary-700 hover:bg-primary-100 cursor-pointer transition-colors"
        >
          Adjust
        </button>
      ),
    },
  ]

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Wallet & Withdrawal Management
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Credit/debit agent wallets and approve or reject withdrawal requests
          </p>
        </div>

        <Button
          size="sm"
          variant="primary"
          icon={<Plus size={14} />}
          onClick={() => setIsAdjustOpen(true)}
        >
          Credit / Debit Wallet
        </Button>
      </div>

      <StatCardGrid stats={stats} columns={4} />

      <div className="inline-flex rounded-lg border border-border bg-surface p-0.5 text-xs shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`rounded-md px-3.5 py-1.5 font-medium transition-colors cursor-pointer ${activeTab === 'requests'
              ? 'bg-primary text-white'
              : 'text-muted hover:text-heading'
            }`}
        >
          Withdrawal Requests ({requestResponse.data?.summary?.pendingCount ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('wallets')}
          className={`rounded-md px-3.5 py-1.5 font-medium transition-colors cursor-pointer ${activeTab === 'wallets'
              ? 'bg-primary text-white'
              : 'text-muted hover:text-heading'
            }`}
        >
          Agent Wallets ({walletResponse.data?.pagination?.total ?? 0})
        </button>
      </div>

      {activeTab === 'requests' ? (
        <DataTable
          data={requests}
          columns={requestColumns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search request ID, agent..."
          searchKeys={['id', 'agentId', 'agentName', 'accountInfo']}
          serverSide={{
            page: requestPage,
            pageSize,
            totalItems: requestResponse.data?.pagination?.total ?? 0,
            search: requestSearch,
            filter: requestFilter,
            onPageChange: setRequestPage,
            onSearchChange: (value) => { setRequestPage(1); setRequestSearch(value) },
            onFilterChange: (value) => { setRequestPage(1); setRequestFilter(value) },
            filterOptions: [
              { label: 'All Requests', value: '' },
              { label: 'Pending', value: 'Pending' },
              { label: 'Approved', value: 'Approved' },
              { label: 'Rejected', value: 'Rejected' },
            ],
          }}
        />
      ) : (
        <DataTable
          data={wallets}
          columns={walletColumns}
          keyExtractor={(w) => w.agentId}
          searchPlaceholder="Search agent ID or name..."
          searchKeys={['agentId', 'agentName']}
          serverSide={{
            page: walletPage,
            pageSize,
            totalItems: walletResponse.data?.pagination?.total ?? 0,
            search: walletSearch,
            filter: '',
            onPageChange: setWalletPage,
            onSearchChange: (value) => { setWalletPage(1); setWalletSearch(value) },
            onFilterChange: () => undefined,
            filterOptions: [],
          }}
        />
      )}

      {isAdjustOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            onClick={() => setIsAdjustOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-modal animate-fade-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                <h3 className="text-base font-semibold text-heading">
                  Credit / Debit Agent Wallet
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAdjustOpen(false)}
                  className="rounded-lg p-1.5 text-muted hover:bg-surface-soft hover:text-heading cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleWalletAdjust} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-text mb-1">
                    Select Agent *
                  </label>
                  <select
                    value={adjustAgentId}
                    onChange={(e) => setAdjustAgentId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select an agent</option>
                    {walletOptions.map((w) => (
                      <option key={w.agentId} value={w.agentId}>
                        {w.agentId} — {w.agentName} (Bal: ₹
                        {w.balance.toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-text mb-1">
                    Adjustment Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAdjustType('credit')}
                      className={`py-2 rounded-lg border font-semibold cursor-pointer ${adjustType === 'credit'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                          : 'border-border bg-surface text-muted'
                        }`}
                    >
                      + Credit Funds
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustType('debit')}
                      className={`py-2 rounded-lg border font-semibold cursor-pointer ${adjustType === 'debit'
                          ? 'border-rose-600 bg-rose-50 text-rose-700'
                          : 'border-border bg-surface text-muted'
                        }`}
                    >
                      - Debit Funds
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-text mb-1">
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block font-medium text-text mb-1">
                    Remarks / Reason
                  </label>
                  <input
                    type="text"
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                    placeholder="e.g. Manual wallet top-up or adjustment"
                    className="input-field"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-border-subtle">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setIsAdjustOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" variant="primary">
                    Apply Adjustment
                  </Button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
