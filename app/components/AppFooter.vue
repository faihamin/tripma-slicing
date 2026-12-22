<script setup lang="ts">
const about = ['About Tripma', 'How it works', 'Careers', 'Press', 'Blog', 'Forum']
const partners = [
  'Partnership programs', 'Affiliate program', 'Connectivity partners',
  'Promotions and events', 'Integrations', 'Community', 'Loyalty program'
]
const support = ['Help Center', 'Contact us', 'Privacy policy', 'Terms of service', 'Trust and safety', 'Accessibility']
</script>

<template>
  <footer class="border-t border-[#e5e7eb] bg-white px-[5%] pt-12 pb-6">
    <div class="mx-auto max-w-[1200px]">
      <div class="mb-10 grid grid-cols-[1.2fr_repeat(4,1fr)] gap-8 max-[901px]:grid-cols-[1fr_1fr]">
        <div>
          <h3 class="text-[1.1rem] font-extrabold text-primary">Tripma</h3>
        </div>

        <div class="flex flex-col gap-2">
          <h4 class="mb-1 text-[0.75rem] font-bold text-[#27273f]">About</h4>
          <a v-for="i in about" :key="i" class="text-[0.7rem] text-[#6e7491] no-underline hover:text-primary" href="#">{{ i }}</a>
        </div>

        <div class="flex flex-col gap-2">
          <h4 class="mb-1 text-[0.75rem] font-bold text-[#27273f]">Partner with us</h4>
          <a v-for="i in partners" :key="i" class="text-[0.7rem] text-[#6e7491] no-underline hover:text-primary" href="#">{{ i }}</a>
        </div>

        <div class="flex flex-col gap-2">
          <h4 class="mb-1 text-[0.75rem] font-bold text-[#27273f]">Support</h4>
          <a v-for="i in support" :key="i" class="text-[0.7rem] text-[#6e7491] no-underline hover:text-primary" href="#">{{ i }}</a>
        </div>

        <div class="flex flex-col gap-2">
          <h4 class="mb-1 text-[0.75rem] font-bold text-[#27273f]">Get the app</h4>
          <a class="text-[0.7rem] text-[#6e7491] no-underline hover:text-primary" href="#">Tripma for Android</a>
          <a class="text-[0.7rem] text-[#6e7491] no-underline hover:text-primary" href="#">Tripma for iOS</a>
          <a class="text-[0.7rem] text-[#6e7491] no-underline hover:text-primary" href="#">Mobile site</a>
          <div class="mt-1.5 flex flex-col gap-2">
            <a class="text-[0.7rem] text-[#6e7491] no-underline hover:text-primary" href="#">
              <img src="/images/badges/app-store-badge.webp" alt="Download on the App Store" class="block h-8 w-auto" />
            </a>
            <a class="text-[0.7rem] text-[#6e7491] no-underline hover:text-primary" href="#">
              <img src="/images/badges/google-play-badge.webp" alt="Get it on Google Play" class="block h-8 w-auto" />
            </a>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between border-t border-[#e5e7eb] pt-5">
        <div class="flex items-center gap-4">
  <a href="#" aria-label="Twitter">
    <img src="/images/icons/icon-twitter.webp" alt="Twitter" class="block h-5 w-5 object-contain contrast-150" />
  </a>

  <a href="#" aria-label="Instagram">
    <img src="/images/icons/icon-instagram.webp" alt="Instagram" class="block h-5 w-5 object-contain contrast-150" />
  </a>

  <a href="#" aria-label="Facebook">
    <img src="/images/icons/icon-facebook.webp" alt="Facebook" class="block h-5 w-5 object-contain contrast-150" />
  </a>
</div>
        <span class="text-[0.7rem] text-[#6e7491]">© 2020 Tripma incorporated</span>
      </div>
    </div>
  </footer>
</template>
