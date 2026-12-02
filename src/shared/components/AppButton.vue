<script setup lang="ts">
import { cn } from '@/shared/utils/cn'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    block?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    block: false,
  },
)

const variants: Record<string, string> = {
  primary: 'bg-cyan text-white hover:bg-cyan/90 shadow-sm shadow-cyan/20',
  secondary: 'bg-spotlight text-stage hover:bg-spotlight/90',
  ghost: 'bg-transparent hover:bg-mist text-ink',
  danger: 'bg-rose text-white hover:bg-rose/90',
  outline: 'border border-slate/20 bg-white hover:bg-mist text-ink',
}

const sizes: Record<string, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="
      cn(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        block && 'w-full',
      )
    "
  >
    <slot />
  </button>
</template>
