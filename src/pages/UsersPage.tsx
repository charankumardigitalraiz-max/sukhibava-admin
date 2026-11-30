import React, { useState } from 'react'
import {
  X,
  Users,
  UserCheck,
  UserX,
  GitBranch,
} from 'lucide-react'
import { networkMembersList } from '../data/mockData'
import type { NetworkMember } from '../types/dashboard'
import { DataTable, type Column } from '../components/common/DataTable'
import { Button } from '../components/common/Button'
import { Avatar } from '../components/common/Avatar'
import { StatCardGrid, type StatItem } from '../components/common/StatCard'
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal'
import { TableActions } from '../components/common/TableActions'
import { UserDetailsPage } from './UserDetailsPage'

interface UsersPageProps {
  onSelectAgent?: (agentId: string) => void
  onSelectOrder?: (orderId: string) => void
}

export const UsersPage: React.FC<UsersPageProps> = ({ onSelectAgent, onSelectOrder }) => {
  const [users, setUsers] = useState<NetworkMember[]>(networkMembersList)
  const [selectedUser, setSelectedUser] = useState<NetworkMember | null>(null)
  const [editingUser, setEditingUser] = useState<NetworkMember | null>(null)
  const [userToDelete, setUserToDelete] = useState<NetworkMember | null>(null)
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)

  const [newUserName, setNewUserName] = useState('')
  const [newUserPhone, setNewUserPhone] = useState('')
  const [newUserSponsor, setNewUserSponsor] = useState('SB260101')

  const kpiStats: StatItem[] = [
    {
      id: 'total_users',
      title: 'Total Users',
      value: users.length.toLocaleString(),
      icon: Users,
      color: 'primary',
    },
    {
      id: 'active_users',
      title: 'Active Users',
      value: users.filter((u) => u.status === 'Active').length.toLocaleString(),
      icon: UserCheck,
      color: 'emerald',
    },
    {
      id: 'total_downline',
      title: 'Total Downline',
      value: users.reduce((sum, u) => sum + (u.downlineCount ?? 0), 0).toLocaleString(),
      icon: GitBranch,
      color: 'sky',
    },
    {
      id: 'inactive_users',
      title: 'Inactive / Blocked',
      value: users.filter((u) => u.status === 'Inactive').length.toLocaleString(),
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

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUserName.trim()) return
    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
              ...u,
              name: newUserName.trim(),
              phone: newUserPhone.trim() || u.phone,
              sponsorId: newUserSponsor.trim() || u.sponsorId,
            }
            : u
        )
      )
    } else {
      const nextNum = 110 + users.length
      const created: NetworkMember = {
        id: `SB260${nextNum}`,
        name: newUserName.trim(),
        phone: newUserPhone.trim() || '+91 98480 00000',
        sponsorId: newUserSponsor,
        sponsorName: 'Aarav Sharma',
        designation: 'User',
        joinDate: '30 Nov 2026',
        placementLeg: 'Left',
        rank: 'Distributor',
        personalBV: 500,
        teamBV: 500,
        downlineCount: 0,
        upiTxnId: `UPI${Date.now().toString().slice(-8)}`,
        status: 'Active',
      }
      setUsers([created, ...users])
    }
    setEditingUser(null)
    setNewUserName('')
    setNewUserPhone('')
    setIsAddUserOpen(false)
  }

  const confirmDeleteUser = () => {
    if (!userToDelete) return
    setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id))
    if (selectedUser?.id === userToDelete.id) {
      setSelectedUser(null)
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
          <span className="font-mono text-xs font-semibold text-heading">{item.id}</span>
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
          <div className="font-mono text-[13px] font-bold tracking-tight text-primary leading-snug">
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
    {
      key: 'downlineCount',
      header: 'Downline',
      align: 'center',
      sortable: true,
      render: (item) => (
        <span className="text-xs font-semibold text-heading tabular-nums">
          {item.downlineCount ?? 0}
        </span>
      ),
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
        <TableActions
          onView={() => setSelectedUser(item)}
          onEdit={() => openEditUserModal(item)}
          onDelete={() => setUserToDelete(item)}
          viewTitle="View User"
          editTitle="Edit User"
          deleteTitle="Delete User"
        />
      ),
    },
  ]

  if (selectedUser) {
    return (
      <UserDetailsPage
        user={selectedUser}
        allUsers={users}
        onBack={() => setSelectedUser(null)}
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
        searchKeys={['id', 'name', 'phone', 'sponsorId', 'sponsorName', 'upiTxnId']}
        filterTabs={[
          { label: 'All Users', filterFn: () => true },
          { label: 'Active', filterFn: (item) => item.status === 'Active' },
          { label: 'Inactive', filterFn: (item) => item.status === 'Inactive' },
        ]}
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
    </div>
  )
}
