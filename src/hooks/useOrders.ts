import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { orderService, type QueryParams } from '../services/orderService'

export const useOrders = (params: QueryParams = {}) =>
  useQuery({
    queryKey: ['orders', params],
    queryFn: () => orderService.listOrders(params),
  })

export const useOrder = (id?: string) =>
  useQuery({
    queryKey: ['order', id],
    queryFn: () => orderService.getOrder(id as string),
    enabled: Boolean(id),
  })

const useOrderMutation = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['order'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
  })
}

export const useUpdateOrderStatus = () => useOrderMutation(orderService.updateOrderStatus)
export const useDeleteOrder = () => useOrderMutation(orderService.deleteOrder)
