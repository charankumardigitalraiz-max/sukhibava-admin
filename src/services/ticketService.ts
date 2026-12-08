import api from '../api/axios'

export type QueryParams = Record<string, string | number | boolean | undefined>

export interface TicketReply {
  _id?: string
  sender?: string
  senderName: string
  senderRole: 'admin' | 'agent' | 'user'
  message: string
  createdAt?: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type TicketRecord = Record<string, any>

export interface TicketStats {
  total: number
  open: number
  resolved: number
  categories?: string[]
  priorities?: ('Low' | 'Medium' | 'High')[]
}

export interface TicketPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  data: T
  stats?: TicketStats
  pagination?: TicketPagination
}

export const ticketService = {
  list: async (params: QueryParams = {}): Promise<ApiResponse<TicketRecord[]>> => {
    const { data } = await api.get<ApiResponse<TicketRecord[]>>('/tickets', { params })
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch tickets')
    }
    return data
  },

  resolve: async (id: string): Promise<TicketRecord> => {
    const { data } = await api.put<ApiResponse<{ ticket: TicketRecord }>>(`/tickets/${id}/resolve`)
    if (!data.success) {
      throw new Error(data.message || 'Failed to resolve ticket')
    }
    return data.data.ticket
  },

  reply: async ({ id, message }: { id: string; message: string }): Promise<TicketRecord> => {
    const { data } = await api.post<ApiResponse<{ ticket: TicketRecord }>>(
      `/tickets/${id}/replies`,
      { message }
    )
    if (!data.success) {
      throw new Error(data.message || 'Failed to send reply')
    }
    return data.data.ticket
  },
}
