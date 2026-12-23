<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
const route = useRoute()

const showPromo = ref(true)
const modalMode = ref<'signin' | 'signup'>('signin')
const showUserMenu = ref(false)

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const agreeTerms = ref(false)
const dealAlerts = ref(false)
const error = ref('')

const selectedPhoto = ref<string | null>(null)

const showModal = computed({
  get: () => auth.showLoginModal,
  set: (v) => (auth.showLoginModal = v)
})

const avatarUrl = computed(() => {
  if (auth.user?.avatar) {
    return auth.user.avatar
  }

  const name = auth.user?.name || auth.user?.email || 'User'

  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=605dec&color=fff&size=64`
})

function handlePhotoChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    error.value = 'File harus berupa gambar.'
    input.value = ''
    return
  }

  if (file.size > 2 * 1024 * 1024) {
    error.value = 'Ukuran foto maksimal 2 MB.'
    input.value = ''
    return
  }

  const reader = new FileReader()

  reader.onload = () => {
    selectedPhoto.value = reader.result as string
    error.value = ''
  }

  reader.onerror = () => {
    error.value = 'Gagal membaca foto.'
  }

  reader.readAsDataURL(file)
}

function openModal(mode: 'signin' | 'signup') {
  modalMode.value = mode
  error.value = ''
  selectedPhoto.value = null
  agreeTerms.value = false
  dealAlerts.value = false
  auth.openLoginModal()
}

function closeModal() {
  error.value = ''
  selectedPhoto.value = null
  auth.closeLoginModal()
}

function submit() {
  error.value = ''

  if (!email.value.trim() || !password.value.trim()) {
    error.value = 'Email dan password wajib diisi.'
    return
  }

  if (!email.value.includes('@')) {
    error.value = 'Format email tidak valid.'
    return
  }

  if (modalMode.value === 'signup') {
    if (!agreeTerms.value) {
      error.value = 'Kamu harus menyetujui terms and conditions.'
      return
    }

    if (password.value.length < 8) {
      error.value = 'Password minimal 8 karakter.'
      return
    }
  }

  auth.login(
    email.value.trim(),
    selectedPhoto.value || undefined
  )

  email.value = ''
  password.value = ''
  selectedPhoto.value = null
  agreeTerms.value = false
  dealAlerts.value = false

  auth.closeLoginModal()

  const redirect = route.query.redirect as string

  if (redirect && redirect !== route.fullPath) {
    navigateTo(redirect)
  }
}

function logout() {
  showUserMenu.value = false
  auth.logout()
  navigateTo('/flights')
}
</script>

<template>
  <header>
    <div v-if="showPromo" class="flex justify-center items-center bg-(--color-promo) text-white text-[0.75rem] [padding:10px_16px] relative text-center">
      <p class="max-w-[720px] leading-[1.4]">
        Join Tripma today and save up to 20% on your flight
        using code TRAVEL at checkout.
        Promotion valid for new users only.
      </p>

      <button
        class="absolute right-[16px] bg-transparent border-0 text-white cursor-pointer text-[0.85rem]"
        @click="showPromo = false"
      >
        ✕
      </button>
    </div>

    <nav class="flex justify-between items-center [padding:14px_5%] bg-(--color-bg)">
      <span class="font-bold text-[1.25rem] text-primary no-underline [cursor:default] [user-select:none]">Tripma</span>

      <div class="flex items-center gap-[2rem]">
        <div class="flex gap-[1.75rem] items-center">
          <NuxtLink class="no-underline text-muted font-medium text-[0.8rem] hover:text-primary" to="/flights">Flights</NuxtLink>
          <span class="text-muted font-medium text-[0.8rem] [cursor:default] [user-select:none]">Hotels</span>
          <span class="text-muted font-medium text-[0.8rem] [cursor:default] [user-select:none]">Packages</span>
        </div>

        <div class="flex items-center gap-[12px] relative">
          <span class="text-muted font-medium text-[0.8rem] [cursor:default] [user-select:none]">My trips</span>

          <div v-if="auth.isLoggedIn" class="relative">
            <button
              class="border-0 bg-transparent p-[0] cursor-pointer flex items-center justify-center rounded-[50%]"
              @click="showUserMenu = !showUserMenu"
              aria-label="User menu"
            >
              <img
                :src="avatarUrl"
                :alt="auth.user?.name || 'User'"
                class="w-[36px] h-[36px] rounded-[50%] [object-fit:cover] block [box-shadow:0_0_0_1px_#e0e3ef]"
              />
            </button>

            <div
              v-if="showUserMenu"
              class="absolute right-[0] top-[42px] min-w-[180px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] [box-shadow:0_8px_24px_rgba(0,0,0,0.12)] p-[8px] z-[50]"
            >
              <div class="text-[0.68rem] text-[#6e7491] [padding:6px_8px] [border-bottom:1px_solid_#f0f1f7] mb-[4px] overflow-hidden [text-overflow:ellipsis] whitespace-nowrap">
                {{ auth.user?.email }}
              </div>

              <button
                class="block w-full text-left p-[8px] text-[0.75rem] no-underline bg-transparent border-0 rounded-[4px] cursor-pointer text-[#d6336c] hover:bg-[#f0f0ff] hover:text-[#605dec]"
                @click="logout"
              >
                Logout
              </button>
            </div>
          </div>

          <template v-else>
            <button
              class="border-0 cursor-pointer font-medium text-[0.8rem] bg-transparent text-muted [padding:8px_4px]"
              @click="openModal('signin')"
            >
              Sign in
            </button>

            <button
              class="[padding:8px_16px] border-0 cursor-pointer font-medium text-[0.8rem] bg-primary text-white"
              @click="openModal('signup')"
            >
              Sign up
            </button>
          </template>
        </div>
      </div>
    </nav>

    <div
      v-if="showModal"
      class="fixed [inset:0] bg-[rgba(0,0,0,0.45)] flex items-center justify-center z-[100] p-[1rem]"
      @click.self="closeModal"
    >
      <div class="bg-white rounded-[8px] max-w-[380px] w-full [padding:20px_22px_22px] relative [box-shadow:0_12px_36px_rgba(0,0,0,0.18)] max-h-[92vh] [overflow-y:auto] text-[#27273f]">
        <button
          class="absolute top-[14px] right-[16px] bg-transparent border-0 text-[1rem] cursor-pointer text-[#6e7491] leading-[1]"
          @click="closeModal"
        >
          ✕
        </button>

        <h2 class="text-[1.15rem] font-semibold [margin:0_0_10px] text-[#27273f]">
          {{
            modalMode === 'signup'
              ? 'Sign up for Tripma'
              : 'Sign in to Tripma'
          }}
        </h2>

        <p class="text-[0.78rem] text-[#6e7491] leading-[1.55] [margin:0_0_18px]">
          {{
            modalMode === 'signup'
              ? 'Tripma is totally free to use. Sign up using your email address or phone number below to get started.'
              : 'Welcome back. Sign in using your email address or phone number below.'
          }}
        </p>

        <form
          class="flex flex-col gap-[12px]"
          @submit.prevent="submit"
        >
          <input
            v-model="email"
            class="w-full [box-sizing:border-box] h-[38px] [padding:0_12px] border border-solid border-[#d7d9e6] rounded-[4px] bg-white text-[0.78rem] text-[#27273f] outline-none placeholder:text-[#9aa1b9] focus:border-[#605dec]"
            type="text"
            placeholder="Email or phone number"
            autocomplete="email"
          />

          <div class="relative">
            <input
              v-model="password"
              class="w-full [box-sizing:border-box] h-[38px] [padding:0_12px] border border-solid border-[#d7d9e6] rounded-[4px] bg-white text-[0.78rem] text-[#27273f] outline-none placeholder:text-[#9aa1b9] focus:border-[#605dec]"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Password"
              autocomplete="current-password"
            />
            <button
              type="button"
              class="absolute top-[0] right-[0] bottom-[0] m-[auto] h-[32px] w-[36px] flex items-center justify-center border-0 bg-transparent cursor-pointer"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              @click="showPassword = !showPassword"
            >
              <img :src="showPassword ? '/img/icons/eye-off.svg' : '/img/icons/eye.svg'" alt="" width="18" height="18" />
            </button>
          </div>

          <label class="flex flex-col gap-[8px] text-[0.78rem] text-[#6e7491]">
            <span>Foto profil (opsional)</span>

            <input class="text-[0.75rem] max-w-[100%]"
              type="file"
              accept="image/*"
              @change="handlePhotoChange"
            />

            <img
              v-if="selectedPhoto"
              :src="selectedPhoto"
              class="w-[64px] h-[64px] [object-fit:cover] border-2 border-solid border-[#605dec]"
              alt="Preview foto profil"
            />
          </label>

          <template v-if="modalMode === 'signup'">
            <label class="flex items-center gap-[8px] text-[0.7rem] text-[#6e7491] cursor-pointer m-[0]">
              <input class="[&[type='checkbox']]:w-[12px] [&[type='checkbox']]:h-[12px] [&[type='checkbox']]:m-[0] [&[type='checkbox']]:[accent-color:#605dec]"
                v-model="agreeTerms"
                type="checkbox"
              />

              <span>
                I agree to the
                <a class="text-[#605dec] [text-decoration:underline]" href="#">terms and conditions</a>
              </span>
            </label>

            <label class="flex items-center gap-[8px] text-[0.7rem] text-[#6e7491] cursor-pointer m-[0]">
              <input class="[&[type='checkbox']]:w-[12px] [&[type='checkbox']]:h-[12px] [&[type='checkbox']]:m-[0] [&[type='checkbox']]:[accent-color:#605dec]"
                v-model="dealAlerts"
                type="checkbox"
              />

              <span>Send me the latest deal alerts</span>
            </label>
          </template>

          <p
            v-if="error"
            class="text-[#d6336c] text-[0.72rem] m-[0]"
          >
            {{ error }}
          </p>

          <button
            type="submit"
            class="w-full h-[38px] bg-[#5c5ce6] text-white border-0 rounded-[4px] text-[0.8rem] font-semibold cursor-pointer mt-[4px] hover:bg-[#4b4ad6]"
          >
            {{
              modalMode === 'signup'
                ? 'Create account'
                : 'Sign in'
            }}
          </button>

          <div class="flex items-center gap-[12px] text-[0.72rem] text-[#6e7491] [margin:4px_0] before:[content:''] before:flex-1 before:h-[1px] before:bg-[#e0e3ef] after:[content:''] after:flex-1 after:h-[1px] after:bg-[#e0e3ef]">
            <span>or</span>
          </div>

          <button
            type="button"
            class="flex items-center w-full h-[38px] [padding:0_12px] border border-solid border-[#d7d9e6] rounded-[4px] bg-white text-[#605dec] text-[0.78rem] font-medium cursor-pointer relative [box-sizing:border-box] hover:border-[#605dec] hover:bg-[#f8f8ff]"
            @click="submit"
          >
            <span class="w-[65px] flex items-center [justify-content:flex-start] [flex-shrink:0] last:flex-1 last:text-center last:pr-[22px]"><img src="/img/icons/icon-google.svg" alt="" class="block size-4" /></span>
            <span class="last:flex-1 last:text-center last:pr-[22px]">Continue with Google</span>
          </button>

          <button
            type="button"
            class="flex items-center w-full h-[38px] [padding:0_12px] border border-solid border-[#d7d9e6] rounded-[4px] bg-white text-[#605dec] text-[0.78rem] font-medium cursor-pointer relative [box-sizing:border-box] hover:border-[#605dec] hover:bg-[#f8f8ff]"
            @click="submit"
          >
            <span class="w-[65px] flex items-center [justify-content:flex-start] [flex-shrink:0] last:flex-1 last:text-center last:pr-[22px]"><img src="/img/icons/icon-apple.svg" alt="" class="block size-4" /></span>
            <span class="last:flex-1 last:text-center last:pr-[22px]">Continue with Apple</span>
          </button>

          <button
            type="button"
            class="flex items-center w-full h-[38px] [padding:0_12px] border border-solid border-[#d7d9e6] rounded-[4px] bg-white text-[#605dec] text-[0.78rem] font-medium cursor-pointer relative [box-sizing:border-box] hover:border-[#605dec] hover:bg-[#f8f8ff]"
            @click="submit"
          >
            <span class="w-[65px] flex items-center [justify-content:flex-start] [flex-shrink:0] last:flex-1 last:text-center last:pr-[22px]"><img src="/img/icons/icon-facebook-color.svg" alt="" class="block size-4" /></span>
            <span class="last:flex-1 last:text-center last:pr-[22px]">Continue with Facebook</span>
          </button>
        </form>
      </div>
    </div>
  </header>
</template>