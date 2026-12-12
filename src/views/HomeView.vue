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
</script>

<style scoped>
.home {
  background: var(--ms-ivory);
}
</style>
