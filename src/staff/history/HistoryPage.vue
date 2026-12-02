<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'
import { formatDate } from '@/shared/utils/format'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const logs = ref<Awaited<ReturnType<typeof api.getCheckInHistory>>>([])
onMounted(async () => {
  await api.init()
  logs.value = await api.getCheckInHistory()
})
</script>

<template>
  <div>
    <h2 class="font-display text-3xl">Check-in History</h2>
    <div class="mt-4 space-y-2">
      <div v-for="l in logs" :key="l.checkinId" class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate/10 bg-white px-4 py-3 text-sm">
        <div>
          <div class="font-medium">{{ l.ticket?.ticketNo || l.ticketId }}</div>
          <div class="text-xs text-slate">{{ formatDate(l.checkinDate) }} · staff {{ l.staffUserId }}</div>
        </div>
        <StatusBadge :status="l.result" />
      </div>
      <p v-if="!logs.length" class="text-slate">ยังไม่มีประวัติ</p>
    </div>
  </div>
</template>
