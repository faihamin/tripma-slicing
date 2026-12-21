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
  <div class="flights-page">
    <AppHeader />

    <div class="compact-search">
      <form class="compact-search__form" @submit.prevent="onSearch">
        <div class="cs-field" @click="showFrom = !showFrom">
          <span>✈</span>
          <input type="text" :value="store.searchParams.from" placeholder="From where?" readonly />
          <ul v-if="showFrom" class="dropdown">
            <li
              v-for="a in airports"
              :key="a.code"
              :class="{ active: store.searchParams.from === a.code }"
              @click.stop="selectFrom(a.code)"
            >
              <strong>{{ a.code }}</strong> — {{ a.name }}
            </li>
          </ul>
        </div>

        <div class="cs-field" @click="showTo = !showTo">
          <span>✈</span>
          <input type="text" :value="store.searchParams.to" placeholder="Where to?" readonly />
          <ul v-if="showTo" class="dropdown">
            <li
              v-for="a in airports"
              :key="a.code"
              :class="{ active: store.searchParams.to === a.code }"
              @click.stop="selectTo(a.code)"
            >
              <strong>{{ a.code }}</strong> — {{ a.name }}
            </li>
          </ul>
        </div>

        <div class="cs-field" @click="showDates = !showDates">
          <span>📅</span>
          <input type="text" placeholder="Depart - Arrive" :value="dateLabel" readonly />
          <div v-if="showDates" class="calendar" @click.stop>
            <div class="calendar__top">
              <div class="calendar__trip">
                <label><input type="radio" :checked="store.searchParams.roundTrip" @change="store.setTripType(true)" /> Round trip</label>
                <label><input type="radio" :checked="!store.searchParams.roundTrip" @change="store.setTripType(false)" /> One way</label>
              </div>
              <button type="button" class="calendar__done" @click="showDates = false">Done</button>
            </div>
            <div class="calendar__months">
              <button type="button" class="cal-nav" @click="prevMonth">‹</button>
              <div v-for="(m, idx) in currentMonth" :key="idx" class="cal-month">
                <div class="cal-month__title">{{ monthNames[m.month] }} {{ m.year }}</div>
                <div class="cal-grid">
                  <span v-for="d in dayNames" :key="d" class="cal-dayname">{{ d }}</span>
                  <span v-for="(c, i) in m.cells" :key="i" class="cal-cell" :class="{ empty: !c.day, selected: c.day && isSelected(c.date) }" @click="c.day && selectDate(c.date)">{{ c.day || '' }}</span>
                </div>
              </div>
              <button type="button" class="cal-nav" @click="nextMonth">›</button>
            </div>
          </div>
        </div>

        <div class="cs-field" @click="showPassengers = !showPassengers">
          <span>👤</span>
          <input type="text" :value="passengerLabel" placeholder="1 Adult" readonly />
          <div v-if="showPassengers" class="passengers" @click.stop>
            <div class="passengers__row">
              <span>Adults:</span>
              <div class="counter">
                <button type="button" @click="store.decAdults">−</button>
                <span>{{ store.searchParams.adults }}</span>
                <button type="button" @click="store.incAdults">+</button>
              </div>
            </div>
            <div class="passengers__row">
              <span>Minors:</span>
              <div class="counter">
                <button type="button" @click="store.decMinors">−</button>
                <span>{{ store.searchParams.minors }}</span>
                <button type="button" @click="store.incMinors">+</button>
              </div>
            </div>
          </div>
        </div>

        <button type="submit" class="cs-btn">Search</button>
      </form>

      <div class="filter-chips">
        <div class="chip-wrap">
          <button class="chip" :class="{ active: isFilterActive('Max price') }" @click="toggleFilterDropdown('Max price')">
            {{ filterLabel('Max price') }}
          </button>
          <ul v-if="openFilter === 'Max price'" class="filter-menu">
            <li @click="setMaxPrice(null)">Any</li>
            <li v-for="p in priceOptions" :key="p" @click="setMaxPrice(p)">Under ${{ p }}</li>
          </ul>
        </div>

        <div class="chip-wrap">
          <button class="chip" :class="{ active: isFilterActive('Stops') }" @click="toggleFilterDropdown('Stops')">
            {{ filterLabel('Stops') }}
          </button>
          <ul v-if="openFilter === 'Stops'" class="filter-menu">
            <li v-for="s in stopsOptions" :key="s" @click="setStops(s)">{{ s }}</li>
          </ul>
        </div>

        <div class="chip-wrap">
          <button class="chip" :class="{ active: isFilterActive('Times') }" @click="toggleFilterDropdown('Times')">
            {{ filterLabel('Times') }}
          </button>
          <ul v-if="openFilter === 'Times'" class="filter-menu">
            <li v-for="t in timeOptions" :key="t" @click="setTime(t)">{{ t }}</li>
          </ul>
        </div>

        <div class="chip-wrap">
          <button class="chip" :class="{ active: isFilterActive('Airlines') }" @click="toggleFilterDropdown('Airlines')">
            {{ filterLabel('Airlines') }}
          </button>
          <ul v-if="openFilter === 'Airlines'" class="filter-menu">
            <li v-for="a in availableAirlines" :key="a" @click="setAirline(a)">{{ a }}</li>
          </ul>
        </div>

        <div class="chip-wrap">
          <button class="chip" :class="{ active: isFilterActive('Seat class') }" @click="toggleFilterDropdown('Seat class')">
            {{ filterLabel('Seat class') }}
          </button>
          <ul v-if="openFilter === 'Seat class'" class="filter-menu">
            <li v-for="s in seatOptions" :key="s" @click="setSeat(s)">{{ s }}</li>
          </ul>
        </div>

        <div class="chip-wrap">
          <button class="chip" :class="{ active: showMore }" @click="showMore = !showMore">
            More
          </button>
          <div v-if="showMore" class="filter-menu filter-menu--more">
            <p><strong>Active filters</strong></p>
            <p>Max price: {{ filterMaxPrice ? '$' + filterMaxPrice : 'Any' }}</p>
            <p>Stops: {{ filterStops }}</p>
            <p>Times: {{ filterTime }}</p>
            <p>Airlines: {{ filterAirline }}</p>
            <p>Seat: {{ filterSeat }}</p>
            <button class="reset-btn" @click="resetFilters">Reset all filters</button>
          </div>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="flight-list">
        <h2 class="section-title">
          Choose your <span>{{ step === 'departing' ? 'departing' : 'returning' }}</span> flight
        </h2>

        <div class="flight-table" :class="{ 'flight-table--all': showAllFlights }">
          <div
            v-for="(f, idx) in displayFlights"
            :key="f.id"
            class="flight-card"
            :class="{
              selected: step === 'departing'
                ? (savedDeparting?.id === f.id || (!savedDeparting && idx === 0))
                : selectedReturningId === f.id,
            }"
            @click="chooseFlight(f)"
          >
            <div class="flight-card__logo">
              <img v-if="hasLogo(f)" :src="f.logoSrc" :alt="f.airline" @error="onLogoError(f)" />
              <span v-else class="flight-card__emoji">{{ f.logo }}</span>
            </div>
            <div class="flight-card__info">
              <span class="fc-main">{{ f.duration }}</span>
              <span class="fc-sub">{{ f.airline }}</span>
            </div>
            <div class="flight-card__timecol">
              <span class="fc-main">{{ f.time }}</span>
            </div>
            <div class="flight-card__duration">
              <span class="fc-main">{{ f.stops }}</span>
              <span v-if="f.stopDetail" class="fc-sub">{{ f.stopDetail }}</span>
            </div>
            <div class="flight-card__price">
              <span class="fc-main">{{ formatPrice(f.price) }}</span>
              <span class="fc-sub">round trip</span>
            </div>
          </div>
        </div>

        <div v-if="!displayFlights.length" class="empty">
          No flights match your filters.
        </div>

        <div class="show-all">
          <button class="show-all__btn" @click="toggleShowAll">{{ showAllFlights ? 'Show fewer flights' : 'Show all flights' }}</button>
        </div>
      </div>

      <aside v-if="step === 'departing'" class="sidebar">
        <div class="sidebar__section">
          <h3>Price grid <span class="muted">(flexible dates)</span></h3>
          <div class="price-grid">
            <div class="price-row price-row--head">
              <span></span>
              <span>JUL 7</span>
              <span>JUL 8</span>
              <span>JUL 9</span>
              <span>JUL 10</span>
              <span>JUL 11</span>
            </div>
            <div v-for="(row, i) in priceGridRows" :key="i" class="price-row">
              <span class="price-date">{{ row.label }}</span>
              <span v-for="(p, j) in row.prices" :key="j" class="price-cell" :class="{ highlight: p < 600 }">${{ p }}</span>
            </div>
          </div>
        </div>

        <div class="sidebar__section">
          <div class="sidebar__head">
            <h3>Price history</h3>
            <span class="chart__label">World</span>
          </div>
          <svg viewBox="0 0 320 140" class="price-chart">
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
            <text x="0" y="24" class="axis">$1,000</text>
            <text x="0" y="59" class="axis">$750</text>
            <text x="0" y="94" class="axis">$500</text>
            <text x="0" y="129" class="axis">$250</text>
            <path :d="chartPath.area" fill="url(#grad)" />
            <path :d="chartPath.line" fill="none" stroke="#605DEC" stroke-width="2" />
          </svg>
        </div>

        <div class="sidebar__section">
          <h3>Price rating</h3>
          <span class="badge-buy">{{ activeFlight?.rating ?? 'Buy soon' }}</span>
          <p class="rating-desc">{{ activeFlight?.ratingText }}</p>
          <p class="rating-desc">Tripma analyzes thousands of flights, prices, and trends to ensure you get the best deal.</p>
        </div>
      </aside>

      <aside v-else class="sidebar sidebar--summary">
        <div v-if="savedDeparting" class="summary-card">
          <div class="summary-card__top">
            <div class="flight-card__logo">
              <img v-if="hasLogo(savedDeparting)" :src="savedDeparting.logoSrc" :alt="savedDeparting.airline" @error="onLogoError(savedDeparting)" />
              <span v-else class="flight-card__emoji">{{ savedDeparting.logo }}</span>
            </div>
            <div>
              <strong>{{ savedDeparting.airline }}</strong>
              <p>FIG4312</p>
            </div>
          </div>
          <div class="summary-card__info">
            <span>{{ savedDeparting.duration }} (+1d)</span>
            <span>{{ savedDeparting.time }}</span>
            <span>{{ savedDeparting.stopDetail }}</span>
          </div>
        </div>

        <div v-if="savedReturning" class="summary-card">
          <div class="summary-card__top">
            <div class="flight-card__logo">
              <img v-if="hasLogo(savedReturning)" :src="savedReturning.logoSrc" :alt="savedReturning.airline" @error="onLogoError(savedReturning)" />
              <span v-else class="flight-card__emoji">{{ savedReturning.logo }}</span>
            </div>
            <div>
              <strong>{{ savedReturning.airline }}</strong>
              <p>FIG4312</p>
            </div>
          </div>
          <div class="summary-card__info">
            <span>{{ savedReturning.duration }} (+1d)</span>
            <span>{{ savedReturning.time }}</span>
            <span>{{ savedReturning.stopDetail }}</span>
          </div>
        </div>

        <div class="summary-price">
          <div class="summary-price__row">
            <span>Subtotal</span>
            <strong>${{ summarySubtotal.toLocaleString('en-US') }}</strong>
          </div>
          <div class="summary-price__row">
            <span>Taxes and Fees</span>
            <strong>${{ summaryTaxes.toLocaleString('en-US') }}</strong>
          </div>
          <div class="summary-price__row summary-price__row--total">
            <span>Total</span>
            <strong>${{ summaryTotal.toLocaleString('en-US') }}</strong>
          </div>
        </div>

        <div class="summary-actions">
          <button class="summary-btn summary-btn--primary" @click="goPassengerInfo">Passenger information</button>
        </div>
      </aside>
    </div>

    <!-- Peta rute: pas dengan bingkai -->
    <div class="route-map">
      <div class="route-map__box">
        <svg viewBox="0 0 1000 300" class="route-map__svg" preserveAspectRatio="xMidYMid meet">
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
            href="/images/hero-map.png"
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
          <text x="270" y="245" class="route-label">{{ store.searchParams.from || 'NRT' }}</text>

          <circle cx="740" cy="165" r="10" fill="#4b44d6" stroke="#fff" stroke-width="2.5" />
          <circle cx="740" cy="165" r="17" fill="#605DEC" opacity="0.22" />
          <text x="752" y="155" class="route-label">{{ store.searchParams.to || 'SFO' }}</text>

          <g transform="translate(520, 82)">
            <circle cx="0" cy="0" r="24" fill="#fff" stroke="#4b44d6" stroke-width="2.5" />
            <text x="0" y="8" text-anchor="middle" class="route-plane">✈</text>
          </g>
        </svg>
      </div>
    </div>

    <section class="places-japan">
      <div class="places-japan__header">
        <h2>Find <span>places to stay</span> in {{ store.searchParams.to || 'Japan' }}</h2>
        <a href="#">All →</a>
      </div>
      <div class="places-japan__grid">
        <article v-for="h in store.hotels" :key="h.name" class="hotel-card">
          <div class="hotel-card__img" :style="{ backgroundImage: `url(${h.img})` }"></div>
          <div class="hotel-card__body">
            <h3>{{ h.name }}</h3>
            <p>{{ h.desc }}</p>
          </div>
        </article>
      </div>
    </section>

    <section class="also-searched">
      <div class="also-searched__header">
        <h2>People in <span>{{ store.searchParams.from || 'San Francisco' }}</span> also searched for</h2>
        <a href="#">All →</a>
      </div>
      <div class="also-searched__grid">
        <article v-for="d in store.alsoSearched" :key="d.name" class="dest-card">
          <div class="dest-card__img" :style="{ backgroundImage: `url(${d.img})` }"></div>
          <div class="dest-card__body">
            <div class="dest-card__row">
              <h3>{{ d.name }}</h3>
              <strong>{{ d.price }}</strong>
            </div>
            <p>{{ d.desc }}</p>
          </div>
        </article>
      </div>
    </section>

    <AppFooter />
  </div>
</template>

<style scoped>
.flights-page { background: #fff; }

.compact-search { padding: 1rem 5%; border-bottom: 1px solid #e5e7eb; }

.compact-search__form {
  display: flex;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  max-width: 1000px;
  margin: 0 auto 12px;
  position: relative;
}

.cs-field {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  flex: 1;
  border-right: 1px solid #e5e7eb;
  position: relative;
  cursor: pointer;
}

.cs-field input {
  border: none;
  outline: none;
  width: 100%;
  font-size: 0.8rem;
  cursor: pointer;
  background: transparent;
}

.dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  list-style: none;
  padding: 8px;
  min-width: 200px;
  max-height: 260px;
  overflow-y: auto;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  z-index: 20;
  margin-top: 4px;
}

.dropdown li { padding: 8px 12px; cursor: pointer; font-size: 0.8rem; color: var(--color-text); border-radius: 6px; }
.dropdown li.active, .dropdown li:hover { background: var(--color-primary); color: #fff; }

.calendar {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 16px;
  z-index: 30;
  width: 520px;
  text-align: left;
}

.calendar__top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.calendar__trip { display: flex; gap: 12px; font-size: 0.75rem; }
.calendar__trip label { display: flex; align-items: center; gap: 4px; cursor: pointer; }
.calendar__done { background: var(--color-primary); color: #fff; border: none; border-radius: 6px; padding: 8px 16px; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
.calendar__months { display: flex; align-items: flex-start; gap: 12px; position: relative; }
.cal-nav { background: transparent; border: none; font-size: 1.25rem; color: var(--color-muted); cursor: pointer; padding: 4px; align-self: center; }
.cal-month { flex: 1; }
.cal-month__title { text-align: center; font-size: 0.8rem; font-weight: 600; margin-bottom: 8px; }
.cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; }
.cal-dayname { font-size: 0.7rem; font-weight: 600; color: var(--color-muted); padding-bottom: 4px; }
.cal-cell { font-size: 0.75rem; padding: 6px 0; border-radius: 50%; cursor: pointer; color: var(--color-text); }
.cal-cell.empty { cursor: default; }
.cal-cell:hover:not(.empty) { background: #f4f5fb; }
.cal-cell.selected { background: var(--color-primary); color: #fff; font-weight: 600; }

.passengers {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  padding: 12px 16px;
  z-index: 20;
  min-width: 200px;
}

.passengers__row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 0.8rem; }
.passengers__row:last-child { margin-bottom: 0; }

.counter { display: flex; align-items: center; gap: 12px; }
.counter button { width: 24px; height: 24px; border-radius: 50%; border: 1px solid #e5e7eb; background: #fff; cursor: pointer; font-size: 0.85rem; color: var(--color-primary); }

.cs-btn { background: var(--color-primary); color: #fff; border: none; padding: 0 24px; font-weight: 600; font-size: 0.8rem; cursor: pointer; border-radius: 0 8px 8px 0; }

.filter-chips { display: flex; gap: 8px; max-width: 1000px; margin: 0 auto; flex-wrap: wrap; }
.chip-wrap { position: relative; }
.chip { background: #fff; border: 1px solid #e5e7eb; border-radius: 20px; padding: 6px 14px; font-size: 0.75rem; cursor: pointer; white-space: nowrap; }
.chip:hover { border-color: var(--color-primary); color: var(--color-primary); }
.chip.active { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }

.filter-menu {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 6px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 8px;
  list-style: none;
  min-width: 180px;
  max-height: 240px;
  overflow-y: auto;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  z-index: 30;
  font-size: 0.78rem;
}

.filter-menu li { padding: 8px 10px; cursor: pointer; border-radius: 6px; }
.filter-menu li:hover { background: #f4f5fb; color: var(--color-primary); }

.filter-menu--more {
  padding: 12px;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-menu--more p {
  margin: 0;
  font-size: 0.72rem;
  color: var(--color-muted);
}

.reset-btn {
  margin-top: 8px;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
}

.main-content { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; padding: 2rem 5%; }
.section-title { font-size: 1rem; font-weight: 600; margin-bottom: 1rem; }
.section-title span { color: var(--color-primary); }

.flight-table {
  max-height: 486px;
  overflow-y: auto;
  border: 1px solid #e6e7f8;
  border-radius: 10px;
  background: #fff;
  scrollbar-width: thin;
  scrollbar-color: #cfd2ea transparent;
}
.flight-table--all { max-height: none; }
.flight-table::-webkit-scrollbar { width: 6px; }
.flight-table::-webkit-scrollbar-thumb { background: #cfd2ea; border-radius: 6px; }

.flight-card {
  position: relative;
  display: grid;
  grid-template-columns: 56px minmax(0, 1.05fr) minmax(0, 1.35fr) minmax(0, 1fr) 96px;
  align-items: center;
  min-height: 72px;
  padding: 10px 16px 10px 18px;
  border-bottom: 1px solid #eceef8;
  font-size: 0.8rem;
  cursor: pointer;
  transition: background 0.15s;
}
.flight-card:last-child { border-bottom: none; }
.flight-card:hover { background: #f8f8ff; }
.flight-card.selected,
.flight-card.selected:hover { background: #f1f0ff; }
.flight-card.selected::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--color-primary);
}
.flight-card__logo { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; }
.flight-card__logo img { max-width: 100%; max-height: 100%; object-fit: contain; }
.flight-card__emoji { font-size: 1.25rem; }
.flight-card__info,
.flight-card__duration,
.flight-card__price,
.flight-card__timecol { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.fc-main { font-size: 0.8rem; color: var(--color-text); white-space: nowrap; }
.fc-sub { font-size: 0.75rem; color: #7c8db0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.flight-card__duration,
.flight-card__price { align-items: flex-end; text-align: right; }

.empty {
  padding: 24px;
  text-align: center;
  color: var(--color-muted);
  font-size: 0.8rem;
  border: 1px dashed #e5e7eb;
  border-radius: 8px;
}

.show-all { display: flex; justify-content: flex-end; margin-top: 12px; }
.show-all__btn { background: #fff; border: 1px solid var(--color-primary); color: var(--color-primary); padding: 8px 18px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
.show-all__btn:hover { background: var(--color-primary); color: #fff; }

.sidebar__section { border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
.sidebar__section h3 { font-size: 0.85rem; font-weight: 600; margin-bottom: 12px; }
.sidebar__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.sidebar__head h3 { margin-bottom: 0; }
.chart__label { font-size: 0.65rem; color: var(--color-muted); }
.muted { font-weight: 400; color: var(--color-muted); font-size: 0.7rem; }

.price-grid { display: flex; flex-direction: column; gap: 4px; font-size: 0.65rem; }
.price-row { display: grid; grid-template-columns: 42px repeat(5, 1fr); gap: 4px; text-align: center; align-items: center; }
.price-row--head span { color: var(--color-muted); font-size: 0.6rem; }
.price-date { text-align: left; color: var(--color-muted); font-size: 0.6rem; }
.price-cell { padding: 5px 0; border-radius: 4px; background: #f7f8fc; }
.price-cell.highlight { background: #eef0ff; color: var(--color-primary); font-weight: 600; }

.price-chart { width: 100%; height: 140px; display: block; }
.axis { font-size: 7px; fill: #9ca3af; }

.badge-buy { display: inline-block; background: #2bb673; color: #fff; font-size: 0.65rem; padding: 2px 8px; border-radius: 4px; margin-bottom: 8px; }
.rating-desc { font-size: 0.7rem; color: var(--color-muted); line-height: 1.5; margin-bottom: 8px; }

.sidebar--summary { display: flex; flex-direction: column; gap: 16px; }
.summary-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 16px; }
.summary-card__top { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.summary-card__top strong { font-size: 0.8rem; }
.summary-card__top p { font-size: 0.65rem; color: var(--color-muted); }
.summary-card__info { display: flex; flex-direction: column; gap: 2px; font-size: 0.7rem; color: var(--color-text); }

.summary-price { border-top: 1px solid #e5e7eb; padding-top: 12px; display: flex; flex-direction: column; gap: 8px; }
.summary-price__row { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--color-muted); }
.summary-price__row strong { color: var(--color-text); }
.summary-price__row--total { font-weight: 700; color: var(--color-text); }

.summary-actions { display: flex; flex-direction: column; gap: 8px; }
.summary-btn { padding: 10px 16px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
.summary-btn--primary { background: var(--color-primary); border: none; color: #fff; }

/* Peta rute — rasio pas dengan bingkai */
/* Peta rute tanpa bingkai */
.route-map {
  padding: 0 5% 2rem;
}

.route-map__box {
  border: none;
  border-radius: 0;
  overflow: hidden;
  background: transparent;
  box-shadow: none;
}

.route-map__svg {
  width: 100%;
  aspect-ratio: 1000 / 300;
  display: block;
}
.route-label {
  font-size: 16px;
  font-weight: 800;
  fill: #2a209c;
  letter-spacing: 1px;
  paint-order: stroke;
  stroke: #ffffff;
  stroke-width: 3px;
}
.route-plane {
  font-size: 22px;
  fill: #4b44d6;
}

.places-japan, .also-searched { padding: 2rem 5%; }
.places-japan__header, .also-searched__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
.places-japan__header h2, .also-searched__header h2 { font-size: 1.25rem; font-weight: 600; }
.places-japan__header span { color: #2bb673; }
.also-searched__header span { color: var(--color-primary); }
.places-japan__header a, .also-searched__header a { text-decoration: none; color: var(--color-muted); font-size: 0.85rem; }
.places-japan__grid, .also-searched__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.hotel-card, .dest-card { border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; background: #fff; }
.hotel-card__img, .dest-card__img { height: 180px; background-size: cover; background-position: center; background-color: #d9dbe9; }
.hotel-card__body, .dest-card__body { padding: 12px 16px; }
.hotel-card__body h3, .dest-card__body h3 { font-size: 0.9rem; font-weight: 600; margin-bottom: 4px; color: var(--color-primary); }
.hotel-card__body p, .dest-card__body p { font-size: 0.75rem; color: var(--color-muted); line-height: 1.5; }
.dest-card__row { display: flex; justify-content: space-between; align-items: center; }
.dest-card__row strong { font-size: 0.85rem; }
</style>