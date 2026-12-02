import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { SeatMapSeat } from '@/core/models'
import { api } from '@/core/services/api'
import { uid } from '@/shared/utils/format'

const SESSION_KEY = 'concert_session_id'

function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY)
  if (!id) {
    id = uid('SES')
    sessionStorage.setItem(SESSION_KEY, id)
  }
  return id
}

export const useBookingStore = defineStore('booking', () => {
  const sessionId = ref(getSessionId())
  const scheduleId = ref<string | null>(null)
  const eventId = ref<string | null>(null)
  const selectedSeats = ref<SeatMapSeat[]>([])
  const holdExpiredAt = ref<string | null>(null)
  const bookingId = ref<string | null>(null)
  const promoCode = ref('')
  const idempotencyKey = ref(uid('IDEM'))

  const selectedCount = computed(() => selectedSeats.value.length)
  const subtotal = computed(() => selectedSeats.value.reduce((s, x) => s + x.price, 0))

  function setContext(event: string, schedule: string) {
    if (scheduleId.value && scheduleId.value !== schedule) {
      void api.releaseHolds(sessionId.value, scheduleId.value)
      selectedSeats.value = []
      holdExpiredAt.value = null
      bookingId.value = null
    }
    eventId.value = event
    scheduleId.value = schedule
    idempotencyKey.value = uid('IDEM')
  }

  async function syncHolds(customerId: string) {
    if (!scheduleId.value) return
    if (!selectedSeats.value.length) {
      await api.releaseHolds(sessionId.value, scheduleId.value)
      holdExpiredAt.value = null
      return
    }
    const res = await api.holdSeats({
      scheduleId: scheduleId.value,
      seatIds: selectedSeats.value.map((s) => s.seatId),
      sessionId: sessionId.value,
      customerId,
    })
    holdExpiredAt.value = res.expiredAt
  }

  function toggleSeat(seat: SeatMapSeat, maxTickets: number) {
    if (seat.status === 'SOLD' || seat.status === 'HELD') return
    const idx = selectedSeats.value.findIndex((s) => s.seatId === seat.seatId)
    if (idx >= 0) {
      selectedSeats.value.splice(idx, 1)
    } else {
      if (selectedSeats.value.length >= maxTickets) {
        throw new Error(`เลือกได้สูงสุด ${maxTickets} ที่นั่ง`)
      }
      selectedSeats.value.push(seat)
    }
  }

  function clear() {
    if (scheduleId.value) void api.releaseHolds(sessionId.value, scheduleId.value)
    selectedSeats.value = []
    holdExpiredAt.value = null
    bookingId.value = null
    promoCode.value = ''
    idempotencyKey.value = uid('IDEM')
  }

  return {
    sessionId,
    scheduleId,
    eventId,
    selectedSeats,
    holdExpiredAt,
    bookingId,
    promoCode,
    idempotencyKey,
    selectedCount,
    subtotal,
    setContext,
    syncHolds,
    toggleSeat,
    clear,
  }
})
