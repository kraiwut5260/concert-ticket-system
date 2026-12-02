<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js'
import { api } from '@/core/services/api'
import { formatCurrency, formatDate } from '@/shared/utils/format'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const stats = ref<Awaited<ReturnType<typeof api.dashboardStats>> | null>(null)

onMounted(async () => {
  await api.init()
  stats.value = await api.dashboardStats()
})
</script>

<template>
  <div v-if="stats" class="space-y-6">
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs uppercase tracking-wide text-slate">ยอดขาย</div>
        <div class="mt-1 font-display text-3xl text-cyan">{{ formatCurrency(stats.totalSales) }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs uppercase tracking-wide text-slate">Bookings</div>
        <div class="mt-1 font-display text-3xl">{{ stats.totalBookings }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs uppercase tracking-wide text-slate">Tickets</div>
        <div class="mt-1 font-display text-3xl">{{ stats.totalTickets }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs uppercase tracking-wide text-slate">Check-in Rate</div>
        <div class="mt-1 font-display text-3xl">{{ stats.checkInRate }}%</div>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <h2 class="font-display text-2xl">Sales by Event</h2>
        <Bar
          class="mt-4"
          :data="{
            labels: stats.byEvent.map((e) => e.eventName.slice(0, 18)),
            datasets: [
              {
                label: 'Sales (THB)',
                data: stats.byEvent.map((e) => e.amount),
                backgroundColor: '#06b6d4',
              },
            ],
          }"
          :options="{ responsive: true, plugins: { legend: { display: false } } }"
        />
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <h2 class="font-display text-2xl">Audit Logs (BR010)</h2>
        <ul class="mt-3 max-h-80 space-y-2 overflow-auto text-sm">
          <li v-for="a in stats.auditLogs" :key="a.auditId" class="rounded-md bg-mist/70 px-3 py-2">
            <div class="font-medium">{{ a.action }} · {{ a.entity }}</div>
            <div class="text-xs text-slate">{{ formatDate(a.createdAt) }} · {{ a.entityId }}</div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
