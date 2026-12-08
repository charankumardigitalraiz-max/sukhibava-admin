import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Award,
  CheckCircle2,
  CircleDot,
  Gift,
  Lock,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { StatCard } from '../../components/common/StatCard'
import { Pagination } from '../../components/common/Pagination'
import { useAgentLevelHistory, useUsers } from '../../hooks/useUsers'
import { formatCurrency } from '../../utils/formatters'

const CHECK_LABELS: Record<string, string> = {
  personalSales: 'Personal Sales',
  teamSales: 'Team Sales',
  personalBV: 'Personal BV',
  teamBV: 'Team BV',
  directAgents: 'Direct Partners',
}

const formatCheckValue = (key: string, value: number): string => {
  if (key === 'personalSales' || key === 'teamSales') return formatCurrency(value)
  if (key === 'personalBV' || key === 'teamBV') return `${value.toLocaleString('en-IN')} BV`
  return value.toLocaleString('en-IN')
}

export const AgentLevelHistoryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlAgentId = searchParams.get('agentId') || ''
  const [selectedAgentId, setSelectedAgentId] = useState(urlAgentId)
  const [page, setPage] = useState(1)
  const limit = 20

  const { data: agentsResponse, isLoading: isLoadingAgents } = useUsers({
    role: 'agent',
    limit: 100,
  })

  const agents = useMemo(() => agentsResponse?.data || [], [agentsResponse])

  useEffect(() => {
    if (urlAgentId && urlAgentId !== selectedAgentId) {
      setSelectedAgentId(urlAgentId)
      setPage(1)
      return
    }
    if (!selectedAgentId && agents.length > 0) {
      const firstId = String(agents[0]._id || agents[0].id || '')
      if (firstId) setSelectedAgentId(firstId)
    }
  }, [agents, selectedAgentId, urlAgentId])

  const handleAgentChange = (nextId: string) => {
    setSelectedAgentId(nextId)
    setPage(1)
    if (nextId) {
      setSearchParams({ agentId: nextId }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  const { data, isLoading, isFetching, isError, error } = useAgentLevelHistory(
    selectedAgentId || undefined,
    { page, limit }
  )

  const agent = data?.agent
  const progress = data?.progress || {
    personalBV: 0,
    teamBV: 0,
    personalSales: 0,
    teamSales: 0,
    directAgents: 0,
  }
  const targets = data?.targets || []
  const nextTarget = data?.nextTarget || null
  const items = data?.items || []
  const pagination = data?.pagination || {
    page,
    limit,
    total: items.length,
    totalPages: 1,
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Page Header & Agent Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Agent Level History
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Inspect any agent&apos;s rank progression, milestone targets, and unlocked rewards.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <select
            aria-label="Select agent"
            value={selectedAgentId}
            onChange={(e) => handleAgentChange(e.target.value)}
            disabled={isLoadingAgents || agents.length === 0}
            className="h-9 w-full sm:w-72 rounded-lg border border-border bg-surface px-3 text-[13px] font-medium text-heading transition-colors hover:border-whisper focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/15 cursor-pointer disabled:opacity-60"
          >
            {agents.length === 0 ? (
              <option value="">
                {isLoadingAgents ? 'Loading agents...' : 'No agents found'}
              </option>
            ) : (
              agents.map((a) => {
                const id = String(a._id || a.id)
                return (
                  <option key={id} value={id}>
                    {a.name} ({a.referralCode || id.slice(-6)})
                  </option>
                )
              })
            )}
          </select>

          {agent && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-primary-200 bg-primary-50/80 px-3 py-1.5 shrink-0 self-start sm:self-auto">
              <Award size={15} className="text-primary-700" />
              <span className="text-xs font-semibold text-primary-900">
                Level {agent.currentLevel} · {agent.designation || 'Agent'}
              </span>
            </div>
          )}
        </div>
      </div>

      {!selectedAgentId && !isLoadingAgents ? (
        <Card className="py-12 text-center">
          <Award size={30} className="mx-auto text-whisper mb-2" />
          <p className="text-sm font-semibold text-heading">No agent selected</p>
          <p className="text-xs text-muted mt-1">
            Select an agent from the dropdown above to view level history and milestones.
          </p>
        </Card>
      ) : isError ? (
        <Card className="py-12 text-center">
          <p className="text-sm font-semibold text-rose-700">Could not load agent level history</p>
          <p className="text-xs text-muted mt-1">{(error as Error)?.message}</p>
        </Card>
      ) : (
        <>
          {/* KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              id="current-level"
              title="Current Level"
              value={isLoading ? '...' : `${agent?.currentLevel ?? 0}`}
              subtitle={agent?.designation || 'Agent'}
              icon={Award}
              color="primary"
            />
            <StatCard
              id="personal-sales"
              title="Personal Sales"
              value={isLoading ? '...' : formatCurrency(progress.personalSales)}
              subtitle={`${progress.personalBV.toLocaleString('en-IN')} BV`}
              icon={Wallet}
              color="emerald"
            />
            <StatCard
              id="team-sales"
              title="Team Sales"
              value={isLoading ? '...' : formatCurrency(progress.teamSales)}
              subtitle={`${progress.teamBV.toLocaleString('en-IN')} BV`}
              icon={TrendingUp}
              color="sky"
            />
            <StatCard
              id="direct-partners"
              title="Direct Partners"
              value={isLoading ? '...' : String(progress.directAgents)}
              subtitle="Active direct partners"
              icon={Users}
              color="amber"
            />
          </div>

          {/* Next Target Progress */}
          {nextTarget ? (
            <Card padding="md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-border-subtle">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-heading">
                      Next Milestone: Level {nextTarget.level} · {nextTarget.designation}
                    </h2>
                    <Badge variant="amber">{nextTarget.criteriaMode} Criteria</Badge>
                  </div>
                  {nextTarget.label && (
                    <p className="text-xs text-muted mt-1">{nextTarget.label}</p>
                  )}
                </div>

                {nextTarget.gift?.hasGift && nextTarget.gift.type !== 'NONE' && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 shrink-0 self-start sm:self-auto">
                    <Gift size={14} />
                    <span>
                      Reward: {nextTarget.gift.title || nextTarget.gift.type}
                      {nextTarget.gift.value ? ` (${formatCurrency(nextTarget.gift.value)})` : ''}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
                {nextTarget.checks.map((check) => {
                  const pct =
                    check.target > 0
                      ? Math.min(100, Math.round((check.current / check.target) * 100))
                      : 100
                  return (
                    <div
                      key={check.key}
                      className="rounded-xl border border-border-subtle bg-surface-soft/60 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-heading">
                          {CHECK_LABELS[check.key] || check.key}
                        </span>
                        {check.met ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 size={13} /> Met
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-primary-700 tabular-nums">
                            {pct}%
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 h-2 w-full rounded-full bg-border-subtle overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${check.met ? 'bg-emerald-600' : 'bg-primary-600'
                            }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-muted tabular-nums">
                        <span className="font-medium text-text">
                          {formatCheckValue(check.key, check.current)}
                        </span>
                        <span>Goal: {formatCheckValue(check.key, check.target)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          ) : !isLoading && targets.length > 0 ? (
            <Card padding="md" className="border-emerald-200 bg-emerald-50/40">
              <div className="flex items-center gap-2.5 text-emerald-800">
                <CheckCircle2 size={18} />
                <span className="text-sm font-semibold">
                  All configured level milestones have been achieved by this agent.
                </span>
              </div>
            </Card>
          ) : null}

          {/* Level Roadmap */}
          {targets.length > 0 && (
            <Card padding="md">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div>
                  <h2 className="text-sm font-semibold text-heading">Level Roadmap</h2>
                  <p className="text-xs text-muted mt-0.5">
                    Target requirements and milestone rewards across ranks
                  </p>
                </div>
                <span className="text-xs font-medium text-muted tabular-nums">
                  {targets.filter((t) => t.isAchieved).length} / {targets.length} achieved
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {targets.map((target) => (
                  <div
                    key={target.level}
                    className={`rounded-xl border p-4 flex flex-col justify-between transition-colors ${target.isCurrentLevel
                        ? 'border-primary-500 bg-primary-50/40 ring-1 ring-primary-500/20'
                        : target.isAchieved
                          ? 'border-emerald-200 bg-emerald-50/25'
                          : 'border-border-subtle bg-surface'
                      }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-heading">
                            Level {target.level} · {target.designation}
                          </div>
                          {target.label && (
                            <div className="text-[11px] text-muted mt-0.5">{target.label}</div>
                          )}
                        </div>

                        {target.isCurrentLevel ? (
                          <Badge variant="emerald">Current</Badge>
                        ) : target.isAchieved ? (
                          <Badge variant="emerald">Achieved</Badge>
                        ) : (
                          <Badge variant="slate">
                            <span className="inline-flex items-center gap-1">
                              <Lock size={10} /> Locked
                            </span>
                          </Badge>
                        )}
                      </div>

                      <div className="mt-3 space-y-1.5 border-t border-border-subtle pt-3">
                        {target.checks.map((check) => (
                          <div
                            key={check.key}
                            className="flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="inline-flex items-center gap-1.5 text-muted">
                              {check.met ? (
                                <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                              ) : (
                                <CircleDot size={12} className="text-whisper shrink-0" />
                              )}
                              {CHECK_LABELS[check.key] || check.key}
                            </span>
                            <span className="font-semibold text-heading tabular-nums">
                              {formatCheckValue(check.key, check.target)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {target.gift?.hasGift && target.gift.type !== 'NONE' && (
                      <div className="mt-3 pt-2.5 border-t border-border-subtle flex items-center justify-between gap-2 text-[11px] font-semibold text-primary-700">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <Gift size={12} className="shrink-0" />
                          <span className="truncate">{target.gift.title || target.gift.type}</span>
                        </span>
                        {target.gift.value ? (
                          <span className="shrink-0 tabular-nums">
                            {formatCurrency(target.gift.value)}
                          </span>
                        ) : null}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Level Upgrade History Table */}
          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-4 border-b border-border">
              <div>
                <h2 className="text-sm font-semibold text-heading">Level Upgrade History</h2>
                <p className="text-xs text-muted mt-0.5">
                  Promotions recorded when sales, BV, and direct partner milestones were met
                </p>
              </div>
              <span className="text-xs font-medium text-muted tabular-nums">
                {pagination.total} {pagination.total === 1 ? 'record' : 'records'}
              </span>
            </div>

            <div className="relative overflow-x-auto custom-scrollbar">
              <div
                aria-hidden="true"
                className={`h-0.5 w-full overflow-hidden bg-primary-100/70 transition-opacity duration-200 ${isLoading || isFetching ? 'opacity-100' : 'opacity-0'
                  }`}
              >
                {(isLoading || isFetching) && (
                  <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary-600 via-secondary-500 to-primary-600 animate-loader-bar" />
                )}
              </div>

              {isFetching && items.length > 0 && (
                <div className="pointer-events-none absolute inset-x-0 top-11 bottom-0 z-10 flex items-center justify-center">
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/95 px-4 py-2 text-xs font-medium text-heading shadow-md backdrop-blur-xs animate-fade-up">
                    <span className="relative flex h-4 w-4 items-center justify-center">
                      <span className="absolute inset-0 rounded-full border-2 border-primary-100 border-t-primary-600 animate-loader-spin" />
                      <span className="h-1.5 w-1.5 rounded-full bg-secondary-500" />
                    </span>
                    <span>Updating results…</span>
                  </div>
                </div>
              )}

              <table className="data-table w-full text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-surface-soft">
                    <th className="px-4 py-3 text-left text-heading">Achieved On</th>
                    <th className="px-4 py-3 text-left text-heading">Upgrade</th>
                    <th className="px-4 py-3 text-left text-heading">Designation</th>
                    <th className="px-4 py-3 text-left text-heading">Achieved Metrics</th>
                    <th className="px-4 py-3 text-left text-heading">Reward</th>
                    <th className="px-4 py-3 text-right text-heading">Trigger Order</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y divide-border text-heading transition-opacity duration-200 ${isFetching && items.length > 0
                      ? 'opacity-45 pointer-events-none select-none'
                      : 'opacity-100'
                    }`}
                >
                  {isLoading && items.length === 0 ? (
                    Array.from({ length: 5 }).map((_, skIdx) => (
                      <tr key={`skeleton-${skIdx}`}>
                        {Array.from({ length: 6 }).map((__, colIdx) => (
                          <td key={colIdx} className="px-4 py-3.5">
                            <div className="h-4 w-full max-w-[140px] rounded animate-loader-shimmer" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <Award className="h-7 w-7 text-whisper" />
                          <p className="text-xs font-medium text-muted">
                            No level upgrades recorded for this agent yet
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    items.map((row, idx) => {
                      const snap = row.criteriaSnapshot || {}
                      const isSales = (row.criteriaMode || 'SALES') === 'SALES'
                      return (
                        <tr
                          key={row._id || row.id || `${row.level}-${idx}`}
                          className="transition-colors hover:bg-primary-50/40"
                        >
                          <td className="px-4 py-3.5 text-muted tabular-nums whitespace-nowrap">
                            {row.achievedAt
                              ? new Date(row.achievedAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true,
                              })
                              : '—'}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <Badge variant="slate">L{row.previousLevel ?? 0}</Badge>
                              <span className="text-muted">→</span>
                              <Badge variant="emerald">L{row.level}</Badge>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-heading">{row.designation}</div>
                            {row.label && (
                              <div className="text-xs text-muted">{row.label}</div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 tabular-nums">
                            <div className="font-medium text-heading">
                              {isSales
                                ? `Personal: ${formatCurrency(snap.personalSales || 0)} · Team: ${formatCurrency(snap.teamSales || 0)}`
                                : `Personal: ${snap.personalBV || 0} BV · Team: ${snap.teamBV || 0} BV`}
                            </div>
                            <div className="text-xs text-muted">
                              Direct Partners: {snap.directAgents || 0}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            {row.giftSnapshot?.hasGift && row.giftSnapshot.type !== 'NONE' ? (
                              <span className="inline-flex items-center gap-1.5 font-medium text-primary-700">
                                <Gift size={14} className="shrink-0" />
                                <span>{row.giftSnapshot.title || row.giftSnapshot.type}</span>
                              </span>
                            ) : (
                              <span className="text-muted">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold text-heading tabular-nums whitespace-nowrap">
                            {row.sourceOrderCode || '—'}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <Pagination
                currentPage={pagination.page}
                onPageChange={(nextPage) => setPage(nextPage)}
                totalItems={pagination.total}
                pageSize={pagination.limit}
              />
            )}
          </Card>
        </>
      )}
    </div>
  )
}
