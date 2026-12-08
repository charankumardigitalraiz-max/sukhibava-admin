import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userService, type QueryParams } from '../services/userService'

export const useUsers = (params: QueryParams = {}) => {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => userService.listUsers(params),
    placeholderData: (prev) => prev,
  })
}

export const useMember = (id?: string) =>
  useQuery({
    queryKey: ['member', id],
    queryFn: () => userService.getMember(id as string),
    enabled: Boolean(id),
  })

export const useCreateMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userService.createMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
  })
}

export const useUpdateMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userService.updateMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
  })
}

export const useUpdateMemberStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userService.updateMemberStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
  })
}

export const useDeleteMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userService.deleteMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
  })
}

export const useAgentCommissions = () => {
  return useQuery({
    queryKey: ['agent-commissions'],
    queryFn: userService.getAgentCommissions,
    staleTime: 1000 * 60 * 10,
  })
}

export const useLevelTargets = () => {
  return useQuery({
    queryKey: ['level-targets'],
    queryFn: userService.getLevelTargets,
    staleTime: 1000 * 60 * 10,
  })
}

export const useUpdateAgentCommission = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userService.updateAgentCommission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-commissions'] })
      queryClient.invalidateQueries({ queryKey: ['level-targets'] })
    },
  })
}

export const useAgentLevelHistory = (
  agentId?: string,
  params: { page?: number; limit?: number } = {}
) => {
  return useQuery({
    queryKey: ['agent-level-history', agentId, params.page ?? 1, params.limit ?? 20],
    queryFn: () => userService.getAgentLevelHistory(agentId as string, params),
    enabled: Boolean(agentId),
  })
}

export const useAdminSettings = () => {
  return useQuery({
    queryKey: ['admin-settings', 'general'],
    queryFn: userService.getAdminSettings,
  })
}

export const useSaveAdminSetting = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userService.saveAdminSetting,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin-settings', 'general'] }),
  })
}

export const useSmtpSettings = () => {
  return useQuery({
    queryKey: ['admin-settings', 'smtp'],
    queryFn: userService.getSmtpSettings,
  })
}

export const useSaveSmtpSettings = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userService.saveSmtpSettings,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin-settings', 'smtp'] }),
  })
}
