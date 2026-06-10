<script setup lang="ts">
import type { User } from '../types/index';

defineProps<{
  onlineUsers: User[];
  isConnected: boolean;
}>();
</script>

<template>
  <header class="chat-header header-gradient">
    <div class="chat-header-left">
      <h2>💬 Real-time Chat</h2>
    </div>
    <div style="display: flex; align-items: center; gap: 16px;">
      <span class="online-count">{{ onlineUsers.length }} online</span>
      <span class="connection-badge">
        <span class="status-dot" :class="isConnected ? 'connected' : 'disconnected'"></span>
        {{ isConnected ? 'Connected' : 'Disconnected' }}
      </span>
    </div>
  </header>
</template>
