<template>
  <section class="hero">
    <div class="hero__grid" aria-hidden="true"></div>

    <div class="container hero__inner">
      <div class="hero__top">
        <p class="ms-eyebrow ms-eyebrow--on-dark">
          <span class="ms-eyebrow__dot" aria-hidden="true"></span>
          {{ t('home.hero.eyebrow') }}
        </p>

        <h1 class="hero__title">
          <span class="hero__line">{{ t('home.hero.line1') }}</span>
          <span class="hero__line">{{ t('home.hero.line2') }}</span>
        </h1>
      </div>

      <div class="hero__foot">
        <p class="hero__intro">{{ t('home.hero.intro') }}</p>
        <BaseButton class="hero__cta" variant="accent" to="/contact">
          {{ t('home.hero.cta') }}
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
.hero {
  position: relative;
  isolation: isolate;
  background: var(--ms-gradient-hero);
  color: var(--ms-text-on-dark);
  padding-top: calc(var(--ms-header-height) + var(--ms-space-9));
  padding-bottom: var(--ms-space-7);
  min-height: min(88vh, 880px);
  display: flex;
  align-items: stretch;
  overflow: hidden;
}

/* Architectural hairline grid — structure instead of decoration */
.hero__grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: linear-gradient(
    to right,
    var(--ms-border-on-dark) 1px,
    transparent 1px
  );
  background-size: 25% 100%;
  opacity: 0.45;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 88%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 88%);
}

.hero__inner {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--ms-space-8);
  width: 100%;
}

.hero__title {
  margin-top: var(--ms-space-6);
  font-family: var(--font-ar-heading);
  font-weight: var(--weight-semibold);
  font-size: var(--fs-display);
  line-height: var(--lh-display-ar);
  color: var(--ms-text-on-dark);
  letter-spacing: 0;
  max-width: 24ch;
}

html[dir='ltr'] .hero__title {
  font-family: var(--font-en);
  font-size: var(--fs-display-en);
  line-height: var(--lh-display-en);
  letter-spacing: var(--ls-heading-en);
  max-width: 20ch;
}

.hero__line {
  display: block;
}

.hero__foot {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--ms-space-6);
  flex-wrap: wrap;
  border-top: 1px solid var(--ms-border-on-dark);
  padding-top: var(--ms-space-5);
}

.hero__intro {
  font-family: var(--font-ar-body);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--ms-text-on-dark-muted);
  max-width: 46ch;
}

html[dir='ltr'] .hero__intro {
  font-family: var(--font-en);
  font-size: var(--fs-body-en);
  line-height: var(--lh-body-en);
  max-width: 58ch;
}

.hero__cta {
  flex: none;
}

@media (max-width: 900px) {
  .hero {
    min-height: auto;
    padding-top: calc(var(--ms-header-height) + var(--ms-space-7));
  }

  .hero__foot {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ms-space-5);
  }
}

@media (max-width: 480px) {
  .hero__cta {
    align-self: stretch;
  }
}
</style>
