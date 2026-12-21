
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface AuthUser {
  name: string
  email: string
  avatar?: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const showLoginModal = ref(false)

  // Mengambil data login dari localStorage
  if (import.meta.client) {
    const savedUser = localStorage.getItem('tripma-user')

    if (savedUser) {
      try {
        user.value = JSON.parse(savedUser)
      } catch {
        localStorage.removeItem('tripma-user')
      }
    }
  }

  const isLoggedIn = computed(() => !!user.value)

  function openLoginModal() {
    showLoginModal.value = true
  }

  function closeLoginModal() {
    showLoginModal.value = false
  }

  function login(email: string, avatar?: string) {
    const currentUser = {
      name: email.split('@')[0] || email,
      email,
      avatar: avatar || user.value?.avatar
    }

    user.value = currentUser

    if (import.meta.client) {
      localStorage.setItem(
        'tripma-user',
        JSON.stringify(currentUser)
      )
    }
  }

  function logout() {
    user.value = null

    if (import.meta.client) {
      localStorage.removeItem('tripma-user')
    }
  }

  function updateAvatar(avatar: string) {
    if (!user.value) return

    user.value.avatar = avatar

    if (import.meta.client) {
      localStorage.setItem(
        'tripma-user',
        JSON.stringify(user.value)
      )
    }
  }

  return {
    user,
    showLoginModal,
    isLoggedIn,
    openLoginModal,
    closeLoginModal,
    login,
    logout,
    updateAvatar
  }
})
