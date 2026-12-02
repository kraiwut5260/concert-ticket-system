<script setup lang="ts">
import { ref } from 'vue'
import { api } from '@/core/services/api'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const auth = useAuthStore()
const manual = ref('')
const log = ref<string[]>([])

async function scan(value: string) {
  try {
    await api.init()
    const res = await api.checkIn({ qrToken: value.trim(), staffUserId: auth.user!.userId })
    log.value.unshift(`SUCCESS · ${res?.ticket.ticketNo} · ${res?.ticket.seatId}`)
  } catch (e) {
    log.value.unshift(`FAIL · ${e instanceof Error ? e.message : 'error'}`)
  }
  manual.value = ''
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="font-display text-3xl">QR Scanner</h2>
    <p class="text-sm text-slate">
      ใน demo ให้วาง QR Token จากหน้า E-Ticket (ยังไม่เชื่อมกล้องจริง)
    </p>
    <div class="flex aspect-video items-center justify-center rounded-2xl border border-dashed border-slate/20 bg-stage text-white/60">
      Camera Preview (Mock)
    </div>
    <div class="flex gap-2">
      <div class="flex-1"><AppInput v-model="manual" label="Paste QR Token" /></div>
      <div class="flex items-end"><AppButton @click="scan(manual)">Scan</AppButton></div>
    </div>
    <ul class="space-y-2 text-sm">
      <li v-for="(l, i) in log" :key="i" class="rounded-md bg-white px-3 py-2 border border-slate/10">{{ l }}</li>
    </ul>
  </div>
</template>
