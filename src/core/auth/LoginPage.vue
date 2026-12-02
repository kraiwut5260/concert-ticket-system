<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const email = ref('customer@concert.th')
const password = ref('cust123')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    const redirect = (route.query.redirect as string) || '/'
    await router.push(redirect)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
    <form class="w-full space-y-4 rounded-2xl border border-slate/10 bg-white p-8 shadow-sm" @submit.prevent="submit">
      <div>
        <h1 class="font-display text-4xl">เข้าสู่ระบบ</h1>
        <p class="mt-1 text-sm text-slate">ใช้บัญชี demo หรือสมัครใหม่</p>
      </div>
      <AppInput v-model="email" label="Email" type="email" required />
      <AppInput v-model="password" label="Password" type="password" required />
      <p v-if="error" class="text-sm text-rose">{{ error }}</p>
      <AppButton type="submit" block :disabled="loading">{{ loading ? 'กำลังเข้าสู่ระบบ...' : 'Login' }}</AppButton>
      <p class="text-center text-sm text-slate">
        ยังไม่มีบัญชี?
        <RouterLink class="text-cyan" to="/register">สมัครสมาชิก</RouterLink>
      </p>
    </form>
  </div>
</template>
