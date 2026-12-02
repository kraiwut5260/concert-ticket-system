<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'

const types = ref<Awaited<ReturnType<typeof api.getTicketTypes>>>([])
onMounted(async () => {
  await api.init()
  types.value = await api.getTicketTypes()
})
</script>

<template>
  <div>
    <h2 class="font-display text-3xl">Ticket Type</h2>
    <div class="mt-4 grid gap-3 sm:grid-cols-3">
      <div v-for="t in types" :key="t.ticketTypeId" class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="font-display text-2xl">{{ t.typeName }}</div>
        <div class="text-sm text-slate">{{ t.typeCode }} · {{ t.ticketTypeId }}</div>
      </div>
    </div>
  </div>
</template>
