import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  isFirebaseConfigured,
  listenForegroundMessages,
  registerPushNotifications,
} from '../lib/firebase'
import { notificationService } from '../services/notificationService'
import { useToast } from '../components/common/useToast'
import useAuthStore from '../store/authStore'

export const usePushNotifications = (enabled: boolean) => {
  const queryClient = useQueryClient()
  const toast = useToast()
  const toastRef = useRef(toast)
  toastRef.current = toast

  const [permission, setPermission] = useState<NotificationPermission>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  )
  const [isRegistering, setIsRegistering] = useState(false)
  const configured = isFirebaseConfigured()

  const syncToken = useCallback(
    async (requestPermission = false) => {
      if (!enabled || !configured) return
      setIsRegistering(true)
      try {
        const res = await registerPushNotifications(
          (token) =>
            notificationService.registerFcmToken({
              token,
              device: navigator.userAgent.slice(0, 80),
              platform: useAuthStore.getState().user?.role || 'admin',
            }),
          { requestPermission }
        )
        setPermission(res.permission)
        if (requestPermission && res.token) {
          toastRef.current.success('Browser push notifications enabled.', 'Notifications Active')
        } else if (requestPermission && res.permission === 'denied') {
          toastRef.current.error(
            'Notifications are blocked in your browser settings.',
            'Permission Blocked'
          )
        }
      } catch (err) {
        if (requestPermission) {
          toastRef.current.error(
            (err as Error)?.message || 'Could not enable push notifications.'
          )
        }
      } finally {
        setIsRegistering(false)
      }
    },
    [enabled, configured]
  )

  useEffect(() => {
    if (!enabled || !configured) return

    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission)
      if (Notification.permission === 'granted') {
        void syncToken(false)
      } else if (Notification.permission === 'default') {
        void syncToken(true)
      }
    }

    let cancelled = false
    let unsubscribe: () => void = () => undefined

    void listenForegroundMessages((payload) => {
      console.log('[FCM][Foreground] Message received:', payload)
      const title = payload.notification?.title || payload.data?.title || 'New Notification'
      const body = payload.notification?.body || payload.data?.body || ''
      const link = payload.fcmOptions?.link || payload.data?.link || '/'

      void queryClient.invalidateQueries({ queryKey: ['notifications'] })

      if (typeof window !== 'undefined' && Notification.permission === 'granted') {
        console.log('[FCM][Foreground] Showing OS notification:', { title, body })
        const options: NotificationOptions = {
          body,
          icon: '/sukhibhava-emblem-clean.png',
          badge: '/sukhibhava-emblem-clean.png',
          tag: payload.data?.notificationId || 'sukhibava-push',
          data: { link, ...payload.data },
        }
        if ('serviceWorker' in navigator) {
          void navigator.serviceWorker
            .getRegistration()
            .then((reg) => {
              if (reg) {
                return reg.showNotification(title, options)
              }
              new Notification(title, options)
              return undefined
            })
            .catch((err) => {
              console.warn('[FCM][Foreground] SW showNotification failed, using Notification():', err)
              new Notification(title, options)
            })
        } else {
          new Notification(title, options)
        }
      }
    }).then((unsub) => {
      if (cancelled) {
        unsub()
      } else {
        unsubscribe = unsub
        console.log('[FCM][Foreground] Listener attached')
      }
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [enabled, configured, syncToken, queryClient])

  const sendTest = useCallback(async () => {
    try {
      await notificationService.sendTest()
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      toastRef.current.success('Test notification dispatched.')
    } catch (err) {
      toastRef.current.error((err as Error)?.message || 'Failed to send test notification.')
    }
  }, [queryClient])

  return {
    configured,
    permission,
    isRegistering,
    enablePush: () => syncToken(true),
    sendTest,
  }
}
