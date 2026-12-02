<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/shared/components/AppButton.vue'

const props = defineProps<{
  title: string
  links: Array<{ to: string; label: string }>
}>()

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const active = computed(() => route.path)

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
    <aside class="border-r border-slate/10 bg-stage text-white">
      <div class="sticky top-0 flex h-screen flex-col p-4">
        <RouterLink to="/" class="font-display text-2xl tracking-wider">
          STAGE<span class="text-cyan">TICK</span>
        </RouterLink>
        <div class="mt-1 text-xs uppercase tracking-widest text-white/50">{{ title }}</div>
        <nav class="mt-8 flex flex-1 flex-col gap-1">
          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="rounded-md px-3 py-2 text-sm transition"
            :class="active.startsWith(link.to) ? 'bg-white/10 text-spotlight' : 'text-white/70 hover:bg-white/5 hover:text-white'"
          >
            {{ link.label }}
          </RouterLink>
        </nav>
        <div class="border-t border-white/10 pt-4 text-sm">
          <div class="text-white/80">{{ auth.user?.firstName }} {{ auth.user?.lastName }}</div>
          <div class="mt-3 flex gap-2">
            <RouterLink to="/">
              <AppButton size="sm" variant="outline">หน้าแรก</AppButton>
            </RouterLink>
            <AppButton size="sm" variant="ghost" class="!text-white" @click="logout">Logout</AppButton>
          </div>
        </div>
      </div>
    </aside>
    <div class="min-w-0 bg-paper">
      <header class="border-b border-slate/10 bg-white/70 px-6 py-4 backdrop-blur">
        <h1 class="font-display text-3xl tracking-wide text-ink">{{ title }}</h1>
      </header>
      <div class="p-6">
        <RouterView />
      </div>
    </div>
  </div>
</template>
