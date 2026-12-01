import React, { useState } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { DashboardPage } from './pages/DashboardPage'
import { GenealogyPage } from './pages/GenealogyPage'
import { UsersPage } from './pages/UsersPage'
import { AgentsPage } from './pages/AgentsPage'
import { CommissionsPage } from './pages/CommissionsPage'
import { PayoutsPage } from './pages/PayoutsPage'
import { RanksPage } from './pages/RanksPage'
import { ProductsPage } from './pages/ProductsPage'
import { ProductCategoriesPage } from './pages/ProductCategoriesPage'
import { OrdersPage } from './pages/OrdersPage'
import { TicketsPage } from './pages/TicketsPage'
import { SettingsPage } from './pages/SettingsPage'
import { HelpDocsPage } from './pages/HelpDocsPage'
import { ProfilePage } from './pages/ProfilePage'
import { PartnerApplyPage } from './pages/PartnerApplyPage'
import { LoginPage } from './pages/LoginPage'
import { Button } from './components/common/Button'
import { useToast } from './components/common/useToast'
import { UserPlus, X } from 'lucide-react'

const TAB_TO_PATH: Record<string, string> = {
  dashboard: '/dashboard',
  members: '/users',
  'members-users': '/users',
  'members-agents': '/partners',
  orders: '/orders',
  products: '/products',
  'product-categories': '/product-categories',
  genealogy: '/tree',
  commissions: '/commissions',
  payouts: '/payouts',
  ranks: '/ranks',
  tickets: '/tickets',
  settings: '/settings',
  profile: '/profile',
  help: '/help',
}

const PATH_TO_TAB: Record<string, string> = {
  '/dashboard': 'dashboard',
  '/users': 'members-users',
  '/partners': 'members-agents',
  '/orders': 'orders',
  '/products': 'products',
  '/product-categories': 'product-categories',
  '/tree': 'genealogy',
  '/commissions': 'commissions',
  '/payouts': 'payouts',
  '/ranks': 'ranks',
  '/tickets': 'tickets',
  '/settings': 'settings',
  '/profile': 'profile',
  '/help': 'help',
}

const PartnerApplyRouteWrapper: React.FC<{ onBackToAdmin: () => void }> = ({
  onBackToAdmin,
}) => {
  const { token } = useParams<{ token: string }>()
  return <PartnerApplyPage token={token || 'INVITE'} onBackToAdmin={onBackToAdmin} />
}

export const App: React.FC = () => {
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true
    return localStorage.getItem('sukhibava_admin_auth') !== 'false'
  })
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  const queryApplyToken = new URLSearchParams(location.search).get('partner-apply')
  if (queryApplyToken) {
    return (
      <PartnerApplyPage
        token={queryApplyToken}
        onBackToAdmin={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
      />
    )
  }

  const handleLogin = () => {
    localStorage.setItem('sukhibava_admin_auth', 'true')
    setIsAuthenticated(true)
    navigate('/dashboard', { replace: true })
  }

  const handleLogout = () => {
    localStorage.setItem('sukhibava_admin_auth', 'false')
    setIsAuthenticated(false)
    toast.info('You have been signed out.', 'Signed Out')
    navigate('/login', { replace: true })
  }

  const handleTabNavigate = (tab: string) => {
    setSelectedAgentId(null)
    setSelectedOrderId(null)
    navigate(TAB_TO_PATH[tab] || '/dashboard')
  }

  const handleOpenAgent = (agentId: string) => {
    setSelectedAgentId(agentId)
    navigate('/partners')
  }

  const handleOpenOrder = (orderId: string) => {
    setSelectedOrderId(orderId)
    navigate('/orders')
  }

  const activeTab = PATH_TO_TAB[location.pathname] || 'dashboard'

  return (
    <Routes>
      <Route
        path="/partner-apply/:token"
        element={
          <PartnerApplyRouteWrapper
            onBackToAdmin={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          />
        }
      />

      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="*"
        element={
          !isAuthenticated ? (
            <Navigate to="/login" replace />
          ) : (
            <AppLayout
              activeTab={activeTab}
              setActiveTab={handleTabNavigate}
              onNewAppointment={() => setIsModalOpen(true)}
              onLogout={handleLogout}
            >
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/tree" element={<GenealogyPage />} />
                <Route
                  path="/users"
                  element={
                    <UsersPage
                      onSelectAgent={handleOpenAgent}
                      onSelectOrder={handleOpenOrder}
                    />
                  }
                />
                <Route
                  path="/partners"
                  element={
                    <AgentsPage
                      key={selectedAgentId || 'agents-list'}
                      initialAgentId={selectedAgentId}
                      onClearInitialAgent={() => setSelectedAgentId(null)}
                    />
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <OrdersPage
                      key={selectedOrderId || 'orders-list'}
                      initialOrderId={selectedOrderId}
                      onClearInitialOrder={() => setSelectedOrderId(null)}
                    />
                  }
                />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/product-categories" element={<ProductCategoriesPage />} />
                <Route path="/commissions" element={<CommissionsPage />} />
                <Route path="/payouts" element={<PayoutsPage />} />
                <Route path="/ranks" element={<RanksPage />} />
                <Route path="/tickets" element={<TicketsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route
                  path="/profile"
                  element={<ProfilePage onBack={() => navigate('/dashboard')} />}
                />
                <Route path="/help" element={<HelpDocsPage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>

              {/* New Partner Registration Modal */}
              {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-xs p-4">
                  <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-slate-100">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary-50 text-primary-600">
                          <UserPlus size={14} />
                        </div>
                        <h3 className="text-base font-medium text-slate-900">
                          Register Direct Partner
                        </h3>
                      </div>
                      <button
                        onClick={() => setIsModalOpen(false)}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        setIsModalOpen(false)
                      }}
                      className="space-y-4 pt-4 text-xs"
                    >
                      <div>
                        <label className="block text-slate-500 mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Karthikeya Rao"
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800 focus:border-primary-500 focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-500 mb-1">Sponsor ID</label>
                          <input
                            type="text"
                            defaultValue="SB-90821"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800 focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 mb-1">Placement Leg</label>
                          <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800 focus:border-primary-500 focus:outline-none">
                            <option value="Left">Left Leg</option>
                            <option value="Right">Right Leg</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Starter Package</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800 focus:border-primary-500 focus:outline-none">
                          <option value="500">Agro Starter (500 PV - ₹7,500)</option>
                          <option value="1000">Business Builder (1,000 PV - ₹15,000)</option>
                          <option value="2500">Executive Estate (2,500 PV - ₹35,000)</option>
                        </select>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsModalOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" variant="primary" size="sm">
                          Complete Registration
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </AppLayout>
          )
        }
      />
    </Routes>
  )
}

export default App
