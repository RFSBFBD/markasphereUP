<template>
  <section class="principles ms-section">
    <div class="container">
      <SectionHeading class="reveal" :title="t('home.principles.title')" />

      <ul class="principles__grid reveal--stagger">
        <li
          v-for="(item, i) in items"
          :key="i"
          class="principles__cell"
        >
          <span class="ms-index">{{ pad(i) }}</span>
          <h3 class="ms-h3 principles__h">{{ item.title }}</h3>
          <p class="principles__text">{{ item.text }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import SectionHeading from '@/components/base/SectionHeading.vue'
import { useHomeList } from '@/composables/home/useHomeList'

const { t } = useI18n()
const items = useHomeList('home.principles.items')

const pad = (i) => String(i + 1).padStart(2, '0')
</script>

<style scoped>
.principles {
  border-top: 1px solid var(--ms-border);
}

.principles__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: var(--ms-gap-columns);
}

.principles__cell {
  display: flex;
  flex-direction: column;
  gap: var(--ms-space-2);
  padding-block: var(--ms-space-5);
  border-top: 1px solid var(--ms-border);
}

.principles__h {
  margin-top: var(--ms-space-1);
}

.principles__text {
  font-family: var(--font-ar-body);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--ms-text-muted);
}

html[dir='ltr'] .principles__text {
  font-family: var(--font-en);
  font-size: var(--fs-body-en);
  line-height: var(--lh-body-en);
}

@media (max-width: 900px) {
  .principles__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .principles__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
