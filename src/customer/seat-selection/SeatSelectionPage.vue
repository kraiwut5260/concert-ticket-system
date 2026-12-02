<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DateTime } from 'luxon'
import { api } from '@/core/services/api'
import type { SeatMapSeat } from '@/core/models'
import { useAuthStore } from '@/stores/auth'
import { useBookingStore } from '@/stores/booking'
import { formatCurrency } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const booking = useBookingStore()

const seats = ref<SeatMapSeat[]>([])
const zones = ref<Awaited<ReturnType<typeof api.getSeatMap>>['zones']>([])
const maxTickets = ref(6)
const holdMinutes = ref(15)
const error = ref('')
const loading = ref(false)
const remainSec = ref(0)
let timer: number | undefined

const eventId = computed(() => route.params.id as string)
const scheduleId = computed(() => route.params.scheduleId as string)

const zonesGrouped = computed(() => {
  const map = new Map<string, SeatMapSeat[]>()
  for (const s of seats.value) {
    const arr = map.get(s.zoneId) ?? []
    arr.push(s)
    map.set(s.zoneId, arr)
  }
  return [...map.entries()].map(([zoneId, list]) => ({
    zoneId,
    zone: zones.value.find((z) => z.zoneId === zoneId)?.zone,
    price: zones.value.find((z) => z.zoneId === zoneId)?.price ?? 0,
    seats: list,
  }))
})

async function load() {
  booking.setContext(eventId.value, scheduleId.value)
  const res = await api.getSeatMap(scheduleId.value, booking.sessionId, auth.user?.customerId)
  seats.value = res.seats
  zones.value = res.zones
  maxTickets.value = res.maxTickets
  holdMinutes.value = res.holdMinutes
  // restore selection markers
  for (const s of seats.value) {
    if (booking.selectedSeats.some((x) => x.seatId === s.seatId)) s.status = 'SELECTED'
  }
}

async function onSeatClick(seat: SeatMapSeat) {
  error.value = ''
  try {
    booking.toggleSeat(seat, maxTickets.value)
    await booking.syncHolds(auth.user!.customerId!)
    await load()
    startTimer()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'เลือกที่นั่งไม่สำเร็จ'
  }
}

function startTimer() {
  if (!booking.holdExpiredAt) {
    remainSec.value = 0
    return
  }
  const tick = () => {
    remainSec.value = Math.max(0, Math.floor(DateTime.fromISO(booking.holdExpiredAt!).diffNow('seconds').seconds))
    if (remainSec.value <= 0 && booking.selectedSeats.length) {
      booking.clear()
      void load()
    }
  }
  tick()
  window.clearInterval(timer)
  timer = window.setInterval(tick, 1000)
}

async function continueCheckout() {
  if (!booking.selectedSeats.length) return
  loading.value = true
  error.value = ''
  try {
    const b = await api.createBooking({
      customerId: auth.user!.customerId!,
      scheduleId: scheduleId.value,
      sessionId: booking.sessionId,
      seatIds: booking.selectedSeats.map((s) => s.seatId),
      promoCode: booking.promoCode || undefined,
      userId: auth.user!.userId,
    })
    booking.bookingId = b.bookingId
    await router.push(`/checkout/${b.bookingId}`)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'สร้างรายการจองไม่สำเร็จ'
  } finally {
    loading.value = false
  }
}

function seatClass(status: string) {
  if (status === 'AVAILABLE') return 'bg-seat-available hover:brightness-110'
  if (status === 'SELECTED') return 'bg-seat-selected ring-2 ring-stage'
  if (status === 'HELD') return 'bg-seat-held'
  if (status === 'SOLD') return 'bg-seat-sold'
  return 'bg-seat-disabled'
}

onMounted(async () => {
  await api.init()
  await load()
  startTimer()
})
onUnmounted(() => window.clearInterval(timer))
watch(scheduleId, load)
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="font-display text-5xl">แผนผังที่นั่ง</h1>
        <p class="text-slate">สีแสดงสถานะที่นั่ง · เลือกหลายรายการ · ล็อกชั่วคราว {{ holdMinutes }} นาที</p>
      </div>
      <div v-if="remainSec > 0" class="rounded-xl bg-spotlight/20 px-4 py-2 font-semibold text-amber-900">
        ล็อกที่นั่งเหลือ {{ Math.floor(remainSec / 60) }}:{{ String(remainSec % 60).padStart(2, '0') }}
      </div>
    </div>

    <div class="mt-4 flex flex-wrap gap-4 text-xs">
      <span class="flex items-center gap-2"><i class="inline-block h-3 w-3 rounded-sm bg-seat-available" /> Available</span>
      <span class="flex items-center gap-2"><i class="inline-block h-3 w-3 rounded-sm bg-seat-selected" /> Selected</span>
      <span class="flex items-center gap-2"><i class="inline-block h-3 w-3 rounded-sm bg-seat-held" /> Held</span>
      <span class="flex items-center gap-2"><i class="inline-block h-3 w-3 rounded-sm bg-seat-sold" /> Sold</span>
    </div>

    <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <div class="space-y-8 overflow-x-auto rounded-2xl border border-slate/10 bg-stage p-6 text-white">
        <div class="mx-auto mb-6 max-w-md rounded-full bg-white/10 py-2 text-center text-sm tracking-[0.4em]">STAGE</div>
        <div v-for="zg in zonesGrouped" :key="zg.zoneId" class="min-w-max">
          <div class="mb-2 flex items-center justify-between text-sm">
            <span>Zone {{ zg.zone?.zoneName }}</span>
            <span class="text-spotlight">{{ formatCurrency(zg.price) }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <div
              v-for="row in [...new Set(zg.seats.map((s) => s.row))]"
              :key="row"
              class="flex items-center gap-1"
            >
              <span class="w-5 text-xs text-white/50">{{ row }}</span>
              <button
                v-for="seat in zg.seats.filter((s) => s.row === row)"
                :key="seat.seatId"
                class="h-7 w-7 rounded-sm text-[10px] font-semibold text-stage transition disabled:cursor-not-allowed"
                :class="seatClass(seat.status)"
                :disabled="seat.status === 'SOLD' || seat.status === 'HELD'"
                :title="seat.seatId"
                @click="onSeatClick(seat)"
              >
                {{ seat.seatNo }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <aside class="h-fit rounded-2xl border border-slate/10 bg-white p-5">
        <h2 class="font-display text-3xl">รายการบัตร</h2>
        <ul class="mt-4 space-y-2 text-sm">
          <li v-for="s in booking.selectedSeats" :key="s.seatId" class="flex justify-between">
            <span>{{ s.seatId }}</span>
            <span>{{ formatCurrency(s.price) }}</span>
          </li>
          <li v-if="!booking.selectedSeats.length" class="text-slate">ยังไม่ได้เลือกที่นั่ง</li>
        </ul>
        <label class="mt-4 block text-sm">
          <span class="mb-1 block text-xs font-semibold text-slate">Promo Code</span>
          <input
            v-model="booking.promoCode"
            class="h-10 w-full rounded-md border border-slate/15 px-3"
            placeholder="EARLYBIRD10 / SAVE500"
          />
        </label>
        <div class="mt-4 border-t border-slate/10 pt-3 text-sm">
          <div class="flex justify-between"><span>ราคาบัตร</span><span>{{ formatCurrency(booking.subtotal) }}</span></div>
          <div class="mt-1 text-xs text-slate">Service Fee / Discount คำนวณตอนสร้าง Booking</div>
        </div>
        <p v-if="error" class="mt-3 text-sm text-rose">{{ error }}</p>
        <AppButton class="mt-4" block :disabled="!booking.selectedSeats.length || loading" @click="continueCheckout">
          ไปชำระเงิน
        </AppButton>
      </aside>
    </div>
  </div>
</template>
