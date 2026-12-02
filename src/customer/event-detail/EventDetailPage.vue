<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/core/services/api'
import { formatCurrency, formatDate } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'

const route = useRoute()
const router = useRouter()
const data = ref<Awaited<ReturnType<typeof api.getEvent>>>(null)
const venues = ref<Awaited<ReturnType<typeof api.getVenues>>>([])
const selectedSchedule = ref('')

onMounted(async () => {
  await api.init()
  venues.value = await api.getVenues()
  data.value = await api.getEvent(route.params.id as string)
  if (data.value?.schedules[0]) selectedSchedule.value = data.value.schedules[0].scheduleId
})

function venueName(venueId: string) {
  return venues.value.find((v) => v.venueId === venueId)?.venueName ?? venueId
}

function goSeats() {
  if (!selectedSchedule.value) return
  router.push(`/events/${route.params.id}/seats/${selectedSchedule.value}`)
}
</script>

<template>
  <div v-if="data" class="pb-16">
    <section class="relative h-[48vh] min-h-[320px] overflow-hidden bg-stage">
      <img :src="data.event.bannerUrl" class="h-full w-full object-cover opacity-60" :alt="data.event.eventName" />
      <div class="absolute inset-0 bg-gradient-to-t from-stage via-stage/40 to-transparent" />
      <div class="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-10 text-white">
        <p class="text-xs uppercase tracking-[0.25em] text-spotlight">{{ data.category?.name }}</p>
        <h1 class="mt-2 font-display text-5xl md:text-7xl">{{ data.event.eventName }}</h1>
        <p class="mt-2 text-white/80">{{ data.event.eventCode }} · {{ data.organizer?.organizerName }}</p>
      </div>
    </section>

    <div class="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1.4fr_0.8fr]">
      <div class="space-y-8">
        <section>
          <h2 class="font-display text-3xl">ภาพและรายละเอียดงาน</h2>
          <p class="mt-3 leading-relaxed text-slate">{{ data.event.description }}</p>
        </section>

        <section>
          <h2 class="font-display text-3xl">ศิลปิน</h2>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div v-for="a in data.artists" :key="a.artistId" class="flex gap-3 rounded-xl border border-slate/10 bg-white p-3">
              <img :src="a.imageUrl" class="h-16 w-16 rounded-lg object-cover" :alt="a.artistName" />
              <div>
                <div class="font-display text-xl">{{ a.artistName }}</div>
                <div class="text-sm text-slate">{{ a.genre }}</div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 class="font-display text-3xl">เงื่อนไขการเข้าชม</h2>
          <p class="mt-3 whitespace-pre-line rounded-xl border border-slate/10 bg-white p-4 text-sm text-slate">
            {{ data.event.terms }}
          </p>
        </section>
      </div>

      <aside class="h-fit rounded-2xl border border-slate/10 bg-white p-5 shadow-sm">
        <h2 class="font-display text-3xl">รอบแสดง</h2>
        <p class="text-sm text-slate">เลือกวันและสถานที่จัดงาน</p>
        <div class="mt-4 space-y-3">
          <label
            v-for="s in data.schedules"
            :key="s.scheduleId"
            class="flex cursor-pointer gap-3 rounded-xl border p-3 transition"
            :class="selectedSchedule === s.scheduleId ? 'border-cyan bg-cyan/5' : 'border-slate/10'"
          >
            <input v-model="selectedSchedule" type="radio" :value="s.scheduleId" class="mt-1" />
            <div>
              <div class="font-medium">{{ formatDate(s.startDate) }}</div>
              <div class="text-sm text-slate">{{ venueName(s.venueId) }}</div>
              <div class="text-xs text-slate">Doors {{ formatDate(s.doorsOpen) }}</div>
            </div>
          </label>
        </div>
        <div class="mt-5 border-t border-slate/10 pt-4">
          <div class="text-sm text-slate">ราคาเริ่มต้น</div>
          <div class="font-display text-3xl text-cyan">{{ formatCurrency(data.event.minPrice) }}</div>
        </div>
        <AppButton class="mt-4" block size="lg" @click="goSeats">เลือกที่นั่ง</AppButton>
      </aside>
    </div>
  </div>
</template>
