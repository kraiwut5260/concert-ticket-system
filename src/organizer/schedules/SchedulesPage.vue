<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'
import { formatDate } from '@/shared/utils/format'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const schedules = ref<Awaited<ReturnType<typeof api.getSchedules>>>([])
const events = ref<Awaited<ReturnType<typeof api.getEvents>>>([])
const venues = ref<Awaited<ReturnType<typeof api.getVenues>>>([])

onMounted(async () => {
  await api.init()
  schedules.value = await api.getSchedules()
  events.value = [...(await api.getEvents({ status: 'PUBLISHED' })), ...(await api.getEvents({ status: 'DRAFT' }))]
  venues.value = await api.getVenues()
})

function name(eventId: string) {
  return events.value.find((e) => e.eventId === eventId)?.eventName ?? eventId
}
function venue(venueId: string) {
  return venues.value.find((v) => v.venueId === venueId)?.venueName ?? venueId
}
</script>

<template>
  <div>
    <h2 class="font-display text-3xl">Event Schedule</h2>
    <div class="mt-4 overflow-x-auto rounded-2xl border border-slate/10 bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-mist/80 text-xs uppercase text-slate">
          <tr>
            <th class="px-4 py-3 text-left">Event</th>
            <th class="px-4 py-3 text-left">Venue</th>
            <th class="px-4 py-3 text-left">Start</th>
            <th class="px-4 py-3 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in schedules" :key="s.scheduleId" class="border-t border-slate/10">
            <td class="px-4 py-3">{{ name(s.eventId) }}</td>
            <td class="px-4 py-3">{{ venue(s.venueId) }}</td>
            <td class="px-4 py-3">{{ formatDate(s.startDate) }}</td>
            <td class="px-4 py-3"><StatusBadge :status="s.status" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
