<template>
  <RouterLink v-if="to" :to="to" class="ms-btn" :class="classes">
    <slot />
  </RouterLink>

  <a v-else-if="href" :href="href" class="ms-btn" :class="classes">
    <slot />
  </a>

  <button v-else :type="type" class="ms-btn" :class="classes" :disabled="disabled">
    <slot />
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  to: { type: String, default: '' },
  href: { type: String, default: '' },
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md' },
  block: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  type: { type: String, default: 'button' }
})

const classes = computed(() => [
  `ms-btn--${props.variant}`,
  props.size === 'sm' ? 'ms-btn--sm' : '',
  props.block ? 'ms-btn--block' : ''
])
</script>
