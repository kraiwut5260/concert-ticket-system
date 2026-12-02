<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/core/services/api'
import { useBookingStore } from '@/stores/booking'
import { formatCurrency, formatDate } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()
const data = ref<Awaited<ReturnType<typeof api.getBooking>>>(null)
const promo = ref('')
const error = ref('')

onMounted(async () => {
  await api.init()
  data.value = await api.getBooking(route.params.bookingId as string)
  promo.value = data.value?.booking.promoCode || bookingStore.promoCode || ''
})

async function applyPromoAndPay() {
  if (!data.value) return
  if (data.value.booking.bookingStatus === 'EXPIRED') {
    error.value = 'หมดเวลาชำระเงิน'
    return
  }
  bookingStore.promoCode = promo.value
  // if promo changed and booking has no promo, recreate is complex; for demo go pay with existing totals
  // Allow applying only if not yet set by recreating booking path is skipped — navigate payment
  await router.push(`/payment/${data.value.booking.bookingId}`)
}
</script>

<template>
  <div v-if="data" class="mx-auto max-w-3xl px-4 py-10">
    <h1 class="font-display text-5xl">Checkout</h1>
    <p class="text-slate">ตรวจสอบรายการก่อนชำระเงิน</p>

    <div class="mt-6 space-y-4 rounded-2xl border border-slate/10 bg-white p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-sm text-slate">Booking Number</div>
          <div class="font-display text-3xl">{{ data.booking.bookingNo }}</div>
        </div>
        <div class="flex gap-2">
          <StatusBadge :status="data.booking.bookingStatus" />
          <StatusBadge :status="data.booking.paymentStatus" />
        </div>
      </div>

      <div>
        <div class="text-sm text-slate">Event Name</div>
        <div class="text-lg font-semibold">{{ data.event?.eventName }}</div>
        <div class="text-sm text-slate">
          {{ data.schedule ? formatDate(data.schedule.startDate) : '' }} · {{ data.venue?.venueName }}
        </div>
        <div class="text-sm text-slate">Booking Date: {{ formatDate(data.booking.bookingDate) }}</div>
      </div>

      <div>
        <div class="mb-2 font-medium">รายการบัตร / Seat Number / Zone</div>
        <ul class="space-y-1 text-sm">
          <li v-for="s in data.seats" :key="s.bookingSeatId" class="flex justify-between rounded-md bg-mist/70 px-3 py-2">
            <span>{{ s.seatId }} · Zone {{ s.zoneId }}</span>
          </li>
        </ul>
      </div>

      <div class="space-y-1 border-t border-slate/10 pt-4 text-sm">
        <div class="flex justify-between"><span>ราคาบัตร</span><span>{{ formatCurrency(data.booking.subtotal) }}</span></div>
        <div class="flex justify-between"><span>Service Fee</span><span>{{ formatCurrency(data.booking.serviceFee) }}</span></div>
        <div class="flex justify-between"><span>Discount</span><span>-{{ formatCurrency(data.booking.discount) }}</span></div>
        <div class="flex justify-between text-lg font-semibold">
          <span>Total Amount</span><span class="text-cyan">{{ formatCurrency(data.booking.totalAmount) }}</span>
        </div>
      </div>

      <AppInput v-model="promo" label="Promo Code (ใช้ตอนสร้าง booking)" placeholder="EARLYBIRD10 / SAVE500" />
      <p class="text-xs text-slate">โค้ดตัวอย่าง: EARLYBIRD10, SAVE500 — ใส่ก่อนสร้าง booking จากหน้าที่นั่งเพื่อให้คิดส่วนลด</p>
      <p v-if="error" class="text-sm text-rose">{{ error }}</p>
      <AppButton block size="lg" @click="applyPromoAndPay">ไปหน้าชำระเงิน</AppButton>
    </div>
  </div>
</template>
