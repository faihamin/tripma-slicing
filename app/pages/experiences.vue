<script setup lang="ts">
const experiences = [
  { name: 'Nihon Kimono', desc: 'Wear the national dress of Japan around the city', price: 89, img: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=600&q=80' },
  { name: 'TeamLab Borderless', desc: 'A modern sensory experience of light and sound', price: 39, img: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80' },
]
</script>

<template>
  <div class="page">
    <AppHeader />
    <main class="wrap">
      <h1>Experiences</h1>
      <p class="lead">Authentic cultural experiences available exclusively to Tripma users.</p>
      <div class="grid">
        <div v-for="e in experiences" :key="e.name" class="card">
          <img :src="e.img" :alt="e.name" />
          <div class="info">
            <div class="top">
              <strong>{{ e.name }}</strong>
              <span>${{ e.price }}</span>
            </div>
            <p>{{ e.desc }}</p>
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