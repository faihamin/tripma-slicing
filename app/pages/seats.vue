<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFlightStore, AIRPORT_NAMES, BUSINESS_LAST_ROW } from '~/stores/flight'
import { formatShortDate } from '~/composables/useBooking'

const store = useFlightStore()

const ROWS = Array.from({ length: 33 }, (_, i) => i + 1)
// Label "Exit row" muncul DI ATAS baris ini (sesuai papan Figma: 6, 14, 19; 26 & 31 tambahan)
const EXIT_BEFORE = [6, 14, 19, 26, 31]
const BUSINESS_ROWS = ROWS.filter((r) => r <= BUSINESS_LAST_ROW)
const ECONOMY_ROWS = ROWS.filter((r) => r > BUSINESS_LAST_ROW)

const zoneOf = (row: number): 'Economy' | 'Business' =>
  row <= BUSINESS_LAST_ROW ? 'Business' : 'Economy'

const LAYOUT = {
  Business: { left: ['A', 'B'], right: ['E', 'F'] },
  Economy: { left: ['A', 'B', 'C'], right: ['D', 'E', 'F'] },
}
const seatsOf = (row: number) => LAYOUT[zoneOf(row)]

const ticketClass = ref<'Economy' | 'Business'>('Economy')
const activeLeg = ref<'depart' | 'arrive'>('depart')

// Kursi dipilih per penerbangan, disimpan di store (dibaca halaman payment)
const selectedSeat = computed<string | null>({
  get: () => store.seats[activeLeg.value] || null,
  set: (v) => store.setLegSeat(activeLeg.value, v ?? ''),
})

const showUpgrade = ref(false)
const pendingSeat = ref<string | null>(null)

const passengerName = computed(() => {
  const f = store.passenger.firstName || 'Sofia'
  const l = store.passenger.lastName || 'Knowles'
  return `${f} ${l}`
})

const fromCode = computed(() => store.searchParams.from || 'SFO')
const toCode = computed(() => store.searchParams.to || 'NRT')
const fromName = computed(() => AIRPORT_NAMES[fromCode.value] || fromCode.value)
const toName = computed(() => AIRPORT_NAMES[toCode.value] || toCode.value)

function departureOf(time?: string, fallback = '') {
  return time?.split(' - ')[0]?.replace(/\s+/g, '') || fallback
}

const departTime = computed(() => departureOf(store.selectedFlight?.time, '7:00AM'))
const returnTime = computed(
  () => departureOf((store.selectedReturnFlight ?? store.selectedFlight)?.time, '12:15PM'),
)
const departLabel = computed(() => formatShortDate(store.searchParams.departDate) || 'Feb 25')
const returnLabel = computed(() => formatShortDate(store.searchParams.returnDate) || 'Mar 21')

const isLastLeg = computed(() => activeLeg.value === 'arrive' || !store.searchParams.roundTrip)

const nextLabel = computed(() => (isLastLeg.value ? 'Payment method' : 'Next flight'))

const FLIGHT_ID = computed(() => ({
  depart: store.selectedFlight?.id ?? 144,
  arrive: store.selectedReturnFlight?.id ?? 239,
}))

const { data: bookings } = await useFetch<{ seat_number: string }[]>(
  'https://databasesample.com/mock/air-travel-insights/bookings',
  {
    query: { flight_id: computed(() => FLIGHT_ID.value[activeLeg.value]) },
    default: () => [],
  },
)

const bookedSeats = computed(() => new Set(bookings.value.map((b) => b.seat_number)))

function isTaken(row: number, letter: string) {
  return bookedSeats.value.has(`${row}${letter}`)
}

function applySeat(id: string) {
  selectedSeat.value = id
}

function pickSeat(row: number, letter: string) {
  if (isTaken(row, letter)) return
  const id = `${row}${letter}`
  // Kursi Business tapi tiket masih Economy → tawarkan upgrade dulu
  if (zoneOf(row) === 'Business' && ticketClass.value === 'Economy') {
    pendingSeat.value = id
    showUpgrade.value = true
    return
  }
  applySeat(id)
}

function confirmUpgrade() {
  ticketClass.value = 'Business'
  if (pendingSeat.value) applySeat(pendingSeat.value)
  pendingSeat.value = null
  showUpgrade.value = false
}

function cancelUpgrade() {
  pendingSeat.value = null
  showUpgrade.value = false
}

function chooseClass(c: 'Economy' | 'Business') {
  ticketClass.value = c
  if (c === 'Economy' && selectedSeat.value) {
    const row = parseInt(selectedSeat.value)
    if (row <= BUSINESS_LAST_ROW) selectedSeat.value = null
  }
}

function next() {
  if (!selectedSeat.value) return
  if (isLastLeg.value) {
    navigateTo('/payment')
  } else {
    activeLeg.value = 'arrive'
  }
}
</script>

<template>
  <div class="grid [grid-template-columns:1fr_1fr] [align-items:start] bg-white text-[#27273f] [overflow-x:clip] max-[901px]:[grid-template-columns:1fr] max-[901px]:[overflow-x:hidden]">
    <section class="relative z-[1] bg-white min-h-[100vh]">
      <div class="absolute top-[20px] left-[24px] z-[5] flex items-center gap-[14px] text-[1.4rem] font-bold text-[#605dec]">
        <span class="text-[1.4rem] text-[#605dec]">≡</span>
        <NuxtLink class="[color:inherit] no-underline" to="/">Tripma</NuxtLink>
      </div>

      <div class="[--nose:440px] [--pad:18px] [--row-b:58px] [--row-e:44px] [--exit-h:30px] [--card-gap:18px] [--wing-top:calc(var(--nose)_+_var(--pad)_+_5_*_var(--row-b)_+_var(--card-gap)_+_var(--exit-h)_+_4_*_var(--row-e))] [--body:linear-gradient(90deg,#c4c1f8_0%,#d9d7fd_22%,#dfdeff_50%,#d9d7fd_78%,#c4c1f8_100%)] relative w-[260px] [margin:0_auto]">
        <div class="absolute top-(--wing-top) w-[600px] h-[520px] [pointer-events:none] right-[100%] [background:linear-gradient(270deg,#cbc8fa_0%,#e4e3ff_45%,rgba(228,227,255,0.25)_100%)] [clip-path:polygon(100%_0,0_63%,0_81%,100%_37%)] max-[901px]:hidden"></div>
        <div class="absolute top-(--wing-top) w-[600px] h-[520px] [pointer-events:none] left-[100%] [background:linear-gradient(90deg,#cbc8fa_0%,#e4e3ff_45%,rgba(228,227,255,0.25)_100%)] [clip-path:polygon(0_0,100%_63%,100%_81%,0_37%)] max-[901px]:hidden"></div>
        <div class="absolute [top:calc(var(--wing-top)_-_30px)] w-[90px] h-[150px] [border-radius:45px_45px_30px_30px] [background:linear-gradient(90deg,#dedcfb,#f4f3ff_50%,#dedcfb)] [box-shadow:0_4px_10px_rgba(96,93,236,0.15)] [pointer-events:none] [right:calc(100%_+_100px)] before:[content:''] before:absolute before:top-[0] before:left-[0] before:right-[0] before:h-[32px] before:rounded-[50%] before:bg-[#cfcdfa] after:[content:''] after:absolute after:top-[7px] after:left-[50%] after:w-[40px] after:h-[14px] after:[transform:translateX(-50%)] after:rounded-[50%] after:bg-[#aeaaf3] max-[901px]:hidden"></div>
        <div class="absolute [top:calc(var(--wing-top)_-_30px)] w-[90px] h-[150px] [border-radius:45px_45px_30px_30px] [background:linear-gradient(90deg,#dedcfb,#f4f3ff_50%,#dedcfb)] [box-shadow:0_4px_10px_rgba(96,93,236,0.15)] [pointer-events:none] [left:calc(100%_+_100px)] before:[content:''] before:absolute before:top-[0] before:left-[0] before:right-[0] before:h-[32px] before:rounded-[50%] before:bg-[#cfcdfa] after:[content:''] after:absolute after:top-[7px] after:left-[50%] after:w-[40px] after:h-[14px] after:[transform:translateX(-50%)] after:rounded-[50%] after:bg-[#aeaaf3] max-[901px]:hidden"></div>
        <div class="absolute [top:calc(var(--nose)_-_1px)] bottom-[0] left-[0] right-[0] [background:var(--body)]"></div>

        <div class="relative h-(--nose) [background:var(--body)] [clip-path:path('M0_440_C0_380_30_200_130_0_C230_200_260_380_260_440_Z')]"><div class="absolute top-[258px] left-[50%] [transform:translateX(-50%)] w-[190px] h-[130px] bg-[#eceaff] [clip-path:path('M34_0_H156_Q176_0_181_22_L190_130_H0_L9_22_Q14_0_34_0_Z')] before:[content:''] before:absolute before:top-[16px] before:left-[24px] before:right-[24px] before:h-[54px] before:bg-[#d3d1fb] before:[clip-path:polygon(8%_0,92%_0,100%_100%,0_100%)]"></div></div>

        <div class="relative [margin:0_14px] [padding:var(--pad)_0_24px] flex flex-col gap-(--card-gap)">
          <div class="cabin-card--business bg-white rounded-[14px] [padding:6px_0] [box-shadow:0_1px_3px_rgba(96,93,236,0.1)]">
            <template v-for="row in BUSINESS_ROWS" :key="row">
              <div class="flex items-center justify-center gap-[8px] [&.seat-row--business]:h-(--row-b) [&.seat-row--economy]:h-(--row-e)" :class="`seat-row--${zoneOf(row).toLowerCase()}`">
                <div class="flex gap-[4px] w-[90px] justify-end">
                  <button
                    v-for="l in seatsOf(row).left"
                    :key="l"
                    class="border-0 p-[0] cursor-pointer flex items-center justify-center text-white text-[14px] font-bold [transition:transform_0.1s] [&:hover:not(:disabled)]:[transform:scale(1.08)] [&.economy]:w-[27px] [&.economy]:h-[30px] [&.economy]:rounded-[7px] [&.economy]:bg-[#4541e2] [&.economy]:[box-shadow:inset_0_6px_0_rgba(0,0,0,0.18)] [&.business]:w-[33px] [&.business]:h-[38px] [&.business]:rounded-[9px] [&.business]:bg-[#3eccb2] [&.business]:[box-shadow:inset_0_8px_0_rgba(0,0,0,0.12)] [&.economy.taken]:bg-[#e9e8fc] [&.economy.taken]:[box-shadow:none] [&.economy.taken]:cursor-not-allowed [&.business.taken]:bg-[#e9e8fc] [&.business.taken]:[box-shadow:none] [&.business.taken]:cursor-not-allowed [&.selected]:bg-[#ef476f] [&.selected]:[box-shadow:none]"
                    :class="[
                      zoneOf(row).toLowerCase(),
                      { taken: isTaken(row, l), selected: selectedSeat === `${row}${l}` },
                    ]"
                    :disabled="isTaken(row, l)"
                    :aria-label="`Seat ${row}${l}`"
                    @click="pickSeat(row, l)"
                  >{{ selectedSeat === `${row}${l}` ? '✓' : '' }}</button>
                </div>

                <span class="w-[24px] text-center text-[0.75rem] text-[#7c8db0]">{{ row }}</span>

                <div class="flex gap-[4px] w-[90px] [justify-content:flex-start]">
                  <button
                    v-for="l in seatsOf(row).right"
                    :key="l"
                    class="border-0 p-[0] cursor-pointer flex items-center justify-center text-white text-[14px] font-bold [transition:transform_0.1s] [&:hover:not(:disabled)]:[transform:scale(1.08)] [&.economy]:w-[27px] [&.economy]:h-[30px] [&.economy]:rounded-[7px] [&.economy]:bg-[#4541e2] [&.economy]:[box-shadow:inset_0_6px_0_rgba(0,0,0,0.18)] [&.business]:w-[33px] [&.business]:h-[38px] [&.business]:rounded-[9px] [&.business]:bg-[#3eccb2] [&.business]:[box-shadow:inset_0_8px_0_rgba(0,0,0,0.12)] [&.economy.taken]:bg-[#e9e8fc] [&.economy.taken]:[box-shadow:none] [&.economy.taken]:cursor-not-allowed [&.business.taken]:bg-[#e9e8fc] [&.business.taken]:[box-shadow:none] [&.business.taken]:cursor-not-allowed [&.selected]:bg-[#ef476f] [&.selected]:[box-shadow:none]"
                    :class="[
                      zoneOf(row).toLowerCase(),
                      { taken: isTaken(row, l), selected: selectedSeat === `${row}${l}` },
                    ]"
                    :disabled="isTaken(row, l)"
                    :aria-label="`Seat ${row}${l}`"
                    @click="pickSeat(row, l)"
                  >{{ selectedSeat === `${row}${l}` ? '✓' : '' }}</button>
                </div>
              </div>
            </template>
          </div>

          <div class="cabin-card--economy bg-white rounded-[14px] [padding:6px_0] [box-shadow:0_1px_3px_rgba(96,93,236,0.1)]">
            <template v-for="row in ECONOMY_ROWS" :key="row">
              <div v-if="EXIT_BEFORE.includes(row)" class="h-(--exit-h) flex items-center gap-[6px] pl-[16px] text-[0.7rem] text-[#7c8db0]">
                <span class="text-[0.85rem]">↺</span> Exit row
              </div>
              <div class="flex items-center justify-center gap-[8px] [&.seat-row--business]:h-(--row-b) [&.seat-row--economy]:h-(--row-e)" :class="`seat-row--${zoneOf(row).toLowerCase()}`">
                <div class="flex gap-[4px] w-[90px] justify-end">
                  <button
                    v-for="l in seatsOf(row).left"
                    :key="l"
                    class="border-0 p-[0] cursor-pointer flex items-center justify-center text-white text-[14px] font-bold [transition:transform_0.1s] [&:hover:not(:disabled)]:[transform:scale(1.08)] [&.economy]:w-[27px] [&.economy]:h-[30px] [&.economy]:rounded-[7px] [&.economy]:bg-[#4541e2] [&.economy]:[box-shadow:inset_0_6px_0_rgba(0,0,0,0.18)] [&.business]:w-[33px] [&.business]:h-[38px] [&.business]:rounded-[9px] [&.business]:bg-[#3eccb2] [&.business]:[box-shadow:inset_0_8px_0_rgba(0,0,0,0.12)] [&.economy.taken]:bg-[#e9e8fc] [&.economy.taken]:[box-shadow:none] [&.economy.taken]:cursor-not-allowed [&.business.taken]:bg-[#e9e8fc] [&.business.taken]:[box-shadow:none] [&.business.taken]:cursor-not-allowed [&.selected]:bg-[#ef476f] [&.selected]:[box-shadow:none]"
                    :class="[
                      zoneOf(row).toLowerCase(),
                      { taken: isTaken(row, l), selected: selectedSeat === `${row}${l}` },
                    ]"
                    :disabled="isTaken(row, l)"
                    :aria-label="`Seat ${row}${l}`"
                    @click="pickSeat(row, l)"
                  >{{ selectedSeat === `${row}${l}` ? '✓' : '' }}</button>
                </div>

                <span class="w-[24px] text-center text-[0.75rem] text-[#7c8db0]">{{ row }}</span>

                <div class="flex gap-[4px] w-[90px] [justify-content:flex-start]">
                  <button
                    v-for="l in seatsOf(row).right"
                    :key="l"
                    class="border-0 p-[0] cursor-pointer flex items-center justify-center text-white text-[14px] font-bold [transition:transform_0.1s] [&:hover:not(:disabled)]:[transform:scale(1.08)] [&.economy]:w-[27px] [&.economy]:h-[30px] [&.economy]:rounded-[7px] [&.economy]:bg-[#4541e2] [&.economy]:[box-shadow:inset_0_6px_0_rgba(0,0,0,0.18)] [&.business]:w-[33px] [&.business]:h-[38px] [&.business]:rounded-[9px] [&.business]:bg-[#3eccb2] [&.business]:[box-shadow:inset_0_8px_0_rgba(0,0,0,0.12)] [&.economy.taken]:bg-[#e9e8fc] [&.economy.taken]:[box-shadow:none] [&.economy.taken]:cursor-not-allowed [&.business.taken]:bg-[#e9e8fc] [&.business.taken]:[box-shadow:none] [&.business.taken]:cursor-not-allowed [&.selected]:bg-[#ef476f] [&.selected]:[box-shadow:none]"
                    :class="[
                      zoneOf(row).toLowerCase(),
                      { taken: isTaken(row, l), selected: selectedSeat === `${row}${l}` },
                    ]"
                    :disabled="isTaken(row, l)"
                    :aria-label="`Seat ${row}${l}`"
                    @click="pickSeat(row, l)"
                  >{{ selectedSeat === `${row}${l}` ? '✓' : '' }}</button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </section>

    <aside class="sticky top-[0] z-[2] h-[100vh] flex flex-col [overflow-y:auto] bg-transparent max-[901px]:[position:static] max-[901px]:h-[auto] max-[901px]:bg-white">
      <div class="flex bg-[#27273f] text-white text-[0.7rem]">
        <div class="[flex:1.3] flex items-center gap-[16px] [padding:14px_20px]">
          <div class="flex flex-col">
            <strong class="text-[1.1rem]">{{ fromCode }}</strong>
            <span class="text-[0.6rem] text-[#c7c7e8]">{{ fromName }}</span>
          </div>
          <span class="text-[1.1rem]">→</span>
          <div class="flex flex-col">
            <strong class="text-[1.1rem]">{{ toCode }}</strong>
            <span class="text-[0.6rem] text-[#c7c7e8]">{{ toName }}</span>
          </div>
        </div>

        <button
          type="button"
          class="[font-family:inherit] text-[length:inherit] [font-weight:inherit] leading-[inherit] flex-1 flex flex-col justify-center items-start [padding:14px_20px] border-0 bg-[#27273f] text-white text-left cursor-pointer [transition:background_0.2s] hover:bg-[#3a3a5c] [&.route-bar\_\_date--active]:bg-[#605dec] [&.route-bar\_\_date--active:hover]:bg-[#605dec]"
          :class="{ 'route-bar__date--active': activeLeg === 'depart' }"
          @click="activeLeg = 'depart'"
        >
          <strong>{{ departLabel }} · {{ departTime }}</strong>
          <span class="text-[0.6rem] text-[#c7c7e8]">Departing</span>
        </button>

        <button
          type="button"
          class="[font-family:inherit] text-[length:inherit] [font-weight:inherit] leading-[inherit] flex-1 flex flex-col justify-center items-start [padding:14px_20px] border-0 bg-[#27273f] text-white text-left cursor-pointer [transition:background_0.2s] hover:bg-[#3a3a5c] [&.route-bar\_\_date--active]:bg-[#605dec] [&.route-bar\_\_date--active:hover]:bg-[#605dec]"
          :class="{ 'route-bar__date--active': activeLeg === 'arrive' }"
          @click="activeLeg = 'arrive'"
        >
          <strong>{{ returnLabel }} · {{ returnTime }}</strong>
          <span class="text-[0.6rem] text-[#c7c7e8]">Arriving</span>
        </button>
      </div>

      <div class="flex-1 grid [grid-template-columns:1fr_1fr] gap-[2rem] p-[2rem] max-[901px]:[grid-template-columns:1fr]">
        <div class="cursor-pointer" @click="chooseClass('Economy')">
          <img src="/img/illustrations/economy-seats.webp" alt="Economy seats" class="block w-full h-[auto] [aspect-ratio:16_/_9] [object-fit:contain] [object-position:left_center] mb-[12px]" />
          <h3 class="flex items-center gap-[8px] text-[0.95rem] font-semibold mb-[6px]">
            Economy
            <span v-if="ticketClass === 'Economy'" class="bg-[#605dec] text-white text-[0.6rem] font-semibold [padding:2px_8px] rounded-[4px]">Selected</span>
          </h3>
          <p class="text-[0.7rem] leading-[1.5] text-[#6e7491]">Rest and recharge during your flight with extended leg room, personalized service, and a multi-course meal service</p>
          <hr class="border-0 h-[2px] w-[32px] [margin:14px_0] bg-[#605dec]" />
          <ul class="list-none p-[0] m-[0] text-[0.7rem]">
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:''] before:absolute before:left-[2px] before:top-[5px] before:w-[6px] before:h-[6px] before:rounded-[50%] before:bg-[#605dec]">Built-in entertainment system</li>
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:''] before:absolute before:left-[2px] before:top-[5px] before:w-[6px] before:h-[6px] before:rounded-[50%] before:bg-[#605dec]">Complimentary snacks and drinks</li>
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:''] before:absolute before:left-[2px] before:top-[5px] before:w-[6px] before:h-[6px] before:rounded-[50%] before:bg-[#605dec]">One free carry-on and personal item</li>
          </ul>
        </div>

        <div class="cursor-pointer" @click="chooseClass('Business')">
          <img src="/img/illustrations/business-seats.webp" alt="Business class seats" class="block w-full h-[auto] [aspect-ratio:16_/_9] [object-fit:contain] [object-position:left_center] mb-[12px]" />
          <h3 class="flex items-center gap-[8px] text-[0.95rem] font-semibold mb-[6px]">
            Business class
            <span v-if="ticketClass === 'Business'" class="text-white text-[0.6rem] font-semibold [padding:2px_8px] rounded-[4px] bg-[#2fc9a0]">Selected</span>
          </h3>
          <p class="text-[0.7rem] leading-[1.5] text-[#6e7491]">Rest and recharge during your flight with extended leg room, personalized service, and a multi-course meal service</p>
          <hr class="border-0 h-[2px] w-[32px] [margin:14px_0] bg-[#2fc9a0]" />
          <ul class="list-none p-[0] m-[0] text-[0.7rem]">
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:'✓'] before:absolute before:left-[0] before:text-[#2fc9a0] before:font-bold">Extended leg room</li>
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:'✓'] before:absolute before:left-[0] before:text-[#2fc9a0] before:font-bold">First two checked bags free</li>
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:'✓'] before:absolute before:left-[0] before:text-[#2fc9a0] before:font-bold">Priority boarding</li>
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:'✓'] before:absolute before:left-[0] before:text-[#2fc9a0] before:font-bold">Personalized service</li>
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:'✓'] before:absolute before:left-[0] before:text-[#2fc9a0] before:font-bold">Enhanced food and drink service</li>
            <li class="relative pl-[18px] mb-[14px] text-[#27273f] before:[content:'✓'] before:absolute before:left-[0] before:text-[#2fc9a0] before:font-bold">Seats that recline 40% more than economy</li>
          </ul>
        </div>
      </div>

      <div class="sticky bottom-[0] bg-[#f6f7fb] [border-top:1px_solid_#e0e3ef] [padding:14px_28px] flex items-center justify-between">
        <div class="flex gap-[3rem] text-[0.7rem] text-[#27273f]">
          <div>
            <span class="block text-[0.58rem] text-[#6e7491] mb-[3px]">Passenger 1</span>
            <strong class="font-medium">{{ passengerName }}</strong>
          </div>
          <div>
            <span class="block text-[0.58rem] text-[#6e7491] mb-[3px]">Seat number</span>
            <strong class="font-medium">{{ selectedSeat || '--' }}</strong>
          </div>
        </div>
        <div class="flex gap-[10px]">
          <button class="h-[32px] [padding:0_16px] text-[0.65rem] font-medium cursor-pointer [transition:background_0.15s] bg-white border border-solid border-[#605dec] text-[#605dec] hover:bg-[#f0f0ff]" @click="navigateTo('/flights')">Save and close</button>
          <button
            class="h-[32px] [padding:0_16px] rounded-[4px] text-[0.65rem] font-medium cursor-pointer [transition:background_0.15s] [&.btn--outline]:bg-white [&.btn--outline]:border [&.btn--outline]:border-solid [&.btn--outline]:border-[#605dec] [&.btn--outline]:text-[#605dec] [&.btn--outline:hover]:bg-[#f0f0ff] [&.btn--primary]:bg-[#605dec] [&.btn--primary]:border [&.btn--primary]:border-solid [&.btn--primary]:border-[#605dec] [&.btn--primary]:text-white [&.btn--primary:hover]:bg-[#4f4ad6] [&.btn--disabled]:bg-[#eceef5] [&.btn--disabled]:border [&.btn--disabled]:border-solid [&.btn--disabled]:border-[#e0e3ef] [&.btn--disabled]:text-[#a0a6bd] [&.btn--disabled]:cursor-not-allowed"
            :class="selectedSeat ? 'btn--primary' : 'btn--disabled'"
            :disabled="!selectedSeat"
            @click="next"
          >{{ nextLabel }}</button>
        </div>
      </div>
    </aside>

    <div v-if="showUpgrade" class="fixed [inset:0] z-[50] flex items-center justify-center bg-[rgba(0,0,0,0.4)]" @click.self="cancelUpgrade">
      <div class="max-w-[340px] p-[24px] text-center bg-white rounded-[12px]">
        <h3 class="text-[1rem] font-bold mb-[8px]">Upgrade seat</h3>
        <p class="text-[0.75rem] leading-[1.5] text-[#6e7491] mb-[16px]">Upgrade your seat for only $199, and enjoy 45 percent more leg room, and seats that recline 40 percent more than economy.</p>
        <div class="flex justify-center gap-[12px]">
          <button class="h-[32px] [padding:0_16px] text-[0.65rem] font-medium cursor-pointer [transition:background_0.15s] bg-white border border-solid border-[#605dec] text-[#605dec] hover:bg-[#f0f0ff]" @click="cancelUpgrade">Cancel</button>
          <button class="h-[32px] [padding:0_16px] text-[0.65rem] font-medium cursor-pointer [transition:background_0.15s] bg-[#605dec] border border-solid border-[#605dec] text-white hover:bg-[#4f4ad6]" @click="confirmUpgrade">Upgrade for $199</button>
        </div>
      </div>
    </div>
  </div>
</template>