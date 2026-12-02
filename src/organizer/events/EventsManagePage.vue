<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/core/services/api'
import type { Event } from '@/core/models'
import { uid } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const events = ref<Event[]>([])
const organizers = ref<Awaited<ReturnType<typeof api.getOrganizers>>>([])
const categories = ref<Awaited<ReturnType<typeof api.getCategories>>>([])
const artists = ref<Awaited<ReturnType<typeof api.getArtists>>>([])
const form = reactive({
  eventId: '',
  eventCode: '',
  eventName: '',
  description: '',
  organizerId: '',
  categoryId: '',
  artistIds: '' as string,
  bannerUrl: 'https://images.unsplash.com/photo-1459749411175-04bf529e75ea?w=1200&q=80',
  status: 'PUBLISHED' as Event['status'],
  featured: true,
  terms: 'เงื่อนไขการเข้าชมมาตรฐาน',
  minPrice: '1500',
  maxPrice: '5000',
})

async function load() {
  await api.init()
  events.value = await api.getEvents({ status: 'PUBLISHED' })
  const drafts = await api.getEvents({ status: 'DRAFT' })
  events.value = [...events.value, ...drafts]
  organizers.value = await api.getOrganizers()
  categories.value = await api.getCategories()
  artists.value = await api.getArtists()
  form.organizerId = organizers.value[0]?.organizerId ?? ''
  form.categoryId = categories.value[0]?.categoryId ?? ''
}

async function save() {
  await api.saveEvent({
    eventId: form.eventId || uid('EVT'),
    eventCode: form.eventCode,
    eventName: form.eventName,
    description: form.description,
    organizerId: form.organizerId,
    categoryId: form.categoryId,
    artistIds: form.artistIds.split(',').map((s) => s.trim()).filter(Boolean),
    bannerUrl: form.bannerUrl,
    status: form.status,
    featured: form.featured,
    terms: form.terms,
    minPrice: Number(form.minPrice),
    maxPrice: Number(form.maxPrice),
  })
  form.eventName = ''
  form.eventCode = ''
  await load()
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">Event Management</h2>
    <form class="grid gap-3 rounded-2xl border border-slate/10 bg-white p-4 md:grid-cols-2" @submit.prevent="save">
      <AppInput v-model="form.eventCode" label="Event Code" required />
      <AppInput v-model="form.eventName" label="Event Name" required />
      <AppInput v-model="form.description" label="Description" required />
      <AppInput v-model="form.artistIds" label="Artist IDs (comma)" placeholder="ART001,ART002" required />
      <AppInput v-model="form.minPrice" label="Min Price" type="number" />
      <AppInput v-model="form.maxPrice" label="Max Price" type="number" />
      <div class="md:col-span-2"><AppButton type="submit">บันทึกงาน</AppButton></div>
    </form>
    <div class="space-y-3">
      <div v-for="e in events" :key="e.eventId" class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate/10 bg-white p-4">
        <div>
          <div class="font-display text-2xl">{{ e.eventName }}</div>
          <div class="text-sm text-slate">{{ e.eventCode }}</div>
        </div>
        <StatusBadge :status="e.status" />
      </div>
    </div>
  </div>
</template>
