import api from '../api/axios'
import type { AuthUser } from '../store/authStore'

export interface LoginCredentials {
  email?: string
  identifier?: string
  password: string
}

export interface LoginResponse {
  token: string
  user: AuthUser
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', credentials)

    if (!data.success) {
      throw new Error(data.message || 'Login failed')
    }

    return data.data
  },

  getProfile: async (): Promise<AuthUser> => {
    const { data } = await api.get<ApiResponse<{ user: AuthUser }>>('/auth/me')

    if (!data.success) {
      throw new Error(data.message || 'Profile fetch failed')
    }

    return data.data.user
  },

  updateProfile: async (payload: Partial<AuthUser>): Promise<AuthUser> => {
    const { data } = await api.put<ApiResponse<{ user: AuthUser }>>('/auth/me', payload)

    if (!data.success) {
      throw new Error(data.message || 'Profile update failed')
    }

    return data.data.user
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<ApiResponse<unknown>> => {
    const { data } = await api.post<ApiResponse<unknown>>('/auth/change-password', payload)

    if (!data.success) {
      throw new Error(data.message || 'Password change failed')
    }

    return data
  },

  logout: async (): Promise<void> => {
    // Add backend logout API here if supported
  },
}
