import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function connectNovaGuardSocket(userId: string, token: string): Socket {
  if (socket?.connected) return socket;
  const wsUrl = import.meta.env.VITE_WS_URL ?? window.location.origin;
  socket = io(wsUrl, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 2000,
    auth: { userId, token },
  });
  return socket;
}
