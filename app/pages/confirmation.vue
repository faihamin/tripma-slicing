<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFlightStore } from '~/stores/flight'

const store = useFlightStore()

const confirmationNumber = ref('J8D2M4S0T387')
const shareEmails = ref(['', ''])

function addShareEmail() {
  shareEmails.value.push('')
}

function sendItinerary() {
  const list = shareEmails.value.filter((e) => e.trim())
  if (!list.length) return
  alert('Itinerary sent to: ' + list.join(', '))
}

const sp = computed(() => store.searchParams)
const departFlight = computed<any>(() => store.selectedFlight)
const returnFlight = computed<any>(() => store.selectedReturnFlight ?? store.selectedFlight)
const isRoundTrip = computed(() => store.searchParams.roundTrip)
const passenger = computed(() => store.passenger)

const totalPassengers = computed(() => (sp.value.adults || 0) + (sp.value.minors || 0))

const fullPassengerName = computed(() => {
  const p = passenger.value
  if (!p) return 'Savannah Retama'
  return `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim() || 'Savannah Retama'
})

function formatDate(dateStr: string) {
  if (!dateStr) return 'February 16th, 2021'
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  const day = d.getDate()
  const suffix =
    day % 10 === 1 && day !== 11 ? 'st' :
    day % 10 === 2 && day !== 12 ? 'nd' :
    day % 10 === 3 && day !== 13 ? 'rd' : 'th'
  return `${months[d.getMonth()]} ${day}${suffix}, ${d.getFullYear()}`
}

const cabinClass = computed(() => {
  const seat = store.seats?.depart
  if (!seat) return 'Economy'
  return parseInt(seat, 10) <= 5 ? 'Business' : 'Economy'
})

const departSeat = computed(() => store.seats?.depart || '10A')
const returnSeat = computed(() => store.seats?.arrive || '4B')

const departPrice = computed(() => departFlight.value?.price ?? 251)
const returnPrice = computed(() => returnFlight.value?.price ?? 251)

const subtotal = computed(() => {
  let sum = departPrice.value
  if (isRoundTrip.value) sum += returnPrice.value
  return sum * totalPassengers.value
})

const taxes = computed(() => Math.round(subtotal.value * 0.1))
const baggageFees = computed(() => 0)

const seatUpgrade = computed(() => {
  let count = 0
  if (parseInt(departSeat.value, 10) <= 5) count++
  if (isRoundTrip.value && parseInt(returnSeat.value, 10) <= 5) count++
  return count * 199
})

const totalAmount = computed(
  () => subtotal.value + taxes.value + baggageFees.value + seatUpgrade.value
)

const maskedCard = '•••• •••• •••• 3456'
const cardExp = '10/23'

const hotels = [
  {
    name: 'Ryokan In Japan',
    desc: 'Enjoy views of the garden from your room',
    price: 429,
    img: '/images/deals-kyoto.jpg',
  },
  {
    name: 'Beside SASA',
    desc: 'Japanese ryokan with private onsen bath',
    price: 529,
    img: '/images/deals-kenya.jpg',
  },
  {
    name: 'HOTEL THE FLAG 大阪心斎橋',
    desc: 'Modern hotel in the heart of Osaka',
    price: 139,
    img: '/images/deals-shanghai.jpg',
  },
  {
    name: '9 Hours Shinjuku',
    desc: 'A convenient capsule hotel at Shinjuku station',
    price: 59,
    img: '/images/deals-sydney.jpg',
  },
]

const experiences = [
  {
    name: 'Nihon Kimono',
    desc: 'Wear the national dress of Japan around the city',
    price: 89,
    img: '/images/flights-hotel-kaneyamaen.jpg',
  },
  {
    name: 'TeamLab Borderless',
    desc: 'A modern sensory experience of light and sound',
    price: 39,
    img: '/images/flights-hotel-maihama.jpg',
  },
]
</script>

<template>
  <div class="confirmation-page">
    <AppHeader />

    <div class="container">
      <!-- KOLOM KIRI -->
      <div class="main-col">
        <div class="success-banner">
          Your flight has been booked successfully! Your confirmation number is #{{ confirmationNumber }}
        </div>

        <h1 class="page-title">Bon voyage, {{ fullPassengerName }}!</h1>
        <p class="confirmation-id">
          Confirmation number: <strong>#{{ confirmationNumber }}</strong>
        </p>
        <p class="thanks-text">
          Thank you for booking your travel with Tripma! Below is a summary of your trip to
          {{ sp.to || 'Narita' }}. We've sent a copy of your booking confirmation to your email address.
          You can also find this page again in <NuxtLink to="/my-trips">My trips</NuxtLink>.
        </p>

        <!-- Flight summary -->
        <section class="section">
          <h2 class="section-title">Flight summary</h2>

          <div v-if="departFlight" class="flight-block">
            <p class="flight-date">Departing {{ formatDate(sp.departDate) }}</p>
            <div class="flight-card">
              <div class="flight-airline">
                <div class="airline-logo">
                  <img v-if="departFlight.logoSrc" :src="departFlight.logoSrc" :alt="departFlight.airline" />
                  <span v-else>🌺</span>
                </div>
                <div class="airline-name">
                  <strong>{{ departFlight.airline }}</strong>
                  <span>{{ departFlight.stops === 'Nonstop' ? 'Nonstop' : departFlight.stopDetail }}</span>
                </div>
              </div>
              <div class="flight-times">
                <strong>{{ departFlight.time }}</strong>
                <span>{{ departFlight.duration }}</span>
              </div>
              <div class="flight-stops">
                <strong>{{ departFlight.stops }}</strong>
                <span>{{ departFlight.stopDetail }}</span>
              </div>
              <div class="flight-price">
                <strong>${{ departPrice }}</strong>
                <span>{{ isRoundTrip ? 'round trip' : 'one way' }}</span>
              </div>
            </div>
            <p class="flight-meta">
              Seat {{ departSeat }} ({{ cabinClass }}, window), 1 checked bag
            </p>
          </div>

          <div v-if="isRoundTrip && returnFlight" class="flight-block">
            <p class="flight-date">Arriving {{ formatDate(sp.returnDate) }}</p>
            <div class="flight-card">
              <div class="flight-airline">
                <div class="airline-logo">
                  <img v-if="returnFlight.logoSrc" :src="returnFlight.logoSrc" :alt="returnFlight.airline" />
                  <span v-else>🌺</span>
                </div>
                <div class="airline-name">
                  <strong>{{ returnFlight.airline }}</strong>
                  <span>{{ returnFlight.stops === 'Nonstop' ? 'Nonstop' : returnFlight.stopDetail }}</span>
                </div>
              </div>
              <div class="flight-times">
                <strong>{{ returnFlight.time }}</strong>
                <span>{{ returnFlight.duration }}</span>
              </div>
              <div class="flight-stops">
                <strong>{{ returnFlight.stops }}</strong>
                <span>{{ returnFlight.stopDetail }}</span>
              </div>
              <div class="flight-price">
                <strong>${{ returnPrice }}</strong>
                <span>round trip</span>
              </div>
            </div>
            <p class="flight-meta">
              Seat {{ returnSeat }} ({{ cabinClass }}, window), 1 checked bag
            </p>
          </div>
        </section>

        <!-- Price breakdown -->
        <section class="section">
          <h2 class="section-title">Price breakdown</h2>
          <div class="price-table">
            <div class="price-row">
              <span>Departing Flight</span>
              <span>${{ departPrice }}</span>
            </div>
            <div v-if="isRoundTrip" class="price-row">
              <span>Arriving Flight</span>
              <span>${{ returnPrice }}</span>
            </div>
            <div class="price-row">
              <span>Baggage fees</span>
              <span>${{ baggageFees }}</span>
            </div>
            <div class="price-row">
              <span>Seat upgrade (Business)</span>
              <span>${{ seatUpgrade }}</span>
            </div>
            <div class="price-row">
              <span>Subtotal</span>
              <span>${{ subtotal }}</span>
            </div>
            <div class="price-row">
              <span>Taxes (10%)</span>
              <span>${{ taxes }}</span>
            </div>
            <div class="price-row price-row--total">
              <span>Amount paid</span>
              <span>${{ totalAmount }}</span>
            </div>
          </div>
        </section>

        <!-- Payment method -->
        <section class="section">
          <h2 class="section-title">Payment method</h2>
          <div class="visa-card">
            <div class="visa-logo">VISA</div>
            <div class="visa-name">{{ fullPassengerName }}</div>
            <div class="visa-number">{{ maskedCard }}</div>
            <div class="visa-exp">{{ cardExp }}</div>
          </div>
        </section>

        <!-- Share itinerary -->
        <section class="section">
          <h2 class="section-title">Share your travel itinerary</h2>
          <p class="share-desc">
            You can email your itinerary to anyone by entering their email address here:
          </p>
          <div v-for="(email, idx) in shareEmails" :key="idx" class="share-row">
            <input v-model="shareEmails[idx]" type="email" placeholder="Email address" />
          </div>
          <div class="share-actions">
            <button class="btn btn--primary" @click="sendItinerary">Email itinerary</button>
            <button class="btn btn--link" @click="addShareEmail">Add another</button>
          </div>
        </section>

        <!-- Flight Route -->
        <section class="section">
          <h2 class="section-title">Flight Route</h2>
          <div class="map-box">
            <img src="/images/hero-map.png" alt="Flight route map" class="map-img" />

            <svg class="map-route" viewBox="0 0 600 260" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M 140 125 Q 300 40 460 125"
                fill="none"
                stroke="#605dec"
                stroke-width="1.6"
                stroke-dasharray="5 5"
                stroke-linecap="round"
              />
              <circle cx="140" cy="125" r="4" fill="#605dec" />
              <circle cx="460" cy="125" r="4" fill="#605dec" />
            </svg>

            <span class="map-point map-point--from">{{ sp.from || 'LAX' }}</span>
            <span class="map-point map-point--to">{{ sp.to || 'ORD' }}</span>
            <span class="map-plane">✈</span>
          </div>
        </section>
      </div>

      <!-- KOLOM KANAN -->
      <aside class="side-col">
        <div class="aside-header">
          <h2 class="aside-title">Shop hotels</h2>
          <p class="aside-desc">
            Tripma partners with thousands of hotels to get you the best deal. Save up to 30% when you add a hotel to your trip.
          </p>
        </div>

        <NuxtLink v-for="hotel in hotels" :key="hotel.name" to="/hotels" class="promo-card">
          <img :src="hotel.img" :alt="hotel.name" class="promo-img" />
          <div class="promo-info">
            <div class="promo-top">
              <strong>{{ hotel.name }}</strong>
              <span>${{ hotel.price }}</span>
            </div>
            <p>{{ hotel.desc }}</p>
          </div>
        </NuxtLink>

        <NuxtLink to="/hotels" class="btn btn--outline full-width">Shop all hotels</NuxtLink>

        <div class="aside-header mt">
          <h2 class="aside-title">Find unique experiences</h2>
          <p class="aside-desc">
            Find events and authentic cultural experiences available exclusively to Tripma users.
          </p>
        </div>

        <NuxtLink v-for="exp in experiences" :key="exp.name" to="/experiences" class="promo-card">
          <img :src="exp.img" :alt="exp.name" class="promo-img" />
          <div class="promo-info">
            <div class="promo-top">
              <strong>{{ exp.name }}</strong>
              <span>${{ exp.price }}</span>
            </div>
            <p>{{ exp.desc }}</p>
          </div>
        </NuxtLink>

        <NuxtLink to="/experiences" class="btn btn--outline full-width">View all experiences</NuxtLink>
      </aside>
    </div>

    <AppFooter />
  </div>
</template>

<style scoped>
.confirmation-page { background: #fff; color: #27273f; }

.container {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 3rem;
  max-width: 1160px;
  margin: 0 auto;
  padding: 2rem 5% 4rem;
}

.success-banner {
  background: #e8f7f2;
  border: 1px solid #9fe0cc;
  color: #1d7a5c;
  font-size: 0.78rem;
  font-weight: 600;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 1.5rem;
}

.page-title { font-size: 1.35rem; font-weight: 700; margin-bottom: 6px; }
.confirmation-id { font-size: 0.75rem; color: #6e7491; margin-bottom: 12px; }
.thanks-text { font-size: 0.78rem; line-height: 1.6; color: #52526b; margin-bottom: 2rem; }
.thanks-text a { color: #605dec; text-decoration: none; }

.section { margin-bottom: 2rem; }
.section-title { font-size: 0.95rem; font-weight: 700; margin-bottom: 1rem; }

.flight-block { margin-bottom: 1.25rem; }
.flight-date { font-size: 0.7rem; color: #6e7491; margin-bottom: 8px; }
.flight-card {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 0.8fr;
  align-items: center;
  gap: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px 16px;
}
.flight-airline { display: flex; align-items: center; gap: 8px; }
.airline-logo img { width: 28px; height: 28px; object-fit: contain; }
.airline-name { display: flex; flex-direction: column; font-size: 0.75rem; }
.airline-name span { font-size: 0.65rem; color: #6e7491; }
.flight-times, .flight-stops, .flight-price { display: flex; flex-direction: column; font-size: 0.75rem; }
.flight-times span, .flight-stops span, .flight-price span { font-size: 0.65rem; color: #6e7491; }
.flight-meta { font-size: 0.68rem; color: #6e7491; margin-top: 8px; }

.price-table { display: flex; flex-direction: column; gap: 10px; font-size: 0.78rem; }
.price-row { display: flex; justify-content: space-between; color: #52526b; }
.price-row--total { border-top: 1px solid #e5e7eb; padding-top: 10px; font-weight: 700; color: #27273f; }

.visa-card {
  width: 220px;
  height: 130px;
  border-radius: 12px;
  background: linear-gradient(135deg, #e84a8a, #d6336c);
  color: #fff;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}
.visa-logo { font-weight: 800; font-style: italic; font-size: 1.2rem; }
.visa-name { font-size: 0.7rem; opacity: 0.9; }
.visa-number { font-size: 0.8rem; letter-spacing: 1px; }
.visa-exp { font-size: 0.65rem; position: absolute; bottom: 16px; right: 16px; }

.share-desc { font-size: 0.75rem; color: #6e7491; margin-bottom: 10px; }
.share-row { margin-bottom: 8px; }
.share-row input {
  width: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 0.75rem;
  outline: none;
}
.share-row input:focus { border-color: #605dec; }
.share-actions { display: flex; align-items: center; gap: 12px; margin-top: 8px; }

.btn {
  padding: 10px 18px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}
.btn--primary { background: #605dec; border: 1px solid #605dec; color: #fff; }
.btn--primary:hover { background: #4b44c9; }
.btn--outline { background: #fff; border: 1px solid #605dec; color: #605dec; }
.btn--outline:hover { background: #f0f0ff; }
.btn--link { background: transparent; border: none; color: #605dec; padding: 0; }
.full-width { width: 100%; margin-bottom: 1.5rem; }

/* Peta + garis rute */
.map-box {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  background: #e6e3f5;
  aspect-ratio: 600 / 260;
}
.map-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0.9;
}
.map-route {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.map-point {
  position: absolute;
  font-size: 0.62rem;
  font-weight: 700;
  color: #605dec;
  background: rgba(255, 255, 255, 0.85);
  padding: 2px 5px;
  border-radius: 3px;
}
.map-point--from { left: 20%; top: 52%; }
.map-point--to { left: 73%; top: 52%; }
.map-plane {
  position: absolute;
  left: 50%;
  top: 34%;
  transform: translate(-50%, -50%) rotate(18deg);
  font-size: 0.95rem;
  color: #605dec;
}

/* Sidebar */
.aside-header { margin-bottom: 1rem; }
.aside-header.mt { margin-top: 1.5rem; }
.aside-title { font-size: 0.95rem; font-weight: 700; margin-bottom: 6px; }
.aside-desc { font-size: 0.72rem; color: #6e7491; line-height: 1.5; }

.promo-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 1rem;
  background: #fff;
  text-decoration: none;
  color: inherit;
  display: block;
}
.promo-card:hover { border-color: #605dec; }
.promo-img { width: 100%; height: 130px; object-fit: cover; display: block; }
.promo-info { padding: 10px 12px; }
.promo-top { display: flex; justify-content: space-between; font-size: 0.78rem; margin-bottom: 4px; }
.promo-info p { font-size: 0.68rem; color: #6e7491; }

@media (max-width: 900px) {
  .container { grid-template-columns: 1fr; }
  .flight-card { grid-template-columns: 1fr 1fr; }
}
</style>