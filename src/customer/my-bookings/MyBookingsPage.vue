<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/core/services/api'
import { useAuthStore } from '@/stores/auth'
import { formatCurrency, formatDate } from '@/shared/utils/format'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import AppButton from '@/shared/components/AppButton.vue'

const auth = useAuthStore()
const bookings = ref<Awaited<ReturnType<typeof api.getMyBookings>>>([])

onMounted(async () => {
  await api.init()
  bookings.value = await api.getMyBookings(auth.user!.customerId!)
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-10">
    <h1 class="font-display text-5xl">การจองของฉัน</h1>
    <div class="mt-6 space-y-3">
      <div
        v-for="b in bookings"
        :key="b.bookingId"
        class="flex flex-col gap-3 rounded-2xl border border-slate/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <div class="font-display text-2xl">{{ b.bookingNo }}</div>
          <div class="text-sm">{{ b.event?.eventName }}</div>
          <div class="text-xs text-slate">{{ formatDate(b.bookingDate) }} · {{ formatCurrency(b.totalAmount) }}</div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <StatusBadge :status="b.bookingStatus" />
          <StatusBadge :status="b.paymentStatus" />
          <RouterLink v-if="b.paymentStatus === 'PENDING' && b.bookingStatus === 'PENDING'" :to="`/payment/${b.bookingId}`">
            <AppButton size="sm">ชำระเงิน</AppButton>
          </RouterLink>
          <RouterLink v-else :to="`/checkout/${b.bookingId}`">
            <AppButton size="sm" variant="outline">ดูรายละเอียด</AppButton>
          </RouterLink>
        </div>
      </div>
      <p v-if="!bookings.length" class="text-slate">ยังไม่มีรายการจอง</p>
    </div>
  </div>
</template>
