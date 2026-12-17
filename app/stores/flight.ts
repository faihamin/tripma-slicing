import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface SearchParams {
  from: string
  to: string
  departDate: string
  returnDate: string
  adults: number
  minors: number
  roundTrip: boolean
}

export interface Flight {
  id: number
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

function makeFlight(base: Omit<Flight, 'priceGrid' | 'priceHistory' | 'rating' | 'ratingText' | 'avgPrice'>): Flight {
  return {
    ...base,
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
  ],
  hotels: [
    {
      name: 'Hotel Kaneyamaen and Bessho SASA',
      desc: 'Located at the base of Mount Fuji, Hotel Kaneyamaen is a traditional Japanese ryokan with a modern twist. Enjoy a private onsen bath and a private multi-course kaiseki dinner.',
      img: '/images/flights-hotel-kaneyamaen.jpg',
    },
    {
      name: 'HOTEL THE FLAG 大阪市',
      desc: 'Make a stop in Osaka and stay at HOTEL THE FLAG, just a few minutes walk to experience the food culture surrounding Dotonbori. Just one minute away is the Shinsaibashi shopping street.',
      img: '/images/flights-hotel-maihama.jpg',
    },
    {
      name: '9 Hours Shinjuku',
      desc: 'Experience a truly unique stay in an authentic Japanese capsule hotel. 9 Hours Shinjuku is minutes from one of Japan\'s busiest train stations. Just take the NEX train from Narita airport!',
      img: '/images/flights-hotel-shinjuku.jpg',
    },
  ],
  alsoSearched: [
    { name: 'Shanghai, China', price: '$598', desc: 'An international city rich in culture', img: '/images/deals-shanghai.jpg' },
    { name: 'Nairobi, Kenya', price: '$1,248', desc: 'Dubbed the Safari Capital of the World', img: '/images/deals-kenya.jpg' },
    { name: 'Seoul, South Korea', price: '$589', desc: "This modern city is a traveler's dream", img: '/images/flights-also-seoul.jpg' },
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
      { name: 'Marina Bay Sands', desc: 'Iconic hotel with rooftop infinity pool overlooking the Singapore skyline.', img: '/images/places-maldives.jpg' },
      { name: 'Hotel G Singapore', desc: 'Stylish boutique hotel in the heart of the city, close to Orchard Road.', img: '/images/deals-shanghai.jpg' },
      { name: 'The Fullerton Hotel', desc: 'Historic five-star hotel housed in a grand colonial building.', img: '/images/deals-kyoto.jpg' },
    ],
    alsoSearched: [
      { name: 'Kuala Lumpur, Malaysia', price: '$420', desc: 'Modern skyline and rich food culture', img: '/images/deals-shanghai.jpg' },
      { name: 'Bangkok, Thailand', price: '$380', desc: 'Temples, street food, and vibrant nightlife', img: '/images/deals-kenya.jpg' },
      { name: 'Bali, Indonesia', price: '$510', desc: 'Tropical beaches and lush rice terraces', img: '/images/places-maldives.jpg' },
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
      { name: 'Ubud Hanging Gardens', desc: 'Luxury resort nestled in the jungle with private pools and stunning views.', img: '/images/deals-kyoto.jpg' },
      { name: 'Seminyak Beach Resort', desc: 'Beachfront resort with spa, restaurants, and sunset views.', img: '/images/places-morocco.jpg' },
      { name: 'Kuta Central Hotel', desc: 'Affordable hotel near Kuta beach, perfect for surfers and backpackers.', img: '/images/deals-shanghai.jpg' },
    ],
    alsoSearched: [
      { name: 'Jakarta, Indonesia', price: '$90', desc: 'Capital city with rich history and modern shopping', img: '/images/deals-shanghai.jpg' },
      { name: 'Yogyakarta, Indonesia', price: '$110', desc: 'Cultural heart of Java with ancient temples', img: '/images/deals-kenya.jpg' },
      { name: 'Lombok, Indonesia', price: '$130', desc: 'Quiet beaches and stunning volcanic landscapes', img: '/images/places-maldives.jpg' },
    ],
  },
}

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

  const selectedFlightId = ref<number | null>(1)
  const loading = ref(false)

  const currentData = computed<DestinationEntry>(() => {
    return DESTINATION_DATA[searchParams.value.to] ?? DEFAULT_DATA
  })

  const flights = computed<Flight[]>(() => currentData.value.flights)
  const hotels = computed<Hotel[]>(() => currentData.value.hotels)
  const alsoSearched = computed<Destination[]>(() => currentData.value.alsoSearched)

  const selectedFlight = computed<Flight | null>(() => {
    if (!selectedFlightId.value) return flights.value[0] ?? null
    return flights.value.find(f => f.id === selectedFlightId.value) ?? flights.value[0] ?? null
  })

  function setFrom(val: string) {
    searchParams.value.from = val
  }

  function setTo(val: string) {
    searchParams.value.to = val
    selectedFlightId.value = flights.value[0]?.id ?? null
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

  async function searchFlights() {
    loading.value = true
    loading.value = false
  }

  return {
    searchParams,
    flights,
    hotels,
    alsoSearched,
    loading,
    selectedFlightId,
    selectedFlight,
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
    searchFlights,
  }
})