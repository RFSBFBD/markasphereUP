<template>
  <section class="insights ms-section">
    <div class="container">
      <SectionHeading class="reveal" :title="t('home.insights.title')" />

      <div class="insights__plate reveal" aria-hidden="true">
        <img
          :src="plate"
          alt=""
          width="1600"
          height="420"
          loading="lazy"
          decoding="async"
        />
      </div>

      <ul class="insights__grid reveal--stagger">
        <li v-for="(item, i) in items" :key="i">
          <BaseCard class="insights__card" hoverable tag="article">
            <RouterLink class="insights__link" to="/blog">
              <h3 class="ms-h3 insights__h">{{ item.title }}</h3>
              <span class="insights__meta">{{ t('home.insights.author') }}</span>
              <span class="insights__cta">
                <span>{{ t('home.insights.cardCta') }}</span>
                <svg
                  class="insights__arrow"
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 7h9M7.5 3.5 11 7l-3.5 3.5"
                    stroke="currentColor"
                    stroke-width="1.4"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
            </RouterLink>
          </BaseCard>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import BaseCard from '@/components/base/BaseCard.vue'
import SectionHeading from '@/components/base/SectionHeading.vue'
import { useHomeList } from '@/composables/home/useHomeList'

const { t } = useI18n()
const items = useHomeList('home.insights.items')

/** The section's plate: the signal composition, drawn from the tokens. */
const plate = `${import.meta.env.BASE_URL}visuals/insights-signal.svg`
</script>

<style scoped>
.insights {
  border-top: 1px solid var(--ms-border);
}

.insights__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--ms-gap-grid);
}

.insights__grid > li {
  min-width: 0;
  display: flex;
}

.insights__card {
  width: 100%;
}

/* The section plate: one hairline composition above the cards. */
.insights__plate {
  margin-bottom: var(--ms-space-6);
  /* The plate keeps the composition's own 16:3 ratio, so it is never cropped. */
  aspect-ratio: 16 / 3;
  overflow: hidden;
  border: 1px solid var(--ms-border);
  border-radius: var(--ms-radius-card);
  background: var(--ms-ivory);
}

.insights__plate img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 640px) {
  .insights__plate {
    aspect-ratio: 5 / 2;
  }
}

.insights__link {
  display: flex;
  flex-direction: column;
  gap: var(--ms-space-2);
  height: 100%;
  padding: var(--ms-card-pad);
  color: inherit;
}

.insights__link:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  border-radius: var(--ms-radius-card);
}

.insights__h {
  max-width: 26ch;
}

.insights__meta {
  font-family: var(--font-ar-body);
  font-size: var(--fs-caption);
  color: var(--ms-text-faint);
}

html[dir='ltr'] .insights__meta {
  font-family: var(--font-en);
}

.insights__cta {
  margin-top: auto;
  padding-top: var(--ms-space-5);
  display: inline-flex;
  align-items: center;
  gap: var(--ms-space-1);
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  font-weight: var(--weight-medium);
  color: var(--ms-action);
}

html[dir='ltr'] .insights__cta {
  font-family: var(--font-en);
}

.insights__arrow {
  flex: none;
  transition: transform var(--ms-dur-hover) var(--ms-ease);
}

[dir='rtl'] .insights__arrow {
  transform: scaleX(-1);
}

.insights__link:hover .insights__cta {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.insights__link:hover .insights__arrow {
  transform: translateX(3px);
}

[dir='rtl'] .insights__link:hover .insights__arrow {
  transform: scaleX(-1) translateX(3px);
}

@media (max-width: 900px) {
  .insights__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
