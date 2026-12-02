<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'
import { formatCurrency, formatDate } from '@/shared/utils/format'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import AppButton from '@/shared/components/AppButton.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const bookings = ref<Awaited<ReturnType<typeof api.getAllBookings>>>([])
const message = ref('')

async function load() {
  await api.init()
  bookings.value = await api.getAllBookings()
}

async function refund(bookingId: string) {
  message.value = ''
  const detail = await api.getBooking(bookingId)
  if (!detail?.payment) {
    message.value = 'ยังไม่มี payment'
    return
  }
  try {
    await api.refund({
      paymentId: detail.payment.paymentId,
      reason: 'Customer request',
      userId: auth.user!.userId,
    })
    message.value = 'คืนเงินสำเร็จ'
    await load()
  } catch (e) {
    message.value = e instanceof Error ? e.message : 'Refund failed'
  }
}

onMounted(load)
</script>

<template>
  <div>
    <h2 class="font-display text-3xl">Booking Management</h2>
    <p v-if="message" class="mt-2 text-sm text-slate">{{ message }}</p>
    <div class="mt-4 overflow-x-auto rounded-2xl border border-slate/10 bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-mist/80 text-xs uppercase text-slate">
          <tr>
            <th class="px-4 py-3 text-left">Booking</th>
            <th class="px-4 py-3 text-left">Event</th>
            <th class="px-4 py-3 text-left">Customer</th>
            <th class="px-4 py-3 text-left">Amount</th>
            <th class="px-4 py-3 text-left">Status</th>
            <th class="px-4 py-3 text-left">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in bookings" :key="b.bookingId" class="border-t border-slate/10">
            <td class="px-4 py-3">
              <div class="font-medium">{{ b.bookingNo }}</div>
              <div class="text-xs text-slate">{{ formatDate(b.bookingDate) }}</div>
            </td>
            <td class="px-4 py-3">{{ b.event?.eventName }}</td>
            <td class="px-4 py-3">{{ b.customer?.firstName }} {{ b.customer?.lastName }}</td>
            <td class="px-4 py-3">{{ formatCurrency(b.totalAmount) }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-col gap-1">
                <StatusBadge :status="b.bookingStatus" />
                <StatusBadge :status="b.paymentStatus" />
              </div>
            </td>
            <td class="px-4 py-3">
              <AppButton
                v-if="b.paymentStatus === 'SUCCESS'"
                size="sm"
                variant="outline"
                @click="refund(b.bookingId)"
              >
                Refund
              </AppButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
