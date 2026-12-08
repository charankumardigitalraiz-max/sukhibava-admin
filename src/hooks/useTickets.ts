import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ticketService, type QueryParams } from '../services/ticketService'

export const useTickets = (params: QueryParams = {}) => {
  return useQuery({
    queryKey: ['tickets', params],
    queryFn: () => ticketService.list(params),
    placeholderData: (prev) => prev,
  })
}

export const useResolveTicket = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ticketService.resolve,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}

export const useReplyTicket = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ticketService.reply,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}
