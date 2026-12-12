<template>
  <span class="ms-badge" :class="tone === 'default' ? '' : `ms-badge--${tone}`">
    <slot />
  </span>
</template>

<script setup>
defineProps({
  tone: { type: String, default: 'default' }
})
</script>
