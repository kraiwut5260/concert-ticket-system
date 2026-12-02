<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import QRCode from 'qrcode'
import { api } from '@/core/services/api'
import { useAuthStore } from '@/stores/auth'
import { useBookingStore } from '@/stores/booking'
import { formatCurrency } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const bookingStore = useBookingStore()

const data = ref<Awaited<ReturnType<typeof api.getBooking>>>(null)
const method = ref<'QR' | 'CREDIT_CARD' | 'DEBIT_CARD'>('QR')
const qrDataUrl = ref('')
const cardName = ref('ARISA WONG')
const cardNumber = ref('4111111111111111')
const cardExp = ref('12/28')
const cardCvv = ref('123')
const error = ref('')
const loading = ref(false)
const success = ref(false)

onMounted(async () => {
  await api.init()
  data.value = await api.getBooking(route.params.bookingId as string)
  if (data.value) {
    qrDataUrl.value = await QRCode.toDataURL(
      `PROMPT_PAY|${data.value.booking.bookingNo}|${data.value.booking.totalAmount}`,
      { width: 220, margin: 1 },
    )
  }
})

async function pay() {
  if (!data.value) return
  loading.value = true
  error.value = ''
  try {
    const res = await api.payBooking({
      bookingId: data.value.booking.bookingId,
      paymentMethod: method.value,
      idempotencyKey: bookingStore.idempotencyKey,
      userId: auth.user!.userId,
      cardLast4: cardNumber.value.slice(-4),
    })
    success.value = true
    bookingStore.clear()
    await router.push(`/my-tickets`)
    void res
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'ชำระเงินไม่สำเร็จ'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="data" class="mx-auto max-w-3xl px-4 py-10">
    <h1 class="font-display text-5xl">Payment Gateway</h1>
    <p class="text-slate">
      {{ data.booking.bookingNo }} · Total {{ formatCurrency(data.booking.totalAmount) }}
    </p>

    <div class="mt-6 grid gap-3 sm:grid-cols-3">
      <button
        v-for="m in (['QR', 'CREDIT_CARD', 'DEBIT_CARD'] as const)"
        :key="m"
        class="rounded-xl border p-3 text-sm font-medium transition"
        :class="method === m ? 'border-cyan bg-cyan/5 text-cyan' : 'border-slate/15 bg-white'"
        @click="method = m"
      >
        {{ m === 'QR' ? 'QR Payment' : m === 'CREDIT_CARD' ? 'Credit Card' : 'Debit Card' }}
      </button>
    </div>

    <div class="mt-6 rounded-2xl border border-slate/10 bg-white p-6">
      <div v-if="method === 'QR'" class="flex flex-col items-center gap-4">
        <img v-if="qrDataUrl" :src="qrDataUrl" alt="QR Payment" class="rounded-xl border border-slate/10" />
        <p class="text-sm text-slate">สแกน QR เพื่อชำระเงิน (Mock Gateway)</p>
        <AppButton :disabled="loading" @click="pay">จำลองชำระเงินสำเร็จ</AppButton>
      </div>

      <div v-else class="space-y-3">
        <AppInput v-model="cardName" label="Cardholder Name" />
        <AppInput v-model="cardNumber" label="Card Number" />
        <div class="grid grid-cols-2 gap-3">
          <AppInput v-model="cardExp" label="Expiry" />
          <AppInput v-model="cardCvv" label="CVV" />
        </div>
        <AppButton block :disabled="loading" @click="pay">
          {{ loading ? 'กำลังประมวลผล...' : 'ชำระเงินผ่าน Payment Gateway' }}
        </AppButton>
      </div>

      <p v-if="error" class="mt-4 text-sm text-rose">{{ error }}</p>
      <p v-if="success" class="mt-4 text-sm text-emerald">ชำระเงินสำเร็จ — ออก E-Ticket แล้ว</p>
      <p class="mt-4 text-xs text-slate">
        Idempotency Key: {{ bookingStore.idempotencyKey }} · Webhook + BR007 ป้องกันจ่ายซ้ำ
      </p>
    </div>
  </div>
</template>
