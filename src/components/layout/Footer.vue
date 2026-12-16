<template>
  <footer class="footer">
    <div class="container">
      <div class="footer__top">
        <div class="footer__brand">
          <RouterLink to="/" class="footer__logo">MarkaSphere</RouterLink>
          <p class="footer__description">{{ t('footer.description') }}</p>
          <p class="footer__tagline">{{ t('footer.tagline') }}</p>

          <div class="footer__socials" role="list" aria-label="Social media links">
            <a
              v-for="item in socialLinks"
              :key="item.key"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              class="footer__social"
              :aria-label="item.label"
              role="listitem"
            >
              <svg v-if="item.key === 'facebook'" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              <svg v-else-if="item.key === 'instagram'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              <svg v-else-if="item.key === 'linkedin'" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
              <span v-else-if="item.key === 'behance'" class="footer__social-text">Be</span>
              <svg v-else-if="item.key === 'x'" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              <svg v-else-if="item.key === 'tiktok'" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78 2.92 2.92 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.57 6.33 6.33 0 0 0 9.37 22a6.33 6.33 0 0 0 6.38-6.22V9.4a8.16 8.16 0 0 0 3.84.96V7.01a4.84 4.84 0 0 1-2-.32z"/></svg>
              <svg v-else-if="item.key === 'youtube'" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.5v-7l6.4 3.5z"/></svg>
            </a>
          </div>
        </div>

        <div class="footer__col">
          <h2 class="footer__col-title">{{ t('footer.links') }}</h2>
          <nav class="footer__nav" aria-label="Footer navigation">
            <RouterLink v-for="item in navigation" :key="item.path" :to="item.path" class="footer__link">
              {{ item.label }}
            </RouterLink>
            <RouterLink :to="{ path: '/', hash: '#questions' }" class="footer__link">
              {{ t('footer.faq') }}
            </RouterLink>
          </nav>
        </div>

        <div class="footer__col">
          <h2 class="footer__col-title">{{ t('footer.contact') }}</h2>
          <p class="footer__enquiries">{{ t('footer.enquiries') }}</p>

          <ul class="footer__contact">
            <li class="footer__contact-row">
              <svg class="footer__contact-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>
              <a :href="`mailto:${EMAIL}`" class="footer__link">{{ EMAIL }}</a>
            </li>
            <li class="footer__contact-row">
              <svg class="footer__contact-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <a :href="`tel:${phoneHref}`" class="footer__link footer__link--ltr" dir="ltr">{{ t('footer.phone') }}</a>
            </li>
            <li class="footer__contact-row">
              <svg class="footer__contact-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span class="footer__link">{{ t('footer.location') }}</span>
            </li>
          </ul>
        </div>

        <div class="footer__cta">
          <h2 class="footer__cta-title">{{ t('footer.ctaTitle') }}</h2>
          <p class="footer__cta-text">{{ t('footer.ctaText') }}</p>
          <BaseButton variant="on-dark" to="/contact">{{ t('header.startProject') }}</BaseButton>
        </div>
      </div>

      <div class="footer__bottom">
        <p class="footer__copy">
          &copy; {{ currentYear }} {{ locale === 'ar' ? 'ماركاسفير.' : 'MarkaSphere.' }} {{ t('footer.rights') }}
        </p>
        <p class="footer__mark">MarkaSphere</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import BaseButton from '@/components/base/BaseButton.vue'
import { navigation as navData } from '@/data/navigation'

const { t, locale } = useI18n()

const currentYear = new Date().getFullYear()
const EMAIL = 'markasphere@gmail.com'

function navKey(path) {
  return path === '/' ? 'home' : path.replace('/', '')
}

const navigation = computed(() =>
  navData.map((item) => ({ path: item.path, label: t(`nav.${navKey(item.path)}`) }))
)

const phoneHref = computed(() => t('footer.phone').replace(/\s/g, ''))

const socialLinks = [
  { key: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/markasphere/' },
  { key: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/markasphere' },
  { key: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/markasphere' },
  { key: 'behance', label: 'Behance', url: 'https://www.behance.net/markasphere' },
  { key: 'x', label: 'X', url: 'https://x.com/markasphere' },
  { key: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@markasphere' },
  { key: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@markasphere' }
]
</script>

<style scoped>
.footer {
  background: var(--ms-midnight);
  color: var(--ms-text-on-dark-muted);
  padding-block: var(--ms-section-y) var(--ms-space-6);
}

.footer__top {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 0.8fr) minmax(0, 1fr) minmax(0, 1.1fr);
  gap: var(--ms-gap-columns);
  padding-bottom: var(--ms-space-7);
  border-bottom: 1px solid var(--ms-border-on-dark);
}

.footer__logo {
  display: inline-block;
  font-family: var(--font-en);
  font-size: 22px;
  font-weight: var(--weight-semibold);
  color: var(--ms-text-on-dark);
  letter-spacing: -0.01em;
}

.footer__description {
  margin-top: var(--ms-space-4);
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  line-height: var(--lh-body);
  color: var(--ms-text-on-dark-muted);
  max-width: 38ch;
}

html[dir='ltr'] .footer__description {
  font-family: var(--font-en);
  line-height: var(--lh-body-en);
}

.footer__tagline {
  margin-top: var(--ms-space-3);
  font-family: var(--font-ar-heading-long);
  font-size: var(--fs-small);
  font-weight: var(--weight-medium);
  color: var(--ms-text-on-dark);
}

html[dir='ltr'] .footer__tagline {
  font-family: var(--font-en);
}

.footer__socials {
  display: flex;
  align-items: center;
  gap: var(--ms-space-2);
  margin-top: var(--ms-space-5);
}

.footer__social {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--ms-border-on-dark);
  color: var(--ms-text-on-dark-muted);
  transition: color var(--ms-dur-hover) var(--ms-ease),
    border-color var(--ms-dur-hover) var(--ms-ease),
    background-color var(--ms-dur-hover) var(--ms-ease);
}

.footer__social:hover {
  color: var(--ms-midnight);
  background: var(--ms-ivory);
  border-color: var(--ms-ivory);
}

.footer__social:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.footer__social-text {
  font-family: var(--font-en);
  font-size: 12px;
  font-weight: var(--weight-semibold);
}

.footer__col-title {
  font-family: var(--font-ar-body);
  font-size: var(--fs-caption);
  font-weight: var(--weight-medium);
  color: var(--ms-text-on-dark-faint);
  letter-spacing: 0;
  margin-bottom: var(--ms-space-4);
}

html[dir='ltr'] .footer__col-title {
  font-family: var(--font-en);
  text-transform: uppercase;
  letter-spacing: var(--ls-eyebrow);
}

.footer__nav {
  display: flex;
  flex-direction: column;
  gap: var(--ms-space-2);
}

.footer__link {
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  line-height: var(--lh-body);
  color: var(--ms-text-on-dark-muted);
  transition: color var(--ms-dur-hover) var(--ms-ease);
}

html[dir='ltr'] .footer__link {
  font-family: var(--font-en);
}

.footer__link:hover {
  color: var(--ms-text-on-dark);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.footer__link:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  border-radius: 2px;
}

.footer__link--ltr {
  direction: ltr;
  unicode-bidi: isolate;
  text-align: start;
}

.footer__enquiries {
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  line-height: var(--lh-body);
  color: var(--ms-text-on-dark-faint);
  margin-bottom: var(--ms-space-4);
}

html[dir='ltr'] .footer__enquiries {
  font-family: var(--font-en);
}

/* Contact rows share one icon column so every line starts on the same axis */
.footer__contact {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr);
  column-gap: var(--ms-space-3);
  row-gap: var(--ms-space-2);
  align-items: baseline;
}

.footer__contact-row {
  display: contents;
}

.footer__contact-icon {
  align-self: center;
  color: var(--ms-text-on-dark-faint);
}

.footer__cta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ms-space-3);
}

.footer__cta-title {
  font-family: var(--font-ar-heading-long);
  font-size: var(--fs-h3);
  font-weight: var(--weight-semibold);
  color: var(--ms-text-on-dark);
  line-height: var(--lh-h3);
}

html[dir='ltr'] .footer__cta-title {
  font-family: var(--font-en);
  line-height: var(--lh-h3-en);
}

.footer__cta-text {
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  line-height: var(--lh-body);
  color: var(--ms-text-on-dark-muted);
  max-width: 34ch;
}

html[dir='ltr'] .footer__cta-text {
  font-family: var(--font-en);
  line-height: var(--lh-body-en);
}

.footer__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ms-space-4);
  padding-top: var(--ms-space-5);
}

.footer__copy {
  font-family: var(--font-ar-body);
  font-size: var(--fs-caption);
  color: var(--ms-text-on-dark-faint);
}

html[dir='ltr'] .footer__copy {
  font-family: var(--font-en);
}

.footer__mark {
  font-family: var(--font-en);
  font-size: var(--fs-caption);
  color: var(--ms-text-on-dark-faint);
}

@media (max-width: 1024px) {
  .footer__top {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    row-gap: var(--ms-space-7);
  }
}

@media (max-width: 640px) {
  .footer__top {
    grid-template-columns: minmax(0, 1fr);
    row-gap: var(--ms-space-6);
  }
}
</style>
