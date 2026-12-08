import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { connectSocket, disconnectSocket } from '../lib/socket'
import { useToast } from '../components/common/useToast'
import useAuthStore from '../store/authStore'
import {
  isVoiceAlertEnabled,
  setVoiceAlertEnabled,
  speakAlert,
} from '../utils/voiceAlert'

export interface OrderCreatedSocketPayload {
  orderId: string
  orderCode: string
  agentName: string
  customerName: string
  amount: number
  productName?: string
  paymentMethod?: string
  createdAt?: string
  voiceText?: string
}

export const useAdminSocket = (enabled: boolean) => {
  const queryClient = useQueryClient()
  const toast = useToast()
  const toastRef = useRef(toast)
  toastRef.current = toast

  const token = useAuthStore((state) => state.token)
  const [isConnected, setIsConnected] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() => isVoiceAlertEnabled())

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev
      setVoiceAlertEnabled(next)
      if (next) {
        speakAlert('Voice order alerts enabled.')
      }
      return next
    })
  }, [])

  useEffect(() => {
    if (!enabled || !token) {
      disconnectSocket()
      setIsConnected(false)
      return
    }

    const socket = connectSocket(token)

    const onConnect = () => {
      setIsConnected(true)
      console.log('[Socket] Admin connected:', socket.id)
    }

    const onDisconnect = () => {
      setIsConnected(false)
    }

    const onOrderCreated = (payload: OrderCreatedSocketPayload) => {
      console.log('[Socket] order:created received:', payload)
      const spokenMessage =
        payload.voiceText ||
        `New order received. ${payload.agentName} placed an order of ${payload.amount} rupees.`

      toastRef.current.info(
        `${payload.agentName} placed an order of ₹${payload.amount}`,
        'New Agent Order'
      )
      speakAlert(spokenMessage)

      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-transactions'] })
    }

    const onOrderUpdated = () => {
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    }

    const onTicketEvent = () => {
      void queryClient.invalidateQueries({ queryKey: ['tickets'] })
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('order:created', onOrderCreated)
    socket.on('order:updated', onOrderUpdated)
    socket.on('ticket:created', onTicketEvent)
    socket.on('ticket:reply', onTicketEvent)
    socket.on('ticket:resolved', onTicketEvent)

    if (socket.connected) {
      setIsConnected(true)
    }

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('order:created', onOrderCreated)
      socket.off('order:updated', onOrderUpdated)
      socket.off('ticket:created', onTicketEvent)
      socket.off('ticket:reply', onTicketEvent)
      socket.off('ticket:resolved', onTicketEvent)
    }
  }, [enabled, token, queryClient])

  return {
    isConnected,
    voiceEnabled,
    toggleVoice,
  }
}
