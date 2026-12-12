<template>
  <section class="intro ms-section">
    <div class="container intro__grid reveal">
      <h2 class="ms-h2 intro__title">{{ t('home.intro.title') }}</h2>

      <div class="intro__body">
        <p class="ms-body">{{ t('home.intro.text') }}</p>
        <BaseButton variant="ghost" to="/about">
          {{ t('home.intro.cta') }}
        </BaseButton>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import BaseButton from '@/components/base/BaseButton.vue'

const { t } = useI18n()
</script>

<style scoped>
.intro {
  border-top: 1px solid var(--ms-border);
}

.intro__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: var(--ms-gap-columns);
  align-items: start;
}

.intro__title {
  max-width: 26ch;
}

.intro__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ms-space-5);
}

@media (max-width: 900px) {
  .intro__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ms-space-5);
  }
}
</style>
