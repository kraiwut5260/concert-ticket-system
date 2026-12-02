<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import QRCode from 'qrcode'
import { api } from '@/core/services/api'
import { formatDate } from '@/shared/utils/format'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const route = useRoute()
const data = ref<Awaited<ReturnType<typeof api.getTicket>>>(null)
const qr = ref('')

onMounted(async () => {
  await api.init()
  data.value = await api.getTicket(route.params.id as string)
  if (data.value) {
    qr.value = await QRCode.toDataURL(data.value.ticket.qrToken, { width: 240, margin: 1 })
  }
})
</script>

<template>
  <div v-if="data" class="mx-auto max-w-lg px-4 py-10">
    <div class="overflow-hidden rounded-3xl border border-slate/10 bg-white shadow-lg">
      <div class="bg-stage px-6 py-5 text-white">
        <div class="text-xs uppercase tracking-[0.25em] text-spotlight">E-Ticket</div>
        <h1 class="mt-1 font-display text-4xl">{{ data.event?.eventName }}</h1>
        <p class="text-sm text-white/70">{{ data.venue?.venueName }}</p>
      </div>
      <div class="space-y-4 p-6 text-center">
        <img v-if="qr" :src="qr" alt="Ticket QR" class="mx-auto rounded-xl" />
        <div>
          <div class="text-xs text-slate">Ticket Number</div>
          <div class="font-mono text-lg font-semibold">{{ data.ticket.ticketNo }}</div>
        </div>
        <div class="grid grid-cols-2 gap-3 text-sm">
          <div class="rounded-xl bg-mist/80 p-3">
            <div class="text-xs text-slate">Seat Number</div>
            <div class="font-semibold">{{ data.ticket.seatId }}</div>
          </div>
          <div class="rounded-xl bg-mist/80 p-3">
            <div class="text-xs text-slate">Zone</div>
            <div class="font-semibold">{{ data.zone?.zoneName || data.ticket.zoneId }}</div>
          </div>
        </div>
        <div class="text-sm text-slate">
          {{ data.schedule ? formatDate(data.schedule.startDate) : '' }}
        </div>
        <div class="flex justify-center">
          <StatusBadge :status="data.ticket.checkInStatus" />
        </div>
        <p class="text-xs text-slate">Booking {{ data.booking?.bookingNo }} · QR ใช้เข้างานได้ครั้งเดียว</p>
      </div>
    </div>
  </div>
</template>
