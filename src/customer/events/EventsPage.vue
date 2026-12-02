<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { api } from '@/core/services/api'
import type { Category, Event, Venue } from '@/core/models'
import { formatCurrency, formatDateShort } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'

const route = useRoute()
const router = useRouter()
const events = ref<Event[]>([])
const categories = ref<Category[]>([])
const venues = ref<Venue[]>([])
const schedules = ref<Awaited<ReturnType<typeof api.getSchedules>>>([])
const q = ref((route.query.q as string) || '')
const artistQ = ref('')
const categoryId = ref((route.query.categoryId as string) || '')
const city = ref('')
const sortBy = ref<'date' | 'price-asc' | 'price-desc'>('date')

async function load() {
  await api.init()
  categories.value = await api.getCategories()
  venues.value = await api.getVenues()
  schedules.value = await api.getSchedules()
  events.value = await api.getEvents({
    q: q.value || artistQ.value || undefined,
    categoryId: categoryId.value || undefined,
    city: city.value || undefined,
  })
}

const sorted = computed(() => {
  const list = [...events.value]
  if (sortBy.value === 'price-asc') return list.sort((a, b) => a.minPrice - b.minPrice)
  if (sortBy.value === 'price-desc') return list.sort((a, b) => b.minPrice - a.minPrice)
  return list.sort((a, b) => {
    const da = schedules.value.find((s) => s.eventId === a.eventId)?.startDate ?? ''
    const db = schedules.value.find((s) => s.eventId === b.eventId)?.startDate ?? ''
    return da.localeCompare(db)
  })
})

function eventDate(eventId: string) {
  const s = schedules.value.find((x) => x.eventId === eventId)
  return s ? formatDateShort(s.startDate) : '-'
}

function eventVenue(eventId: string) {
  const s = schedules.value.find((x) => x.eventId === eventId)
  if (!s) return '-'
  return venues.value.find((v) => v.venueId === s.venueId)?.venueName ?? '-'
}

function applyFilters() {
  router.replace({
    query: {
      q: q.value || undefined,
      categoryId: categoryId.value || undefined,
    },
  })
  void load()
}

onMounted(load)
watch(() => route.query, load)
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-10">
    <h1 class="font-display text-5xl">ค้นหาคอนเสิร์ต</h1>
    <p class="mt-1 text-slate">Filter วันที่ / สถานที่ · เรียงตามราคาและวันที่</p>

    <div class="mt-6 grid gap-3 rounded-2xl border border-slate/10 bg-white p-4 md:grid-cols-5">
      <label class="text-sm">
        <span class="mb-1 block text-xs font-semibold text-slate">ค้นหาชื่อคอนเสิร์ต</span>
        <input v-model="q" class="h-10 w-full rounded-md border border-slate/15 px-3" @keyup.enter="applyFilters" />
      </label>
      <label class="text-sm">
        <span class="mb-1 block text-xs font-semibold text-slate">ค้นหาศิลปิน</span>
        <input v-model="artistQ" class="h-10 w-full rounded-md border border-slate/15 px-3" @keyup.enter="applyFilters" />
      </label>
      <label class="text-sm">
        <span class="mb-1 block text-xs font-semibold text-slate">หมวดหมู่</span>
        <select v-model="categoryId" class="h-10 w-full rounded-md border border-slate/15 px-3">
          <option value="">ทั้งหมด</option>
          <option v-for="c in categories" :key="c.categoryId" :value="c.categoryId">{{ c.name }}</option>
        </select>
      </label>
      <label class="text-sm">
        <span class="mb-1 block text-xs font-semibold text-slate">สถานที่</span>
        <select v-model="city" class="h-10 w-full rounded-md border border-slate/15 px-3">
          <option value="">ทุกเมือง</option>
          <option v-for="c in [...new Set(venues.map((v) => v.city))]" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>
      <label class="text-sm">
        <span class="mb-1 block text-xs font-semibold text-slate">เรียงตาม</span>
        <select v-model="sortBy" class="h-10 w-full rounded-md border border-slate/15 px-3">
          <option value="date">วันที่</option>
          <option value="price-asc">ราคาต่ำ → สูง</option>
          <option value="price-desc">ราคาสูง → ต่ำ</option>
        </select>
      </label>
      <div class="md:col-span-5">
        <AppButton @click="applyFilters">ค้นหา</AppButton>
      </div>
    </div>

    <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <RouterLink
        v-for="e in sorted"
        :key="e.eventId"
        :to="`/events/${e.eventId}`"
        class="overflow-hidden rounded-2xl border border-slate/10 bg-white transition hover:shadow-md"
      >
        <img :src="e.bannerUrl" class="aspect-video w-full object-cover" :alt="e.eventName" />
        <div class="p-4">
          <h2 class="font-display text-2xl">{{ e.eventName }}</h2>
          <p class="mt-2 text-sm text-slate">{{ eventDate(e.eventId) }} · {{ eventVenue(e.eventId) }}</p>
          <p class="mt-2 font-semibold text-cyan">{{ formatCurrency(e.minPrice) }}+</p>
        </div>
      </RouterLink>
    </div>
    <p v-if="!sorted.length" class="mt-10 text-center text-slate">ไม่พบงานที่ตรงเงื่อนไข</p>
  </div>
</template>
