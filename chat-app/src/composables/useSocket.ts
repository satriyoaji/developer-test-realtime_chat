import { ref, readonly, onUnmounted } from 'vue';
import { io, Socket } from 'socket.io-client';
import type { Message, User } from '@/types';

export function useSocket(serverUrl: string = 'http://localhost:3001') {
  const socket = ref<Socket | null>(null);
  const isConnected = ref(false);
  const users = ref<User[]>([]);
  const error = ref<Error | null>(null);

  function connect(username: string) {
    try {
      socket.value = io(serverUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 10,
      });

      socket.value.on('connect', () => {
        isConnected.value = true;
        socket.value?.emit('join', { username });
      });

      socket.value.on('disconnect', () => {
        isConnected.value = false;
      });

      socket.value.on('error', (err: string) => {
        error.value = new Error(err);
      });
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e));
    }
  }

  function disconnect() {
    socket.value?.disconnect();
    socket.value = null;
    isConnected.value = false;
    users.value = [];
  }

  function sendMessage(message: Omit<Message, 'id' | 'timestamp'>) {
    if (!socket.value || !isConnected.value) return;

    const fullMessage: Message = {
      ...message,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };

    socket.value.emit('message', fullMessage);
    return fullMessage;
  }

  function emitTyping(isTyping: boolean) {
    if (!socket.value || !isConnected.value) return;
    socket.value.emit('typing', { isTyping });
  }

  onUnmounted(() => {
    disconnect();
  });

  return {
    socket: readonly(socket),
    isConnected,
    users,
    error,
    connect,
    disconnect,
    sendMessage,
    emitTyping,
  };
}
