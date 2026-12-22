const BASE = 'https://databasesample.com/mock/air-travel-insights'
const get = <T = any>(path: string, query = {}) => $fetch<T>(BASE + path, { query })

export const airApi = {
    flights: (query = {}) => get<any[]>('/flights', { _expand: 'airline', ...query }),
    airlines: () => get<any[]>('/airlines'),
    bookings: (flightId: number) => get<any[]>('/bookings', { flight_id: flightId }),
    passenger: (id: number) => get(`/passengers/${id}`),
    baggage: (bookingId: number) => get<any[]>(`/bookings/${bookingId}/baggage`),
    programs: () => get<any[]>('/frequent_flyer_programs', { _expand: 'airline' }),
    createPassenger: (body: object) => $fetch<{ id: number }>(BASE + '/passengers', { method: 'POST', body }),
    createBooking: (body: object) => $fetch(BASE + '/bookings', { method: 'POST', body }),
}