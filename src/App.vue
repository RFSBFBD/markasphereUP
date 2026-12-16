<template>
  <div :dir="direction" :lang="locale">
    <RouteLoader />
    <MainLayout v-if="useMainLayout" />
    <router-view v-else />
  </div>
</template>

<script setup>
import { computed, watch, nextTick, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import MainLayout from '@/components/layout/MainLayout.vue'
import RouteLoader from '@/components/layout/RouteLoader.vue'
import { useCursor } from '@/composables/utils/useCursor'
import { initReveals, refreshReveals } from '@/composables/animations/reveal'

useCursor()

const route = useRoute()
const router = useRouter()
const { locale } = useI18n()

const useMainLayout = computed(() => {
  return route.meta?.layout !== 'bare'
})

const direction = computed(() => {
  return locale.value === 'en' ? 'ltr' : 'rtl'
})

/**
 * The reveal system is page-scoped: every navigation rebuilds it against the
 * new DOM, and the previous page's triggers are torn down first. It runs from
 * the router's afterEach hook (not from the route watcher) because that is the
 * moment the page component is guaranteed to exist, including lazy chunks.
 */
function startPageMotion() {
  if (route.meta?.layout === 'bare') return
  initReveals(document.querySelector('main'))
}

router.afterEach(async () => {
  await nextTick()
  startPageMotion()
})

onMounted(async () => {
  await nextTick()
  startPageMotion()
})

watch(
  direction,
  async () => {
    document.documentElement.dir = direction.value
    document.documentElement.lang = locale.value
    localStorage.setItem('locale', locale.value)
    await nextTick()
    // A language switch changes every line length, so the page is re-measured.
    refreshReveals()
  },
  { flush: 'post' }
)
</script>
