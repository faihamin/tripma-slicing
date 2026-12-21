import { computed } from 'vue'
import {
  useFlightStore,
  SEAT_UPGRADE_PRICE,
  TAX_RATE,
  BUSINESS_LAST_ROW,
  type Flight,
  type Leg,
} from '~/stores/flight'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// '2021-02-21' -> 'Feb 21'
export function formatShortDate(iso: string) {
  if (!iso) return ''
  const [, m, d] = iso.split('-')
  return `${MONTHS[Number(m) - 1] ?? ''} ${Number(d)}`
}

export type LegInfo = {
  leg: Leg
  title: string
  from: string
  to: string
  date: string
  seat: string
  flight: Flight | null
}

// Satu sumber data untuk halaman payment dan confirmation:
// penerbangan, kursi, penumpang, dan harga diambil dari store.
export function useBooking() {
  const store = useFlightStore()

  const passengerName = computed(() => `${store.passenger.firstName} ${store.passenger.lastName}`.trim())
  const paxCount = computed(() => store.searchParams.adults + store.searchParams.minors)

  // Penerbangan pulang jatuh ke penerbangan berangkat kalau belum dipilih
  const legs = computed<LegInfo[]>(() => {
    const sp = store.searchParams
    const list: LegInfo[] = [
      { leg: 'depart', title: 'Departing flight', from: sp.from, to: sp.to, date: formatShortDate(sp.departDate), seat: store.seats.depart, flight: store.selectedFlight },
    ]
    if (sp.roundTrip) {
      list.push({
        leg: 'arrive', title: 'Return flight', from: sp.to, to: sp.from, date: formatShortDate(sp.returnDate),
        seat: store.seats.arrive, flight: store.selectedReturnFlight ?? store.selectedFlight,
      })
    }
    return list
  })

  // Kursi Business (baris 1-5) = upgrade
  const isUpgrade = (seat: string) => !!seat && parseInt(seat) <= BUSINESS_LAST_ROW
  const upgradeCount = computed(() => legs.value.filter((l) => isUpgrade(l.seat)).length)

  const ticketTotal = computed(
    () => legs.value.reduce((sum, l) => sum + (l.flight?.price ?? 0), 0) * paxCount.value,
  )
  const seatUpgrade = computed(() => upgradeCount.value * SEAT_UPGRADE_PRICE)
  const subtotal = computed(() => ticketTotal.value + seatUpgrade.value)
  const taxes = computed(() => Math.round(subtotal.value * TAX_RATE))
  const total = computed(() => subtotal.value + taxes.value)
  const money = (n: number) => `$${n.toLocaleString('en-US')}`

  return {
    passengerName, paxCount, legs, isUpgrade, upgradeCount,
    ticketTotal, seatUpgrade, subtotal, taxes, total, money,
  }
}