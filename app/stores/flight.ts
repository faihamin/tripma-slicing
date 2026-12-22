import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { airApi } from '~/composables/useAirApi'

export interface SearchParams {
  from: string
  to: string
  departDate: string
  returnDate: string
  adults: number
  minors: number
  roundTrip: boolean
}

export interface PassengerData {
  firstName: string
  lastName: string
  email: string
  phone: string
  seatNumber: string
}

export interface Flight {
  id: number
  flightNumber?: string
  aircraft?: string
  airline: string
  logo: string
  duration: string
  time: string
  stops: string
  stopDetail: string
  price: number
  priceGrid: number[][]
  priceHistory: number[]
  rating: 'Buy soon' | 'Good' | 'Wait'
  ratingText: string
  avgPrice: number
  logoSrc: string // gambar logo maskapai ('' kalau belum ada), tambahan untuk halaman payment
}

interface Hotel {
  name: string
  desc: string
  img: string
}

interface Destination {
  name: string
  price: string
  desc: string
  img: string
}

type DestinationEntry = {
  flights: Flight[]
  hotels: Hotel[]
  alsoSearched: Destination[]
}

export const AIRLINE_LOGOS: Record<string, string> = {
  'Hawaiian Airlines': '/images/airlines/hawaiian.webp',
  'Japan Airlines': '/images/airlines/japan-airlines.webp',
  'Delta': '/images/airlines/delta.webp',
  'United Airlines': '/images/airlines/united.webp',
  'Qantas': '/images/airlines/qantas.webp',
  'EVA Air': '/images/airlines/eva-air.webp',
  'Korean Air': '/images/airlines/korean-air.webp',
  'Air France': '/images/airlines/air-france.webp',
  'Air China': '/images/airlines/air-china.webp',
  'Emirates': '/images/airlines/emirates.webp',
}

function makeFlight(base: Omit<Flight, 'priceGrid' | 'priceHistory' | 'rating' | 'ratingText' | 'avgPrice' | 'logoSrc'>): Flight {
  return {
    ...base,
    logoSrc: AIRLINE_LOGOS[base.airline] ?? '',
    priceGrid: [
      [312, 512, 512, 512, 512],
      [312, 512, 512, 512, 512],
      [312, 512, 512, 512, 512],
      [312, 512, 512, 512, 512],
      [312, 512, 512, 512, 512],
      [312, 512, 512, 512, 512],
    ],
    priceHistory: [75, 78, 70, 68, 72, 65, 60, 62, 55, 52, 50, 48],
    rating: 'Buy soon',
    ratingText: `We recommend booking now. The average cost of this flight is $${base.price + 126}, but could rise 18% to $${Math.round(base.price * 1.18)} in two weeks.`,
    avgPrice: base.price + 126,
  }
}

const DEFAULT_DATA: DestinationEntry = {
  flights: [
    makeFlight({ id: 1, airline: 'Hawaiian Airlines', logo: '🌺', duration: '16h 45m', time: '7:00AM - 4:15PM', stops: '1 stop', stopDetail: '2h 45m in HNL', price: 624 }),
    makeFlight({ id: 2, airline: 'Japan Airlines', logo: '🔴', duration: '18h 22m', time: '7:25 AM - 12:15 PM', stops: '1 stop', stopDetail: '50m in HND', price: 663 }),
    makeFlight({ id: 3, airline: 'Hawaiian Airlines', logo: '🌺', duration: '18h 04m', time: '8:20 AM - 2:15 PM', stops: '1 stop', stopDetail: '1h 50m in PVG', price: 690 }),
    makeFlight({ id: 4, airline: 'Delta', logo: '🔺', duration: '18h 52m', time: '9:47 AM - 4:15 PM', stops: '1 stop', stopDetail: '4h 05m in ICN', price: 756 }),
    makeFlight({ id: 5, airline: 'Hawaiian Airlines', logo: '🌺', duration: '16h 05m', time: '11:15 AM - 7:45 PM', stops: 'Nonstop', stopDetail: '', price: 837 }),
    makeFlight({ id: 6, airline: 'Japan Airlines', logo: '🔴', duration: '15h 45m', time: '10:55 AM - 8:15 PM', stops: 'Nonstop', stopDetail: '', price: 839 }),
    makeFlight({ id: 7, airline: 'Delta', logo: '🔺', duration: '18h 20m', time: '1:00 PM - 9:15 PM', stops: '1 stop', stopDetail: '4h 45m in ICN', price: 886 }),
    makeFlight({ id: 8, airline: 'EVA Air', logo: '✈️', duration: '18h 55m', time: '2:15 PM - 11:15 PM', stops: '1 stop', stopDetail: '2h 45m in HNL', price: 913 }),
    makeFlight({ id: 9, airline: 'Korean Air', logo: '✈️', duration: '22h 37m', time: '6:45 PM - 7:15 PM', stops: '2 stops', stopDetail: '2h 45m in PVG...', price: 989 }),
    makeFlight({ id: 10, airline: 'Japan Airlines', logo: '🔴', duration: '20h 23m', time: '7:00 AM - 4:15 PM', stops: '2 stops', stopDetail: '2h 45m in HKG...', price: 1024 }),
    makeFlight({ id: 11, airline: 'Japan Airlines', logo: '🔴', duration: '16h 45m', time: '7:00 AM - 4:15 PM', stops: 'Nonstop', stopDetail: '', price: 1079 }),
    makeFlight({ id: 12, airline: 'EVA Air', logo: '✈️', duration: '16h 10m', time: '7:00 AM - 4:15 PM', stops: 'Nonstop', stopDetail: '', price: 1114 }),
    makeFlight({ id: 13, airline: 'Korean Air', logo: '✈️', duration: '14h 37m', time: '7:20 AM - 1:15 PM', stops: 'Nonstop', stopDetail: '', price: 1347 }),
    makeFlight({ id: 14, airline: 'Air France', logo: '✈️', duration: '19h 45m', time: '9:00 AM - 1:15 PM', stops: '1 stop', stopDetail: '5h 45m in HNL', price: 1392 }),
    makeFlight({ id: 15, airline: 'Emirates', logo: '✈️', duration: '16h 55m', time: '7:10 AM - 4:35 PM', stops: '1 stop', stopDetail: '2h 45m in HKG', price: 1403 }),
  ],
  hotels: [
    {
      name: 'Hotel Kaneyamaen and Bessho SASA',
      desc: 'Located at the base of Mount Fuji, Hotel Kaneyamaen is a traditional Japanese ryokan with a modern twist. Enjoy a private onsen bath and a private multi-course kaiseki dinner.',
      img: '/images/cover/flights-hotel-kaneyamaen.webp',
    },
    {
      name: 'HOTEL THE FLAG 大阪市',
      desc: 'Make a stop in Osaka and stay at HOTEL THE FLAG, just a few minutes walk to experience the food culture surrounding Dotonbori. Just one minute away is the Shinsaibashi shopping street.',
      img: '/images/cover/flights-hotel-maihama.webp',
    },
    {
      name: '9 Hours Shinjuku',
      desc: 'Experience a truly unique stay in an authentic Japanese capsule hotel. 9 Hours Shinjuku is minutes from one of Japan\'s busiest train stations. Just take the NEX train from Narita airport!',
      img: '/images/cover/flights-hotel-shinjuku.webp',
    },
  ],
  alsoSearched: [
    { name: 'Shanghai, China', price: '$598', desc: 'An international city rich in culture', img: '/images/cover/deals-shanghai.webp' },
    { name: 'Nairobi, Kenya', price: '$1,248', desc: 'Dubbed the Safari Capital of the World', img: '/images/cover/deals-kenya.webp' },
    { name: 'Seoul, South Korea', price: '$589', desc: "This modern city is a traveler's dream", img: '/images/cover/flights-also-seoul.webp' },
  ],
}

const DESTINATION_DATA: Record<string, DestinationEntry> = {
  NRT: DEFAULT_DATA,
  SIN: {
    flights: [
      makeFlight({ id: 1, airline: 'Singapore Airlines', logo: '🦁', duration: '14h 20m', time: '6:30AM - 8:50PM', stops: 'Nonstop', stopDetail: '', price: 712 }),
      makeFlight({ id: 2, airline: 'Scoot', logo: '🟡', duration: '15h 05m', time: '9:10AM - 12:15AM', stops: '1 stop', stopDetail: '1h 30m in KUL', price: 489 }),
      makeFlight({ id: 3, airline: 'Emirates', logo: '🇦🇪', duration: '19h 40m', time: '2:00PM - 9:40AM', stops: '1 stop', stopDetail: '3h 10m in DXB', price: 845 }),
      makeFlight({ id: 4, airline: 'Qatar Airways', logo: '🟣', duration: '20h 15m', time: '5:30PM - 1:45PM', stops: '1 stop', stopDetail: '2h 50m in DOH', price: 798 }),
      makeFlight({ id: 5, airline: 'Scoot', logo: '🟡', duration: '12h 30m', time: '8:00AM - 8:30PM', stops: 'Nonstop', stopDetail: '', price: 520 }),
      makeFlight({ id: 6, airline: 'Singapore Airlines', logo: '🦁', duration: '13h 15m', time: '11:00AM - 12:15AM', stops: 'Nonstop', stopDetail: '', price: 690 }),
    ],
    hotels: [
      { name: 'Marina Bay Sands', desc: 'Iconic hotel with rooftop infinity pool overlooking the Singapore skyline.', img: '/images/cover/places-maldives.webp' },
      { name: 'Hotel G Singapore', desc: 'Stylish boutique hotel in the heart of the city, close to Orchard Road.', img: '/images/cover/deals-shanghai.webp' },
      { name: 'The Fullerton Hotel', desc: 'Historic five-star hotel housed in a grand colonial building.', img: '/images/cover/deals-kyoto.webp' },
    ],
    alsoSearched: [
      { name: 'Kuala Lumpur, Malaysia', price: '$420', desc: 'Modern skyline and rich food culture', img: '/images/cover/deals-shanghai.webp' },
      { name: 'Bangkok, Thailand', price: '$380', desc: 'Temples, street food, and vibrant nightlife', img: '/images/cover/deals-kenya.webp' },
      { name: 'Bali, Indonesia', price: '$510', desc: 'Tropical beaches and lush rice terraces', img: '/images/cover/places-maldives.webp' },
    ],
  },
  DPS: {
    flights: [
      makeFlight({ id: 1, airline: 'Garuda Indonesia', logo: '🦅', duration: '2h 10m', time: '7:00AM - 9:10AM', stops: 'Nonstop', stopDetail: '', price: 120 }),
      makeFlight({ id: 2, airline: 'Lion Air', logo: '🦁', duration: '2h 05m', time: '8:30AM - 10:35AM', stops: 'Nonstop', stopDetail: '', price: 85 }),
      makeFlight({ id: 3, airline: 'AirAsia', logo: '🔴', duration: '2h 15m', time: '11:00AM - 1:15PM', stops: 'Nonstop', stopDetail: '', price: 95 }),
      makeFlight({ id: 4, airline: 'Citilink', logo: '🟢', duration: '2h 20m', time: '3:00PM - 5:20PM', stops: 'Nonstop', stopDetail: '', price: 105 }),
      makeFlight({ id: 5, airline: 'Garuda Indonesia', logo: '🦅', duration: '2h 05m', time: '5:00PM - 7:05PM', stops: 'Nonstop', stopDetail: '', price: 130 }),
      makeFlight({ id: 6, airline: 'Lion Air', logo: '🦁', duration: '2h 15m', time: '8:00PM - 10:15PM', stops: 'Nonstop', stopDetail: '', price: 90 }),
    ],
    hotels: [
      { name: 'Ubud Hanging Gardens', desc: 'Luxury resort nestled in the jungle with private pools and stunning views.', img: '/images/cover/deals-kyoto.webp' },
      { name: 'Seminyak Beach Resort', desc: 'Beachfront resort with spa, restaurants, and sunset views.', img: '/images/cover/places-morocco.webp' },
      { name: 'Kuta Central Hotel', desc: 'Affordable hotel near Kuta beach, perfect for surfers and backpackers.', img: '/images/cover/deals-shanghai.webp' },
    ],
    alsoSearched: [
      { name: 'Jakarta, Indonesia', price: '$90', desc: 'Capital city with rich history and modern shopping', img: '/images/cover/deals-shanghai.webp' },
      { name: 'Yogyakarta, Indonesia', price: '$110', desc: 'Cultural heart of Java with ancient temples', img: '/images/cover/deals-kenya.webp' },
      { name: 'Lombok, Indonesia', price: '$130', desc: 'Quiet beaches and stunning volcanic landscapes', img: '/images/cover/places-maldives.webp' },
    ],
  },
}

export const AIRPORT_NAMES: Record<string, string> = {
  SFO: 'California, US',
  LAX: 'Los Angeles, US',
  JFK: 'New York, US',
  ATL: 'Atlanta, US',
  ORD: 'Chicago, US',
  MIA: 'Miami, US',
  SEA: 'Seattle, US',
  DEN: 'Denver, US',
  BOS: 'Boston, US',
  DFW: 'Dallas, US',
  STL: 'St. Louis, US',
  MSP: 'Minneapolis, US',
  NRT: 'Tokyo, Japan',
  HND: 'Tokyo, Japan',
  ICN: 'Seoul, South Korea',
  PEK: 'Beijing, China',
  PVG: 'Shanghai, China',
  HKG: 'Hong Kong',
  SIN: 'Singapore',
  KUL: 'Kuala Lumpur, Malaysia',
  BKK: 'Bangkok, Thailand',
  CGK: 'Jakarta, Indonesia',
  DPS: 'Bali, Indonesia',
  SUB: 'Surabaya, Indonesia',
  KNO: 'Medan, Indonesia',
  YIA: 'Yogyakarta, Indonesia',
  UPG: 'Makassar, Indonesia',
  SYD: 'Sydney, Australia',
  MEL: 'Melbourne, Australia',
  DXB: 'Dubai, UAE',
  DOH: 'Doha, Qatar',
  LHR: 'London, UK',
  CDG: 'Paris, France',
  AMS: 'Amsterdam, Netherlands',
  FRA: 'Frankfurt, Germany',
  IST: 'Istanbul, Turkey',
  DEL: 'Delhi, India',
  MNL: 'Manila, Philippines',
}

export type Leg = 'depart' | 'arrive'

export const SEAT_UPGRADE_PRICE = 199 // kursi Business (baris 1-5) untuk tiket Economy
export const TAX_RATE = 0.064
export const BUSINESS_LAST_ROW = 5

export const useFlightStore = defineStore('flight', () => {
  const searchParams = ref<SearchParams>({
    from: '',
    to: '',
    departDate: '',
    returnDate: '',
    adults: 1,
    minors: 0,
    roundTrip: true,
  })

  const passenger = ref<PassengerData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    seatNumber: '',
  })

  // Kursi per penerbangan (berangkat / pulang)
  const seats = ref<Record<Leg, string>>({ depart: '', arrive: '' })

  const selectedFlightId = ref<number | null>(1)
  const selectedReturnFlightId = ref<number | null>(null)
  const bookingRef = ref('') // kode booking, dibuat saat pembayaran dikonfirmasi
  const loading = ref(false)

  const currentData = computed<DestinationEntry>(() => {
    return DESTINATION_DATA[searchParams.value.to] ?? DEFAULT_DATA
  })

  const apiFlights = ref<Flight[]>([])

  // Data API dipakai kalau rutenya ada, selain itu data dummy
  const flights = computed<Flight[]>(() =>
    apiFlights.value.length ? apiFlights.value : currentData.value.flights,
  )

  watch(
    () => `${searchParams.value.from}-${searchParams.value.to}`,
    async (route) => {
      apiFlights.value = []
      const { from, to } = searchParams.value
      if (!from || !to) return

      try {
        const rows = await airApi.flights({ departure_airport: from, arrival_airport: to })
        // abaikan kalau rute sudah diganti saat menunggu
        if (route !== `${searchParams.value.from}-${searchParams.value.to}`) return

        const dummy = DEFAULT_DATA.flights
        apiFlights.value = rows.map((row, i) => {
          const name = row.airline?.name ?? row.flight_number
          return {
            ...dummy[i % dummy.length]!, // jam, harga, durasi tetap dummy
            id: row.id,
            flightNumber: row.flight_number,
            aircraft: row.aircraft_model,
            airline: name,
            logo: '✈️',
            logoSrc: AIRLINE_LOGOS[name] ?? '',
          }
        })
        selectedFlightId.value = apiFlights.value[0]?.id ?? null
      } catch (e) {
        console.error('Gagal memuat penerbangan', e)
      }
    },
  )
  const hotels = computed<Hotel[]>(() => currentData.value.hotels)
  const alsoSearched = computed<Destination[]>(() => currentData.value.alsoSearched)

  const selectedFlight = computed<Flight | null>(() => {
    if (!selectedFlightId.value) return flights.value[0] ?? null
    return flights.value.find(f => f.id === selectedFlightId.value) ?? flights.value[0] ?? null
  })

  const selectedReturnFlight = computed<Flight | null>(() => {
    if (!selectedReturnFlightId.value) return null
    return flights.value.find(f => f.id === selectedReturnFlightId.value) ?? null
  })

  function setFrom(val: string) {
    searchParams.value.from = val
  }

  function setTo(val: string) {
    searchParams.value.to = val
    selectedFlightId.value = flights.value[0]?.id ?? null
    selectedReturnFlightId.value = null
  }

  function setDates(depart: string, ret: string) {
    searchParams.value.departDate = depart
    searchParams.value.returnDate = ret
  }

  function setTripType(round: boolean) {
    searchParams.value.roundTrip = round
    if (!round) searchParams.value.returnDate = ''
  }

  function setPassengers(adults: number, minors: number) {
    searchParams.value.adults = adults
    searchParams.value.minors = minors
  }

  function incAdults() { searchParams.value.adults++ }
  function decAdults() { if (searchParams.value.adults > 1) searchParams.value.adults-- }

  function incMinors() { searchParams.value.minors++ }
  function decMinors() { if (searchParams.value.minors > 0) searchParams.value.minors-- }

  function selectFlight(id: number | null) {
    selectedFlightId.value = id
  }

  function selectReturnFlight(id: number | null) {
    selectedReturnFlightId.value = id
  }

  function setPassenger(data: Partial<PassengerData>) {
    passenger.value = { ...passenger.value, ...data }
  }

  function setSeatNumber(seat: string) {
    passenger.value.seatNumber = seat
  }

  function setLegSeat(leg: Leg, seat: string) {
    seats.value[leg] = seat
    if (leg === 'depart') passenger.value.seatNumber = seat
  }

  async function sendBooking() {
    // simpan dulu nilainya, supaya tidak ikut berubah kalau form direset
    const p = { ...passenger.value }
    const legs = [{ flight: selectedFlight.value, seat: seats.value.depart }]
    if (searchParams.value.roundTrip) {
      legs.push({ flight: selectedReturnFlight.value, seat: seats.value.arrive })
    }

    try {
      const orang = await airApi.createPassenger({
        full_name: `${p.firstName} ${p.lastName}`,
        email: p.email,
        phone_number: p.phone,
      })
      console.log('Penumpang terkirim', orang)

      for (const { flight, seat } of legs) {
        if (!flight || !seat) continue
        const hasil = await airApi.createBooking({
          flight_id: flight.id,
          passenger_id: orang.id,
          payment_method: 'credit_card', // contoh
          seat_number: seat,
          booking_date: new Date().toISOString(),
          total_price: flight.price,
        })
        console.log('Booking terkirim', hasil)
      }
    } catch (e) {
      console.error('Gagal mengirim data', e)
    }
  }

  function confirmBooking() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let code = ''
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
    bookingRef.value = `TRIP-${code}`

    sendBooking()
  }

  // Mulai booking baru: kosongkan pilihan, pencarian, dan data penumpang
  function resetBooking() {
    searchParams.value = { from: '', to: '', departDate: '', returnDate: '', adults: 1, minors: 0, roundTrip: true }
    passenger.value = { firstName: '', lastName: '', email: '', phone: '', seatNumber: '' }
    seats.value = { depart: '', arrive: '' }
    selectedFlightId.value = flights.value[0]?.id ?? null
    selectedReturnFlightId.value = null
    bookingRef.value = ''
  }

  async function searchFlights() {
    loading.value = true
    loading.value = false
  }

  return {
    searchParams,
    passenger,
    seats,
    flights,
    hotels,
    alsoSearched,
    loading,
    selectedFlightId,
    selectedFlight,
    selectedReturnFlightId,
    selectedReturnFlight,
    bookingRef,
    setFrom,
    setTo,
    setDates,
    setTripType,
    setPassengers,
    incAdults,
    decAdults,
    incMinors,
    decMinors,
    selectFlight,
    selectReturnFlight,
    setPassenger,
    setSeatNumber,
    setLegSeat,
    confirmBooking,
    resetBooking,
    searchFlights,
  }
})