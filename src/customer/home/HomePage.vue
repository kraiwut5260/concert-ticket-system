<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/core/services/api'
import type { Artist, Banner, Category, Event } from '@/core/models'
import { formatCurrency } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'

const banners = ref<Banner[]>([])
const featured = ref<Event[]>([])
const upcoming = ref<Event[]>([])
const categories = ref<Category[]>([])
const artists = ref<Artist[]>([])
const activeBanner = ref(0)
const q = ref('')

onMounted(async () => {
  await api.init()
  banners.value = await api.getBanners()
  featured.value = await api.getEvents({ featured: true })
  upcoming.value = await api.getEvents()
  categories.value = await api.getCategories()
  artists.value = await api.getArtists()
  setInterval(() => {
    if (banners.value.length) activeBanner.value = (activeBanner.value + 1) % banners.value.length
  }, 5000)
})
</script>

<template>
  <div>
    <!-- Banner -->
    <section class="relative min-h-[78vh] overflow-hidden bg-stage text-white">
      <div
        v-for="(b, i) in banners"
        :key="b.bannerId"
        class="absolute inset-0 transition-opacity duration-700"
        :class="i === activeBanner ? 'opacity-100' : 'opacity-0'"
      >
        <img :src="b.imageUrl" :alt="b.title" class="h-full w-full object-cover opacity-55" />
        <div class="absolute inset-0 bg-gradient-to-r from-stage via-stage/80 to-transparent" />
      </div>
      <div class="relative mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-28">
        <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-spotlight">Live Concert Tickets</p>
        <h1 class="max-w-3xl font-display text-6xl leading-none md:text-8xl">
          {{ banners[activeBanner]?.title || 'STAGETICK' }}
        </h1>
        <p class="mt-4 max-w-xl text-lg text-white/80">
          {{ banners[activeBanner]?.subtitle || 'ค้นหาคอนเสิร์ต เลือกที่นั่ง จองและชำระเงินได้ทันที' }}
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <RouterLink :to="`/events/${banners[activeBanner]?.eventId || ''}`">
            <AppButton variant="secondary" size="lg">ดูรายละเอียดงาน</AppButton>
          </RouterLink>
          <RouterLink to="/events">
            <AppButton variant="outline" size="lg" class="!border-white/30 !bg-transparent !text-white hover:!bg-white/10">
              Upcoming Concerts
            </AppButton>
          </RouterLink>
        </div>
        <div class="mt-8 flex gap-2">
          <button
            v-for="(b, i) in banners"
            :key="b.bannerId"
            class="h-1.5 w-8 rounded-full transition"
            :class="i === activeBanner ? 'bg-spotlight' : 'bg-white/30'"
            @click="activeBanner = i"
          />
        </div>
      </div>
    </section>

    <!-- Search -->
    <section class="mx-auto -mt-8 max-w-7xl px-4">
      <form
        class="flex flex-col gap-3 rounded-2xl border border-slate/10 bg-white p-4 shadow-lg shadow-slate/5 md:flex-row md:items-end"
        @submit.prevent="$router.push({ path: '/events', query: { q } })"
      >
        <label class="flex-1">
          <span class="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate">ค้นหาชื่อคอนเสิร์ต / ศิลปิน</span>
          <input
            v-model="q"
            class="h-11 w-full rounded-md border border-slate/15 px-3 outline-none ring-cyan/30 focus:ring-2"
            placeholder="Search Event / Artist"
          />
        </label>
        <AppButton type="submit" size="lg">ค้นหา</AppButton>
      </form>
    </section>

    <!-- Categories -->
    <section class="mx-auto mt-14 max-w-7xl px-4">
      <h2 class="font-display text-4xl">Concert Categories</h2>
      <p class="mt-1 text-slate">เลือกแนวเพลงที่สนใจ</p>
      <div class="mt-6 flex flex-wrap gap-3">
        <RouterLink
          v-for="c in categories"
          :key="c.categoryId"
          :to="{ path: '/events', query: { categoryId: c.categoryId } }"
          class="rounded-md border border-slate/15 bg-white px-4 py-2 text-sm font-medium transition hover:border-cyan hover:text-cyan"
        >
          {{ c.name }}
        </RouterLink>
      </div>
    </section>

    <!-- Featured -->
    <section class="mx-auto mt-14 max-w-7xl px-4">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 class="font-display text-4xl">Featured Events</h2>
          <p class="mt-1 text-slate">งานเด่นที่กำลังเปิดขาย</p>
        </div>
        <RouterLink to="/events" class="text-sm font-medium text-cyan">ดูทั้งหมด</RouterLink>
      </div>
      <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <RouterLink
          v-for="e in featured"
          :key="e.eventId"
          :to="`/events/${e.eventId}`"
          class="group overflow-hidden rounded-2xl border border-slate/10 bg-white transition hover:-translate-y-1 hover:shadow-lg"
        >
          <div class="aspect-[16/10] overflow-hidden">
            <img :src="e.bannerUrl" :alt="e.eventName" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          </div>
          <div class="p-4">
            <h3 class="font-display text-2xl leading-none">{{ e.eventName }}</h3>
            <p class="mt-2 line-clamp-2 text-sm text-slate">{{ e.description }}</p>
            <p class="mt-3 text-sm font-semibold text-cyan">
              {{ formatCurrency(e.minPrice) }} – {{ formatCurrency(e.maxPrice) }}
            </p>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- Upcoming -->
    <section class="mx-auto mt-14 max-w-7xl px-4">
      <h2 class="font-display text-4xl">Upcoming Concerts</h2>
      <div class="mt-6 divide-y divide-slate/10 overflow-hidden rounded-2xl border border-slate/10 bg-white">
        <RouterLink
          v-for="e in upcoming"
          :key="e.eventId"
          :to="`/events/${e.eventId}`"
          class="flex flex-col gap-3 p-4 transition hover:bg-mist/60 sm:flex-row sm:items-center"
        >
          <img :src="e.bannerUrl" class="h-20 w-full rounded-lg object-cover sm:w-32" :alt="e.eventName" />
          <div class="flex-1">
            <div class="font-display text-2xl">{{ e.eventName }}</div>
            <div class="text-sm text-slate">{{ e.eventCode }} · {{ formatCurrency(e.minPrice) }}+</div>
          </div>
          <AppButton variant="outline" size="sm">รายละเอียด</AppButton>
        </RouterLink>
      </div>
    </section>

    <!-- Artists strip -->
    <section class="mx-auto mt-14 max-w-7xl px-4 pb-8">
      <h2 class="font-display text-4xl">ศิลปิน</h2>
      <div class="mt-6 flex gap-4 overflow-x-auto pb-2">
        <div v-for="a in artists" :key="a.artistId" class="w-40 shrink-0">
          <img :src="a.imageUrl" class="aspect-square w-full rounded-2xl object-cover" :alt="a.artistName" />
          <div class="mt-2 font-display text-xl">{{ a.artistName }}</div>
          <div class="text-xs text-slate">{{ a.genre }}</div>
        </div>
      </div>
    </section>
  </div>
</template>
