import React, { useState } from 'react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { useToast } from '../../components/common/useToast'
import { useAgentCommissions, useUpdateAgentCommission } from '../../hooks/useUsers'
import { Plus, Pencil, X } from 'lucide-react'
import { createPortal } from 'react-dom'

interface DesignationRow {
  designation: string
  label: string
  direct: number
  referral: number
}

export const DesignationsPage: React.FC = () => {
  const toast = useToast()
  const { data: commissionsData } = useAgentCommissions()
  const updateAgentCommission = useUpdateAgentCommission()

  const rows: DesignationRow[] = Array.isArray(commissionsData)
    ? commissionsData.map((c: any) => ({
        designation: c.designation,
        label: c.label || '',
        direct: Number(c.direct ?? 0),
        referral: Number(c.referral ?? 0),
      }))
    : []

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCode, setEditingCode] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [label, setLabel] = useState('')
  const [direct, setDirect] = useState('')
  const [referral, setReferral] = useState('')

  const openAddModal = () => {
    setEditingCode(null)
    setCode('')
    setLabel('')
    setDirect('')
    setReferral('')
    setIsModalOpen(true)
  }

  const openEditModal = (row: DesignationRow) => {
    setEditingCode(row.designation)
    setCode(row.designation)
    setLabel(row.label)
    setDirect(String(row.direct))
    setReferral(String(row.referral))
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const targetCode = (editingCode || code).trim().toUpperCase()
    if (!targetCode || !label.trim()) return

    try {
      await updateAgentCommission.mutateAsync({
        designation: targetCode,
        label: label.trim(),
        direct: Number(direct) || 0,
        referral: Number(referral) || 0,
      })
      toast.success(editingCode ? 'Designation updated.' : 'Designation added.')
      setIsModalOpen(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save designation')
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Agent Designations
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Configure direct and referral commission percentages per agent designation
          </p>
        </div>
        <Button size="sm" variant="primary" icon={<Plus size={14} />} onClick={openAddModal}>
          Add Designation
        </Button>
      </div>

      <Card title="Commission Structure" subtitle="Rates apply to agent earnings and onboarding">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
          {rows.map((row) => (
            <div
              key={row.designation}
              className="rounded-xl border border-border bg-muted/10 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono font-semibold text-primary">
                  {row.designation}
                </span>
                <button
                  type="button"
                  onClick={() => openEditModal(row)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-muted hover:bg-muted/20 hover:text-heading"
                >
                  <Pencil size={12} />
                  <span>Edit</span>
                </button>
              </div>
              <div>
                <div className="text-sm font-semibold text-heading">{row.label}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg bg-surface p-2 border border-border-subtle">
                  <div className="text-[11px] text-muted">Direct</div>
                  <div className="text-sm font-semibold text-heading">{row.direct}%</div>
                </div>
                <div className="rounded-lg bg-surface p-2 border border-border-subtle">
                  <div className="text-[11px] text-muted">Referral</div>
                  <div className="text-sm font-semibold text-heading">{row.referral}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {isModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <h2 className="text-base font-semibold text-heading">
                  {editingCode ? `Edit ${editingCode}` : 'Add Designation'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-1 text-muted hover:bg-muted/20 hover:text-heading"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
                <div>
                  <label className="mb-1 block font-medium text-muted">Designation Code *</label>
                  <input
                    required
                    disabled={!!editingCode}
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SO, AO, DO, MO"
                    className="input-field font-mono uppercase disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-muted">Title / Label *</label>
                  <input
                    required
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="e.g. Sales Officer"
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-medium text-muted">Direct (%) *</label>
                    <input
                      required
                      type="number"
                      step="0.1"
                      min="0"
                      value={direct}
                      onChange={(e) => setDirect(e.target.value)}
                      placeholder="5"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-muted">Referral (%) *</label>
                    <input
                      required
                      type="number"
                      step="0.1"
                      min="0"
                      value={referral}
                      onChange={(e) => setReferral(e.target.value)}
                      placeholder="2"
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" variant="primary" disabled={updateAgentCommission.isPending}>
                    {updateAgentCommission.isPending ? 'Saving...' : editingCode ? 'Update' : 'Add'}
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
