import React, { useState, useMemo, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  X,
  Users,
  Briefcase,
  UserCheck,
  Clock,
  Link2,
  Copy,
  Check,
  CheckCircle2,
  XCircle,
  KeyRound,
} from 'lucide-react'
import { networkMembersList } from '../../data/mockData'
import {
  useUsers,
  useAgentCommissions,
} from '../../hooks/useUsers'
import type { Agent, AgentInviteRequest } from '../../types/dashboard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { Button } from '../../components/common/Button'
import { Avatar } from '../../components/common/Avatar'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal'
import { TableActions } from '../../components/common/TableActions'

interface AgentsPageProps {
  initialAgentId?: string | null
  onClearInitialAgent?: () => void
}

export const AgentsPage: React.FC<AgentsPageProps> = ({
  initialAgentId: _initialAgentId,
  onClearInitialAgent: _onClearInitialAgent,
}) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const { data: agentsResponse, isFetching: isAgentsFetching } = useUsers({
    role: 'agent',
    page,
    limit: pageSize,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  })
  const { data: commissionsData } = useAgentCommissions()


  const agents: Agent[] = useMemo(() => {
    const list = agentsResponse?.data || []
    const defaultRates = {
      SO: { direct: 5, referral: 2 },
      AO: { direct: 6, referral: 2.5 },
      DO: { direct: 8, referral: 3 },
    }
    const commissionRates = { ...defaultRates }
    commissionsData?.forEach((commission: any) => {
      if (commissionRates[commission.designation as keyof typeof commissionRates]) {
        commissionRates[commission.designation as keyof typeof commissionRates] = {
          direct: commission.direct,
          referral: commission.referral,
        }
      }
    })

    return list.map((u: any) => ({
      id: u._id || u.id,
      agentId: u.referralCode || u._id || u.id,
      userId: u.referralCode || u._id || u.id,
      name: u.name || 'Unnamed Agent',
      phone: u.phone || '',
      email: u.email || '',
      address: u.address?.line1 || u.address?.city || '',
      designation: (u.designation as 'SO' | 'AO' | 'DO') || 'SO',
      directCommission: commissionRates[(u.designation as 'SO' | 'AO' | 'DO') || 'SO'].direct,
      referralCommission: commissionRates[(u.designation as 'SO' | 'AO' | 'DO') || 'SO'].referral,
      sponsorId: u.sponsorDetails?.referralCode || u.sponsor || u.referredBy || '—',
      sponsorName: u.sponsorDetails?.name || u.referredDetails?.name || 'Direct',
      agentDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—',
      totalMembers: (u.leftCount ?? 0) + (u.rightCount ?? 0),
      activeMembers: (u.leftCount ?? 0) + (u.rightCount ?? 0),
      totalBV: u.personalBV ?? 0,
      totalEarning: Math.round(
        ((u.personalBV ?? 0) *
          (commissionRates[(u.designation as 'SO' | 'AO' | 'DO') || 'SO'].direct +
            commissionRates[(u.designation as 'SO' | 'AO' | 'DO') || 'SO'].referral)) /
        100
      ),
      monthlyTarget: 50000,
      achievedTarget: u.personalBV ?? 0,
      status: u.status === 'active' ? 'Active' : 'Inactive',
      bankName: u.bankDetails?.bankName || '',
      accountHolder: u.bankDetails?.accountHolder || '',
      accountNumber: u.bankDetails?.accountNumber || '',
      ifscCode: u.bankDetails?.ifscCode || '',
      upiId: u.bankDetails?.upiId || '',
      panNumber: u.bankDetails?.panNumber || '',
    }))
  }, [agentsResponse, commissionsData])

  const [requests, setRequests] = useState<AgentInviteRequest[]>([])
  const [agentView, setAgentView] = useState<'approved' | 'requests'>('approved')

  const [editingAgent, setEditingAgent] = useState<Agent | null>(null)
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    designation: 'SO' as 'SO' | 'AO' | 'DO',
    status: 'Active' as 'Active' | 'Inactive',
    bankName: '',
    accountHolder: '',
    accountNumber: '',
    ifscCode: '',
    upiId: '',
    panNumber: '',
  })
  const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null)
  const [isAddAgentOpen, setIsAddAgentOpen] = useState(false)
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [generatedInvite, setGeneratedInvite] = useState<AgentInviteRequest | null>(null)
  const [requestToApprove, setRequestToApprove] = useState<AgentInviteRequest | null>(null)
  const [approvalDesignation, setApprovalDesignation] = useState<'SO' | 'AO' | 'DO'>('SO')
  const [approvedCredentials, setApprovedCredentials] = useState<{
    name: string
    username: string
    password: string
    designation: string
  } | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const [agentUserId, setAgentUserId] = useState('')
  const [agentDesignation, setAgentDesignation] = useState<'SO' | 'AO' | 'DO'>('SO')
  const [inviteUserId, setInviteUserId] = useState('SB260107')
  const [inviteDesignation, setInviteDesignation] = useState<'SO' | 'AO' | 'DO'>('SO')

  const [previewInvite, setPreviewInvite] = useState<AgentInviteRequest | null>(null)
  const [formSponsorId, setFormSponsorId] = useState('')
  const [formApplicantName, setFormApplicantName] = useState('')
  const [formApplicantPhone, setFormApplicantPhone] = useState('')

  const stats = (agentsResponse as any)?.stats as
    | {
      totalUsers?: number
      activeUsers?: number
    }
    | undefined

  const kpiStats: StatItem[] = [
    {
      id: 'total_agents',
      title: 'Total Agents',
      value: (stats?.totalUsers ?? agents.length).toLocaleString(),
      icon: Briefcase,
      color: 'primary',
    },
    {
      id: 'active_agents',
      title: 'Active Agents',
      value: (stats?.activeUsers ?? agents.filter((a) => a.status === 'Active').length).toLocaleString(),
      icon: UserCheck,
      color: 'emerald',
    },
    // {
    //   id: 'pending_requests',
    //   title: 'Pending Requests',
    //   value: requests.filter((r) => r.approvalStatus === 'Pending').length.toLocaleString(),
    //   icon: Clock,
    //   color: 'amber',
    // },
    {
      id: 'agent_members',
      title: 'Team Members',
      value: agents.reduce((sum, a) => sum + a.totalMembers, 0).toLocaleString(),
      icon: Users,
      color: 'sky',
    },
  ]

  const copyText = (text: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
    }
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1800)
  }

  const openEditAgentModal = (agent: Agent) => {
    setEditingAgent(agent)
    setEditForm({
      name: agent.name,
      phone: agent.phone,
      email: agent.email || '',
      address: agent.address || '',
      designation: (agent.designation as 'SO' | 'AO' | 'DO') || 'SO',
      status: agent.status,
      bankName: agent.bankName || '',
      accountHolder: agent.accountHolder || agent.name,
      accountNumber: agent.accountNumber || '',
      ifscCode: agent.ifscCode || '',
      upiId: agent.upiId || '',
      panNumber: agent.panNumber || '',
    })
  }

  const handleSaveEditedAgent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingAgent || !editForm.name.trim()) return
    const commissionMap = {
      SO: { direct: 5, referral: 2 },
      AO: { direct: 6, referral: 2.5 },
      DO: { direct: 8, referral: 3 },
    }
    const rates = commissionMap[editForm.designation]
    const updated: Agent = {
      ...editingAgent,
      name: editForm.name.trim(),
      phone: editForm.phone.trim(),
      email: editForm.email.trim(),
      address: editForm.address.trim(),
      designation: editForm.designation,
      directCommission: rates.direct,
      referralCommission: rates.referral,
      status: editForm.status,
      bankName: editForm.bankName.trim(),
      accountHolder: editForm.accountHolder.trim(),
      accountNumber: editForm.accountNumber.trim(),
      ifscCode: editForm.ifscCode.trim().toUpperCase(),
      upiId: editForm.upiId.trim(),
      panNumber: editForm.panNumber.trim().toUpperCase(),
    }
    setEditingAgent(null)
  }

  const handleBecomeAgent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!agentUserId.trim()) return
    // const matched = networkMembersList.find((u) => u.id.toLowerCase() === agentUserId.trim().toLowerCase())
    // const commissionMap = {
    //   SO: { direct: 5, referral: 2 },
    //   AO: { direct: 6, referral: 2.5 },
    //   DO: { direct: 8, referral: 3 },
    // }
    // const rates = commissionMap[agentDesignation]
    // const created: Agent = {
    //   id: `AG-${Date.now()}`,
    //   agentId: `AG260${207 + agents.length}`,
    //   userId: matched ? matched.id : agentUserId.trim().toUpperCase(),
    //   name: matched ? matched.name : 'New Agent',
    //   designation: agentDesignation,
    //   directCommission: rates.direct,
    //   referralCommission: rates.referral,
    //   sponsorId: matched ? matched.sponsorId : 'SB260001',
    //   sponsorName: matched ? matched.sponsorName : 'Sanjay Rao',
    //   phone: matched?.phone || '+91 98480 00000',
    //   agentDate: '30 Nov 2026',
    //   totalMembers: matched?.downlineCount ?? 0,
    //   status: 'Active',
    // }
    // setAgents([created, ...agents])
    setAgentUserId('')
    setIsAddAgentOpen(false)
  }

  const confirmRemoveAgent = () => {
    if (!agentToDelete) return
    setAgentToDelete(null)
  }

  const handleGenerateInviteLink = (e: React.FormEvent) => {
    e.preventDefault()
    const targetUser = networkMembersList.find((u) => u.id === inviteUserId) || networkMembersList[0]
    const randomToken = `SB-INV-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
    const created: AgentInviteRequest = {
      id: `REQ-${304 + requests.length}`,
      token: randomToken,
      inviteUrl: `https://sukhibhava.app/agent-apply?token=${randomToken}`,
      userId: targetUser.id,
      name: targetUser.name,
      phone: targetUser.phone || '+91 98480 00000',
      sponsorId: targetUser.sponsorId,
      sponsorName: targetUser.sponsorName,
      designation: inviteDesignation,
      submittedAt: '30 Nov 2026',
      linkStatus: 'Single-Use Active',
      approvalStatus: 'Pending',
    }
    setRequests([created, ...requests])
    setGeneratedInvite(created)
  }

  const openApproveModal = (req: AgentInviteRequest) => {
    setApprovalDesignation(req.designation || 'SO')
    setRequestToApprove(req)
  }

  const handleApproveRequest = (req: AgentInviteRequest, assignedDesignation: 'SO' | 'AO' | 'DO') => {
    const newAgentId = `AG260${207 + agents.length}`
    const tempPassword = `SB@${Math.floor(1000 + Math.random() * 9000)}`
    const commissionMap = {
      SO: { direct: 5, referral: 2 },
      AO: { direct: 6, referral: 2.5 },
      DO: { direct: 8, referral: 3 },
    }
    const rates = commissionMap[assignedDesignation]
    const newAgent: Agent = {
      id: `AG-${Date.now()}`,
      agentId: newAgentId,
      userId: req.userId,
      name: req.name,
      designation: assignedDesignation,
      directCommission: rates.direct,
      referralCommission: rates.referral,
      sponsorId: req.sponsorId,
      sponsorName: req.sponsorName,
      phone: req.phone,
      agentDate: '30 Nov 2026',
      totalMembers: 0,
      status: 'Active',
    }
    // setAgents((prev) => [newAgent, ...prev])
    setRequests((prev) =>
      prev.map((r) =>
        r.id === req.id
          ? {
            ...r,
            designation: assignedDesignation,
            linkStatus: 'Used',
            approvalStatus: 'Approved',
            generatedUsername: newAgentId,
            generatedPassword: tempPassword,
          }
          : r
      )
    )
    setRequestToApprove(null)
    setApprovedCredentials({
      name: req.name,
      username: newAgentId,
      password: tempPassword,
      designation: assignedDesignation,
    })
  }

  const handleRejectRequest = (id: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, linkStatus: 'Expired', approvalStatus: 'Rejected' } : r))
    )
  }

  const openPreviewInviteForm = (req: AgentInviteRequest) => {
    setPreviewInvite(req)
    setFormApplicantName(req.name)
    setFormApplicantPhone(req.phone)
    setFormSponsorId(req.sponsorId)
  }

  const handleSubmitInviteForm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!previewInvite || !formSponsorId.trim()) return
    const enteredSponsorId = formSponsorId.trim().toUpperCase()
    const matchedSponsor =
      networkMembersList.find((u) => u.id === enteredSponsorId) ||
      agents.find((a) => a.userId === enteredSponsorId || a.agentId === enteredSponsorId)
    setRequests((prev) =>
      prev.map((r) =>
        r.id === previewInvite.id
          ? {
            ...r,
            name: formApplicantName.trim() || r.name,
            phone: formApplicantPhone.trim() || r.phone,
            sponsorId: enteredSponsorId,
            sponsorName: matchedSponsor ? matchedSponsor.name : 'Team Sponsor',
            linkStatus: 'Used',
            submittedAt: '30 Nov 2026',
          }
          : r
      )
    )
    setPreviewInvite(null)
  }

  const agentColumns: Column<Agent>[] = [
    {
      key: 'agentId',
      header: 'Agent ID',
      sortable: true,
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-primary-700">{item.userId}</span>
      ),
    },
    {
      key: 'designation',
      header: 'Designation',
      sortable: true,
      render: (item) => (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-secondary-200 bg-secondary-50 px-2 py-0.5 text-xs font-medium text-secondary-700">
          <span>{item.designation}</span>
          {/* <span className="text-[11px] opacity-80">
            ({item.directCommission}% - {item.referralCommission}%)
          </span> */}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Agent Name',
      sortable: true,
      render: (item) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={item.name} size="sm" />
          <div>
            <div className="text-sm font-medium text-heading leading-snug">{item.name}</div>
            <div className="text-xs font-mono text-muted leading-snug">{item.userId}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'sponsorName',
      header: 'Sponsor',
      sortable: true,
      render: (item) => (
        <div>
          <div className="font-mono text-xs font-semibold tracking-wider text-primary leading-snug">
            {item.sponsorId}
          </div>
          <div className="text-xs font-medium text-text/80 mt-0.5 leading-snug">{item.sponsorName}</div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (item) => <span className="text-xs text-text">{item.phone}</span>,
    },
    {
      key: 'agentDate',
      header: 'Join Date',
      sortable: true,
      render: (item) => <span className="text-[13px] font-medium text-text tabular-nums">{item.agentDate}</span>,
    },
    {
      key: 'totalMembers',
      header: 'Total Members',
      align: 'center',
      sortable: true,
      render: (item) => (
        <span className="text-xs font-semibold text-heading tabular-nums">
          {item.totalMembers}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'center',
      sortable: true,
      render: (item) => {
        const badgeStyle =
          item?.status === 'Active'
            ? 'bg-primary-50 text-primary-700 border-primary-200'
            : 'bg-rose-50 text-rose-700 border-rose-200'
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeStyle}`}
          >
            {item?.status}
          </span>
        )
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <TableActions
          onView={() => navigate(`/agents/details?id=${item.id}`)}
          onEdit={() => openEditAgentModal(item)}
          onDelete={() => setAgentToDelete(item)}
          viewTitle="View Agent"
          editTitle="Edit Agent"
          deleteTitle="Remove Agent"
        />
      ),
    },
  ]

  const editAgentModal = editingAgent && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
      <form
        onSubmit={handleSaveEditedAgent}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <h3 className="text-base font-semibold text-heading">
            Edit Agent · {editingAgent.agentId}
          </h3>
          <button
            type="button"
            onClick={() => setEditingAgent(null)}
            className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 py-4 text-xs sm:grid-cols-2">
          <div>
            <label className="block text-muted mb-1 font-medium">Full Name *</label>
            <input
              type="text"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">Phone *</label>
            <input
              type="text"
              required
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">Email</label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">Designation</label>
            <select
              value={editForm.designation}
              onChange={(e) => setEditForm({ ...editForm, designation: e.target.value as 'SO' | 'AO' | 'DO' })}
              className="input-field"
            >
              <option value="SO">SO — Sales Officer (5% / 2%)</option>
              <option value="AO">AO — Area Officer (6% / 2.5%)</option>
              <option value="DO">DO — District Officer (8% / 3%)</option>
            </select>
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">Status</label>
            <select
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value as 'Active' | 'Inactive' })}
              className="input-field"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">Address</label>
            <input
              type="text"
              value={editForm.address}
              onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">Bank Name</label>
            <input
              type="text"
              value={editForm.bankName}
              onChange={(e) => setEditForm({ ...editForm, bankName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">Account Holder</label>
            <input
              type="text"
              value={editForm.accountHolder}
              onChange={(e) => setEditForm({ ...editForm, accountHolder: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">Account Number</label>
            <input
              type="text"
              value={editForm.accountNumber}
              onChange={(e) => setEditForm({ ...editForm, accountNumber: e.target.value })}
              className="input-field font-mono"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">IFSC Code</label>
            <input
              type="text"
              value={editForm.ifscCode}
              onChange={(e) => setEditForm({ ...editForm, ifscCode: e.target.value })}
              className="input-field font-mono uppercase"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">UPI ID</label>
            <input
              type="text"
              value={editForm.upiId}
              onChange={(e) => setEditForm({ ...editForm, upiId: e.target.value })}
              className="input-field font-mono"
            />
          </div>
          <div>
            <label className="block text-muted mb-1 font-medium">PAN Number</label>
            <input
              type="text"
              value={editForm.panNumber}
              onChange={(e) => setEditForm({ ...editForm, panNumber: e.target.value })}
              className="input-field font-mono uppercase"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditingAgent(null)}>
            Cancel
          </Button>
          <Button type="submit" size="sm" variant="primary">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  )

  useEffect(() => {
    const editAgent = (location.state as { editAgent?: Agent } | null)?.editAgent
    if (editAgent) {
      openEditAgentModal(editAgent)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Agents
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Manage approved agents, single-use invite links, and onboarding approvals
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            icon={<Link2 size={14} />}
            onClick={() => {
              setGeneratedInvite(null)
              setIsInviteModalOpen(true)
            }}
          >
            Generate Invite Link
          </Button>
        </div>
      </div>

      <StatCardGrid stats={kpiStats} columns={4} />

      <DataTable
        data={agents}
        columns={agentColumns}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search by Agent ID, name, phone, or email..."
        searchKeys={['agentId', 'userId', 'name', 'designation', 'phone', 'email']}
        serverSide={{
          page,
          pageSize,
          totalItems: (agentsResponse as any)?.pagination?.total ?? 0,
          search,
          filter: statusFilter,
          isLoading: isAgentsFetching,
          onPageChange: setPage,
          onSearchChange: (value) => {
            setPage(1)
            setSearch(value)
          },
          onFilterChange: (value) => {
            setPage(1)
            setStatusFilter(value)
          },
          filterOptions: [
            { label: 'All Agents', value: '' },
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
            { label: 'Blocked', value: 'blocked' },
          ],
        }}
      />

      {/* Become an Agent Modal */}
      {isAddAgentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={handleBecomeAgent}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-base font-semibold text-heading">Become a Agent</h3>
              <button
                type="button"
                onClick={() => setIsAddAgentOpen(false)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <div>
                <label className="block text-muted mb-1 font-medium">User ID</label>
                <input
                  type="text"
                  required
                  value={agentUserId}
                  onChange={(e) => setAgentUserId(e.target.value)}
                  placeholder="e.g. SB260107"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-muted mb-1 font-medium">Designation</label>
                <select
                  value={agentDesignation}
                  onChange={(e) => setAgentDesignation(e.target.value as 'SO' | 'AO' | 'DO')}
                  className="input-field"
                >
                  <option value="SO">SO — Sales Officer (5% - 2%)</option>
                  <option value="AO">AO — Area Officer (6% - 2.5%)</option>
                  <option value="DO">DO — District Officer (8% - 3%)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAddAgentOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                Assign Agent
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Generate Single-Use Admin Invite Link Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-base font-semibold text-heading">
                Generate Agent Invite Link
              </h3>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {!generatedInvite ? (
              <form onSubmit={handleGenerateInviteLink} className="space-y-3 py-4 text-xs">
                <p className="rounded-lg border border-primary-200 bg-primary-50 p-2.5 text-[11px] text-primary-800">
                  Admin-only single-use link: locked to the selected user and expires automatically once submitted. Users cannot reuse or share it.
                </p>
                <div>
                  <label className="block text-muted mb-1 font-medium">Select User</label>
                  <select
                    value={inviteUserId}
                    onChange={(e) => setInviteUserId(e.target.value)}
                    className="input-field"
                  >
                    {networkMembersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.id} — {u.name} ({u.phone})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-muted mb-1 font-medium">Target Designation</label>
                  <select
                    value={inviteDesignation}
                    onChange={(e) => setInviteDesignation(e.target.value as 'SO' | 'AO' | 'DO')}
                    className="input-field"
                  >
                    <option value="SO">SO — Sales Officer (5% - 2%)</option>
                    <option value="AO">AO — Area Officer (6% - 2.5%)</option>
                    <option value="DO">DO — District Officer (8% - 3%)</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setIsInviteModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" variant="primary" icon={<Link2 size={14} />}>
                    Generate Link
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 py-4 text-xs">
                <div className="rounded-lg border border-primary-200 bg-primary-50 p-3">
                  <div className="font-semibold text-primary-800 mb-1">
                    Single-Use Link Created for {generatedInvite.name} ({generatedInvite.userId})
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      readOnly
                      value={generatedInvite.inviteUrl}
                      className="input-field font-mono text-xs"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      icon={copiedKey === 'modal-link' ? <Check size={14} /> : <Copy size={14} />}
                      onClick={() => copyText(generatedInvite.inviteUrl, 'modal-link')}
                    >
                      {copiedKey === 'modal-link' ? 'Copied' : 'Copy'}
                    </Button>
                  </div>
                </div>
                <div className="flex justify-end border-t border-border-subtle pt-3">
                  <Button size="sm" variant="secondary" onClick={() => setIsInviteModalOpen(false)}>
                    Done
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Approve & Assign Designation Modal */}
      {requestToApprove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleApproveRequest(requestToApprove, approvalDesignation)
            }}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-base font-semibold text-heading">
                Approve Agent Request
              </h3>
              <button
                type="button"
                onClick={() => setRequestToApprove(null)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <div className="rounded-lg border border-border-subtle bg-surface-soft/50 p-3">
                <div className="font-semibold text-heading text-sm">{requestToApprove.name}</div>
                <div className="text-muted font-mono mt-0.5">
                  {requestToApprove.userId} · Sponsor: {requestToApprove.sponsorId}
                </div>
              </div>
              <div>
                <label className="block text-muted mb-1 font-medium">
                  Assign Agent Designation
                </label>
                <select
                  value={approvalDesignation}
                  onChange={(e) => setApprovalDesignation(e.target.value as 'SO' | 'AO' | 'DO')}
                  className="input-field"
                >
                  <option value="SO">SO — Sales Officer (5% Direct / 2% Referral)</option>
                  <option value="AO">AO — Area Officer (6% Direct / 2.5% Referral)</option>
                  <option value="DO">DO — District Officer (8% Direct / 3% Referral)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button type="button" size="sm" variant="ghost" onClick={() => setRequestToApprove(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                Approve &amp; Generate Credentials
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Agent Credentials Generated Modal */}
      {approvedCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                  <KeyRound size={15} />
                </div>
                <h3 className="text-base font-semibold text-heading">Agent Credentials Ready</h3>
              </div>
              <button
                type="button"
                onClick={() => setApprovedCredentials(null)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <p className="text-muted">
                <span className="font-semibold text-heading">{approvedCredentials.name}</span> is now approved as{' '}
                <span className="font-semibold text-secondary-700">{approvedCredentials.designation}</span>. Share these login credentials:
              </p>
              <div className="rounded-lg border border-border bg-page p-3 space-y-2 font-mono">
                <div className="flex justify-between">
                  <span className="text-muted">Agent ID / Username:</span>
                  <span className="font-bold text-heading">{approvedCredentials.username}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Temporary Password:</span>
                  <span className="font-bold text-primary-700">{approvedCredentials.password}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button
                size="sm"
                variant="secondary"
                icon={copiedKey === 'creds' ? <Check size={14} /> : <Copy size={14} />}
                onClick={() =>
                  copyText(
                    `Sukhibhava Agent Login\nUsername: ${approvedCredentials.username}\nPassword: ${approvedCredentials.password}`,
                    'creds'
                  )
                }
              >
                {copiedKey === 'creds' ? 'Copied' : 'Copy Credentials'}
              </Button>
              <Button size="sm" variant="primary" onClick={() => setApprovedCredentials(null)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Agent Registration Form Preview */}
      {previewInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSubmitInviteForm}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div>
                <h3 className="text-base font-semibold text-heading">Agent Registration Form</h3>
                <p className="text-[11px] font-mono text-muted">
                  Token: {previewInvite.token} (Single-Use)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewInvite(null)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <div>
                <label className="block text-muted mb-1 font-medium">Full Name</label>
                <input
                  type="text"
                  required
                  value={formApplicantName}
                  onChange={(e) => setFormApplicantName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-muted mb-1 font-medium">Phone Number</label>
                <input
                  type="text"
                  required
                  value={formApplicantPhone}
                  onChange={(e) => setFormApplicantPhone(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-muted mb-1 font-medium">
                  Sponsor ID (Who referred you to join the team)
                </label>
                <input
                  type="text"
                  required
                  value={formSponsorId}
                  onChange={(e) => setFormSponsorId(e.target.value)}
                  placeholder="e.g. SB260103"
                  className="input-field font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button type="button" size="sm" variant="ghost" onClick={() => setPreviewInvite(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                Submit Application
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(agentToDelete)}
        title="Remove Agent"
        message={`Are you sure you want to remove ${agentToDelete?.name} (${agentToDelete?.agentId}) from Agents?`}
        confirmLabel="Remove"
        onConfirm={confirmRemoveAgent}
        onCancel={() => setAgentToDelete(null)}
      />
      {editAgentModal}
    </div>
  )
}
