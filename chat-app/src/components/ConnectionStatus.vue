<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'

const props = defineProps<{
  connected: boolean
}>()

const showIndicator = ref(false)
const indicatorText = ref('Connecting...')

watch(() => props.connected, (connected) => {
  indicatorText.value = connected ? 'Online' : 'Disconnected'
}, { immediate: true })

onMounted(() => {
  showIndicator.value = true
  indicatorText.value = props.connected ? 'Online' : 'Connecting...'
})
</script>

<template>
  <div class="connection-status" :class="{ show: showIndicator }">
    <span class="status-dot" :class="{ connected }" />
    <span class="status-text">{{ indicatorText }}</span>
  </div>
</template>

<style scoped>
.connection-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: #f9fafb;
  border-radius: 20px;
  opacity: 0;
  transform: translateY(8px);
  transition: all 0.3s ease;
}

.connection-status.show {
  opacity: 1;
  transform: translateY(0);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f59e0b;
  transition: background-color 0.3s ease;
  flex-shrink: 0;
}

.status-dot.connected {
  background: #10b981;
}

.status-text {
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  white-space: nowrap;
}
</style>
