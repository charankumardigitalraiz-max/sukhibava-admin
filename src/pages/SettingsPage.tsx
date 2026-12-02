import React, { useState } from 'react'
import { Card } from '../components/common/Card'
import { Button } from '../components/common/Button'
import { Coins, Wallet, Check, Calculator, RotateCcw } from 'lucide-react'

const DEFAULTS = {
  bvPerRupee: '10',
  minOrderForBv: '100',
  bvRounding: 'round' as 'round' | 'floor' | 'ceil',
  autoCalculateBv: true,
  minWithdrawal: '1000',
  maxWithdrawal: '50000',
  tdsRate: '5',
  cycleSchedule: 'Weekly (Every Monday)',
  sampleAmount: '1000',
}

export const SettingsPage: React.FC = () => {
  // Order BV Rules
  const [bvPerRupee, setBvPerRupee] = useState(DEFAULTS.bvPerRupee)
  const [minOrderForBv, setMinOrderForBv] = useState(DEFAULTS.minOrderForBv)
  const [bvRounding, setBvRounding] = useState<'round' | 'floor' | 'ceil'>(DEFAULTS.bvRounding)
  const [autoCalculateBv, setAutoCalculateBv] = useState(DEFAULTS.autoCalculateBv)

  // Wallet Withdrawal & Tax Rules
  const [minWithdrawal, setMinWithdrawal] = useState(DEFAULTS.minWithdrawal)
  const [maxWithdrawal, setMaxWithdrawal] = useState(DEFAULTS.maxWithdrawal)
  const [tdsRate, setTdsRate] = useState(DEFAULTS.tdsRate)
  const [cycleSchedule, setCycleSchedule] = useState(DEFAULTS.cycleSchedule)

  // Live Preview
  const [sampleAmount, setSampleAmount] = useState(DEFAULTS.sampleAmount)
  const [isSaved, setIsSaved] = useState(false)

  const parsedBvRate = Math.max(0, Number(bvPerRupee) || 0)
  const parsedMinOrder = Math.max(0, Number(minOrderForBv) || 0)
  const parsedSampleAmount = Math.max(0, Number(sampleAmount) || 0)

  const rawSampleBv =
    parsedSampleAmount >= parsedMinOrder ? parsedSampleAmount * parsedBvRate : 0
  const calculatedSampleBv =
    bvRounding === 'floor'
      ? Math.floor(rawSampleBv)
      : bvRounding === 'ceil'
        ? Math.ceil(rawSampleBv)
        : Math.round(rawSampleBv)

  const handleSave = () => {
    setIsSaved(true)
    setTimeout(() => setIsSaved(false), 2000)
  }

  const handleReset = () => {
    setBvPerRupee(DEFAULTS.bvPerRupee)
    setMinOrderForBv(DEFAULTS.minOrderForBv)
    setBvRounding(DEFAULTS.bvRounding)
    setAutoCalculateBv(DEFAULTS.autoCalculateBv)
    setMinWithdrawal(DEFAULTS.minWithdrawal)
    setMaxWithdrawal(DEFAULTS.maxWithdrawal)
    setTdsRate(DEFAULTS.tdsRate)
    setCycleSchedule(DEFAULTS.cycleSchedule)
    setSampleAmount(DEFAULTS.sampleAmount)
  }

  const inputBaseClass =
    'w-full rounded-lg border border-border bg-surface py-2.5 text-sm font-medium text-heading shadow-2xs hover:border-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 focus:outline-none transition-all tabular-nums'

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Commission &amp; Payout Settings
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Configure how agents earn BV points on customer orders and how wallet withdrawals are processed
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleReset}
            icon={<RotateCcw size={13} />}
          >
            Reset Defaults
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            icon={isSaved ? <Check size={14} /> : undefined}
          >
            {isSaved ? 'Settings Saved' : 'Save Settings'}
          </Button>
        </div>
      </div>

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Order BV & Agent Commission */}
        <Card padding="lg">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-border-subtle">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 border border-primary-100 text-primary-600 shrink-0">
                <Coins size={17} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-heading">
                  Order BV Rules
                </h3>
                {/* <p className="text-xs text-muted mt-0.5">
                  Points and commission earned when an agent places a customer order
                </p> */}
              </div>
            </div>

            <span className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700 tabular-nums shrink-0">
              ₹1 = {parsedBvRate} BV
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 pt-5">
            <div>
              <label className="block text-xs font-medium text-heading mb-1.5">
                BV Points per ₹1 Spent
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={bvPerRupee}
                  onChange={(e) => setBvPerRupee(e.target.value)}
                  className={`${inputBaseClass} pl-3.5 pr-12`}
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
                  BV
                </span>
              </div>
              {/* <p className="text-[11px] text-muted mt-1.5">
                Points credited for every ₹1 of an eligible order.
              </p> */}
            </div>

            {/* <div>
              <label className="block text-xs font-medium text-heading mb-1.5">
                Minimum Order for BV
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  value={minOrderForBv}
                  onChange={(e) => setMinOrderForBv(e.target.value)}
                  className={`${inputBaseClass} pl-8 pr-3.5`}
                />
              </div>
              <p className="text-[11px] text-muted mt-1.5">
                Orders below ₹{parsedMinOrder.toLocaleString('en-IN')} earn 0 BV.
              </p>
            </div> */}

            <div>
              <label className="block text-xs font-medium text-heading mb-1.5">
                BV Rounding Rule
              </label>
              <select
                value={bvRounding}
                onChange={(e) =>
                  setBvRounding(e.target.value as 'round' | 'floor' | 'ceil')
                }
                className={`${inputBaseClass} px-3.5 cursor-pointer`}
              >
                <option value="round">Nearest Whole Number</option>
                <option value="floor">Round Down (Floor)</option>
                <option value="ceil">Round Up (Ceil)</option>
              </select>
              {/* <p className="text-[11px] text-muted mt-1.5">
                How decimal BV points are rounded off.
              </p> */}
            </div>
          </div>
        </Card>

        {/* Wallet Withdrawal & Tax Rules */}
        <Card padding="lg">
          <div className="flex items-center gap-3 pb-4 border-b border-border-subtle">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 shrink-0">
              <Wallet size={17} strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-heading">
                Wallet Withdrawal &amp; Tax Rules
              </h3>
              {/* <p className="text-xs text-muted mt-0.5">
                Limits, tax deduction, and payout processing schedule for agents
              </p> */}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 pt-5">
            <div>
              <label className="block text-xs font-medium text-heading mb-1.5">
                Minimum Withdrawal Amount
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={minWithdrawal}
                  onChange={(e) => setMinWithdrawal(e.target.value)}
                  className={`${inputBaseClass} pl-8 pr-3.5`}
                />
              </div>
              {/* <p className="text-[11px] text-muted mt-1.5">
                Smallest amount an agent can withdraw at once.
              </p> */}
            </div>

            <div>
              <label className="block text-xs font-medium text-heading mb-1.5">
                TDS Tax Rate (With PAN)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={tdsRate}
                  onChange={(e) => setTdsRate(e.target.value)}
                  className={`${inputBaseClass} pl-3.5 pr-10`}
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
                  %
                </span>
              </div>
              {/* <p className="text-[11px] text-muted mt-1.5">
                Tax deducted automatically from each payout.
              </p> */}
            </div>

            <div>
              <label className="block text-xs font-medium text-heading mb-1.5">
                Payout Processing Schedule
              </label>
              <select
                value={cycleSchedule}
                onChange={(e) => setCycleSchedule(e.target.value)}
                className={`${inputBaseClass} px-3.5 cursor-pointer`}
              >
                <option>Weekly (Every Monday)</option>
                <option>Daily Auto-Settlement</option>
                <option>Twice a Month (1st &amp; 15th)</option>
              </select>
              {/* <p className="text-[11px] text-muted mt-1.5">
                When approved withdrawals are sent to bank/UPI.
              </p> */}
            </div>

            <div>
              <label className="block text-xs font-medium text-heading mb-1.5">
                Maximum Withdrawal Amount
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={maxWithdrawal}
                  onChange={(e) => setMaxWithdrawal(e.target.value)}
                  className={`${inputBaseClass} pl-8 pr-3.5`}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Live Order Earnings Preview */}
        <Card padding="lg" className="lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 border border-sky-100 text-sky-600 shrink-0">
                <Calculator size={17} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-heading">
                  Order Earnings Preview
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  Test how much BV and commission an agent earns for any order amount
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAutoCalculateBv((prev) => !prev)}
              className={`inline-flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto ${autoCalculateBv
                ? 'border-primary-200 bg-primary-50 text-primary-700'
                : 'border-border bg-surface-soft text-muted'
                }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${autoCalculateBv ? 'bg-primary-600' : 'bg-slate-400'
                  }`}
              />
              <span>
                Auto-Calculate on Orders: {autoCalculateBv ? 'On' : 'Off'}
              </span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 items-center rounded-xl border border-border-subtle bg-surface-soft/60 p-4">
            <div>
              <label className="block text-xs font-medium text-heading mb-1.5">
                Sample Order Amount
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  value={sampleAmount}
                  onChange={(e) => setSampleAmount(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface py-2 pl-7 pr-3 text-sm font-semibold text-heading tabular-nums focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-lg border border-border-subtle bg-surface px-4 py-3">
              <div className="text-[11px] font-medium text-muted">
                BV Points Earned
              </div>
              {parsedSampleAmount < parsedMinOrder ? (
                <div className="text-sm font-semibold text-amber-700 mt-0.5">
                  0 BV{' '}
                  <span className="text-[11px] font-normal text-muted">
                    (below ₹{parsedMinOrder.toLocaleString('en-IN')} min)
                  </span>
                </div>
              ) : (
                <div className="text-lg font-bold text-primary-700 tabular-nums mt-0.5">
                  +{calculatedSampleBv.toLocaleString('en-IN')} BV
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
