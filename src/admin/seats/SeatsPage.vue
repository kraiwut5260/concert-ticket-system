<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { api } from '@/core/services/api'

const zones = ref<Awaited<ReturnType<typeof api.getZones>>>([])
const venues = ref<Awaited<ReturnType<typeof api.getVenues>>>([])
const venueId = ref('')
const zoneId = ref('')

const filteredZones = computed(() => zones.value.filter((z) => z.venueId === venueId.value))
const selectedZone = computed(() => zones.value.find((z) => z.zoneId === zoneId.value))

const previewSeats = computed(() => {
  const z = selectedZone.value
  if (!z) return []
  const seats: Array<{ id: string; row: string; no: string }> = []
  for (let r = 0; r < z.rows; r++) {
    const row = String.fromCharCode(65 + r)
    for (let c = 1; c <= z.seatsPerRow; c++) {
      seats.push({ id: `${z.zoneId}-${row}-${String(c).padStart(2, '0')}`, row, no: String(c).padStart(2, '0') })
    }
  }
  return seats
})

onMounted(async () => {
  await api.init()
  venues.value = await api.getVenues()
  zones.value = await api.getZones()
  venueId.value = venues.value[0]?.venueId ?? ''
})

watch(venueId, () => {
  zoneId.value = filteredZones.value[0]?.zoneId ?? ''
})
watch(filteredZones, (z) => {
  if (!z.find((x) => x.zoneId === zoneId.value)) zoneId.value = z[0]?.zoneId ?? ''
})
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">Seat Management</h2>
    <p class="text-sm text-slate">ที่นั่งถูกสร้างแบบ dynamic จาก Zone (rows × seatsPerRow) ตาม JSON</p>
    <div class="flex flex-wrap gap-3">
      <select v-model="venueId" class="h-10 rounded-md border border-slate/15 px-3">
        <option v-for="v in venues" :key="v.venueId" :value="v.venueId">{{ v.venueName }}</option>
      </select>
      <select v-model="zoneId" class="h-10 rounded-md border border-slate/15 px-3">
        <option v-for="z in filteredZones" :key="z.zoneId" :value="z.zoneId">{{ z.zoneName }}</option>
      </select>
    </div>
    <div class="rounded-2xl border border-slate/10 bg-stage p-4 text-white">
      <div class="mb-3 text-sm">Zone {{ selectedZone?.zoneName }} · {{ previewSeats.length }} seats</div>
      <div class="flex flex-col gap-1 overflow-x-auto">
        <div v-for="row in [...new Set(previewSeats.map((s) => s.row))]" :key="row" class="flex items-center gap-1">
          <span class="w-5 text-xs text-white/50">{{ row }}</span>
          <span
            v-for="s in previewSeats.filter((x) => x.row === row)"
            :key="s.id"
            class="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[10px] font-semibold text-stage"
            :style="{ background: selectedZone?.color || '#06b6d4' }"
            :title="s.id"
          >
            {{ s.no }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
