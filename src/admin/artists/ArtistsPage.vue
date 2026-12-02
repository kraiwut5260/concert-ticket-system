<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/core/services/api'
import { uid } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const list = ref<Awaited<ReturnType<typeof api.getArtists>>>([])
const form = reactive({
  artistId: '',
  artistName: '',
  description: '',
  genre: '',
  imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
})

async function load() {
  await api.init()
  list.value = await api.getArtists()
}

async function save() {
  await api.saveArtist({ ...form, artistId: form.artistId || uid('ART') })
  Object.assign(form, { artistId: '', artistName: '', description: '', genre: '' })
  await load()
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">Artist Management</h2>
    <form class="grid gap-3 rounded-2xl border border-slate/10 bg-white p-4 md:grid-cols-2" @submit.prevent="save">
      <AppInput v-model="form.artistName" label="Artist Name" required />
      <AppInput v-model="form.genre" label="Genre" required />
      <AppInput v-model="form.description" label="Description" required />
      <AppInput v-model="form.imageUrl" label="Image URL" required />
      <div class="md:col-span-2"><AppButton type="submit">บันทึกศิลปิน</AppButton></div>
    </form>
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="a in list" :key="a.artistId" class="overflow-hidden rounded-2xl border border-slate/10 bg-white">
        <img :src="a.imageUrl" class="aspect-video w-full object-cover" :alt="a.artistName" />
        <div class="p-3">
          <div class="font-display text-2xl">{{ a.artistName }}</div>
          <div class="text-sm text-slate">{{ a.genre }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
