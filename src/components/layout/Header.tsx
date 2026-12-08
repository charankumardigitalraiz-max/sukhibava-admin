import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  Menu,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  CheckCheck,
  UserPlus,
  ShoppingBag,
  LifeBuoy,
  Search,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Avatar } from '../common/Avatar'
import { agentsList, networkMembersList, productOrdersList } from '../../data/mockData'
import useAuthStore from '../../store/authStore'
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from '../../hooks/useNotifications'
import { usePushNotifications } from '../../hooks/usePushNotifications'
import { useAdminSocket } from '../../hooks/useAdminSocket'

interface NotificationItem {
  id: string
  title: string
  message: string
  time: string
  type: 'agent' | 'order' | 'ticket'
  tab: string
  unread: boolean
}

const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'New Agent Request',
    message: 'Vikram Seth submitted onboarding form via invite link.',
    time: '5 mins ago',
    type: 'agent',
    tab: 'members-agents',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Order ORD-5011 Placed',
    message: 'Aarav Sharma placed a ₹5,100 order for Rohan Gupta.',
    time: '28 mins ago',
    type: 'order',
    tab: 'orders',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'Support Ticket Opened',
    message: 'TKT-401: UPI payout pending verification.',
    time: '2 hours ago',
    type: 'ticket',
    tab: 'tickets',
    unread: false,
  },
]

interface HeaderProps {
  isSidebarOpen?: boolean
  onToggleSidebar: () => void
  onNewAppointment?: () => void
  onNavigate?: (tab: string) => void
  onLogout?: () => void
  isProfileView?: boolean
}

export const Header: React.FC<HeaderProps> = ({
  isSidebarOpen = false,
  onToggleSidebar,
  onNavigate,
  onLogout,
  isProfileView,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date())
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  const { data: notifData } = useNotifications({ limit: 15 })
  const markReadMutation = useMarkNotificationRead()
  const markAllReadMutation = useMarkAllNotificationsRead()

  const notifications: NotificationItem[] = useMemo(() => {
    const items = notifData?.items || []
    return items.map((n: any) => ({
      id: n._id || n.id,
      title: n.title || 'Notification',
      message: n.message || '',
      time: n.createdAt ? new Date(n.createdAt).toLocaleString('en-IN') : '',
      type: n.type === 'ORDER' ? 'order' : n.type === 'TICKET' ? 'ticket' : 'agent',
      tab: n.link || 'dashboard',
      unread: !n.isRead,
    }))
  }, [notifData])

  /**User Profile Calling */
  const user = useAuthStore((state) => state.user)
  const push = usePushNotifications(Boolean(user))
  const adminSocket = useAdminSocket(Boolean(user && user.role === 'admin'))

  const unreadCount = notifData?.unreadCount ?? notifications.filter((n) => n.unread).length

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []

    const pageItems = [
      { id: 'page-dashboard', label: 'Dashboard', sub: 'Overview & metrics', tab: 'dashboard', group: 'Page' },
      { id: 'page-users', label: 'Users', sub: 'Network members', tab: 'members-users', group: 'Page' },
      { id: 'page-agents', label: 'Agents', sub: 'Approved agents & requests', tab: 'members-agents', group: 'Page' },
      { id: 'page-add-agent', label: 'Add Agent', sub: 'Onboard new agent', tab: 'members-add-agent', group: 'Page' },
      { id: 'page-orders', label: 'Orders', sub: 'Product orders', tab: 'orders', group: 'Page' },
      { id: 'page-products', label: 'Products', sub: 'Catalog', tab: 'products', group: 'Page' },
      { id: 'page-categories', label: 'Categories', sub: 'Product categories', tab: 'product-categories', group: 'Page' },
      { id: 'page-tree', label: 'Team Tree', sub: 'Genealogy view', tab: 'genealogy', group: 'Page' },
      { id: 'page-tickets', label: 'Support Tickets', sub: 'Inquiries', tab: 'tickets', group: 'Page' },
    ].filter((p) => p.label.toLowerCase().includes(q) || p.sub.toLowerCase().includes(q))

    const agentItems = agentsList
      .filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.agentId.toLowerCase().includes(q) ||
          a.userId.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((a) => ({
        id: `agent-${a.id}`,
        label: a.name,
        sub: `${a.agentId} · ${a.designation}`,
        tab: 'members-agents',
        group: 'Agent',
      }))

    const userItems = networkMembersList
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q) ||
          (u.phone || '').toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((u) => ({
        id: `user-${u.id}`,
        label: u.name,
        sub: `${u.id} · ${u.rank}`,
        tab: 'members-users',
        group: 'User',
      }))

    const orderItems = productOrdersList
      .filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.productName.toLowerCase().includes(q) ||
          o.orderedForName.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((o) => ({
        id: `order-${o.id}`,
        label: `${o.id} — ${o.productName}`,
        sub: `${o.orderedForName} · ₹${o.amount.toLocaleString('en-IN')}`,
        tab: 'orders',
        group: 'Order',
      }))

    return [...pageItems, ...agentItems, ...userItems, ...orderItems].slice(0, 8)
  }, [searchQuery])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false)
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false)
        setIsNotificationsOpen(false)
        setIsSearchOpen(false)
      }
    }

    if (isMenuOpen || isNotificationsOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen, isNotificationsOpen])

  const formattedDate = currentDate.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const formattedTime = currentDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })

  const handleSelectOption = (tab: string) => {
    setIsMenuOpen(false)
    if (onNavigate) onNavigate(tab)
  }

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate()
  }

  const handleNotificationClick = (item: NotificationItem) => {
    if (item.unread) {
      markReadMutation.mutate(item.id)
    }
    setIsNotificationsOpen(false)
    if (onNavigate && item.tab) onNavigate(item.tab)
  }

  return (
    <header className="sticky top-0 z-30 flex h-[68px] w-full shrink-0 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Sidebar Toggle & Live Clock */}
      <div className="flex items-center gap-3">
        {!isProfileView && !isSidebarOpen && (
          <button
            onClick={onToggleSidebar}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-soft hover:text-heading transition-colors cursor-pointer"
            aria-label="Open Sidebar"
            title="Open Sidebar"
          >
            <Menu size={19} strokeWidth={1.75} />
          </button>
        )}

        {/* Live Clock */}
        <div className="hidden sm:flex flex-col text-left">
          <div className="text-[14px] font-semibold text-heading leading-snug">
            {formattedDate}
          </div>
          <div className="font-mono text-[12px] font-normal text-muted tracking-tight leading-snug tabular-nums">
            {formattedTime}
          </div>
        </div>
      </div>

      {/* Right: Search, Add Agent, Notifications & Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Quick Search */}
        <div className="relative hidden md:block w-60 lg:w-72" ref={searchRef}>
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setIsSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setIsSearchOpen(true)
            }}
            placeholder="Search users, agents, orders..."
            aria-label="Global search"
            className="input-field pl-9 pr-3"
          />

          {isSearchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 origin-top-right rounded-xl border border-border bg-surface shadow-modal z-50 animate-fade-up overflow-hidden">
              {searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-muted">
                  No results for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="divide-y divide-border-subtle max-h-80 overflow-y-auto">
                  {searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        setSearchQuery('')
                        setIsSearchOpen(false)
                        if (onNavigate) onNavigate(res.tab)
                      }}
                      className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-surface-soft transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary">
                          {res.group === 'Order' ? (
                            <ShoppingBag size={13} />
                          ) : res.group === 'Agent' ? (
                            <UserPlus size={13} />
                          ) : (
                            <Users size={13} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-heading truncate">{res.label}</div>
                          <div className="text-[11px] text-muted truncate">{res.sub}</div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-border bg-surface-soft px-1.5 py-0.5 text-[10px] font-medium text-muted">
                        {res.group}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Add Agent Button */}
        <button
          type="button"
          onClick={() => onNavigate?.('members-add-agent')}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-white shadow-xs hover:bg-primary-700 transition-colors cursor-pointer shrink-0"
          title="Add Agent"
        >
          <UserPlus size={14} strokeWidth={2} />
          <span className="hidden sm:inline">Add Agent</span>
        </button>

        {/* Voice Order Alerts Toggle */}
        <button
          type="button"
          onClick={adminSocket.toggleVoice}
          title={
            adminSocket.voiceEnabled
              ? `Voice alerts ON (${adminSocket.isConnected ? 'Live' : 'Connecting'})`
              : 'Voice alerts muted'
          }
          aria-label={adminSocket.voiceEnabled ? 'Mute voice alerts' : 'Enable voice alerts'}
          className={`relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
            adminSocket.voiceEnabled
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'border-border bg-surface text-muted hover:bg-surface-soft hover:text-heading'
          }`}
        >
          {adminSocket.voiceEnabled ? (
            <Volume2 size={16} strokeWidth={1.75} />
          ) : (
            <VolumeX size={16} strokeWidth={1.75} />
          )}
          {adminSocket.isConnected && (
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-surface" />
          )}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setIsNotificationsOpen((prev) => !prev)
              setIsMenuOpen(false)
            }}
            className={`relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${isNotificationsOpen
              ? 'border-primary/40 bg-primary-50 text-primary'
              : 'border-border bg-surface text-muted hover:bg-surface-soft hover:text-heading'
              }`}
            aria-label="Notifications"
            aria-expanded={isNotificationsOpen}
          >
            <Bell size={16} strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary px-1 text-[10px] font-semibold text-white ring-2 ring-surface tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 origin-top-right rounded-xl border border-border bg-surface shadow-modal z-50 animate-fade-up overflow-hidden">
              <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-heading">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-secondary-50 border border-secondary-200 px-2 py-0.5 text-[10px] font-semibold text-secondary-700">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:text-primary-800 cursor-pointer"
                  >
                    <CheckCheck size={13} />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              {push.configured ? (
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-surface-soft/60 px-4 py-2 text-[11px]">
                  <span className="text-muted">
                    {push.permission === 'granted'
                      ? 'Push alerts active'
                      : push.permission === 'denied'
                        ? 'Push blocked in browser'
                        : 'Enable browser push alerts'}
                  </span>
                  {push.permission === 'granted' ? (
                    <button
                      type="button"
                      onClick={push.sendTest}
                      className="font-semibold text-primary-700 hover:text-primary-800 cursor-pointer"
                    >
                      Send Test
                    </button>
                  ) : push.permission !== 'denied' ? (
                    <button
                      type="button"
                      disabled={push.isRegistering}
                      onClick={push.enablePush}
                      className="rounded-md bg-primary-700 px-2.5 py-1 font-medium text-white hover:bg-primary-800 disabled:opacity-60 cursor-pointer"
                    >
                      {push.isRegistering ? 'Enabling…' : 'Enable Push'}
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="border-b border-border-subtle bg-amber-50/70 px-4 py-2 text-[11px] text-amber-800">
                  Firebase Web config missing in <code className="font-semibold">.env</code> (API key, Sender ID, App ID).
                </div>
              )}

              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted">
                  All caught up! No notifications.
                </div>
              ) : (
                <div className="divide-y divide-border-subtle max-h-80 overflow-y-auto">
                  {notifications.map((item) => {
                    const iconConfig =
                      item.type === 'agent'
                        ? { Icon: UserPlus, style: 'bg-primary-50 text-primary-700 border-primary-200' }
                        : item.type === 'order'
                          ? { Icon: ShoppingBag, style: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
                          : { Icon: LifeBuoy, style: 'bg-secondary-50 text-secondary-700 border-secondary-200' }
                    const NotifIcon = iconConfig.Icon

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNotificationClick(item)}
                        className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-soft cursor-pointer ${item.unread ? 'bg-primary-50/30' : ''
                          }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconConfig.style}`}
                        >
                          <NotifIcon size={14} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-heading truncate">
                              {item.title}
                            </span>
                            {item.unread && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-secondary" />
                            )}
                          </div>
                          <p className="text-[11px] text-text/80 mt-0.5 line-clamp-2">
                            {item.message}
                          </p>
                          <span className="text-[10px] text-muted mt-1 block">{item.time}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="h-5 w-px bg-border mx-0.5" />

        {/* Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-lg bg-surface py-1 pr-2.5 pl-1.5 hover:bg-surface-soft transition-colors cursor-pointer border border-transparent hover:border-border group text-left"
            aria-label="User Profile Menu"
            aria-expanded={isMenuOpen}
          >
            <Avatar name="Sanjay Rao" size="md" status="online" />
            <div className="hidden text-left sm:block">
              <div className="text-[13px] font-semibold text-heading leading-snug group-hover:text-primary transition-colors">
                {user.name}
              </div>
              <div className="text-[11px] font-medium text-secondary-600 leading-snug">
                {user.role}
              </div>
            </div>
            <ChevronDown
              size={14}
              strokeWidth={1.75}
              className={`text-subtle hidden sm:block transition-transform duration-200 ${isMenuOpen ? 'rotate-180 text-primary' : 'group-hover:text-heading'
                }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-xl z-50 animate-fade-up">
              {/* User Summary */}
              <div className="flex items-center gap-2.5 px-3 py-2.5 border-b border-border-subtle mb-1">
                <Avatar name="Sanjay Rao" size="sm" status="online" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-heading leading-snug truncate">
                    {user.name}
                  </div>
                  <div className="text-[11px] font-normal text-muted truncate">
                    {user.email}
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleSelectOption('profile')}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-normal text-text hover:bg-surface-soft hover:text-heading transition-colors cursor-pointer text-left"
              >
                <User size={15} className="text-muted" />
                <span>Profile</span>
              </button>

              <button
                onClick={() => handleSelectOption('settings')}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-normal text-text hover:bg-surface-soft hover:text-heading transition-colors cursor-pointer text-left"
              >
                <Settings size={15} className="text-muted" />
                <span>Settings</span>
              </button>

              <div className="my-1 border-t border-[#edf5f0]" />

              <button
                onClick={() => {
                  setIsMenuOpen(false)
                  onLogout?.()
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-normal text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
