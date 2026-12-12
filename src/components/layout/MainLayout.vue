<template>
  <div class="main-layout">
    <Header />
    <main>
      <RouterView />
    </main>
    <Footer />
    <WhatsAppFAB />
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
import WhatsAppFAB from '@/components/layout/WhatsAppFAB.vue'
</script>

<style scoped>
.main-layout {
  min-height: 100vh;
}
</style>
