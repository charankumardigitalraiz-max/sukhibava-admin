import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type Messaging,
  type MessagePayload,
} from 'firebase/messaging'

const DEFAULT_VAPID_KEY =
  'BLZZw2NET6mi6-aWBZfenBdTThNogIPEAcGQCyMBm36RBTISX5VhV0CfueMmlL7P6XZr8yCarHWccY1C9XUSCqc'
const DEFAULT_PROJECT_ID = 'sukhibava-ec2a4'
const TOKEN_STORAGE_KEY = 'sukhibava_fcm_token'

export const firebaseWebConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${DEFAULT_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${DEFAULT_PROJECT_ID}.firebasestorage.app`,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
}

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY || DEFAULT_VAPID_KEY

export const isFirebaseConfigured = (): boolean =>
  Boolean(
    firebaseWebConfig.apiKey &&
      firebaseWebConfig.projectId &&
      firebaseWebConfig.messagingSenderId &&
      firebaseWebConfig.appId &&
      VAPID_KEY
  )

const getFirebaseApp = (): FirebaseApp =>
  getApps().length ? getApp() : initializeApp(firebaseWebConfig)

const getMessagingInstance = async (): Promise<Messaging | null> => {
  if (typeof window === 'undefined') return null
  if (!isFirebaseConfigured()) {
    console.warn(
      '[FCM] Missing Firebase Web config in .env: VITE_FIREBASE_API_KEY, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID'
    )
    return null
  }
  if (!window.isSecureContext) {
    console.warn(
      '[FCM] Push notifications require HTTPS or http://localhost (current origin is not a secure context).'
    )
    return null
  }
  const supported = await isSupported().catch(() => false)
  if (!supported || !('serviceWorker' in navigator)) return null
  return getMessaging(getFirebaseApp())
}

const registerMessagingServiceWorker = async (): Promise<ServiceWorkerRegistration> => {
  const qs = new URLSearchParams(firebaseWebConfig).toString()
  const reg = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${qs}`)
  if (!reg.active) {
    await navigator.serviceWorker.ready
  }
  return reg
}

export const getStoredFcmToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export const registerPushNotifications = async (
  onToken: (token: string) => Promise<void>,
  options: { requestPermission?: boolean } = {}
): Promise<{ token: string | null; permission: NotificationPermission }> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.warn('[FCM] Browser does not support Notification API')
    return { token: null, permission: 'denied' }
  }

  let permission = Notification.permission
  console.log('[FCM] Current permission:', permission, '| requestPermission:', Boolean(options.requestPermission))

  if (permission === 'default' && options.requestPermission) {
    console.log('[FCM] Asking user for notification permission...')
    permission = await Notification.requestPermission()
    console.log('[FCM] Permission after prompt:', permission)
  }

  if (permission !== 'granted') {
    console.warn('[FCM] Permission not granted:', permission)
    return { token: null, permission }
  }

  const messaging = await getMessagingInstance()
  if (!messaging) {
    console.warn('[FCM] Messaging instance unavailable')
    return { token: null, permission }
  }

  console.log('[FCM] Registering service worker...')
  const swRegistration = await registerMessagingServiceWorker()
  console.log('[FCM] Service worker ready:', swRegistration.scope)

  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: swRegistration,
  })
  console.log('[FCM] Generated token:', token)

  if (token) {
    await onToken(token)
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } catch {
      // Ignore storage errors
    }
    console.log('[FCM] Token saved to localStorage & backend')
  }

  return { token: token || null, permission }
}

export const unregisterPushNotifications = async (
  onRemoveToken?: (token: string) => Promise<void>
): Promise<void> => {
  const stored = getStoredFcmToken()
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }

  if (stored && onRemoveToken) {
    await onRemoveToken(stored).catch(() => undefined)
  }

  const messaging = await getMessagingInstance()
  if (messaging) {
    await deleteToken(messaging).catch(() => undefined)
  }
}

export const listenForegroundMessages = async (
  handler: (payload: MessagePayload) => void
): Promise<() => void> => {
  const messaging = await getMessagingInstance()
  if (!messaging) return () => undefined
  return onMessage(messaging, handler)
}
