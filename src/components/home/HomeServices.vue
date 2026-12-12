<template>
  <section class="services ms-section">
    <div class="container">
      <SectionHeading class="reveal" :title="t('home.services.title')" />

      <ul class="services__grid reveal--stagger">
        <li v-for="(item, i) in items" :key="i">
          <BaseCard class="services__card" hoverable tag="article">
            <RouterLink class="services__link" to="/services">
              <span class="services__visual">
                <img
                  :src="visual(i)"
                  alt=""
                  width="800"
                  height="500"
                  loading="lazy"
                  decoding="async"
                  aria-hidden="true"
                />
              </span>

              <span class="services__body">
                <span class="ms-index">{{ pad(i) }}</span>
                <span class="ms-h3 services__title">{{ item.title }}</span>
                <span class="services__cta">
                  <span>{{ t('home.services.cardCta') }}</span>
                  <svg
                    class="services__arrow"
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
              </span>
            </RouterLink>
          </BaseCard>
        </li>
      </ul>

      <RouterLink class="ms-link services__all reveal" to="/services">
        <span>{{ t('home.services.all') }}</span>
        <svg
          class="services__arrow"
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
      </RouterLink>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import BaseCard from '@/components/base/BaseCard.vue'
import SectionHeading from '@/components/base/SectionHeading.vue'
import { useHomeList } from '@/composables/home/useHomeList'

const { t } = useI18n()
const items = useHomeList('home.services.items')

const pad = (i) => String(i + 1).padStart(2, '0')

/**
 * One composition per service, in the order the content file lists them:
 * identity, company profiles, web, mobile. Abstract marks — never a
 * photograph, never a stand-in for a real project.
 */
const VISUALS = ['svc-identity', 'svc-profile', 'svc-web', 'svc-mobile']
const visual = (i) => `${import.meta.env.BASE_URL}visuals/${VISUALS[i % VISUALS.length]}.svg`
</script>

<style scoped>
.services {
  border-top: 1px solid var(--ms-border);
}

.services__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--ms-gap-grid);
}

.services__grid > li {
  min-width: 0;
  display: flex;
}

.services__card {
  width: 100%;
  overflow: hidden;
}

.services__link {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: inherit;
}

.services__link:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  border-radius: var(--ms-radius-card);
}

.services__visual {
  display: block;
  aspect-ratio: 8 / 5;
  overflow: hidden;
  background: var(--ms-ivory);
  border-bottom: 1px solid var(--ms-border);
}

.services__visual img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--ms-dur-state) var(--ms-ease);
}

.services__link:hover .services__visual img,
.services__link:focus-visible .services__visual img {
  transform: scale(1.02);
}

.services__body {
  display: flex;
  flex-direction: column;
  gap: var(--ms-space-2);
  flex: 1;
  padding: var(--ms-card-pad);
}

.services__title {
  display: block;
  text-wrap: balance;
}

.services__cta {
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

html[dir='ltr'] .services__cta {
  font-family: var(--font-en);
}

.services__arrow {
  flex: none;
  transition: transform var(--ms-dur-hover) var(--ms-ease);
}

[dir='rtl'] .services__arrow {
  transform: scaleX(-1);
}

.services__link:hover .services__cta {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.services__link:hover .services__arrow {
  transform: translateX(3px);
}

[dir='rtl'] .services__link:hover .services__arrow {
  transform: scaleX(-1) translateX(3px);
}

.services__all {
  margin-top: var(--ms-space-6);
}

@media (max-width: 1024px) {
  .services__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .services__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
