<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'
import { formatDate } from '@/shared/utils/format'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const data = ref<Awaited<ReturnType<typeof api.reportCheckIn>> | null>(null)
onMounted(async () => {
  await api.init()
  data.value = await api.reportCheckIn()
})
</script>

<template>
  <div v-if="data" class="space-y-6">
    <h2 class="font-display text-3xl">Check-in Report</h2>
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Total Tickets</div>
        <div class="font-display text-3xl">{{ data.totalTickets }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Checked-in</div>
        <div class="font-display text-3xl text-emerald">{{ data.checkedIn }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Pending</div>
        <div class="font-display text-3xl text-amber-700">{{ data.pending }}</div>
      </div>
    </div>
    <div class="space-y-2">
      <div v-for="l in data.logs" :key="l.checkinId" class="flex justify-between rounded-xl border border-slate/10 bg-white px-4 py-3 text-sm">
        <div>
          <div>{{ l.ticketId }}</div>
          <div class="text-xs text-slate">{{ formatDate(l.checkinDate) }}</div>
        </div>
        <StatusBadge :status="l.result" />
      </div>
    </div>
  </div>
</template>
