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
const agreeTerms = ref(false)
const dealAlerts = ref(false)
const error = ref('')

const showModal = computed({
  get: () => auth.showLoginModal,
  set: (v) => (auth.showLoginModal = v),
})

const avatarUrl = computed(() => {
  const name = auth.user?.name || auth.user?.email || 'User'
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=605dec&color=fff&size=64`
})

function openModal(mode: 'signin' | 'signup') {
  modalMode.value = mode
  error.value = ''
  agreeTerms.value = false
  dealAlerts.value = false
  auth.openLoginModal()
}

function closeModal() {
  error.value = ''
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

  auth.login(email.value.trim())
  email.value = ''
  password.value = ''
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
    <div v-if="showPromo" class="promo">
      <p>
        Join Tripma today and save up to 20% on your flight using code TRAVEL at checkout.
        Promotion valid for new users only.
      </p>
      <button class="promo__close" @click="showPromo = false">✕</button>
    </div>

    <nav class="navbar">
      <NuxtLink to="/" class="navbar__logo">Tripma</NuxtLink>

      <div class="navbar__right">
        <div class="navbar__menu">
          <NuxtLink to="/flights">Flights</NuxtLink>
          <NuxtLink to="/hotels">Hotels</NuxtLink>
          <NuxtLink to="/packages">Packages</NuxtLink>
        </div>

        <div class="navbar__actions">
          <NuxtLink to="/my-trips" class="navbar__link">My trips</NuxtLink>

          <!-- Sudah login: foto profil + dropdown -->
          <div v-if="auth.isLoggedIn" class="user-menu">
            <button class="avatar-btn" @click="showUserMenu = !showUserMenu" aria-label="User menu">
              <img :src="avatarUrl" :alt="auth.user?.name || 'User'" class="avatar-img" />
            </button>

            <div v-if="showUserMenu" class="user-dropdown">
              <div class="user-dropdown__email">{{ auth.user?.email }}</div>
              <NuxtLink to="/my-trips" class="user-dropdown__item" @click="showUserMenu = false">My trips</NuxtLink>
              <button class="user-dropdown__item user-dropdown__logout" @click="logout">Logout</button>
            </div>
          </div>

          <!-- Belum login -->
          <template v-else>
            <button class="btn btn--ghost" @click="openModal('signin')">Sign in</button>
            <button class="btn btn--primary" @click="openModal('signup')">Sign up</button>
          </template>
        </div>
      </div>
    </nav>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <button class="modal__close" @click="closeModal">✕</button>

        <h2 class="modal__title">
          {{ modalMode === 'signup' ? 'Sign up for Tripma' : 'Sign in to Tripma' }}
        </h2>
        <p class="modal__desc">
          {{
            modalMode === 'signup'
              ? 'Tripma is totally free to use. Sign up using your email address or phone number below to get started.'
              : 'Welcome back. Sign in using your email address or phone number below.'
          }}
        </p>

        <form class="modal__form" @submit.prevent="submit">
          <label class="modal__label">
            <input v-model="email" type="text" placeholder="Email or phone number" autocomplete="email" />
          </label>

          <label class="modal__label">
            <input v-model="password" type="password" placeholder="Password" autocomplete="current-password" />
          </label>

          <template v-if="modalMode === 'signup'">
            <label class="modal__check">
              <input v-model="agreeTerms" type="checkbox" />
              <span>I agree to the <a href="#">terms and conditions</a></span>
            </label>
            <label class="modal__check">
              <input v-model="dealAlerts" type="checkbox" />
              <span>Send me the latest deal alerts</span>
            </label>
          </template>

          <p v-if="error" class="modal__error">{{ error }}</p>

          <button type="submit" class="modal__submit">
            {{ modalMode === 'signup' ? 'Create account' : 'Sign in' }}
          </button>

          <div class="modal__divider"><span>or</span></div>

          <button type="button" class="modal__social" @click="submit">
            <svg viewBox="0 0 24 24" width="16" height="16">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.26-.96 2.33-2.04 3.05l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.18-2.08H12z" />
              <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.43l-3.3-2.56c-.9.6-2.05.96-3.32.96-2.56 0-4.73-1.73-5.5-4.06H3.1v2.64C4.75 19.86 8.1 22 12 22z" />
              <path fill="#4A90E2" d="M6.5 13.91a5.96 5.96 0 010-3.82V7.45H3.1a10 10 0 000 9.1l3.4-2.64z" />
              <path fill="#FBBC05" d="M12 6.03c1.47 0 2.8.5 3.83 1.49l2.87-2.87C16.95 3.05 14.7 2 12 2 8.1 2 4.75 4.14 3.1 7.45l3.4 2.64C7.27 7.76 9.44 6.03 12 6.03z" />
            </svg>
            Continue with Google
          </button>

          <button type="button" class="modal__social" @click="submit">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M16.365 1.43c0 1.14-.42 2.2-1.26 3.02-.86.82-1.93 1.3-3.03 1.22-.14-1.09.42-2.24 1.25-3.04.86-.84 2.07-1.34 3.04-1.2zM20.9 17.06c-.54 1.24-.8 1.78-1.5 2.87-.98 1.51-2.36 3.39-4.06 3.4-1.52.02-1.91-.98-3.97-.97-2.06.01-2.49.99-4.01.97-1.7-.02-3.01-1.71-3.98-3.22-2.73-4.19-3.02-9.11-1.33-11.73 1.2-1.86 3.08-2.95 4.85-2.95 1.8 0 2.93.99 4.42.99 1.44 0 2.32-.99 4.4-.99 1.58 0 3.25.86 4.44 2.34-3.9 2.14-3.27 7.71.74 9.29z" />
            </svg>
            Continue with Apple
          </button>

          <button type="button" class="modal__social" @click="submit">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="#1877F2">
              <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z" />
            </svg>
            Continue with Facebook
          </button>
        </form>
      </div>
    </div>
  </header>
</template>

<style scoped>
.promo {
  display: flex; justify-content: center; align-items: center;
  background: var(--color-promo); color: #fff; font-size: 0.75rem;
  padding: 10px 16px; position: relative; text-align: center;
}
.promo p { max-width: 720px; line-height: 1.4; }
.promo__close {
  position: absolute; right: 16px; background: transparent; border: none;
  color: #fff; cursor: pointer; font-size: 0.85rem;
}
.navbar {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 5%; background: var(--color-bg);
}
.navbar__logo { font-weight: 700; font-size: 1.25rem; color: var(--color-primary); text-decoration: none; }
.navbar__right { display: flex; align-items: center; gap: 2rem; }
.navbar__menu { display: flex; gap: 1.75rem; }
.navbar__menu a { text-decoration: none; color: var(--color-muted); font-weight: 500; font-size: 0.8rem; }
.navbar__menu a:hover { color: var(--color-primary); }
.navbar__actions { display: flex; align-items: center; gap: 12px; position: relative; }
.navbar__link { font-size: 0.8rem; color: var(--color-muted); text-decoration: none; font-weight: 500; }
.navbar__link:hover { color: var(--color-primary); }
.btn { padding: 8px 16px; border-radius: var(--radius); border: none; cursor: pointer; font-weight: 500; font-size: 0.8rem; }
.btn--ghost { background: transparent; color: var(--color-muted); padding: 8px 4px; }
.btn--primary { background: var(--color-primary); color: #fff; }

.user-menu { position: relative; }
.avatar-btn {
  border: none; background: transparent; padding: 0; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
}
.avatar-img {
  width: 32px; height: 32px; border-radius: 50%; object-fit: cover;
  display: block; box-shadow: 0 0 0 1px #e0e3ef;
}
.user-dropdown {
  position: absolute; right: 0; top: 42px; min-width: 180px;
  background: #fff; border: 1px solid #e5e7eb; border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12); padding: 8px; z-index: 50;
}
.user-dropdown__email {
  font-size: 0.68rem; color: #6e7491; padding: 6px 8px;
  border-bottom: 1px solid #f0f1f7; margin-bottom: 4px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.user-dropdown__item {
  display: block; width: 100%; text-align: left; padding: 8px;
  font-size: 0.75rem; color: #27273f; text-decoration: none;
  background: transparent; border: none; border-radius: 4px; cursor: pointer;
}
.user-dropdown__item:hover { background: #f0f0ff; color: #605dec; }
.user-dropdown__logout { color: #d6336c; }

.modal-overlay {
  position: fixed; inset: 0; background: rgba(0, 0, 0, 0.45);
  display: flex; align-items: center; justify-content: center;
  z-index: 100; padding: 1rem;
}
.modal {
  background: #fff; border-radius: 12px; max-width: 420px; width: 100%;
  padding: 24px; position: relative;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  max-height: 90vh; overflow-y: auto;
}
.modal__close {
  position: absolute; top: 12px; right: 16px; background: transparent;
  border: none; font-size: 1rem; cursor: pointer; color: var(--color-muted);
}
.modal__title { font-size: 1.25rem; font-weight: 700; margin-bottom: 8px; color: var(--color-text); }
.modal__desc { font-size: 0.8rem; color: var(--color-muted); line-height: 1.5; margin-bottom: 16px; }
.modal__form { display: flex; flex-direction: column; gap: 12px; }
.modal__label { display: flex; flex-direction: column; gap: 4px; font-size: 0.75rem; color: var(--color-text); }
.modal__label input {
  border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 12px;
  font-size: 0.8rem; outline: none;
}
.modal__label input:focus { border-color: var(--color-primary); }
.modal__check { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: var(--color-muted); }
.modal__check a { color: var(--color-primary); text-decoration: none; }
.modal__error { color: #d6336c; font-size: 0.72rem; }
.modal__submit {
  background: var(--color-primary); color: #fff; border: none; border-radius: 6px;
  padding: 10px; font-size: 0.8rem; font-weight: 600; cursor: pointer;
}
.modal__divider { display: flex; align-items: center; gap: 8px; font-size: 0.7rem; color: var(--color-muted); }
.modal__divider::before, .modal__divider::after { content: ''; flex: 1; height: 1px; background: #e5e7eb; }
.modal__social {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  border: 1px solid #e5e7eb; background: #fff; border-radius: 6px;
  padding: 10px 12px; font-size: 0.8rem; cursor: pointer; color: var(--color-primary);
  font-weight: 500;
}
.modal__social:hover { border-color: var(--color-primary); background: #f8f8ff; }
</style>