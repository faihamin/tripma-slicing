<template>
  <section class="px-[5%] py-12">
    <div class="mb-6 flex items-center justify-between">
      <h2 class="text-[1.5rem] font-semibold text-text">Find your next adventure with these <span class="text-primary">flight deals</span></h2>
      <a href="#" class="text-[0.9rem] text-muted no-underline">All →</a>
    </div>

    <div class="grid grid-cols-[repeat(3,1fr)] gap-5">
      <article class="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div class="h-[220px] bg-[#d9dbe9] bg-cover bg-center bg-[url('/images/cover/deals-shanghai.webp')]"></div>
        <div class="px-4 py-3">
          <div class="mb-1 flex items-center justify-between">
            <h3 class="text-[0.9rem] font-semibold text-text">The Bund, <span class="text-primary">Shanghai</span></h3>
            <strong class="text-[0.9rem] text-text">$598</strong>
          </div>
          <p class="text-[0.75rem] leading-normal text-muted">China's most international city</p>
        </div>
      </article>

      <article class="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div class="h-[220px] bg-[#d9dbe9] bg-cover bg-center bg-[url('/images/cover/deals-sydney.webp')]"></div>
        <div class="px-4 py-3">
          <div class="mb-1 flex items-center justify-between">
            <h3 class="text-[0.9rem] font-semibold text-text">Sydney Opera House, <span class="text-primary">Sydney</span></h3>
            <strong class="text-[0.9rem] text-text">$981</strong>
          </div>
          <p class="text-[0.75rem] leading-normal text-muted">Take a stroll along the famous harbor</p>
        </div>
      </article>

      <article class="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div class="h-[220px] bg-[#d9dbe9] bg-cover bg-center bg-[url('/images/cover/deals-kyoto.webp')]"></div>
        <div class="px-4 py-3">
          <div class="mb-1 flex items-center justify-between">
            <h3 class="text-[0.9rem] font-semibold text-text">Kōdaiji Temple, <span class="text-primary">Kyoto</span></h3>
            <strong class="text-[0.9rem] text-text">$633</strong>
          </div>
          <p class="text-[0.75rem] leading-normal text-muted">Step back in time in the Gion district</p>
        </div>
      </article>

      <article class="col-span-full overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div class="h-[260px] bg-[#d9dbe9] bg-cover bg-center bg-[url('/images/cover/deals-kenya.webp')]"></div>
        <div class="px-4 py-3">
          <div class="mb-1 flex items-center justify-between">
            <h3 class="text-[0.9rem] font-semibold text-text">Tsavo East National Park, <span class="text-primary">Kenya</span></h3>
            <strong class="text-[0.9rem] text-text">$1,248</strong>
          </div>
          <p class="text-[0.75rem] leading-normal text-muted">Named after the Tsavo River, and opened in April 1984, Tsavo East National Park is one of the oldest parks in Kenya. It is located in the semi-arid Taru Desert.</p>
        </div>
      </article>
    </div>
  </section>
</template>
