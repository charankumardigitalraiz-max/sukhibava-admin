export interface MetricItem {
  id: string
  title: string
  value: string
  change: string
  isPositive: boolean
  period: string
  accentColor: 'primary' | 'indigo' | 'emerald' | 'amber' | 'sky'
  sparkline: number[]
}

export interface ChartDataPoint {
  label: string
  value: number
  secondaryValue: number
}

export interface DepartmentTrendPoint {
  day: string
  ayurveda: number
  physio: number
  nutrition: number
  rehab: number
}

export interface IncomeStreamPoint {
  day: string
  binary: number
  direct: number
  leadership: number
  royalty: number
}

export interface RevenueBarData {
  label: string
  consultations: number
  therapy: number
  wellness: number
  total: number
}

export interface CommissionBarData {
  label: string
  directBonus: number
  binaryMatching: number
  levelIncome: number
  total: number
}

export interface HourlyTrafficData {
  hour: string
  count: number
  capacity: number
}

export interface PerformanceRingData {
  id: string
  label: string
  score: number
  color: string
  benchmark: string
}

export interface NetworkMember {
  id: string
  referralCode?: string
  name: string
  phone?: string
  email?: string
  address?: string
  sponsorId: string
  sponsorDbId?: string
  sponsorName: string
  sponsorPhone?: string
  sponsorJoinDate?: string
  sponsorDesignation?: string
  designation?: string
  joinDate: string
  placementLeg: 'Left' | 'Right'
  rank: 'Distributor' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Crown'
  personalBV: number
  teamBV: number
  downlineCount?: number
  upiTxnId?: string
  status: 'Active' | 'Inactive' | 'Grace Period'
}

export interface Agent {
  id: string
  agentId: string
  userId: string
  name: string
  designation: string
  directCommission: number
  referralCommission: number
  sponsorId: string
  sponsorName: string
  phone: string
  email?: string
  address?: string
  bankName?: string
  accountHolder?: string
  accountNumber?: string
  ifscCode?: string
  upiId?: string
  panNumber?: string
  agentDate: string
  totalMembers: number
  status: 'Active' | 'Inactive'
}

export interface SupportTicket {
  id: string
  userId: string
  userName: string
  subject: string
  category: 'Payout' | 'Account' | 'Order' | 'General'
  createdAt: string
  status: 'Open' | 'Resolved'
}

export interface ProductItem {
  id: string
  dbId?: string
  name: string
  category: string
  categoryId?: string
  price: number
  discountPrice?: number | null
  bv: number
  stock: number
  status: 'Selling' | 'Out of Stock' | 'Draft'
  description?: string
  image?: string
}

export interface ProductCategory {
  id: string
  dbId?: string
  name: string
  description: string
  productCount: number
  status: 'Active' | 'Inactive'
  createdAt: string
}

export interface AgentInviteRequest {
  id: string
  token: string
  inviteUrl: string
  userId: string
  name: string
  phone: string
  sponsorId: string
  sponsorName: string
  designation: 'SO' | 'AO' | 'DO'
  submittedAt: string
  linkStatus: 'Single-Use Active' | 'Used' | 'Expired'
  approvalStatus: 'Pending' | 'Approved' | 'Rejected'
  generatedUsername?: string
  generatedPassword?: string
}

export interface OrderLineItem {
  productId: string
  productName: string
  category?: string
  image?: string
  qty: number
  price: number
  discountPrice?: number | null
  bv: number
}

export interface ProductOrder {
  id: string
  dbId?: string
  agentId: string
  agentName: string
  orderedForId: string
  orderedForName: string
  productName: string
  qty: number
  amount: number
  bv: number
  paymentMethod: 'Wallet' | 'UPI / IMPS' | 'Cash' | 'Cash / Counter' | 'Bank Transfer'
  paymentReference?: string
  notes?: string
  orderDate: string
  status: 'Completed' | 'Pending' | 'Cancelled'
  items?: OrderLineItem[]
  agentDetails?: { phone?: string; email?: string; designation?: string }
  customerDetails?: {
    phone?: string
    status?: string
    address?: string
    sponsorId?: string
    sponsorName?: string
  }
}

export interface CommissionRecord {
  id: string
  memberId: string
  memberName: string
  type: 'Direct Referral' | 'Binary Pair Match' | 'Leadership Pool' | 'Rank Bonus'
  date: string
  amount: string
  points: number
  status: 'Credited' | 'Processing' | 'Held'
}

export interface PayoutTransaction {
  id: string
  memberId: string
  memberName: string
  method: 'Bank Wire' | 'UPI / IMPS' | 'Crypto USDT'
  date: string
  time?: string
  grossAmount: string
  tdsDeduction: string
  netPayout: string
  status: 'Completed' | 'Pending' | 'Rejected'
}

export interface AdminTransaction {
  id: string
  type: 'Order Payment' | 'Order Debit' | 'Commission Credit' | 'Wallet Top-up' | 'Payout Settlement'
  referenceId: string
  paymentReference?: string
  memberId: string
  memberName: string
  description: string
  paymentMethod: 'Wallet' | 'UPI / IMPS' | 'Cash' | 'Cash / Counter' | 'Bank Transfer' | 'Bank Wire' | 'Gateway' | 'Wallet Credit'
  amount: number
  direction: 'credit' | 'debit'
  date: string
  time: string
  status: 'Completed' | 'Pending' | 'Failed'
}

export interface AgentWalletAccount {
  userId?: string
  agentId: string
  agentName: string
  designation: 'SO' | 'AO' | 'DO'
  balance: number
  totalCredited: number
  totalDebited: number
  lastUpdated: string
}

export interface WalletWithdrawalRequest {
  id: string
  dbId?: string
  agentId: string
  agentName: string
  amount: number
  method: 'Bank Wire' | 'UPI / IMPS' | 'Crypto USDT'
  accountInfo: string
  requestedAt: string
  status: 'Pending' | 'Approved' | 'Rejected'
}

export interface EPinRecord {
  id: string
  code: string
  packageName: string
  value: number
  bv: number
  assignedToId?: string
  assignedToName?: string
  createdAt: string
  usedById?: string
  usedByName?: string
  usedAt?: string
  status: 'Unused' | 'Used'
}

export interface TreeNode {
  id: string
  name: string
  rank: string
  leftBV: number
  rightBV: number
  leftCount: number
  rightCount: number
  leftChild?: TreeNode
  rightChild?: TreeNode
  sponsorId?: string
  sponsorName?: string
  placementLeg?: 'Left' | 'Right'
  personalPV?: number
  joinDate?: string
  status?: 'Active' | 'Grace Period' | 'Inactive'
  level?: number
}
