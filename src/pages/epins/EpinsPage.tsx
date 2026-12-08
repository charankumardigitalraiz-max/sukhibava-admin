import React, { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  Send,
  X,
  CheckCircle2,
  Package,
} from 'lucide-react'
import { agentsList, epinsList } from '../../data/mockData'
import type { EPinRecord } from '../../types/dashboard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { Button } from '../../components/common/Button'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { useToast } from '../../components/common/useToast'

const EPIN_PACKAGES = [
  { name: 'Starter Agro Kit', value: 1500, bv: 15000 },
  { name: 'Wellness Combo Pack', value: 3000, bv: 30000 },
  { name: 'Farmland Privilege', value: 5000, bv: 50000 },
]

function generatePinCode(): string {
  const seg = () => Math.floor(1000 + Math.random() * 9000)
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const suffix =
    chars[Math.floor(Math.random() * chars.length)] +
    chars[Math.floor(Math.random() * chars.length)]
  return `SB-${seg()}-${seg()}-${suffix}`
}

export const EpinsPage: React.FC = () => {
  const toast = useToast()
  const [epins, setEpins] = useState<EPinRecord[]>(epinsList)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const [isGenerateOpen, setIsGenerateOpen] = useState(false)
  const [selectedPkgIdx, setSelectedPkgIdx] = useState(0)
  const [pinCount, setPinCount] = useState('1')
  const [assignAgentId, setAssignAgentId] = useState('')

  const [transferPin, setTransferPin] = useState<EPinRecord | null>(null)
  const [transferAgentId, setTransferAgentId] = useState(
    agentsList[0]?.agentId || ''
  )

  const handleCopyPin = (pin: EPinRecord) => {
    navigator.clipboard.writeText(pin.code)
    setCopiedId(pin.id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const handleGeneratePins = (e: React.FormEvent) => {
    e.preventDefault()
    const count = Math.min(20, Math.max(1, Number(pinCount) || 1))
    const pkg = EPIN_PACKAGES[selectedPkgIdx] || EPIN_PACKAGES[0]
    const assignedAgent = assignAgentId
      ? agentsList.find((a) => a.agentId === assignAgentId)
      : undefined

    const today = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

    const created: EPinRecord[] = Array.from({ length: count }, (_, i) => ({
      id: `EP-${Date.now()}-${i + 1}`,
      code: generatePinCode(),
      packageName: pkg.name,
      value: pkg.value,
      bv: pkg.bv,
      assignedToId: assignedAgent?.agentId,
      assignedToName: assignedAgent?.name,
      createdAt: today,
      status: 'Unused',
    }))

    setEpins((prev) => [...created, ...prev])
    toast.success(
      `Generated ${count} ${count === 1 ? 'E-Pin' : 'E-Pins'} (${pkg.name}).`,
      'E-Pins Created'
    )
    setPinCount('1')
    setAssignAgentId('')
    setIsGenerateOpen(false)
  }

  const handleTransferPin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!transferPin || !transferAgentId) return
    const agent = agentsList.find((a) => a.agentId === transferAgentId)
    if (!agent) return

    setEpins((prev) =>
      prev.map((p) =>
        p.id === transferPin.id
          ? { ...p, assignedToId: agent.agentId, assignedToName: agent.name }
          : p
      )
    )
    toast.success(
      `Transferred E-Pin ${transferPin.code} to ${agent.name} (${agent.agentId}).`,
      'E-Pin Transferred'
    )
    setTransferPin(null)
  }

  const stats: StatItem[] = useMemo(() => {
    const unused = epins.filter((p) => p.status === 'Unused')
    const used = epins.filter((p) => p.status === 'Used')
    const unusedValue = unused.reduce((s, p) => s + p.value, 0)

    return [
      {
        id: 'total_epins',
        title: 'Total E-Pins',
        value: epins.length,
        icon: KeyRound,
        color: 'primary',
      },
      {
        id: 'unused_epins',
        title: 'Unused Pins',
        value: unused.length,
        icon: Package,
        color: 'emerald',
      },
      {
        id: 'used_epins',
        title: 'Redeemed Pins',
        value: used.length,
        icon: CheckCircle2,
        color: 'sky',
      },
      {
        id: 'unused_value',
        title: 'Active Pin Value',
        value: `â‚¹${unusedValue.toLocaleString('en-IN')}`,
        icon: KeyRound,
        color: 'amber',
      },
    ]
  }, [epins])

  const columns: Column<EPinRecord>[] = [
    {
      key: 'code',
      header: 'E-Pin Code',
      render: (pin) => (
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-heading bg-surface-soft border border-border px-2 py-0.5 rounded">
            {pin.code}
          </span>
          <button
            type="button"
            onClick={() => handleCopyPin(pin)}
            title="Copy E-Pin"
            className="text-muted hover:text-primary cursor-pointer"
          >
            {copiedId === pin.id ? (
              <Check size={13} className="text-emerald-600" />
            ) : (
              <Copy size={13} />
            )}
          </button>
        </div>
      ),
    },
    {
      key: 'packageName',
      header: 'Package',
      render: (pin) => (
        <div>
          <div className="font-medium text-heading">{pin.packageName}</div>
          <div className="text-[11px] text-primary-700 font-medium">
            +{pin.bv.toLocaleString('en-IN')} BV
          </div>
        </div>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      align: 'right',
      render: (pin) => (
        <span className="font-semibold text-heading tabular-nums">
          â‚¹{pin.value.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'assignedToName',
      header: 'Assigned Agent',
      render: (pin) =>
        pin.assignedToName ? (
          <div>
            <div className="font-medium text-heading">{pin.assignedToName}</div>
            <div className="text-[11px] font-mono text-muted">
              {pin.assignedToId}
            </div>
          </div>
        ) : (
          <span className="text-xs text-muted">Unassigned (Admin Pool)</span>
        ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (pin) => <span className="text-xs text-muted">{pin.createdAt}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (pin) => (
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
            pin.status === 'Unused'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-surface-soft text-muted border border-border'
          }`}
        >
          {pin.status}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (pin) =>
        pin.status === 'Unused' ? (
          <button
            type="button"
            onClick={() => setTransferPin(pin)}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-primary-200 bg-primary-50 px-2.5 text-[11px] font-semibold text-primary-700 hover:bg-primary-100 cursor-pointer transition-colors"
          >
            <Send size={11} />
            Transfer
          </button>
        ) : (
          <span className="text-[11px] text-muted">
            Used by {pin.usedByName || pin.usedById}
          </span>
        ),
    },
  ]

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            E-Pin Management
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Generate activation E-Pins, track usage, and transfer pins to agents
          </p>
        </div>

        <Button
          size="sm"
          variant="primary"
          icon={<Plus size={14} />}
          onClick={() => setIsGenerateOpen(true)}
        >
          Generate E-Pins
        </Button>
      </div>

      <StatCardGrid stats={stats} columns={4} />

      <DataTable
        data={epins}
        columns={columns}
        keyExtractor={(p) => p.id}
        searchPlaceholder="Search pin code, package, agent..."
        searchKeys={['code', 'packageName', 'assignedToName', 'assignedToId']}
        filterTabs={[
          { label: 'All E-Pins', filterFn: () => true },
          { label: 'Unused', filterFn: (p) => p.status === 'Unused' },
          { label: 'Used', filterFn: (p) => p.status === 'Used' },
        ]}
        pageSize={7}
      />

      {isGenerateOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            onClick={() => setIsGenerateOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-modal animate-fade-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                <h3 className="text-base font-semibold text-heading">
                  Generate E-Pins
                </h3>
                <button
                  type="button"
                  onClick={() => setIsGenerateOpen(false)}
                  className="rounded-lg p-1.5 text-muted hover:bg-surface-soft cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleGeneratePins} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-text mb-1">
                    Package *
                  </label>
                  <select
                    value={selectedPkgIdx}
                    onChange={(e) => setSelectedPkgIdx(Number(e.target.value))}
                    className="input-field"
                  >
                    {EPIN_PACKAGES.map((pkg, idx) => (
                      <option key={pkg.name} value={idx}>
                        {pkg.name} â€” â‚¹{pkg.value.toLocaleString('en-IN')} (+
                        {pkg.bv.toLocaleString('en-IN')} BV)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-text mb-1">
                    Number of Pins (1â€“20) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    required
                    value={pinCount}
                    onChange={(e) => setPinCount(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block font-medium text-text mb-1">
                    Assign to Agent (Optional)
                  </label>
                  <select
                    value={assignAgentId}
                    onChange={(e) => setAssignAgentId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Keep in Admin Pool</option>
                    {agentsList.map((a) => (
                      <option key={a.agentId} value={a.agentId}>
                        {a.agentId} â€” {a.name} ({a.designation})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-border-subtle">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setIsGenerateOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" variant="primary">
                    Generate
                  </Button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {transferPin &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            onClick={() => setTransferPin(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-modal animate-fade-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                <h3 className="text-base font-semibold text-heading">
                  Transfer E-Pin Â·{' '}
                  <span className="font-mono text-primary">{transferPin.code}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setTransferPin(null)}
                  className="rounded-lg p-1.5 text-muted hover:bg-surface-soft cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleTransferPin} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-text mb-1">
                    Select Recipient Agent *
                  </label>
                  <select
                    value={transferAgentId}
                    onChange={(e) => setTransferAgentId(e.target.value)}
                    className="input-field"
                  >
                    {agentsList.map((a) => (
                      <option key={a.agentId} value={a.agentId}>
                        {a.agentId} â€” {a.name} ({a.designation})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-border-subtle">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setTransferPin(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" variant="primary">
                    Transfer Pin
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
