import { ref, readonly, onUnmounted } from "vue";
import { io, Socket } from "socket.io-client";
import type { Message, User } from "@/types";

interface UseSocketOptions {
  onConnected?: () => void;
  onDisconnected?: () => void;
  onReceiveMessage?: (msg: Message) => void;
  onUserJoined?: (data: { user: User; users: User[] }) => void;
  onUserLeft?: (data: { leftUser: User; users: User[] }) => void;
  onUserTyping?: (data: { userId: string; typing: boolean }) => void;
  onUserList?: (users: User[]) => void;
  onError?: (error: Error) => void;
}

export function useSocket(options: UseSocketOptions = {}) {
  const socket = ref<Socket | null>(null);
  const isConnected = ref(false);

  function connect(username: string, userId: string) {
    // In production, proxy through nginx on the same origin; in dev, connect directly
    const serverUrl = import.meta.env.PROD
      ? window.location.origin
      : "http://localhost:3001";

    try {
      // Use the default Socket.IO path (/socket.io) so nginx can proxy it
      socket.value = io(serverUrl, {
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 10,
      });

      socket.value.on("connect", () => {
        isConnected.value = true;
        // Server listens for 'join' event
        socket.value?.emit("join", { username, userId });
        options.onConnected?.();
      });

      socket.value.on("disconnect", () => {
        isConnected.value = false;
        options.onDisconnected?.();
      });

      socket.value.on("receive_message", (msg: Message) => {
        options.onReceiveMessage?.(msg);
      });

      socket.value.on("user_joined", (data: { user: User; users: User[] }) => {
        options.onUserJoined?.(data);
      });

      socket.value.on(
        "user_left",
        (data: { leftUser: User; users: User[] }) => {
          options.onUserLeft?.(data);
        },
      );

      // Server emits 'receive_typing' for typing indicators
      socket.value.on(
        "receive_typing",
        (data: { userId: string; typing: boolean }) => {
          options.onUserTyping?.(data);
        },
      );

      // Server emits 'user_list' with initial online users when you first join
      socket.value.on("user_list", (users: User[]) => {
        options.onUserList?.(users);
      });

      socket.value.on("error", (err: string) => {
        options.onError?.(new Error(err));
      });
    } catch (e) {
      options.onError?.(e instanceof Error ? e : new Error(String(e)));
    }
  }

  function disconnect() {
    socket.value?.disconnect();
    socket.value = null;
    isConnected.value = false;
  }

  function sendMessage(data: {
    id: string;
    senderId: string;
    senderName: string;
    text: string;
  }) {
    if (!socket.value || !isConnected.value) return;
    socket.value.emit("send_message", data);
  }

  function sendTyping(isTyping: boolean) {
    if (!socket.value || !isConnected.value) return;
    socket.value.emit("typing", { typing: isTyping });
  }

  function sendLeave() {
    if (!socket.value) return;
    socket.value.emit("leave_chat");
  }

  onUnmounted(() => {
    sendLeave();
    disconnect();
  });

  return {
    isConnected,
    connect,
    disconnect,
    sendMessage,
    sendTyping,
    sendLeave,
  };
}
