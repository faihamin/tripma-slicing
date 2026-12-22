<template>
  <section class="px-[5%] py-12">
    <div class="mb-6 flex items-center justify-between">
      <h2 class="text-[1.5rem] font-semibold text-text">Explore unique <span class="text-[#2bb673]">places to stay</span></h2>
      <a href="#" class="text-[0.9rem] text-muted no-underline">All →</a>
    </div>

    <div class="grid grid-cols-[repeat(3,1fr)] gap-5">
      <article class="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div class="h-[220px] bg-[#d9dbe9] bg-cover bg-center bg-[url('/images/cover/places-maldives.webp')]"></div>
        <div class="px-4 py-3">
          <h3 class="mb-1 text-[0.9rem] font-semibold text-text">Stay among the atolls in <span class="text-[#2bb673]">Maldives</span></h3>
          <p class="text-[0.75rem] leading-normal text-muted">From the 2nd century AD, the islands were known as the 'Money Isles' due to the abundance of cowry shells, a currency of the early ages.</p>
        </div>
      </article>

      <article class="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div class="h-[220px] bg-[#d9dbe9] bg-cover bg-center bg-[url('/images/cover/places-morocco.webp')]"></div>
        <div class="px-4 py-3">
          <h3 class="mb-1 text-[0.9rem] font-semibold text-text">Experience the Ourika Valley in <span class="text-[#2bb673]">Morocco</span></h3>
          <p class="text-[0.75rem] leading-normal text-muted">Morocco's Hispano-Moorish architecture blends influences from Berber culture, Spain, and contemporary artistic currents in the Middle East.</p>
        </div>
      </article>

      <article class="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div class="h-[220px] bg-[#d9dbe9] bg-cover bg-center bg-[url('/images/cover/places-mongolia.webp')]"></div>
        <div class="px-4 py-3">
          <h3 class="mb-1 text-[0.9rem] font-semibold text-text">Live traditionally in <span class="text-[#2bb673]">Mongolia</span></h3>
          <p class="text-[0.75rem] leading-normal text-muted">Traditional Mongolian yurts consists of an angled latticework of wood or bamboo for walls, ribs, and a wheel.</p>
        </div>
      </article>
    </div>

    <div class="mt-8 flex justify-center">
      <button class="cursor-pointer rounded-lg border-none bg-primary px-6 py-3 text-[0.85rem] font-semibold text-white">Explore more stays</button>
    </div>
  </section>
</template>
