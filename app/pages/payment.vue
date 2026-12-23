<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useFlightStore } from '~/stores/flight'
import { useAuthStore } from '~/stores/auth'
import { useBooking } from '~/composables/useBooking'

const store = useFlightStore()
const auth = useAuthStore()

const methods = [
  { id: 'card', label: 'Credit card' },
  { id: 'google', label: 'Google Pay' },
  { id: 'apple', label: 'Apple pay' },
  { id: 'paypal', label: 'Paypal' },
  { id: 'crypto', label: 'Crypto' },
]
const method = ref('card')

const billingSame = ref(true)
const cardName = ref('')
const cardNumber = ref('')
const expiry = ref('')
const ccv = ref('')

const saveAccount = ref(false)
const email = ref('')
const password = ref('')
const showPw = ref(false)

const { passengerName, paxCount, legs, upgradeCount, seatUpgrade, subtotal, taxes, total, money } = useBooking()

if (passengerName.value) cardName.value = passengerName.value
email.value = store.passenger.email || store.passenger.phone || ''
watch(billingSame, (on) => {
  if (on && !cardName.value && passengerName.value) cardName.value = passengerName.value
})

function onCardNumber(e: Event) {
  const el = e.target as HTMLInputElement
  cardNumber.value = el.value.replace(/\D/g, '').slice(0, 16)
  el.value = cardNumber.value
}
function onExpiry(e: Event) {
  const el = e.target as HTMLInputElement
  const d = el.value.replace(/\D/g, '').slice(0, 4)
  expiry.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
  el.value = expiry.value
}
function onCcv(e: Event) {
  const el = e.target as HTMLInputElement
  ccv.value = el.value.replace(/\D/g, '').slice(0, 4)
  el.value = ccv.value
}

const cardValid = computed(
  () =>
    cardName.value.trim().length > 0 &&
    cardNumber.value.length === 16 &&
    /^\d{2}\/\d{2}$/.test(expiry.value) &&
    ccv.value.length >= 3,
)
const accountValid = computed(() => {
  if (!saveAccount.value) return true
  const okContact = /^\S+@\S+\.\S+$/.test(email.value) || /^\+?[\d\s-]{7,}$/.test(email.value)
  return okContact && password.value.length >= 8
})

const touched = ref<Record<string, boolean>>({})
const touch = (k: string) => { touched.value[k] = true }

const errors = computed<Record<string, string>>(() => {
  const e: Record<string, string> = {}
  if (!cardName.value.trim()) e.cardName = 'Enter the name on your card.'
  if (cardNumber.value.length !== 16) {
    e.cardNumber = cardNumber.value.length
      ? `Card number must be 16 digits (now ${cardNumber.value.length}).`
      : 'Enter your 16-digit card number.'
  }
  if (!/^\d{2}\/\d{2}$/.test(expiry.value)) e.expiry = 'Use the format MM/YY, for example 12/26.'
  if (ccv.value.length < 3) e.ccv = 'CCV must be 3 or 4 digits.'
  if (saveAccount.value) {
    const okContact = /^\S+@\S+\.\S+$/.test(email.value) || /^\+?[\d\s-]{7,}$/.test(email.value)
    if (!okContact) e.email = 'Enter a valid email address or phone number.'
    if (password.value.length < 8) e.password = 'Password must be at least 8 characters.'
  }
  return e
})
const showErr = (k: string) => !!(touched.value[k] && errors.value[k])
const FIELD_KEYS = ['cardName', 'cardNumber', 'expiry', 'ccv', 'email', 'password']

const canPay = computed(() => method.value !== 'card' || (cardValid.value && accountValid.value))
const needLogin = computed(() => !auth.isLoggedIn)

const pwStrength = computed(() => {
  const p = password.value
  if (!p) return null
  if (p.length < 8) return { text: 'Weak password', cls: 'weak' }
  const score = [/[A-Z]/.test(p), /[a-z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length
  if (score >= 3) return { text: 'Strong password', cls: 'strong' }
  return { text: 'Medium password', cls: 'medium' }
})

function pay() {
  if (needLogin.value) {
    auth.openLoginModal()
    return
  }
  if (!canPay.value) {
    FIELD_KEYS.forEach(touch)
    return
  }
  store.confirmBooking()
  navigateTo('/confirmation')
}
</script>

<template>
  <div class="bg-white text-[#27273f]">
    <AppHeader />

    <main class="grid [grid-template-columns:minmax(0,560px)_330px] justify-between gap-[3rem] max-w-[1040px] [margin:0_auto] [padding:2.5rem_2rem_4rem] [align-items:start] max-[901px]:[grid-template-columns:1fr] max-[901px]:[padding:1.5rem_1rem_3rem]">
      <section>
        <h1 class="text-[1.05rem] font-semibold text-[#605dec] [margin:0_0_8px]">Payment method</h1>
        <p class="text-[0.75rem] leading-[1.5] text-[#6e7491] [margin:0_0_14px]">Select a payment method below. Tripma processes your payment securely with end-to-end encryption.</p>

        <div class="flex border border-solid border-[#605dec] rounded-[4px] overflow-hidden max-[901px]:flex-wrap" role="tablist">
          <button
            v-for="m in methods"
            :key="m.id"
            type="button"
            role="tab"
            class="flex-1 flex items-center justify-center gap-[6px] [padding:9px_6px] border-0 [border-right:1px_solid_#605dec] bg-white text-[#605dec] text-[0.68rem] font-semibold cursor-pointer [transition:background_0.15s] last:[border-right:none] [&:hover:not(.active)]:bg-[#f0f0ff] [&.active]:bg-[#605dec] [&.active]:text-white max-[901px]:[flex:1_1_33%] max-[901px]:[border-bottom:1px_solid_#605dec]"
            :class="{ active: method === m.id }"
            :aria-selected="method === m.id"
            @click="method = m.id"
          >
            <span class="inline-flex items-center">
              <svg v-if="m.id === 'card'" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" />
              </svg>
              <b v-else-if="m.id === 'google'" class="text-[0.72rem] font-bold leading-[1]">G</b>
              <svg v-else-if="m.id === 'apple'" viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
              </svg>
              <b v-else-if="m.id === 'paypal'" class="text-[0.72rem] font-bold leading-[1] [font-style:italic]">P</b>
              <b v-else class="text-[0.72rem] font-bold leading-[1]">⊗</b>
            </span>
            {{ m.label }}
          </button>
        </div>

        <template v-if="method === 'card'">
          <h2 class="text-[0.8rem] font-semibold text-[#6e7491] [margin:26px_0_10px]">Credit card details</h2>

          <label class="flex items-center gap-[8px] [margin:0_0_14px] text-[0.68rem] text-[#6e7491] cursor-pointer">
            <input class="w-[12px] h-[12px] [accent-color:#605dec] m-[0]" v-model="billingSame" type="checkbox" />
            <span>Billing address is same as Passenger 1</span>
          </label>

          <input v-model="cardName" class="[font-family:inherit] [font-weight:inherit] leading-[inherit] block w-full [box-sizing:border-box] h-[32px] [margin:0_0_14px] [padding:0_10px] border border-solid border-[#cbd2e9] rounded-[4px] bg-white text-[0.75rem] text-[#27273f] placeholder:text-[#7c8db0] focus:outline-none focus:border-[#605dec] focus:[box-shadow:0_0_0_2px_rgba(96,93,236,0.15)] [&.invalid]:border-[#e0455f] [&.invalid:focus]:[box-shadow:0_0_0_2px_rgba(224,69,95,0.15)]" :class="{ invalid: showErr('cardName') }" type="text" placeholder="Name on card" autocomplete="cc-name" @blur="touch('cardName')" />
          <small v-if="showErr('cardName')" class="block [margin:-6px_0_10px] text-[0.62rem] text-[#e0455f]">{{ errors.cardName }}</small>
          <input
            class="[font-family:inherit] [font-weight:inherit] leading-[inherit] block w-full [box-sizing:border-box] h-[32px] [margin:0_0_14px] [padding:0_10px] border border-solid border-[#cbd2e9] rounded-[4px] bg-white text-[0.75rem] text-[#27273f] placeholder:text-[#7c8db0] focus:outline-none focus:border-[#605dec] focus:[box-shadow:0_0_0_2px_rgba(96,93,236,0.15)] [&.invalid]:border-[#e0455f] [&.invalid:focus]:[box-shadow:0_0_0_2px_rgba(224,69,95,0.15)]"
            :class="{ invalid: showErr('cardNumber') }"
            type="text"
            inputmode="numeric"
            placeholder="Card number"
            autocomplete="cc-number"
            :value="cardNumber"
            @input="onCardNumber"
            @blur="touch('cardNumber')"
          />
          <small v-if="showErr('cardNumber')" class="block [margin:-6px_0_10px] text-[0.62rem] text-[#e0455f]">{{ errors.cardNumber }}</small>

          <div class="grid [grid-template-columns:1fr_1fr] gap-[12px]">
            <div>
              <input
                class="[font-family:inherit] [font-weight:inherit] leading-[inherit] block w-full [box-sizing:border-box] h-[32px] [margin:0_0_14px] [padding:0_10px] border border-solid border-[#cbd2e9] rounded-[4px] bg-white text-[0.75rem] text-[#27273f] placeholder:text-[#7c8db0] focus:outline-none focus:border-[#605dec] focus:[box-shadow:0_0_0_2px_rgba(96,93,236,0.15)] [&.invalid]:border-[#e0455f] [&.invalid:focus]:[box-shadow:0_0_0_2px_rgba(224,69,95,0.15)]"
                :class="{ invalid: showErr('expiry') }"
                type="text"
                inputmode="numeric"
                placeholder="Expiration date"
                autocomplete="cc-exp"
                :value="expiry"
                @input="onExpiry"
                @blur="touch('expiry')"
              />
              <small v-if="showErr('expiry')" class="block [margin:-6px_0_10px] text-[0.62rem] text-[#e0455f]">{{ errors.expiry }}</small>
              <small v-else class="block [margin:-10px_0_10px] text-[0.55rem] text-[#7c8db0]">MM/YY</small>
            </div>
            <div class="relative">
              <input
                class="[font-family:inherit] [font-weight:inherit] leading-[inherit] block w-full [box-sizing:border-box] h-[32px] [margin:0_0_14px] [padding:0_10px] border border-solid border-[#cbd2e9] rounded-[4px] bg-white text-[0.75rem] text-[#27273f] pr-[32px] placeholder:text-[#7c8db0] focus:outline-none focus:border-[#605dec] focus:[box-shadow:0_0_0_2px_rgba(96,93,236,0.15)] [&.invalid]:border-[#e0455f] [&.invalid:focus]:[box-shadow:0_0_0_2px_rgba(224,69,95,0.15)]"
                :class="{ invalid: showErr('ccv') }"
                type="text"
                inputmode="numeric"
                placeholder="CCV"
                autocomplete="cc-csc"
                :value="ccv"
                @input="onCcv"
                @blur="touch('ccv')"
              />
              <span class="absolute top-[7px] right-[10px] text-[0.8rem] text-[#7c8db0] [cursor:help]" title="3 or 4 digit code on your card">ⓘ</span>
              <small v-if="showErr('ccv')" class="block [margin:-6px_0_10px] text-[0.62rem] text-[#e0455f]">{{ errors.ccv }}</small>
            </div>
          </div>

          <h2 class="text-[0.8rem] font-semibold text-[#6e7491] [margin:26px_0_10px]">Create an account</h2>
          <p class="text-[0.68rem] leading-[1.55] text-[#7c8db0] [margin:0_0_12px]">
            Tripma is free to use as a guest, but if you create an account today, you can save and view flights, manage your trips, earn rewards, and more.
          </p>

          <label class="flex items-center gap-[8px] [margin:0_0_14px] text-[0.68rem] text-[#6e7491] cursor-pointer">
            <input class="w-[12px] h-[12px] [accent-color:#605dec] m-[0]" v-model="saveAccount" type="checkbox" />
            <span>Save card and create account for later</span>
          </label>

          <input v-model="email" class="[font-family:inherit] [font-weight:inherit] leading-[inherit] block w-full [box-sizing:border-box] h-[32px] [margin:0_0_14px] [padding:0_10px] border border-solid border-[#cbd2e9] rounded-[4px] bg-white text-[0.75rem] text-[#27273f] placeholder:text-[#7c8db0] focus:outline-none focus:border-[#605dec] focus:[box-shadow:0_0_0_2px_rgba(96,93,236,0.15)] [&.invalid]:border-[#e0455f] [&.invalid:focus]:[box-shadow:0_0_0_2px_rgba(224,69,95,0.15)]" :class="{ invalid: saveAccount && showErr('email') }" type="text" placeholder="Email address or phone number" autocomplete="username" @blur="touch('email')" />
          <small v-if="saveAccount && showErr('email')" class="block [margin:-6px_0_10px] text-[0.62rem] text-[#e0455f]">{{ errors.email }}</small>

          <div class="relative">
            <input
              v-model="password"
              class="[font-family:inherit] [font-weight:inherit] leading-[inherit] block w-full [box-sizing:border-box] h-[32px] [margin:0_0_14px] [padding:0_10px] border border-solid border-[#cbd2e9] rounded-[4px] bg-white text-[0.75rem] text-[#27273f] pr-[32px] placeholder:text-[#7c8db0] focus:outline-none focus:border-[#605dec] focus:[box-shadow:0_0_0_2px_rgba(96,93,236,0.15)] [&.invalid]:border-[#e0455f] [&.invalid:focus]:[box-shadow:0_0_0_2px_rgba(224,69,95,0.15)]"
              :class="{ invalid: saveAccount && showErr('password') }"
              @blur="touch('password')"
              :type="showPw ? 'text' : 'password'"
              placeholder="Password"
              autocomplete="new-password"
            />
            <button type="button" class="absolute top-[0] right-[0] h-[32px] w-[34px] border-0 bg-transparent text-[#605dec] cursor-pointer flex items-center justify-center" :aria-label="showPw ? 'Hide password' : 'Show password'" @click="showPw = !showPw">
              <img :src="showPw ? '/img/icons/eye-off.svg' : '/img/icons/eye.svg'" alt="" width="15" height="15" />
            </button>
          </div>
          <small v-if="saveAccount && showErr('password')" class="block [margin:-6px_0_10px] text-[0.62rem] text-[#e0455f]">{{ errors.password }}</small>
          <small v-else-if="pwStrength" class="block [margin:-8px_0_12px] text-[0.58rem] [&.strong]:text-[#2fa17a] [&.medium]:text-[#d99a1c] [&.weak]:text-[#e0455f]" :class="pwStrength.cls">{{ pwStrength.text }}</small>
        </template>

        <p v-else class="[margin:22px_0_6px] p-[14px] border border-dashed border-[#cbd2e9] rounded-[6px] text-[0.75rem] text-[#6e7491]">
          You'll be redirected to {{ methods.find((m) => m.id === method)?.label }} to complete your payment securely.
        </p>

        <div class="flex items-center gap-[10px] [margin:26px_0_16px] text-[0.6rem] text-[#7c8db0] before:[content:''] before:flex-1 before:h-[1px] before:bg-[#e0e3ef] after:[content:''] after:flex-1 after:h-[1px] after:bg-[#e0e3ef]"><span>or</span></div>

        <button type="button" class="flex items-center justify-center gap-[8px] w-full h-[32px] [margin:0_0_12px] border border-solid border-[#605dec] rounded-[4px] bg-white text-[#605dec] text-[0.72rem] font-medium cursor-pointer hover:bg-[#f0f0ff]">
          <b class="font-bold leading-[1] text-[#ea4335] text-[0.8rem]">G</b> Sign up with Google
        </button>
        <button type="button" class="flex items-center justify-center gap-[8px] w-full h-[32px] [margin:0_0_12px] border border-solid border-[#605dec] rounded-[4px] bg-white text-[#605dec] text-[0.72rem] font-medium cursor-pointer hover:bg-[#f0f0ff]">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
            <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
          </svg>
          Continue with Apple
        </button>
        <button type="button" class="flex items-center justify-center gap-[8px] w-full h-[32px] [margin:0_0_12px] border border-solid border-[#605dec] rounded-[4px] bg-white text-[#605dec] text-[0.72rem] font-medium cursor-pointer hover:bg-[#f0f0ff]">
          <b class="font-bold leading-[1] inline-flex items-center justify-center w-[14px] h-[14px] rounded-[3px] bg-[#3b5998] text-white text-[0.65rem]">f</b> Continue with Facebook
        </button>

        <h2 class="text-[0.8rem] font-semibold text-[#6e7491] [margin:26px_0_10px]">Cancellation policy</h2>
        <p class="text-[0.68rem] leading-[1.55] text-[#7c8db0] [margin:0_0_12px]">
          This flight has a flexible cancellation policy. If you cancel or change your flight up to 30 days before the departure date, you are eligible for a free refund. All flights booked on Tripma are backed by our satisfaction guarantee, however cancellation policies vary by airline. See the
          <a href="#" class="text-[#605dec] no-underline hover:[text-decoration:underline]">full cancellation policy</a> for this flight.
        </p>

        <p v-if="needLogin" class="block text-[#e0455f] [margin:14px_0_0] text-[0.68rem]">
          You need to sign in before paying.
          <button type="button" class="text-[#605dec] underline bg-transparent border-0 cursor-pointer p-0 text-[0.68rem]" @click="auth.openLoginModal()">Sign in</button>
        </p>

        <p v-else-if="!canPay && Object.values(touched).some(Boolean)" class="block text-[#e0455f] [margin:14px_0_0] text-[0.68rem]">
          Please complete the highlighted fields to continue.
        </p>

        <div class="flex gap-[12px] mt-[26px]">
          <button type="button" class="[padding:9px_16px] text-[0.72rem] font-semibold cursor-pointer [transition:background_0.15s] bg-white border border-solid border-[#605dec] text-[#605dec] hover:bg-[#f0f0ff]" @click="navigateTo('/seats')">Back to seat select</button>
          <button type="button" class="[padding:9px_16px] rounded-[4px] text-[0.72rem] font-semibold cursor-pointer [transition:background_0.15s] [&.btn--outline]:bg-white [&.btn--outline]:border [&.btn--outline]:border-solid [&.btn--outline]:border-[#605dec] [&.btn--outline]:text-[#605dec] [&.btn--outline:hover]:bg-[#f0f0ff] [&.btn--primary]:bg-[#605dec] [&.btn--primary]:border [&.btn--primary]:border-solid [&.btn--primary]:border-[#605dec] [&.btn--primary]:text-white [&.btn--primary:hover]:bg-[#4f4ad6] [&.btn--disabled]:bg-[#eceef5] [&.btn--disabled]:border [&.btn--disabled]:border-solid [&.btn--disabled]:border-[#dfe2ee] [&.btn--disabled]:text-[#8a91ab] [&.btn--disabled]:cursor-not-allowed" :class="canPay && !needLogin ? 'btn--primary' : 'btn--disabled'" :disabled="!canPay || needLogin" @click="pay">
            Confirm and pay
          </button>
        </div>
      </section>

      <aside class="sticky top-[24px] pt-[38px] max-[901px]:[position:static] max-[901px]:pt-[0] max-[901px]:[order:-1]">
        <div class="border border-solid border-[#e0e3ef] rounded-[6px] [padding:6px_14px]">
          <div v-for="l in legs" :key="l.leg" class="flex items-center gap-[10px] [padding:10px_0] [&:not(:first-child)]:[border-top:1px_solid_#f0f1f7]">
            <span class="[flex:none] w-[28px] h-[28px] rounded-[50%] flex items-center justify-center text-[0.8rem] bg-white text-[#605dec] font-bold [box-shadow:0_0_0_1px_#e0e3ef]">
              <img class="w-[18px] h-[18px] [object-fit:contain]" v-if="l.flight?.logoSrc" :src="l.flight.logoSrc" :alt="l.flight.airline" />
              <template v-else>{{ l.flight?.airline.charAt(0) }}</template>
            </span>
            <div class="flex flex-col flex-1">
              <strong class="text-[0.65rem] font-semibold">{{ l.flight?.airline }}</strong>
              <span class="text-[0.62rem] text-[#8b87e8]">{{ l.from }} → {{ l.to }}<template v-if="l.date"> · {{ l.date }}</template></span>
              <span class="text-[0.6rem] text-[#2fa17a] font-semibold">Seat {{ l.seat || '--' }}</span>
            </div>
            <div v-if="l.flight" class="flex flex-col items-end text-[0.6rem]">
              <strong class="font-semibold">{{ l.flight.duration }}</strong>
              <strong class="font-semibold">{{ l.flight.time }}</strong>
              <span class="text-[#7c8db0]">{{ l.flight.stops === 'Nonstop' ? 'Nonstop' : l.flight.stopDetail }}</span>
            </div>
          </div>
        </div>

        <dl class="[margin:22px_0_18px] [padding:0_4px]">
          <div class="flex justify-between mb-[8px] text-[0.65rem] text-[#6e7491]" v-for="l in legs" :key="'p' + l.leg">
            <dt class="m-[0]">{{ l.title }}<template v-if="paxCount > 1"> × {{ paxCount }}</template></dt>
            <dd class="m-[0]">{{ money((l.flight?.price ?? 0) * paxCount) }}</dd>
          </div>
          <div class="flex justify-between mb-[8px] text-[0.65rem] text-[#6e7491]" v-if="seatUpgrade > 0"><dt class="m-[0]">Seat upgrade<template v-if="upgradeCount > 1"> × {{ upgradeCount }}</template></dt><dd class="m-[0]">{{ money(seatUpgrade) }}</dd></div>
          <div class="flex justify-between mb-[8px] text-[0.65rem] font-semibold text-[#27273f]"><dt class="m-[0]">Subtotal</dt><dd class="m-[0]">{{ money(subtotal) }}</dd></div>
          <div class="flex justify-between mb-[8px] text-[0.65rem] font-semibold text-[#27273f]"><dt class="m-[0]">Taxes and Fees</dt><dd class="m-[0]">{{ money(taxes) }}</dd></div>
          <div class="flex justify-between mb-[8px] text-[0.65rem] font-semibold text-[#27273f]"><dt class="m-[0]">Total</dt><dd class="m-[0]">{{ money(total) }}</dd></div>
        </dl>

        <button type="button" class="rounded-[4px] text-[0.72rem] font-semibold cursor-pointer [transition:background_0.15s] block ml-[auto] [padding:9px_14px] [&.btn--outline]:bg-white [&.btn--outline]:border [&.btn--outline]:border-solid [&.btn--outline]:border-[#605dec] [&.btn--outline]:text-[#605dec] [&.btn--outline:hover]:bg-[#f0f0ff] [&.btn--primary]:bg-[#605dec] [&.btn--primary]:border [&.btn--primary]:border-solid [&.btn--primary]:border-[#605dec] [&.btn--primary]:text-white [&.btn--primary:hover]:bg-[#4f4ad6] [&.btn--disabled]:bg-[#eceef5] [&.btn--disabled]:border [&.btn--disabled]:border-solid [&.btn--disabled]:border-[#dfe2ee] [&.btn--disabled]:text-[#8a91ab] [&.btn--disabled]:cursor-not-allowed" :class="canPay && !needLogin ? 'btn--primary' : 'btn--disabled'" :disabled="!canPay || needLogin" @click="pay">
          Confirm and pay
        </button>
      </aside>
    </main>

    <AppFooter />
  </div>
</template>