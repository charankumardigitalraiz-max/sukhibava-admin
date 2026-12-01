import React, { useState, useEffect, useRef } from 'react'
import {
  LayoutDashboard,
  Users,
  Settings,
  GitFork,
  X,
  ChevronUp,
  ChevronDown,
  User,
  LogOut,
  LifeBuoy,
  Package,
  ShoppingBag,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Avatar } from '../common/Avatar'

interface SidebarProps {
  activeTab: string
  setActiveTab: (id: string) => void
  isOpen: boolean
  onClose: () => void
  onLogout?: () => void
}

interface SubNavItem {
  id: string
  label: string
}

interface NavItem {
  id: string
  label: string
  icon: LucideIcon
  badge?: string
  children?: SubNavItem[]
}

const MAIN_NAVIGATION: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },

  {
    id: 'members',
    label: 'Members',
    icon: Users,
    badge: '18k',
    children: [
      { id: 'members-users', label: 'Users' },
      { id: 'members-agents', label: 'Partners' },
    ],
  },

  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  {
    id: 'products',
    label: 'Products',
    icon: Package,
    children: [
      { id: 'product-categories', label: 'Categories' },
      { id: 'products', label: 'All Products' },

    ],
  },
  { id: 'genealogy', label: 'Team Tree', icon: GitFork },
  // { id: 'commissions', label: 'Commissions', icon: Coins },
  // { id: 'payouts', label: 'Payouts', icon: CreditCard },

  // { id: 'ranks', label: 'Ranks & Rewards', icon: Award },
  { id: 'tickets', label: 'Support Tickets', icon: LifeBuoy },
]

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  onClose,
  onLogout,
}) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ members: true })
  const profileMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsProfileMenuOpen(false)
    }

    if (isProfileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isProfileMenuOpen])

  const handleNavClick = (id: string) => {
    setActiveTab(id)
    setIsProfileMenuOpen(false)
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose()
    }
  }

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const renderNavItems = (items: NavItem[]) => (
    <nav className="space-y-0.5">
      {items.map((item) => {
        const Icon = item.icon
        const hasChildren = Boolean(item.children && item.children.length > 0)
        const childActive = Boolean(item.children?.some((c) => c.id === activeTab))
        const isOpenGroup = openGroups[item.id] ?? childActive
        const isActive = hasChildren ? childActive : activeTab === item.id

        if (hasChildren && item.children) {
          return (
            <div key={item.id}>
              <button
                onClick={() => toggleGroup(item.id)}
                aria-expanded={isOpenGroup}
                className={`group flex w-full items-center gap-3 px-3 py-[7px] text-left cursor-pointer ${isActive ? 'sidebar-nav-item text-white font-semibold' : 'sidebar-nav-item'
                  }`}
              >
                <Icon size={16} strokeWidth={1.75} className="nav-icon shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <span className="sidebar-nav-badge">{item.badge}</span>
                )}
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  className={`text-white/60 transition-transform duration-200 ${isOpenGroup ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {isOpenGroup && (
                <div className="ml-[22px] mt-0.5 space-y-0.5 border-l border-white/15 pl-3">
                  {item.children.map((child) => {
                    const isChildActive = activeTab === child.id
                    return (
                      <button
                        key={child.id}
                        onClick={() => handleNavClick(child.id)}
                        className={`block w-full text-left rounded-md px-3 py-[6px] text-xs font-medium transition-colors duration-150 cursor-pointer ${isChildActive
                          ? 'bg-sidebar-nav-active text-white font-semibold shadow-xs'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                          }`}
                      >
                        {child.label}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        }

        return (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.id)}
            className={`group flex w-full items-center gap-3 px-3 py-[7px] text-left cursor-pointer ${isActive ? 'sidebar-nav-item-active' : 'sidebar-nav-item'
              }`}
          >
            <Icon size={16} strokeWidth={1.75} className="nav-icon shrink-0" />
            <span className="flex-1 truncate">{item.label}</span>
            {item.badge && (
              <span
                className={
                  isActive ? 'sidebar-nav-badge-active' : 'sidebar-nav-badge'
                }
              >
                {item.badge}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 sidebar-backdrop backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col sidebar-shell transition-all duration-300 ease-in-out lg:static lg:h-screen lg:shrink-0 ${isOpen
          ? 'w-58 translate-x-0'
          : '-translate-x-full lg:w-0 lg:overflow-hidden lg:border-none'
          }`}
      >
        {/* Brand Header */}
        <div className="flex h-[68px] items-center justify-between px-4 border-b border-sidebar-border shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/sukhibhava-emblem-clean.png"
              alt="Sukhibhava Agro Projects"
              className="h-9 w-9 rounded-lg  object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight text-white truncate leading-snug">
                Sukhibhava Agro
              </div>
              <div className="text-2xs font-medium text-white/65 truncate leading-snug">
                Admin Portal
              </div>
            </div>
          </div>

          {/* Close Sidebar Button */}
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center sidebar-icon-btn cursor-pointer shrink-0"
            aria-label="Close Sidebar"
            title="Close Sidebar"
          >
            <X size={17} strokeWidth={1.75} />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
          <div className="sidebar-section-label">Menu</div>
          {renderNavItems(MAIN_NAVIGATION)}

          {/* <div className="mt-6 sidebar-section-label">System</div>
          {renderNavItems(SECONDARY_NAVIGATION)} */}
        </div>

        {/* Footer Profile Option */}
        <div className="relative shrink-0" ref={profileMenuRef}>
          {isProfileMenuOpen && (
            <div className="absolute bottom-full left-2.5 right-2.5 mb-2 rounded-xl border border-border bg-surface p-1.5 shadow-xl z-50 animate-fade-up">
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
                onClick={() => handleNavClick('profile')}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-text hover:bg-primary-50 hover:text-heading transition-colors cursor-pointer text-left"
              >
                <User size={15} className="text-muted" />
                <span>Profile</span>
              </button>

              <button
                onClick={() => handleNavClick('settings')}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-text hover:bg-primary-50 hover:text-heading transition-colors cursor-pointer text-left"
              >
                <Settings size={15} className="text-muted" />
                <span>Settings</span>
              </button>

              <div className="my-1 border-t border-border-subtle" />

              <button
                onClick={() => {
                  setIsProfileMenuOpen(false)
                  onLogout?.()
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          )}

          <div className="border-t border-white/10 p-3">
            <button
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2.5 rounded-xl sidebar-profile-card px-3 py-2.5 cursor-pointer group text-left"
              aria-label="User Profile Menu"
              aria-expanded={isProfileMenuOpen}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="rounded-full ring-2 ring-white/30 shrink-0">
                  <Avatar name="Sanjay Rao" size="md" status="online" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-white leading-snug truncate">
                    Dr. Sanjay Rao
                  </div>
                  {/* <span className="mt-0.5 inline-flex items-center rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-medium text-white/95 leading-none truncate">
                    Crown Ambassador
                  </span> */}
                </div>
              </div>
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/15 text-white/90 group-hover:bg-white/25 transition-colors">
                <ChevronUp
                  size={14}
                  strokeWidth={2}
                  className={`transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`}
                />
              </div>
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
