<script setup lang="ts">
import PortalLayout from './PortalLayout.vue'

const links = [
  { to: '/organizer', label: 'Event Management' },
  { to: '/organizer/schedules', label: 'Event Schedule' },
  { to: '/organizer/ticket-types', label: 'Ticket Type' },
  { to: '/organizer/ticket-prices', label: 'Ticket Pricing' },
  { to: '/organizer/inventory', label: 'Ticket Inventory' },
  { to: '/organizer/promotions', label: 'Promotion' },
  { to: '/organizer/bookings', label: 'Booking Management' },
]
</script>

<template>
  <PortalLayout title="Organizer Portal" :links="links" />
</template>
