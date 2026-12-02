<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/core/services/api'
import { uid } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const list = ref<Awaited<ReturnType<typeof api.getPromotions>>>([])
const form = reactive({
  promoCode: '',
  discountType: 'PERCENT' as 'PERCENT' | 'FIXED',
  discountValue: '10',
  description: '',
})

async function load() {
  await api.init()
  list.value = await api.getPromotions()
}

async function save() {
  await api.savePromotion({
    promotionId: uid('PRO'),
    promoCode: form.promoCode.toUpperCase(),
    discountType: form.discountType,
    discountValue: Number(form.discountValue),
    maxUsage: 100,
    usedCount: 0,
    validFrom: '2026-01-01',
    validTo: '2027-12-31',
    status: 'ACTIVE',
    description: form.description,
  })
  form.promoCode = ''
  form.description = ''
  await load()
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">Promotion</h2>
    <form class="grid gap-3 rounded-2xl border border-slate/10 bg-white p-4 md:grid-cols-2" @submit.prevent="save">
      <AppInput v-model="form.promoCode" label="Promo Code" required />
      <AppInput v-model="form.discountValue" label="Discount Value" type="number" required />
      <label class="text-sm">
        <span class="mb-1 block text-slate">Type</span>
        <select v-model="form.discountType" class="h-10 w-full rounded-md border border-slate/15 px-3">
          <option value="PERCENT">PERCENT</option>
          <option value="FIXED">FIXED</option>
        </select>
      </label>
      <AppInput v-model="form.description" label="Description" required />
      <div class="md:col-span-2"><AppButton type="submit">สร้างโปรโมชั่น</AppButton></div>
    </form>
    <div class="space-y-2">
      <div v-for="p in list" :key="p.promotionId" class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate/10 bg-white p-4">
        <div>
          <div class="font-mono text-lg font-semibold">{{ p.promoCode }}</div>
          <div class="text-sm text-slate">
            {{ p.discountType }} {{ p.discountValue }} · used {{ p.usedCount }}/{{ p.maxUsage }}
          </div>
        </div>
        <StatusBadge :status="p.status" />
      </div>
    </div>
  </div>
</template>
