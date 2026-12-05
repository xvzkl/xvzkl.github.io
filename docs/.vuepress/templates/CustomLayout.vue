<script setup lang="ts">
import { Layout as DefaultLayout, useData } from 'vuepress-theme-plume/client'
import SiteSign from './SiteSign.vue'

const { theme } = useData()
</script>

<template>
  <DefaultLayout>
    <template #footer-content>
      <SiteSign />
      <div class="footer-default-container">
        <div
          v-if="theme.footer?.message"
          class="footer-default-text"
          v-html="theme.footer.message"
        />
        <div
          v-if="theme.footer?.copyright"
          class="footer-default-text"
          v-html="theme.footer.copyright"
        />
      </div>
    </template>
  </DefaultLayout>
</template>

<style scoped>
.footer-default-container {
  max-width: var(--vp-layout-max-width, 1152px);
  margin: 0 auto;
  text-align: center;
}

.footer-default-text {
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
  color: var(--vp-c-text-2, rgba(60, 60, 67, 0.78));
}

.footer-default-text :deep(a) {
  color: var(--vp-c-text-2, rgba(60, 60, 67, 0.78));
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
