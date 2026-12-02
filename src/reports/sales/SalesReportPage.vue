<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Bar } from 'vue-chartjs'
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js'
import { api } from '@/core/services/api'
import { formatCurrency } from '@/shared/utils/format'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)
const data = ref<Awaited<ReturnType<typeof api.reportSales>> | null>(null)

onMounted(async () => {
  await api.init()
  data.value = await api.reportSales()
})
</script>

<template>
  <div v-if="data" class="space-y-6">
    <h2 class="font-display text-3xl">Sales Report</h2>
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Total Sales</div>
        <div class="font-display text-3xl text-cyan">{{ formatCurrency(data.totalSales) }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Bookings</div>
        <div class="font-display text-3xl">{{ data.totalBookings }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Tickets</div>
        <div class="font-display text-3xl">{{ data.totalTickets }}</div>
      </div>
    </div>
    <div class="rounded-2xl border border-slate/10 bg-white p-4">
      <Bar
        :data="{
          labels: data.byEvent.map((e) => e.eventName.slice(0, 20)),
          datasets: [{ label: 'Sales', data: data.byEvent.map((e) => e.amount), backgroundColor: '#f0b429' }],
        }"
        :options="{ responsive: true, plugins: { legend: { display: false } } }"
      />
    </div>
  </div>
</template>
