import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface AuthUser {
  email: string
  name: string
}

export interface SavedTrip {
  airline?: string
  from: string
  to: string
  departDate: string
  returnDate?: string
  seatDepart?: string
  seatArrive?: string
  price: number
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const showLoginModal = ref(false)
  const trips = ref<SavedTrip[]>([])

  if (import.meta.client) {
    try {
      const saved = localStorage.getItem('tripma-auth')
      if (saved) {
        user.value = JSON.parse(saved)
        if (user.value?.email) {
          const savedTrips = localStorage.getItem(`tripma-trips-${user.value.email}`)
          trips.value = savedTrips ? JSON.parse(savedTrips) : []
        }
      }
    } catch {}
  }

  const isLoggedIn = computed(() => !!user.value)

  function login(email: string, name?: string) {
    user.value = { email, name: name || email.split('@')[0] || 'Traveler' }
    if (import.meta.client) {
      localStorage.setItem('tripma-auth', JSON.stringify(user.value))
      try {
        const savedTrips = localStorage.getItem(`tripma-trips-${email}`)
        trips.value = savedTrips ? JSON.parse(savedTrips) : []
      } catch {
        trips.value = []
      }
    }
    showLoginModal.value = false
  }

  function saveTrip(trip: SavedTrip) {
    trips.value = [...trips.value, trip]
    if (import.meta.client && user.value) {
      localStorage.setItem(`tripma-trips-${user.value.email}`, JSON.stringify(trips.value))
    }
  }

  function logout() {
    user.value = null
    trips.value = []
    if (import.meta.client) localStorage.removeItem('tripma-auth')
  }

  function openLoginModal() {
    showLoginModal.value = true
  }

  function closeLoginModal() {
    showLoginModal.value = false
  }

  return {
    user,
    isLoggedIn,
    showLoginModal,
    trips,
    login,
    logout,
    saveTrip,
    openLoginModal,
    closeLoginModal,
  }
})