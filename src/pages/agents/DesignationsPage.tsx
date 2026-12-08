import React, { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Gift, Plus, X } from 'lucide-react'
import { DataTable, type Column } from '../../components/common/DataTable'
import { TableActions } from '../../components/common/TableActions'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { useToast } from '../../components/common/useToast'
import { useLevelTargets, useUpdateAgentCommission } from '../../hooks/useUsers'
import { formatCurrency } from '../../utils/formatters'

interface DesignationRequirements {
  minPersonalBV: number
  minTeamBV: number
  minPersonalSales: number
  minTeamSales: number
  minDirectAgents: number
}

interface DesignationGift {
  hasGift: boolean
  type: 'NONE' | 'PHYSICAL' | 'CASH_BONUS' | 'VOUCHER' | 'TRIP'
  title: string
  value: number
  imageUrl: string
}

interface DesignationRow {
  level: number
  designation: string
  label: string
  direct: number
  criteriaMode: 'BV' | 'SALES'
  requirements: DesignationRequirements
  gift: DesignationGift
  isActive: boolean
}

const GIFT_TYPES: DesignationGift['type'][] = [
  'NONE',
  'PHYSICAL',
  'CASH_BONUS',
  'VOUCHER',
  'TRIP',
]

export const DesignationsPage: React.FC = () => {
  const toast = useToast()
  const { data: targetsData, isLoading } = useLevelTargets()
  const updateAgentCommission = useUpdateAgentCommission()

  const rows: DesignationRow[] = useMemo(() => {
    if (!Array.isArray(targetsData)) return []
    return targetsData
      .map((c: any) => ({
        level: Number(c.level ?? 0),
        designation: c.designation || '',
        label: c.label || '',
        direct: Number(c.direct ?? 0),
        criteriaMode: (c.criteriaMode === 'SALES' ? 'SALES' : 'BV') as 'BV' | 'SALES',
        requirements: {
          minPersonalBV: Number(c.requirements?.minPersonalBV ?? 0),
          minTeamBV: Number(c.requirements?.minTeamBV ?? 0),
          minPersonalSales: Number(c.requirements?.minPersonalSales ?? 0),
          minTeamSales: Number(c.requirements?.minTeamSales ?? 0),
          minDirectAgents: Number(c.requirements?.minDirectAgents ?? 0),
        },
        gift: {
          hasGift: Boolean(c.gift?.hasGift),
          type: (c.gift?.type as DesignationGift['type']) || 'NONE',
          title: c.gift?.title || '',
          value: Number(c.gift?.value ?? 0),
          imageUrl: c.gift?.imageUrl || '',
        },
        isActive: c.isActive !== false,
      }))
      .sort((a, b) => a.level - b.level)
  }, [targetsData])

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCode, setEditingCode] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [level, setLevel] = useState('1')
  const [label, setLabel] = useState('')
  const [direct, setDirect] = useState('')
  const [criteriaMode, setCriteriaMode] = useState<'BV' | 'SALES'>('BV')
  const [minPersonalBV, setMinPersonalBV] = useState('0')
  const [minTeamBV, setMinTeamBV] = useState('0')
  const [minPersonalSales, setMinPersonalSales] = useState('0')
  const [minTeamSales, setMinTeamSales] = useState('0')
  const [minDirectAgents, setMinDirectAgents] = useState('0')
  const [hasGift, setHasGift] = useState(false)
  const [giftType, setGiftType] = useState<DesignationGift['type']>('PHYSICAL')
  const [giftTitle, setGiftTitle] = useState('')
  const [giftValue, setGiftValue] = useState('0')
  const [giftImageUrl, setGiftImageUrl] = useState('')
  const [isActive, setIsActive] = useState(true)

  const openAddModal = () => {
    const nextLevel = rows.length > 0 ? Math.max(...rows.map((r) => r.level)) + 1 : 1
    setEditingCode(null)
    setCode('')
    setLevel(String(nextLevel))
    setLabel('')
    setDirect('')
    setCriteriaMode('BV')
    setMinPersonalBV('0')
    setMinTeamBV('0')
    setMinPersonalSales('0')
    setMinTeamSales('0')
    setMinDirectAgents('0')
    setHasGift(false)
    setGiftType('PHYSICAL')
    setGiftTitle('')
    setGiftValue('0')
    setGiftImageUrl('')
    setIsActive(true)
    setIsModalOpen(true)
  }

  const openEditModal = (row: DesignationRow) => {
    setEditingCode(row.designation)
    setCode(row.designation)
    setLevel(String(row.level))
    setLabel(row.label)
    setDirect(String(row.direct))
    setCriteriaMode(row.criteriaMode)
    setMinPersonalBV(String(row.requirements.minPersonalBV))
    setMinTeamBV(String(row.requirements.minTeamBV))
    setMinPersonalSales(String(row.requirements.minPersonalSales))
    setMinTeamSales(String(row.requirements.minTeamSales))
    setMinDirectAgents(String(row.requirements.minDirectAgents))
    setHasGift(row.gift.hasGift)
    setGiftType(row.gift.type === 'NONE' ? 'PHYSICAL' : row.gift.type)
    setGiftTitle(row.gift.title)
    setGiftValue(String(row.gift.value))
    setGiftImageUrl(row.gift.imageUrl)
    setIsActive(row.isActive)
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const targetCode = (editingCode || code).trim().toUpperCase()
    if (!targetCode || !label.trim()) {
      toast.error('Designation code and label are required.')
      return
    }

    try {
      await updateAgentCommission.mutateAsync({
        designation: targetCode,
        level: Math.max(1, Number(level) || 1),
        label: label.trim(),
        direct: Number(direct) || 0,
        referral: 0,
        criteriaMode,
        requirements: {
          minPersonalBV: Number(minPersonalBV) || 0,
          minTeamBV: Number(minTeamBV) || 0,
          minPersonalSales: Number(minPersonalSales) || 0,
          minTeamSales: Number(minTeamSales) || 0,
          minDirectAgents: Number(minDirectAgents) || 0,
        },
        gift: {
          hasGift,
          type: hasGift ? giftType : 'NONE',
          title: hasGift ? giftTitle.trim() : '',
          value: hasGift ? Number(giftValue) || 0 : 0,
          imageUrl: hasGift ? giftImageUrl.trim() : '',
        },
        isActive,
      })
      toast.success(editingCode ? `${targetCode} updated.` : `${targetCode} created.`)
      setIsModalOpen(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save designation')
    }
  }

  const columns: Column<DesignationRow>[] = useMemo(
    () => [
      {
        key: 'level',
        header: 'Level',
        render: (row) => <Badge variant="indigo">Level {row.level}</Badge>,
      },
      {
        key: 'designation',
        header: 'Designation',
        render: (row) => (
          <div>
            <div className="font-mono text-xs font-bold text-primary-700">
              {row.designation}
            </div>
            <div className="font-semibold text-heading mt-0.5">{row.label}</div>
          </div>
        ),
      },
      {
        key: 'direct',
        header: 'Commission',
        align: 'right',
        render: (row) => (
          <span className="font-semibold text-heading tabular-nums">{row.direct}%</span>
        ),
      },
      {
        key: 'personalTarget',
        header: 'Personal Target',
        align: 'right',
        render: (row) => (
          <span className="font-semibold text-heading tabular-nums whitespace-nowrap">
            {row.criteriaMode === 'SALES'
              ? formatCurrency(row.requirements.minPersonalSales)
              : `${row.requirements.minPersonalBV.toLocaleString('en-IN')} BV`}
          </span>
        ),
      },
      {
        key: 'teamTarget',
        header: 'Team Target',
        align: 'right',
        render: (row) => (
          <span className="font-semibold text-heading tabular-nums whitespace-nowrap">
            {row.criteriaMode === 'SALES'
              ? formatCurrency(row.requirements.minTeamSales)
              : `${row.requirements.minTeamBV.toLocaleString('en-IN')} BV`}
          </span>
        ),
      },
      {
        key: 'minDirectAgents',
        header: 'Direct Agents',
        align: 'right',
        render: (row) => (
          <span className="font-semibold text-heading tabular-nums">
            {row.requirements.minDirectAgents}
          </span>
        ),
      },
      {
        key: 'gift',
        header: 'Milestone Gift',
        render: (row) =>
          row.gift.hasGift && row.gift.type !== 'NONE' ? (
            <div>
              <div className="inline-flex items-center gap-1.5 font-semibold text-primary-700">
                <Gift size={14} className="shrink-0" />
                <span>{row.gift.title || row.gift.type}</span>
              </div>
              {row.gift.value > 0 && (
                <div className="text-xs text-muted tabular-nums mt-0.5">
                  {formatCurrency(row.gift.value)}
                </div>
              )}
            </div>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
      {
        key: 'isActive',
        header: 'Status',
        render: (row) => (
          <Badge variant={row.isActive ? 'emerald' : 'slate'}>
            {row.isActive ? 'Active' : 'Inactive'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Action',
        align: 'right',
        render: (row) => (
          <TableActions
            onEdit={() => openEditModal(row)}
            editTitle={`Edit ${row.designation}`}
          />
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Agent Designations & Level Targets
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Manage rank levels, commission percentages, qualification rules, and milestone gifts
          </p>
        </div>
        <Button size="sm" variant="primary" icon={<Plus size={14} />} onClick={openAddModal}>
          Add Designation
        </Button>
      </div>

      {/* Global DataTable */}
      <DataTable<DesignationRow>
        title="Configured Ranks & Targets"
        data={rows}
        columns={columns}
        keyExtractor={(row) => row.designation}
        searchPlaceholder="Search designation code or label..."
        searchKeys={['designation', 'label']}
        filterTabs={[
          { label: 'All', filterFn: () => true },
          { label: 'Active', filterFn: (r) => r.isActive },
          { label: 'Inactive', filterFn: (r) => !r.isActive },
        ]}
        pageSize={10}
        isLoading={isLoading}
      />

      {/* Add / Edit Modal */}
      {isModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h2 className="text-base font-semibold text-heading">
                    {editingCode ? `Edit ${editingCode}` : 'Add Designation'}
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Update commission rates, qualification thresholds, and milestone gift
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-1.5 text-muted hover:bg-surface-soft hover:text-heading cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSave} className="mt-4 space-y-5 text-xs">
                {/* 1. Basic & Commissions */}
                <div className="space-y-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    1. Rank & Commission Rates
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block font-medium text-heading">Code *</label>
                      <input
                        required
                        disabled={!!editingCode}
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="e.g. AGM"
                        className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading uppercase disabled:opacity-60"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-heading">Level *</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-heading">Criteria Mode</label>
                      <select
                        value={criteriaMode}
                        onChange={(e) => setCriteriaMode(e.target.value as 'BV' | 'SALES')}
                        className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading cursor-pointer"
                      >
                        <option value="BV">BV</option>
                        <option value="SALES">SALES</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium text-heading">Label *</label>
                    <input
                      required
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="e.g. Assistant General Manager"
                      className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium text-heading">
                      Commission (%) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      required
                      value={direct}
                      onChange={(e) => setDirect(e.target.value)}
                      className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading tabular-nums"
                    />
                  </div>
                </div>

                {/* 2. Requirements */}
                <div className="space-y-3 border-t border-border pt-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    2. Qualification Requirements ({criteriaMode})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {criteriaMode === 'SALES' ? (
                      <>
                        <div>
                          <label className="mb-1 block font-medium text-heading">
                            Min Personal Sales
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={minPersonalSales}
                            onChange={(e) => setMinPersonalSales(e.target.value)}
                            className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-medium text-heading">
                            Min Team Sales
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={minTeamSales}
                            onChange={(e) => setMinTeamSales(e.target.value)}
                            className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading tabular-nums"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="mb-1 block font-medium text-heading">
                            Min Personal BV
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={minPersonalBV}
                            onChange={(e) => setMinPersonalBV(e.target.value)}
                            className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-medium text-heading">
                            Min Team BV
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={minTeamBV}
                            onChange={(e) => setMinTeamBV(e.target.value)}
                            className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading tabular-nums"
                          />
                        </div>
                      </>
                    )}
                    <div>
                      <label className="mb-1 block font-medium text-heading">
                        Min Direct Agents
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={minDirectAgents}
                        onChange={(e) => setMinDirectAgents(e.target.value)}
                        className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Gift */}
                <div className="space-y-3 border-t border-border pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      3. Milestone Gift Reward
                    </span>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasGift}
                        onChange={(e) => setHasGift(e.target.checked)}
                        className="rounded border-border text-primary-600"
                      />
                      <span className="font-medium text-heading">Enable Gift</span>
                    </label>
                  </div>

                  {hasGift && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block font-medium text-heading">Gift Type</label>
                        <select
                          value={giftType}
                          onChange={(e) => setGiftType(e.target.value as DesignationGift['type'])}
                          className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading cursor-pointer"
                        >
                          {GIFT_TYPES.filter((t) => t !== 'NONE').map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium text-heading">Gift Title</label>
                        <input
                          value={giftTitle}
                          onChange={(e) => setGiftTitle(e.target.value)}
                          placeholder="e.g. Smartwatch"
                          className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-medium text-heading">Gift Value (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={giftValue}
                          onChange={(e) => setGiftValue(e.target.value)}
                          className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-medium text-heading">Image URL</label>
                        <input
                          value={giftImageUrl}
                          onChange={(e) => setGiftImageUrl(e.target.value)}
                          placeholder="https://..."
                          className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-heading"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="rounded border-border text-primary-600"
                    />
                    <span className="font-medium text-heading">Designation is Active</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setIsModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={updateAgentCommission.isPending}
                    >
                      {updateAgentCommission.isPending ? 'Saving...' : 'Save Designation'}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
