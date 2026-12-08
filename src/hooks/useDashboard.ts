import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '../services/dashboardService'

export const useAdminDashboard = (range?: string) =>
  useQuery({
    queryKey: ['admin-dashboard', range],
    queryFn: () => dashboardService.getAdminDashboard(range ? { range } : {}),
  })
