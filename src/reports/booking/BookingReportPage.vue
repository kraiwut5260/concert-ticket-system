<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Doughnut } from 'vue-chartjs'
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js'
import { api } from '@/core/services/api'

ChartJS.register(ArcElement, Tooltip, Legend)
const rows = ref<Awaited<ReturnType<typeof api.reportBookings>>>([])

onMounted(async () => {
  await api.init()
  rows.value = await api.reportBookings()
})
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">Booking Report</h2>
    <div class="grid gap-6 lg:grid-cols-2">
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <Doughnut
          :data="{
            labels: rows.map((r) => r.status),
            datasets: [{
              data: rows.map((r) => r.count),
              backgroundColor: ['#f0b429', '#059669', '#e11d48', '#64748b', '#06b6d4'],
            }],
          }"
        />
      </div>
      <div class="space-y-2">
        <div v-for="r in rows" :key="r.status" class="flex justify-between rounded-xl border border-slate/10 bg-white px-4 py-3">
          <span>{{ r.status }}</span>
          <span class="font-semibold">{{ r.count }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
