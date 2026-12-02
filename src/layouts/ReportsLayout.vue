<script setup lang="ts">
import PortalLayout from './PortalLayout.vue'

const links = [
  { to: '/reports', label: 'Sales Report' },
  { to: '/reports/booking', label: 'Booking Report' },
  { to: '/reports/ticket', label: 'Ticket Report' },
  { to: '/reports/payment', label: 'Payment Report' },
  { to: '/reports/check-in', label: 'Check-in Report' },
]
</script>

<template>
  <PortalLayout title="Report Portal" :links="links" />
</template>
