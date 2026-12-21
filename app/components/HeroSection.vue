<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFlightStore } from '~/stores/flight'

const store = useFlightStore()

const showFrom = ref(false)
const showTo = ref(false)
const showDates = ref(false)
const showPassengers = ref(false)

const airports = [
  'SFO', 'ATL', 'LAX', 'STL', 'PVG', 'MSP', 'NRT', 'JFK',
  'CGK', 'DPS', 'SUB', 'KNO', 'YIA', 'UPG', 'SIN', 'KUL',
]

const baseYear = 2021
const baseMonth = ref(0)
const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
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

function selectFrom(airport: string) {
  store.setFrom(airport)
  showFrom.value = false
}
function selectTo(airport: string) {
  store.setTo(airport)
  showTo.value = false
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

function onSearch() {
  store.searchFlights()
  navigateTo('/flights')
}
</script>

<template>
  <section class="hero">
    <img src="/images/hero-map1.png" alt="" class="hero__map" aria-hidden="true" />

    <h1 class="hero__title">It's more than<br />just a trip</h1>

    <form class="search" @submit.prevent="onSearch">
      <!-- FROM -->
      <div class="search__field" @click="showFrom = !showFrom">
        <span class="search__icon">✈</span>
        <input type="text" placeholder="From where?" :value="store.searchParams.from" readonly />
        <ul v-if="showFrom" class="dropdown">
          <li
            v-for="a in airports"
            :key="a"
            :class="{ active: store.searchParams.from === a }"
            @click.stop="selectFrom(a)"
          >
            {{ a }}
          </li>
        </ul>
      </div>

      <!-- TO -->
      <div class="search__field" @click="showTo = !showTo">
        <span class="search__icon">✈</span>
        <input type="text" placeholder="Where to?" :value="store.searchParams.to" readonly />
        <ul v-if="showTo" class="dropdown">
          <li
            v-for="a in airports"
            :key="a"
            :class="{ active: store.searchParams.to === a }"
            @click.stop="selectTo(a)"
          >
            {{ a }}
          </li>
        </ul>
      </div>

      <!-- DATES -->
      <div class="search__field search__field--dates" @click="showDates = !showDates">
        <span class="search__icon">📅</span>
        <input type="text" placeholder="Depart - Arrive" :value="dateLabel" readonly />

        <div v-if="showDates" class="calendar" @click.stop>
          <div class="calendar__top">
            <div class="calendar__trip">
              <label>
                <input type="radio" :checked="store.searchParams.roundTrip" @change="store.setTripType(true)" />
                Round trip
              </label>
              <label>
                <input type="radio" :checked="!store.searchParams.roundTrip" @change="store.setTripType(false)" />
                One way
              </label>
            </div>
            <div class="calendar__input">
              <span>📅</span>
              <input type="text" placeholder="Depart - Arrive" :value="dateLabel" readonly />
            </div>
            <button type="button" class="calendar__done" @click="showDates = false">Done</button>
          </div>

          <div class="calendar__months">
            <button type="button" class="cal-nav" @click="prevMonth">‹</button>

            <div v-for="(m, idx) in currentMonth" :key="idx" class="cal-month">
              <div class="cal-month__title">{{ monthNames[m.month] }} {{ m.year }}</div>
              <div class="cal-grid">
                <span v-for="d in dayNames" :key="d" class="cal-dayname">{{ d }}</span>
                <span
                  v-for="(c, i) in m.cells"
                  :key="i"
                  class="cal-cell"
                  :class="{
                    empty: !c.day,
                    selected: c.day && isSelected(c.date),
                  }"
                  @click="c.day && selectDate(c.date)"
                >
                  {{ c.day || '' }}
                </span>
              </div>
            </div>

            <button type="button" class="cal-nav" @click="nextMonth">›</button>
          </div>
        </div>
      </div>

      <!-- PASSENGERS -->
      <div class="search__field search__field--small" @click="showPassengers = !showPassengers">
        <span class="search__icon">👤</span>
        <input type="text" :value="passengerLabel" readonly />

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

      <button type="submit" class="search__btn">Search</button>
    </form>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 460px;
  padding: 3.5rem 5% 3rem;
  text-align: center;
  background-color: var(--color-hero-bg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}

.hero__map {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  max-width: 1300px;
  height: auto;
  opacity: 1;
  filter: brightness(0.78) contrast(1.6) saturate(1.35);
  z-index: 0;
  pointer-events: none;
  user-select: none;
}

.hero__title {
  position: relative;
  z-index: 1;
  font-size: 3rem;
  font-weight: 700;
  color: var(--color-primary);
  line-height: 1.2;
  margin-bottom: 3rem;
}

.search {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: stretch;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  max-width: 960px;
  width: 100%;
  margin: 0 auto;
}

.search__field {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  flex: 1;
  border-right: 1px solid var(--color-border);
  min-width: 0;
  position: relative;
  cursor: pointer;
}

.search__field--small { flex: 0 0 170px; }
.search__field--dates { flex: 1.3; }

.search__field input {
  border: none;
  outline: none;
  width: 100%;
  font-size: 0.85rem;
  color: var(--color-text);
  cursor: pointer;
  background: transparent;
}

.search__icon {
  font-size: 0.9rem;
  color: var(--color-muted);
}

.search__btn {
  background: var(--color-primary);
  color: #fff;
  border: none;
  padding: 0 28px;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.85rem;
  border-radius: 0 var(--radius) var(--radius) 0;
}

.search__btn:hover {
  background: var(--color-primary-hover);
}

.dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  list-style: none;
  padding: 8px;
  min-width: 160px;
  max-height: 280px;
  overflow-y: auto;
  box-shadow: var(--shadow-md);
  z-index: 20;
  margin-top: 4px;
}

.dropdown li {
  padding: 8px 12px;
  cursor: pointer;
  font-size: 0.8rem;
  color: var(--color-text);
  border-radius: 6px;
}

.dropdown li.active,
.dropdown li:hover {
  background: var(--color-primary);
  color: #fff;
}

.calendar {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  padding: 16px;
  z-index: 30;
  width: 560px;
  text-align: left;
}

.calendar__top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.calendar__trip {
  display: flex;
  gap: 12px;
  font-size: 0.75rem;
}

.calendar__trip label {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.calendar__input {
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 4px 8px;
  flex: 1;
}

.calendar__input input {
  border: none;
  outline: none;
  font-size: 0.75rem;
  width: 100%;
  background: transparent;
  color: var(--color-text);
}

.calendar__done {
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

.calendar__done:hover {
  background: var(--color-primary-hover);
}

.calendar__months {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  position: relative;
}

.cal-nav {
  background: transparent;
  border: none;
  font-size: 1.25rem;
  color: var(--color-muted);
  cursor: pointer;
  padding: 4px;
  align-self: center;
}

.cal-month { flex: 1; }

.cal-month__title {
  text-align: center;
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 8px;
}

.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  text-align: center;
}

.cal-dayname {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-muted);
  padding-bottom: 4px;
}

.cal-cell {
  font-size: 0.75rem;
  padding: 6px 0;
  border-radius: 50%;
  cursor: pointer;
  color: var(--color-text);
}

.cal-cell.empty { cursor: default; }
.cal-cell:hover:not(.empty) { background: var(--color-bg-soft); }
.cal-cell.selected {
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
}

.passengers {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  padding: 12px 16px;
  z-index: 20;
  min-width: 200px;
}

.passengers__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 0.8rem;
}

.passengers__row:last-child { margin-bottom: 0; }

.counter {
  display: flex;
  align-items: center;
  gap: 12px;
}

.counter button {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid var(--color-border);
  background: var(--color-bg);
  cursor: pointer;
  font-size: 0.85rem;
  color: var(--color-primary);
}

.counter button:hover {
  background: var(--color-primary-soft);
}
</style>