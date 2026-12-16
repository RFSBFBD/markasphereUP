<template>
  <section class="hero">
    <div class="hero__grid" aria-hidden="true"></div>

    <img
      class="hero__visual"
      :src="orbit"
      alt=""
      width="1600"
      height="900"
      decoding="async"
      aria-hidden="true"
    />

    <div class="container hero__inner">
      <div class="hero__top">
        <p class="ms-eyebrow ms-eyebrow--on-dark" data-hero-item>
          <span class="ms-eyebrow__dot" aria-hidden="true"></span>
          {{ t('home.hero.eyebrow') }}
        </p>

        <h1 class="hero__title">
          <span class="hero__line" data-hero-item data-split>{{ t('home.hero.line1') }}</span>{{ ' ' }}<span
            class="hero__line"
            data-hero-item
            data-split
          >{{ t('home.hero.line2') }}</span>
        </h1>
      </div>

      <div class="hero__foot">
        <p class="hero__intro" data-hero-item>{{ t('home.hero.intro') }}</p>
        <BaseButton class="hero__cta" variant="accent" to="/contact" data-hero-item>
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

/** The hero composition: the brand's orbit, drawn from the identity tokens. */
const orbit = `${import.meta.env.BASE_URL}visuals/hero-orbit.svg`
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
  z-index: -2;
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

/* The orbit composition sits on the far side of the headline, masked so it
   never reads as a pasted rectangle. */
.hero__visual {
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  z-index: -1;
  width: min(58%, 920px);
  height: 100%;
  object-fit: cover;
  object-position: center;
  opacity: 0.9;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(115% 115% at 52% 42%, #000 42%, transparent 76%);
  mask-image: radial-gradient(115% 115% at 52% 42%, #000 42%, transparent 76%);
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
  text-wrap: balance;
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
  text-wrap: pretty;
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

@media (max-width: 1100px) {
  .hero__visual {
    width: 70%;
    opacity: 0.55;
  }
}

@media (max-width: 900px) {
  .hero {
    min-height: auto;
    padding-top: calc(var(--ms-header-height) + var(--ms-space-7));
  }

  .hero__visual {
    width: 100%;
    inset-block: auto 0;
    height: 62%;
    opacity: 0.4;
    -webkit-mask-image: radial-gradient(120% 120% at 50% 100%, #000 35%, transparent 75%);
    mask-image: radial-gradient(120% 120% at 50% 100%, #000 35%, transparent 75%);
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
