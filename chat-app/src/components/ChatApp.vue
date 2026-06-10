<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useSocket } from '@/composables/useSocket'
import { useChat } from '@/composables/useChat'
import ChatWindow from './ChatWindow.vue'
import MessageInput from './MessageInput.vue'
import UserList from './UserList.vue'
import ConnectionStatus from './ConnectionStatus.vue'
import type { User } from '@/types'

const props = defineProps<{
  userId: string
  username: string
}>()

const {
  messages,
  typingUsers,
  setCurrentUser,
  addMessage,
  updateUserList,
  setTypingUser,
} = useChat()

const isConnected = ref(false)
const currentUserList = ref<User[]>([])
const latestMsgId = ref('')

onMounted(() => {
  setCurrentUser(props.userId, props.username)
})

const { socket, connect, disconnect, sendTyping, sendLeave } = useSocket({
  onConnected: () => {
    isConnected.value = true
  },
  onDisconnected: () => {
    isConnected.value = false
  },
  onReceiveMessage: (msg) => {
    addMessage(msg)
    latestMsgId.value = msg.id
    // Auto-advance typing for others after receiving a message
    for (const uid of typingUsers.value) {
      if (uid !== props.userId) setTypingUser(uid, false)
    }
  },
  onUserJoined: (data) => {
    updateUserList(data.users)
    if (data.user.id !== props.userId) {
      addMessage({
        id: `sys-join-${Date.now()}`,
        senderId: 'system',
        senderName: 'System',
        text: `${data.user.username} has joined the chat`,
        timestamp: new Date().toISOString(),
        avatar: '/avatars/system.svg',
      })
    }
  },
  onUserLeft: (data) => {
    updateUserList(data.users)
    addMessage({
      id: `sys-leave-${Date.now()}`,
      senderId: 'system',
      senderName: 'System',
      text: `${data.leftUser.username} has left the chat`,
      timestamp: new Date().toISOString(),
      avatar: '/avatars/system.svg',
    })
  },
  onUserTyping: (data) => {
    setTypingUser(data.userId, data.typing)
  },
  onUserList: (users) => {
    currentUserList.value = users
  },
})

onMounted(() => {
  connect(props.userId, props.username)
})

onUnmounted(() => {
  sendLeave()
  disconnect()
})

function sendMessage(message: { id: string; senderId: string; senderName: string; text: string }) {
  socket.value?.emit('send_message', message)
  latestMsgId.value = message.id
}

function handleTyping(isTyping: boolean) {
  sendTyping(isTyping)
}
</script>

<template>
  <div class="chat-container">
    <header class="chat-header">
      <div class="header-left">
        <h1 class="header-title">Real-time Chat</h1>
        <span class="header-subtitle">Connected</span>
      </div>
      <div class="header-right">
        <ConnectionStatus :connected="isConnected" />
        <span class="header-username">Hi, {{ username }}</span>
        <button class="logout-btn" title="Log out" @click="sendLeave">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        </button>
      </div>
    </header>

    <div class="chat-body">
      <ChatWindow
        :messages="messages"
        :current-user-id="userId"
        :latest-msg-id="latestMsgId"
      />
      <UserList :users="currentUserList" :typing-users="typingUsers" :current-user-id="userId" />
    </div>

    <MessageInput
      :user-id="userId"
      :username="username"
      @send-message="sendMessage"
      @typing="handleTyping"
    />
  </div>
</template>

<style scoped>
.chat-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.header-left {
  display: flex;
  flex-direction: column;
}

.header-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
}

.header-subtitle {
  font-size: 0.75rem;
  opacity: 0.8;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-username {
  font-size: 0.9rem;
  font-weight: 500;
}

.logout-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  transition: background 0.2s;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.chat-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}
</style>
