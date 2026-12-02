<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'

const roles = ref<Awaited<ReturnType<typeof api.getRoles>>>([])
onMounted(async () => {
  await api.init()
  roles.value = await api.getRoles()
})
</script>

<template>
  <div>
    <h2 class="font-display text-3xl">Role Management</h2>
    <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="r in roles" :key="r.roleId" class="rounded-2xl border border-slate/10 bg-white p-4">
        <div class="font-display text-2xl">{{ r.roleCode }}</div>
        <div class="text-sm text-slate">{{ r.roleName }}</div>
        <div class="mt-2 text-xs text-slate">{{ r.roleId }}</div>
      </div>
    </div>
  </div>
</template>
