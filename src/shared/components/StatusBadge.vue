<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/shared/utils/cn'

const props = defineProps<{ status: string }>()

const cls = computed(() => {
  const s = props.status.toUpperCase()
  if (['SUCCESS', 'CONFIRMED', 'CHECKED_IN', 'ACTIVE', 'PUBLISHED', 'ON_SALE'].includes(s))
    return 'bg-emerald/15 text-emerald'
  if (['PENDING', 'HELD', 'DRAFT'].includes(s)) return 'bg-spotlight/20 text-amber-800'
  if (['FAILED', 'EXPIRED', 'CANCELLED', 'REFUNDED', 'SOLD'].includes(s)) return 'bg-rose/15 text-rose'
  return 'bg-mist text-slate'
})
</script>

<template>
  <span :class="cn('inline-flex rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wide', cls)">
    {{ status }}
  </span>
</template>
