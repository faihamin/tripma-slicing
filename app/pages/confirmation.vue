<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useFlightStore, AIRPORT_NAMES } from '~/stores/flight'
import { useBooking } from '~/composables/useBooking'

const store = useFlightStore()
const { passengerName, paxCount, legs, seatUpgrade, taxes, total, money } = useBooking()

onMounted(() => {
  if (!store.bookingRef) navigateTo('/')
})

const sp = computed(() => store.searchParams)
const firstName = computed(() => store.passenger.firstName || 'Sofia')
const toName = computed(() => AIRPORT_NAMES[sp.value.to] || sp.value.to)

const legPrice = (price?: number) => (price ?? 0) * paxCount.value

const emails = ref(['', '', ''])
const shownEmails = ref(1)
const sent = ref(false)

function addEmail() {
  if (shownEmails.value < emails.value.length) shownEmails.value++
}

function sendItinerary() {
  if (emails.value.slice(0, shownEmails.value).some((e) => e.trim())) sent.value = true
}

function bookAnother() {
  store.resetBooking()
  navigateTo('/')
}

/* ---------- Map: airport coordinates (1000 x 300 viewBox) ---------- */
const AIRPORT_COORDS: Record<string, [number, number]> = {
  NRT: [760, 150],
  HND: [765, 155],
  KIX: [745, 162],
  SFO: [200, 165],
  LAX: [215, 185],
  JFK: [300, 130],
  LHR: [470, 90],
  CDG: [485, 100],
  FRA: [500, 95],
  SYD: [820, 230],
  MEL: [800, 240],
  SIN: [700, 200],
  HKG: [730, 175],
  BKK: [690, 185],
  ICN: [755, 140],
  PEK: [720, 130],
  PVG: [745, 150],
  DXB: [590, 150],
  DEL: [650, 155],
  YYZ: [290, 120],
  GRU: [330, 260],
  CPT: [520, 250],
}

const fromPos = computed<[number, number]>(
  () => AIRPORT_COORDS[sp.value.from] ?? [300, 210],
)
const toPos = computed<[number, number]>(
  () => AIRPORT_COORDS[sp.value.to] ?? [740, 165],
)

const routePath = computed(() => {
  const [x1, y1] = fromPos.value
  const [x2, y2] = toPos.value
  const cx = (x1 + x2) / 2
  const cy = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.25
  return `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`
})

const fromLabel = computed(() => ({
  x: fromPos.value[0] - 30,
  y: fromPos.value[1] + 32,
}))
const toLabel = computed(() => ({
  x: toPos.value[0] + 12,
  y: toPos.value[1] - 10,
}))

const hotels = [
  { name: 'Ryokan Japan', price: 429, desc: 'Enjoy views of the garden from your room', img: '/images/ryokan-japan.jpg' },
  { name: 'Bessho SASA', price: 529, desc: 'Japanese ryokan with private onsen bath', img: '/images/besho-sasa.jpg' },
  { name: 'HOTEL THE FLAG 大阪心斎橋', price: 139, desc: 'Modern hotel in the heart of Osaka', img: '/images/flights-hotel-maihama.jpg' },
  { name: '9 Hours Shinjuku', price: 59, desc: 'A convenient capsule hotel at Shinjuku station', img: '/images/flights-hotel-shinjuku.jpg' },
]

const experiences = [
  { name: 'Nihon Kimono', price: 89, desc: 'Wear the national dress of Japan around the city', img: '/images/nihon-kimono.jpg' },
  { name: 'TeamLab Borderless', price: 39, desc: 'A modern sensory experience of light and sound', img: '/images/teamlab.jpg' },
]

function hideImg(e: Event) {
  ;(e.target as HTMLImageElement).style.display = 'none'
}
</script>

<template>
  <div class="done-page">
    <AppHeader />

    <main v-if="store.bookingRef" class="layout">
      <div class="main">
        <div class="banner">
          <span>
            Your flight has been booked successfully! Your confirmation number is
            <strong>#{{ store.bookingRef }}</strong>
          </span>
        </div>

        <h1 class="hello">Bon voyage, {{ firstName }}!</h1>
        <p class="conf">Confirmation number: <strong>#{{ store.bookingRef }}</strong></p>

        <p class="thanks">
          Thank you for booking your travel with Tripma! Below is a summary of your trip to
          {{ toName }}. We've sent a copy of your booking confirmation to your email address.
          You can also find this page again in <a href="#" @click.prevent>My trips</a>.
        </p>

        <h2 class="title">Flight summary</h2>

        <div v-for="l in legs" :key="l.leg" class="summary-leg">
          <h3>{{ l.leg === 'depart' ? 'Departing' : 'Arriving' }} {{ l.date }}</h3>

          <div class="flight-row">
            <span class="logo">
              <img
                v-if="l.flight?.logoSrc"
                :src="l.flight.logoSrc"
                :alt="l.flight.airline"
                @error="hideImg"
              />
              <template v-else>{{ l.flight?.airline.charAt(0) }}</template>
            </span>

            <div class="col">
              <strong>{{ l.flight?.time }}</strong>
              <span>{{ l.flight?.airline }}</span>
            </div>

            <div class="col">
              <strong>{{ l.flight?.duration }}</strong>
              <span>{{ l.from }}-{{ l.to }}</span>
            </div>

            <div class="col">
              <strong>{{ l.flight?.stops }}</strong>
            </div>

            <div class="col col--right">
              <strong>{{ money(legPrice(l.flight?.price)) }}</strong>
              <span>Seat {{ l.seat || '--' }}</span>
            </div>
          </div>

          <p class="seat-line">
            Seat number: {{ l.seat || '--' }}, {{ l.flight?.airline }}<template v-if="passengerName">, {{ passengerName }}</template>
          </p>
        </div>

        <h2 class="title">Price breakdown</h2>

        <dl class="prices">
          <div v-for="l in legs" :key="l.leg">
            <dt>{{ l.leg === 'depart' ? 'Departing Flight' : 'Arriving Flight' }}</dt>
            <dd>{{ money(legPrice(l.flight?.price)) }}</dd>
          </div>

          <div v-if="seatUpgrade > 0">
            <dt>Seat upgrade</dt>
            <dd>{{ money(seatUpgrade) }}</dd>
          </div>

          <div>
            <dt>Taxes and Fees</dt>
            <dd>{{ money(taxes) }}</dd>
          </div>

          <div class="total">
            <dt>Amount paid</dt>
            <dd>{{ money(total) }}</dd>
          </div>
        </dl>

        <TripExtras/>

        <h2 class="title">Payment method</h2>

        <div class="card">
          <span class="card__brand">VISA</span>
          <span class="card__name">{{ passengerName || 'Sofia Knowles' }}</span>
          <span class="card__num">•••• •••• •••• 3456</span>
        </div>

        <h2 class="title">Share your travel itinerary</h2>
        <p class="muted">
          You can email your itinerary to anyone by entering their email address here.
        </p>

        <div class="share">
          <input
            v-for="n in shownEmails"
            :key="n"
            v-model="emails[n - 1]"
            type="email"
            placeholder="Email address"
          />

          <div class="share__actions">
            <button type="button" class="btn btn--primary" @click="sendItinerary">
              Email itinerary
            </button>

            <button type="button" class="link" @click="addEmail">
              Add another
            </button>
          </div>

          <p v-if="sent" class="ok">Itinerary sent.</p>
        </div>

        <h2 class="title">Flight route</h2>

        <div class="map">
          <div class="map__box">
            <svg
              viewBox="0 0 1000 300"
              class="map__svg"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#4b44d6" />
                  <stop offset="100%" stop-color="#7b5cff" />
                </linearGradient>

                <filter id="routeShadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow
                    dx="0"
                    dy="2"
                    stdDeviation="3"
                    flood-color="#4b44d6"
                    flood-opacity="0.35"
                  />
                </filter>
              </defs>

              <image
                href="/images/hero-map2.png"
                x="0"
                y="0"
                width="1000"
                height="300"
                preserveAspectRatio="xMidYMid meet"
              />

              <!-- Subtle graticule -->
              <g stroke="#ffffff" stroke-opacity="0.35" stroke-width="0.75">
                <line v-for="x in [200, 400, 600, 800]" :key="`v${x}`" :x1="x" y1="0" :x2="x" y2="300" />
                <line v-for="y in [100, 200]" :key="`h${y}`" x1="0" :y1="y" x2="1000" :y2="y" />
              </g>

              <!-- Route arc -->
              <path
                :d="routePath"
                fill="none"
                stroke="url(#routeGrad)"
                stroke-width="4"
                stroke-linecap="round"
                filter="url(#routeShadow)"
              />

              <!-- Endpoint markers -->
              <circle
                :cx="fromPos[0]"
                :cy="fromPos[1]"
                r="6"
                fill="#4b44d6"
                stroke="#ffffff"
                stroke-width="2"
              />
              <circle
                :cx="toPos[0]"
                :cy="toPos[1]"
                r="6"
                fill="#7b5cff"
                stroke="#ffffff"
                stroke-width="2"
              />

              <!-- Labels -->
              <text :x="fromLabel.x" :y="fromLabel.y" class="route-label">
                {{ sp.from || 'NRT' }}
              </text>
              <text :x="toLabel.x" :y="toLabel.y" class="route-label">
                {{ sp.to || 'SFO' }}
              </text>
            </svg>
          </div>
        </div>

        
      </div>

      <aside class="aside">
        <h2 class="aside__title">Shop hotels</h2>

        <p class="muted">
          Tripma partners with thousands of hotels to get you the best deal.
          Save up to 30% when you add a hotel to your trip.
        </p>

        <a
          v-for="h in hotels"
          :key="h.name"
          href="#"
          class="promo"
          @click.prevent
        >
          <div class="promo__img">
            <img :src="h.img" :alt="h.name" @error="hideImg" />
          </div>

          <div class="promo__info">
            <div class="promo__top">
              <strong>{{ h.name }}</strong>
              <span>${{ h.price }}</span>
            </div>

            <p>{{ h.desc }}</p>
          </div>
        </a>

        <button type="button" class="btn btn--outline full" @click.prevent>
          Shop all hotels
        </button>

        <h2 class="aside__title aside__title--gap">
          Find unique experiences
        </h2>

        <p class="muted">
          Find events and authentic cultural experiences available exclusively to Tripma users.
        </p>

        <a
          v-for="x in experiences"
          :key="x.name"
          href="#"
          class="promo"
          @click.prevent
        >
          <div class="promo__img">
            <img :src="x.img" :alt="x.name" @error="hideImg" />
          </div>

          <div class="promo__info">
            <div class="promo__top">
              <strong>{{ x.name }}</strong>
              <span>${{ x.price }}</span>
            </div>

            <p>{{ x.desc }}</p>
          </div>
        </a>

        <button type="button" class="btn btn--outline full" @click.prevent>
          View all experiences
        </button>
      </aside>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.done-page {
  background: #fff;
  color: #27273f;
}

.layout {
  max-width: 1040px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 48px;
  align-items: start;
}

.banner {
  padding: 10px 14px;
  margin-bottom: 20px;
  border: 1px solid #9ee3cf;
  border-radius: 4px;
  background: #e7faf4;
  color: #1e8a6c;
  font-size: 0.68rem;
}

.hello {
  font-size: 1rem;
  font-weight: 600;
  color: #605dec;
  margin: 0 0 6px;
}

.conf {
  font-size: 0.72rem;
  margin: 0 0 8px;
}

.thanks {
  font-size: 0.7rem;
  line-height: 1.6;
  color: #6e7491;
  margin: 0 0 24px;
}

.thanks a,
.link {
  color: #605dec;
}

.title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #605dec;
  margin: 26px 0 10px;
}

.muted {
  font-size: 0.68rem;
  line-height: 1.5;
  color: #6e7491;
  margin: 0 0 12px;
}

.summary-leg {
  margin-bottom: 14px;
}

.summary-leg h3 {
  font-size: 0.72rem;
  font-weight: 500;
  margin: 0 0 6px;
}

.flight-row {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 8px 10px;
  border: 1px solid #e0e3ef;
  border-radius: 6px;
  font-size: 0.68rem;
}

.logo {
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #605dec;
  font-weight: 700;
  box-shadow: 0 0 0 1px #e0e3ef;
}

.logo img {
  width: 18px;
  height: 18px;
  object-fit: contain;
}

.col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.col span {
  font-size: 0.6rem;
  color: #7c8db0;
}

.col--right {
  text-align: right;
}

.seat-line {
  font-size: 0.62rem;
  color: #7c8db0;
  margin: 6px 0 0;
}

.prices {
  margin: 0;
  max-width: 420px;
}

.prices > div {
  display: flex;
  justify-content: space-between;
  margin-bottom: 7px;
  font-size: 0.7rem;
  color: #6e7491;
}

.prices dt,
.prices dd {
  margin: 0;
}

.prices .total {
  padding-top: 8px;
  border-top: 1px solid #e0e3ef;
  font-weight: 700;
  color: #27273f;
}

.card {
  position: relative;
  width: 210px;
  height: 118px;
  padding: 14px 16px;
  border-radius: 10px;
  background: linear-gradient(135deg, #ee5f87, #f47ca0);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card__brand {
  font-weight: 800;
  font-style: italic;
  font-size: 1.1rem;
}

.card__name {
  font-size: 0.65rem;
}

.card__num {
  font-size: 0.6rem;
  letter-spacing: 1px;
}

.share {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 320px;
}

.share input {
  height: 32px;
  padding: 0 10px;
  border: 1px solid #cbd2e9;
  border-radius: 4px;
  font-size: 0.68rem;
}

.share input:focus {
  outline: none;
  border-color: #605dec;
}

.share__actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 4px;
}

.link {
  background: none;
  border: none;
  font-size: 0.68rem;
  cursor: pointer;
}

.ok {
  font-size: 0.65rem;
  color: #1e8a6c;
  margin: 0;
}

.map {
  padding: 0;
}

.map__box {
  border-radius: 16px;
  overflow: hidden;
  background: #eef0ff;
  border: 1px solid #d9dcff;
  box-shadow: 0 6px 24px rgba(96, 93, 236, 0.14);
}

.map__svg {
  width: 100%;
  aspect-ratio: 1000 / 300;
  display: block;
}

.route-label {
  font-size: 18px;
  font-weight: 800;
  fill: #2a209c;
  letter-spacing: 1px;
  paint-order: stroke;
  stroke: #ffffff;
  stroke-width: 3px;
}

.again {
  margin-top: 28px;
}

.btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 500;
  cursor: pointer;
}

.btn--primary {
  background: #605dec;
  border: 1px solid #605dec;
  color: #fff;
}

.btn--primary:hover {
  background: #4f4ad6;
}

.btn--outline {
  background: #fff;
  border: 1px solid #605dec;
  color: #605dec;
}

.btn--outline:hover {
  background: #f0f0ff;
}

.full {
  width: 100%;
  margin-top: 4px;
}

.aside__title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #605dec;
  margin: 0 0 6px;
}

.aside__title--gap {
  margin-top: 28px;
}

.promo {
  display: block;
  margin-bottom: 14px;
  border-radius: 6px;
  box-shadow: 0 1px 6px rgba(39, 39, 63, 0.12);
  overflow: hidden;
  color: inherit;
  text-decoration: none;
}

.promo__img {
  height: 104px;
  background: linear-gradient(135deg, #c9c7fb, #e7e6ff);
}

.promo__img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.promo__info {
  padding: 8px 10px 10px;
}

.promo__top {
  display: flex;
  justify-content: space-between;
  font-size: 0.68rem;
}

.promo__top span {
  color: #6e7491;
}

.promo p {
  font-size: 0.6rem;
  line-height: 1.4;
  color: #6e7491;
  margin: 4px 0 0;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>