<script setup lang="ts">
import type { Message } from '@/types'
import ChatMessage from './ChatMessage.vue'
import { useAutoScroll } from '@/composables/useAutoScroll'
import { computed } from 'vue'

const props = defineProps<{
  messages: Message[]
  currentUserId: string
  latestMsgId?: string
}>()

const latestMsgKey = computed(() => (props.latestMsgId ?? '') + props.messages.length)
const { containerRef } = useAutoScroll(latestMsgKey)
</script>

<template>
  <div class="chat-window" ref="containerRef">
    <div class="messages-container">
      <transition-group name="message" tag="div" class="msg-group">
        <ChatMessage
          v-for="msg in messages"
          :key="msg.id"
          :message="msg"
          :current-user-id="currentUserId"
        />
      </transition-group>
    </div>
  </div>
</template>

<style scoped>
.chat-window {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f0f2f5;
  scroll-behavior: smooth;
}

.messages-container {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  gap: 4px;
}

.msg-group {
  display: flex;
  flex-direction: column;
}

/* Message slide-in animation */
.message-enter-active {
  transition: all 0.35s ease-out;
}

.message-leave-active {
  transition: all 0.2s ease-in;
}

.message-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.message-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
