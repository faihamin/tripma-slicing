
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
    <div v-if="showPromo" class="promo">
      <p>
        Join Tripma today and save up to 20% on your flight
        using code TRAVEL at checkout.
        Promotion valid for new users only.
      </p>

      <button
        class="promo__close"
        @click="showPromo = false"
      >
        ✕
      </button>
    </div>

    <nav class="navbar">
      <span class="navbar__logo">Tripma</span>

      <div class="navbar__right">
        <div class="navbar__menu">
          <NuxtLink to="/flights">Flights</NuxtLink>
          <span class="navbar__static">Hotels</span>
          <span class="navbar__static">Packages</span>
        </div>

        <div class="navbar__actions">
          <span class="navbar__static">My trips</span>

          <div v-if="auth.isLoggedIn" class="user-menu">
            <button
              class="avatar-btn"
              @click="showUserMenu = !showUserMenu"
              aria-label="User menu"
            >
              <img
                :src="avatarUrl"
                :alt="auth.user?.name || 'User'"
                class="avatar-img"
              />
            </button>

            <div
              v-if="showUserMenu"
              class="user-dropdown"
            >
              <div class="user-dropdown__email">
                {{ auth.user?.email }}
              </div>

              <button
                class="user-dropdown__item user-dropdown__logout"
                @click="logout"
              >
                Logout
              </button>
            </div>
          </div>

          <template v-else>
            <button
              class="btn btn--ghost"
              @click="openModal('signin')"
            >
              Sign in
            </button>

            <button
              class="btn btn--primary"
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
      class="modal-overlay"
      @click.self="closeModal"
    >
      <div class="modal">
        <button
          class="modal__close"
          @click="closeModal"
        >
          ✕
        </button>

        <h2 class="modal__title">
          {{
            modalMode === 'signup'
              ? 'Sign up for Tripma'
              : 'Sign in to Tripma'
          }}
        </h2>

        <p class="modal__desc">
          {{
            modalMode === 'signup'
              ? 'Tripma is totally free to use. Sign up using your email address or phone number below to get started.'
              : 'Welcome back. Sign in using your email address or phone number below.'
          }}
        </p>

        <form
          class="modal__form"
          @submit.prevent="submit"
        >
          <input
            v-model="email"
            class="modal__input"
            type="text"
            placeholder="Email or phone number"
            autocomplete="email"
          />

          <div class="password-field">
            <input
              v-model="password"
              class="modal__input"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Password"
              autocomplete="current-password"
            />
            <button
              type="button"
              class="password-field__toggle"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              @click="showPassword = !showPassword"
            >
              <img :src="showPassword ? '/images/icons/eye-off.svg' : '/images/icons/eye.svg'" alt="" width="18" height="18" />
            </button>
          </div>

          <label class="profile-upload">
            <span>Foto profil (opsional)</span>

            <input
              type="file"
              accept="image/*"
              @change="handlePhotoChange"
            />

            <img
              v-if="selectedPhoto"
              :src="selectedPhoto"
              class="photo-preview"
              alt="Preview foto profil"
            />
          </label>

          <template v-if="modalMode === 'signup'">
            <label class="modal__check">
              <input
                v-model="agreeTerms"
                type="checkbox"
              />

              <span>
                I agree to the
                <a href="#">terms and conditions</a>
              </span>
            </label>

            <label class="modal__check">
              <input
                v-model="dealAlerts"
                type="checkbox"
              />

              <span>Send me the latest deal alerts</span>
            </label>
          </template>

          <p
            v-if="error"
            class="modal__error"
          >
            {{ error }}
          </p>

          <button
            type="submit"
            class="modal__submit"
          >
            {{
              modalMode === 'signup'
                ? 'Create account'
                : 'Sign in'
            }}
          </button>

          <div class="modal__divider">
            <span>or</span>
          </div>

          <button
            type="button"
            class="modal__social"
            @click="submit"
          >
            <span class="social__icon">
              Google
            </span>
            <span>Continue with Google</span>
          </button>

          <button
            type="button"
            class="modal__social"
            @click="submit"
          >
            <span class="social__icon">Apple</span>
            <span>Continue with Apple</span>
          </button>

          <button
            type="button"
            class="modal__social"
            @click="submit"
          >
            <span class="social__icon">Facebook</span>
            <span>Continue with Facebook</span>
          </button>
        </form>
      </div>
    </div>
  </header>
</template>

<style scoped>
.password-field {
  position: relative;
}
.password-field__toggle {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  margin: auto;
  height: 32px;
  width: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  cursor: pointer;
}
.promo {
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--color-promo);
  color: #fff;
  font-size: 0.75rem;
  padding: 10px 16px;
  position: relative;
  text-align: center;
}

.promo p {
  max-width: 720px;
  line-height: 1.4;
}

.promo__close {
  position: absolute;
  right: 16px;
  background: transparent;
  border: none;
  color: #fff;
  cursor: pointer;
  font-size: 0.85rem;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 5%;
  background: var(--color-bg);
}

.navbar__logo {
  font-weight: 700;
  font-size: 1.25rem;
  color: var(--color-primary);
  text-decoration: none;
  cursor: default;
  user-select: none;
}

.navbar__right {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.navbar__menu {
  display: flex;
  gap: 1.75rem;
  align-items: center;
}

.navbar__menu a {
  text-decoration: none;
  color: var(--color-muted);
  font-weight: 500;
  font-size: 0.8rem;
}

.navbar__menu a:hover {
  color: var(--color-primary);
}

.navbar__static {
  color: var(--color-muted);
  font-weight: 500;
  font-size: 0.8rem;
  cursor: default;
  user-select: none;
}

.navbar__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
}

.btn {
  padding: 8px 16px;
  border-radius: var(--radius);
  border: none;
  cursor: pointer;
  font-weight: 500;
  font-size: 0.8rem;
}

.btn--ghost {
  background: transparent;
  color: var(--color-muted);
  padding: 8px 4px;
}

.btn--primary {
  background: var(--color-primary);
  color: #fff;
}

.user-menu {
  position: relative;
}

.avatar-btn {
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.avatar-img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  box-shadow: 0 0 0 1px #e0e3ef;
}

.user-dropdown {
  position: absolute;
  right: 0;
  top: 42px;
  min-width: 180px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  padding: 8px;
  z-index: 50;
}

.user-dropdown__email {
  font-size: 0.68rem;
  color: #6e7491;
  padding: 6px 8px;
  border-bottom: 1px solid #f0f1f7;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-dropdown__item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 8px;
  font-size: 0.75rem;
  color: #27273f;
  text-decoration: none;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.user-dropdown__item:hover {
  background: #f0f0ff;
  color: #605dec;
}

.user-dropdown__logout {
  color: #d6336c;
}

.profile-upload {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.78rem;
  color: #6e7491;
}

.profile-upload input {
  font-size: 0.75rem;
  max-width: 100%;
}

.photo-preview {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #605dec;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
}

.modal {
  background: #fff;
  border-radius: 8px;
  max-width: 380px;
  width: 100%;
  padding: 20px 22px 22px;
  position: relative;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.18);
  max-height: 92vh;
  overflow-y: auto;
  color: #27273f;
}

.modal__close {
  position: absolute;
  top: 14px;
  right: 16px;
  background: transparent;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  color: #6e7491;
  line-height: 1;
}

.modal__title {
  font-size: 1.15rem;
  font-weight: 600;
  margin: 0 0 10px;
  color: #27273f;
}

.modal__desc {
  font-size: 0.78rem;
  color: #6e7491;
  line-height: 1.55;
  margin: 0 0 18px;
}

.modal__form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal__input {
  width: 100%;
  box-sizing: border-box;
  height: 38px;
  padding: 0 12px;
  border: 1px solid #d7d9e6;
  border-radius: 4px;
  background: #fff;
  font-size: 0.78rem;
  color: #27273f;
  outline: none;
}

.modal__input::placeholder {
  color: #9aa1b9;
}

.modal__input:focus {
  border-color: #605dec;
}

.modal__check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.7rem;
  color: #6e7491;
  cursor: pointer;
  margin: 0;
}

.modal__check input[type="checkbox"] {
  width: 12px;
  height: 12px;
  margin: 0;
  accent-color: #605dec;
}

.modal__check a {
  color: #605dec;
  text-decoration: underline;
}

.modal__error {
  color: #d6336c;
  font-size: 0.72rem;
  margin: 0;
}

.modal__submit {
  width: 100%;
  height: 38px;
  background: #5c5ce6;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 4px;
}

.modal__submit:hover {
  background: #4b4ad6;
}

.modal__divider {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.72rem;
  color: #6e7491;
  margin: 4px 0;
}

.modal__divider::before,
.modal__divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e0e3ef;
}

.modal__social {
  display: flex;
  align-items: center;
  width: 100%;
  height: 38px;
  padding: 0 12px;
  border: 1px solid #d7d9e6;
  border-radius: 4px;
  background: #fff;
  color: #605dec;
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  position: relative;
  box-sizing: border-box;
}

.modal__social:hover {
  border-color: #605dec;
  background: #f8f8ff;
}

.social__icon {
  width: 65px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-shrink: 0;
}

.modal__social span:last-child {
  flex: 1;
  text-align: center;
  padding-right: 22px;
}
</style>
