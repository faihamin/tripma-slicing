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
  { name: 'Ryokan Japan', price: 429, desc: 'Enjoy views of the garden from your room', img: '/img/cover/ryokan-japan.webp' },
  { name: 'Bessho SASA', price: 529, desc: 'Japanese ryokan with private onsen bath', img: '/img/cover/besho-sasa.webp' },
  { name: 'HOTEL THE FLAG 大阪心斎橋', price: 139, desc: 'Modern hotel in the heart of Osaka', img: '/img/cover/flights-hotel-maihama.webp' },
  { name: '9 Hours Shinjuku', price: 59, desc: 'A convenient capsule hotel at Shinjuku station', img: '/img/cover/flights-hotel-shinjuku.webp' },
]

const experiences = [
  { name: 'Nihon Kimono', price: 89, desc: 'Wear the national dress of Japan around the city', img: '/img/cover/nihon-kimono.webp' },
  { name: 'TeamLab Borderless', price: 39, desc: 'A modern sensory experience of light and sound', img: '/img/cover/teamlab.webp' },
]

function hideImg(e: Event) {
  ;(e.target as HTMLImageElement).style.display = 'none'
}
</script>

<template>
  <div class="bg-white text-[#27273f]">
    <AppHeader />

    <main v-if="store.bookingRef" class="max-w-[1040px] [margin:0_auto] [padding:2rem_1.5rem_4rem] grid [grid-template-columns:1fr_280px] gap-[48px] [align-items:start] max-[901px]:[grid-template-columns:1fr]">
      <div class="main">
        <div class="[padding:10px_14px] mb-[20px] border border-solid border-[#9ee3cf] rounded-[4px] bg-[#e7faf4] text-[#1e8a6c] text-[0.68rem]">
          <span>
            Your flight has been booked successfully! Your confirmation number is
            <strong>#{{ store.bookingRef }}</strong>
          </span>
        </div>

        <h1 class="text-[1rem] font-semibold text-[#605dec] [margin:0_0_6px]">Bon voyage, {{ firstName }}!</h1>
        <p class="text-[0.72rem] [margin:0_0_8px]">Confirmation number: <strong>#{{ store.bookingRef }}</strong></p>

        <p class="text-[0.7rem] leading-[1.6] text-[#6e7491] [margin:0_0_24px]">
          Thank you for booking your travel with Tripma! Below is a summary of your trip to
          {{ toName }}. We've sent a copy of your booking confirmation to your email address.
          You can also find this page again in <a class="text-[#605dec]" href="#" @click.prevent>My trips</a>.
        </p>

        <h2 class="text-[0.9rem] font-semibold text-[#605dec] [margin:26px_0_10px]">Flight summary</h2>

        <div v-for="l in legs" :key="l.leg" class="mb-[14px]">
          <h3 class="text-[0.72rem] font-medium [margin:0_0_6px]">{{ l.leg === 'depart' ? 'Departing' : 'Arriving' }} {{ l.date }}</h3>

          <div class="flex items-center gap-[18px] [padding:8px_10px] border border-solid border-[#e0e3ef] rounded-[6px] text-[0.68rem]">
            <span class="[flex:none] w-[26px] h-[26px] rounded-[50%] flex items-center justify-center text-[#605dec] font-bold [box-shadow:0_0_0_1px_#e0e3ef]">
              <img class="w-[18px] h-[18px] [object-fit:contain]"
                v-if="l.flight?.logoSrc"
                :src="l.flight.logoSrc"
                :alt="l.flight.airline"
                @error="hideImg"
              />
              <template v-else>{{ l.flight?.airline.charAt(0) }}</template>
            </span>

            <div class="flex-1 flex flex-col gap-[2px]">
              <strong>{{ l.flight?.time }}</strong>
              <span class="text-[0.6rem] text-[#7c8db0]">{{ l.flight?.airline }}</span>
            </div>

            <div class="flex-1 flex flex-col gap-[2px]">
              <strong>{{ l.flight?.duration }}</strong>
              <span class="text-[0.6rem] text-[#7c8db0]">{{ l.from }}-{{ l.to }}</span>
            </div>

            <div class="flex-1 flex flex-col gap-[2px]">
              <strong>{{ l.flight?.stops }}</strong>
            </div>

            <div class="flex-1 flex flex-col gap-[2px] text-right">
              <strong>{{ money(legPrice(l.flight?.price)) }}</strong>
              <span class="text-[0.6rem] text-[#7c8db0]">Seat {{ l.seat || '--' }}</span>
            </div>
          </div>

          <p class="text-[0.62rem] text-[#7c8db0] [margin:6px_0_0]">
            Seat number: {{ l.seat || '--' }}, {{ l.flight?.airline }}<template v-if="passengerName">, {{ passengerName }}</template>
          </p>
        </div>

        <h2 class="text-[0.9rem] font-semibold text-[#605dec] [margin:26px_0_10px]">Price breakdown</h2>

        <dl class="m-[0] max-w-[420px]">
          <div class="flex justify-between mb-[7px] text-[0.7rem] text-[#6e7491]" v-for="l in legs" :key="l.leg">
            <dt class="m-[0]">{{ l.leg === 'depart' ? 'Departing Flight' : 'Arriving Flight' }}</dt>
            <dd class="m-[0]">{{ money(legPrice(l.flight?.price)) }}</dd>
          </div>

          <div class="flex justify-between mb-[7px] text-[0.7rem] text-[#6e7491]" v-if="seatUpgrade > 0">
            <dt class="m-[0]">Seat upgrade</dt>
            <dd class="m-[0]">{{ money(seatUpgrade) }}</dd>
          </div>

          <div class="flex justify-between mb-[7px] text-[0.7rem] text-[#6e7491]">
            <dt class="m-[0]">Taxes and Fees</dt>
            <dd class="m-[0]">{{ money(taxes) }}</dd>
          </div>

          <div class="flex justify-between mb-[7px] text-[0.7rem] pt-[8px] [border-top:1px_solid_#e0e3ef] font-bold text-[#27273f]">
            <dt class="m-[0]">Amount paid</dt>
            <dd class="m-[0]">{{ money(total) }}</dd>
          </div>
        </dl>

        <TripExtras/>

        <h2 class="text-[0.9rem] font-semibold text-[#605dec] [margin:26px_0_10px]">Payment method</h2>

        <div class="relative w-[210px] h-[118px] [padding:14px_16px] rounded-[10px] [background:linear-gradient(135deg,#ee5f87,#f47ca0)] text-white flex flex-col justify-between">
          <span class="[font-weight:800] [font-style:italic] text-[1.1rem]">VISA</span>
          <span class="text-[0.65rem]">{{ passengerName || 'Sofia Knowles' }}</span>
          <span class="text-[0.6rem] [letter-spacing:1px]">•••• •••• •••• 3456</span>
        </div>

        <h2 class="text-[0.9rem] font-semibold text-[#605dec] [margin:26px_0_10px]">Share your travel itinerary</h2>
        <p class="text-[0.68rem] leading-[1.5] text-[#6e7491] [margin:0_0_12px]">
          You can email your itinerary to anyone by entering their email address here.
        </p>

        <div class="flex flex-col gap-[8px] max-w-[320px]">
          <input class="h-[32px] [padding:0_10px] border border-solid border-[#cbd2e9] rounded-[4px] text-[0.68rem] focus:outline-none focus:border-[#605dec]"
            v-for="n in shownEmails"
            :key="n"
            v-model="emails[n - 1]"
            type="email"
            placeholder="Email address"
          />

          <div class="flex items-center gap-[14px] mt-[4px]">
            <button type="button" class="h-[32px] [padding:0_16px] text-[0.65rem] font-medium cursor-pointer bg-[#605dec] border border-solid border-[#605dec] text-white hover:bg-[#4f4ad6]" @click="sendItinerary">
              Email itinerary
            </button>

            <button type="button" class="text-[#605dec] [background:none] border-0 text-[0.68rem] cursor-pointer" @click="addEmail">
              Add another
            </button>
          </div>

          <p v-if="sent" class="text-[0.65rem] text-[#1e8a6c] m-[0]">Itinerary sent.</p>
        </div>

        <h2 class="text-[0.9rem] font-semibold text-[#605dec] [margin:26px_0_10px]">Flight route</h2>

        <div class="p-[0]">
          <div class="overflow-hidden bg-[#eef0ff] border border-solid border-[#d9dcff] [box-shadow:0_6px_24px_rgba(96,93,236,0.14)]">
            <svg
              viewBox="0 0 1000 300"
              class="w-full [aspect-ratio:1000_/_300] block"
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
                href="/img/background/hero-map2.webp"
                x="0"
                y="0"
                width="1000"
                height="300"
                preserveAspectRatio="xMidYMid meet"
              />

              <g stroke="#ffffff" stroke-opacity="0.35" stroke-width="0.75">
                <line v-for="x in [200, 400, 600, 800]" :key="`v${x}`" :x1="x" y1="0" :x2="x" y2="300" />
                <line v-for="y in [100, 200]" :key="`h${y}`" x1="0" :y1="y" x2="1000" :y2="y" />
              </g>

              <path
                :d="routePath"
                fill="none"
                stroke="url(#routeGrad)"
                stroke-width="4"
                stroke-linecap="round"
                filter="url(#routeShadow)"
              />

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

              <text :x="fromLabel.x" :y="fromLabel.y" class="text-[18px] [font-weight:800] [fill:#2a209c] [letter-spacing:1px] [paint-order:stroke] [stroke:#ffffff] [stroke-width:3px]">
                {{ sp.from || 'NRT' }}
              </text>
              <text :x="toLabel.x" :y="toLabel.y" class="text-[18px] [font-weight:800] [fill:#2a209c] [letter-spacing:1px] [paint-order:stroke] [stroke:#ffffff] [stroke-width:3px]">
                {{ sp.to || 'SFO' }}
              </text>
            </svg>
          </div>
        </div>

        
      </div>

      <aside class="aside">
        <h2 class="text-[0.9rem] font-semibold text-[#605dec] [margin:0_0_6px]">Shop hotels</h2>

        <p class="text-[0.68rem] leading-[1.5] text-[#6e7491] [margin:0_0_12px]">
          Tripma partners with thousands of hotels to get you the best deal.
          Save up to 30% when you add a hotel to your trip.
        </p>

        <a
          v-for="h in hotels"
          :key="h.name"
          href="#"
          class="block mb-[14px] rounded-[6px] [box-shadow:0_1px_6px_rgba(39,39,63,0.12)] overflow-hidden [color:inherit] no-underline"
          @click.prevent
        >
          <div class="h-[104px] [background:linear-gradient(135deg,#c9c7fb,#e7e6ff)]">
            <img class="w-full h-full [object-fit:cover] block" :src="h.img" :alt="h.name" @error="hideImg" />
          </div>

          <div class="[padding:8px_10px_10px]">
            <div class="flex justify-between text-[0.68rem]">
              <strong>{{ h.name }}</strong>
              <span class="text-[#6e7491]">${{ h.price }}</span>
            </div>

            <p class="text-[0.6rem] leading-[1.4] text-[#6e7491] [margin:4px_0_0]">{{ h.desc }}</p>
          </div>
        </a>

        <button type="button" class="h-[32px] [padding:0_16px] text-[0.65rem] font-medium cursor-pointer bg-white border border-solid border-[#605dec] text-[#605dec] w-full mt-[4px] hover:bg-[#f0f0ff]" @click.prevent>
          Shop all hotels
        </button>

        <h2 class="text-[0.9rem] font-semibold text-[#605dec] [margin:0_0_6px] mt-[28px]">
          Find unique experiences
        </h2>

        <p class="text-[0.68rem] leading-[1.5] text-[#6e7491] [margin:0_0_12px]">
          Find events and authentic cultural experiences available exclusively to Tripma users.
        </p>

        <a
          v-for="x in experiences"
          :key="x.name"
          href="#"
          class="block mb-[14px] rounded-[6px] [box-shadow:0_1px_6px_rgba(39,39,63,0.12)] overflow-hidden [color:inherit] no-underline"
          @click.prevent
        >
          <div class="h-[104px] [background:linear-gradient(135deg,#c9c7fb,#e7e6ff)]">
            <img class="w-full h-full [object-fit:cover] block" :src="x.img" :alt="x.name" @error="hideImg" />
          </div>

          <div class="[padding:8px_10px_10px]">
            <div class="flex justify-between text-[0.68rem]">
              <strong>{{ x.name }}</strong>
              <span class="text-[#6e7491]">${{ x.price }}</span>
            </div>

            <p class="text-[0.6rem] leading-[1.4] text-[#6e7491] [margin:4px_0_0]">{{ x.desc }}</p>
          </div>
        </a>

        <button type="button" class="h-[32px] [padding:0_16px] text-[0.65rem] font-medium cursor-pointer bg-white border border-solid border-[#605dec] text-[#605dec] w-full mt-[4px] hover:bg-[#f0f0ff]" @click.prevent>
          View all experiences
        </button>
      </aside>
    </main>

    <AppFooter />
  </div>
</template>
