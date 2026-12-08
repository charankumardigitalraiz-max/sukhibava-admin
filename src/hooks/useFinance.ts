import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { financeService, type QueryParams } from '../services/financeService'

export const useWithdrawalRequests = (params: QueryParams = {}) =>
  useQuery({
    queryKey: ['withdrawal-requests', params],
    queryFn: () => financeService.listWithdrawals(params),
  })

export const usePayouts = (params: QueryParams = {}) =>
  useQuery({
    queryKey: ['payouts', params],
    queryFn: () => financeService.listPayouts(params),
  })

export const useAgentWallets = (params: QueryParams = {}) =>
  useQuery({
    queryKey: ['agent-wallets', params],
    queryFn: () => financeService.listWallets(params),
  })

export const useAdminTransactions = (params: QueryParams = {}) =>
  useQuery({
    queryKey: ['admin-transactions', params],
    queryFn: () => financeService.listTransactions(params),
  })

const useFinanceMutation = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['withdrawal-requests'] })
      queryClient.invalidateQueries({ queryKey: ['payouts'] })
      queryClient.invalidateQueries({ queryKey: ['agent-wallets'] })
      queryClient.invalidateQueries({ queryKey: ['admin-transactions'] })
    },
  })
}

export const useProcessWithdrawal = () => useFinanceMutation(financeService.processWithdrawal)
export const useAdjustWallet = () => useFinanceMutation(financeService.adjustWallet)
