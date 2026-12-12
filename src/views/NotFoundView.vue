<template>
  <section class="not-found">
    <div class="container not-found__inner">
      <div class="not-found__body reveal--stagger">
        <p class="ms-eyebrow">
          <span class="ms-eyebrow__dot" aria-hidden="true"></span>
          {{ t('notFound.code') }}
        </p>

        <h1 class="not-found__title" data-split>{{ t('notFound.title') }}</h1>

        <p class="not-found__heading">{{ t('notFound.heading') }}</p>

        <p class="not-found__text">{{ t('notFound.text') }}</p>

        <div class="not-found__actions">
          <BaseButton variant="primary" to="/">{{ t('notFound.cta') }}</BaseButton>
        </div>

        <div class="not-found__links">
          <span class="not-found__links-label">{{ t('notFound.backLabel') }}</span>
          <RouterLink class="ms-link" to="/portfolio">{{ t('nav.portfolio') }}</RouterLink>
          <RouterLink class="ms-link" to="/services">{{ t('nav.services') }}</RouterLink>
          <RouterLink class="ms-link" to="/contact">{{ t('nav.contact') }}</RouterLink>
        </div>
      </div>

      <div class="not-found__plate reveal" aria-hidden="true">
        <img :src="orbit" alt="" width="1600" height="900" decoding="async" />
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import BaseButton from '@/components/base/BaseButton.vue'

const { t, locale } = useI18n()

/** The same orbit composition the hero uses: no second visual language. */
const orbit = `${import.meta.env.BASE_URL}visuals/hero-orbit.svg`

/**
 * The router sets the Arabic meta on navigation; this page knows the language,
 * so it sets the localised title and description itself.
 */
function applyMeta() {
  document.title = t('notFound.seoTitle')
  const description = document.querySelector('meta[name="description"]')
  if (description) description.setAttribute('content', t('notFound.seoDescription'))
}

onMounted(applyMeta)
watch(locale, applyMeta)
</script>

<style scoped>
.not-found {
  padding-top: calc(var(--ms-header-height) + var(--ms-space-8));
  padding-bottom: var(--ms-section-y);
  min-height: min(78vh, 820px);
  display: flex;
  align-items: center;
  background: var(--ms-ivory);
}

.not-found__inner {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: var(--ms-gap-columns);
  align-items: center;
}

.not-found__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ms-space-4);
}

.not-found__title {
  font-family: var(--font-ar-heading);
  font-weight: var(--weight-semibold);
  font-size: var(--fs-h1);
  line-height: var(--lh-h1);
  color: var(--ms-midnight);
  text-wrap: balance;
}

html[dir='ltr'] .not-found__title {
  font-family: var(--font-en);
  font-size: var(--fs-h1-en);
  line-height: var(--lh-h1-en);
  letter-spacing: var(--ls-heading-en);
}

.not-found__heading {
  font-family: var(--font-ar-heading-long);
  font-weight: var(--weight-medium);
  font-size: var(--fs-h2);
  line-height: var(--lh-h2);
  color: var(--ms-text-muted);
  max-width: 30ch;
  text-wrap: balance;
}

html[dir='ltr'] .not-found__heading {
  font-family: var(--font-en);
  line-height: var(--lh-h2-en);
  letter-spacing: var(--ls-heading-en);
  max-width: 34ch;
}

.not-found__text {
  font-family: var(--font-ar-body);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--ms-text-muted);
  max-width: 46ch;
  text-wrap: pretty;
}

html[dir='ltr'] .not-found__text {
  font-family: var(--font-en);
  font-size: var(--fs-body-en);
  line-height: var(--lh-body-en);
}

.not-found__actions {
  margin-top: var(--ms-space-3);
}

.not-found__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ms-space-2) var(--ms-space-5);
  padding-top: var(--ms-space-5);
  border-top: 1px solid var(--ms-border);
  width: 100%;
}

.not-found__links-label {
  font-family: var(--font-ar-body);
  font-size: var(--fs-caption);
  color: var(--ms-text-faint);
}

html[dir='ltr'] .not-found__links-label {
  font-family: var(--font-en);
  text-transform: uppercase;
  letter-spacing: var(--ls-eyebrow);
}

/* The one dark surface on the page: the composition, held in a panel. */
.not-found__plate {
  height: clamp(280px, 34vw, 420px);
  overflow: hidden;
  border-radius: var(--ms-radius-card);
  background: var(--ms-midnight);
}

.not-found__plate img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 900px) {
  .not-found__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ms-space-7);
  }

  .not-found__plate {
    height: 220px;
  }
}
</style>
