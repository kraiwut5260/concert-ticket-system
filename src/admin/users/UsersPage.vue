<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/core/services/api'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const users = ref<Awaited<ReturnType<typeof api.getUsers>>>([])
onMounted(async () => {
  await api.init()
  users.value = await api.getUsers()
})
</script>

<template>
  <div>
    <h2 class="font-display text-3xl">User Management</h2>
    <div class="mt-4 overflow-x-auto rounded-2xl border border-slate/10 bg-white">
      <table class="min-w-full text-left text-sm">
        <thead class="bg-mist/80 text-xs uppercase tracking-wide text-slate">
          <tr>
            <th class="px-4 py-3">User</th>
            <th class="px-4 py-3">Email</th>
            <th class="px-4 py-3">Roles</th>
            <th class="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.userId" class="border-t border-slate/10">
            <td class="px-4 py-3">{{ u.firstName }} {{ u.lastName }}</td>
            <td class="px-4 py-3">{{ u.email }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-1">
                <StatusBadge v-for="r in u.roleCodes" :key="r" :status="r" />
              </div>
            </td>
            <td class="px-4 py-3"><StatusBadge :status="u.status" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
