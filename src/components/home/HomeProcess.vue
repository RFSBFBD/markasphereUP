<template>
  <section class="process ms-section">
    <div class="container">
      <SectionHeading class="reveal" :title="t('home.process.title')" />

      <ol class="process__grid reveal--stagger">
        <li v-for="(item, i) in items" :key="i">
          <BaseCard class="process__card">
            <span class="ms-index">{{ pad(i) }}</span>
            <h3 class="ms-h3 process__title">{{ item.title }}</h3>
            <p class="process__text">{{ item.text }}</p>
          </BaseCard>
        </li>
      </ol>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import BaseCard from '@/components/base/BaseCard.vue'
import SectionHeading from '@/components/base/SectionHeading.vue'
import { useHomeList } from '@/composables/home/useHomeList'

const { t } = useI18n()
const items = useHomeList('home.process.items')

const pad = (i) => String(i + 1).padStart(2, '0')
</script>

<style scoped>
.process__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--ms-gap-grid);
}

.process__grid > li {
  min-width: 0;
}

.process__card {
  padding: var(--ms-card-pad);
  display: flex;
  flex-direction: column;
  gap: var(--ms-space-2);
  height: 100%;
}

.process__title {
  margin-top: var(--ms-space-1);
}

.process__text {
  font-family: var(--font-ar-body);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--ms-text-muted);
}

html[dir='ltr'] .process__text {
  font-family: var(--font-en);
  font-size: var(--fs-body-en);
  line-height: var(--lh-body-en);
}

@media (max-width: 1024px) {
  .process__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .process__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
