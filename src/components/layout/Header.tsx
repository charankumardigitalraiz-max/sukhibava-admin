import React, { useState, useEffect, useRef } from 'react'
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
} from 'lucide-react'
import { Avatar } from '../common/Avatar'

interface NotificationItem {
  id: string
  title: string
  message: string
  time: string
  type: 'partner' | 'order' | 'ticket'
  tab: string
  unread: boolean
}

const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'New Partner Request',
    message: 'Vikram Seth submitted onboarding form via invite link.',
    time: '5 mins ago',
    type: 'partner',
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
  onToggleSidebar: () => void
  onNewAppointment?: () => void
  onNavigate?: (tab: string) => void
  onLogout?: () => void
  isProfileView?: boolean
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onNavigate,
  onLogout,
  isProfileView,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date())
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)
  const menuRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const unreadCount = notifications.filter((n) => n.unread).length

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
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false)
        setIsNotificationsOpen(false)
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
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const handleNotificationClick = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    )
    setIsNotificationsOpen(false)
    if (onNavigate) onNavigate(item.tab)
  }

  return (
    <header className="sticky top-0 z-30 flex h-[68px] w-full shrink-0 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Sidebar Toggle & Live Clock */}
      <div className="flex items-center gap-3">
        {!isProfileView && (
          <button
            onClick={onToggleSidebar}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-soft hover:text-heading transition-colors cursor-pointer"
            aria-label="Toggle Sidebar"
            title="Toggle Sidebar"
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

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setIsNotificationsOpen((prev) => !prev)
              setIsMenuOpen(false)
            }}
            className={`relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              isNotificationsOpen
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

              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted">
                  All caught up! No notifications.
                </div>
              ) : (
                <div className="divide-y divide-border-subtle max-h-80 overflow-y-auto">
                  {notifications.map((item) => {
                    const iconConfig =
                      item.type === 'partner'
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
                        className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-soft cursor-pointer ${
                          item.unread ? 'bg-primary-50/30' : ''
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
                Dr. Sanjay Rao
              </div>
              <div className="text-[11px] font-medium text-secondary-600 leading-snug">
                Crown Ambassador
              </div>
            </div>
            <ChevronDown
              size={14}
              strokeWidth={1.75}
              className={`text-subtle hidden sm:block transition-transform duration-200 ${
                isMenuOpen ? 'rotate-180 text-primary' : 'group-hover:text-heading'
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
                    Dr. Sanjay Rao
                  </div>
                  <div className="text-[11px] font-normal text-muted truncate">
                    sanjay.rao@sukhibhava.org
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
