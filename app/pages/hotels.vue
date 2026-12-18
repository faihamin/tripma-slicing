<script setup lang="ts">
const hotels = [
  { name: 'Ryokan In Japan', desc: 'Enjoy views of the garden from your room', price: 429, img: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80' },
  { name: 'Beside SASA', desc: 'Japanese ryokan with private onsen bath', price: 529, img: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80' },
  { name: 'HOTEL THE FLAG 大阪心斎橋', desc: 'Modern hotel in the heart of Osaka', price: 139, img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80' },
  { name: '9 Hours Shinjuku', desc: 'A convenient capsule hotel at Shinjuku station', price: 59, img: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80' },
]
</script>

<template>
  <div class="page">
    <AppHeader />
    <main class="wrap">
      <h1>Hotels</h1>
      <p class="lead">Tripma partners with thousands of hotels to get you the best deal.</p>
      <div class="grid">
        <div v-for="h in hotels" :key="h.name" class="card">
          <img :src="h.img" :alt="h.name" />
          <div class="info">
            <div class="top">
              <strong>{{ h.name }}</strong>
              <span>${{ h.price }}</span>
            </div>
            <p>{{ h.desc }}</p>
          </div>
        </div>
      </div>
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.page { background: #fff; }
.wrap { max-width: 1100px; margin: 0 auto; padding: 2rem 5% 4rem; }
h1 { font-size: 1.25rem; font-weight: 700; color: var(--color-primary); margin-bottom: 6px; }
.lead { font-size: 0.78rem; color: var(--color-muted); margin-bottom: 1.5rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1.25rem; }
.card { border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
.card img { width: 100%; height: 140px; object-fit: cover; display: block; }
.info { padding: 10px 12px; }
.top { display: flex; justify-content: space-between; font-size: 0.78rem; margin-bottom: 4px; }
.info p { font-size: 0.68rem; color: var(--color-muted); margin: 0; }
</style>