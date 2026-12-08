import React, { useState, useMemo } from 'react'
import {
  X,
  Users,
  UserCheck,
  UserPlus,
  UserX,
  Ban,
  ShieldCheck,
} from 'lucide-react'
import { createPortal } from 'react-dom'
import { useToast } from '../../components/common/useToast'
import {
  useUsers,
  useCreateMember,
  useUpdateMember,
  useUpdateMemberStatus,
  useDeleteMember,
} from '../../hooks/useUsers'
import type { NetworkMember } from '../../types/dashboard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { Button } from '../../components/common/Button'
import { Avatar } from '../../components/common/Avatar'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal'
import { TableActions } from '../../components/common/TableActions'
import { UserDetailsPage } from './UserDetailsPage'

interface UsersPageProps {
  onSelectAgent?: (agentId: string) => void
  onSelectOrder?: (orderId: string) => void
  initialUser?: NetworkMember | null
  onClearInitialUser?: () => void
}

export const UsersPage: React.FC<UsersPageProps> = ({ onSelectAgent, onSelectOrder, initialUser, onClearInitialUser }) => {
  const toast = useToast()
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const { data: usersResponse, isFetching: isUsersFetching } = useUsers({
    role: 'user',
    page,
    limit: pageSize,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  })
  const createMember = useCreateMember()
  const updateMember = useUpdateMember()
  const updateMemberStatus = useUpdateMemberStatus()
  const deleteMember = useDeleteMember()

  const users: NetworkMember[] = useMemo(() => {
    const list = usersResponse?.data || []
    return list.map((u: any) => {
      const referredBy = u.referredDetails || (typeof u.referredBy === 'object' ? u.referredBy : null)
      const referredById = referredBy?._id || (typeof u.referredBy === 'string' ? u.referredBy : '')
      return {
        id: u._id || u.id,
        referralCode: u.referralCode || '',
        name: u.name || 'Unnamed',
        phone: u.phone || '',
        email: u.email || '',
        address: [u.address?.line1, u.address?.line2, u.address?.city, u.address?.state, u.address?.zip].filter(Boolean).join(', '),
        sponsorId: referredBy?.referralCode || referredById || '-',
        sponsorDbId: referredById,
        sponsorName: referredBy?.name || 'Direct',
        sponsorPhone: referredBy?.phone || '',
        sponsorJoinDate: referredBy?.createdAt ? new Date(referredBy.createdAt).toLocaleDateString('en-IN') : '',
        designation: 'User',
        joinDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '',
        placementLeg: u.position === 'RIGHT' ? 'Right' : 'Left',
        rank: u.package?.name || 'Member',
        personalBV: u.personalBV ?? 0,
        teamBV: u.personalBV ?? 0,
        downlineCount: (u.leftCount ?? 0) + (u.rightCount ?? 0),
        upiTxnId: u.bankDetails?.upiId || '-',
        status: u.status === 'active' ? 'Active' : 'Inactive',
      }
    })
  }, [usersResponse])

  const [selectedUser, setSelectedUser] = useState<NetworkMember | null>(initialUser || null)
  const [editingUser, setEditingUser] = useState<NetworkMember | null>(null)
  const [userToDelete, setUserToDelete] = useState<NetworkMember | null>(null)
  const [topupUser, setTopupUser] = useState<NetworkMember | null>(null)
  const [topupBvAmount, setTopupBvAmount] = useState('500')
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)

  const handleToggleBlockUser = async (user: NetworkMember) => {
    const nextStatus = user.status === 'Inactive' ? 'active' : 'blocked'
    try {
      await updateMemberStatus.mutateAsync({ id: user.id, status: nextStatus })
      toast.info(
        `${user.name} (${user.id}) marked as ${nextStatus === 'active' ? 'Active' : 'Blocked'}.`,
        nextStatus === 'blocked' ? 'Member Blocked' : 'Member Activated'
      )
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update status')
    }
  }

  const handleTopupMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!topupUser) return
    const bvToAdd = Math.max(1, Number(topupBvAmount) || 0)
    try {
      await updateMember.mutateAsync({
        id: topupUser.id,
        personalBV: topupUser.personalBV + bvToAdd,
        status: 'active',
      })
      toast.success(
        `Topped up +${bvToAdd.toLocaleString('en-IN')} BV for ${topupUser.name}.`,
        'Member Top-up Applied'
      )
      setTopupUser(null)
      setTopupBvAmount('500')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to apply top-up')
    }
  }

  const [newUserName, setNewUserName] = useState('')
  const [newUserPhone, setNewUserPhone] = useState('')
  const [newUserSponsor, setNewUserSponsor] = useState('SB260101')

  const stats = (usersResponse as any)?.stats as
    | {
        totalUsers?: number
        activeUsers?: number
        inactiveUsers?: number
        blockedUsers?: number
        newThisMonth?: number
      }
    | undefined

  const kpiStats: StatItem[] = [
    {
      id: 'total_users',
      title: 'Total Users',
      value: (stats?.totalUsers ?? users.length).toLocaleString(),
      icon: Users,
      color: 'primary',
    },
    {
      id: 'active_users',
      title: 'Active Users',
      value: (stats?.activeUsers ?? users.filter((u) => u.status === 'Active').length).toLocaleString(),
      icon: UserCheck,
      color: 'emerald',
    },
    {
      id: 'new_this_month',
      title: 'New This Month',
      value: (stats?.newThisMonth ?? 0).toLocaleString(),
      icon: UserPlus,
      color: 'sky',
    },
    {
      id: 'inactive_users',
      title: 'Inactive / Blocked',
      value: (
        stats
          ? (stats.inactiveUsers ?? 0) + (stats.blockedUsers ?? 0)
          : users.filter((u) => u.status === 'Inactive').length
      ).toLocaleString(),
      icon: UserX,
      color: 'rose',
    },
  ]

  const openEditUserModal = (user: NetworkMember) => {
    setEditingUser(user)
    setNewUserName(user.name)
    setNewUserPhone(user.phone || '')
    setNewUserSponsor(user.sponsorId)
    setIsAddUserOpen(true)
  }

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUserName.trim()) return
    try {
      if (editingUser) {
        await updateMember.mutateAsync({
          id: editingUser.id,
          name: newUserName.trim(),
          phone: newUserPhone.trim(),
          role: 'user',
        })
        toast.success('User updated successfully.')
      } else {
        await createMember.mutateAsync({
          name: newUserName.trim(),
          phone: newUserPhone.trim(),
          sponsorCode: newUserSponsor.trim(),
          role: 'user',
        })
        toast.success('User created successfully.')
      }
      setEditingUser(null)
      setNewUserName('')
      setNewUserPhone('')
      setIsAddUserOpen(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save user')
    }
  }

  const confirmDeleteUser = async () => {
    if (!userToDelete) return
    try {
      await deleteMember.mutateAsync(userToDelete.id)
      toast.success('User deleted.')
      if (selectedUser?.id === userToDelete.id) {
        setSelectedUser(null)
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete user')
    }
    setUserToDelete(null)
  }

  const columns: Column<NetworkMember>[] = [
    {
      key: 'id',
      header: 'User ID',
      sortable: true,
      render: (item) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs font-semibold text-heading">{item.referralCode || item.id}</span>
          {/* {item.designation && (
            <span className="rounded bg-surface-soft border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted">
              {item.designation}
            </span>
          )} */}
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Name & Phone',
      sortable: true,
      render: (item) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={item.name} size="sm" />
          <div>
            <div className="text-sm font-medium text-heading leading-snug">{item.name}</div>
            <div className="text-xs font-medium text-text/75 leading-snug">{item.phone || '—'}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'sponsorName',
      header: 'Sponsor',
      sortable: true,
      render: (item) => (
        <div>
          <div className="font-mono text-xs font-semibold tracking-wider text-primary leading-snug">
            {item.sponsorId}
          </div>
          <div className="text-xs font-medium text-text/80 mt-0.5 leading-snug">{item.sponsorName}</div>
        </div>
      ),
    },
    {
      key: 'joinDate',
      header: 'Join Date',
      sortable: true,
      render: (item) => <span className="text-[13px] font-medium text-text tabular-nums">{item.joinDate}</span>,
    },
    // {
    //   key: 'upiTxnId',
    //   header: 'UPI / Txn ID',
    //   render: (item) => (
    //     <span className="font-mono text-xs text-muted">{item.upiTxnId || '—'}</span>
    //   ),
    // },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (item) => {
        const badgeStyle =
          item.status === 'Active'
            ? 'bg-primary-50 text-primary-700 border-primary-200'
            : item.status === 'Grace Period'
              ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeStyle}`}
          >
            {item.status}
          </span>
        )
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          {/* <button
            type="button"
            onClick={() => handleToggleBlockUser(item)}
            title={item.status === 'Inactive' ? 'Unblock User' : 'Block User'}
            aria-label={item.status === 'Inactive' ? 'Unblock User' : 'Block User'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors cursor-pointer ${item.status === 'Inactive'
              ? 'border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100'
              : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
              }`}
          >
            {item.status === 'Inactive' ? (
              <ShieldCheck size={13} />
            ) : (
              <Ban size={13} />
            )}
          </button> */}
          <TableActions
            onView={() => setSelectedUser(item)}
            onEdit={() => openEditUserModal(item)}
            onDelete={() => setUserToDelete(item)}
            viewTitle="View User"
            editTitle="Edit User"
            deleteTitle="Delete User"
          />
        </div>
      ),
    },
  ]

  if (selectedUser) {
    return (
      <UserDetailsPage
        user={selectedUser}
        allUsers={users}
        onBack={() => {
          setSelectedUser(null)
          onClearInitialUser?.()
        }}
        onEdit={(user) => {
          setSelectedUser(null)
          openEditUserModal(user)
        }}
        onSelectUser={(user) => setSelectedUser(user)}
        onSelectAgent={onSelectAgent}
        onSelectOrder={onSelectOrder}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Users
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Manage registered users, sponsors, and business volume
          </p>
        </div>
        {/* 
        <Button
          size="sm"
          variant="primary"
          icon={<UserPlus size={14} />}
          onClick={openAddUserModal}
        >
          Add User
        </Button> */}
      </div>

      <StatCardGrid stats={kpiStats} columns={4} />

      <DataTable
        data={users}
        columns={columns}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search by ID, name, phone, or sponsor..."
        serverSide={{
          page,
          pageSize,
          totalItems: (usersResponse as any)?.pagination?.total ?? 0,
          search,
          filter: statusFilter,
          isLoading: isUsersFetching,
          onPageChange: setPage,
          onSearchChange: (value) => {
            setPage(1)
            setSearch(value)
          },
          onFilterChange: (value) => {
            setPage(1)
            setStatusFilter(value)
          },
          filterOptions: [
            { label: 'All Users', value: '' },
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
            { label: 'Blocked', value: 'blocked' },
          ],
        }}
      />

      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveUser}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-base font-semibold text-heading">
                {editingUser ? 'Edit User' : 'Add New User'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddUserOpen(false)}
                className="rounded-md p-1 text-muted hover:bg-surface-soft cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <div>
                <label className="block text-muted mb-1 font-medium">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="e.g. Karthikeya Rao"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-muted mb-1 font-medium">Phone Number</label>
                <input
                  type="text"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  placeholder="+91 98480 12345"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-muted mb-1 font-medium">Sponsor ID</label>
                <input
                  type="text"
                  value={newUserSponsor}
                  onChange={(e) => setNewUserSponsor(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAddUserOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                {editingUser ? 'Save Changes' : 'Create User'}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(userToDelete)}
        title="Delete User"
        message={`Are you sure you want to delete user ${userToDelete?.name} (${userToDelete?.id})?`}
        onConfirm={confirmDeleteUser}
        onCancel={() => setUserToDelete(null)}
      />

      {topupUser &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            onClick={() => setTopupUser(null)}
          >
            <form
              onSubmit={handleTopupMember}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-modal animate-fade-up"
            >
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div>
                  <h3 className="text-base font-semibold text-heading">
                    Top-up Member BV
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    {topupUser.name} ({topupUser.id}) · Current:{' '}
                    {topupUser.personalBV.toLocaleString()} BV
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTopupUser(null)}
                  className="rounded-lg p-1.5 text-muted hover:bg-surface-soft cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="text-xs">
                <label className="block font-medium text-text mb-1">
                  BV Points to Credit *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={topupBvAmount}
                  onChange={(e) => setTopupBvAmount(e.target.value)}
                  className="input-field"
                />
                <p className="text-[11px] text-muted mt-1">
                  Also activates the member account if currently Inactive.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border-subtle">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setTopupUser(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" variant="primary">
                  Apply Top-up
                </Button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  )
}
