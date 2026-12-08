import { useQuery } from '@tanstack/react-query'
import { genealogyService } from '../services/genealogyService'

export const useGenealogyTree = () =>
  useQuery({
    queryKey: ['genealogy-tree'],
    queryFn: genealogyService.getTree,
  })
