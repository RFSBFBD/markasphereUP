<template>
  <section class="work ms-section">
    <div class="container">
      <SectionHeading class="reveal" :title="t('home.work.title')">
        <template #aside>
          <RouterLink class="ms-link" to="/portfolio">
            <span>{{ t('home.work.all') }}</span>
            <svg
              class="work__arrow"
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
        </template>
      </SectionHeading>

      <div class="work__plate reveal" aria-hidden="true">
        <img
          :src="plate"
          alt=""
          width="1600"
          height="420"
          loading="lazy"
          decoding="async"
        />
      </div>

      <ul class="work__list reveal--stagger">
        <li
          v-for="(item, i) in items"
          :key="i"
          class="work__row"
        >
          <span class="ms-index work__no">{{ pad(i) }}</span>

          <div class="work__main">
            <BaseBadge class="work__badge">{{ item.category }}</BaseBadge>
            <h3 class="ms-h3 work__title">{{ item.title }}</h3>
          </div>

          <p class="work__text">{{ item.text }}</p>

          <RouterLink class="work__cta" to="/portfolio">
            <span>{{ t('home.work.cardCta') }}</span>
            <svg
              class="work__arrow"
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
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import BaseBadge from '@/components/base/BaseBadge.vue'
import SectionHeading from '@/components/base/SectionHeading.vue'
import { useHomeList } from '@/composables/home/useHomeList'

const { t } = useI18n()
const items = useHomeList('home.work.items')

const pad = (i) => String(i + 1).padStart(2, '0')

/** The section's plate: the structure composition, drawn from the tokens. */
const plate = `${import.meta.env.BASE_URL}visuals/work-structure.svg`
</script>

<style scoped>
.work {
  border-top: 1px solid var(--ms-border);
}

.work__arrow {
  flex: none;
  transition: transform var(--ms-dur-hover) var(--ms-ease);
}

/* The section plate: one hairline composition that frames the list. */
.work__plate {
  margin-bottom: var(--ms-space-6);
  /* The plate keeps the composition's own 16:3 ratio, so it is never cropped. */
  aspect-ratio: 16 / 3;
  overflow: hidden;
  border: 1px solid var(--ms-border);
  border-radius: var(--ms-radius-card);
  background: var(--ms-ivory);
}

.work__plate img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 640px) {
  .work__plate {
    aspect-ratio: 5 / 2;
  }
}

[dir='rtl'] .work__arrow {
  transform: scaleX(-1);
}

.work__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.work__row {
  display: grid;
  grid-template-columns: var(--ms-space-7) minmax(0, 1fr) minmax(0, 1.25fr) auto;
  gap: var(--ms-space-5);
  align-items: start;
  padding-block: var(--ms-space-5);
  border-top: 1px solid var(--ms-border);
  transition: background-color var(--ms-dur-state) var(--ms-ease);
}

.work__row:last-child {
  border-bottom: 1px solid var(--ms-border);
}

.work__row:hover {
  background: var(--ms-hover-ink);
}

.work__no {
  padding-top: var(--ms-space-1);
}

.work__main {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ms-space-2);
}

.work__title {
  max-width: 22ch;
}

.work__text {
  font-family: var(--font-ar-body);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--ms-text-muted);
  max-width: 48ch;
}

html[dir='ltr'] .work__text {
  font-family: var(--font-en);
  font-size: var(--fs-body-en);
  line-height: var(--lh-body-en);
}

.work__cta {
  display: inline-flex;
  align-items: center;
  gap: var(--ms-space-1);
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  font-weight: var(--weight-medium);
  color: var(--ms-action);
  white-space: nowrap;
  padding-top: var(--ms-space-1);
}

html[dir='ltr'] .work__cta {
  font-family: var(--font-en);
}

.work__cta:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.work__cta:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  border-radius: 2px;
}

.work__cta:hover .work__arrow {
  transform: translateX(3px);
}

[dir='rtl'] .work__cta:hover .work__arrow {
  transform: scaleX(-1) translateX(3px);
}

@media (max-width: 900px) {
  .work__row {
    grid-template-columns: var(--ms-space-6) minmax(0, 1fr);
    gap: var(--ms-space-3);
  }

  .work__text {
    grid-column: 2;
  }

  .work__cta {
    grid-column: 2;
    padding-top: var(--ms-space-2);
  }
}
</style>
