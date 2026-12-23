<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFlightStore, TAX_RATE } from '~/stores/flight'

const store = useFlightStore()

const airports = [
  { code: 'SFO', name: 'San Francisco' },
  { code: 'LAX', name: 'Los Angeles' },
  { code: 'JFK', name: 'New York' },
  { code: 'ATL', name: 'Atlanta' },
  { code: 'ORD', name: 'Chicago' },
  { code: 'MIA', name: 'Miami' },
  { code: 'SEA', name: 'Seattle' },
  { code: 'DEN', name: 'Denver' },
  { code: 'BOS', name: 'Boston' },
  { code: 'DFW', name: 'Dallas' },
  { code: 'STL', name: 'St. Louis' },
  { code: 'MSP', name: 'Minneapolis' },
  { code: 'NRT', name: 'Tokyo Narita' },
  { code: 'HND', name: 'Tokyo Haneda' },
  { code: 'ICN', name: 'Seoul Incheon' },
  { code: 'PEK', name: 'Beijing' },
  { code: 'PVG', name: 'Shanghai' },
  { code: 'HKG', name: 'Hong Kong' },
  { code: 'SIN', name: 'Singapore' },
  { code: 'KUL', name: 'Kuala Lumpur' },
  { code: 'BKK', name: 'Bangkok' },
  { code: 'CGK', name: 'Jakarta' },
  { code: 'DPS', name: 'Bali' },
  { code: 'SUB', name: 'Surabaya' },
  { code: 'KNO', name: 'Medan' },
  { code: 'YIA', name: 'Yogyakarta' },
  { code: 'UPG', name: 'Makassar' },
  { code: 'SYD', name: 'Sydney' },
  { code: 'MEL', name: 'Melbourne' },
  { code: 'DXB', name: 'Dubai' },
  { code: 'DOH', name: 'Doha' },
  { code: 'LHR', name: 'London Heathrow' },
  { code: 'CDG', name: 'Paris' },
  { code: 'AMS', name: 'Amsterdam' },
  { code: 'FRA', name: 'Frankfurt' },
  { code: 'IST', name: 'Istanbul' },
  { code: 'DEL', name: 'Delhi' },
  { code: 'MNL', name: 'Manila' },
]

const showFrom = ref(false)
const showTo = ref(false)
const showDates = ref(false)
const showPassengers = ref(false)

const openFilter = ref<string | null>(null)
const filterMaxPrice = ref<number | null>(null)
const filterStops = ref<string>('Any')
const filterTime = ref<string>('Any')
const filterAirline = ref<string>('All')
const filterSeat = ref<string>('Economy')
const showMore = ref(false)

const priceOptions = [300, 500, 600, 750, 900]
const stopsOptions = ['Any', 'Nonstop', '1 stop', '2 stops']
const timeOptions = ['Any', 'Morning', 'Afternoon', 'Evening']
const seatOptions = ['Economy', 'Premium', 'Business', 'First']

function toggleFilterDropdown(name: string) {
  openFilter.value = openFilter.value === name ? null : name
}

function setMaxPrice(p: number | null) {
  filterMaxPrice.value = p
  openFilter.value = null
}
function setStops(s: string) {
  filterStops.value = s
  openFilter.value = null
}
function setTime(t: string) {
  filterTime.value = t
  openFilter.value = null
}
function setSeat(s: string) {
  filterSeat.value = s
  openFilter.value = null
}

const availableAirlines = computed(() => {
  const set = new Set(store.flights.map(f => f.airline))
  return ['All', ...Array.from(set)]
})

function setAirline(a: string) {
  filterAirline.value = a
  openFilter.value = null
}

function resetFilters() {
  filterMaxPrice.value = null
  filterStops.value = 'Any'
  filterTime.value = 'Any'
  filterAirline.value = 'All'
  filterSeat.value = 'Economy'
  openFilter.value = null
  showMore.value = false
}

function isFilterActive(name: string) {
  if (name === 'Max price') return filterMaxPrice.value !== null
  if (name === 'Stops') return filterStops.value !== 'Any'
  if (name === 'Times') return filterTime.value !== 'Any'
  if (name === 'Airlines') return filterAirline.value !== 'All'
  if (name === 'Seat class') return filterSeat.value !== 'Economy'
  return false
}

function filterLabel(name: string) {
  if (name === 'Max price') return filterMaxPrice.value ? `Max price: $${filterMaxPrice.value}` : 'Max price'
  if (name === 'Stops') return filterStops.value !== 'Any' ? `Stops: ${filterStops.value}` : 'Stops'
  if (name === 'Times') return filterTime.value !== 'Any' ? `Times: ${filterTime.value}` : 'Times'
  if (name === 'Airlines') return filterAirline.value !== 'All' ? `Airlines: ${filterAirline.value}` : 'Airlines'
  if (name === 'Seat class') return filterSeat.value !== 'Economy' ? `Seat: ${filterSeat.value}` : 'Seat class'
  return name
}

const baseYear = 2021
const baseMonth = ref(0)
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}
function firstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}
function buildMonth(year: number, month: number) {
  const total = daysInMonth(year, month)
  const start = firstDayOfMonth(year, month)
  const cells: { day: number | null; date: string }[] = []
  for (let i = 0; i < start; i++) cells.push({ day: null, date: '' })
  for (let d = 1; d <= total; d++) {
    const mm = String(month + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    cells.push({ day: d, date: `${year}-${mm}-${dd}` })
  }
  return cells
}

const currentMonth = computed(() => {
  const m1 = baseMonth.value
  const y1 = baseYear + Math.floor(m1 / 12)
  const month1 = ((m1 % 12) + 12) % 12
  const next = m1 + 1
  const y2 = baseYear + Math.floor(next / 12)
  const month2 = ((next % 12) + 12) % 12
  return [
    { year: y1, month: month1, cells: buildMonth(y1, month1) },
    { year: y2, month: month2, cells: buildMonth(y2, month2) },
  ]
})

function prevMonth() { baseMonth.value-- }
function nextMonth() { baseMonth.value++ }

function selectDate(date: string) {
  if (store.searchParams.roundTrip) {
    if (!store.searchParams.departDate || store.searchParams.returnDate) {
      store.setDates(date, '')
    } else {
      store.setDates(store.searchParams.departDate, date)
    }
  } else {
    store.setDates(date, '')
  }
}

function isSelected(date: string) {
  return date === store.searchParams.departDate || date === store.searchParams.returnDate
}

function formatDate(dateStr: string) {
  if (!dateStr) return ''
  const [, m, d] = dateStr.split('-')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[Number(m) - 1]} ${Number(d)}`
}

const dateLabel = computed(() => {
  const { departDate, returnDate } = store.searchParams
  if (departDate && returnDate) return `${formatDate(departDate)} - ${formatDate(returnDate)}`
  if (departDate) return formatDate(departDate)
  return ''
})

const passengerLabel = computed(() => {
  const { adults, minors } = store.searchParams
  const parts = [`${adults} Adult${adults > 1 ? 's' : ''}`]
  if (minors > 0) parts.push(`${minors} Minor${minors > 1 ? 's' : ''}`)
  return parts.join(', ')
})

const filteredFlights = computed(() => {
  let list = [...store.flights]

  if (filterMaxPrice.value !== null) {
    list = list.filter(f => f.price <= filterMaxPrice.value!)
  }

  if (filterStops.value !== 'Any') {
    list = list.filter(f => f.stops === filterStops.value)
  }

  if (filterTime.value !== 'Any') {
    const hour = (f: any) => {
      const t = f.time.split(' - ')[0].trim()
      const match = t.match(/(\d+):(\d+)\s*(AM|PM)/i)
      if (!match) return 12
      let h = parseInt(match[1])
      const ampm = match[3].toUpperCase()
      if (ampm === 'PM' && h !== 12) h += 12
      if (ampm === 'AM' && h === 12) h = 0
      return h
    }
    list = list.filter(f => {
      const h = hour(f)
      if (filterTime.value === 'Morning') return h >= 5 && h < 12
      if (filterTime.value === 'Afternoon') return h >= 12 && h < 18
      if (filterTime.value === 'Evening') return h >= 18 || h < 5
      return true
    })
  }

  if (filterAirline.value !== 'All') {
    list = list.filter(f => f.airline === filterAirline.value)
  }

  return list
})

const step = ref<'departing' | 'returning'>('departing')
const savedDeparting = ref<typeof store.flights[0] | null>(null)
const savedReturning = ref<typeof store.flights[0] | null>(null)
const selectedReturningId = ref<number | null>(null)

const returningFlights = computed(() => filteredFlights.value)

const displayFlights = computed(() => {
  if (step.value === 'departing') return filteredFlights.value
  return returningFlights.value
})

const brokenLogos = ref<string[]>([])
const hasLogo = (f: { logoSrc?: string }) => !!f.logoSrc && !brokenLogos.value.includes(f.logoSrc)
function onLogoError(f: { logoSrc?: string }) {
  if (f.logoSrc) brokenLogos.value.push(f.logoSrc)
}

const showAllFlights = ref(false)
function toggleShowAll() {
  if (!showAllFlights.value) resetFilters()
  showAllFlights.value = !showAllFlights.value
}

function chooseFlight(f: any) {
  if (step.value === 'departing') {
    store.selectFlight(f.id)
    store.selectReturnFlight(null)
    savedDeparting.value = f
    step.value = 'returning'
    selectedReturningId.value = null
    savedReturning.value = null
  } else {
    selectedReturningId.value = f.id
    store.selectReturnFlight(f.id)
    savedReturning.value = f
  }
}

function goPassengerInfo() {
  navigateTo('/passengers')
}

const activeFlight = computed(() => store.selectedFlight)

const priceGridRows = computed(() => {
  const labels = ['JUL 7', 'JUL 8', 'JUL 9', 'JUL 10', 'JUL 11', 'JUL 12']
  const rows = [
    [312, 312, 312, 312, 312],
    [587, 592, 592, 592, 592],
    [598, 592, 598, 592, 592],
    [1108, 624, 624, 624, 583],
    [592, 624, 624, 583, 592],
    [624, 624, 592, 624, 583],
  ]
  return labels.map((label, i) => ({ label, prices: rows[i] || rows[0] }))
})

const chartPoints = computed(() => {
  const f = activeFlight.value
  if (!f) return [50, 55, 60, 58, 65, 62, 70, 68, 60, 55, 50, 48]
  return f.priceHistory
})

const chartPath = computed(() => {
  const pts = chartPoints.value
  const w = 285
  const h = 105
  const max = Math.max(...pts, 1)
  const stepX = w / (pts.length - 1)
  const coords = pts.map((v, i) => {
    const x = 35 + i * stepX
    const y = 125 - (v / max) * h
    return [x, y] as [number, number]
  })
  const line = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${line} L320,130 L35,130 Z`
  return { line, area }
})

function formatPrice(p: number) { return `$${p}` }

function selectFrom(code: string) {
  store.setFrom(code)
  showFrom.value = false
}
function selectTo(code: string) {
  store.setTo(code)
  showTo.value = false
}

function onSearch() {
  store.searchFlights()
  showFrom.value = false
  showTo.value = false
  showDates.value = false
  showPassengers.value = false
  step.value = 'departing'
  savedDeparting.value = null
  savedReturning.value = null
  selectedReturningId.value = null
  store.selectReturnFlight(null)
}

const paxCount = computed(() => store.searchParams.adults + store.searchParams.minors)
const summarySubtotal = computed(
  () => ((savedDeparting.value?.price ?? 0) + (savedReturning.value?.price ?? 0)) * paxCount.value,
)
const summaryTaxes = computed(() => Math.round(summarySubtotal.value * TAX_RATE))
const summaryTotal = computed(() => summarySubtotal.value + summaryTaxes.value)
</script>

<template>
  <div class="bg-white">
    <AppHeader />

    <div class="[padding:1rem_5%] [border-bottom:1px_solid_#e5e7eb]">
      <form class="flex border border-solid border-[#e5e7eb] rounded-[8px] max-w-[1000px] [margin:0_auto_12px] relative" @submit.prevent="onSearch">
        <div class="flex items-center gap-[6px] [padding:10px_14px] flex-1 [border-right:1px_solid_#e5e7eb] relative cursor-pointer" @click="showFrom = !showFrom">
          <img src="/img/icons/plane-departure.svg" alt="" width="16" height="16" />
          <input class="border-0 outline-none w-full text-[0.8rem] cursor-pointer bg-transparent" type="text" :value="store.searchParams.from" placeholder="From where?" readonly />
          <ul v-if="showFrom" class="absolute top-[100%] left-[0] bg-white border border-solid border-[#e5e7eb] rounded-[8px] list-none p-[8px] min-w-[200px] max-h-[260px] [overflow-y:auto] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] z-[20] mt-[4px]">
            <li class="[padding:8px_12px] cursor-pointer text-[0.8rem] text-text rounded-[6px] [&.active]:bg-primary [&.active]:text-white hover:bg-primary hover:text-white"
              v-for="a in airports"
              :key="a.code"
              :class="{ active: store.searchParams.from === a.code }"
              @click.stop="selectFrom(a.code)"
            >
              <strong>{{ a.code }}</strong> — {{ a.name }}
            </li>
          </ul>
        </div>

        <div class="flex items-center gap-[6px] [padding:10px_14px] flex-1 [border-right:1px_solid_#e5e7eb] relative cursor-pointer" @click="showTo = !showTo">
          <img src="/img/icons/plane-arrival.svg" alt="" width="16" height="16" />
          <input class="border-0 outline-none w-full text-[0.8rem] cursor-pointer bg-transparent" type="text" :value="store.searchParams.to" placeholder="Where to?" readonly />
          <ul v-if="showTo" class="absolute top-[100%] left-[0] bg-white border border-solid border-[#e5e7eb] rounded-[8px] list-none p-[8px] min-w-[200px] max-h-[260px] [overflow-y:auto] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] z-[20] mt-[4px]">
            <li class="[padding:8px_12px] cursor-pointer text-[0.8rem] text-text rounded-[6px] [&.active]:bg-primary [&.active]:text-white hover:bg-primary hover:text-white"
              v-for="a in airports"
              :key="a.code"
              :class="{ active: store.searchParams.to === a.code }"
              @click.stop="selectTo(a.code)"
            >
              <strong>{{ a.code }}</strong> — {{ a.name }}
            </li>
          </ul>
        </div>

        <div class="flex items-center gap-[6px] [padding:10px_14px] flex-1 [border-right:1px_solid_#e5e7eb] relative cursor-pointer" @click="showDates = !showDates">
          <img src="/img/icons/calendar.svg" alt="" width="16" height="16" />
          <input class="border-0 outline-none w-full text-[0.8rem] cursor-pointer bg-transparent" type="text" placeholder="Depart - Arrive" :value="dateLabel" readonly />
          <div v-if="showDates" class="absolute top-[100%] left-[0] mt-[4px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] [box-shadow:0_4px_20px_rgba(0,0,0,0.1)] p-[16px] z-[30] w-[520px] text-left" @click.stop>
            <div class="flex items-center justify-between gap-[12px] mb-[16px]">
              <div class="flex gap-[12px] text-[0.75rem]">
                <label class="flex items-center gap-[4px] cursor-pointer"><input class="border-0 outline-none w-full text-[0.8rem] cursor-pointer bg-transparent" type="radio" :checked="store.searchParams.roundTrip" @change="store.setTripType(true)" /> Round trip</label>
                <label class="flex items-center gap-[4px] cursor-pointer"><input class="border-0 outline-none w-full text-[0.8rem] cursor-pointer bg-transparent" type="radio" :checked="!store.searchParams.roundTrip" @change="store.setTripType(false)" /> One way</label>
              </div>
              <button type="button" class="bg-primary text-white border-0 rounded-[6px] [padding:8px_16px] text-[0.75rem] font-semibold cursor-pointer" @click="showDates = false">Done</button>
            </div>
            <div class="flex items-start gap-[12px] relative">
              <button type="button" class="bg-transparent border-0 text-[1.25rem] text-muted cursor-pointer p-[4px] [align-self:center]" @click="prevMonth">‹</button>
              <div v-for="(m, idx) in currentMonth" :key="idx" class="flex-1">
                <div class="text-center text-[0.8rem] font-semibold mb-[8px]">{{ monthNames[m.month] }} {{ m.year }}</div>
                <div class="grid [grid-template-columns:repeat(7,1fr)] gap-[4px] text-center">
                  <span v-for="d in dayNames" :key="d" class="text-[0.7rem] font-semibold text-muted pb-[4px]">{{ d }}</span>
                  <span v-for="(c, i) in m.cells" :key="i" class="text-[0.75rem] [padding:6px_0] rounded-[50%] cursor-pointer text-text [&.empty]:p-[24px] [&.empty]:text-center [&.empty]:text-muted [&.empty]:text-[0.8rem] [&.empty]:border [&.empty]:border-dashed [&.empty]:border-[#e5e7eb] [&.empty]:rounded-[8px] [&.empty]:[cursor:default] [&:hover:not(.empty)]:bg-[#f4f5fb] [&.selected]:bg-primary [&.selected]:text-white [&.selected]:font-semibold" :class="{ empty: !c.day, selected: c.day && isSelected(c.date) }" @click="c.day && selectDate(c.date)">{{ c.day || '' }}</span>
                </div>
              </div>
              <button type="button" class="bg-transparent border-0 text-[1.25rem] text-muted cursor-pointer p-[4px] [align-self:center]" @click="nextMonth">›</button>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-[6px] [padding:10px_14px] flex-1 [border-right:1px_solid_#e5e7eb] relative cursor-pointer" @click="showPassengers = !showPassengers">
          <img src="/img/icons/user.svg" alt="" width="16" height="16" />
          <input class="border-0 outline-none w-full text-[0.8rem] cursor-pointer bg-transparent" type="text" :value="passengerLabel" placeholder="1 Adult" readonly />
          <div v-if="showPassengers" class="absolute top-[100%] left-[0] mt-[4px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] [padding:12px_16px] z-[20] min-w-[200px]" @click.stop>
            <div class="flex justify-between items-center mb-[8px] text-[0.8rem] last:mb-[0]">
              <span>Adults:</span>
              <div class="flex items-center gap-[12px]">
                <button class="w-[24px] h-[24px] border border-solid border-[#e5e7eb] bg-white cursor-pointer text-[0.85rem] text-primary" type="button" @click="store.decAdults">−</button>
                <span>{{ store.searchParams.adults }}</span>
                <button class="w-[24px] h-[24px] border border-solid border-[#e5e7eb] bg-white cursor-pointer text-[0.85rem] text-primary" type="button" @click="store.incAdults">+</button>
              </div>
            </div>
            <div class="flex justify-between items-center mb-[8px] text-[0.8rem] last:mb-[0]">
              <span>Minors:</span>
              <div class="flex items-center gap-[12px]">
                <button class="w-[24px] h-[24px] border border-solid border-[#e5e7eb] bg-white cursor-pointer text-[0.85rem] text-primary" type="button" @click="store.decMinors">−</button>
                <span>{{ store.searchParams.minors }}</span>
                <button class="w-[24px] h-[24px] border border-solid border-[#e5e7eb] bg-white cursor-pointer text-[0.85rem] text-primary" type="button" @click="store.incMinors">+</button>
              </div>
            </div>
          </div>
        </div>

        <button type="submit" class="bg-primary text-white border-0 [padding:0_24px] font-semibold text-[0.8rem] cursor-pointer [border-radius:0_8px_8px_0]">Search</button>
      </form>

      <div class="flex gap-[8px] max-w-[1000px] [margin:0_auto] flex-wrap">
        <div class="relative">
          <button class="bg-white border border-solid border-[#e5e7eb] rounded-[20px] [padding:6px_14px] text-[0.75rem] cursor-pointer whitespace-nowrap hover:border-primary hover:text-primary [&.active]:bg-primary [&.active]:text-white [&.active]:border-primary" :class="{ active: isFilterActive('Max price') }" @click="toggleFilterDropdown('Max price')">
            {{ filterLabel('Max price') }}
          </button>
          <ul v-if="openFilter === 'Max price'" class="absolute top-[100%] left-[0] mt-[6px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] p-[8px] list-none min-w-[180px] max-h-[240px] [overflow-y:auto] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] z-[30] text-[0.78rem]">
            <li class="[padding:8px_10px] cursor-pointer rounded-[6px] hover:bg-[#f4f5fb] hover:text-primary" @click="setMaxPrice(null)">Any</li>
            <li class="[padding:8px_10px] cursor-pointer rounded-[6px] hover:bg-[#f4f5fb] hover:text-primary" v-for="p in priceOptions" :key="p" @click="setMaxPrice(p)">Under ${{ p }}</li>
          </ul>
        </div>

        <div class="relative">
          <button class="bg-white border border-solid border-[#e5e7eb] rounded-[20px] [padding:6px_14px] text-[0.75rem] cursor-pointer whitespace-nowrap hover:border-primary hover:text-primary [&.active]:bg-primary [&.active]:text-white [&.active]:border-primary" :class="{ active: isFilterActive('Stops') }" @click="toggleFilterDropdown('Stops')">
            {{ filterLabel('Stops') }}
          </button>
          <ul v-if="openFilter === 'Stops'" class="absolute top-[100%] left-[0] mt-[6px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] p-[8px] list-none min-w-[180px] max-h-[240px] [overflow-y:auto] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] z-[30] text-[0.78rem]">
            <li class="[padding:8px_10px] cursor-pointer rounded-[6px] hover:bg-[#f4f5fb] hover:text-primary" v-for="s in stopsOptions" :key="s" @click="setStops(s)">{{ s }}</li>
          </ul>
        </div>

        <div class="relative">
          <button class="bg-white border border-solid border-[#e5e7eb] rounded-[20px] [padding:6px_14px] text-[0.75rem] cursor-pointer whitespace-nowrap hover:border-primary hover:text-primary [&.active]:bg-primary [&.active]:text-white [&.active]:border-primary" :class="{ active: isFilterActive('Times') }" @click="toggleFilterDropdown('Times')">
            {{ filterLabel('Times') }}
          </button>
          <ul v-if="openFilter === 'Times'" class="absolute top-[100%] left-[0] mt-[6px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] p-[8px] list-none min-w-[180px] max-h-[240px] [overflow-y:auto] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] z-[30] text-[0.78rem]">
            <li class="[padding:8px_10px] cursor-pointer rounded-[6px] hover:bg-[#f4f5fb] hover:text-primary" v-for="t in timeOptions" :key="t" @click="setTime(t)">{{ t }}</li>
          </ul>
        </div>

        <div class="relative">
          <button class="bg-white border border-solid border-[#e5e7eb] rounded-[20px] [padding:6px_14px] text-[0.75rem] cursor-pointer whitespace-nowrap hover:border-primary hover:text-primary [&.active]:bg-primary [&.active]:text-white [&.active]:border-primary" :class="{ active: isFilterActive('Airlines') }" @click="toggleFilterDropdown('Airlines')">
            {{ filterLabel('Airlines') }}
          </button>
          <ul v-if="openFilter === 'Airlines'" class="absolute top-[100%] left-[0] mt-[6px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] p-[8px] list-none min-w-[180px] max-h-[240px] [overflow-y:auto] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] z-[30] text-[0.78rem]">
            <li class="[padding:8px_10px] cursor-pointer rounded-[6px] hover:bg-[#f4f5fb] hover:text-primary" v-for="a in availableAirlines" :key="a" @click="setAirline(a)">{{ a }}</li>
          </ul>
        </div>

        <div class="relative">
          <button class="bg-white border border-solid border-[#e5e7eb] rounded-[20px] [padding:6px_14px] text-[0.75rem] cursor-pointer whitespace-nowrap hover:border-primary hover:text-primary [&.active]:bg-primary [&.active]:text-white [&.active]:border-primary" :class="{ active: isFilterActive('Seat class') }" @click="toggleFilterDropdown('Seat class')">
            {{ filterLabel('Seat class') }}
          </button>
          <ul v-if="openFilter === 'Seat class'" class="absolute top-[100%] left-[0] mt-[6px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] p-[8px] list-none min-w-[180px] max-h-[240px] [overflow-y:auto] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] z-[30] text-[0.78rem]">
            <li class="[padding:8px_10px] cursor-pointer rounded-[6px] hover:bg-[#f4f5fb] hover:text-primary" v-for="s in seatOptions" :key="s" @click="setSeat(s)">{{ s }}</li>
          </ul>
        </div>

        <div class="relative">
          <button class="bg-white border border-solid border-[#e5e7eb] rounded-[20px] [padding:6px_14px] text-[0.75rem] cursor-pointer whitespace-nowrap hover:border-primary hover:text-primary [&.active]:bg-primary [&.active]:text-white [&.active]:border-primary" :class="{ active: showMore }" @click="showMore = !showMore">
            More
          </button>
          <div v-if="showMore" class="absolute top-[100%] left-[0] mt-[6px] bg-white border border-solid border-[#e5e7eb] rounded-[8px] list-none max-h-[240px] [overflow-y:auto] [box-shadow:0_4px_16px_rgba(0,0,0,0.1)] z-[30] text-[0.78rem] p-[12px] min-w-[220px] flex flex-col gap-[4px]">
            <p class="m-[0] text-[0.72rem] text-muted"><strong>Active filters</strong></p>
            <p class="m-[0] text-[0.72rem] text-muted">Max price: {{ filterMaxPrice ? '$' + filterMaxPrice : 'Any' }}</p>
            <p class="m-[0] text-[0.72rem] text-muted">Stops: {{ filterStops }}</p>
            <p class="m-[0] text-[0.72rem] text-muted">Times: {{ filterTime }}</p>
            <p class="m-[0] text-[0.72rem] text-muted">Airlines: {{ filterAirline }}</p>
            <p class="m-[0] text-[0.72rem] text-muted">Seat: {{ filterSeat }}</p>
            <button class="mt-[8px] bg-primary text-white border-0 rounded-[6px] [padding:8px_12px] text-[0.72rem] font-semibold cursor-pointer" @click="resetFilters">Reset all filters</button>
          </div>
        </div>
      </div>
    </div>

    <div class="grid [grid-template-columns:2fr_1fr] gap-[2rem] [padding:2rem_5%]">
      <div class="flight-list">
        <h2 class="text-[1rem] font-semibold mb-[1rem]">
          Choose your <span class="text-primary">{{ step === 'departing' ? 'departing' : 'returning' }}</span> flight
        </h2>

        <div class="max-h-[486px] [overflow-y:auto] border border-solid border-[#e6e7f8] rounded-[10px] bg-white [scrollbar-width:thin] [scrollbar-color:#cfd2ea_transparent] [&.flight-table--all]:max-h-[none] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-thumb]:bg-[#cfd2ea] [&::-webkit-scrollbar-thumb]:rounded-[6px]" :class="{ 'flight-table--all': showAllFlights }">
          <div
            v-for="(f, idx) in displayFlights"
            :key="f.id"
            class="relative grid [grid-template-columns:56px_minmax(0,1.05fr)_minmax(0,1.35fr)_minmax(0,1fr)_96px] items-center min-h-[72px] [padding:10px_16px_10px_18px] [border-bottom:1px_solid_#eceef8] text-[0.8rem] cursor-pointer [transition:background_0.15s] last:[border-bottom:none] hover:bg-[#f8f8ff] [&.selected]:bg-[#f1f0ff] [&.selected:hover]:bg-[#f1f0ff] [&.selected::before]:[content:''] [&.selected::before]:absolute [&.selected::before]:left-[0] [&.selected::before]:top-[0] [&.selected::before]:bottom-[0] [&.selected::before]:w-[3px] [&.selected::before]:bg-primary"
            :class="{
              selected: step === 'departing'
                ? (savedDeparting?.id === f.id || (!savedDeparting && idx === 0))
                : selectedReturningId === f.id,
            }"
            @click="chooseFlight(f)"
          >
            <div class="w-[32px] h-[32px] flex items-center justify-center">
              <img class="max-w-[100%] max-h-[100%] [object-fit:contain]" v-if="hasLogo(f)" :src="f.logoSrc" :alt="f.airline" @error="onLogoError(f)" />
              <span v-else class="text-[1.25rem]">{{ f.logo }}</span>
            </div>
            <div class="flex flex-col gap-[4px] min-w-[0]">
              <span class="text-[0.8rem] text-text whitespace-nowrap">{{ f.duration }}</span>
              <span class="text-[0.75rem] text-[#7c8db0] whitespace-nowrap overflow-hidden [text-overflow:ellipsis]">{{ f.airline }}</span>
            </div>
            <div class="flex flex-col gap-[4px] min-w-[0]">
              <span class="text-[0.8rem] text-text whitespace-nowrap">{{ f.time }}</span>
            </div>
            <div class="flex flex-col gap-[4px] min-w-[0] items-end text-right">
              <span class="text-[0.8rem] text-text whitespace-nowrap">{{ f.stops }}</span>
              <span v-if="f.stopDetail" class="text-[0.75rem] text-[#7c8db0] whitespace-nowrap overflow-hidden [text-overflow:ellipsis]">{{ f.stopDetail }}</span>
            </div>
            <div class="flex flex-col gap-[4px] min-w-[0] items-end text-right">
              <span class="text-[0.8rem] text-text whitespace-nowrap">{{ formatPrice(f.price) }}</span>
              <span class="text-[0.75rem] text-[#7c8db0] whitespace-nowrap overflow-hidden [text-overflow:ellipsis]">round trip</span>
            </div>
          </div>
        </div>

        <div v-if="!displayFlights.length" class="p-[24px] text-center text-muted text-[0.8rem] border border-dashed border-[#e5e7eb] rounded-[8px]">
          No flights match your filters.
        </div>

        <div class="flex justify-end mt-[12px]">
          <button class="bg-white border border-solid border-primary text-primary [padding:8px_18px] rounded-[6px] text-[0.75rem] font-semibold cursor-pointer hover:bg-primary hover:text-white" @click="toggleShowAll">{{ showAllFlights ? 'Show fewer flights' : 'Show all flights' }}</button>
        </div>
      </div>

      <aside v-if="step === 'departing'" class="sidebar">
        <div class="border border-solid border-[#e5e7eb] rounded-[8px] p-[16px] mb-[16px]">
          <h3 class="text-[0.85rem] font-semibold mb-[12px]">Price grid <span class="font-normal text-muted text-[0.7rem]">(flexible dates)</span></h3>
          <div class="flex flex-col gap-[4px] text-[0.65rem]">
            <div class="grid [grid-template-columns:42px_repeat(5,1fr)] gap-[4px] text-center items-center">
              <span class="text-muted text-[0.6rem]"></span>
              <span class="text-muted text-[0.6rem]">JUL 7</span>
              <span class="text-muted text-[0.6rem]">JUL 8</span>
              <span class="text-muted text-[0.6rem]">JUL 9</span>
              <span class="text-muted text-[0.6rem]">JUL 10</span>
              <span class="text-muted text-[0.6rem]">JUL 11</span>
            </div>
            <div v-for="(row, i) in priceGridRows" :key="i" class="grid [grid-template-columns:42px_repeat(5,1fr)] gap-[4px] text-center items-center">
              <span class="text-left text-muted text-[0.6rem]">{{ row.label }}</span>
              <span v-for="(p, j) in row.prices" :key="j" class="[padding:5px_0] rounded-[4px] bg-[#f7f8fc] [&.highlight]:bg-[#eef0ff] [&.highlight]:text-primary [&.highlight]:font-semibold" :class="{ highlight: p < 600 }">${{ p }}</span>
            </div>
          </div>
        </div>

        <div class="border border-solid border-[#e5e7eb] rounded-[8px] p-[16px] mb-[16px]">
          <div class="flex justify-between items-center mb-[8px]">
            <h3 class="text-[0.85rem] font-semibold mb-[0]">Price history</h3>
            <span class="text-[0.65rem] text-muted">World</span>
          </div>
          <svg viewBox="0 0 320 140" class="w-full h-[140px] block">
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#605DEC" stop-opacity="0.28" />
                <stop offset="100%" stop-color="#605DEC" stop-opacity="0" />
              </linearGradient>
            </defs>
            <line x1="35" y1="20" x2="320" y2="20" stroke="#eef0f4" />
            <line x1="35" y1="55" x2="320" y2="55" stroke="#eef0f4" />
            <line x1="35" y1="90" x2="320" y2="90" stroke="#eef0f4" />
            <line x1="35" y1="125" x2="320" y2="125" stroke="#eef0f4" />
            <text x="0" y="24" class="text-[7px] [fill:#9ca3af]">$1,000</text>
            <text x="0" y="59" class="text-[7px] [fill:#9ca3af]">$750</text>
            <text x="0" y="94" class="text-[7px] [fill:#9ca3af]">$500</text>
            <text x="0" y="129" class="text-[7px] [fill:#9ca3af]">$250</text>
            <path :d="chartPath.area" fill="url(#grad)" />
            <path :d="chartPath.line" fill="none" stroke="#605DEC" stroke-width="2" />
          </svg>
        </div>

        <div class="border border-solid border-[#e5e7eb] rounded-[8px] p-[16px] mb-[16px]">
          <h3 class="text-[0.85rem] font-semibold mb-[12px]">Price rating</h3>
          <span class="inline-block bg-[#2bb673] text-white text-[0.65rem] [padding:2px_8px] rounded-[4px] mb-[8px]">{{ activeFlight?.rating ?? 'Buy soon' }}</span>
          <p class="text-[0.7rem] text-muted leading-[1.5] mb-[8px]">{{ activeFlight?.ratingText }}</p>
          <p class="text-[0.7rem] text-muted leading-[1.5] mb-[8px]">Tripma analyzes thousands of flights, prices, and trends to ensure you get the best deal.</p>
        </div>
      </aside>

      <aside v-else class="sidebar flex flex-col gap-[16px]">
        <div v-if="savedDeparting" class="border border-solid border-[#e5e7eb] rounded-[8px] [padding:12px_16px]">
          <div class="flex items-center gap-[8px] mb-[8px]">
            <div class="w-[32px] h-[32px] flex items-center justify-center">
              <img class="max-w-[100%] max-h-[100%] [object-fit:contain]" v-if="hasLogo(savedDeparting)" :src="savedDeparting.logoSrc" :alt="savedDeparting.airline" @error="onLogoError(savedDeparting)" />
              <span v-else class="text-[1.25rem]">{{ savedDeparting.logo }}</span>
            </div>
            <div>
              <strong class="text-[0.8rem]">{{ savedDeparting.airline }}</strong>
              <p class="text-[0.65rem] text-muted">FIG4312</p>
            </div>
          </div>
          <div class="flex flex-col gap-[2px] text-[0.7rem] text-text">
            <span>{{ savedDeparting.duration }} (+1d)</span>
            <span>{{ savedDeparting.time }}</span>
            <span>{{ savedDeparting.stopDetail }}</span>
          </div>
        </div>

        <div v-if="savedReturning" class="border border-solid border-[#e5e7eb] rounded-[8px] [padding:12px_16px]">
          <div class="flex items-center gap-[8px] mb-[8px]">
            <div class="w-[32px] h-[32px] flex items-center justify-center">
              <img class="max-w-[100%] max-h-[100%] [object-fit:contain]" v-if="hasLogo(savedReturning)" :src="savedReturning.logoSrc" :alt="savedReturning.airline" @error="onLogoError(savedReturning)" />
              <span v-else class="text-[1.25rem]">{{ savedReturning.logo }}</span>
            </div>
            <div>
              <strong class="text-[0.8rem]">{{ savedReturning.airline }}</strong>
              <p class="text-[0.65rem] text-muted">FIG4312</p>
            </div>
          </div>
          <div class="flex flex-col gap-[2px] text-[0.7rem] text-text">
            <span>{{ savedReturning.duration }} (+1d)</span>
            <span>{{ savedReturning.time }}</span>
            <span>{{ savedReturning.stopDetail }}</span>
          </div>
        </div>

        <div class="[border-top:1px_solid_#e5e7eb] pt-[12px] flex flex-col gap-[8px]">
          <div class="flex justify-between text-[0.75rem] text-muted">
            <span>Subtotal</span>
            <strong class="text-text">${{ summarySubtotal.toLocaleString('en-US') }}</strong>
          </div>
          <div class="flex justify-between text-[0.75rem] text-muted">
            <span>Taxes and Fees</span>
            <strong class="text-text">${{ summaryTaxes.toLocaleString('en-US') }}</strong>
          </div>
          <div class="flex justify-between text-[0.75rem] font-bold text-text">
            <span>Total</span>
            <strong class="text-text">${{ summaryTotal.toLocaleString('en-US') }}</strong>
          </div>
        </div>

        <div class="flex flex-col gap-[8px]">
          <button class="[padding:10px_16px] text-[0.75rem] font-semibold cursor-pointer bg-primary border-0 text-white" @click="goPassengerInfo">Passenger information</button>
        </div>
      </aside>
    </div>

    <div class="[padding:0_5%_2rem]">
      <div class="border-0 rounded-[0] overflow-hidden bg-transparent [box-shadow:none]">
        <svg viewBox="0 0 1000 300" class="w-full [aspect-ratio:1000_/_300] block" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="routeGradF" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#4b44d6" />
              <stop offset="100%" stop-color="#7b5cff" />
            </linearGradient>
            <filter id="routeShadowF" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#4b44d6" flood-opacity="0.35" />
            </filter>
          </defs>

          <image
            href="/img/background/hero-map.webp"
            x="0" y="0" width="1000" height="300"
            preserveAspectRatio="xMidYMid meet"
          />

          <path
            d="M300,210 Q510,75 740,165"
            fill="none"
            stroke="url(#routeGradF)"
            stroke-width="4"
            stroke-linecap="round"
            stroke-dasharray="10 8"
            filter="url(#routeShadowF)"
          />

          <circle cx="300" cy="210" r="10" fill="#4b44d6" stroke="#fff" stroke-width="2.5" />
          <circle cx="300" cy="210" r="17" fill="#605DEC" opacity="0.22" />
          <text x="270" y="245" class="text-[16px] [font-weight:800] [fill:#2a209c] [letter-spacing:1px] [paint-order:stroke] [stroke:#ffffff] [stroke-width:3px]">{{ store.searchParams.from || 'NRT' }}</text>

          <circle cx="740" cy="165" r="10" fill="#4b44d6" stroke="#fff" stroke-width="2.5" />
          <circle cx="740" cy="165" r="17" fill="#605DEC" opacity="0.22" />
          <text x="752" y="155" class="text-[16px] [font-weight:800] [fill:#2a209c] [letter-spacing:1px] [paint-order:stroke] [stroke:#ffffff] [stroke-width:3px]">{{ store.searchParams.to || 'SFO' }}</text>

          <g transform="translate(520, 82)">
            <circle cx="0" cy="0" r="24" fill="#fff" stroke="#4b44d6" stroke-width="2.5" />
            <image href="/img/icons/plane-departure.svg" x="-12" y="-12" width="24" height="24" />
          </g>
        </svg>
      </div>
    </div>

    <section class="[padding:2rem_5%]">
      <div class="flex justify-between items-center mb-[1.25rem]">
        <h2 class="text-[1.25rem] font-semibold">Find <span class="text-[#2bb673]">places to stay</span> in {{ store.searchParams.to || 'Japan' }}</h2>
        <a class="no-underline text-muted text-[0.85rem]" href="#">All →</a>
      </div>
      <div class="grid [grid-template-columns:repeat(3,1fr)] gap-[20px]">
        <article v-for="h in store.hotels" :key="h.name" class="border border-solid border-[#e5e7eb] rounded-[12px] overflow-hidden bg-white">
          <div class="h-[180px] [background-size:cover] [background-position:center] bg-[#d9dbe9]" :style="{ backgroundImage: `url(${h.img})` }"></div>
          <div class="[padding:12px_16px]">
            <h3 class="text-[0.9rem] font-semibold mb-[4px] text-primary">{{ h.name }}</h3>
            <p class="text-[0.75rem] text-muted leading-[1.5]">{{ h.desc }}</p>
          </div>
        </article>
      </div>
    </section>

    <section class="[padding:2rem_5%]">
      <div class="flex justify-between items-center mb-[1.25rem]">
        <h2 class="text-[1.25rem] font-semibold">People in <span class="text-primary">{{ store.searchParams.from || 'San Francisco' }}</span> also searched for</h2>
        <a class="no-underline text-muted text-[0.85rem]" href="#">All →</a>
      </div>
      <div class="grid [grid-template-columns:repeat(3,1fr)] gap-[20px]">
        <article v-for="d in store.alsoSearched" :key="d.name" class="border border-solid border-[#e5e7eb] rounded-[12px] overflow-hidden bg-white">
          <div class="h-[180px] [background-size:cover] [background-position:center] bg-[#d9dbe9]" :style="{ backgroundImage: `url(${d.img})` }"></div>
          <div class="[padding:12px_16px]">
            <div class="flex justify-between items-center">
              <h3 class="text-[0.9rem] font-semibold mb-[4px] text-primary">{{ d.name }}</h3>
              <strong class="text-[0.85rem]">{{ d.price }}</strong>
            </div>
            <p class="text-[0.75rem] text-muted leading-[1.5]">{{ d.desc }}</p>
          </div>
        </article>
      </div>
    </section>

    <AppFooter />
  </div>
</template>