<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'
import { resetDb } from '@/core/services/json-db'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const settings = ref<Awaited<ReturnType<typeof api.getSettings>>>([])

async function load() {
  await api.init()
  settings.value = await api.getSettings()
}

async function save(key: string, value: string) {
  await api.saveSetting(key, value)
  await load()
}

function reset() {
  resetDb()
  localStorage.removeItem('concert_auth_user')
  location.href = '/'
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <h2 class="font-display text-3xl">System Configuration</h2>
    <div class="space-y-3 rounded-2xl border border-slate/10 bg-white p-4">
      <div v-for="s in settings" :key="s.settingId" class="flex flex-col gap-2 border-b border-slate/10 py-3 sm:flex-row sm:items-end">
        <div class="flex-1">
          <AppInput :model-value="s.settingValue" :label="s.settingKey" @update:model-value="(v) => (s.settingValue = v)" />
        </div>
        <AppButton size="sm" @click="save(s.settingKey, s.settingValue)">บันทึก</AppButton>
      </div>
    </div>
    <div class="rounded-2xl border border-rose/20 bg-rose/5 p-4">
      <h3 class="font-medium text-rose">Reset JSON Database</h3>
      <p class="mt-1 text-sm text-slate">ล้าง localStorage แล้วโหลด `/data/db.json` ใหม่</p>
      <AppButton class="mt-3" variant="danger" @click="reset">Reset Data</AppButton>
    </div>
  </div>
</template>
