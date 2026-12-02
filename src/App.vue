<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterView } from 'vue-router'
import { api } from '@/core/services/api'

const ready = ref(false)
const error = ref('')

onMounted(async () => {
  try {
    await api.init()
    ready.value = true
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load JSON database'
  }
})
</script>

<template>
  <div v-if="error" class="grid min-h-screen place-items-center p-6 text-rose">{{ error }}</div>
  <div v-else-if="!ready" class="grid min-h-screen place-items-center text-slate">Loading concert data...</div>
  <RouterView v-else />
</template>
