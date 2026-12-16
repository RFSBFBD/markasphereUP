<template>
  <component
    :is="tag"
    class="ms-card"
    :class="{ 'ms-card--hover': hoverable, 'ms-card--flush': flush }"
  >
    <slot />
  </component>
</template>

<script setup>
defineProps({
  tag: { type: String, default: 'div' },
  hoverable: { type: Boolean, default: false },
  flush: { type: Boolean, default: false }
})
</script>
