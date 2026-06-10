<script setup lang="ts">
import type { User } from '@/types'

const props = defineProps<{
  users: User[]
  typingUsers: Set<string>
  currentUserId: string
}>()

function getUserColor(userId: string): string {
  let hash = 0
  for (let i = 0; i < userId.length; i++) {
    hash = ((hash << 5) - hash) + userId.charCodeAt(i)
    hash |= 0
  }
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#F7DC6F', '#82E0AA']
  return colors[Math.abs(hash) % colors.length]
}
</script>

<template>
  <div class="user-list-panel">
    <div class="panel-header">
      <h3>Online Users</h3>
      <span class="user-count">{{ users.length }}</span>
    </div>
    <div class="users-grid">
      <div
        v-for="user in users"
        :key="user.id"
        class="user-chip"
        :class="{ 'is-you': user.id === currentUserId }"
      >
        <div class="user-avatar" :style="{ background: getUserColor(user.id) }">
          {{ user.username.charAt(0).toUpperCase() }}
        </div>
        <span class="user-name">{{ user.username }}{{ user.id === currentUserId ? ' (You)' : '' }}</span>
        <span class="user-status" :class="{ typing: typingUsers.has(user.id) }"></span>
      </div>
      <div v-if="users.length === 0" class="no-users">
        <p>No one else online yet.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.user-list-panel {
  background: white;
  border-left: 1px solid #e5e7eb;
  padding: 16px;
  overflow-y: auto;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.panel-header h3 {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.user-count {
  background: #667eea;
  color: white;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 12px;
}

.users-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  transition: background-color 0.2s;
}

.user-chip:hover {
  background: #f9fafb;
}

.user-chip.is-you {
  background: #f0f4ff;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}

.user-name {
  flex: 1;
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}

.user-status {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
}

.user-status.typing {
  background: #f59e0b;
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.3); }
}

.no-users {
  text-align: center;
  color: #9ca3af;
  font-size: 13px;
  padding: 20px 0;
}
</style>
