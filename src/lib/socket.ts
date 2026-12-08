import { io, type Socket } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://192.168.0.116:5000'

let socket: Socket | null = null
let activeToken: string | null = null

export const connectSocket = (token: string): Socket => {
  if (socket && activeToken === token) {
    if (!socket.connected) {
      socket.connect()
    }
    return socket
  }

  if (socket) {
    socket.disconnect()
    socket = null
  }

  activeToken = token
  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1500,
    reconnectionDelayMax: 8000,
  })

  return socket
}

export const getSocket = (): Socket | null => socket

export const disconnectSocket = (): void => {
  activeToken = null
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
