<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'
import { formatCurrency } from '@/shared/utils/format'

const data = ref<Awaited<ReturnType<typeof api.reportPayments>> | null>(null)
onMounted(async () => {
  await api.init()
  data.value = await api.reportPayments()
})
</script>

<template>
  <div v-if="data" class="space-y-6">
    <h2 class="font-display text-3xl">Payment Report</h2>
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Success</div>
        <div class="font-display text-3xl text-emerald">{{ data.success }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Failed</div>
        <div class="font-display text-3xl text-rose">{{ data.failed }}</div>
      </div>
      <div class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="text-xs text-slate">Refunded</div>
        <div class="font-display text-3xl">{{ data.refunded }}</div>
      </div>
    </div>
    <div class="rounded-2xl border border-slate/10 bg-white">
      <div v-for="m in data.byMethod" :key="m.method" class="flex justify-between border-b border-slate/10 px-4 py-3 text-sm last:border-0">
        <span>{{ m.method }} · {{ m.count }} tx</span>
        <span class="font-semibold">{{ formatCurrency(m.amount) }}</span>
      </div>
    </div>
  </div>
</template>
