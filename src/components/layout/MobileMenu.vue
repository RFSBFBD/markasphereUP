<template>
  <Transition
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
  >
    <div v-if="isOpen" class="mobile-menu" @click.self="$emit('close')" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <div class="mobile-menu__panel">
        <nav class="mobile-menu__nav" aria-label="Mobile navigation">
          <RouterLink
            v-for="item in navigation"
            :key="item.path"
            :to="item.path"
            class="mobile-menu__link"
            @click="$emit('close')"
          >
            {{ item.label }}
          </RouterLink>
        </nav>

        <RouterLink to="/contact" class="mobile-menu__cta" @click="$emit('close')">
          {{ t('mobileMenu.cta') }}
        </RouterLink>

        <div class="mm-about">
          <h2 class="mm-about__title">{{ t('mobileMenu.heading') }}</h2>
          <p class="mm-about__copy">{{ t('mobileMenu.copy') }}</p>
          <p class="mm-about__label">{{ t('mobileMenu.contactHeading') }}</p>
          <ul class="mm-about__list">
            <li>{{ EMAIL }}</li>
            <li dir="ltr">{{ t('mobileMenu.phone') }}</li>
            <li>{{ t('mobileMenu.location') }}</li>
          </ul>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { useWhatsApp } from '@/composables/services/useWhatsApp'
import { MOTION } from '@/composables/animations/motion.config'
import { dirSign } from '@/composables/utils/direction'
import gsap from 'gsap'

const { t, locale } = useI18n()
const EMAIL = 'markasphere@gmail.com'
const router = useRouter()

const props = defineProps({
  isOpen: Boolean,
  navigation: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close'])

const { buildLink } = useWhatsApp()
const whatsappLink = buildLink('', locale.value)

const lockScroll = () => {
  const scrollY = window.scrollY
  document.body.style.overflow = 'hidden'
  document.body.style.position = 'fixed'
  document.body.style.top = `-${scrollY}px`
  document.body.style.width = '100%'
}

const unlockScroll = () => {
  const top = parseInt(document.body.style.top || '0') * -1
  document.body.style.overflow = ''
  document.body.style.position = ''
  document.body.style.top = ''
  document.body.style.width = ''
  window.scrollTo(0, top || 0)
}

watch(() => props.isOpen, (val) => {
  if (val) {
    lockScroll()
  } else {
    unlockScroll()
  }
})

watch(() => router.currentRoute.value.path, () => {
  if (props.isOpen) {
    emit('close')
  }
})

const onBeforeEnter = (el) => {
  const d = dirSign()
  gsap.set(el, { opacity: 0 })
  gsap.set(el.querySelector('.mobile-menu__panel'), { x: (100 * d) + '%' })
  gsap.set(el.querySelectorAll('.mobile-menu__link'), { opacity: 0, x: 20 * d })
}

const onEnter = (el, done) => {
  const tl = gsap.timeline({ onComplete: done })
  tl.to(el, { opacity: 1, duration: MOTION.button, ease: MOTION.ease.primary })
  tl.to(el.querySelector('.mobile-menu__panel'), { x: '0%', duration: MOTION.card * 0.6, ease: MOTION.ease.strong }, '-=0.1')
  tl.to(el.querySelectorAll('.mobile-menu__link'), { opacity: 1, x: 0, duration: MOTION.button, stagger: MOTION.staggerTight, ease: MOTION.ease.primary }, '-=0.25')
}

const onBeforeLeave = () => {}

const onLeave = (el, done) => {
  const d = dirSign()
  const tl = gsap.timeline({ onComplete: done })
  tl.to(el.querySelectorAll('.mobile-menu__link'), { opacity: 0, x: 20 * d, duration: MOTION.hover * 0.5, stagger: MOTION.staggerTight * 0.3, ease: MOTION.ease.inOut })
  tl.to(el.querySelector('.mobile-menu__panel'), { x: (100 * d) + '%', duration: MOTION.fast, ease: MOTION.ease.inOut }, '-=0.1')
  tl.to(el, { opacity: 0, duration: MOTION.hover * 0.6, ease: MOTION.ease.inOut }, '-=0.15')
}
</script>

<style scoped>
.mobile-menu {
  position: fixed;
  inset: 0;
  z-index: 400;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.mobile-menu__panel {
  position: absolute;
  top: 0;
  inset-inline-end: 0;
  width: min(320px, 85vw);
  height: 100%;
  background: var(--color-bg-alt);
  padding: calc(88px + var(--space-xl)) var(--space-xl) var(--space-xl);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.mobile-menu__nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.mobile-menu__link {
  position: relative;
  font-family: var(--font-ar-h3);
  font-size: var(--text-h3);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
  min-height: 48px;
  display: flex;
  align-items: center;
  padding-inline: var(--space-sm);
  padding-block: var(--space-xs);
  border-radius: var(--radius-sm);
  transition: color var(--duration-fast) var(--ease-primary),
              padding var(--duration-fast) var(--ease-primary),
              background var(--duration-fast) var(--ease-primary);
}

.mobile-menu__link:hover {
  color: var(--color-text);
  background: var(--color-accent-hover);
  padding-inline-start: var(--space-lg);
}

.mobile-menu__link.router-link-exact-active {
  color: var(--color-accent);
  background: var(--color-accent-hover);
  font-weight: var(--weight-semibold);
  padding-inline-start: var(--space-lg);
}

.mobile-menu__link.router-link-exact-active::after {
  content: '';
  position: absolute;
  inset-inline-end: 0;
  width: 3px;
  height: 24px;
  background: var(--color-accent);
  border-radius: 2px;
}

.mobile-menu__cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  height: 56px;
  border-radius: var(--radius-sm);
  background: var(--gradient-accent);
  color: #fff;
  font-family: var(--font-ar-body);
  font-size: var(--text-body);
  font-weight: var(--weight-medium);
  transition: transform var(--duration-normal) var(--ease-primary),
              box-shadow var(--duration-normal) var(--ease-primary);
}

.mobile-menu__cta:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-btn-accent-hover);
}

.mm-about {
  margin-top: var(--ms-space-6);
  padding-top: var(--ms-space-5);
  border-top: 1px solid var(--ms-border-on-dark);
}

.mm-about__title {
  font-family: var(--font-ar-heading-long);
  font-size: var(--fs-h3);
  font-weight: var(--weight-semibold);
  color: var(--ms-text-on-dark);
  margin-bottom: var(--ms-space-2);
}

.mm-about__copy {
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  line-height: var(--lh-body);
  color: var(--ms-text-on-dark-muted);
}

.mm-about__label {
  margin-top: var(--ms-space-4);
  font-size: var(--fs-caption);
  color: var(--ms-text-on-dark-faint);
}

.mm-about__list {
  list-style: none;
  margin: var(--ms-space-2) 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: var(--font-ar-body);
  font-size: var(--fs-small);
  color: var(--ms-text-on-dark-muted);
}
</style>
