<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useFlightStore, TAX_RATE } from '~/stores/flight'

const store = useFlightStore()

const inputClass = 'min-w-0 flex-1 rounded-md border border-solid border-[#e5e7eb] px-3 py-2.5 text-[0.75rem] outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-[#f9fafb] disabled:text-text'
const btnClass = 'cursor-pointer rounded-md border border-solid px-[18px] py-2.5 text-[0.75rem] font-semibold'
const outlineClass = 'border-primary bg-white text-primary hover:bg-primary hover:text-white'
const primaryClass = 'border-primary bg-primary text-white hover:border-[#4b44c9] hover:bg-[#4b44c9]'
const counterClass = 'h-6 w-6 cursor-pointer rounded-full border border-solid border-[#e5e7eb] bg-white text-[0.85rem] text-primary'
const disabledClass = '!cursor-not-allowed border-[#d1d5db] bg-[#e5e7eb] text-[#9ca3af]'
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
function getFlightTime(f: any) { return f?.time ?? '-' }
function getFlightStops(f: any) { return f?.stops ?? '' }
function getFlightAirline(f: any) { return f?.airline ?? f?.airlineName ?? 'Airline' }
function getFlightLogo(f: any) { return f?.logoSrc ?? f?.logo ?? '' }
function getFlightPrice(f: any) { return f?.price ?? 0 }

const subtotal = computed(() => {
  let sum = 0
  if (departFlight.value) sum += getFlightPrice(departFlight.value)
  if (isRoundTrip.value && returnFlight.value) sum += getFlightPrice(returnFlight.value)
  return sum * totalPassengers.value
})
const taxes = computed(() => Math.round(subtotal.value * TAX_RATE))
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
  <div class="bg-white">
    <AppHeader />
    <div class="mx-auto grid max-w-[1200px] grid-cols-[2fr_1fr] gap-12 px-[5%] pt-8 pb-16 max-[901px]:grid-cols-1">
      <div>
        <h1 class="mb-1.5 text-[1.25rem] font-semibold text-primary">Passenger information</h1>
        <p class="mb-6 text-[0.75rem] leading-normal text-muted">
          Enter the required information for each traveler and be sure that it exactly matches
          the government-issued ID presented at the airport.
        </p>

        <form @submit.prevent>
          <h2 class="mt-6 mb-3 text-[0.85rem] font-semibold text-text">Passenger 1 (Adult)</h2>
          <div class="mb-3 flex gap-3 max-[901px]:flex-col">
            <input v-model="form.firstName" type="text" :class="inputClass" placeholder="First name*" />
            <input v-model="form.middleName" type="text" :class="inputClass" placeholder="Middle" />
            <input v-model="form.lastName" type="text" :class="inputClass" placeholder="Last name*" />
          </div>
          <div class="mb-3 flex gap-3 max-[901px]:flex-col">
            <input v-model="form.suffix" type="text" :class="inputClass" placeholder="Suffix" />
            <input v-model="form.dob" type="text" :class="inputClass" placeholder="Date of birth*" />
          </div>
          <p class="-mt-2 mb-3 text-[0.65rem] text-muted">MM/DD/YYYY</p>
          <div class="mb-3 flex gap-3 max-[901px]:flex-col">
            <input v-model="form.email" type="email" :class="inputClass" placeholder="Email address*" />
            <input v-model="form.phone" type="tel" :class="inputClass" placeholder="Phone number*" />
          </div>
          <div class="mb-3 flex gap-3 max-[901px]:flex-col">
            <input v-model="form.redress" type="text" :class="inputClass" placeholder="Redress number" />
            <input v-model="form.knownTraveller" type="text" :class="inputClass" placeholder="Known traveller number*" />
          </div>

          <h2 class="mt-6 mb-3 text-[0.85rem] font-semibold text-text">Emergency contact information</h2>
          <label class="mb-3 flex items-center gap-1.5 text-[0.75rem] text-text">
            <input v-model="form.emergencySame" type="checkbox" />
            <span>Same as Passenger 1</span>
          </label>
          <div class="mb-3 flex gap-3 max-[901px]:flex-col">
            <input v-model="form.emergencyFirst" type="text" :class="inputClass" placeholder="First name*" :disabled="form.emergencySame" />
            <input v-model="form.emergencyLast" type="text" :class="inputClass" placeholder="Last name*" :disabled="form.emergencySame" />
          </div>
          <div class="mb-3 flex gap-3 max-[901px]:flex-col">
            <input v-model="form.emergencyEmail" type="email" :class="inputClass" placeholder="Email address*" :disabled="form.emergencySame" />
            <input v-model="form.emergencyPhone" type="tel" :class="inputClass" placeholder="Phone number*" :disabled="form.emergencySame" />
          </div>

          <h2 class="mt-6 mb-3 text-[0.85rem] font-semibold text-text">Bag information</h2>
          <p class="mb-4 text-[0.75rem] leading-normal text-muted">
            Each passenger is allowed one free carry-on bag and one personal item. First
            checked bag for each passenger is also free. Second bag check fees are waived for
            loyalty program members. See the <a href="#" class="text-primary no-underline">full bag policy</a>.
          </p>
          <div class="mb-8 flex items-center justify-between">
            <div class="flex flex-col gap-0.5 text-[0.75rem]">
              <span class="text-[0.65rem] text-muted">Passenger 1</span>
              <span>{{ fullName }}</span>
            </div>
            <div class="flex flex-col gap-0.5 text-[0.75rem]">
              <span class="text-[0.65rem] text-muted">Checked bags</span>
              <div class="flex items-center gap-3">
                <button type="button" :class="counterClass" @click="decBags">−</button>
                <span>{{ checkedBags }}</span>
                <button type="button" :class="counterClass" @click="incBags">+</button>
              </div>
            </div>
          </div>

          <div class="flex gap-3">
            <button type="button" :class="[btnClass, outlineClass]" @click="saveAndClose">Save and close</button>
            <button type="button" :class="[btnClass, isFormValid ? primaryClass : disabledClass]" :disabled="!isFormValid" @click="selectSeats">Select seats</button>
          </div>
        </form>
      </div>

      <aside class="flex flex-col gap-4">
        <div v-if="departFlight" class="rounded-lg border border-solid border-[#e5e7eb] px-4 py-3">
          <div class="mb-2 flex items-center gap-2">
            <div class="flex items-center text-[1.25rem]">
              <img v-if="getFlightLogo(departFlight)" :src="getFlightLogo(departFlight)" :alt="getFlightAirline(departFlight)" class="h-7 w-7 object-contain" />
              <span v-else>✈️</span>
            </div>
            <div>
              <strong class="text-[0.8rem]">{{ getFlightAirline(departFlight) }}</strong>
              <p class="text-[0.65rem] text-muted">{{ store.searchParams.from }} → {{ store.searchParams.to }}</p>
            </div>
          </div>
          <div class="flex flex-col gap-0.5 text-[0.7rem] text-text">
            <span>{{ getFlightDuration(departFlight) }}</span>
            <span>{{ getFlightTime(departFlight) }}</span>
            <span v-if="getFlightStops(departFlight)">{{ getFlightStops(departFlight) }}</span>
          </div>
        </div>

        <div v-if="isRoundTrip && returnFlight" class="rounded-lg border border-solid border-[#e5e7eb] px-4 py-3">
          <div class="mb-2 flex items-center gap-2">
            <div class="flex items-center text-[1.25rem]">
              <img v-if="getFlightLogo(returnFlight)" :src="getFlightLogo(returnFlight)" :alt="getFlightAirline(returnFlight)" class="h-7 w-7 object-contain" />
              <span v-else>✈️</span>
            </div>
            <div>
              <strong class="text-[0.8rem]">{{ getFlightAirline(returnFlight) }}</strong>
              <p class="text-[0.65rem] text-muted">{{ store.searchParams.to }} → {{ store.searchParams.from }}</p>
            </div>
          </div>
          <div class="flex flex-col gap-0.5 text-[0.7rem] text-text">
            <span>{{ getFlightDuration(returnFlight) }}</span>
            <span>{{ getFlightTime(returnFlight) }}</span>
            <span v-if="getFlightStops(returnFlight)">{{ getFlightStops(returnFlight) }}</span>
          </div>
        </div>

        <div v-if="!departFlight" class="rounded-lg border border-solid border-[#e5e7eb] px-4 py-3 text-center text-[0.75rem] text-muted">
          <p>Belum ada penerbangan dipilih.</p>
          <NuxtLink to="/flights" :class="[btnClass, outlineClass]">Pilih penerbangan</NuxtLink>
        </div>

        <div class="flex flex-col gap-2 border-0 border-t border-solid border-[#e5e7eb] pt-3">
          <div class="flex justify-between text-[0.75rem] text-muted"><span>Subtotal</span><strong class="text-text">${{ subtotal.toLocaleString() }}</strong></div>
          <div class="flex justify-between text-[0.75rem] text-muted"><span>Taxes and Fees</span><strong class="text-text">${{ taxes.toLocaleString() }}</strong></div>
          <div class="flex justify-between text-[0.75rem] font-bold text-text"><span>Total</span><strong class="text-text">${{ total.toLocaleString() }}</strong></div>
        </div>

        <button type="button" :class="[btnClass, isFormValid ? primaryClass : disabledClass]" :disabled="!isFormValid" @click="selectSeats">Select seats</button>
        <img src="/img/illustrations/luggage.webp" alt="Baggage" class="mt-4 w-full max-w-[220px] self-end" />
      </aside>
    </div>
    <AppFooter />
  </div>
</template>
