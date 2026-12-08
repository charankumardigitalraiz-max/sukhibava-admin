import api from '../api/axios'

export type QueryParams = Record<string, string | number | boolean | undefined>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type NotificationRecord = Record<string, any>

interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  data: T
}

export const notificationService = {
  list: async (
    params: QueryParams = {}
  ): Promise<{ items: NotificationRecord[]; unreadCount: number }> => {
    const { data } = await api.get<
      ApiResponse<{ items: NotificationRecord[]; unreadCount: number }>
    >('/notifications', { params })
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch notifications')
    }
    return data.data
  },

  markRead: async (id: string): Promise<NotificationRecord | null> => {
    const { data } = await api.put<ApiResponse<{ notification: NotificationRecord | null }>>(
      `/notifications/${id}/read`
    )
    if (!data.success) {
      throw new Error(data.message || 'Failed to mark notification as read')
    }
    return data.data.notification
  },

  markAllRead: async (): Promise<ApiResponse<unknown>> => {
    const { data } = await api.put<ApiResponse<unknown>>('/notifications/read-all')
    if (!data.success) {
      throw new Error(data.message || 'Failed to mark all as read')
    }
    return data
  },

  registerFcmToken: async (payload: {
    token: string
    device?: string
    platform?: string
  }): Promise<void> => {
    const { data } = await api.post<ApiResponse<unknown>>('/notifications/fcm-token', payload)
    if (!data.success) {
      throw new Error(data.message || 'Failed to register push token')
    }
  },

  unregisterFcmToken: async (token: string): Promise<void> => {
    await api.delete('/notifications/fcm-token', { data: { token } })
  },

  sendTest: async (): Promise<ApiResponse<unknown>> => {
    const { data } = await api.post<ApiResponse<unknown>>('/notifications/test')
    if (!data.success) {
      throw new Error(data.message || 'Failed to send test notification')
    }
    return data
  },
}
