<script setup lang="ts">
import { airApi } from '~/composables/useAirApi'

// booking 435 = contoh yang punya data bagasi
const { data: bags } = useAsyncData('bags', () => airApi.baggage(435), { default: () => [] })
const { data: programs } = useAsyncData('programs', () => airApi.programs(), { default: () => [] })
</script>

<template>
  <section class="extras">
    <h3>Baggage <small>(contoh data)</small></h3>
    <p v-for="b in bags" :key="b.id">
      {{ b.tracking_number }} · berat {{ b.weight }} · ukuran {{ b.dimensions }}
    </p>
    <p v-if="!bags.length">Belum ada data bagasi.</p>

    <h3>Frequent flyer programs <small>(contoh data)</small></h3>
    <p v-for="p in programs.slice(0, 3)" :key="p.id">
      {{ p.program_name }} · {{ p.airline?.name }} · {{ p.points_balance }} poin
    </p>
    <p v-if="!programs.length">Belum ada data program.</p>
  </section>
</template>

<style scoped>
.extras { margin: 24px 0; font-size: 0.75rem; color: #27273f; }
.extras h3 { color: #605dec; font-size: 0.95rem; margin: 16px 0 8px; }
.extras small { color: #7c8db0; font-weight: 400; }
.extras p { margin-bottom: 6px; }
</style>