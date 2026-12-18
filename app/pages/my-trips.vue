<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()

const trips = computed(() => {
  if (!auth.isLoggedIn) return []
  return auth.trips
})

function openLogin() {
  auth.openLoginModal()
}
</script>

<template>
  <div class="my-trips">
    <AppHeader />

    <main class="wrap">
      <h1>My trips</h1>

      <!-- Belum login: halaman tetap ada, data kosong -->
      <div v-if="!auth.isLoggedIn" class="empty-state">
        <p>Belum ada data trip. Silakan login untuk melihat trip Anda.</p>
        <button class="btn btn--primary" @click="openLogin">Sign in</button>
      </div>

      <!-- Sudah login tapi belum ada trip -->
      <p v-else-if="!trips.length" class="empty">
        Belum ada trip. <NuxtLink to="/flights">Cari penerbangan</NuxtLink>
      </p>

      <!-- Sudah login dan ada trip -->
      <div v-else>
        <div v-for="(t, i) in trips" :key="i" class="trip-card">
          <strong>{{ t.from }} → {{ t.to }}</strong>
          <span>{{ t.departDate }}<template v-if="t.returnDate"> – {{ t.returnDate }}</template></span>
          <span>{{ t.airline || 'Flight' }}<template v-if="t.seatDepart"> · Seat {{ t.seatDepart }}</template><template v-if="t.seatArrive"> / {{ t.seatArrive }}</template></span>
          <span class="price">${{ t.price.toLocaleString() }}</span>
        </div>
      </div>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.my-trips { background: #fff; }
.wrap { max-width: 900px; margin: 0 auto; padding: 2rem 5% 4rem; }
h1 { font-size: 1.25rem; font-weight: 700; margin-bottom: 1.5rem; color: var(--color-primary); }
.empty { font-size: 0.8rem; color: var(--color-muted); }
.empty a { color: var(--color-primary); }
.empty-state {
  border: 1px dashed #cbd2e9;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
  font-size: 0.8rem;
  color: var(--color-muted);
}
.empty-state p { margin-bottom: 1rem; }
.trip-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 14px 16px;
  margin-bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.78rem;
}
.price { color: var(--color-primary); font-weight: 600; }
.btn { padding: 10px 18px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
.btn--primary { background: var(--color-primary); border: 1px solid var(--color-primary); color: #fff; }
.btn--primary:hover { background: #4b44c9; }
</style>