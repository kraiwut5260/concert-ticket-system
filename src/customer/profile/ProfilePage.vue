<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const auth = useAuthStore()
</script>

<template>
  <div class="mx-auto max-w-lg px-4 py-10">
    <h1 class="font-display text-5xl">โปรไฟล์</h1>
    <div class="mt-6 space-y-3 rounded-2xl border border-slate/10 bg-white p-6 text-sm">
      <div><span class="text-slate">ชื่อ</span><div class="text-lg font-semibold">{{ auth.user?.firstName }} {{ auth.user?.lastName }}</div></div>
      <div><span class="text-slate">Email</span><div>{{ auth.user?.email }}</div></div>
      <div><span class="text-slate">Phone</span><div>{{ auth.user?.phone }}</div></div>
      <div><span class="text-slate">Customer ID</span><div>{{ auth.user?.customerId || '-' }}</div></div>
      <div class="flex flex-wrap gap-2">
        <StatusBadge v-for="r in auth.user?.roleCodes" :key="r" :status="r" />
      </div>
    </div>
  </div>
</template>
