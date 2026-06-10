<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  login: [username: string]
}>()

const username = ref('')
const error = ref('')

const handleSubmit = () => {
  const trimmed = username.value.trim()
  if (!trimmed) {
    error.value = 'Please enter a username'
    return
  }
  if (trimmed.length > 20) {
    error.value = 'Username must be 20 characters or less'
    return
  }
  emit('login', trimmed)
}
</script>

<template>
  <div class="login-screen">
    <div class="login-card">
      <div class="login-logo">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="30" fill="url(#grad1)" />
          <text x="32" y="40" text-anchor="middle" fill="white" font-size="28" font-weight="bold">Chat</text>
          <defs>
            <linearGradient id="grad1" x1="0" y1="0" x2="64" y2="64">
              <stop offset="0%" stop-color="#667eea" />
              <stop offset="100%" stop-color="#764ba2" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <h1 class="login-title">Welcome to Chat</h1>
      <p class="login-subtitle">Enter your username to join the conversation</p>
      <form class="login-form" @submit.prevent="handleSubmit">
        <input
          v-model="username"
          type="text"
          placeholder="Your username"
          maxlength="20"
          class="login-input"
          autofocus
        />
        <p v-if="error" class="login-error">{{ error }}</p>
        <button type="submit" class="login-btn">Join Chat</button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-screen {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  background: white;
  border-radius: 16px;
  padding: 48px 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  animation: cardSlideIn 0.5s ease-out;
}

@keyframes cardSlideIn {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-logo {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.login-title {
  text-align: center;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px;
}

.login-subtitle {
  text-align: center;
  color: #6b7280;
  font-size: 0.9rem;
  margin: 0 0 32px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-input {
  padding: 14px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.login-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.15);
}

.login-error {
  color: #ef4444;
  font-size: 0.85rem;
  margin: 0;
  text-align: center;
}

.login-btn {
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
}

.login-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.login-btn:active {
  transform: translateY(0);
}
</style>
