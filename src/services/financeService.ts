import api from '../api/axios'

export type QueryParams = Record<string, string | number | boolean | undefined>

export interface MappedWithdrawalRequest {
  id: string
  dbId: string
  agentId: string
  agentName: string
  amount: number
  method: 'Bank Wire' | 'UPI / IMPS' | 'Crypto USDT'
  accountInfo: string
  requestedAt: string
  status: 'Completed' | 'Rejected' | 'Approved' | 'Pending'
}

export interface MappedPayout {
  id: string
  memberId: string
  memberName: string
  method: 'Bank Wire' | 'UPI / IMPS' | 'Crypto USDT'
  date: string
  time: string
  grossAmount: string
  tdsDeduction: string
  netPayout: string
  status: 'Completed' | 'Rejected' | 'Pending'
}

export interface MappedWallet {
  userId: string
  agentId: string
  agentName: string
  designation: string
  balance: number
  totalCredited: number
  totalDebited: number
  lastUpdated: string
}

export interface ListResult<T> {
  items: T[]
  summary: Record<string, unknown>
  pagination: unknown
}

const number = (value: unknown): number => Number(value) || 0
const dateLabel = (value: unknown): string =>
  value ? new Date(String(value)).toLocaleDateString('en-IN') : ''
const dateTime = (value: unknown): { date: string; time: string } => {
  if (!value) return { date: '', time: '' }
  const date = new Date(String(value))
  return {
    date: date.toLocaleDateString('en-IN'),
    time: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
  }
}
const withdrawalStatus = (status: string): MappedWithdrawalRequest['status'] =>
  status === 'paid'
    ? 'Completed'
    : status === 'rejected'
      ? 'Rejected'
      : status === 'approved'
        ? 'Approved'
        : 'Pending'
const payoutMethod = (method: string): MappedWithdrawalRequest['method'] =>
  method === 'BANK' ? 'Bank Wire' : method === 'UPI' ? 'UPI / IMPS' : 'Crypto USDT'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapWithdrawalRequest = (row: any): MappedWithdrawalRequest => {
  const details = row.paymentDetails || {}
  const accountInfo = details.bankName
    ? `${details.bankName}${details.accountNumber ? ` ····${String(details.accountNumber).slice(-4)}` : ''}`
    : details.upiId || details.walletAddress || ''
  return {
    id: row.reference,
    dbId: row._id,
    agentId: row.user?.referralCode || row.user?._id || '',
    agentName: row.user?.name || 'Unknown member',
    amount: number(row.amount),
    method: payoutMethod(row.paymentMethod),
    accountInfo,
    requestedAt: dateLabel(row.createdAt),
    status: withdrawalStatus(row.status),
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapPayout = (row: any): MappedPayout => {
  const parts = dateTime(row.processedAt || row.updatedAt || row.createdAt)
  const mappedStatus = withdrawalStatus(row.status)
  return {
    id: row.reference,
    memberId: row.user?.referralCode || row.user?._id || '',
    memberName: row.user?.name || 'Unknown member',
    method: payoutMethod(row.paymentMethod),
    date: parts.date,
    time: parts.time,
    grossAmount: `₹${number(row.amount).toLocaleString('en-IN')}`,
    tdsDeduction: `₹${number(row.fee).toLocaleString('en-IN')}`,
    netPayout: `₹${number(row.netAmount).toLocaleString('en-IN')}`,
    status:
      mappedStatus === 'Completed'
        ? 'Completed'
        : mappedStatus === 'Rejected'
          ? 'Rejected'
          : 'Pending',
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapWallet = (row: any): MappedWallet => ({
  userId: row.userId,
  agentId: row.agentId,
  agentName: row.agentName,
  designation: row.designation || 'SO',
  balance: number(row.balance),
  totalCredited: number(row.totalCredited),
  totalDebited: number(row.totalDebited),
  lastUpdated: dateLabel(row.lastUpdated),
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapTransaction = (row: any): Record<string, unknown> => {
  const parts = dateTime(row.date)
  return { ...row, date: parts.date, time: parts.time }
}

export const financeService = {
  listWithdrawals: async (
    params: QueryParams = {}
  ): Promise<ListResult<MappedWithdrawalRequest>> => {
    const { data } = await api.get('/withdrawals', { params })
    if (!data.success) throw new Error(data.message || 'Failed to fetch withdrawal requests')
    return {
      items: data.data.items.map(mapWithdrawalRequest),
      summary: data.data.summary || {},
      pagination: data.pagination,
    }
  },
  listPayouts: async (params: QueryParams = {}): Promise<ListResult<MappedPayout>> => {
    const { data } = await api.get('/withdrawals', { params })
    if (!data.success) throw new Error(data.message || 'Failed to fetch payouts')
    return {
      items: data.data.items.map(mapPayout),
      summary: data.data.summary || {},
      pagination: data.pagination,
    }
  },
  processWithdrawal: async ({
    id,
    status,
    adminNote,
  }: {
    id: string
    status: string
    adminNote?: string
  }): Promise<unknown> => {
    const { data } = await api.put(`/withdrawals/${id}/process`, { status, adminNote })
    if (!data.success) throw new Error(data.message || 'Failed to process withdrawal')
    return data.data.withdrawal
  },
  listWallets: async (params: QueryParams = {}): Promise<ListResult<MappedWallet>> => {
    const { data } = await api.get('/admin/wallets', { params })
    if (!data.success) throw new Error(data.message || 'Failed to fetch wallets')
    return {
      items: data.data.items.map(mapWallet),
      summary: data.data.summary || {},
      pagination: data.pagination,
    }
  },
  adjustWallet: async (payload: Record<string, unknown>): Promise<unknown> => {
    const { data } = await api.put('/admin/wallet/adjust', payload)
    if (!data.success) throw new Error(data.message || 'Failed to adjust wallet')
    return data.data
  },
  listTransactions: async (
    params: QueryParams = {}
  ): Promise<ListResult<Record<string, unknown>>> => {
    const { data } = await api.get('/admin/transactions', { params })
    if (!data.success) throw new Error(data.message || 'Failed to fetch transactions')
    return {
      items: data.data.items.map(mapTransaction),
      summary: data.data.summary || {},
      pagination: data.pagination,
    }
  },
}
