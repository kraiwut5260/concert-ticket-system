<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/core/services/api'
import { uid } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const list = ref<Awaited<ReturnType<typeof api.getVenues>>>([])
const form = reactive({ venueId: '', venueName: '', address: '', city: '', capacity: '1000' })

async function load() {
  await api.init()
  list.value = await api.getVenues()
}

async function save() {
  await api.saveVenue({
    venueId: form.venueId || uid('VEN'),
    venueName: form.venueName,
    address: form.address,
    city: form.city,
    capacity: Number(form.capacity),
  })
  Object.assign(form, { venueId: '', venueName: '', address: '', city: '', capacity: '1000' })
  await load()
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">Venue Management</h2>
    <form class="grid gap-3 rounded-2xl border border-slate/10 bg-white p-4 md:grid-cols-2" @submit.prevent="save">
      <AppInput v-model="form.venueName" label="Venue Name" required />
      <AppInput v-model="form.city" label="City" required />
      <AppInput v-model="form.address" label="Address" required />
      <AppInput v-model="form.capacity" label="Capacity" type="number" required />
      <div class="md:col-span-2"><AppButton type="submit">บันทึกสถานที่</AppButton></div>
    </form>
    <div class="grid gap-3 md:grid-cols-2">
      <div v-for="v in list" :key="v.venueId" class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="font-display text-2xl">{{ v.venueName }}</div>
        <div class="text-sm text-slate">{{ v.address }} · {{ v.city }}</div>
        <div class="mt-2 text-sm">Capacity {{ v.capacity.toLocaleString() }}</div>
      </div>
    </div>
  </div>
</template>
