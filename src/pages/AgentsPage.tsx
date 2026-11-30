import React, { useState } from 'react'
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
import { networkMembersList, agentsPartnersList, partnerInviteRequestsList } from '../data/mockData'
import type { AgentPartner, PartnerInviteRequest } from '../types/dashboard'
import { DataTable, type Column } from '../components/common/DataTable'
import { Button } from '../components/common/Button'
import { Avatar } from '../components/common/Avatar'
import { StatCardGrid, type StatItem } from '../components/common/StatCard'
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal'
import { TableActions } from '../components/common/TableActions'
import { PartnerDetailsPage } from './PartnerDetailsPage'

interface AgentsPageProps {
  initialAgentId?: string | null
  onClearInitialAgent?: () => void
}

export const AgentsPage: React.FC<AgentsPageProps> = ({
  initialAgentId,
  onClearInitialAgent,
}) => {
  const [agents, setAgents] = useState<AgentPartner[]>(agentsPartnersList)
  const [requests, setRequests] = useState<PartnerInviteRequest[]>(partnerInviteRequestsList)
  const [agentView, setAgentView] = useState<'approved' | 'requests'>('approved')

  const [selectedAgent, setSelectedAgent] = useState<AgentPartner | null>(() =>
    initialAgentId
      ? agentsPartnersList.find((a) => a.agentId === initialAgentId) ?? null
      : null
  )
  const [editingPartner, setEditingPartner] = useState<AgentPartner | null>(null)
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
  const [agentToDelete, setAgentToDelete] = useState<AgentPartner | null>(null)
  const [isAddAgentOpen, setIsAddAgentOpen] = useState(false)
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [generatedInvite, setGeneratedInvite] = useState<PartnerInviteRequest | null>(null)
  const [requestToApprove, setRequestToApprove] = useState<PartnerInviteRequest | null>(null)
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

  const [previewInvite, setPreviewInvite] = useState<PartnerInviteRequest | null>(null)
  const [formSponsorId, setFormSponsorId] = useState('')
  const [formApplicantName, setFormApplicantName] = useState('')
  const [formApplicantPhone, setFormApplicantPhone] = useState('')

  const kpiStats: StatItem[] = [
    {
      id: 'total_agents',
      title: 'Total Partners',
      value: agents.length.toLocaleString(),
      icon: Briefcase,
      color: 'primary',
    },
    {
      id: 'active_agents',
      title: 'Active Partners',
      value: agents.filter((a) => a.status === 'Active').length.toLocaleString(),
      icon: UserCheck,
      color: 'emerald',
    },
    {
      id: 'pending_requests',
      title: 'Pending Requests',
      value: requests.filter((r) => r.approvalStatus === 'Pending').length.toLocaleString(),
      icon: Clock,
      color: 'amber',
    },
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

  const openEditPartnerModal = (partner: AgentPartner) => {
    setEditingPartner(partner)
    setEditForm({
      name: partner.name,
      phone: partner.phone,
      email: partner.email || '',
      address: partner.address || '',
      designation: (partner.designation as 'SO' | 'AO' | 'DO') || 'SO',
      status: partner.status,
      bankName: partner.bankName || '',
      accountHolder: partner.accountHolder || partner.name,
      accountNumber: partner.accountNumber || '',
      ifscCode: partner.ifscCode || '',
      upiId: partner.upiId || '',
      panNumber: partner.panNumber || '',
    })
  }

  const handleSaveEditedPartner = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingPartner || !editForm.name.trim()) return
    const commissionMap = {
      SO: { direct: 5, referral: 2 },
      AO: { direct: 6, referral: 2.5 },
      DO: { direct: 8, referral: 3 },
    }
    const rates = commissionMap[editForm.designation]
    const updated: AgentPartner = {
      ...editingPartner,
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
    setAgents((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
    if (selectedAgent?.id === updated.id) {
      setSelectedAgent(updated)
    }
    setEditingPartner(null)
  }

  const handleBecomeAgent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!agentUserId.trim()) return
    const matched = networkMembersList.find((u) => u.id.toLowerCase() === agentUserId.trim().toLowerCase())
    const commissionMap = {
      SO: { direct: 5, referral: 2 },
      AO: { direct: 6, referral: 2.5 },
      DO: { direct: 8, referral: 3 },
    }
    const rates = commissionMap[agentDesignation]
    const created: AgentPartner = {
      id: `AG-${Date.now()}`,
      agentId: `AG260${207 + agents.length}`,
      userId: matched ? matched.id : agentUserId.trim().toUpperCase(),
      name: matched ? matched.name : 'New Partner',
      designation: agentDesignation,
      directCommission: rates.direct,
      referralCommission: rates.referral,
      sponsorId: matched ? matched.sponsorId : 'SB260001',
      sponsorName: matched ? matched.sponsorName : 'Sanjay Rao',
      phone: matched?.phone || '+91 98480 00000',
      agentDate: '30 Nov 2026',
      totalMembers: matched?.downlineCount ?? 0,
      status: 'Active',
    }
    setAgents([created, ...agents])
    setAgentUserId('')
    setIsAddAgentOpen(false)
  }

  const confirmRemoveAgent = () => {
    if (!agentToDelete) return
    setAgents((prev) => prev.filter((a) => a.id !== agentToDelete.id))
    if (selectedAgent?.id === agentToDelete.id) {
      setSelectedAgent(null)
    }
    setAgentToDelete(null)
  }

  const handleGenerateInviteLink = (e: React.FormEvent) => {
    e.preventDefault()
    const targetUser = networkMembersList.find((u) => u.id === inviteUserId) || networkMembersList[0]
    const randomToken = `SB-INV-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
    const created: PartnerInviteRequest = {
      id: `REQ-${304 + requests.length}`,
      token: randomToken,
      inviteUrl: `https://sukhibhava.app/partner-apply?token=${randomToken}`,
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

  const openApproveModal = (req: PartnerInviteRequest) => {
    setApprovalDesignation(req.designation || 'SO')
    setRequestToApprove(req)
  }

  const handleApproveRequest = (req: PartnerInviteRequest, assignedDesignation: 'SO' | 'AO' | 'DO') => {
    const newAgentId = `AG260${207 + agents.length}`
    const tempPassword = `SB@${Math.floor(1000 + Math.random() * 9000)}`
    const commissionMap = {
      SO: { direct: 5, referral: 2 },
      AO: { direct: 6, referral: 2.5 },
      DO: { direct: 8, referral: 3 },
    }
    const rates = commissionMap[assignedDesignation]
    const newAgent: AgentPartner = {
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
    setAgents((prev) => [newAgent, ...prev])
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

  const openPreviewInviteForm = (req: PartnerInviteRequest) => {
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

  const agentColumns: Column<AgentPartner>[] = [
    {
      key: 'agentId',
      header: 'Partner ID',
      sortable: true,
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-primary-700">{item.agentId}</span>
      ),
    },
    {
      key: 'designation',
      header: 'Designation',
      sortable: true,
      render: (item) => (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-secondary-200 bg-secondary-50 px-2 py-0.5 text-xs font-medium text-secondary-700">
          <span>{item.designation}</span>
          <span className="text-[11px] opacity-80">
            ({item.directCommission}% - {item.referralCommission}%)
          </span>
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Partner Name',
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
          <div className="font-mono text-[13px] font-bold tracking-tight text-primary leading-snug">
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
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <TableActions
          onView={() => setSelectedAgent(item)}
          onEdit={() => openEditPartnerModal(item)}
          onDelete={() => setAgentToDelete(item)}
          viewTitle="View Partner"
          editTitle="Edit Partner"
          deleteTitle="Remove Partner"
        />
      ),
    },
  ]

  const editPartnerModal = editingPartner && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
      <form
        onSubmit={handleSaveEditedPartner}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <h3 className="text-base font-semibold text-heading">
            Edit Partner · {editingPartner.agentId}
          </h3>
          <button
            type="button"
            onClick={() => setEditingPartner(null)}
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
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditingPartner(null)}>
            Cancel
          </Button>
          <Button type="submit" size="sm" variant="primary">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  )

  if (selectedAgent) {
    return (
      <>
        <PartnerDetailsPage
          partner={selectedAgent}
          onBack={() => {
            setSelectedAgent(null)
            onClearInitialAgent?.()
          }}
          onEdit={(partner) => openEditPartnerModal(partner)}
          onRemove={(partner) => setAgentToDelete(partner)}
        />
        <ConfirmDeleteModal
          isOpen={Boolean(agentToDelete)}
          title="Remove Partner"
          message={`Are you sure you want to remove ${agentToDelete?.name} (${agentToDelete?.agentId}) from Partners?`}
          confirmLabel="Remove"
          onConfirm={confirmRemoveAgent}
          onCancel={() => setAgentToDelete(null)}
        />
        {editPartnerModal}
      </>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Partners
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Manage approved partners, single-use invite links, and onboarding approvals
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
          {/* <Button
            size="sm"
            variant="primary"
            icon={<UserPlus size={14} />}
            onClick={() => setIsAddAgentOpen(true)}
          >
            Become a Partner
          </Button> */}
        </div>
      </div>

      <StatCardGrid stats={kpiStats} columns={4} />

      {(() => {
        const pendingCount = requests.filter((r) => r.approvalStatus === 'Pending').length
        const viewToggle = (
          <div className="inline-flex items-center gap-5 border-b border-border">
            <button
              type="button"
              onClick={() => setAgentView('approved')}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 pb-2.5 text-xs transition-colors cursor-pointer ${
                agentView === 'approved'
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent font-medium text-muted hover:text-heading'
              }`}
            >
              <span>Approved Partners</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums ${
                  agentView === 'approved'
                    ? 'bg-primary-50 text-primary-700'
                    : 'bg-surface-soft text-muted'
                }`}
              >
                {agents.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setAgentView('requests')}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 pb-2.5 text-xs transition-colors cursor-pointer ${
                agentView === 'requests'
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent font-medium text-muted hover:text-heading'
              }`}
            >
              <span>Partner Requests</span>
              <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-white leading-none tabular-nums">
                {pendingCount}
              </span>
            </button>
          </div>
        )

        return agentView === 'approved' ? (
          <DataTable
            data={agents}
            columns={agentColumns}
            keyExtractor={(item) => item.id}
            searchPlaceholder="Search by Partner ID, User ID, name, or designation..."
            searchKeys={['agentId', 'userId', 'name', 'designation', 'phone']}
            // filterTabs={[
            //   { label: 'All Partners', filterFn: () => true },
            //   { label: 'Active', filterFn: (item) => item.status === 'Active' },
            //   { label: 'Inactive', filterFn: (item) => item.status === 'Inactive' },
            // ]}
            headerActions={viewToggle}
          />
        ) : (
          <DataTable
            data={requests}
            headerActions={viewToggle}
            columns={[
              {
                key: 'id',
                header: 'Request ID',
                render: (item) => (
                  <span className="font-mono text-xs font-semibold text-heading">{item.id}</span>
                ),
              },
              {
                key: 'name',
                header: 'Applicant',
                render: (item) => (
                  <div>
                    <div className="text-sm font-medium text-heading">{item.name}</div>
                    <div className="text-xs font-mono text-muted">{item.userId}</div>
                  </div>
                ),
              },
              {
                key: 'phone',
                header: 'Mobile Number',
                render: (item) => (
                  <span className="text-xs font-medium text-text tabular-nums whitespace-nowrap">
                    {item.phone || '—'}
                  </span>
                ),
              },
              {
                key: 'sponsorId',
                header: 'Sponsor',
                render: (item) => (
                  <div>
                    <div className="font-mono text-[13px] font-bold tracking-tight text-primary">{item.sponsorId}</div>
                    <div className="text-xs font-medium text-text/80">{item.sponsorName}</div>
                  </div>
                ),
              },
              {
                key: 'linkStatus',
                header: 'Invite Link',
                render: (item) => {
                  const linkBadgeStyle =
                    item.linkStatus === 'Single-Use Active'
                      ? 'border-primary-200 bg-primary-50 text-primary-700'
                      : item.linkStatus === 'Used'
                        ? 'border-sky-200 bg-sky-50 text-sky-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'

                  return (
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${linkBadgeStyle}`}
                      >
                        {item.linkStatus}
                      </span>
                      {item.linkStatus === 'Single-Use Active' && (
                        <>
                          <button
                            type="button"
                            onClick={() => copyText(item.inviteUrl, item.id)}
                            title="Copy Single-Use Invite Link"
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-sky-200 bg-sky-50/70 text-sky-700 hover:bg-sky-100 cursor-pointer transition-colors"
                          >
                            {copiedKey === item.id ? (
                              <Check size={12} className="text-primary" />
                            ) : (
                              <Copy size={12} />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openPreviewInviteForm(item)}
                            className="rounded-md border border-secondary-200 bg-secondary-50 px-2 py-0.5 text-[11px] font-medium text-secondary-700 hover:bg-secondary-100 cursor-pointer whitespace-nowrap transition-colors"
                          >
                            Open Form
                          </button>
                        </>
                      )}
                    </div>
                  )
                },
              },
              {
                key: 'approvalStatus',
                header: 'Approval',
                render: (item) => {
                  const style =
                    item.approvalStatus === 'Approved'
                      ? 'bg-primary-50 text-primary-700 border-primary-200'
                      : item.approvalStatus === 'Pending'
                        ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                  return (
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style}`}>
                      {item.approvalStatus}
                    </span>
                  )
                },
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (item) =>
                  item.approvalStatus === 'Pending' ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openApproveModal(item)}
                        title="Approve & Assign Designation"
                        className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-white hover:bg-primary-800 cursor-pointer transition-colors"
                      >
                        <CheckCircle2 size={13} />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectRequest(item.id)}
                        title="Reject Request"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-rose-600 text-white hover:bg-rose-700 cursor-pointer transition-colors"
                      >
                        <XCircle size={14} />
                      </button>
                    </div>
                  ) : item.generatedUsername ? (
                    <button
                      type="button"
                      onClick={() =>
                        setApprovedCredentials({
                          name: item.name,
                          username: item.generatedUsername!,
                          password: item.generatedPassword!,
                          designation: item.designation,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium text-heading hover:bg-surface-soft cursor-pointer"
                    >
                      <KeyRound size={12} />
                      <span>Credentials</span>
                    </button>
                  ) : (
                    <span className="text-xs text-muted">Closed</span>
                  ),
              },
            ]}
            keyExtractor={(item) => item.id}
            searchPlaceholder="Search requests by ID, name, token, or sponsor..."
            searchKeys={['id', 'name', 'userId', 'token', 'sponsorId']}
          // filterTabs={[
          //   { label: 'All Requests', filterFn: () => true },
          //   { label: 'Pending', filterFn: (item) => item.approvalStatus === 'Pending' },
          //   { label: 'Approved', filterFn: (item) => item.approvalStatus === 'Approved' },
          //   { label: 'Rejected', filterFn: (item) => item.approvalStatus === 'Rejected' },
          // ]}
          />
        )
      })()}

      {/* Become an Agent Modal */}
      {isAddAgentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={handleBecomeAgent}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-base font-semibold text-heading">Become a Partner</h3>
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
                Assign Partner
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
                Generate Partner Invite Link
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
                Approve Partner Request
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
                  Assign Partner Designation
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

      {/* Partner Credentials Generated Modal */}
      {approvedCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                  <KeyRound size={15} />
                </div>
                <h3 className="text-base font-semibold text-heading">Partner Credentials Ready</h3>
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
                  <span className="text-muted">Partner ID / Username:</span>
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
                    `Sukhibhava Partner Login\nUsername: ${approvedCredentials.username}\nPassword: ${approvedCredentials.password}`,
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

      {/* Partner Registration Form Preview */}
      {previewInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSubmitInviteForm}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div>
                <h3 className="text-base font-semibold text-heading">Partner Registration Form</h3>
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
        title="Remove Partner"
        message={`Are you sure you want to remove ${agentToDelete?.name} (${agentToDelete?.agentId}) from Partners?`}
        confirmLabel="Remove"
        onConfirm={confirmRemoveAgent}
        onCancel={() => setAgentToDelete(null)}
      />
      {editPartnerModal}
    </div>
  )
}
