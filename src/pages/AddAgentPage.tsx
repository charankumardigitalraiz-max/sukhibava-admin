import React, { useState } from 'react'
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Landmark,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react'
import { agentsList, networkMembersList } from '../data/mockData'
import type { Agent } from '../types/dashboard'
import { Card } from '../components/common/Card'
import { Button } from '../components/common/Button'
import { useToast } from '../components/common/useToast'

interface AddAgentPageProps {
  onBackToAgents: () => void
}

const COMMISSION_MAP: Record<'SO' | 'AO' | 'DO', { label: string; direct: number; referral: number }> = {
  SO: { label: 'Sales Officer', direct: 5, referral: 2 },
  AO: { label: 'Area Officer', direct: 6, referral: 2.5 },
  DO: { label: 'District Officer', direct: 8, referral: 3 },
}

export const AddAgentPage: React.FC<AddAgentPageProps> = ({ onBackToAgents }) => {
  const toast = useToast()

  const [onboardingMode, setOnboardingMode] = useState<'existing' | 'new'>('new')
  const [selectedMemberId, setSelectedMemberId] = useState('')

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')

  const [sponsorId, setSponsorId] = useState('SB260001')
  const [sponsorName, setSponsorName] = useState('Sanjay Rao')
  const [designation, setDesignation] = useState<'SO' | 'AO' | 'DO'>('SO')
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active')

  const [bankName, setBankName] = useState('')
  const [accountHolder, setAccountHolder] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [ifscCode, setIfscCode] = useState('')
  const [upiId, setUpiId] = useState('')
  const [panNumber, setPanNumber] = useState('')

  const [createdAgent, setCreatedAgent] = useState<Agent | null>(null)

  const handleSelectExistingMember = (memberId: string) => {
    setSelectedMemberId(memberId)
    const member = networkMembersList.find((m) => m.id === memberId)
    if (!member) return
    setName(member.name)
    setPhone(member.phone || '')
    setEmail(member.email || '')
    setAddress(member.address || '')
    setSponsorId(member.sponsorId)
    setSponsorName(member.sponsorName)
    if (!accountHolder) {
      setAccountHolder(member.name)
    }
  }

  const handleSponsorIdChange = (val: string) => {
    setSponsorId(val)
    const matched = networkMembersList.find(
      (m) => m.id.toLowerCase() === val.trim().toLowerCase()
    )
    if (matched) {
      setSponsorName(matched.name)
    }
  }

  const handleReset = () => {
    setOnboardingMode('new')
    setSelectedMemberId('')
    setName('')
    setPhone('')
    setEmail('')
    setAddress('')
    setSponsorId('SB260001')
    setSponsorName('Sanjay Rao')
    setDesignation('SO')
    setStatus('Active')
    setBankName('')
    setAccountHolder('')
    setAccountNumber('')
    setIfscCode('')
    setUpiId('')
    setPanNumber('')
    setCreatedAgent(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !phone.trim()) return

    const rates = COMMISSION_MAP[designation]
    const nextNumber = 207 + agentsList.length
    const todayFormatted = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

    const newAgent: Agent = {
      id: `AG-${Date.now()}`,
      agentId: `AG260${nextNumber}`,
      userId:
        onboardingMode === 'existing' && selectedMemberId
          ? selectedMemberId
          : `SB260${110 + agentsList.length}`,
      name: name.trim(),
      designation,
      directCommission: rates.direct,
      referralCommission: rates.referral,
      sponsorId: sponsorId.trim().toUpperCase() || 'SB260001',
      sponsorName: sponsorName.trim() || 'Sanjay Rao',
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      bankName: bankName.trim() || undefined,
      accountHolder: accountHolder.trim() || name.trim(),
      accountNumber: accountNumber.trim() || undefined,
      ifscCode: ifscCode.trim().toUpperCase() || undefined,
      upiId: upiId.trim() || undefined,
      panNumber: panNumber.trim().toUpperCase() || undefined,
      agentDate: todayFormatted,
      totalMembers: 0,
      status,
    }

    agentsList.unshift(newAgent)
    setCreatedAgent(newAgent)
    toast.success(`Agent ${newAgent.name} (${newAgent.agentId}) added.`, 'Agent Created')
  }

  const activeRates = COMMISSION_MAP[designation]

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={onBackToAgents}
          >
            Back to Agents
          </Button>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-heading">Add Agent</h1>
            <p className="text-xs text-muted mt-0.5">
              Onboard a new sales agent with sponsor assignment, designation, and KYC payout details
            </p>
          </div>
        </div>
      </div>

      {createdAgent ? (
        <Card padding="lg" className="max-w-2xl">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 border border-primary-200 text-primary">
              <CheckCircle2 size={20} />
            </div>
            <div className="space-y-3 flex-1">
              <div>
                <h2 className="text-base font-semibold text-heading">Agent Created Successfully</h2>
                <p className="text-xs text-muted mt-0.5">
                  {createdAgent.name} has been added to the Agents directory.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-surface-soft p-4 text-xs sm:grid-cols-4">
                <div>
                  <span className="text-muted block">Agent ID</span>
                  <span className="mt-1 font-mono font-bold text-primary block">
                    {createdAgent.agentId}
                  </span>
                </div>
                <div>
                  <span className="text-muted block">User ID</span>
                  <span className="mt-1 font-mono font-semibold text-heading block">
                    {createdAgent.userId}
                  </span>
                </div>
                <div>
                  <span className="text-muted block">Designation</span>
                  <span className="mt-1 font-semibold text-heading block">
                    {createdAgent.designation} ({createdAgent.directCommission}% /{' '}
                    {createdAgent.referralCommission}%)
                  </span>
                </div>
                <div>
                  <span className="text-muted block">Status</span>
                  <span className="mt-1 font-semibold text-primary-700 block">
                    {createdAgent.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button size="sm" variant="primary" onClick={onBackToAgents}>
                  View All Agents
                </Button>
                <Button size="sm" variant="secondary" onClick={handleReset}>
                  Add Another Agent
                </Button>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 1. Identity & Contact Details */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 border border-primary-200 text-primary">
                    <UserPlus size={15} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-heading">Personal &amp; Contact Details</h2>
                    <p className="text-xs text-muted">
                      Promote an existing member or register a new agent directly
                    </p>
                  </div>
                </div>

                {/* <div className="inline-flex rounded-lg border border-border bg-surface-soft p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setOnboardingMode('new')}
                    className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${onboardingMode === 'new'
                      ? 'bg-surface text-heading shadow-xs'
                      : 'text-muted hover:text-heading'
                      }`}
                  >
                    New Agent
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnboardingMode('existing')}
                    className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${onboardingMode === 'existing'
                      ? 'bg-surface text-heading shadow-xs'
                      : 'text-muted hover:text-heading'
                      }`}
                  >
                    Existing User
                  </button>
                </div> */}
              </div>

              <div className="grid grid-cols-1 gap-4 pt-4 text-xs sm:grid-cols-3">
                {/* {onboardingMode === 'existing' && (
                  <div>
                    <label className="block text-muted mb-1 font-medium">
                      Select Registered User *
                    </label>
                    <select
                      required={onboardingMode === 'existing'}
                      value={selectedMemberId}
                      onChange={(e) => handleSelectExistingMember(e.target.value)}
                      className="input-field"
                    >
                      <option value="">Choose a user to promote as Agent...</option>
                      {networkMembersList.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name} ({member.id}) — {member.phone || 'No phone'}
                        </option>
                      ))}
                    </select>
                  </div>
                )} */}

                <div>
                  <label className="block text-muted mb-1 font-medium">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Karthikeya Rao"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98480 00000"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agent@sukhibava.in"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">City / Full Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Plot / Street, City, State"
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* 2. Sponsor, Designation & Commission */}
            <div className="border-t border-border-subtle pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary-50 border border-secondary-200 text-secondary">
                    <BadgeCheck size={15} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-heading">
                      Sponsor &amp; Designation
                    </h2>
                    <p className="text-xs text-muted">
                      Assign upline sponsor, agent rank, and commission structure
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-md border border-secondary-200 bg-secondary-50 px-2.5 py-1 text-[11px] font-semibold text-secondary-700">
                  <UserCheck size={13} />
                  {activeRates.label}: {activeRates.direct}% Direct / {activeRates.referral}% Referral
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-4 text-xs sm:grid-cols-3">
                <div>
                  <label className="block text-muted mb-1 font-medium">Sponsor ID *</label>
                  <input
                    type="text"
                    required
                    value={sponsorId}
                    onChange={(e) => handleSponsorIdChange(e.target.value)}
                    placeholder="e.g. SB260001"
                    className="input-field font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">Sponsor Name</label>
                  <input
                    type="text"
                    value={sponsorName}
                    onChange={(e) => setSponsorName(e.target.value)}
                    placeholder="Upline sponsor name"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">Designation *</label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value as 'SO' | 'AO' | 'DO')}
                    className="input-field"
                  >
                    <option value="SO">SO — Sales Officer (5% Direct / 2% Referral)</option>
                    <option value="AO">AO — Area Officer (6% Direct / 2.5% Referral)</option>
                    <option value="DO">DO — District Officer (8% Direct / 3% Referral)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">Account Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive')}
                    className="input-field"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Bank & KYC Details */}
            <div className="border-t border-border-subtle pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 border border-primary-200 text-primary">
                    <Landmark size={15} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-heading">Bank &amp; KYC Details</h2>
                    <p className="text-xs text-muted">
                      Required for commission payouts and TDS compliance
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                  <ShieldCheck size={13} className="text-primary" />
                  Payout &amp; Tax Info
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-muted mb-1 font-medium">Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g. HDFC Bank"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">Account Holder Name</label>
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    placeholder="Name as per bank passbook"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">Account Number</label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Enter bank account number"
                    className="input-field font-mono"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">IFSC Code</label>
                  <input
                    type="text"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value)}
                    placeholder="e.g. HDFC0001234"
                    className="input-field font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. name@okhdfcbank"
                    className="input-field font-mono"
                  />
                </div>

                <div>
                  <label className="block text-muted mb-1 font-medium">PAN Number</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={panNumber}
                    onChange={(e) => setPanNumber(e.target.value)}
                    placeholder="e.g. ABCDE1234F"
                    className="input-field font-mono uppercase"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 border-t border-border-subtle pt-5">
              <Button type="button" size="sm" variant="ghost" onClick={onBackToAgents}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary" icon={<UserPlus size={14} />}>
                Create Agent
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
