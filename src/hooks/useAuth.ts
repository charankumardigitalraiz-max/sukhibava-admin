import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/authService'
import { notificationService } from '../services/notificationService'
import {
  isFirebaseConfigured,
  registerPushNotifications,
  unregisterPushNotifications,
} from '../lib/firebase'
import { disconnectSocket } from '../lib/socket'
import useAuthStore from '../store/authStore'

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      setAuth(data.user, data.token)
      queryClient.setQueryData(['auth', 'user'], data.user)
      console.log('[FCM][Login] Configured:', isFirebaseConfigured(), '| Permission:', typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported')
      if (isFirebaseConfigured() && typeof window !== 'undefined' && 'Notification' in window) {
        const shouldAsk = Notification.permission !== 'granted'
        void registerPushNotifications(
          (token) =>
            notificationService.registerFcmToken({
              token,
              device: navigator.userAgent.slice(0, 80),
              platform: data.user?.role || 'admin',
            }),
          { requestPermission: shouldAsk }
        ).catch((err) => console.error('[FCM][Login] Registration failed:', err))
      }
    },
  })
}

export const useLogout = () => {
  const logout = useAuthStore((state) => state.logout)
  const queryClient = useQueryClient()

  return () => {
    disconnectSocket()
    void unregisterPushNotifications(notificationService.unregisterFcmToken)
    logout()
    queryClient.clear()
  }
}

export const useProfile = () => {
  const token = useAuthStore((state) => state.token)
  const updateUser = useAuthStore((state) => state.updateUser)

  const query = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authService.getProfile,
    enabled: !!token,
    retry: false,
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    if (query.data) {
      updateUser(query.data)
    }
  }, [query.data, updateUser])

  return query
}

export const useUpdateProfile = () => {
  const updateUser = useAuthStore((state) => state.updateUser)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: authService.updateProfile,
    onSuccess: (user) => {
      updateUser(user)
      queryClient.setQueryData(['auth', 'me'], user)
      queryClient.setQueryData(['auth', 'user'], user)
    },
  })
}

export const useChangePassword = () => {
  return useMutation({
    mutationFn: authService.changePassword,
  })
}
