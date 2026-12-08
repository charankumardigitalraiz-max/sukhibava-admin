/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/11.6.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/11.6.0/firebase-messaging-compat.js')

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

const params = new URLSearchParams(self.location.search)
const firebaseConfig = {
  apiKey: params.get('apiKey') || '',
  authDomain: params.get('authDomain') || '',
  projectId: params.get('projectId') || 'sukhibava-ec2a4',
  storageBucket: params.get('storageBucket') || '',
  messagingSenderId: params.get('messagingSenderId') || '',
  appId: params.get('appId') || '',
}

if (firebaseConfig.apiKey && firebaseConfig.messagingSenderId && firebaseConfig.appId) {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig)
  }

  const messaging = firebase.messaging()

  messaging.onBackgroundMessage((payload) => {
    console.log('[FCM][SW] Background message received:', payload)
    const title = payload.notification?.title || payload.data?.title || 'Sukhibava Notification'
    const body = payload.notification?.body || payload.data?.body || ''
    const link = payload.fcmOptions?.link || payload.data?.link || '/'

    return self.registration.showNotification(title, {
      body,
      icon: '/sukhibhava-emblem-clean.png',
      badge: '/sukhibhava-emblem-clean.png',
      tag: payload.data?.notificationId || 'sukhibava-notification',
      data: { link, ...payload.data },
    })
  })
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const targetUrl = event.notification.data?.link || '/'

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) {
          client.focus()
          if ('navigate' in client && targetUrl) {
            return client.navigate(targetUrl)
          }
          return client
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl)
      }
      return undefined
    })
  )
})
