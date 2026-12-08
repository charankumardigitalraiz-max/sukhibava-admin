import React, { useState } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { GenealogyPage } from './pages/tree/GenealogyPage'
import { UsersPage } from './pages/users/UsersPage'
import { AgentsPage } from './pages/agents/AgentsPage'
import { AgentDetailsPage } from './pages/agents/AgentDetailsPage'
import { AddAgentPage } from './pages/agents/AddAgentPage'
import { DesignationsPage } from './pages/agents/DesignationsPage'
import { AgentLevelHistoryPage } from './pages/agents/AgentLevelHistoryPage'
import { CommissionsPage } from './pages/commissions/CommissionsPage'
import { PayoutsPage } from './pages/payouts/PayoutsPage'
import { WalletPage } from './pages/payouts/WalletPage'
import { EpinsPage } from './pages/epins/EpinsPage'
import { RanksPage } from './pages/ranks/RanksPage'
import { ProductsPage } from './pages/product/ProductsPage'
import { ProductDetailsPage } from './pages/product/ProductDetailsPage'
import { ProductCategoriesPage } from './pages/product/ProductCategoriesPage'
import { OrdersPage } from './pages/order/OrdersPage'
import { OrderDetailsPage } from './pages/order/OrderDetailsPage'
import { TransactionsPage } from './pages/payouts/TransactionsPage'
import { TicketsPage } from './pages/tickets/TicketsPage'
import { SettingsPage } from './pages/settings/SettingsPage'
import { HelpDocsPage } from './pages/help/HelpDocsPage'
import { ProfilePage } from './pages/profile/ProfilePage'
import { AgentApplyPage } from './pages/agents/AgentApplyPage'
import { LoginPage } from './pages/auth/LoginPage'
import { Button } from './components/common/Button'
import { useToast } from './components/common/useToast'
import { UserPlus, X } from 'lucide-react'

import useAuthStore from './store/authStore'
import { useLogout, useProfile } from './hooks/useAuth'
import type { NetworkMember } from './types/dashboard'

const TAB_TO_PATH: Record<string, string> = {
  dashboard: '/dashboard',
  members: '/users',
  'members-users': '/users',
  'members-agents': '/agents',
  'members-add-agent': '/agents/add',
  'members-designations': '/agents/designations',
  'members-level-history': '/agents/level-history',
  orders: '/orders',
  transactions: '/transactions',
  products: '/products',
  'product-categories': '/product-categories',
  genealogy: '/tree',
  commissions: '/commissions',
  payouts: '/payouts',
  wallet: '/wallet',
  epins: '/epins',
  ranks: '/ranks',
  tickets: '/tickets',
  settings: '/settings',
  profile: '/profile',
  help: '/help',
}

const PATH_TO_TAB: Record<string, string> = {
  '/dashboard': 'dashboard',
  '/users': 'members-users',
  '/agents': 'members-agents',
  '/agents/add': 'members-add-agent',
  '/agents/designations': 'members-designations',
  '/agents/level-history': 'members-level-history',
  '/orders': 'orders',
  '/transactions': 'transactions',
  '/products': 'products',
  '/product-categories': 'product-categories',
  '/tree': 'genealogy',
  '/commissions': 'commissions',
  '/payouts': 'payouts',
  '/wallet': 'wallet',
  '/epins': 'epins',
  '/ranks': 'ranks',
  '/tickets': 'tickets',
  '/settings': 'settings',
  '/profile': 'profile',
  '/help': 'help',
}

const AgentApplyRouteWrapper: React.FC<{ onBackToAdmin: () => void }> = ({
  onBackToAdmin,
}) => {
  const { token } = useParams<{ token: string }>()
  return <AgentApplyPage token={token || 'INVITE'} onBackToAdmin={onBackToAdmin} />
}

export const App: React.FC = () => {
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [selectedDashboardUser, setSelectedDashboardUser] = useState<NetworkMember | null>(null)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  const queryApplyToken = new URLSearchParams(location.search).get('agent-apply')
  if (queryApplyToken) {
    return (
      <AgentApplyPage
        token={queryApplyToken}
        onBackToAdmin={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
      />
    )
  }

  /**Login */
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  )

  const logout = useLogout()

  // Verify and fetch the authenticated user's profile
  // const profileQuery = useProfile()

  const handleLogin = () => {
    navigate('/dashboard', { replace: true })
  }

  const handleLogout = () => {
    logout()

    toast.info('You have been signed out.', 'Signed Out')

    navigate('/login', { replace: true })
  }
  // Automatically fetch profile when JWT exists
  useProfile()


  const handleTabNavigate = (tab: string) => {
    setSelectedAgentId(null)
    setSelectedOrderId(null)
    if (tab !== 'members-users') setSelectedDashboardUser(null)
    if (tab.startsWith('/')) {
      if (tab === '/') {
        navigate('/dashboard')
      } else if (tab.startsWith('/orders/') && !tab.startsWith('/orders/details')) {
        const orderId = tab.split('/')[2]
        navigate(orderId ? `/orders/details?id=${orderId}` : '/orders')
      } else {
        navigate(tab)
      }
      return
    }
    navigate(TAB_TO_PATH[tab] || '/dashboard')
  }

  const handleOpenAgent = (agentId: string) => {
    setSelectedAgentId(agentId)
    navigate(`/agents/details?id=${agentId}`)
  }

  const handleOpenOrder = (orderId: string) => {
    setSelectedOrderId(orderId)
    navigate(`/orders/details?id=${orderId}`)
  }

  const activeTab =
    PATH_TO_TAB[location.pathname] ||
    (location.pathname.startsWith('/agents/')
      ? 'members-agents'
      : location.pathname.startsWith('/products/')
        ? 'products'
        : location.pathname.startsWith('/orders/')
          ? 'orders'
          : 'dashboard')

  return (
    <Routes>
      <Route
        path="/agent-apply/:token"
        element={
          <AgentApplyRouteWrapper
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
                <Route
                  path="/dashboard"
                  element={<DashboardPage onSelectOrder={handleOpenOrder} onSelectUser={(user) => {
                    setSelectedDashboardUser(user)
                    navigate('/users')
                  }} />}
                />
                <Route path="/tree" element={<GenealogyPage />} />
                <Route
                  path="/users"
                  element={
                    <UsersPage
                      onSelectAgent={handleOpenAgent}
                      onSelectOrder={handleOpenOrder}
                      initialUser={selectedDashboardUser}
                      onClearInitialUser={() => setSelectedDashboardUser(null)}
                    />
                  }
                />
                <Route
                  path="/agents"
                  element={
                    <AgentsPage
                      key={selectedAgentId || 'agents-list'}
                      initialAgentId={selectedAgentId}
                      onClearInitialAgent={() => setSelectedAgentId(null)}
                    />
                  }
                />
                <Route
                  path="/agents/add"
                  element={<AddAgentPage onBackToAgents={() => navigate('/agents')} />}
                />
                <Route
                  path="/agents/designations"
                  element={<DesignationsPage />}
                />
                <Route
                  path="/agents/level-history"
                  element={<AgentLevelHistoryPage />}
                />
                <Route
                  path="/agents/details"
                  element={<AgentDetailsPage />}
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
                <Route
                  path="/orders/details"
                  element={<OrderDetailsPage />}
                />
                <Route
                  path="/transactions"
                  element={
                    <TransactionsPage
                      onSelectOrder={handleOpenOrder}
                      onSelectAgent={handleOpenAgent}
                    />
                  }
                />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/details" element={<ProductDetailsPage />} />
                <Route path="/product-categories" element={<ProductCategoriesPage />} />
                <Route path="/commissions" element={<CommissionsPage />} />
                <Route path="/payouts" element={<PayoutsPage />} />
                <Route path="/wallet" element={<WalletPage />} />
                <Route path="/epins" element={<EpinsPage />} />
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

              {/* New Agent Registration Modal */}
              {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-xs p-4">
                  <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-slate-100">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary-50 text-primary-600">
                          <UserPlus size={14} />
                        </div>
                        <h3 className="text-base font-medium text-slate-900">
                          Register Direct Agent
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
