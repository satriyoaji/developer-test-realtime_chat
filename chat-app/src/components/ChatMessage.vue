<script setup lang="ts">
import { computed } from 'vue'
import type { Message } from '@/types'

const props = defineProps<{
  message: Message
  currentUserId: string
}>()

const isOwn = computed(() => props.message.senderId === props.currentUserId)
const isSystem = computed(() => props.message.senderId === 'system')

const avatarSrc = computed(() => {
  if (props.message.avatar) return props.message.avatar
  // Deterministic avatar hash based on senderId
  const h = hashCode(props.message.senderId)
  const idx = ((h % 5) + 5) % 5
  return `/avatars/avatar${(idx + 1)}.svg`
})

const timeStr = computed(() => {
  if (!props.message.timestamp) return ''
  const d = new Date(props.message.timestamp)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
})

function hashCode(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    const char = s.charCodeAt(i)
    h = ((h << 5) - h) + char
    h |= 0
  }
  return h
}
</script>

<template>
  <!-- System message -->
  <div v-if="isSystem" class="msg-wrapper system">
    <div class="system-bubble">{{ message.text }}</div>
  </div>

  <!-- Normal message -->
  <div v-else class="msg-wrapper" :class="isOwn ? 'own' : 'other'">
    <img v-if="!isOwn" class="avatar" :src="avatarSrc" :alt="message.senderName" />
    <div class="message-content">
      <div v-if="!isOwn" class="sender-name">{{ message.senderName }}</div>
      <div class="message-bubble" :class="isOwn ? 'bubble-own' : 'bubble-other'">{{ message.text }}</div>
      <div class="message-time">{{ timeStr }}</div>
    </div>
    <img v-if="isOwn" class="avatar" :src="avatarSrc" :alt="message.senderName" />
  </div>
</template>

<style scoped>
.msg-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  max-width: 70%;
}

.msg-wrapper.own {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.msg-wrapper.other {
  align-self: flex-start;
}

/* System message */
.msg-wrapper.system {
  align-self: center;
  max-width: 80%;
}

.system-bubble {
  background: #e4e6eb;
  color: #65676b;
  padding: 6px 14px;
  border-radius: 12px;
  font-size: 0.8rem;
  text-align: center;
  font-style: italic;
}

/* Avatar */
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* Message content */
.message-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sender-name {
  font-size: 0.72rem;
  font-weight: 600;
  color: #667eea;
  margin-bottom: 2px;
}

.message-bubble {
  padding: 8px 12px;
  border-radius: 18px;
  position: relative;
  line-height: 1.4;
  word-break: break-word;
  white-space: pre-wrap;
}

.bubble-other {
  background: white;
  color: #1a1a1a;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.bubble-own {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.bubble-own .sender-name {
  color: rgba(255, 255, 255, 0.75);
  text-align: right;
}

.message-time {
  font-size: 0.65rem;
  opacity: 0.6;
  text-align: right;
  padding: 0 4px;
}
</style>
