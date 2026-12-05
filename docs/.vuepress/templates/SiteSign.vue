<script setup lang="ts">
import { computed } from 'vue'
import { useSiteLocaleData } from 'vuepress/client'

/**
 * 站点落款组件：左右渐变流动线 + 中间渐变流光文字 + 呼吸光晕。
 * 可独立放在布局插槽里使用，不依赖首页 hero 上下文。
 */
const site = useSiteLocaleData()

const taglineLines = computed(() => {
  const text = String(site.value.description || '').trim()
  if (!text)
    return [] as string[]
  const parts = text.split(/[，,、。；;]/).map(s => s.trim()).filter(Boolean)
  if (parts.length >= 4)
    return [parts.slice(0, 2).join('，'), parts.slice(2).join('，')]
  if (parts.length >= 2)
    return [parts[0], parts.slice(1).join('，')]
  return [text]
})

const signText = computed(() => taglineLines.value.join('，') || site.value.title || '')
</script>

<template>
  <section class="site-sign">
    <span class="site-sign-rule"></span>
    <p class="site-sign-text">{{ signText }}</p>
    <span class="site-sign-rule site-sign-rule-right"></span>
  </section>
</template>

<style scoped>
.site-sign {
  --accent-2: #6aa1b7;
  --accent-3: #8cccd5;
  --accent-soft: rgba(131, 208, 218, 0.314);
  --t3: rgba(60, 60, 67, 0.56);

  display: flex;
  gap: 22px;
  align-items: center;
  width: 100%;
  max-width: 1120px;
  padding: 24px 24px 16px;
  margin: 0 auto;
}

html[data-theme="dark"] .site-sign {
  --t3: rgba(235, 235, 245, 0.56);
}

.site-sign-rule {
  flex: 1;
  height: 1px;
  position: relative;
  overflow: hidden;
}

.site-sign-rule::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, transparent, var(--accent-2), transparent);
  animation: sign-rule-flow 6s ease-in-out infinite;
}

.site-sign-rule-right::before {
  animation-direction: reverse;
}

@keyframes sign-rule-flow {
  0%, 100% { opacity: 0.3; transform: scaleX(0.8); }
  50% { opacity: 1; transform: scaleX(1); }
}

.site-sign-text {
  margin: 0;
  font-size: 14px;
  text-align: center;
  letter-spacing: 0.2em;
  white-space: nowrap;
  background: linear-gradient(100deg, var(--t3) 0%, var(--accent-2) 45%, var(--accent-3) 55%, var(--t3) 100%);
  background-size: 220% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: sign-sheen 7s ease-in-out infinite, sign-glow 4s ease-in-out infinite;
}

@keyframes sign-sheen {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

@keyframes sign-glow {
  0%, 100% { filter: drop-shadow(0 0 0px transparent); }
  50% { filter: drop-shadow(0 0 6px var(--accent-soft)); }
}

@media (max-width: 768px) {
  .site-sign {
    padding: 24px 20px 16px;
  }
  .site-sign-text {
    font-size: 12px;
    letter-spacing: 0.12em;
    white-space: normal;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-sign-text,
  .site-sign-rule::before {
    animation: none !important;
  }
}
</style>
