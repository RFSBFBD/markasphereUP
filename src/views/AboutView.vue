<template>
  <div class="about-page">
    <PageHero
      :tag="t('pageHero.about.tag')"
      :title="t('pageHero.about.title')"
      :description="t('pageHero.about.desc')"
    />

    <Section2 />
    <Section4 />
    <Section5 />
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import PageHero from '@/components/base/PageHero.vue'
import Section2 from '@/components/sections/Section2.vue'
import Section4 from '@/components/sections/Section4.vue'
import Section5 from '@/components/sections/Section5.vue'

const { t } = useI18n()
</script>

<style scoped>









</style>
