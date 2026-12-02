import React, { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

interface AppLayoutProps {
  children: React.ReactNode
  activeTab: string
  setActiveTab: (tab: string) => void
  onNewAppointment?: () => void
  onLogout?: () => void
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  activeTab,
  setActiveTab,
  onNewAppointment,
  onLogout,
}) => {
  // const isProfile = activeTab === 'profile'
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024
    }
    return true
  })

  return (
    <div className="h-screen w-full flex overflow-hidden bg-page text-text antialiased">
      {/* Sidebar (Not rendered when viewing Profile) */}
      {/* {!isProfile && ( */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
      />
      {/* )} */}

      {/* Main Container (Independent Scroll) */}
      <div className="flex flex-1 flex-col min-w-0 h-full overflow-y-auto custom-scrollbar">
        <Header
          isSidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onNewAppointment={onNewAppointment}
          onNavigate={setActiveTab}
          onLogout={onLogout}
        // isProfileView={isProfile}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
