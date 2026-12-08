import React, { useState, useEffect } from 'react'
import { Card } from '../../components/common/Card'
import { Avatar } from '../../components/common/Avatar'
import { Button } from '../../components/common/Button'
import { useToast } from '../../components/common/useToast'
import { useProfile, useUpdateProfile, useChangePassword } from '../../hooks/useAuth'
import useAuthStore from '../../store/authStore'
import {
  User,
  ShieldCheck,
  Mail,
  Phone,
  Calendar,
  MapPin,
  GitFork,
  CreditCard,
  Copy,
  Check,
  ArrowLeft,
  // Lock,
  KeyRound,
  Shield,
  // Smartphone,
  Bell,
  Eye,
  EyeOff,
  Save,
  Globe,
} from 'lucide-react'

interface ProfilePageProps {
  onBack?: () => void
}

type ProfileSectionTab = 'personal' | 'security' | 'network' | 'banking' | 'notifications'

export const ProfilePage: React.FC<ProfilePageProps> = ({ onBack }) => {
  const toast = useToast()
  const { data: profileUser } = useProfile()
  const storeUser = useAuthStore((state) => state.user)
  const user = profileUser || storeUser
  const updateProfileMutation = useUpdateProfile()
  const changePasswordMutation = useChangePassword()

  const [activeSection, setActiveSection] = useState<ProfileSectionTab>('personal')
  const [copiedId, setCopiedId] = useState(false)

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null)

  // Personal Info state
  const [fullName, setFullName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [city, setCity] = useState(user?.address?.city || '')
  const [profileSaved, setProfileSaved] = useState(false)
  const [referralCode, setReferralCode] = useState(user?.referralCode || '')

  useEffect(() => {
    if (user) {
      setFullName(user.name || '')
      setReferralCode(user.referralCode || '')
      setEmail(user.email || '')
      setPhone(user.phone || '')
      setCity(user.address?.city || '')
    }
  }, [user])

  // Notifications state
  const [smsAlerts, setSmsAlerts] = useState(true)
  const [emailAlerts, setEmailAlerts] = useState(true)
  // const [twoFactorEnabled, setTwoFactorEnabled] = useState(true)

  const handleCopyId = () => {
    navigator.clipboard.writeText(user?.referralCode || user?._id || 'ADMIN-001')
    setCopiedId(true)
    toast.info('Admin ID copied to clipboard.')
    setTimeout(() => setCopiedId(false), 2000)
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword) {
      setPasswordFeedback('Please enter your current password.')
      return
    }
    if (newPassword.length < 6) {
      setPasswordFeedback('New password must be at least 6 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback('New password and confirmation do not match.')
      return
    }

    try {
      await changePasswordMutation.mutateAsync({ currentPassword, newPassword })
      setPasswordFeedback('Password updated successfully!')
      toast.success('Account password updated successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => setPasswordFeedback(null), 3000)
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to update password.'
      setPasswordFeedback(msg)
      toast.error(msg)
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateProfileMutation.mutateAsync({
        name: fullName,
        phone,
        city,
      })
      setProfileSaved(true)
      toast.success('Profile details saved.')
      setTimeout(() => setProfileSaved(false), 3000)
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to save profile.'
      toast.error(msg)
    }
  }

  const sectionTabs = [
    {
      id: 'personal' as ProfileSectionTab,
      label: 'Personal Information',
      icon: User,
    },
    {
      id: 'security' as ProfileSectionTab,
      label: 'Security & Password',
      icon: Shield,
    },
    {
      id: 'network' as ProfileSectionTab,
      label: 'Network Overview',
      icon: GitFork,
    },
    {
      id: 'banking' as ProfileSectionTab,
      label: 'Banking & KYC',
      icon: CreditCard,
    },
    {
      id: 'notifications' as ProfileSectionTab,
      label: 'Notifications',
      icon: Bell,
    },
  ]

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Header & Back Navigation */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button
              size="sm"
              variant="secondary"
              icon={<ArrowLeft size={14} />}
              onClick={onBack}
            >
              Back
            </Button>
          )}
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              My Profile
            </h1>
            <p className="text-xs text-muted mt-0.5">
              Manage your admin credentials, security, banking, and preferences
            </p>
          </div>
        </div>
      </div>

      {/* Main Tabs Layout: Left Vertical Tabs (Sticky) + Right Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-6 space-y-4">
            {/* Compact Admin Identity Card */}
            <Card padding="md">
              <div className="flex items-center gap-3">
                <Avatar name={fullName} size="md" status="online" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-heading truncate">
                    {fullName}
                  </div>
                  <div className="text-xs font-mono font-semibold text-primary mt-0.5">
                    {referralCode}
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between text-xs">
                <span className="text-muted font-medium">Role</span>
                <span className="inline-flex items-center rounded-md border border-secondary-200 bg-secondary-50 px-2 py-0.5 text-[11px] font-semibold text-secondary-700 capitalize">
                  {user?.role}
                </span>
              </div>
            </Card>

            <Card padding="sm" className="p-1.5 space-y-1">
              <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
                Profile Sections
              </div>
              {sectionTabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeSection === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSection(tab.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${isActive
                      ? 'bg-primary text-white font-semibold shadow-xs'
                      : 'text-text font-medium hover:bg-surface-soft hover:text-heading'
                      }`}
                  >
                    <Icon
                      size={15}
                      className={isActive ? 'text-white' : 'text-muted'}
                    />
                    <span className="truncate">{tab.label}</span>
                  </button>
                )
              })}
            </Card>
          </div>
        </div>

        {/* Right Side: Tab Content Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* TAB 1: PERSONAL INFORMATION */}
          {activeSection === 'personal' && (
            <Card padding="lg">
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                <div className="flex items-center gap-2">
                  <User size={16} className="text-primary" />
                  <h2 className="text-sm font-semibold text-heading">
                    Personal Details
                  </h2>
                </div>
                {profileSaved && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700">
                    <Check size={12} /> Saved
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-5 pt-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-muted font-medium mb-1">
                      Full Legal Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-muted font-medium mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input-field pr-9"
                      />
                      <Mail size={14} className="pointer-events-none absolute right-3 top-2.5 text-muted" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-muted font-medium mb-1">
                      Mobile Contact
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="input-field pr-9"
                      />
                      <Phone size={14} className="pointer-events-none absolute right-3 top-2.5 text-muted" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-muted font-medium mb-1">
                      Residential City &amp; State
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="input-field pr-9"
                      />
                      <MapPin size={14} className="pointer-events-none absolute right-3 top-2.5 text-muted" />
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-border-subtle rounded-xl border border-border bg-surface-soft/50 px-4 py-1 text-xs">
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-muted font-medium">Admin ID</span>
                    <div className="flex items-center gap-1.5 font-mono font-semibold text-primary">
                      <span>{user?.referralCode}</span>
                      <button
                        type="button"
                        onClick={handleCopyId}
                        className="text-muted hover:text-primary transition-colors cursor-pointer"
                        title="Copy ID"
                      >
                        {copiedId ? <Check size={13} className="text-primary" /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-muted font-medium">Date of Joining</span>
                    <span className="font-semibold text-heading tabular-nums">
                      {user?.createdAt
                        ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                        : '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-muted font-medium">Executive Rank</span>
                    <span className="font-semibold text-secondary-700 capitalize">
                      {user?.role}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end border-t border-border-subtle">
                  <Button type="submit" variant="primary" size="sm" icon={<Save size={13} />}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* TAB 2: SECURITY & PASSWORD */}
          {activeSection === 'security' && (
            <div className="space-y-6">
              <Card padding="lg">
                <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
                  <KeyRound size={16} className="text-primary" />
                  <h2 className="text-sm font-semibold text-heading">
                    Change Account Password
                  </h2>
                </div>

                <form onSubmit={handleUpdatePassword} className="space-y-4 pt-4 text-xs">
                  {passwordFeedback && (
                    <div
                      className={`p-3 rounded-lg border text-xs font-medium flex items-center gap-2 ${passwordFeedback.includes('successfully')
                        ? 'bg-primary-50 text-primary-700 border-primary-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                    >
                      <ShieldCheck size={14} />
                      <span>{passwordFeedback}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-muted font-medium mb-1">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="input-field pr-9"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-2.5 text-muted hover:text-heading cursor-pointer"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-muted font-medium mb-1">
                        New Password
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min. 8 characters"
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="block text-muted font-medium mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat new password"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="rounded-lg bg-surface-soft/70 p-3 border border-border-subtle text-xs text-muted space-y-1">
                    <div className="font-semibold text-heading">Password Requirements:</div>
                    <ul className="list-disc list-inside space-y-0.5">
                      <li>Minimum 8 characters in length</li>
                      <li>Includes at least one uppercase letter and one number</li>
                      <li>Includes at least one special character (!@#$%^&amp;*)</li>
                    </ul>
                  </div>

                  <div className="pt-2 flex justify-end border-t border-border-subtle">
                    <Button type="submit" variant="primary" size="sm">
                      Update Password
                    </Button>
                  </div>
                </form>
              </Card>

              {/* <Card padding="lg">
                <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                  <div className="flex items-center gap-2">
                    <Smartphone size={16} className="text-primary" />
                    <div>
                      <h2 className="text-sm font-semibold text-heading">
                        Two-Factor Authentication (2FA)
                      </h2>
                      <p className="text-xs text-muted mt-0.5">
                        Extra security layer when approving agents or payouts
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${twoFactorEnabled
                      ? 'bg-primary-50 text-primary-700 border-primary-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                  >
                    {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="text-heading font-semibold">
                      Google Authenticator / TOTP
                    </div>
                    <div className="text-muted">
                      A 6-digit verification code is requested on sensitive admin actions.
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setTwoFactorEnabled((prev) => !prev)}
                  >
                    {twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                  </Button>
                </div>
              </Card>

              <Card padding="lg">
                <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
                  <Lock size={16} className="text-primary" />
                  <div>
                    <h2 className="text-sm font-semibold text-heading">
                      Active Login Sessions
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      Devices currently authorized for this admin account
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-border-subtle pt-1 text-xs">
                  <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-heading flex items-center gap-2">
                        <span>Windows PC • Chrome Browser</span>
                        <span className="rounded-full border border-primary-200 bg-primary-50 px-2 py-0.5 text-[10px] font-semibold text-primary-700">
                          Current Session
                        </span>
                      </div>
                      <div className="text-muted">
                        IP: 103.82.14.92 • Hyderabad, India
                      </div>
                    </div>
                    <span className="font-semibold text-primary-700">Active Now</span>
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-heading">
                        iPhone 15 Pro • Safari Mobile
                      </div>
                      <div className="text-muted">
                        IP: 49.37.112.4 • Hyderabad, India
                      </div>
                    </div>
                    <span className="text-muted">2 hours ago</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border-subtle flex justify-end">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => toast.success('All other active sessions signed out.')}
                  >
                    Sign Out All Other Sessions
                  </Button>
                </div>
              </Card> */}
            </div>
          )}

          {/* TAB 3: NETWORK OVERVIEW */}
          {activeSection === 'network' && (
            <Card padding="lg">
              <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
                <GitFork size={16} className="text-primary" />
                <h2 className="text-sm font-semibold text-heading">
                  Admin Referral Hierarchy
                </h2>
              </div>

              <div className="divide-y divide-border-subtle pt-1 text-xs">
                <div className="flex items-center justify-between py-3">
                  <span className="text-muted font-medium">Root Sponsor</span>
                  <span className="font-semibold text-heading">Root Company (ADMIN-001)</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-muted font-medium">Hierarchy Role</span>
                  <span className="font-semibold text-heading">Apex Master Admin</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-muted font-medium">Direct Referred Agents</span>
                  <span className="font-semibold text-primary-700">3 Direct Agents</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-muted font-medium">Total Network Members</span>
                  <span className="font-semibold text-heading tabular-nums">18,492 Active Members</span>
                </div>
              </div>
            </Card>
          )}

          {/* TAB 4: BANKING & KYC */}
          {activeSection === 'banking' && (
            <div className="space-y-6">
              <Card padding="lg">
                <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                  <div className="flex items-center gap-2">
                    <CreditCard size={16} className="text-primary" />
                    <h2 className="text-sm font-semibold text-heading">
                      Settlement Bank Account
                    </h2>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-700">
                    Bank Verified
                  </span>
                </div>

                <div className="divide-y divide-border-subtle pt-1 text-xs">
                  <div className="flex items-center justify-between py-3">
                    <span className="text-muted font-medium">Bank Name</span>
                    <span className="font-semibold text-heading">State Bank of India</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-muted font-medium">Account Number</span>
                    <span className="font-mono font-semibold text-heading">•••• •••• 4892</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-muted font-medium">IFSC Code</span>
                    <span className="font-mono font-semibold text-heading">SBIN0001234</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-muted font-medium">Branch Name</span>
                    <span className="font-semibold text-heading">Banjara Hills, Hyderabad</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-muted font-medium">Payout Mode</span>
                    <span className="font-semibold text-primary-700">Direct Bank Transfer (NEFT/RTGS)</span>
                  </div>
                </div>
              </Card>

              <Card padding="lg">
                <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-primary" />
                    <div>
                      <h2 className="text-sm font-semibold text-heading">
                        Statutory Tax &amp; PAN Record
                      </h2>
                      <p className="text-xs text-muted mt-0.5">
                        Income tax compliance under Section 194H
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-700">
                    PAN Linked
                  </span>
                </div>

                <div className="divide-y divide-border-subtle pt-1 text-xs">
                  <div className="flex items-center justify-between py-3">
                    <span className="text-muted font-medium">Permanent Account Number (PAN)</span>
                    <span className="font-mono font-semibold text-heading">ABCDE1234F</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-muted font-medium">Mandatory TDS Rate</span>
                    <span className="font-semibold text-heading">5.00% (with verified PAN)</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-muted font-medium">NSDL Verification Status</span>
                    <span className="font-semibold text-primary-700">Verified &amp; Active</span>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 5: NOTIFICATIONS & PREFERENCES */}
          {activeSection === 'notifications' && (
            <Card padding="lg">
              <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
                <Bell size={16} className="text-primary" />
                <h2 className="text-sm font-semibold text-heading">
                  Communication &amp; Alert Preferences
                </h2>
              </div>

              <div className="space-y-4 pt-4 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-border bg-surface-soft/50 p-3.5">
                  <div className="pr-4">
                    <div className="text-xs font-semibold text-heading">
                      SMS &amp; WhatsApp Alerts
                    </div>
                    <div className="text-muted mt-0.5">
                      Instant text message whenever an agent request or order is updated.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={smsAlerts}
                    onChange={(e) => setSmsAlerts(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-border bg-surface-soft/50 p-3.5">
                  <div className="pr-4">
                    <div className="text-xs font-semibold text-heading">
                      Weekly Summary Reports
                    </div>
                    <div className="text-muted mt-0.5">
                      Receive weekly breakdown of orders, BV, and new agent requests via email.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                  />
                </div>

                <div className="divide-y divide-border-subtle rounded-xl border border-border bg-surface px-4 py-1">
                  <div className="flex items-center justify-between py-2.5 text-xs">
                    <span className="text-muted font-medium flex items-center gap-1.5">
                      <Globe size={13} /> Base Currency
                    </span>
                    <span className="font-semibold text-heading">Indian Rupee (INR - ₹)</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-xs">
                    <span className="text-muted font-medium flex items-center gap-1.5">
                      <Calendar size={13} /> Default Timezone
                    </span>
                    <span className="font-semibold text-heading">Asia/Kolkata (IST - UTC+05:30)</span>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
