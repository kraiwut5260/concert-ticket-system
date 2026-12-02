<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/shared/components/AppButton.vue'

const auth = useAuthStore()
const router = useRouter()

function logout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <div class="min-h-screen">
    <header class="sticky top-0 z-40 border-b border-slate/10 bg-paper/90 backdrop-blur">
      <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <RouterLink to="/" class="font-display text-3xl tracking-wider text-ink">
          STAGE<span class="text-cyan">TICK</span>
        </RouterLink>
        <nav class="hidden items-center gap-6 text-sm font-medium text-slate md:flex">
          <RouterLink class="hover:text-ink" to="/events">คอนเสิร์ต</RouterLink>
          <RouterLink class="hover:text-ink" to="/my-bookings">การจอง</RouterLink>
          <RouterLink class="hover:text-ink" to="/my-tickets">บัตรของฉัน</RouterLink>
          <RouterLink v-if="auth.isAdmin" class="hover:text-ink" to="/admin">Admin</RouterLink>
          <RouterLink v-if="auth.isOrganizer" class="hover:text-ink" to="/organizer">Organizer</RouterLink>
          <RouterLink v-if="auth.isStaff" class="hover:text-ink" to="/staff">Staff</RouterLink>
          <RouterLink v-if="auth.isAdmin || auth.isOrganizer" class="hover:text-ink" to="/reports">Reports</RouterLink>
        </nav>
        <div class="flex items-center gap-2">
          <template v-if="auth.isLoggedIn">
            <RouterLink to="/profile" class="hidden text-sm text-slate sm:block">
              {{ auth.user?.firstName }}
            </RouterLink>
            <AppButton variant="outline" size="sm" @click="logout">ออกจากระบบ</AppButton>
          </template>
          <template v-else>
            <RouterLink to="/login">
              <AppButton variant="outline" size="sm">เข้าสู่ระบบ</AppButton>
            </RouterLink>
            <RouterLink to="/register">
              <AppButton size="sm">สมัครสมาชิก</AppButton>
            </RouterLink>
          </template>
        </div>
      </div>
    </header>
    <main>
      <RouterView />
    </main>
    <footer class="mt-16 border-t border-slate/10 bg-stage text-white">
      <div class="mx-auto grid max-w-7xl gap-6 px-4 py-10 md:grid-cols-3">
        <div>
          <div class="font-display text-3xl">STAGETICK</div>
          <p class="mt-2 text-sm text-white/70">ระบบจำหน่ายบัตรคอนเสิร์ต — Vue 3 + JSON Data</p>
        </div>
        <div class="text-sm text-white/70">
          <div class="font-medium text-white">Demo Accounts</div>
          <p class="mt-2">customer@concert.th / cust123</p>
          <p>admin@concert.th / admin123</p>
          <p>staff@concert.th / staff123</p>
        </div>
        <div class="text-sm text-white/70">
          <div class="font-medium text-white">Business Rules</div>
          <p class="mt-2">Seat hold 15 นาที · Max 6 บัตร/คน · QR ใช้ครั้งเดียว · Audit log</p>
        </div>
      </div>
    </footer>
  </div>
</template>
