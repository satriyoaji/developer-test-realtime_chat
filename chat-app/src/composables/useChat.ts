import { ref, readonly } from 'vue';
import type { Message, User } from '@/types';

export function useChat() {
  const messages = ref<Message[]>([]);
  const currentUserId = ref('');
  const currentUsername = ref('');
  const typingUsers = ref<Set<string>>(new Set());

  function setCurrentUser(id: string, username: string) {
    currentUserId.value = id;
    currentUsername.value = username;
  }

  function addMessage(msg: Message) {
    // Avoid duplicates
    if (!messages.value.find((m) => m.id === msg.id)) {
      messages.value.push(msg);
    }
  }

  function addSystemMessage(text: string) {
    addMessage({
      id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      senderId: 'system',
      senderName: 'System',
      text,
      timestamp: new Date().toISOString(),
      avatar: '/avatars/system.svg',
    });
  }

  function updateUserList(newUsers: User[]) {
    // Keep typing state for existing users
    const knownTyping = new Set(typingUsers.value);
    typingUsers.value.clear();
    newUsers.forEach((u) => {
      if (knownTyping.has(u.id)) typingUsers.value.add(u.id);
    });
  }

  function setTypingUser(userId: string, typing: boolean) {
    if (typing) {
      typingUsers.value.add(userId);
    } else {
      typingUsers.value.delete(userId);
    }
  }

  function clearMessages() {
    messages.value = [];
  }

  return {
    messages: readonly(messages),
    typingUsers: readonly(typingUsers),
    currentUserId,
    currentUsername,
    setCurrentUser,
    addMessage,
    addSystemMessage,
    updateUserList,
    setTypingUser,
    clearMessages,
  };
}
