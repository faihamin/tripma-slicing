<script setup lang="ts">
const packages = [
  { name: 'Tokyo Explorer', desc: 'Flight + 4 nights hotel + city pass', price: 899 },
  { name: 'Osaka Food Tour', desc: 'Flight + 3 nights hotel + guided food tour', price: 749 },
  { name: 'Kyoto Cultural', desc: 'Flight + 5 nights ryokan + temple pass', price: 1099 },
]
</script>

<template>
  <div class="page">
    <AppHeader />
    <main class="wrap">
      <h1>Packages</h1>
      <p class="lead">Bundle flight + hotel + experience and save more.</p>
      <div class="grid">
        <div v-for="p in packages" :key="p.name" class="card">
          <strong>{{ p.name }}</strong>
          <span>${{ p.price }}</span>
          <p>{{ p.desc }}</p>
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
.card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px; font-size: 0.8rem; }
.card span { color: var(--color-primary); font-weight: 600; }
.card p { font-size: 0.7rem; color: var(--color-muted); margin: 0; }
</style>