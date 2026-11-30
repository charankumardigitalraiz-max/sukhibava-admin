import React, { useState } from 'react'
import { CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'

interface PartnerApplyPageProps {
  token: string
  onBackToAdmin: () => void
}

export const PartnerApplyPage: React.FC<PartnerApplyPageProps> = ({
  token,
  onBackToAdmin,
}) => {
  const [applicantType, setApplicantType] = useState<'existing' | 'new'>('existing')
  const [userIdOrPhone, setUserIdOrPhone] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [sponsorId, setSponsorId] = useState('')
  const [address, setAddress] = useState('')
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [ifscCode, setIfscCode] = useState('')
  const [upiId, setUpiId] = useState('')
  const [panNumber, setPanNumber] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-bg py-10 px-4">
      <div className="mx-auto max-w-2xl space-y-6 animate-fade-up">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/sukhibhava-emblem-clean.png"
              alt="Sukhibava"
              className="h-9 w-9 rounded-lg object-contain bg-primary-800 p-1"
            />
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-heading">
                Sukhibava Partner Application
              </h1>
              <p className="text-xs font-mono text-muted">Invite Token: {token}</p>
            </div>
          </div>

          <Button
            size="sm"
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={onBackToAdmin}
          >
            Admin Panel
          </Button>
        </div>

        {submitted ? (
          <Card padding="lg">
            <div className="py-8 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary">
                <CheckCircle2 size={26} />
              </div>
              <h2 className="text-base font-semibold text-heading">
                Application Submitted Successfully
              </h2>
              <p className="mx-auto max-w-md text-xs text-muted leading-relaxed">
                Your partner onboarding request has been sent to Admin for verification.
                Once approved, your Partner ID and login credentials will be generated.
              </p>
              <div className="pt-2">
                <Button size="sm" variant="primary" onClick={onBackToAdmin}>
                  Return to Admin Panel
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Card padding="lg">
            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-heading">
                    Applicant &amp; Sponsor Details
                  </h2>
                  <p className="text-muted mt-0.5">
                    Single-use admin invite link. Fill your details below for approval.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-700">
                  <ShieldCheck size={12} />
                  Verified Link
                </span>
              </div>

              <div>
                <label className="block text-muted mb-1.5 font-medium">Account Type</label>
                <div className="inline-flex rounded-lg border border-border bg-surface-soft p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setApplicantType('existing')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      applicantType === 'existing'
                        ? 'bg-surface text-heading font-semibold shadow-xs'
                        : 'text-muted hover:text-heading'
                    }`}
                  >
                    Existing User
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplicantType('new')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      applicantType === 'new'
                        ? 'bg-surface text-heading font-semibold shadow-xs'
                        : 'text-muted hover:text-heading'
                    }`}
                  >
                    New User
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {applicantType === 'existing' ? (
                  <div className="sm:col-span-2">
                    <label className="block text-muted mb-1 font-medium">
                      Registered User ID or Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={userIdOrPhone}
                      onChange={(e) => setUserIdOrPhone(e.target.value)}
                      placeholder="e.g. SB260107 or +91 98486 77889"
                      className="input-field"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-muted mb-1 font-medium">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter full name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-muted mb-1 font-medium">Mobile Number *</label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98480 00000"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-muted mb-1 font-medium">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="input-field"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-muted mb-1 font-medium">
                    Sponsor ID (Who referred you) *
                  </label>
                  <input
                    type="text"
                    required
                    value={sponsorId}
                    onChange={(e) => setSponsorId(e.target.value)}
                    placeholder="e.g. SB260101"
                    className="input-field font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-muted mb-1 font-medium">Address *</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House no, Street, City, State, PIN"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="border-t border-border-subtle pt-4">
                <h3 className="text-sm font-semibold text-heading mb-3">
                  Bank &amp; KYC Details
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-muted mb-1 font-medium">Bank Name *</label>
                    <input
                      type="text"
                      required
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g. HDFC Bank"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-muted mb-1 font-medium">Account Number *</label>
                    <input
                      type="text"
                      required
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="Bank account number"
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-muted mb-1 font-medium">IFSC Code *</label>
                    <input
                      type="text"
                      required
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value)}
                      placeholder="e.g. HDFC0001245"
                      className="input-field font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-muted mb-1 font-medium">UPI ID</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@okbank"
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-muted mb-1 font-medium">PAN Number *</label>
                    <input
                      type="text"
                      required
                      value={panNumber}
                      onChange={(e) => setPanNumber(e.target.value)}
                      placeholder="ABCDE1234F"
                      className="input-field font-mono uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border-subtle pt-4">
                <Button type="button" size="sm" variant="ghost" onClick={onBackToAdmin}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" variant="primary">
                  Submit Partner Application
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </div>
  )
}
