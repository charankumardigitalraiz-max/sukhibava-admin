import React, { useState, useMemo } from 'react'
import {
  Search,
  RotateCcw,
  Network,
  Table as TableIcon,
  User as UserIcon,
  UserPlus,
  ChevronRight,
  X,
} from 'lucide-react'
import { Avatar } from '../components/common/Avatar'
import { Button } from '../components/common/Button'
import { DataTable, type Column } from '../components/common/DataTable'
import { TableActions } from '../components/common/TableActions'

interface ReferralNode {
  id: string
  name: string
  role: 'Admin' | 'Partner' | 'User'
  phone?: string
  joinDate: string
  status: 'Active' | 'Inactive'
  sponsorId?: string
  sponsorName?: string
  totalDownline: number
  totalBV: number
  myBusiness: number
  children: ReferralNode[]
}

interface FlatReferralMember {
  id: string
  name: string
  role: 'Admin' | 'Partner' | 'User'
  level: number
  sponsorId: string
  sponsorName: string
  directReferrals: number
  totalBV: number
  status: 'Active' | 'Inactive'
  joinDate: string
  node: ReferralNode
}

const referralTreeRoot: ReferralNode = {
  id: 'ADMIN-001',
  name: 'Admin (Sukhibava)',
  role: 'Admin',
  phone: '+91 90000 00001',
  joinDate: '01 Jan 2026',
  status: 'Active',
  totalDownline: 10,
  totalBV: 184000,
  myBusiness: 2500,
  children: [
    {
      id: 'AG260201',
      name: 'Aarav Sharma',
      role: 'Partner',
      phone: '+91 98480 11223',
      joinDate: '12 Jan 2026',
      status: 'Active',
      sponsorId: 'ADMIN-001',
      sponsorName: 'Admin (Sukhibava)',
      totalDownline: 4,
      totalBV: 84000,
      myBusiness: 1500,
      children: [
        {
          id: 'AG260203',
          name: 'Rohan Gupta',
          role: 'Partner',
          phone: '+91 98482 33445',
          joinDate: '02 Feb 2026',
          status: 'Active',
          sponsorId: 'AG260201',
          sponsorName: 'Aarav Sharma',
          totalDownline: 2,
          totalBV: 38000,
          myBusiness: 800,
          children: [
            {
              id: 'SB260107',
              name: 'Vikram Seth',
              role: 'User',
              phone: '+91 98486 77889',
              joinDate: '04 Apr 2026',
              status: 'Active',
              sponsorId: 'AG260203',
              sponsorName: 'Rohan Gupta',
              totalDownline: 0,
              totalBV: 8400,
              myBusiness: 300,
              children: [],
            },
            {
              id: 'SB260109',
              name: 'Deepa Iyer',
              role: 'User',
              phone: '+91 98488 99001',
              joinDate: '02 May 2026',
              status: 'Active',
              sponsorId: 'AG260203',
              sponsorName: 'Rohan Gupta',
              totalDownline: 0,
              totalBV: 14800,
              myBusiness: 500,
              children: [],
            },
          ],
        },
        {
          id: 'SB260104',
          name: 'Kavita Pillai',
          role: 'User',
          phone: '+91 98483 44556',
          joinDate: '14 Feb 2026',
          status: 'Active',
          sponsorId: 'AG260201',
          sponsorName: 'Aarav Sharma',
          totalDownline: 1,
          totalBV: 41000,
          myBusiness: 1000,
          children: [
            {
              id: 'SB260108',
              name: 'Anil Deshmukh',
              role: 'User',
              phone: '+91 98487 88990',
              joinDate: '20 Apr 2026',
              status: 'Inactive',
              sponsorId: 'SB260104',
              sponsorName: 'Kavita Pillai',
              totalDownline: 0,
              totalBV: 6200,
              myBusiness: 250,
              children: [],
            },
          ],
        },
        {
          id: 'SB260110',
          name: 'Neha Verma',
          role: 'User',
          phone: '+91 98489 10203',
          joinDate: '18 May 2026',
          status: 'Active',
          sponsorId: 'AG260201',
          sponsorName: 'Aarav Sharma',
          totalDownline: 0,
          totalBV: 4500,
          myBusiness: 450,
          children: [],
        },
      ],
    },
    {
      id: 'AG260202',
      name: 'Meera Nambiar',
      role: 'Partner',
      phone: '+91 98481 22334',
      joinDate: '18 Jan 2026',
      status: 'Active',
      sponsorId: 'ADMIN-001',
      sponsorName: 'Admin (Sukhibava)',
      totalDownline: 2,
      totalBV: 62000,
      myBusiness: 1200,
      children: [
        {
          id: 'SB260105',
          name: 'Devendra Joshi',
          role: 'User',
          phone: '+91 98484 55667',
          joinDate: '01 Mar 2026',
          status: 'Active',
          sponsorId: 'AG260202',
          sponsorName: 'Meera Nambiar',
          totalDownline: 0,
          totalBV: 22000,
          myBusiness: 500,
          children: [],
        },
        {
          id: 'SB260106',
          name: 'Sunita Menon',
          role: 'User',
          phone: '+91 98485 66778',
          joinDate: '15 Mar 2026',
          status: 'Active',
          sponsorId: 'AG260202',
          sponsorName: 'Meera Nambiar',
          totalDownline: 0,
          totalBV: 19500,
          myBusiness: 600,
          children: [],
        },
      ],
    },
    {
      id: 'SB260111',
      name: 'Sanjay Rao',
      role: 'Partner',
      phone: '+91 98480 44551',
      joinDate: '25 Jan 2026',
      status: 'Active',
      sponsorId: 'ADMIN-001',
      sponsorName: 'Admin (Sukhibava)',
      totalDownline: 1,
      totalBV: 38000,
      myBusiness: 950,
      children: [
        {
          id: 'SB260112',
          name: 'Pooja Reddy',
          role: 'User',
          phone: '+91 98480 77661',
          joinDate: '10 Mar 2026',
          status: 'Active',
          sponsorId: 'SB260111',
          sponsorName: 'Sanjay Rao',
          totalDownline: 0,
          totalBV: 7200,
          myBusiness: 400,
          children: [],
        },
      ],
    },
  ],
}

function flattenReferrals(
  node: ReferralNode,
  level = 0,
  sponsorId = 'ROOT',
  sponsorName = 'System'
): FlatReferralMember[] {
  const current: FlatReferralMember = {
    id: node.id,
    name: node.name,
    role: node.role,
    level,
    sponsorId: node.sponsorId || sponsorId,
    sponsorName: node.sponsorName || sponsorName,
    directReferrals: node.children.length,
    totalBV: node.totalBV,
    status: node.status,
    joinDate: node.joinDate,
    node,
  }

  const descendants = node.children.flatMap((child) =>
    flattenReferrals(child, level + 1, node.id, node.name)
  )

  return [current, ...descendants]
}

function findNodeAndPath(
  current: ReferralNode,
  targetId: string,
  path: ReferralNode[] = []
): { node: ReferralNode; path: ReferralNode[] } | null {
  const nextPath = [...path, current]
  if (current.id.toLowerCase() === targetId.trim().toLowerCase()) {
    return { node: current, path: nextPath }
  }
  for (const child of current.children) {
    const found = findNodeAndPath(child, targetId, nextPath)
    if (found) return found
  }
  return null
}

export const GenealogyPage: React.FC = () => {
  const [viewRoot, setViewRoot] = useState<ReferralNode>(referralTreeRoot)
  const [breadcrumbs, setBreadcrumbs] = useState<ReferralNode[]>([referralTreeRoot])
  const [selectedNode, setSelectedNode] = useState<ReferralNode | null>(null)
  const [searchId, setSearchId] = useState('')
  const [searchError, setSearchError] = useState('')
  const [viewMode, setViewMode] = useState<'tree' | 'table'>('tree')

  const flatMembers = useMemo(() => flattenReferrals(viewRoot), [viewRoot])
  const networkMembersOnly = useMemo(
    () => flatMembers.filter((m) => m.level > 0),
    [flatMembers]
  )

  const handleDrillDown = (node: ReferralNode) => {
    const found = findNodeAndPath(referralTreeRoot, node.id)
    setViewRoot(node)
    setBreadcrumbs(found ? found.path : [referralTreeRoot, node])
  }

  const handleSearchUserId = (e: React.FormEvent) => {
    e.preventDefault()
    const query = searchId.trim()
    if (!query) {
      setSearchError('')
      handleResetToRoot()
      return
    }
    const found = findNodeAndPath(referralTreeRoot, query)
    if (!found) {
      setSearchError(`No member found with ID "${query}".`)
      return
    }
    setSearchError('')
    setViewRoot(found.node)
    setBreadcrumbs(found.path)
  }

  const handleBreadcrumbClick = (node: ReferralNode, index: number) => {
    setViewRoot(node)
    setBreadcrumbs((prev) => prev.slice(0, index + 1))
  }

  const handleResetToRoot = () => {
    setSearchId('')
    setSearchError('')
    setViewRoot(referralTreeRoot)
    setBreadcrumbs([referralTreeRoot])
  }

  const tableColumns: Column<FlatReferralMember>[] = [
    {
      key: 'id',
      header: 'Member ID',
      sortable: true,
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-primary">{item.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      render: (item) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={item.name} size="sm" />
          <div>
            <div className="text-sm font-medium text-heading">{item.name}</div>
            <div className="text-[11px] text-muted">{item.role}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'sponsorName',
      header: 'Referred By',
      sortable: true,
      render: (item) => (
        <div>
          <div className="font-mono text-xs font-semibold text-heading">{item.sponsorId}</div>
          <div className="text-[11px] text-muted">{item.sponsorName}</div>
        </div>
      ),
    },
    {
      key: 'level',
      header: 'Level',
      align: 'center',
      sortable: true,
      render: (item) => (
        <span className="rounded-full bg-surface-soft px-2 py-0.5 text-xs font-mono text-heading">
          L{item.level}
        </span>
      ),
    },
    {
      key: 'directReferrals',
      header: 'Direct Referrals',
      align: 'center',
      sortable: true,
      render: (item) => (
        <span className="text-[13px] font-semibold text-heading tabular-nums">
          {item.directReferrals}
        </span>
      ),
    },
    {
      key: 'totalBV',
      header: 'Total BV',
      align: 'right',
      sortable: true,
      render: (item) => (
        <span className="text-[13px] font-semibold text-primary-700 tabular-nums">
          {item.totalBV.toLocaleString()} BV
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <TableActions
          onView={() => setSelectedNode(item.node)}
          viewTitle="Inspect Member"
        />
      ),
    },
  ]

  const renderNodeBadge = (node: ReferralNode | null, key: string) => {
    if (!node) {
      return (
        <div key={key} className="flex flex-col items-center text-center w-28">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-border bg-surface-soft text-muted">
            <UserPlus size={20} />
          </div>
          <span className="mt-1.5 text-xs font-medium text-muted">No User</span>
          <span className="text-[11px] text-muted/70">Open Slot</span>
        </div>
      )
    }

    const isPartner = node.role === 'Partner' || node.role === 'Admin'
    const circleStyle = isPartner
      ? 'border-secondary bg-secondary-50 text-secondary-700'
      : 'border-primary bg-primary-50 text-primary-700'
    const textStyle = isPartner ? 'text-secondary-700' : 'text-primary-700'

    return (
      <div key={node.id} className="group relative flex flex-col items-center text-center w-32">
        <button
          type="button"
          onClick={() => handleDrillDown(node)}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-xs transition-transform group-hover:scale-105 cursor-pointer ${circleStyle}`}
        >
          <UserIcon size={22} strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={() => setSelectedNode(node)}
          className={`mt-1.5 text-xs font-semibold hover:underline cursor-pointer ${textStyle}`}
        >
          {node.name}
        </button>
        <span className="text-[11px] font-mono text-muted">({node.id})</span>

        {/* Hover popover matching mart/tree/user-tree */}
        <div className="pointer-events-none absolute -top-28 left-1/2 z-20 hidden w-44 -translate-x-1/2 rounded-lg border border-border bg-surface p-2.5 text-left text-[11px] shadow-modal group-hover:block">
          <div className="font-mono font-bold text-heading border-b border-border-subtle pb-1 mb-1">
            {node.id}
          </div>
          <div className="flex justify-between text-muted">
            <span>Total Downline:</span>
            <span className="font-semibold text-heading">{node.totalDownline}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Total BV:</span>
            <span className="font-semibold text-primary-700">{node.totalBV.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>My Business:</span>
            <span className="font-semibold text-heading">{node.myBusiness.toLocaleString()}</span>
          </div>
        </div>
      </div>
    )
  }

  // Build 3-slot level 1 and 3-slot level 2 under each (matching mart/tree/user-tree 3-leg layout)
  const level1Slots: (ReferralNode | null)[] = [
    viewRoot.children[0] ?? null,
    viewRoot.children[1] ?? null,
    viewRoot.children[2] ?? null,
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            User Tree
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Click any member icon to view their referrals, or click their name for details
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-border bg-surface p-0.5 self-start">
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'tree'
                ? 'bg-primary text-white'
                : 'text-muted hover:text-heading'
            }`}
          >
            <Network size={13} />
            Tree View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'table'
                ? 'bg-primary text-white'
                : 'text-muted hover:text-heading'
            }`}
          >
            <TableIcon size={13} />
            List View
          </button>
        </div>
      </div>

      {/* Legend + Search by User ID (matching mart/tree/user-tree) */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-4 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2 text-xs font-medium text-heading">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-primary bg-primary-50 text-primary-700">
              <UserIcon size={14} />
            </span>
            <span>User</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-heading">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-secondary bg-secondary-50 text-secondary-700">
              <UserIcon size={14} />
            </span>
            <span>Partners</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-dashed border-border bg-surface-soft text-muted">
              <UserPlus size={14} />
            </span>
            <span>No User</span>
          </div>
        </div>

        <form onSubmit={handleSearchUserId} className="flex flex-wrap items-center gap-2 lg:justify-end">
          <label className="text-xs font-medium text-muted">Enter User ID</label>
          <input
            type="text"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="e.g. AG260201"
            className="input-field w-44"
          />
          <Button type="submit" size="sm" variant="optional" icon={<Search size={13} />}>
            Search
          </Button>
          <Button type="button" size="sm" variant="secondary" icon={<RotateCcw size={13} />} onClick={handleResetToRoot}>
            Reset
          </Button>
        </form>
      </div>

      {searchError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
          {searchError}
        </div>
      )}

      {/* Breadcrumbs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs">
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={crumb.id}>
            {idx > 0 && <ChevronRight size={13} className="text-muted" />}
            <button
              type="button"
              onClick={() => handleBreadcrumbClick(crumb, idx)}
              className={`rounded-md px-2 py-1 font-medium cursor-pointer ${
                idx === breadcrumbs.length - 1
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-muted hover:bg-surface-soft hover:text-heading'
              }`}
            >
              {crumb.name}
            </button>
          </React.Fragment>
        ))}
      </div>

      {viewMode === 'tree' ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface p-8">
          <div className="flex min-w-[960px] flex-col items-center">
            {/* Root Node */}
            {renderNodeBadge(viewRoot, viewRoot.id)}

            {/* Connector from Root to 3 Level-1 Slots */}
            <div className="h-6 w-px bg-border" />
            <div className="relative flex w-full max-w-4xl justify-around pt-6">
              <div
                className="absolute top-0 h-px bg-border"
                style={{ left: '16.66%', right: '16.66%' }}
              />

              {level1Slots.map((child, idx) => {
                const level2Slots: (ReferralNode | null)[] = child
                  ? [
                      child.children[0] ?? null,
                      child.children[1] ?? null,
                      child.children[2] ?? null,
                    ]
                  : [null, null, null]

                return (
                  <div key={child?.id ?? `empty-l1-${idx}`} className="relative flex flex-col items-center">
                    <div className="absolute -top-6 h-6 w-px bg-border" />
                    {renderNodeBadge(child, `l1-${idx}`)}

                    {/* Level 2 (3 slots under each Level-1 node) */}
                    {child && (
                      <>
                        <div className="h-5 w-px bg-border" />
                        <div className="relative flex items-start justify-center gap-3 pt-5">
                          <div
                            className="absolute top-0 h-px bg-border"
                            style={{ left: '16.66%', right: '16.66%' }}
                          />
                          {level2Slots.map((grandChild, gIdx) => (
                            <div
                              key={grandChild?.id ?? `empty-l2-${idx}-${gIdx}`}
                              className="relative flex flex-col items-center"
                            >
                              <div className="absolute -top-5 h-5 w-px bg-border" />
                              {renderNodeBadge(grandChild, `l2-${idx}-${gIdx}`)}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ) : (
        <DataTable
          data={networkMembersOnly}
          columns={tableColumns}
          keyExtractor={(item) => item.id}
          searchPlaceholder="Search by ID, name, or sponsor..."
          searchKeys={['id', 'name', 'sponsorId', 'sponsorName', 'role']}
          filterTabs={[
            { label: 'All Members', filterFn: () => true },
            { label: 'Partners', filterFn: (item) => item.role === 'Partner' },
            { label: 'Users', filterFn: (item) => item.role === 'User' },
          ]}
        />
      )}

      {selectedNode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2.5">
                <Avatar name={selectedNode.name} size="md" />
                <div>
                  <h3 className="text-base font-semibold text-heading">
                    {selectedNode.name}
                  </h3>
                  <p className="text-xs font-mono text-primary">{selectedNode.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 text-xs">
              <div>
                <span className="text-muted block font-medium">Role</span>
                <span className="mt-1 font-semibold text-heading block">
                  {selectedNode.role}
                </span>
              </div>
              <div>
                <span className="text-muted block font-medium">Total Downline</span>
                <span className="mt-1 font-semibold text-heading tabular-nums block">
                  {selectedNode.totalDownline}
                </span>
              </div>
              <div>
                <span className="text-muted block font-medium">Total BV</span>
                <span className="mt-1 font-semibold text-primary-700 tabular-nums block">
                  {selectedNode.totalBV.toLocaleString()} BV
                </span>
              </div>
              <div>
                <span className="text-muted block font-medium">My Business</span>
                <span className="mt-1 font-semibold text-heading tabular-nums block">
                  {selectedNode.myBusiness.toLocaleString()} BV
                </span>
              </div>
              <div>
                <span className="text-muted block font-medium">Phone</span>
                <span className="mt-1 font-medium text-heading block">
                  {selectedNode.phone || '—'}
                </span>
              </div>
              <div>
                <span className="text-muted block font-medium">Referred By</span>
                <span className="mt-1 font-mono font-semibold text-primary block">
                  {selectedNode.sponsorId || 'ROOT'}
                </span>
                <span className="text-[11px] text-muted block">
                  {selectedNode.sponsorName || 'System'}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button size="sm" variant="ghost" onClick={() => setSelectedNode(null)}>
                Close
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  handleDrillDown(selectedNode)
                  setSelectedNode(null)
                }}
              >
                Open Tree Here
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
