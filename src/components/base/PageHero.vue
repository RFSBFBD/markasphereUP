<template>
  <section class="page-hero">
    <div class="page-hero__grid" aria-hidden="true"></div>

    <div class="container page-hero__inner">
      <p class="ms-eyebrow ms-eyebrow--on-dark" data-hero-item>
        <span class="ms-eyebrow__dot" aria-hidden="true"></span>
        {{ tag }}
      </p>

      <h1 class="page-hero__title" data-hero-item data-split>{{ title }}</h1>

      <p v-if="description" class="page-hero__desc" data-hero-item>
        {{ description }}
      </p>

      <slot />
    </div>
  </section>
</template>

<script setup>
/**
 * The inner-page hero.
 *
 * Same surface and the same rhythm as the home hero — Executive Midnight, the
 * architectural hairline grid, one accent dot — but compact, because an inner
 * page opens with a title, not with a pitch. The title reveals word by word
 * through the shared reveal system (`data-split`).
 */
defineProps({
  tag: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, default: '' }
})
</script>

<style scoped>
.page-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--ms-gradient-hero);
  color: var(--ms-text-on-dark);
  padding-top: calc(var(--ms-header-height) + var(--ms-space-8));
  padding-bottom: var(--ms-space-8);
}

.page-hero__grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: linear-gradient(to right, var(--ms-border-on-dark) 1px, transparent 1px);
  background-size: 25% 100%;
  opacity: 0.4;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 92%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 92%);
}

.page-hero__inner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ms-space-4);
}

.page-hero__title {
  font-family: var(--font-ar-heading);
  font-weight: var(--weight-semibold);
  font-size: var(--fs-h1);
  line-height: var(--lh-h1);
  color: var(--ms-text-on-dark);
  text-wrap: balance;
}

html[dir='ltr'] .page-hero__title {
  font-family: var(--font-en);
  font-size: var(--fs-h1-en);
  line-height: var(--lh-h1-en);
  letter-spacing: var(--ls-heading-en);
}

.page-hero__desc {
  font-family: var(--font-ar-body);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--ms-text-on-dark-muted);
  max-width: 52ch;
  text-wrap: pretty;
}

html[dir='ltr'] .page-hero__desc {
  font-family: var(--font-en);
  font-size: var(--fs-body-en);
  line-height: var(--lh-body-en);
  max-width: 62ch;
}

@media (max-width: 900px) {
  .page-hero {
    padding-top: calc(var(--ms-header-height) + var(--ms-space-7));
    padding-bottom: var(--ms-space-7);
  }
}
</style>
