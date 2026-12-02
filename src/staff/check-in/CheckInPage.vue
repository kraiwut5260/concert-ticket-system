<script setup lang="ts">
import { ref } from 'vue'
import { api } from '@/core/services/api'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const auth = useAuthStore()
const token = ref('')
const result = ref<Awaited<ReturnType<typeof api.getTicket>>>(null)
const error = ref('')

async function validate() {
  error.value = ''
  result.value = null
  try {
    await api.init()
    result.value = await api.checkIn({ qrToken: token.value.trim(), staffUserId: auth.user!.userId })
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Check-in failed'
  }
}
</script>

<template>
  <div class="mx-auto max-w-xl space-y-4">
    <h2 class="font-display text-3xl">Check-in</h2>
    <p class="text-sm text-slate">ตรวจสอบ QR / Ticket Number — BR005 ใช้ได้ครั้งเดียว</p>
    <AppInput v-model="token" label="QR Token / Ticket Number" placeholder="วาง token หรือเลขบัตร" />
    <AppButton @click="validate">Validate & Check-in</AppButton>
    <p v-if="error" class="text-sm text-rose">{{ error }}</p>
    <div v-if="result" class="rounded-2xl border border-emerald/20 bg-emerald/5 p-4">
      <div class="font-display text-2xl">{{ result.event?.eventName }}</div>
      <div class="text-sm">{{ result.ticket.ticketNo }} · Seat {{ result.ticket.seatId }}</div>
      <div class="mt-2"><StatusBadge :status="result.ticket.checkInStatus" /></div>
    </div>
  </div>
</template>
