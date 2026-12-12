<template>
  <section class="insights ms-section">
    <div class="container">
      <SectionHeading class="reveal" :title="t('home.insights.title')" />

      <ul class="insights__grid reveal--stagger">
        <li v-for="(item, i) in items" :key="i">
          <BaseCard class="insights__card" hoverable tag="article">
            <RouterLink class="insights__link" :to="item.to || '/blog'">
              <span class="insights__visual">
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

              <div class="insights__body">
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
              </div>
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
import { useHomeArticles } from '@/composables/home/useHomeFeed'

const { t } = useI18n()
const items = useHomeArticles()

/**
 * One composition per article, in the order the content file lists them:
 * the decision, the readiness check, the website-or-app fork. Abstract marks
 * drawn from the tokens — no photograph, nothing that imitates a real article.
 */
const VISUALS = ['insight-decision', 'insight-check', 'insight-fork']
const visual = (i) => `${import.meta.env.BASE_URL}visuals/${VISUALS[i % VISUALS.length]}.svg`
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
  overflow: hidden;
}

.insights__link {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: inherit;
}

.insights__visual {
  display: block;
  aspect-ratio: 8 / 5;
  overflow: hidden;
  background: var(--ms-ivory);
  border-bottom: 1px solid var(--ms-border);
}

.insights__visual img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--ms-dur-state) var(--ms-ease);
}

.insights__link:hover .insights__visual img,
.insights__link:focus-visible .insights__visual img {
  transform: scale(1.02);
}

.insights__body {
  display: flex;
  flex-direction: column;
  gap: var(--ms-space-2);
  flex: 1;
  padding: var(--ms-card-pad);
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
