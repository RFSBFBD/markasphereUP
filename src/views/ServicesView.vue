<template>
  <div class="services-page">
    <PageHero
      :tag="t('pageHero.services.tag')"
      :title="t('pageHero.services.title')"
      :description="t('pageHero.services.desc')"
    />

    <ServicesSection />
    <Section4 />
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import PageHero from '@/components/base/PageHero.vue'
import ServicesSection from '@/components/sections/ServicesSection.vue'
import Section4 from '@/components/sections/Section4.vue'

const { t } = useI18n()
</script>

<style scoped>









</style>
