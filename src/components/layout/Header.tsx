import React, { useState, useEffect, useRef } from 'react'
import {
  Menu,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from 'lucide-react'
import { Avatar } from '../common/Avatar'

interface HeaderProps {
  onToggleSidebar: () => void
  onNewAppointment?: () => void
  onNavigate?: (tab: string) => void
  isProfileView?: boolean
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onNavigate,
  isProfileView,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date())
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false)
  const menuRef = useRef<HTMLDivElement>(null)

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
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false)
    }

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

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
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted hover:bg-surface-soft hover:text-heading transition-colors cursor-pointer"
          aria-label="Notifications"
          onClick={() => alert('All recent notifications are up to date.')}
        >
          <Bell size={16} strokeWidth={1.75} />
          <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-surface" />
        </button>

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
                  alert('Signed out successfully.')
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
