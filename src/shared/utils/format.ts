import { DateTime } from 'luxon'

export function formatCurrency(amount: number, currency = 'THB') {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(iso: string, format = 'dd MMM yyyy HH:mm') {
  return DateTime.fromISO(iso).setLocale('th').toFormat(format)
}

export function formatDateShort(iso: string) {
  return DateTime.fromISO(iso).setLocale('th').toFormat('dd MMM yyyy')
}

export function uid(prefix: string) {
  return `${prefix}${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}
