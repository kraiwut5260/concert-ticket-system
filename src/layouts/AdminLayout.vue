<script setup lang="ts">
import PortalLayout from './PortalLayout.vue'

const links = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/users', label: 'User Management' },
  { to: '/admin/roles', label: 'Role Management' },
  { to: '/admin/organizers', label: 'Organizer Management' },
  { to: '/admin/artists', label: 'Artist Management' },
  { to: '/admin/venues', label: 'Venue Management' },
  { to: '/admin/zones', label: 'Zone Management' },
  { to: '/admin/seats', label: 'Seat Management' },
  { to: '/admin/system', label: 'System Configuration' },
]
</script>

<template>
  <PortalLayout title="Admin Portal" :links="links" />
</template>
