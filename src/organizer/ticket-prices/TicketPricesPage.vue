<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'
import { formatCurrency } from '@/shared/utils/format'

const rows = ref<Awaited<ReturnType<typeof api.getEventZones>>>([])
const scheduleId = ref('SCH001')
const schedules = ref<Awaited<ReturnType<typeof api.getSchedules>>>([])

async function load() {
  await api.init()
  schedules.value = await api.getSchedules()
  rows.value = await api.getEventZones(scheduleId.value)
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <h2 class="font-display text-3xl">Ticket Pricing</h2>
    <select v-model="scheduleId" class="h-10 rounded-md border border-slate/15 px-3" @change="load">
      <option v-for="s in schedules" :key="s.scheduleId" :value="s.scheduleId">{{ s.scheduleId }} · {{ s.eventId }}</option>
    </select>
    <div class="overflow-x-auto rounded-2xl border border-slate/10 bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-mist/80 text-xs uppercase text-slate">
          <tr>
            <th class="px-4 py-3 text-left">Zone</th>
            <th class="px-4 py-3 text-left">Type</th>
            <th class="px-4 py-3 text-left">Price</th>
            <th class="px-4 py-3 text-left">Available</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.eventZoneId" class="border-t border-slate/10">
            <td class="px-4 py-3">{{ r.zone.zoneName }}</td>
            <td class="px-4 py-3">{{ r.ticketType?.typeName }}</td>
            <td class="px-4 py-3 font-semibold text-cyan">{{ formatCurrency(r.price) }}</td>
            <td class="px-4 py-3">{{ r.inventory?.availableQty }}/{{ r.inventory?.totalQty }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
