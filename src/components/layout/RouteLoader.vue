<template>
  <div class="route-loader" :class="{ 'is-active': active }" aria-hidden="true">
    <div class="route-loader__inner">
      <span class="route-loader__mark">M</span>
      <span class="route-loader__track">
        <span class="route-loader__bar"></span>
      </span>
    </div>
  </div>
</template>

<script setup>
import { useRouteLoader } from '@/composables/utils/routeLoader'

const { active } = useRouteLoader()
</script>

<style scoped>
.route-loader {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  background: var(--ms-ivory);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 160ms var(--ms-ease), visibility 160ms var(--ms-ease);
}

.route-loader.is-active {
  opacity: 1;
  visibility: visible;
}

.route-loader__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ms-space-4);
}

.route-loader__mark {
  font-family: var(--font-en);
  font-size: 26px;
  font-weight: var(--weight-semibold);
  line-height: 1;
  letter-spacing: -0.02em;
  color: var(--ms-midnight);
}

.route-loader__track {
  display: block;
  width: 132px;
  height: 2px;
  overflow: hidden;
  border-radius: 2px;
  background: var(--ms-silver);
}

.route-loader__bar {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--ms-midnight);
  transform: scaleX(0);
  transform-origin: left center;
}

html[dir='rtl'] .route-loader__bar {
  transform-origin: right center;
}

.route-loader.is-active .route-loader__bar {
  animation: routeLoaderBar 380ms var(--ms-ease) forwards;
}

@keyframes routeLoaderBar {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .route-loader__bar {
    transform: scaleX(1);
  }

  .route-loader.is-active .route-loader__bar {
    animation: none;
  }
}
</style>
