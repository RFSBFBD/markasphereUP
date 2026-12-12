<template>
  <div class="ms-marquee">
    <div class="ms-marquee__track">
      <span
        v-for="(item, i) in items"
        :key="`a-${i}`"
        class="ms-marquee__item"
      >
        {{ item }}
        <span class="ms-marquee__sep" aria-hidden="true"></span>
      </span>
      <span
        v-for="(item, i) in items"
        :key="`b-${i}`"
        class="ms-marquee__item"
        aria-hidden="true"
      >
        {{ item }}
        <span class="ms-marquee__sep" aria-hidden="true"></span>
      </span>
    </div>
  </div>
</template>

<script setup>
import { useHomeList } from '@/composables/home/useHomeList'

const items = useHomeList('home.marquee.items')
</script>
