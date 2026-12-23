<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFlightStore } from '~/stores/flight'

const store = useFlightStore()

const fieldClass = 'relative flex min-w-0 cursor-pointer items-center gap-2 border-0 border-r border-solid border-(--color-border) px-4 py-3'
const inputClass = 'w-full cursor-pointer border-0 bg-transparent text-[0.85rem] text-text outline-none'
const dropdownClass = 'absolute top-full left-0 mt-1 border border-solid border-(--color-border) rounded-lg bg-(--color-bg) shadow-(--shadow-md) z-20 max-h-[280px] min-w-[160px] list-none overflow-y-auto p-2'
const counterClass = 'h-6 w-6 cursor-pointer rounded-full border border-solid border-(--color-border) bg-(--color-bg) text-[0.85rem] text-primary hover:bg-(--color-primary-soft)'
const optionClass = (active: boolean) => [
  'cursor-pointer rounded-md px-3 py-2 text-[0.8rem] hover:bg-primary hover:text-white',
  active ? 'bg-primary text-white' : 'text-text',
]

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
  <section class="relative flex min-h-[460px] flex-col items-center justify-start overflow-hidden bg-(--color-hero-bg) px-[5%] pt-14 pb-12 text-center">
    <img src="/img/background/hero-map1.webp" alt="" class="pointer-events-none absolute top-1/2 left-1/2 z-0 h-auto w-full max-w-[1300px] -translate-x-1/2 -translate-y-1/2 select-none [filter:brightness(0.78)_contrast(1.6)_saturate(1.35)]" aria-hidden="true" />

    <h1 class="relative z-[1] mb-12 text-[3rem] leading-[1.2] font-bold text-primary">It's more than<br />just a trip</h1>

    <form class="relative z-[1] mx-auto flex w-full max-w-[960px] items-stretch rounded-(--radius) border border-solid border-(--color-border) bg-(--color-bg) shadow-(--shadow-sm)" @submit.prevent="onSearch">
      <div :class="[fieldClass, 'flex-1']" @click="showFrom = !showFrom">
        <img src="/img/icons/plane-departure.svg" alt="" width="16" height="16" />
        <input type="text" :class="inputClass" placeholder="From where?" :value="store.searchParams.from" readonly />
        <ul v-if="showFrom" :class="dropdownClass">
          <li
            v-for="a in airports"
            :key="a"
            :class="optionClass(store.searchParams.from === a)"
            @click.stop="selectFrom(a)"
          >
            {{ a }}
          </li>
        </ul>
      </div>

      <div :class="[fieldClass, 'flex-1']" @click="showTo = !showTo">
        <img src="/img/icons/plane-arrival.svg" alt="" width="16" height="16" />
        <input type="text" :class="inputClass" placeholder="Where to?" :value="store.searchParams.to" readonly />
        <ul v-if="showTo" :class="dropdownClass">
          <li
            v-for="a in airports"
            :key="a"
            :class="optionClass(store.searchParams.to === a)"
            @click.stop="selectTo(a)"
          >
            {{ a }}
          </li>
        </ul>
      </div>

      <div :class="[fieldClass, 'flex-[1.3]']" @click="showDates = !showDates">
        <img src="/img/icons/calendar.svg" alt="" width="16" height="16" />
        <input type="text" :class="inputClass" placeholder="Depart - Arrive" :value="dateLabel" readonly />

        <div v-if="showDates" class="absolute top-full left-0 mt-1 border border-solid border-(--color-border) rounded-lg bg-(--color-bg) shadow-(--shadow-md) z-30 w-[560px] p-4 text-left" @click.stop>
          <div class="mb-4 flex items-center gap-3">
            <div class="flex gap-3 text-[0.75rem]">
              <label class="flex cursor-pointer items-center gap-1">
                <input type="radio" :checked="store.searchParams.roundTrip" @change="store.setTripType(true)" />
                Round trip
              </label>
              <label class="flex cursor-pointer items-center gap-1">
                <input type="radio" :checked="!store.searchParams.roundTrip" @change="store.setTripType(false)" />
                One way
              </label>
            </div>
            <div class="flex flex-1 items-center gap-1.5 rounded-md border border-solid border-(--color-border) px-2 py-1">
              <img src="/img/icons/calendar.svg" alt="" width="16" height="16" />
              <input type="text" class="w-full border-0 bg-transparent text-[0.75rem] text-text outline-none" placeholder="Depart - Arrive" :value="dateLabel" readonly />
            </div>
            <button type="button" class="cursor-pointer border-0 bg-primary font-semibold text-white hover:bg-(--color-primary-hover) rounded-md px-4 py-2 text-[0.75rem]" @click="showDates = false">Done</button>
          </div>

          <div class="relative flex items-start gap-3">
            <button type="button" class="cursor-pointer self-center border-0 bg-transparent p-1 text-[1.25rem] text-muted" @click="prevMonth">‹</button>

            <div v-for="(m, idx) in currentMonth" :key="idx" class="flex-1">
              <div class="mb-2 text-center text-[0.8rem] font-semibold">{{ monthNames[m.month] }} {{ m.year }}</div>
              <div class="grid grid-cols-7 gap-1 text-center">
                <span v-for="d in dayNames" :key="d" class="pb-1 text-[0.7rem] font-semibold text-muted">{{ d }}</span>
                <span
                  v-for="(c, i) in m.cells"
                  :key="i"
                  class="rounded-full py-1.5 text-[0.75rem]"
                  :class="[
                    c.day ? 'cursor-pointer' : 'cursor-default',
                    c.day && isSelected(c.date)
                      ? 'bg-primary font-semibold text-white'
                      : c.day ? 'text-text hover:bg-(--color-bg-soft)' : 'text-text',
                  ]"
                  @click="c.day && selectDate(c.date)"
                >
                  {{ c.day || '' }}
                </span>
              </div>
            </div>

            <button type="button" class="cursor-pointer self-center border-0 bg-transparent p-1 text-[1.25rem] text-muted" @click="nextMonth">›</button>
          </div>
        </div>
      </div>

      <div :class="[fieldClass, 'flex-[0_0_170px]']" @click="showPassengers = !showPassengers">
        <img src="/img/icons/user.svg" alt="" width="16" height="16" />
        <input type="text" :class="inputClass" :value="passengerLabel" readonly />

        <div v-if="showPassengers" class="absolute top-full left-0 mt-1 border border-solid border-(--color-border) rounded-lg bg-(--color-bg) shadow-(--shadow-md) z-20 min-w-[200px] px-4 py-3" @click.stop>
          <div class="mb-2 flex items-center justify-between text-[0.8rem] last:mb-0">
            <span>Adults:</span>
            <div class="flex items-center gap-3">
              <button type="button" :class="counterClass" @click="store.decAdults">−</button>
              <span>{{ store.searchParams.adults }}</span>
              <button type="button" :class="counterClass" @click="store.incAdults">+</button>
            </div>
          </div>
          <div class="mb-2 flex items-center justify-between text-[0.8rem] last:mb-0">
            <span>Minors:</span>
            <div class="flex items-center gap-3">
              <button type="button" :class="counterClass" @click="store.decMinors">−</button>
              <span>{{ store.searchParams.minors }}</span>
              <button type="button" :class="counterClass" @click="store.incMinors">+</button>
            </div>
          </div>
        </div>
      </div>

      <button type="submit" class="cursor-pointer border-0 bg-primary font-semibold text-white hover:bg-(--color-primary-hover) rounded-r-(--radius) px-7 py-0 text-[0.85rem]">Search</button>
    </form>
  </section>
</template>