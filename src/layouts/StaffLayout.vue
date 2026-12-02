<script setup lang="ts">
import PortalLayout from './PortalLayout.vue'

const links = [
  { to: '/staff', label: 'Check-in' },
  { to: '/staff/scanner', label: 'QR Scanner' },
  { to: '/staff/history', label: 'History' },
]
</script>

<template>
  <PortalLayout title="Staff Portal" :links="links" />
</template>
