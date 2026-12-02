import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { RoleCode } from '@/core/models'
import { api, type SafeUser } from '@/core/services/api'

const AUTH_KEY = 'concert_auth_user'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<SafeUser | null>(null)

  function hydrate() {
    const raw = localStorage.getItem(AUTH_KEY)
    if (raw) user.value = JSON.parse(raw) as SafeUser
  }

  async function login(email: string, password: string) {
    const u = await api.login(email, password)
    user.value = u
    localStorage.setItem(AUTH_KEY, JSON.stringify(u))
    return u
  }

  async function register(payload: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone: string
  }) {
    const u = await api.register(payload)
    user.value = u
    localStorage.setItem(AUTH_KEY, JSON.stringify(u))
    return u
  }

  function logout() {
    user.value = null
    localStorage.removeItem(AUTH_KEY)
  }

  const isLoggedIn = computed(() => !!user.value)
  const roles = computed(() => user.value?.roleCodes ?? [])
  const isAdmin = computed(() => roles.value.includes('ADMIN'))
  const isOrganizer = computed(() => roles.value.includes('ORGANIZER') || isAdmin.value)
  const isStaff = computed(() => roles.value.includes('STAFF') || isAdmin.value)
  const isCustomer = computed(() => roles.value.includes('CUSTOMER') || isAdmin.value)

  function hasRole(role: RoleCode) {
    return roles.value.includes(role) || roles.value.includes('ADMIN')
  }

  hydrate()

  return {
    user,
    login,
    register,
    logout,
    hydrate,
    isLoggedIn,
    roles,
    isAdmin,
    isOrganizer,
    isStaff,
    isCustomer,
    hasRole,
  }
})
