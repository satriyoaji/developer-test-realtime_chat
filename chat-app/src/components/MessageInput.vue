<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  userId: string
  username: string
}>()

const emit = defineEmits<{
  'send-message': [message: { id: string; senderId: string; senderName: string; text: string }]
  typing: [isTyping: boolean]
}>()

const text = ref('')
let debounceTimer: ReturnType<typeof setTimeout> | null = null

function send() {
  const trimmed = text.value.trim()
  if (!trimmed) return
  emit('send-message', {
    id: crypto.randomUUID(),
    senderId: props.userId,
    senderName: props.username,
    text: trimmed,
  })
  text.value = ''
}

function onInput() {
  emit('typing', true)
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    emit('typing', false)
  }, 2000)
}
</script>

<template>
  <div class="input-bar">
    <div class="input-wrapper">
      <input
        v-model="text"
        type="text"
        placeholder="Type a message..."
        class="input-field"
        @keyup.enter="send"
        @input="onInput"
      />
      <button
        class="send-btn"
        :disabled="!text.trim()"
        @click="send"
        :class="{ active: text.trim() }"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.input-bar {
  padding: 12px 20px;
  background: white;
  border-top: 1px solid #e5e7eb;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.03);
}

.input-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 800px;
  margin: 0 auto;
}

.input-field {
  flex: 1;
  padding: 12px 18px;
  border: 2px solid #e5e7eb;
  border-radius: 24px;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  font-family: inherit;
}

.input-field:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.send-btn {
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  background: #e5e7eb;
  color: #9ca3af;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  background: #667eea;
  color: white;
}

.send-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.send-btn:disabled {
  cursor: not-allowed;
}
</style>
