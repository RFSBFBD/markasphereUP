<template>
  <div class="home">
    <HomeHero />
    <HomeProcess />
    <HomeIntro />
    <HomeServices />
    <HomeQuestions />
    <HomePrinciples />
    <HomeSelectedWork />
    <HomeMarquee />
    <HomeInsights />
    <HomeSectors />
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import HomeHero from '@/components/home/HomeHero.vue'
import HomeProcess from '@/components/home/HomeProcess.vue'
import HomeIntro from '@/components/home/HomeIntro.vue'
import HomeServices from '@/components/home/HomeServices.vue'
import HomeQuestions from '@/components/home/HomeQuestions.vue'
import HomePrinciples from '@/components/home/HomePrinciples.vue'
import HomeSelectedWork from '@/components/home/HomeSelectedWork.vue'
import HomeMarquee from '@/components/home/HomeMarquee.vue'
import HomeInsights from '@/components/home/HomeInsights.vue'
import HomeSectors from '@/components/home/HomeSectors.vue'

let observer = null

onMounted(() => {
  const targets = document.querySelectorAll('.home .reveal, .home .reveal--stagger')
  if (!targets.length) return

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'))
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.05 }
  )

  targets.forEach((el) => observer.observe(el))
})

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>

<style scoped>
.home {
  background: var(--ms-ivory);
}
</style>
