<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useFlightStore, SEAT_UPGRADE_PRICE, TAX_RATE, BUSINESS_LAST_ROW, type Leg, type Flight } from '~/stores/flight'
import { useAuthStore } from '~/stores/auth'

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

const passengerName = computed(() => `${store.passenger.firstName} ${store.passenger.lastName}`.trim())
const paxCount = computed(() => store.searchParams.adults + store.searchParams.minors)

type FlightT = Flight
type LegInfo = { leg: Leg; title: string; from: string; to: string; date: string; seat: string; flight: FlightT | null }

const legs = computed<LegInfo[]>(() => {
  const sp = store.searchParams
  const list: LegInfo[] = [
    { leg: 'depart', title: 'Departing flight', from: sp.from, to: sp.to, date: sp.departDate, seat: store.seats.depart, flight: store.selectedFlight },
  ]
  if (sp.roundTrip) {
    list.push({
      leg: 'arrive', title: 'Return flight', from: sp.to, to: sp.from, date: sp.returnDate,
      seat: store.seats.arrive, flight: store.selectedReturnFlight ?? store.selectedFlight,
    })
  }
  return list
})

const isUpgrade = (seat: string) => !!seat && parseInt(seat) <= BUSINESS_LAST_ROW
const upgradeCount = computed(() => legs.value.filter((l) => isUpgrade(l.seat)).length)

const ticketTotal = computed(() => legs.value.reduce((sum, l) => sum + (l.flight?.price ?? 0), 0) * paxCount.value)
const seatUpgrade = computed(() => upgradeCount.value * SEAT_UPGRADE_PRICE)
const subtotal = computed(() => ticketTotal.value + seatUpgrade.value)
const taxes = computed(() => Math.round(subtotal.value * TAX_RATE))
const total = computed(() => subtotal.value + taxes.value)
const money = (n: number) => `$${n.toLocaleString('en-US')}`

if (passengerName.value) cardName.value = passengerName.value
email.value = store.passenger.email || store.passenger.phone || ''
watch(billingSame, (on) => {
  if (on && !cardName.value && passengerName.value) cardName.value = passengerName.value
})

function onCardNumber(e: Event) {
  const el = e.target as HTMLInputElement
  const clean = el.value.replace(/\D/g, '').slice(0, 16)
  cardNumber.value = clean
  if (el.value !== clean) el.value = clean
}
function onExpiry(e: Event) {
  const el = e.target as HTMLInputElement
  const d = el.value.replace(/\D/g, '').slice(0, 4)
  const formatted = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
  expiry.value = formatted
  if (el.value !== formatted) el.value = formatted
}
function onCcv(e: Event) {
  const el = e.target as HTMLInputElement
  const clean = el.value.replace(/\D/g, '').slice(0, 4)
  ccv.value = clean
  if (el.value !== clean) el.value = clean
}

const cardValid = computed(
  () =>
    cardName.value.trim().length > 0 &&
    cardNumber.value.length === 16 &&
    /^\d{2}\/\d{2}$/.test(expiry.value) &&
    ccv.value.length >= 3,
)
const accountValid = computed(() => true)
const canPay = computed(() => method.value !== 'card' || cardValid.value)

const pwStrength = computed(() => {
  const p = password.value
  if (!p) return null
  if (p.length < 8) return { text: 'Weak password', cls: 'weak' }
  const score = [/[A-Z]/.test(p), /[a-z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length
  if (score >= 3) return { text: 'Strong password', cls: 'strong' }
  return { text: 'Medium password', cls: 'medium' }
})

const isRedirecting = ref(false)

function confirmAndPay() {
  if (!canPay.value || isRedirecting.value) return
  if (!auth.isLoggedIn) {
    auth.openLoginModal()
    return
  }

  // Simpan trip ke akun user sebelum ke confirmation
  auth.saveTrip({
    airline: store.selectedFlight?.airline,
    from: store.searchParams.from,
    to: store.searchParams.to,
    departDate: store.searchParams.departDate,
    returnDate: store.searchParams.returnDate,
    seatDepart: store.seats.depart,
    seatArrive: store.seats.arrive,
    price: total.value,
  })

  isRedirecting.value = true
  navigateTo('/confirmation')
}
</script>

<template>
  <div class="pay-page">
    <AppHeader />

    <main class="pay-layout">
      <section class="pay-form">
        <h1>Payment method</h1>
        <p class="lead">Select a payment method below. Tripma processes your payment securely with end-to-end encryption.</p>

        <div class="methods" role="tablist">
          <button
            v-for="m in methods"
            :key="m.id"
            type="button"
            role="tab"
            class="method"
            :class="{ active: method === m.id }"
            :aria-selected="method === m.id"
            @click="method = m.id"
          >
            <span class="ic">
              <svg v-if="m.id === 'card'" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" />
              </svg>
              <b v-else-if="m.id === 'google'" class="glyph">G</b>
              <svg v-else-if="m.id === 'apple'" viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
              </svg>
              <b v-else-if="m.id === 'paypal'" class="glyph glyph--italic">P</b>
              <b v-else class="glyph">⊗</b>
            </span>
            {{ m.label }}
          </button>
        </div>

        <template v-if="method === 'card'">
          <h2>Credit card details</h2>

          <label class="check">
            <input v-model="billingSame" type="checkbox" />
            <span>Billing address is same as Passenger 1</span>
          </label>

          <input v-model="cardName" class="field" type="text" placeholder="Name on card" autocomplete="cc-name" />
          <input
            v-model="cardNumber"
            class="field"
            type="text"
            inputmode="numeric"
            placeholder="Card number"
            autocomplete="cc-number"
            @input="onCardNumber"
            @change="onCardNumber"
            @blur="onCardNumber"
          />

          <div class="row-2">
            <div>
              <input
                v-model="expiry"
                class="field"
                type="text"
                inputmode="numeric"
                placeholder="Expiration date"
                autocomplete="cc-exp"
                @input="onExpiry"
                @change="onExpiry"
                @blur="onExpiry"
              />
              <small class="hint">MM/YY</small>
            </div>
            <div class="field-icon">
              <input
                v-model="ccv"
                class="field"
                type="text"
                inputmode="numeric"
                placeholder="CCV"
                autocomplete="cc-csc"
                @input="onCcv"
                @change="onCcv"
                @blur="onCcv"
              />
              <span class="info" title="3 or 4 digit code on your card">ⓘ</span>
            </div>
          </div>

          <h2>Create an account</h2>
          <p class="small">
            Tripma is free to use as a guest, but if you create an account today, you can save and view flights, manage your trips, earn rewards, and more.
          </p>

          <label class="check">
            <input v-model="saveAccount" type="checkbox" />
            <span>Save card and create account for later</span>
          </label>

          <input v-model="email" class="field" type="text" placeholder="Email address or phone number" autocomplete="username" />

          <div class="field-icon">
            <input
              v-model="password"
              class="field"
              :type="showPw ? 'text' : 'password'"
              placeholder="Password"
              autocomplete="new-password"
            />
            <button type="button" class="eye" :aria-label="showPw ? 'Hide password' : 'Show password'" @click="showPw = !showPw">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                <circle cx="12" cy="12" r="3" />
                <path v-if="showPw" d="M3 3l18 18" />
              </svg>
            </button>
          </div>
          <small v-if="pwStrength" class="strength" :class="pwStrength.cls">{{ pwStrength.text }}</small>
        </template>

        <p v-else class="redirect">
          You'll be redirected to {{ methods.find((m) => m.id === method)?.label }} to complete your payment securely.
        </p>

        <div class="or"><span>or</span></div>

        <button type="button" class="social">
          <b class="glyph g">G</b> Sign up with Google
        </button>
        <button type="button" class="social">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
            <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
          </svg>
          Continue with Apple
        </button>
        <button type="button" class="social">
          <b class="glyph fb">f</b> Continue with Facebook
        </button>

        <h2 class="policy-title">Cancellation policy</h2>
        <p class="small">
          This flight has a flexible cancellation policy. If you cancel or change your flight up to 30 days before the departure date, you are eligible for a free refund. All flights booked on Tripma are backed by our satisfaction guarantee, however cancellation policies vary by airline. See the
          <a href="#" class="link">full cancellation policy</a> for this flight.
        </p>

        <div class="bottom-actions">
          <button type="button" class="btn btn--outline" @click="navigateTo('/seats')">Back to seat select</button>
          <button type="button" class="btn" :class="canPay ? 'btn--primary' : 'btn--disabled'" :disabled="!canPay" @click="confirmAndPay">
            Confirm and pay
          </button>
        </div>
      </section>

      <aside class="summary">
        <div class="flights-card">
          <div v-for="l in legs" :key="l.leg" class="flight">
            <span class="logo-dot">
              <img v-if="l.flight?.logoSrc" :src="l.flight.logoSrc" :alt="l.flight.airline" />
              <template v-else>{{ l.flight?.airline.charAt(0) }}</template>
            </span>
            <div class="flight__l">
              <strong>{{ l.flight?.airline }}</strong>
              <span class="code">{{ l.from }} → {{ l.to }}<template v-if="l.date"> · {{ l.date }}</template></span>
              <span class="seat-tag">Seat {{ l.seat || '--' }}</span>
            </div>
            <div v-if="l.flight" class="flight__r">
              <strong>{{ l.flight.duration }}</strong>
              <strong>{{ l.flight.time }}</strong>
              <span>{{ l.flight.stops === 'Nonstop' ? 'Nonstop' : l.flight.stopDetail }}</span>
            </div>
          </div>
        </div>

        <dl class="prices">
          <div v-for="l in legs" :key="'p' + l.leg">
            <dt>{{ l.title }}<template v-if="paxCount > 1"> × {{ paxCount }}</template></dt>
            <dd>{{ money((l.flight?.price ?? 0) * paxCount) }}</dd>
          </div>
          <div v-if="seatUpgrade > 0"><dt>Seat upgrade<template v-if="upgradeCount > 1"> × {{ upgradeCount }}</template></dt><dd>{{ money(seatUpgrade) }}</dd></div>
          <div class="bold"><dt>Subtotal</dt><dd>{{ money(subtotal) }}</dd></div>
          <div class="bold"><dt>Taxes and Fees</dt><dd>{{ money(taxes) }}</dd></div>
          <div class="bold"><dt>Total</dt><dd>{{ money(total) }}</dd></div>
        </dl>

        <button type="button" class="btn pay-side" :class="canPay ? 'btn--primary' : 'btn--disabled'" :disabled="!canPay" @click="confirmAndPay">
          Confirm and pay
        </button>
      </aside>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.pay-page { background: #fff; color: #27273f; }
.pay-layout { display: grid; grid-template-columns: minmax(0, 560px) 330px; justify-content: space-between; gap: 3rem; max-width: 1040px; margin: 0 auto; padding: 2.5rem 2rem 4rem; align-items: start; }
.pay-form h1 { font-size: 1.05rem; font-weight: 600; color: #605dec; margin: 0 0 8px; }
.lead { font-size: 0.75rem; line-height: 1.5; color: #6e7491; margin: 0 0 14px; }
.pay-form h2 { font-size: 0.8rem; font-weight: 600; color: #6e7491; margin: 26px 0 10px; }
.small { font-size: 0.68rem; line-height: 1.55; color: #7c8db0; margin: 0 0 12px; }
.link { color: #605dec; text-decoration: none; }
.link:hover { text-decoration: underline; }
.methods { display: flex; border: 1px solid #605dec; border-radius: 4px; overflow: hidden; }
.method { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 9px 6px; border: none; border-right: 1px solid #605dec; background: #fff; color: #605dec; font-size: 0.68rem; font-weight: 600; cursor: pointer; transition: background 0.15s; }
.method:last-child { border-right: none; }
.method:hover:not(.active) { background: #f0f0ff; }
.method.active { background: #605dec; color: #fff; }
.ic { display: inline-flex; align-items: center; }
.glyph { font-size: 0.72rem; font-weight: 700; line-height: 1; }
.glyph--italic { font-style: italic; }
.check { display: flex; align-items: center; gap: 8px; margin: 0 0 14px; font-size: 0.68rem; color: #6e7491; cursor: pointer; }
.check input { width: 12px; height: 12px; accent-color: #605dec; margin: 0; }
.field { display: block; width: 100%; box-sizing: border-box; height: 32px; margin: 0 0 14px; padding: 0 10px; border: 1px solid #cbd2e9; border-radius: 4px; background: #fff; font: inherit; font-size: 0.75rem; color: #27273f; }
.field::placeholder { color: #7c8db0; }
.field:focus { outline: none; border-color: #605dec; box-shadow: 0 0 0 2px rgba(96, 93, 236, 0.15); }
.row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.hint { display: block; margin: -10px 0 10px; font-size: 0.55rem; color: #7c8db0; }
.field-icon { position: relative; }
.field-icon .field { padding-right: 32px; }
.info { position: absolute; top: 7px; right: 10px; font-size: 0.8rem; color: #7c8db0; cursor: help; }
.eye { position: absolute; top: 0; right: 0; height: 32px; width: 34px; border: none; background: transparent; color: #605dec; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.strength { display: block; margin: -8px 0 12px; font-size: 0.58rem; }
.strength.strong { color: #2fa17a; }
.strength.medium { color: #d99a1c; }
.strength.weak { color: #e0455f; }
.redirect { margin: 22px 0 6px; padding: 14px; border: 1px dashed #cbd2e9; border-radius: 6px; font-size: 0.75rem; color: #6e7491; }
.or { display: flex; align-items: center; gap: 10px; margin: 26px 0 16px; font-size: 0.6rem; color: #7c8db0; }
.or::before, .or::after { content: ''; flex: 1; height: 1px; background: #e0e3ef; }
.social { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 32px; margin: 0 0 12px; border: 1px solid #605dec; border-radius: 4px; background: #fff; color: #605dec; font-size: 0.72rem; font-weight: 500; cursor: pointer; }
.social:hover { background: #f0f0ff; }
.social .g { color: #ea4335; font-size: 0.8rem; }
.social .fb { display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border-radius: 3px; background: #3b5998; color: #fff; font-size: 0.65rem; }
.policy-title { margin-top: 34px !important; }
.btn { padding: 9px 16px; border-radius: 4px; font-size: 0.72rem; font-weight: 600; cursor: pointer; transition: background 0.15s; }
.btn--outline { background: #fff; border: 1px solid #605dec; color: #605dec; }
.btn--outline:hover { background: #f0f0ff; }
.btn--primary { background: #605dec; border: 1px solid #605dec; color: #fff; }
.btn--primary:hover { background: #4f4ad6; }
.btn--disabled { background: #eceef5; border: 1px solid #dfe2ee; color: #8a91ab; cursor: not-allowed; }
.bottom-actions { display: flex; gap: 12px; margin-top: 26px; }
.summary { position: sticky; top: 24px; padding-top: 38px; }
.flights-card { border: 1px solid #e0e3ef; border-radius: 6px; padding: 6px 14px; }
.flight { display: flex; align-items: center; gap: 10px; padding: 10px 0; }
.flight + .flight { border-top: 1px solid #f0f1f7; }
.logo-dot { flex: none; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; background: #fff; color: #605dec; font-weight: 700; box-shadow: 0 0 0 1px #e0e3ef; }
.logo-dot img { width: 18px; height: 18px; object-fit: contain; }
.seat-tag { font-size: 0.6rem; color: #2fa17a; font-weight: 600; }
.flight__l { display: flex; flex-direction: column; flex: 1; }
.flight__l strong { font-size: 0.65rem; font-weight: 600; }
.code { font-size: 0.62rem; color: #8b87e8; }
.flight__r { display: flex; flex-direction: column; align-items: flex-end; font-size: 0.6rem; }
.flight__r strong { font-weight: 600; }
.flight__r span { color: #7c8db0; }
.prices { margin: 22px 0 18px; padding: 0 4px; }
.prices > div { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.65rem; color: #6e7491; }
.prices dt, .prices dd { margin: 0; }
.prices .bold { font-weight: 600; color: #27273f; }
.pay-side { display: block; margin-left: auto; padding: 9px 14px; }
@media (max-width: 900px) {
  .pay-layout { grid-template-columns: 1fr; padding: 1.5rem 1rem 3rem; }
  .summary { position: static; padding-top: 0; order: -1; }
  .methods { flex-wrap: wrap; }
  .method { flex: 1 1 33%; border-bottom: 1px solid #605dec; }
}
</style>