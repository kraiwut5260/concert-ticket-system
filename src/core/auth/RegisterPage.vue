<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'

const auth = useAuthStore()
const router = useRouter()
const form = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  password: '',
})
const error = ref('')

async function submit() {
  error.value = ''
  try {
    await auth.register(form)
    await router.push('/')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Register failed'
  }
}
</script>

<template>
  <div class="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
    <form class="w-full space-y-4 rounded-2xl border border-slate/10 bg-white p-8 shadow-sm" @submit.prevent="submit">
      <h1 class="font-display text-4xl">สมัครสมาชิก</h1>
      <div class="grid grid-cols-2 gap-3">
        <AppInput v-model="form.firstName" label="ชื่อ" required />
        <AppInput v-model="form.lastName" label="นามสกุล" required />
      </div>
      <AppInput v-model="form.phone" label="เบอร์โทร" required />
      <AppInput v-model="form.email" label="Email" type="email" required />
      <AppInput v-model="form.password" label="Password" type="password" required />
      <p v-if="error" class="text-sm text-rose">{{ error }}</p>
      <AppButton type="submit" block>สร้างบัญชี</AppButton>
    </form>
  </div>
</template>
