import api from '../api/axios'

export type QueryParams = Record<string, string | number | boolean | undefined>

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

export const dashboardService = {
  getAdminDashboard: async (params: QueryParams = {}): Promise<Record<string, unknown>> => {
    const { data } = await api.get<ApiResponse<Record<string, unknown>>>('/dashboard/admin', {
      params,
    })
    if (!data.success) throw new Error(data.message || 'Failed to load dashboard')
    return data.data
  },
}
