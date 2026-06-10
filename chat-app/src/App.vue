<script setup lang="ts">
import { ref } from 'vue'
import LoginScreen from './components/LoginScreen.vue'
import ChatApp from './components/ChatApp.vue'

const isLoggedIn = ref(false)
const userId = ref('')
const username = ref('')

function handleLogin(name: string) {
  username.value = name
  userId.value = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  isLoggedIn.value = true
}

function handleLogout() {
  isLoggedIn.value = false
  username.value = ''
  userId.value = ''
}
</script>

<template>
  <div class="app-root">
    <LoginScreen v-if="!isLoggedIn" @login="handleLogin" />
    <ChatApp v-else :user-id="userId" :username="username" @logout="handleLogout" />
  </div>
</template>

<style scoped>
.app-root {
  height: 100vh;
}
</style>
