<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/core/services/api'
import { uid } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const list = ref<Awaited<ReturnType<typeof api.getOrganizers>>>([])
const form = reactive({
  organizerId: '',
  organizerName: '',
  taxId: '',
  contactEmail: '',
  phone: '',
})

async function load() {
  await api.init()
  list.value = await api.getOrganizers()
}

async function save() {
  const payload = {
    ...form,
    organizerId: form.organizerId || uid('ORG'),
  }
  await api.saveOrganizer(payload)
  Object.assign(form, { organizerId: '', organizerName: '', taxId: '', contactEmail: '', phone: '' })
  await load()
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">Organizer Management</h2>
    <form class="grid gap-3 rounded-2xl border border-slate/10 bg-white p-4 md:grid-cols-2" @submit.prevent="save">
      <AppInput v-model="form.organizerName" label="Organizer Name" required />
      <AppInput v-model="form.taxId" label="Tax ID" required />
      <AppInput v-model="form.contactEmail" label="Email" required />
      <AppInput v-model="form.phone" label="Phone" required />
      <div class="md:col-span-2"><AppButton type="submit">บันทึก</AppButton></div>
    </form>
    <div class="overflow-x-auto rounded-2xl border border-slate/10 bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-mist/80 text-xs uppercase text-slate">
          <tr>
            <th class="px-4 py-3 text-left">Name</th>
            <th class="px-4 py-3 text-left">Tax ID</th>
            <th class="px-4 py-3 text-left">Contact</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in list" :key="o.organizerId" class="border-t border-slate/10">
            <td class="px-4 py-3">{{ o.organizerName }}</td>
            <td class="px-4 py-3">{{ o.taxId }}</td>
            <td class="px-4 py-3">{{ o.contactEmail }} · {{ o.phone }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
