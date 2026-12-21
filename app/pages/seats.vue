<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFlightStore, AIRPORT_NAMES, BUSINESS_LAST_ROW } from '~/stores/flight'
import { formatShortDate } from '~/composables/useBooking'

const store = useFlightStore()

// 33 baris sesuai papan desain Figma: 1–5 Business, 6–33 Economy
const ROWS = Array.from({ length: 33 }, (_, i) => i + 1)
// Label "Exit row" muncul DI ATAS baris ini (sesuai papan Figma: 6, 14, 19; 26 & 31 tambahan)
const EXIT_BEFORE = [6, 14, 19, 26, 31]
const BUSINESS_ROWS = ROWS.filter((r) => r <= BUSINESS_LAST_ROW)
const ECONOMY_ROWS = ROWS.filter((r) => r > BUSINESS_LAST_ROW)

const zoneOf = (row: number): 'Economy' | 'Business' =>
  row <= BUSINESS_LAST_ROW ? 'Business' : 'Economy'

// Business 2+2, Economy 3+3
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

// Ambil jam berangkat dari teks seperti '7:00AM - 4:15PM' → '7:00AM'
function departureOf(time?: string, fallback = '') {
  return time?.split(' - ')[0]?.replace(/\s+/g, '') || fallback
}

const departTime = computed(() => departureOf(store.selectedFlight?.time, '7:00AM'))
const returnTime = computed(
  () => departureOf((store.selectedReturnFlight ?? store.selectedFlight)?.time, '12:15PM'),
)
const departLabel = computed(() => formatShortDate(store.searchParams.departDate) || 'Feb 25')
const returnLabel = computed(() => formatShortDate(store.searchParams.returnDate) || 'Mar 21')

// Penerbangan terakhir: Arriving, atau Departing kalau bukan round trip
const isLastLeg = computed(() => activeLeg.value === 'arrive' || !store.searchParams.roundTrip)

// Label tombol utama: "Next flight" lalu "Payment method" di penerbangan terakhir
const nextLabel = computed(() => (isLastLeg.value ? 'Payment method' : 'Next flight'))

// Kursi terisi: baris 1–24 persis seperti papan Figma (T = terisi), baris 25+ pola dummy
// Business: kolom A B | E F   ·   Economy: kolom A B C | D E F (spasi = pemisah lorong)
const TAKEN_MAP: Record<number, string> = {
  1: '.T|T.', 2: '..|TT', 3: 'T.|..', 4: '..|..', 5: '..|..',
  6: '...|T.T', 7: '..T|..T', 8: '.TT|T.T', 9: 'TT.|T..', 10: '.T.|..T',
  11: 'T..|..T', 12: '..T|...', 13: 'T..|T.T', 14: 'TT.|T.T', 15: '.T.|...',
  16: 'T..|T.T', 17: '..T|..T', 18: 'T.T|...', 19: 'TTT|T.T', 20: 'T..|T.T',
  21: 'T.T|...', 22: '...|T.T', 23: 'TT.|T.T', 24: '...|..T',
}
function isTaken(row: number, letter: string) {
  const pattern = TAKEN_MAP[row]
  if (pattern) {
    const cells = pattern.replace('|', '')
    const order = zoneOf(row) === 'Business' ? ['A', 'B', 'E', 'F'] : ['A', 'B', 'C', 'D', 'E', 'F']
    return cells[order.indexOf(letter)] === 'T'
  }
  const idx = letter.charCodeAt(0) - 65
  return (row * 3 + idx * 5) % 6 === 0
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
  // Pindah ke Economy tapi kursi terpilih ada di zona Business → kosongkan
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
    activeLeg.value = 'arrive' // lanjut pilih kursi penerbangan berikutnya
  }
}
</script>

<template>
  <div class="seats-page">
    <!-- KIRI: pesawat (ikut scroll) -->
    <section class="plane-col">
      <div class="logo">
        <span class="burger">≡</span>
        <NuxtLink to="/">Tripma</NuxtLink>
      </div>

      <div class="plane">
        <div class="wing wing--l"></div>
        <div class="wing wing--r"></div>
        <div class="engine engine--l"></div>
        <div class="engine engine--r"></div>
        <div class="fuselage"></div>

        <div class="nose"><div class="cockpit"></div></div>

        <div class="cabin">
          <!-- Kartu Business -->
          <div class="cabin-card cabin-card--business">
            <template v-for="row in BUSINESS_ROWS" :key="row">
              <div class="seat-row" :class="`seat-row--${zoneOf(row).toLowerCase()}`">
                <div class="group group--left">
                  <button
                    v-for="l in seatsOf(row).left"
                    :key="l"
                    class="seat"
                    :class="[
                      zoneOf(row).toLowerCase(),
                      { taken: isTaken(row, l), selected: selectedSeat === `${row}${l}` },
                    ]"
                    :disabled="isTaken(row, l)"
                    :aria-label="`Seat ${row}${l}`"
                    @click="pickSeat(row, l)"
                  >{{ selectedSeat === `${row}${l}` ? '✓' : '' }}</button>
                </div>

                <span class="row-num">{{ row }}</span>

                <div class="group group--right">
                  <button
                    v-for="l in seatsOf(row).right"
                    :key="l"
                    class="seat"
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

          <!-- Kartu Economy -->
          <div class="cabin-card cabin-card--economy">
            <template v-for="row in ECONOMY_ROWS" :key="row">
              <div v-if="EXIT_BEFORE.includes(row)" class="exit-row">
                <span class="exit-icon">↺</span> Exit row
              </div>
              <div class="seat-row" :class="`seat-row--${zoneOf(row).toLowerCase()}`">
                <div class="group group--left">
                  <button
                    v-for="l in seatsOf(row).left"
                    :key="l"
                    class="seat"
                    :class="[
                      zoneOf(row).toLowerCase(),
                      { taken: isTaken(row, l), selected: selectedSeat === `${row}${l}` },
                    ]"
                    :disabled="isTaken(row, l)"
                    :aria-label="`Seat ${row}${l}`"
                    @click="pickSeat(row, l)"
                  >{{ selectedSeat === `${row}${l}` ? '✓' : '' }}</button>
                </div>

                <span class="row-num">{{ row }}</span>

                <div class="group group--right">
                  <button
                    v-for="l in seatsOf(row).right"
                    :key="l"
                    class="seat"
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

    <!-- KANAN: panel sticky -->
    <aside class="right-panel">
      <div class="route-bar">
        <div class="route-bar__route">
          <div class="rb-col">
            <strong>{{ fromCode }}</strong>
            <span>{{ fromName }}</span>
          </div>
          <span class="rb-arrow">→</span>
          <div class="rb-col">
            <strong>{{ toCode }}</strong>
            <span>{{ toName }}</span>
          </div>
        </div>

        <button
          type="button"
          class="route-bar__date"
          :class="{ 'route-bar__date--active': activeLeg === 'depart' }"
          @click="activeLeg = 'depart'"
        >
          <strong>{{ departLabel }} · {{ departTime }}</strong>
          <span>Departing</span>
        </button>

        <button
          type="button"
          class="route-bar__date"
          :class="{ 'route-bar__date--active': activeLeg === 'arrive' }"
          @click="activeLeg = 'arrive'"
        >
          <strong>{{ returnLabel }} · {{ returnTime }}</strong>
          <span>Arriving</span>
        </button>
      </div>

      <div class="classes">
        <div class="class-card" @click="chooseClass('Economy')">
          <img src="/images/Economy_Seats.png" alt="Economy seats" class="seat-illu" />
          <h3>
            Economy
            <span v-if="ticketClass === 'Economy'" class="badge">Selected</span>
          </h3>
          <p>Rest and recharge during your flight with extended leg room, personalized service, and a multi-course meal service</p>
          <hr class="accent accent--economy" />
          <ul class="dot-list">
            <li>Built-in entertainment system</li>
            <li>Complimentary snacks and drinks</li>
            <li>One free carry-on and personal item</li>
          </ul>
        </div>

        <div class="class-card" @click="chooseClass('Business')">
          <img src="/images/Business_Seats.png" alt="Business class seats" class="seat-illu" />
          <h3>
            Business class
            <span v-if="ticketClass === 'Business'" class="badge badge--business">Selected</span>
          </h3>
          <p>Rest and recharge during your flight with extended leg room, personalized service, and a multi-course meal service</p>
          <hr class="accent accent--business" />
          <ul class="check-list">
            <li>Extended leg room</li>
            <li>First two checked bags free</li>
            <li>Priority boarding</li>
            <li>Personalized service</li>
            <li>Enhanced food and drink service</li>
            <li>Seats that recline 40% more than economy</li>
          </ul>
        </div>
      </div>

      <div class="footer-bar">
        <div class="footer-info">
          <div>
            <span class="label">Passenger 1</span>
            <strong>{{ passengerName }}</strong>
          </div>
          <div>
            <span class="label">Seat number</span>
            <strong>{{ selectedSeat || '--' }}</strong>
          </div>
        </div>
        <div class="footer-actions">
          <button class="btn btn--outline" @click="navigateTo('/flights')">Save and close</button>
          <button
            class="btn"
            :class="selectedSeat ? 'btn--primary' : 'btn--disabled'"
            :disabled="!selectedSeat"
            @click="next"
          >{{ nextLabel }}</button>
        </div>
      </div>
    </aside>

    <!-- Modal upgrade -->
    <div v-if="showUpgrade" class="overlay" @click.self="cancelUpgrade">
      <div class="modal">
        <h3>Upgrade seat</h3>
        <p>Upgrade your seat for only $199, and enjoy 45 percent more leg room, and seats that recline 40 percent more than economy.</p>
        <div class="modal-actions">
          <button class="btn btn--outline" @click="cancelUpgrade">Cancel</button>
          <button class="btn btn--primary" @click="confirmUpgrade">Upgrade for $199</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.seats-page {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: start;
  background: #fff;
  color: #27273f;
  overflow-x: clip;
}

/* ====== KIRI ====== */
.plane-col {
  position: relative;
  z-index: 1;
  background: #fff;
  min-height: 100vh;
}

.logo {
  position: absolute;
  top: 20px;
  left: 24px;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 1.4rem;
  font-weight: 700;
  color: #605dec;
}
.logo a { color: inherit; text-decoration: none; }
.burger { font-size: 1.4rem; color: #605dec; }

.plane {
  --nose: 440px;
  --pad: 18px;
  --row-b: 58px;
  --row-e: 44px;
  --exit-h: 30px;
  --card-gap: 18px;
  /* sayap mulai di sekitar baris 10 */
  --wing-top: calc(var(--nose) + var(--pad) + 5 * var(--row-b) + var(--card-gap) + var(--exit-h) + 4 * var(--row-e));
  --body: linear-gradient(90deg, #c4c1f8 0%, #d9d7fd 22%, #dfdeff 50%, #d9d7fd 78%, #c4c1f8 100%);
  position: relative;
  width: 260px;
  margin: 0 auto;
}

.fuselage {
  position: absolute;
  top: calc(var(--nose) - 1px);
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--body);
}

.nose {
  position: relative;
  height: var(--nose);
  background: var(--body);
  clip-path: path('M0 440 C0 380 30 200 130 0 C230 200 260 380 260 440 Z');
}

.cockpit {
  position: absolute;
  top: 258px;
  left: 50%;
  transform: translateX(-50%);
  width: 190px;
  height: 130px;
  background: #eceaff;
  clip-path: path('M34 0 H156 Q176 0 181 22 L190 130 H0 L9 22 Q14 0 34 0 Z');
}
.cockpit::before {
  content: '';
  position: absolute;
  top: 16px;
  left: 24px;
  right: 24px;
  height: 54px;
  background: #d3d1fb;
  clip-path: polygon(8% 0, 92% 0, 100% 100%, 0 100%);
}

.cabin {
  position: relative;
  margin: 0 14px;
  padding: var(--pad) 0 24px;
  display: flex;
  flex-direction: column;
  gap: var(--card-gap);
}
.cabin-card {
  background: #fff;
  border-radius: 14px;
  padding: 6px 0;
  box-shadow: 0 1px 3px rgba(96, 93, 236, 0.1);
}

.wing {
  position: absolute;
  top: var(--wing-top);
  width: 600px;
  height: 520px;
  pointer-events: none;
}
.wing--r {
  left: 100%;
  background: linear-gradient(90deg, #cbc8fa 0%, #e4e3ff 45%, rgba(228, 227, 255, 0.25) 100%);
  clip-path: polygon(0 0, 100% 63%, 100% 81%, 0 37%);
}
.wing--l {
  right: 100%;
  background: linear-gradient(270deg, #cbc8fa 0%, #e4e3ff 45%, rgba(228, 227, 255, 0.25) 100%);
  clip-path: polygon(100% 0, 0 63%, 0 81%, 100% 37%);
}

.engine {
  position: absolute;
  top: calc(var(--wing-top) - 30px);
  width: 90px;
  height: 150px;
  border-radius: 45px 45px 30px 30px;
  background: linear-gradient(90deg, #dedcfb, #f4f3ff 50%, #dedcfb);
  box-shadow: 0 4px 10px rgba(96, 93, 236, 0.15);
  pointer-events: none;
}
.engine::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 32px;
  border-radius: 50%;
  background: #cfcdfa;
}
.engine::after {
  content: '';
  position: absolute;
  top: 7px;
  left: 50%;
  width: 40px;
  height: 14px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: #aeaaf3;
}
.engine--l { right: calc(100% + 100px); }
.engine--r { left: calc(100% + 100px); }

.seat-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.seat-row--business { height: var(--row-b); }
.seat-row--economy { height: var(--row-e); }

.group {
  display: flex;
  gap: 4px;
  width: 90px;
}
.group--left { justify-content: flex-end; }
.group--right { justify-content: flex-start; }

.row-num {
  width: 24px;
  text-align: center;
  font-size: 0.75rem;
  color: #7c8db0;
}

.seat {
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  transition: transform 0.1s;
}
.seat:hover:not(:disabled) { transform: scale(1.08); }

.seat.economy {
  width: 27px;
  height: 30px;
  border-radius: 7px;
  background: #4541e2;
  box-shadow: inset 0 6px 0 rgba(0, 0, 0, 0.18);
}
.seat.business {
  width: 33px;
  height: 38px;
  border-radius: 9px;
  background: #3eccb2;
  box-shadow: inset 0 8px 0 rgba(0, 0, 0, 0.12);
}
.seat.economy.taken { background: #e9e8fc; box-shadow: none; cursor: not-allowed; }
.seat.business.taken { background: #e9e8fc; box-shadow: none; cursor: not-allowed; }
.seat.selected { background: #ef476f; box-shadow: none; }

.exit-row {
  height: var(--exit-h);
  display: flex;
  align-items: center;
  gap: 6px;
  padding-left: 16px;
  font-size: 0.7rem;
  color: #7c8db0;
}
.exit-icon { font-size: 0.85rem; }

/* ====== KANAN (sticky) ====== */
.right-panel {
  position: sticky;
  top: 0;
  z-index: 2;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: transparent;
}

.route-bar {
  display: flex;
  background: #27273f;
  color: #fff;
  font-size: 0.7rem;
}
.route-bar__route {
  flex: 1.3;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 20px;
}
.rb-col { display: flex; flex-direction: column; }
.rb-col strong { font-size: 1.1rem; }
.rb-col span { font-size: 0.6rem; color: #c7c7e8; }
.rb-arrow { font-size: 1.1rem; }

.route-bar__date {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: 14px 20px;
  border: none;
  background: #27273f;
  color: #fff;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
}
.route-bar__date:hover { background: #3a3a5c; }
.route-bar__date span { font-size: 0.6rem; color: #c7c7e8; }
.route-bar__date--active,
.route-bar__date--active:hover { background: #605dec; }

.classes {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  padding: 2rem;
}
.class-card { cursor: pointer; }

.seat-illu {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: contain;
  object-position: left center;
  margin-bottom: 12px;
}

.class-card h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 6px;
}
.badge {
  background: #605dec;
  color: #fff;
  font-size: 0.6rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
}
.badge--business { background: #2fc9a0; }
.class-card p {
  font-size: 0.7rem;
  line-height: 1.5;
  color: #6e7491;
}
.accent { border: none; height: 2px; width: 32px; margin: 14px 0; }
.accent--economy { background: #605dec; }
.accent--business { background: #2fc9a0; }

.class-card ul { list-style: none; padding: 0; margin: 0; font-size: 0.7rem; }
.class-card li { position: relative; padding-left: 18px; margin-bottom: 14px; color: #27273f; }
.dot-list li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 5px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #605dec;
}
.check-list li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: #2fc9a0;
  font-weight: 700;
}

.footer-bar {
  position: sticky;
  bottom: 0;
  background: #f6f7fb;
  border-top: 1px solid #e0e3ef;
  padding: 14px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.footer-info { display: flex; gap: 3rem; font-size: 0.7rem; color: #27273f; }
.footer-info .label { display: block; font-size: 0.58rem; color: #6e7491; margin-bottom: 3px; }
.footer-info strong { font-weight: 500; }
.footer-actions { display: flex; gap: 10px; }

.btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s;
}
.btn--outline { background: #fff; border: 1px solid #605dec; color: #605dec; }
.btn--outline:hover { background: #f0f0ff; }
.btn--primary { background: #605dec; border: 1px solid #605dec; color: #fff; }
.btn--primary:hover { background: #4f4ad6; }
.btn--disabled { background: #eceef5; border: 1px solid #e0e3ef; color: #a0a6bd; cursor: not-allowed; }

/* ====== MODAL ====== */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.4);
}
.modal {
  max-width: 340px;
  padding: 24px;
  text-align: center;
  background: #fff;
  border-radius: 12px;
}
.modal h3 { font-size: 1rem; font-weight: 700; margin-bottom: 8px; }
.modal p { font-size: 0.75rem; line-height: 1.5; color: #6e7491; margin-bottom: 16px; }
.modal-actions { display: flex; justify-content: center; gap: 12px; }

@media (max-width: 900px) {
  .seats-page { grid-template-columns: 1fr; overflow-x: hidden; }
  .right-panel { position: static; height: auto; background: #fff; }
  .classes { grid-template-columns: 1fr; }
  .wing, .engine { display: none; }
}
</style>