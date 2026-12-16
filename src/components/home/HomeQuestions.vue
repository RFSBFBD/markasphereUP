<template>
  <section id="questions" class="questions ms-section">
    <div class="container questions__grid reveal">
      <h2 class="ms-h2 questions__title">{{ t('home.questions.title') }}</h2>

      <div class="questions__list">
        <details
          v-for="(item, i) in items"
          :key="i"
          class="questions__item"
          :open="i === 0"
        >
          <summary class="questions__summary">
            <span class="questions__q">{{ item.q }}</span>
            <span class="questions__mark" aria-hidden="true"></span>
          </summary>
          <p class="questions__a">{{ item.a }}</p>
        </details>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useHomeList } from '@/composables/home/useHomeList'

const { t } = useI18n()
const items = useHomeList('home.questions.items')
</script>

<style scoped>
.questions {
  border-top: 1px solid var(--ms-border);
}

.questions__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: var(--ms-gap-columns);
  align-items: start;
}

.questions__title {
  max-width: 18ch;
}

.questions__list {
  border-top: 1px solid var(--ms-border);
}

.questions__item {
  border-bottom: 1px solid var(--ms-border);
}

.questions__summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ms-space-5);
  padding-block: var(--ms-space-5);
  cursor: pointer;
  list-style: none;
  transition: color var(--ms-dur-hover) var(--ms-ease);
}

.questions__summary::-webkit-details-marker {
  display: none;
}

.questions__summary:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  border-radius: 2px;
}

.questions__summary:hover .questions__q {
  color: var(--ms-action);
}

.questions__q {
  font-family: var(--font-ar-heading-long);
  font-size: var(--fs-h3);
  font-weight: var(--weight-semibold);
  line-height: var(--lh-h3);
  color: var(--ms-midnight);
  transition: color var(--ms-dur-hover) var(--ms-ease);
}

html[dir='ltr'] .questions__q {
  font-family: var(--font-en);
  line-height: var(--lh-h3-en);
  letter-spacing: var(--ls-heading-en);
}

.questions__mark {
  position: relative;
  flex: none;
  width: 14px;
  height: 14px;
  color: var(--ms-text-faint);
}

.questions__mark::before,
.questions__mark::after {
  content: '';
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 0;
  width: 14px;
  height: 1px;
  background: currentColor;
  transition: transform var(--ms-dur-state) var(--ms-ease),
    opacity var(--ms-dur-state) var(--ms-ease);
}

.questions__mark::after {
  transform: rotate(90deg);
}

.questions__item[open] .questions__mark::after {
  transform: rotate(0deg);
  opacity: 0;
}

.questions__a {
  font-family: var(--font-ar-body);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--ms-text-muted);
  max-width: 62ch;
  padding-bottom: var(--ms-space-5);
}

html[dir='ltr'] .questions__a {
  font-family: var(--font-en);
  font-size: var(--fs-body-en);
  line-height: var(--lh-body-en);
}

@media (max-width: 900px) {
  .questions__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ms-space-5);
  }
}
</style>
