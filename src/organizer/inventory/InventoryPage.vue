<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'

const rows = ref<Awaited<ReturnType<typeof api.reportTickets>>>([])
onMounted(async () => {
  await api.init()
  rows.value = await api.reportTickets()
})
</script>

<template>
  <div>
    <h2 class="font-display text-3xl">Ticket Inventory</h2>
    <div class="mt-4 overflow-x-auto rounded-2xl border border-slate/10 bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-mist/80 text-xs uppercase text-slate">
          <tr>
            <th class="px-4 py-3 text-left">Event</th>
            <th class="px-4 py-3 text-left">Zone</th>
            <th class="px-4 py-3 text-left">Total</th>
            <th class="px-4 py-3 text-left">Available</th>
            <th class="px-4 py-3 text-left">Sold</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.inventoryId" class="border-t border-slate/10">
            <td class="px-4 py-3">{{ r.eventName }}</td>
            <td class="px-4 py-3">{{ r.zoneName }}</td>
            <td class="px-4 py-3">{{ r.totalQty }}</td>
            <td class="px-4 py-3">{{ r.availableQty }}</td>
            <td class="px-4 py-3">{{ r.soldQty }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
