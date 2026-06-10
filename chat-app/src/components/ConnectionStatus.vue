<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps<{
  connected: boolean;
}>();

const pulsing = defineModel<boolean>('pulsing', { default: false });

const showIndicator = ref(false);
const indicatorText = ref('Connecting...');

watch(() => props.connected, (connected) => {
  if (connected) {
    indicatorText.value = 'Online';
  } else {
    indicatorText.value = 'Disconnected';
  }
});

onMounted(() => {
  showIndicator.value = true;
  indicatorText.value = props.connected ? 'Online' : 'Connecting...';
});
</script>

<template>
  <div class="connection-status" :class="{ 'show': showIndicator }">
    <span class="status-dot" :class="{ connected, pulsing }"></span>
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

.status-dot.pulsing {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.3); }
}

.status-text {
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  white-space: nowrap;
}
</style>
