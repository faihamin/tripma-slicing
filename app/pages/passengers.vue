<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useFlightStore } from '~/stores/flight'

const store = useFlightStore()
const checkedBags = ref(1)

const form = ref({
  firstName: '', middleName: '', lastName: '', suffix: '', dob: '',
  email: '', phone: '', redress: '', knownTraveller: '',
  emergencySame: false, emergencyFirst: '', emergencyLast: '',
  emergencyEmail: '', emergencyPhone: '',
})

onMounted(() => {
  if (store.passenger) {
    form.value.firstName = store.passenger.firstName ?? ''
    form.value.lastName = store.passenger.lastName ?? ''
    form.value.email = store.passenger.email ?? ''
    form.value.phone = store.passenger.phone ?? ''
  }
})

watch(() => form.value.emergencySame, (same) => {
  if (same) {
    form.value.emergencyFirst = form.value.firstName
    form.value.emergencyLast = form.value.lastName
    form.value.emergencyEmail = form.value.email
    form.value.emergencyPhone = form.value.phone
  }
})

const isFormValid = computed(() => {
  const f = form.value
  const baseValid =
    f.firstName.trim() !== '' && f.lastName.trim() !== '' &&
    f.dob.trim() !== '' && f.email.trim() !== '' &&
    f.phone.trim() !== '' && f.knownTraveller.trim() !== ''
  const emergencyValid = f.emergencySame ? true :
    f.emergencyFirst.trim() !== '' && f.emergencyLast.trim() !== '' &&
    f.emergencyEmail.trim() !== '' && f.emergencyPhone.trim() !== ''
  return baseValid && emergencyValid
})

const fullName = computed(() => {
  const f = form.value
  return `${f.firstName.trim() || 'First'} ${f.lastName.trim() || 'Last'}`
})

const departFlight = computed<any>(() => store.selectedFlight)
const returnFlight = computed<any>(() => store.selectedReturnFlight)
const isRoundTrip = computed(() => store.searchParams.roundTrip)
const totalPassengers = computed(() => store.searchParams.adults + store.searchParams.minors)

function getFlightDuration(f: any) { return f?.duration ?? f?.durationText ?? '-' }
function getFlightTime(f: any) {
  return `${f?.departTime ?? f?.departureTime ?? '-'} - ${f?.arriveTime ?? f?.arrivalTime ?? '-'}`
}
function getFlightStops(f: any) {
  const s = f?.stops ?? f?.stopCount ?? 0
  return s > 0 ? `${s} stop${s > 1 ? 's' : ''}` : ''
}
function getFlightAirline(f: any) { return f?.airline ?? f?.airlineName ?? 'Airline' }
function getFlightLogo(f: any) { return f?.logoSrc ?? f?.logo ?? '' }
function getFlightPrice(f: any) { return f?.price ?? 0 }

const subtotal = computed(() => {
  let sum = 0
  if (departFlight.value) sum += getFlightPrice(departFlight.value)
  if (isRoundTrip.value && returnFlight.value) sum += getFlightPrice(returnFlight.value)
  return sum * totalPassengers.value
})
const taxes = computed(() => Math.round(subtotal.value * 0.1))
const total = computed(() => subtotal.value + taxes.value)

function decBags() { if (checkedBags.value > 0) checkedBags.value-- }
function incBags() { checkedBags.value++ }

function saveAndClose() {
  store.setPassenger({
    firstName: form.value.firstName, lastName: form.value.lastName,
    email: form.value.email, phone: form.value.phone,
  })
  navigateTo('/flights')
}

function selectSeats() {
  if (!isFormValid.value) return
  store.setPassenger({
    firstName: form.value.firstName, lastName: form.value.lastName,
    email: form.value.email, phone: form.value.phone,
  })
  navigateTo('/seats')
}
</script>

<template>
  <div class="passengers-page">
    <AppHeader />
    <div class="container">
      <div class="main-col">
        <h1 class="title">Passenger information</h1>
        <p class="subtitle">
          Enter the required information for each traveler and be sure that it exactly matches
          the government-issued ID presented at the airport.
        </p>

        <form class="form" @submit.prevent>
          <h2 class="form__section-title">Passenger 1 (Adult)</h2>
          <div class="row">
            <input v-model="form.firstName" type="text" placeholder="First name*" />
            <input v-model="form.middleName" type="text" placeholder="Middle" />
            <input v-model="form.lastName" type="text" placeholder="Last name*" />
          </div>
          <div class="row">
            <input v-model="form.suffix" type="text" placeholder="Suffix" />
            <input v-model="form.dob" type="text" placeholder="Date of birth*" />
          </div>
          <p class="hint">MM/DD/YYYY</p>
          <div class="row">
            <input v-model="form.email" type="email" placeholder="Email address*" />
            <input v-model="form.phone" type="tel" placeholder="Phone number*" />
          </div>
          <div class="row">
            <input v-model="form.redress" type="text" placeholder="Redress number" />
            <input v-model="form.knownTraveller" type="text" placeholder="Known traveller number*" />
          </div>

          <h2 class="form__section-title">Emergency contact information</h2>
          <label class="check">
            <input v-model="form.emergencySame" type="checkbox" />
            <span>Same as Passenger 1</span>
          </label>
          <div class="row">
            <input v-model="form.emergencyFirst" type="text" placeholder="First name*" :disabled="form.emergencySame" :class="{ filled: form.emergencySame }" />
            <input v-model="form.emergencyLast" type="text" placeholder="Last name*" :disabled="form.emergencySame" :class="{ filled: form.emergencySame }" />
          </div>
          <div class="row">
            <input v-model="form.emergencyEmail" type="email" placeholder="Email address*" :disabled="form.emergencySame" :class="{ filled: form.emergencySame }" />
            <input v-model="form.emergencyPhone" type="tel" placeholder="Phone number*" :disabled="form.emergencySame" :class="{ filled: form.emergencySame }" />
          </div>

          <h2 class="form__section-title">Bag information</h2>
          <p class="bag-desc">
            Each passenger is allowed one free carry-on bag and one personal item. First
            checked bag for each passenger is also free. Second bag check fees are waived for
            loyalty program members. See the <a href="#">full bag policy</a>.
          </p>
          <div class="bag-row">
            <div class="bag-col">
              <span class="bag-label">Passenger 1</span>
              <span class="bag-name">{{ fullName }}</span>
            </div>
            <div class="bag-col bag-col--bags">
              <span class="bag-label">Checked bags</span>
              <div class="bag-counter">
                <button type="button" @click="decBags">−</button>
                <span>{{ checkedBags }}</span>
                <button type="button" @click="incBags">+</button>
              </div>
            </div>
          </div>

          <div class="actions">
            <button type="button" class="btn btn--outline" @click="saveAndClose">Save and close</button>
            <button type="button" class="btn" :class="isFormValid ? 'btn--primary' : 'btn--disabled'" :disabled="!isFormValid" @click="selectSeats">Select seats</button>
          </div>
        </form>
      </div>

      <aside class="side-col">
        <div v-if="departFlight" class="summary-card">
          <div class="summary-card__top">
            <div class="logo">
              <img v-if="getFlightLogo(departFlight)" :src="getFlightLogo(departFlight)" :alt="getFlightAirline(departFlight)" class="logo-img" />
              <span v-else>✈️</span>
            </div>
            <div>
              <strong>{{ getFlightAirline(departFlight) }}</strong>
              <p>{{ store.searchParams.from }} → {{ store.searchParams.to }}</p>
            </div>
          </div>
          <div class="summary-card__info">
            <span>{{ getFlightDuration(departFlight) }}</span>
            <span>{{ getFlightTime(departFlight) }}</span>
            <span v-if="getFlightStops(departFlight)">{{ getFlightStops(departFlight) }}</span>
          </div>
        </div>

        <div v-if="isRoundTrip && returnFlight" class="summary-card">
          <div class="summary-card__top">
            <div class="logo">
              <img v-if="getFlightLogo(returnFlight)" :src="getFlightLogo(returnFlight)" :alt="getFlightAirline(returnFlight)" class="logo-img" />
              <span v-else>✈️</span>
            </div>
            <div>
              <strong>{{ getFlightAirline(returnFlight) }}</strong>
              <p>{{ store.searchParams.to }} → {{ store.searchParams.from }}</p>
            </div>
          </div>
          <div class="summary-card__info">
            <span>{{ getFlightDuration(returnFlight) }}</span>
            <span>{{ getFlightTime(returnFlight) }}</span>
            <span v-if="getFlightStops(returnFlight)">{{ getFlightStops(returnFlight) }}</span>
          </div>
        </div>

        <div v-if="!departFlight" class="summary-card summary-card--empty">
          <p>Belum ada penerbangan dipilih.</p>
          <NuxtLink to="/flights" class="btn btn--outline">Pilih penerbangan</NuxtLink>
        </div>

        <div class="summary-price">
          <div class="summary-price__row"><span>Subtotal</span><strong>${{ subtotal.toLocaleString() }}</strong></div>
          <div class="summary-price__row"><span>Taxes and Fees</span><strong>${{ taxes.toLocaleString() }}</strong></div>
          <div class="summary-price__row summary-price__row--total"><span>Total</span><strong>${{ total.toLocaleString() }}</strong></div>
        </div>

        <button type="button" class="btn" :class="isFormValid ? 'btn--primary' : 'btn--disabled'" :disabled="!isFormValid" @click="selectSeats">Select seats</button>
        <img src="/images/luggage.png" alt="Baggage" class="luggage" />
      </aside>
    </div>
    <AppFooter />
  </div>
</template>

<style scoped>
.passengers-page { background: #fff; }
.container { display: grid; grid-template-columns: 2fr 1fr; gap: 3rem; padding: 2rem 5% 4rem; max-width: 1200px; margin: 0 auto; }
.title { font-size: 1.25rem; font-weight: 600; color: var(--color-primary); margin-bottom: 6px; }
.subtitle { font-size: 0.75rem; color: var(--color-muted); margin-bottom: 1.5rem; line-height: 1.5; }
.form__section-title { font-size: 0.85rem; font-weight: 600; margin: 1.5rem 0 0.75rem; color: var(--color-text); }
.row { display: flex; gap: 12px; margin-bottom: 12px; }
.row input { flex: 1; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 12px; font-size: 0.75rem; outline: none; }
.row input:focus { border-color: var(--color-primary); }
.row input:disabled { background: #f9fafb; color: var(--color-text); cursor: not-allowed; }
.hint { font-size: 0.65rem; color: var(--color-muted); margin: -8px 0 12px; }
.check { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--color-text); margin-bottom: 12px; }
.bag-desc { font-size: 0.75rem; color: var(--color-muted); line-height: 1.5; margin-bottom: 1rem; }
.bag-desc a { color: var(--color-primary); text-decoration: none; }
.bag-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
.bag-col { display: flex; flex-direction: column; gap: 2px; font-size: 0.75rem; }
.bag-label { color: var(--color-muted); font-size: 0.65rem; }
.bag-counter { display: flex; align-items: center; gap: 12px; }
.bag-counter button { width: 24px; height: 24px; border-radius: 50%; border: 1px solid #e5e7eb; background: #fff; cursor: pointer; font-size: 0.85rem; color: var(--color-primary); }
.actions { display: flex; gap: 12px; }
.btn { padding: 10px 18px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
.btn--outline { background: #fff; border: 1px solid var(--color-primary); color: var(--color-primary); }
.btn--outline:hover { background: var(--color-primary); color: #fff; }
.btn--primary { background: var(--color-primary); border: 1px solid var(--color-primary); color: #fff; }
.btn--primary:hover { background: #4b44c9; border-color: #4b44c9; }
.btn--disabled { background: #e5e7eb; border: 1px solid #d1d5db; color: #9ca3af; cursor: not-allowed; }
.side-col { display: flex; flex-direction: column; gap: 16px; }
.summary-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 16px; }
.summary-card--empty { text-align: center; font-size: 0.75rem; color: var(--color-muted); }
.summary-card__top { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.summary-card__top .logo { font-size: 1.25rem; display: flex; align-items: center; }
.logo-img { width: 28px; height: 28px; object-fit: contain; }
.summary-card__top strong { font-size: 0.8rem; }
.summary-card__top p { font-size: 0.65rem; color: var(--color-muted); }
.summary-card__info { display: flex; flex-direction: column; gap: 2px; font-size: 0.7rem; color: var(--color-text); }
.summary-price { border-top: 1px solid #e5e7eb; padding-top: 12px; display: flex; flex-direction: column; gap: 8px; }
.summary-price__row { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--color-muted); }
.summary-price__row strong { color: var(--color-text); }
.summary-price__row--total { font-weight: 700; color: var(--color-text); }
.luggage { width: 100%; max-width: 220px; align-self: flex-end; margin-top: 1rem; }
@media (max-width: 900px) { .container { grid-template-columns: 1fr; } .row { flex-direction: column; } }
</style>