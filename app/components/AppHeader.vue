<script setup lang="ts">
import { ref } from 'vue'

const showPromo = ref(true)
const showModal = ref(false)
const modalMode = ref<'signin' | 'signup'>('signin')

function openModal(mode: 'signin' | 'signup') {
  modalMode.value = mode
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}
</script>

<template>
  <header>
    <!-- Promo bar -->
    <div v-if="showPromo" class="promo">
      <p>
        Join Tripma today and save up to 20% on your flight using code TRAVEL at checkout.
        Promotion valid for new users only.
      </p>
      <button class="promo__close" @click="showPromo = false">✕</button>
    </div>

    <!-- Navbar -->
    <nav class="navbar">
      <NuxtLink to="/" class="navbar__logo">Tripma</NuxtLink>

      <div class="navbar__right">
        <div class="navbar__menu">
          <NuxtLink to="/flights">Flights</NuxtLink>
          <NuxtLink to="/flights">Hotels</NuxtLink>
          <NuxtLink to="/flights">Packages</NuxtLink>
        </div>

        <div class="navbar__actions">
          <button class="btn btn--ghost" @click="openModal('signin')">Sign in</button>
          <button class="btn btn--primary" @click="openModal('signup')">Sign up</button>
        </div>
      </div>
    </nav>

    <!-- Modal Sign in / Sign up -->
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

        <form class="modal__form" @submit.prevent="closeModal">
          <label class="modal__label">
            Email or phone number
            <input type="text" placeholder="Enter email or phone number" />
          </label>

          <label class="modal__label">
            Password
            <input type="password" placeholder="Enter password" />
          </label>

          <template v-if="modalMode === 'signup'">
            <label class="modal__check">
              <input type="checkbox" />
              <span>I agree to the <a href="#">terms and conditions</a></span>
            </label>
            <label class="modal__check">
              <input type="checkbox" />
              <span>Send me the latest deal alerts</span>
            </label>
          </template>

          <button type="submit" class="modal__submit">
            {{ modalMode === 'signup' ? 'Create account' : 'Sign in' }}
          </button>

          <div class="modal__divider">
            <span>or</span>
          </div>

          <button type="button" class="modal__social">
            <span>G</span> Continue with Google
          </button>
          <button type="button" class="modal__social">
            <span>🍎</span> Continue with Apple
          </button>
          <button type="button" class="modal__social">
            <span>f</span> Continue with Facebook
          </button>
        </form>
      </div>
    </div>
  </header>
</template>

<style scoped>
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
}

.navbar__right {
  display: flex;
  align-items: center;
  gap: 2.5rem;
}

.navbar__menu {
  display: flex;
  gap: 1.75rem;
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

.navbar__actions {
  display: flex;
  align-items: center;
  gap: 12px;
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

/* Modal */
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
  border-radius: 12px;
  max-width: 420px;
  width: 100%;
  padding: 24px;
  position: relative;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  max-height: 90vh;
  overflow-y: auto;
}

.modal__close {
  position: absolute;
  top: 12px;
  right: 16px;
  background: transparent;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  color: var(--color-muted);
}

.modal__title {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--color-text);
}

.modal__desc {
  font-size: 0.8rem;
  color: var(--color-muted);
  line-height: 1.5;
  margin-bottom: 16px;
}

.modal__form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal__label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.75rem;
  color: var(--color-text);
}

.modal__label input {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 0.8rem;
  outline: none;
}

.modal__label input:focus {
  border-color: var(--color-primary);
}

.modal__check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.75rem;
  color: var(--color-muted);
}

.modal__check a {
  color: var(--color-primary);
  text-decoration: none;
}

.modal__submit {
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 10px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.modal__divider {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.7rem;
  color: var(--color-muted);
}

.modal__divider::before,
.modal__divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}

.modal__social {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 0.8rem;
  cursor: pointer;
  color: var(--color-text);
}

.modal__social:hover {
  border-color: var(--color-primary);
}
</style>