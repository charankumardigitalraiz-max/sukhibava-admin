import api from '../api/axios'

export interface MappedGenealogyNode {
  id: string
  dbId: string
  name: string
  role: 'Admin' | 'Agent' | 'User'
  phone: string
  joinDate: string
  status: 'Active' | 'Inactive'
  sponsorId: string
  sponsorName: string
  totalDownline: number
  totalBV: number
  myBusiness: number
  children: MappedGenealogyNode[]
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapTreeNode = (user: any): MappedGenealogyNode => {
  const sponsor = user.sponsor || user.referredBy
  const personalBV = Number(user.personalBV) || 0
  const children: MappedGenealogyNode[] = (user.children || []).map(mapTreeNode)
  return {
    id: user.referralCode || user._id,
    dbId: user._id,
    name: user.name || 'Unnamed Member',
    role: user.role === 'admin' ? 'Admin' : user.role === 'agent' ? 'Agent' : 'User',
    phone: user.phone || '',
    joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : '',
    status: user.status === 'active' ? 'Active' : 'Inactive',
    sponsorId: sponsor?.referralCode || '',
    sponsorName: sponsor?.name || '',
    totalDownline: children.length + children.reduce((sum, child) => sum + child.totalDownline, 0),
    totalBV: personalBV + children.reduce((sum, child) => sum + child.totalBV, 0),
    myBusiness: personalBV,
    children,
  }
}

export const genealogyService = {
  getTree: async (): Promise<MappedGenealogyNode> => {
    const { data } = await api.get('/genealogy/tree', { params: { levels: 10 } })
    if (!data.success) throw new Error(data.message || 'Failed to fetch genealogy tree')
    return mapTreeNode(data.data.tree)
  },
}
