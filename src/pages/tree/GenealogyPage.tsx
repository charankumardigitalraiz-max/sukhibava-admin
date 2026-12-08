import React, { useState, useMemo, useEffect, useRef } from 'react'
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
import { Avatar } from '../../components/common/Avatar'
import { Button } from '../../components/common/Button'
import { PageLoader } from '../../components/common/PageLoader'
import { DataTable, type Column } from '../../components/common/DataTable'
import { TableActions } from '../../components/common/TableActions'
import { useGenealogyTree } from '../../hooks/useGenealogy'
import { useUsers } from '../../hooks/useUsers'

interface ReferralNode {
  id: string
  dbId: string
  name: string
  role: 'Admin' | 'Agent' | 'User'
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
  role: 'Admin' | 'Agent' | 'User'
  level: number
  sponsorId: string
  sponsorName: string
  directReferrals: number
  totalBV: number
  status: 'Active' | 'Inactive'
  joinDate: string
  node: ReferralNode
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

function findNodeAndPathByQuery(
  current: ReferralNode,
  query: string,
  path: ReferralNode[] = []
): { node: ReferralNode; path: ReferralNode[] } | null {
  const exact = findNodeAndPath(current, query, path)
  if (exact) return exact

  const q = query.trim().toLowerCase()
  const nextPath = [...path, current]
  if (
    current.name.toLowerCase().includes(q) ||
    current.id.toLowerCase().includes(q)
  ) {
    return { node: current, path: nextPath }
  }
  for (const child of current.children) {
    const found = findNodeAndPathByQuery(child, query, nextPath)
    if (found) return found
  }
  return null
}

export const GenealogyPage: React.FC = () => {
  const { data: treeRoot, isLoading, error } = useGenealogyTree()
  const [viewRoot, setViewRoot] = useState<ReferralNode | null>(null)
  const [breadcrumbs, setBreadcrumbs] = useState<ReferralNode[]>([])
  const [selectedNode, setSelectedNode] = useState<ReferralNode | null>(null)
  const [overflowParent, setOverflowParent] = useState<ReferralNode | null>(null)
  const [searchId, setSearchId] = useState('')
  const [searchError, setSearchError] = useState('')
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'tree' | 'table'>('tree')
  const searchBoxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (treeRoot) {
      setViewRoot(treeRoot)
      setBreadcrumbs([treeRoot])
    }
  }, [treeRoot])

  const allTreeMembers = useMemo(
    () => (treeRoot ? flattenReferrals(treeRoot) : []),
    [treeRoot]
  )

  const { data: searchedUsersData } = useUsers(
    searchId.trim() ? { search: searchId.trim(), limit: 8 } : { limit: 0 }
  )

  const searchSuggestions = useMemo(() => {
    const q = searchId.trim().toLowerCase()
    if (!q) return []

    const localMatches = allTreeMembers.filter(
      (m) =>
        m.id.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q)
    )

    const apiList = searchedUsersData?.data || []
    const apiMatches: ReferralNode[] = apiList.map((u: any) => ({
      id: u.referralCode || u._id || u.id,
      name: u.name || 'Unnamed',
      role: u.role === 'agent' ? 'Agent' : 'User',
      status: u.status === 'active' ? 'Active' : 'Inactive',
      joinDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '',
      personalBV: u.personalBV ?? 0,
      teamBV: u.personalBV ?? 0,
      sponsorId: u.sponsor?.referralCode || '',
      sponsorName: u.sponsor?.name || '',
      children: [],
    }))

    const seen = new Set(localMatches.map((m) => m.id))
    const merged = [...localMatches]
    apiMatches.forEach((m) => {
      if (!seen.has(m.id)) {
        seen.add(m.id)
        merged.push(m)
      }
    })

    return merged.slice(0, 6)
  }, [allTreeMembers, searchedUsersData, searchId])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsSuggestionsOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSuggestionsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const flatMembers = useMemo(() => (viewRoot ? flattenReferrals(viewRoot) : []), [viewRoot])
  const networkMembersOnly = useMemo(
    () => flatMembers.filter((m) => m.level > 0),
    [flatMembers]
  )

  if (isLoading || !treeRoot || !viewRoot) {
    if (error) {
      return (
        <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center">
          <p className="text-sm font-medium text-rose-700">
            {(error as Error).message || 'Unable to load the genealogy tree.'}
          </p>
        </div>
      )
    }
    return (
      <PageLoader
        title="Loading user tree"
        subtitle="Mapping network members and business volume"
      />
    )
  }

  const handleDrillDown = (node: ReferralNode) => {
    const found = findNodeAndPath(treeRoot, node.id)
    setViewRoot(node)
    setBreadcrumbs(found ? found.path : [treeRoot, node])
  }

  const handleSelectSuggestion = (member: FlatReferralMember) => {
    setSearchId(`${member.name} (${member.id})`)
    setSearchError('')
    setIsSuggestionsOpen(false)
    handleDrillDown(member.node)
  }

  const handleSearchUserId = (e: React.FormEvent) => {
    e.preventDefault()
    const query = searchId.trim()
    setIsSuggestionsOpen(false)
    if (!query) {
      setSearchError('')
      handleResetToRoot()
      return
    }
    const found = findNodeAndPathByQuery(treeRoot, query)
    if (!found) {
      setSearchError(`No member found matching "${query}".`)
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
    setViewRoot(treeRoot)
    setBreadcrumbs([treeRoot])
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

    const isAgent = node.role === 'Agent' || node.role === 'Admin'
    const circleStyle = isAgent
      ? 'border-secondary bg-secondary-50 text-secondary-700'
      : 'border-primary bg-primary-50 text-primary-700'
    const textStyle = isAgent ? 'text-secondary-700' : 'text-primary-700'

    return (
      <div key={node.id} className="group relative flex flex-col items-center text-center w-32">
        <div className="relative">
          <button
            type="button"
            onClick={() => handleDrillDown(node)}
            className={`flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-xs transition-transform group-hover:scale-105 cursor-pointer ${circleStyle}`}
          >
            <UserIcon size={22} strokeWidth={2} />
          </button>
          {node.children.length > 3 && (
            <span
              title={`${node.children.length} direct referrals`}
              className="absolute -top-1 -right-2 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs ring-2 ring-surface tabular-nums"
            >
              +{node.children.length - 2}
            </span>
          )}
        </div>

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

  const renderOverflowBadge = (parentNode: ReferralNode, key: string) => {
    const extraCount = parentNode.children.length - 2
    return (
      <div key={key} className="group relative flex flex-col items-center text-center w-32">
        <button
          type="button"
          onClick={() => setOverflowParent(parentNode)}
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-primary to-primary-700 text-base font-bold text-white ring-2 ring-primary/35 shadow-md transition-transform group-hover:scale-105 cursor-pointer tabular-nums"
          title={`View all ${parentNode.children.length} referrals`}
        >
          +{extraCount}
        </button>
        <button
          type="button"
          onClick={() => setOverflowParent(parentNode)}
          className="mt-2 inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700 hover:bg-primary-100 transition-colors cursor-pointer"
        >
          +{extraCount} More Users
        </button>
        <span className="mt-0.5 text-[11px] font-medium text-muted">
          ({parentNode.children.length} total)
        </span>
      </div>
    )
  }

  // Keep 3 equal slots per level; when >3 referrals exist, show 2 + "+N More" overflow badge
  const hasLevel1Overflow = viewRoot.children.length > 3
  const level1Slots: (ReferralNode | null)[] = hasLevel1Overflow
    ? [viewRoot.children[0], viewRoot.children[1], null]
    : [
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
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${viewMode === 'tree'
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
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${viewMode === 'table'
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
            <span>Agents</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-dashed border-border bg-surface-soft text-muted">
              <UserPlus size={14} />
            </span>
            <span>No User</span>
          </div>
        </div>

        <form onSubmit={handleSearchUserId} className="flex flex-wrap items-center gap-2 lg:justify-end">
          <label className="text-xs font-medium text-muted">User ID / Name</label>
          <div className="relative" ref={searchBoxRef}>
            <input
              type="text"
              value={searchId}
              onFocus={() => setIsSuggestionsOpen(true)}
              onChange={(e) => {
                setSearchId(e.target.value)
                setIsSuggestionsOpen(true)
              }}
              placeholder="e.g. AG260201 or Aarav"
              className="input-field w-52 sm:w-56"
            />

            {isSuggestionsOpen && searchId.trim().length > 0 && (
              <div className="absolute left-0 top-full mt-1.5 w-72 sm:w-80 rounded-xl border border-border bg-surface shadow-modal z-40 animate-fade-up overflow-hidden">
                {searchSuggestions.length === 0 ? (
                  <div className="px-3.5 py-3 text-xs text-muted">
                    No matching member found
                  </div>
                ) : (
                  <div className="divide-y divide-border-subtle max-h-64 overflow-y-auto custom-scrollbar">
                    {searchSuggestions.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => handleSelectSuggestion(member)}
                        className="w-full flex items-center justify-between gap-2.5 px-3 py-2 text-left hover:bg-surface-soft transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar name={member.name} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-heading truncate">
                              {member.name}
                            </div>
                            <div className="text-[11px] font-mono text-muted truncate">
                              {member.id} Â· {member.totalBV.toLocaleString()} BV
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${member.role === 'Agent' || member.role === 'Admin'
                              ? 'bg-secondary-50 text-secondary-700 border border-secondary-200'
                              : 'bg-primary-50 text-primary-700 border border-primary-200'
                            }`}
                        >
                          {member.role}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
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
              className={`rounded-md px-2 py-1 font-medium cursor-pointer ${idx === breadcrumbs.length - 1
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
                const isLevel1OverflowSlot = hasLevel1Overflow && idx === 2
                const hasLevel2Overflow = Boolean(child && child.children.length > 3)
                const level2Slots: (ReferralNode | null)[] = child
                  ? hasLevel2Overflow
                    ? [child.children[0], child.children[1], null]
                    : [
                      child.children[0] ?? null,
                      child.children[1] ?? null,
                      child.children[2] ?? null,
                    ]
                  : [null, null, null]

                return (
                  <div
                    key={
                      isLevel1OverflowSlot
                        ? `overflow-l1-${viewRoot.id}`
                        : child?.id ?? `empty-l1-${idx}`
                    }
                    className="relative flex flex-col items-center"
                  >
                    <div className="absolute -top-6 h-6 w-px bg-border" />
                    {isLevel1OverflowSlot
                      ? renderOverflowBadge(viewRoot, `overflow-l1-${viewRoot.id}`)
                      : renderNodeBadge(child, `l1-${idx}`)}

                    {/* Level 2 (3 slots under each Level-1 node) */}
                    {!isLevel1OverflowSlot && child && (
                      <>
                        <div className="h-5 w-px bg-border" />
                        <div className="relative flex items-start justify-center gap-3 pt-5">
                          <div
                            className="absolute top-0 h-px bg-border"
                            style={{ left: '16.66%', right: '16.66%' }}
                          />
                          {level2Slots.map((grandChild, gIdx) => {
                            const isLevel2OverflowSlot = hasLevel2Overflow && gIdx === 2
                            return (
                              <div
                                key={
                                  isLevel2OverflowSlot
                                    ? `overflow-l2-${child.id}`
                                    : grandChild?.id ?? `empty-l2-${idx}-${gIdx}`
                                }
                                className="relative flex flex-col items-center"
                              >
                                <div className="absolute -top-5 h-5 w-px bg-border" />
                                {isLevel2OverflowSlot
                                  ? renderOverflowBadge(child, `overflow-l2-${child.id}`)
                                  : renderNodeBadge(grandChild, `l2-${idx}-${gIdx}`)}
                              </div>
                            )
                          })}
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
            { label: 'Agents', filterFn: (item) => item.role === 'Agent' },
            { label: 'Users', filterFn: (item) => item.role === 'User' },
          ]}
        />
      )}

      {overflowParent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div>
                <h3 className="text-base font-semibold text-heading">
                  All Direct Referrals Â· {overflowParent.name}
                </h3>
                <p className="text-xs font-mono text-muted mt-0.5">
                  {overflowParent.id} Â· {overflowParent.children.length} referrals
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOverflowParent(null)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1 custom-scrollbar">
              {overflowParent.children.map((refNode) => (
                <div
                  key={refNode.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-soft/60 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={refNode.name} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-heading truncate">
                          {refNode.name}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${refNode.role === 'Agent'
                              ? 'bg-secondary-50 text-secondary-700 border border-secondary-200'
                              : 'bg-primary-50 text-primary-700 border border-primary-200'
                            }`}
                        >
                          {refNode.role}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-muted">
                        {refNode.id} Â· {refNode.totalBV.toLocaleString()} BV
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedNode(refNode)
                        setOverflowParent(null)
                      }}
                    >
                      Details
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        handleDrillDown(refNode)
                        setOverflowParent(null)
                      }}
                    >
                      Open Tree
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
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
