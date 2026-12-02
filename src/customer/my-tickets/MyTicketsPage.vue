<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/core/services/api'
import { useAuthStore } from '@/stores/auth'
import { formatDate } from '@/shared/utils/format'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import AppButton from '@/shared/components/AppButton.vue'

const auth = useAuthStore()
const tickets = ref<Awaited<ReturnType<typeof api.getMyTickets>>>([])

onMounted(async () => {
  await api.init()
  tickets.value = await api.getMyTickets(auth.user!.customerId!)
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-10">
    <h1 class="font-display text-5xl">บัตรของฉัน</h1>
    <p class="text-slate">E-Ticket · Ticket Number · QR Code · Check-in Status</p>
    <div class="mt-6 grid gap-4 sm:grid-cols-2">
      <div v-for="t in tickets" :key="t.ticketId" class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="font-display text-2xl">{{ t.event?.eventName }}</div>
        <div class="mt-1 text-sm text-slate">{{ t.ticketNo }}</div>
        <div class="mt-2 text-sm">Seat {{ t.seatId }} · Zone {{ t.zoneId }}</div>
        <div class="text-xs text-slate">{{ t.schedule ? formatDate(t.schedule.startDate) : '' }}</div>
        <div class="mt-3 flex items-center justify-between">
          <StatusBadge :status="t.checkInStatus" />
          <RouterLink :to="`/tickets/${t.ticketId}`">
            <AppButton size="sm">เปิด E-Ticket</AppButton>
          </RouterLink>
        </div>
      </div>
      <p v-if="!tickets.length" class="text-slate sm:col-span-2">ยังไม่มีบัตร — ชำระเงินเพื่อออก E-Ticket</p>
    </div>
  </div>
</template>
