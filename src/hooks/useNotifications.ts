import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationService, type QueryParams } from '../services/notificationService'

export const useNotifications = (params: QueryParams = {}) => {
  return useQuery({
    queryKey: ['notifications', params],
    queryFn: () => notificationService.list(params),
    refetchInterval: 30000,
  })
}

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: notificationService.markRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })
}

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })
}
