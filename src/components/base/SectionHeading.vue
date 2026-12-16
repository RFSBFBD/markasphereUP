<template>
  <header class="section-heading">
    <h2
      class="ms-h2 section-heading__title"
      :class="{ 'ms-h2--kufi': kufi, 'ms-h2--on-dark': onDark }"
      data-split
    >
      {{ title }}
    </h2>

    <div v-if="$slots.aside" class="section-heading__aside">
      <slot name="aside" />
    </div>
  </header>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  kufi: { type: Boolean, default: false },
  onDark: { type: Boolean, default: false }
})
</script>
