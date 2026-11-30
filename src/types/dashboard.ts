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
  name: string
  phone?: string
  email?: string
  address?: string
  sponsorId: string
  sponsorName: string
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

export interface AgentPartner {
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
  name: string
  category: 'Agro Produce' | 'Essential Oils' | 'Farmland Package' | 'Wellness'
  price: number
  bv: number
  stock: number
  status: 'Selling' | 'Out of Stock' | 'Draft'
  description?: string
  image?: string
}

export interface ProductCategory {
  id: string
  name: string
  description: string
  productCount: number
  status: 'Active' | 'Inactive'
  createdAt: string
}

export interface PartnerInviteRequest {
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
  bv: number
}

export interface ProductOrder {
  id: string
  partnerId: string
  partnerName: string
  orderedForId: string
  orderedForName: string
  productName: string
  qty: number
  amount: number
  bv: number
  paymentMethod: 'Wallet' | 'UPI / IMPS' | 'Cash'
  orderDate: string
  status: 'Completed' | 'Pending' | 'Cancelled'
  items?: OrderLineItem[]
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
  grossAmount: string
  tdsDeduction: string
  netPayout: string
  status: 'Completed' | 'Pending' | 'Rejected'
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
