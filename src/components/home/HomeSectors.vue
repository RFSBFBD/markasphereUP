<template>
  <section class="sectors">
    <div class="container sectors__inner">
      <p class="sectors__title">{{ t('home.sectors.title') }}</p>

      <ul class="sectors__list">
        <li v-for="(item, i) in items" :key="i" class="sectors__item">
          {{ item }}
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useHomeList } from '@/composables/home/useHomeList'

const { t } = useI18n()
const items = useHomeList('home.sectors.items')
</script>

<style scoped>
.sectors {
  border-top: 1px solid var(--ms-border);
  padding-block: clamp(1.75rem, 3vw, 2.5rem);
}

.sectors__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem 3rem;
  flex-wrap: wrap;
}

.sectors__title {
  font-family: var(--font-ar-body);
  font-size: var(--fs-caption);
  font-weight: var(--weight-medium);
  color: var(--ms-text-faint);
}

html[dir='ltr'] .sectors__title {
  font-family: var(--font-en);
  text-transform: uppercase;
  letter-spacing: var(--ls-eyebrow);
  font-size: var(--fs-caption);
}

.sectors__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem clamp(1.5rem, 3vw, 3rem);
}

.sectors__item {
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  font-weight: var(--weight-medium);
  color: var(--ms-text-muted);
}

html[dir='ltr'] .sectors__item {
  font-family: var(--font-en);
}
</style>
