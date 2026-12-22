<script setup lang="ts">
import { airApi } from '~/composables/useAirApi'

// booking 435 = contoh yang punya data bagasi
const { data: bags } = useAsyncData('bags', () => airApi.baggage(435), { default: () => [] })
const { data: programs } = useAsyncData('programs', () => airApi.programs(), { default: () => [] })
</script>

<template>
  <section class="my-6 text-[0.75rem] text-[#27273f]">
    <h3 class="mt-4 mb-2 text-[0.95rem] text-primary">Baggage <small class="font-normal text-[#7c8db0]">(contoh data)</small></h3>
    <p class="mb-1.5" v-for="b in bags" :key="b.id">
      {{ b.tracking_number }} · berat {{ b.weight }} · ukuran {{ b.dimensions }}
    </p>
    <p class="mb-1.5" v-if="!bags.length">Belum ada data bagasi.</p>

    <h3 class="mt-4 mb-2 text-[0.95rem] text-primary">Frequent flyer programs <small class="font-normal text-[#7c8db0]">(contoh data)</small></h3>
    <p class="mb-1.5" v-for="p in programs.slice(0, 3)" :key="p.id">
      {{ p.program_name }} · {{ p.airline?.name }} · {{ p.points_balance }} poin
    </p>
    <p class="mb-1.5" v-if="!programs.length">Belum ada data program.</p>
  </section>
</template>
