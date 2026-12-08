import api from '../api/axios'

export type QueryParams = Record<string, string | number | boolean | undefined>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type UserRecord = Record<string, any>

interface ApiResponse<T = Record<string, unknown>> {
  success: boolean
  message?: string
  data: T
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
}
