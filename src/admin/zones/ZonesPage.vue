<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/core/services/api'
import { uid } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const zones = ref<Awaited<ReturnType<typeof api.getZones>>>([])
const venues = ref<Awaited<ReturnType<typeof api.getVenues>>>([])
const form = reactive({
  zoneId: '',
  venueId: '',
  zoneName: '',
  color: '#06b6d4',
  rows: '5',
  seatsPerRow: '10',
})

async function load() {
  await api.init()
  venues.value = await api.getVenues()
  zones.value = await api.getZones()
  if (!form.venueId && venues.value[0]) form.venueId = venues.value[0].venueId
}

async function save() {
  await api.saveZone({
    zoneId: form.zoneId || uid('ZON'),
    venueId: form.venueId,
    zoneName: form.zoneName,
    color: form.color,
    rows: Number(form.rows),
    seatsPerRow: Number(form.seatsPerRow),
  })
  form.zoneName = ''
  await load()
}

function venueName(id: string) {
  return venues.value.find((v) => v.venueId === id)?.venueName ?? id
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">Zone Management</h2>
    <form class="grid gap-3 rounded-2xl border border-slate/10 bg-white p-4 md:grid-cols-3" @submit.prevent="save">
      <label class="text-sm">
        <span class="mb-1 block text-slate">Venue</span>
        <select v-model="form.venueId" class="h-10 w-full rounded-md border border-slate/15 px-3" required>
          <option v-for="v in venues" :key="v.venueId" :value="v.venueId">{{ v.venueName }}</option>
        </select>
      </label>
      <AppInput v-model="form.zoneName" label="Zone Name" required />
      <AppInput v-model="form.color" label="Color" type="color" />
      <AppInput v-model="form.rows" label="Rows" type="number" required />
      <AppInput v-model="form.seatsPerRow" label="Seats / Row" type="number" required />
      <div class="flex items-end"><AppButton type="submit">เพิ่มโซน</AppButton></div>
    </form>
    <div class="overflow-x-auto rounded-2xl border border-slate/10 bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-mist/80 text-xs uppercase text-slate">
          <tr>
            <th class="px-4 py-3 text-left">Zone</th>
            <th class="px-4 py-3 text-left">Venue</th>
            <th class="px-4 py-3 text-left">Layout</th>
            <th class="px-4 py-3 text-left">Color</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="z in zones" :key="z.zoneId" class="border-t border-slate/10">
            <td class="px-4 py-3 font-medium">{{ z.zoneName }}</td>
            <td class="px-4 py-3">{{ venueName(z.venueId) }}</td>
            <td class="px-4 py-3">{{ z.rows }} × {{ z.seatsPerRow }}</td>
            <td class="px-4 py-3"><span class="inline-block h-4 w-8 rounded" :style="{ background: z.color }" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
