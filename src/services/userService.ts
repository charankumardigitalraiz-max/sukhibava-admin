import api from '../api/axios'

export type QueryParams = Record<string, string | number | boolean | undefined>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type UserRecord = Record<string, any>

interface ApiResponse<T = Record<string, unknown>> {
  success: boolean
  message?: string
  data: T
}

export interface LevelProgress {
  personalBV: number
  teamBV: number
  personalSales: number
  teamSales: number
  directAgents: number
}

export interface LevelCheck {
  key: string
  target: number
  current: number
  met: boolean
}

export interface LevelGift {
  hasGift?: boolean
  type?: string
  title?: string
  value?: number
  imageUrl?: string
}

export interface LevelTarget {
  level: number
  designation: string
  label?: string
  criteriaMode: 'BV' | 'SALES'
  requirements?: Record<string, number>
  progress?: LevelProgress
  checks: LevelCheck[]
  isAchieved: boolean
  isCurrentLevel: boolean
  gift?: LevelGift
}

export interface LevelHistoryItem {
  id?: string
  _id?: string
  previousLevel: number
  level: number
  designation: string
  label?: string
  criteriaMode?: 'BV' | 'SALES'
  criteriaSnapshot?: Partial<LevelProgress>
  giftSnapshot?: LevelGift
  sourceOrderCode?: string
  achievedAt?: string
}

export interface LevelHistoryPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface LevelHistoryData {
  agent: {
    id: string
    name: string
    email: string
    referralCode: string
    currentLevel: number
    designation: string
  }
  progress: LevelProgress
  currentTarget: LevelTarget | null
  nextTarget: LevelTarget | null
  reachedTargets: LevelTarget[]
  level1Target: LevelTarget | null
  targets: LevelTarget[]
  items: LevelHistoryItem[]
  pagination: LevelHistoryPagination
}

export const userService = {
  listUsers: async (params: QueryParams = {}): Promise<ApiResponse<UserRecord[]>> => {
    const { data } = await api.get<ApiResponse<UserRecord[]>>('/users', { params })
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch users')
    }
    return data
  },

  getMember: async (id: string): Promise<Record<string, unknown>> => {
    const { data } = await api.get<ApiResponse<Record<string, unknown>>>(`/users/members/${id}`)
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch member')
    }
    return data.data
  },

  createMember: async (payload: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const { data } = await api.post<ApiResponse<{ user: Record<string, unknown> }>>(
      '/users',
      payload
    )
    if (!data.success) {
      throw new Error(data.message || 'Failed to create member')
    }
    return data.data.user
  },

  updateMember: async ({
    id,
    ...payload
  }: { id: string } & Record<string, unknown>): Promise<Record<string, unknown>> => {
    const { data } = await api.put<ApiResponse<{ user: Record<string, unknown> }>>(
      `/users/members/${id}`,
      payload
    )
    if (!data.success) {
      throw new Error(data.message || 'Failed to update member')
    }
    return data.data.user
  },

  updateMemberStatus: async ({
    id,
    status,
  }: {
    id: string
    status: string
  }): Promise<Record<string, unknown>> => {
    const { data } = await api.put<ApiResponse<{ user: Record<string, unknown> }>>(
      `/users/members/${id}/status`,
      { status }
    )
    if (!data.success) {
      throw new Error(data.message || 'Failed to update status')
    }
    return data.data.user
  },

  deleteMember: async (id: string): Promise<ApiResponse<unknown>> => {
    const { data } = await api.delete<ApiResponse<unknown>>(`/users/members/${id}`)
    if (!data.success) {
      throw new Error(data.message || 'Failed to delete member')
    }
    return data
  },

  getAgentCommissions: async (): Promise<UserRecord[]> => {
    const { data } = await api.get<ApiResponse<UserRecord[]>>('/users/agent-commissions')
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch agent commissions')
    }
    return data.data
  },

  getLevelTargets: async (): Promise<UserRecord[]> => {
    const { data } = await api.get<ApiResponse<UserRecord[]>>('/users/level-targets')
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch level targets')
    }
    return data.data
  },

  updateAgentCommission: async ({
    designation,
    ...payload
  }: { designation: string } & Record<string, unknown>): Promise<unknown> => {
    const { data } = await api.put<ApiResponse<unknown>>(
      `/users/agent-commissions/${designation}`,
      payload
    )
    if (!data.success) {
      throw new Error(data.message || 'Failed to update agent commission')
    }
    return data.data
  },

  getAdminSettings: async (): Promise<unknown> => {
    const { data } = await api.get<ApiResponse<unknown>>('/admin/settings')
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch settings')
    }
    return data.data
  },

  saveAdminSetting: async ({
    key,
    value,
  }: {
    key: string
    value: unknown
  }): Promise<unknown> => {
    const { data } = await api.put<ApiResponse<unknown>>('/admin/settings', { key, value })
    if (!data.success) {
      throw new Error(data.message || 'Failed to save setting')
    }
    return data.data
  },

  getSmtpSettings: async (): Promise<unknown> => {
    const { data } = await api.get<ApiResponse<{ settings: unknown }>>('/admin/settings/smtp')
    if (!data.success) throw new Error(data.message || 'Failed to load SMTP settings')
    return data.data.settings
  },

  saveSmtpSettings: async (payload: Record<string, unknown>): Promise<unknown> => {
    const { data } = await api.put<ApiResponse<unknown>>('/admin/settings/smtp', payload)
    if (!data.success) throw new Error(data.message || 'Failed to save SMTP settings')
    return data.data
  },

  getAgentLevelHistory: async (
    agentId: string,
    params: { page?: number; limit?: number } = {}
  ): Promise<LevelHistoryData> => {
    const { data } = await api.get<
      ApiResponse<Omit<LevelHistoryData, 'pagination'>> & { pagination?: LevelHistoryPagination }
    >(`/admin/agents/${agentId}/level-history`, {
      params: { page: params.page ?? 1, limit: params.limit ?? 20 },
    })
    if (!data.success) throw new Error(data.message || 'Failed to fetch agent level history')
    return {
      ...data.data,
      pagination: data.pagination || {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        total: data.data?.items?.length || 0,
        totalPages: 1,
      },
    }
  },
}
