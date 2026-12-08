import { io, type Socket } from 'socket.io-client';

import { API_BASE_URL } from '@/constants/api';
import type { ApiMessage } from '@/services/api-types';

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  return socket;
}

export function connectSocket(token: string): Socket {
  if (socket?.connected) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
    socket = null;
  }

  socket = io(API_BASE_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function sendSocketMessage(
  toUserId: string,
  text: string,
): Promise<{ ok: true; message: ApiMessage } | { error: string }> {
  return new Promise((resolve) => {
    if (!socket?.connected) {
      resolve({ error: 'Bağlantı yok' });
      return;
    }

    socket.emit('message:send', { to: toUserId, text }, (ack: unknown) => {
      resolve(ack as { ok: true; message: ApiMessage } | { error: string });
    });
  });
}

export function emitProfileVisit(userId: string): boolean {
  if (!socket?.connected) return false;
  socket.emit('profile:visit', { userId });
  return true;
}
