<script setup lang="ts">
import { computed } from 'vue';
import type { ChatMessage } from '@/types/index';

const props = defineProps<{
  message: ChatMessage;
  currentUserId: string;
}>();

const isOwn = computed(() => props.message.senderId === props.currentUserId);
const isSys = computed(() => props.message.isSystem);

const formattedTime = computed(() => {
  if (!props.message.timestamp) return '';
  const d = new Date(props.message.timestamp);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
});

const messageClass = computed(() => ({
  message: true,
  'message-own': isOwn.value,
  'message-received': !isOwn.value,
  'message-system': isSys.value,
}));

// Generate consistent avatar based on sender name
const avatarUrl = computed(() => {
  const colors = ['#00a884', '#e74c3c', '#3498db', '#9b59b6', '#e67e22', '#1abc9c', '#f39c12', '#2ecc71'];
  const name = props.message.senderName || '?';
  const hue = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length;
  const initial = name.charAt(0).toUpperCase();
  return { color: colors[hue], initial };
});
</script>

<template>
  <div class="message-row" :class="messageClass">
    <div v-if="isSys" class="system-bubble">
      <span>{{ message.text }}</span>
    </div>
    <template v-else>
      <div v-if="!isOwn" class="avatar-circle" :style="{ background: avatarUrl.color }">
        {{ avatarUrl.initial }}
      </div>
      <div class="bubble" :class="{ 'bubble-own': isOwn }">
        <div v-if="!isOwn" class="bubble-header">
          <span class="sender-name">{{ message.senderName }}</span>
        </div>
        <div class="bubble-text">{{ message.text }}</div>
        <div class="bubble-footer">
          <span class="time">{{ formattedTime }}</span>
        </div>
      </div>
      <div v-if="isOwn" class="avatar-circle own-avatar" :style="{ background: avatarUrl.color }">
        {{ avatarUrl.initial }}
      </div>
    </template>
  </div>
</template>

<style scoped>
.message-row {
  display: flex;
  align-items: flex-end;
  margin-bottom: 4px;
  padding: 0 16px;
  animation: slideInUp 0.3s ease-out;
}

@keyframes slideInUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

.message-own {
  flex-direction: row-reverse;
}

.system-bubble {
  margin: 8px 16px;
  padding: 6px 16px;
  background: rgba(0, 0, 0, 0.06);
  border-radius: 20px;
  font-size: 13px;
  color: #555;
  text-align: center;
  animation: fadeIn 0.3s ease-out;
}

.system-bubble span {
  display: inline;
}

.avatar-circle {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
  margin: 0 8px;
  animation: popIn 0.3s ease-out;
}

@keyframes popIn {
  from { transform: scale(0); }
  to   { transform: scale(1); }
}

.bubble {
  max-width: 65%;
  border-radius: var(--radius-lg, 12px);
  padding: 8px 10px 2px 12px;
  background: var(--bubble-received, #fff);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.08));
  position: relative;
}

.bubble-own {
  background: var(--bubble-sent, #d9fdd3);
  border-radius: var(--radius-lg, 12px);
}

.bubble-header {
  font-size: 12px;
  font-weight: 600;
  color: #00a884;
  margin-bottom: 2px;
}

.bubble-text {
  font-size: 14.5px;
  line-height: 1.45;
  word-wrap: break-word;
  white-space: pre-wrap;
  color: #111;
}

.bubble-footer {
  text-align: right;
  margin-top: 2px;
}

.time {
  font-size: 11px;
  color: var(--text-secondary, #8a9ba5);
}
</style>
