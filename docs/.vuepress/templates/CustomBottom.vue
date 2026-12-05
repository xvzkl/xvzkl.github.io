<script setup lang="ts">
import type { ThemeCollectionItem, ThemeHomeConfigBase, ThemePostsItem } from 'vuepress-theme-plume'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouteLocale, useSiteLocaleData } from 'vuepress/client'
import {
  useCollections,
  useDarkMode,
  useData,
  usePostsData,
  useThemeData,
  VPHomeBox,
  VPImage,
  VPLink,
} from 'vuepress-theme-plume/client'

/**
 * 首页主视觉组件。
 *
 * 只负责三块：主视觉（星空画布 + 头像 + 标题 + 入口按钮）、站点统计行、落款。
 * 文章列表 / 入口卡片等模块已拆到独立组件（PostLists / StickyPosts），不再耦合在这里。
 */
defineProps<ThemeHomeConfigBase>()

/* ==========================================================================
 * 1. 站点信息
 * ========================================================================== */

const site = useSiteLocaleData()
const isDark = useDarkMode()
const { theme } = useData()
const themeData = useThemeData()

const siteName = computed(() => site.value.title || 'Mr.sunset')

/** 博客头像：与主题 VPHomeProfile 取值链一致 */
const profileAvatar = computed(() => {
  const profile = theme.value?.profile
  if (!profile)
    return ''
  return profile.avatar || profile.url || ''
})

/** 个性签名按标点拆行 */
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

/* ==========================================================================
 * 2. 统计数据 —— 取全站文章集合，统计文章数 / 标签数 / 分类数
 * ========================================================================== */

const routeLocale = useRouteLocale()
const collections = useCollections()
const postsData = usePostsData()

/** 复刻主题的 key 归一化规则：locale + dir → '/blog/' 形式 */
function toPostsKey(locale: string, dir: string) {
  const clean = String(dir || '').replace(/^\/+/, '').replace(/\/+$/, '')
  return `/${locale || '/'}/${clean}/`.replace(/\/+/g, '/')
}

/** 归一化为站内路径并补结尾斜杠 */
function ensureSlash(link: string) {
  const clean = String(link || '').replace(/^\/+/, '').replace(/\/+$/, '')
  if (!clean)
    return '/'
  return `/${clean}/`.replace(/\/+/g, '/')
}

/** 当前语言环境下的集合列表 */
const localeCollections = computed<ThemeCollectionItem[]>(() => {
  const all = collections.value
  if (!all)
    return []
  return all[routeLocale.value] ?? Object.values(all).flat()
})

const postCollections = computed(() =>
  localeCollections.value.filter(c => c && c.type === 'post') as any[],
)

/** 汇总所有 post 集合下的文章 */
const allPosts = computed<ThemePostsItem[]>(() => {
  const data = postsData.value || {}
  const merged: ThemePostsItem[] = []
  for (const col of postCollections.value) {
    const list = data[toPostsKey(routeLocale.value, col.dir)]
    if (Array.isArray(list))
      merged.push(...list)
  }
  return merged
})

/** 全站有效文章（去掉草稿 / 缺字段） */
const sitePosts = computed(() =>
  allPosts.value.filter(p => p && p.title && p.path && !p.draft),
)

/** 博客列表页与标签页地址（由主集合推导） */
const primaryPost = computed(() => postCollections.value[0])

const postsPath = computed(() => {
  const col = primaryPost.value
  if (!col)
    return ''
  return ensureSlash(col.link || `/${col.dir}/`)
})

const tagsPath = computed(() => {
  const col = primaryPost.value
  if (!col || !postsPath.value)
    return ''
  return ensureSlash(col.tagsLink || `${postsPath.value}tags/`)
})

const categoriesPath = computed(() => {
  const col = primaryPost.value
  if (!col || !postsPath.value)
    return ''
  return ensureSlash(col.categoriesLink || `${postsPath.value}categories/`)
})

/** 去重后的标签数 */
const tagTotal = computed(() => {
  const set = new Set<string>()
  for (const p of sitePosts.value) {
    const tags = p.tags
    if (!tags)
      continue
    for (const t of Array.isArray(tags) ? tags : [tags]) {
      if (t)
        set.add(String(t))
    }
  }
  return set.size
})

/** 去重后的分类数 */
const categoryTotal = computed(() => {
  const set = new Set<string>()
  for (const p of sitePosts.value) {
    for (const c of p.categoryList || []) {
      if (c && (c.id || c.name))
        set.add(String(c.id || c.name))
    }
  }
  return set.size
})

const statItems = computed(() => [
  { key: 'posts', label: '博客文章', value: sitePosts.value.length, unit: '篇', link: postsPath.value },
  { key: 'tags', label: '博客标签', value: tagTotal.value, unit: '个', link: tagsPath.value },
  { key: 'cats', label: '博客分类', value: categoryTotal.value, unit: '类', link: categoriesPath.value },
])

/** 图标内联 path */
const ICONS: Record<string, string> = {
  pen: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  tag: 'M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z',
  book: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z',
  arrow: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
}

/* ==========================================================================
 * 3. 动效 —— 星空画布 / 视差 / 滚动揭示 / 数字滚动
 * ========================================================================== */

const rootRef = ref<HTMLElement | null>(null)
const heroRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const reduceMotion = ref(false)
const shownStats = ref<number[]>([])

interface Particle { x: number, y: number, vx: number, vy: number, r: number }

let particles: Particle[] = []
let ctx: CanvasRenderingContext2D | null = null
let cw = 0
let ch = 0
let dpr = 1
let drawRaf = 0
let countRaf = 0
let parallaxRaf = 0
let observer: IntersectionObserver | null = null
let pendingPointer: { x: number, y: number } | null = null

function buildParticles() {
  if (cw <= 0 || ch <= 0) {
    particles = []
    return
  }
  const count = Math.max(24, Math.min(76, Math.floor((cw * ch) / 16000)))
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * cw,
    y: Math.random() * ch,
    vx: (Math.random() - 0.5) * 0.24,
    vy: (Math.random() - 0.5) * 0.24,
    r: Math.random() * 1.3 + 0.5,
  }))
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas)
    return
  const rect = canvas.getBoundingClientRect()
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  cw = rect.width
  ch = rect.height
  canvas.width = Math.max(1, Math.floor(cw * dpr))
  canvas.height = Math.max(1, Math.floor(ch * dpr))
  ctx = canvas.getContext('2d')
  if (ctx)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  buildParticles()
}

function drawFrame() {
  if (!ctx) {
    drawRaf = 0
    return
  }
  ctx.clearRect(0, 0, cw, ch)

  const rgb = isDark.value ? '255, 255, 255' : '86, 106, 122'
  const linkDist = 132

  for (const p of particles) {
    p.x += p.vx
    p.y += p.vy
    if (p.x < -24)
      p.x = cw + 24
    else if (p.x > cw + 24)
      p.x = -24
    if (p.y < -24)
      p.y = ch + 24
    else if (p.y > ch + 24)
      p.y = -24
  }

  ctx.lineWidth = 1
  for (let i = 0; i < particles.length; i++) {
    const a = particles[i]
    for (let j = i + 1; j < particles.length; j++) {
      const b = particles[j]
      const dx = a.x - b.x
      const dy = a.y - b.y
      const d2 = dx * dx + dy * dy
      if (d2 < linkDist * linkDist) {
        const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.18
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
    }
  }

  for (const p of particles) {
    ctx.fillStyle = `rgba(${rgb}, ${isDark.value ? 0.5 : 0.34})`
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fill()
  }

  drawRaf = requestAnimationFrame(drawFrame)
}

function startCanvas() {
  if (reduceMotion.value) {
    stopCanvas()
    return
  }
  resizeCanvas()
  if (!drawRaf)
    drawRaf = requestAnimationFrame(drawFrame)
}

function stopCanvas() {
  if (drawRaf) {
    cancelAnimationFrame(drawRaf)
    drawRaf = 0
  }
  if (ctx)
    ctx.clearRect(0, 0, cw, ch)
}

function applyParallax() {
  parallaxRaf = 0
  const el = heroRef.value
  if (!el || !pendingPointer)
    return
  el.style.setProperty('--mr-px', pendingPointer.x.toFixed(3))
  el.style.setProperty('--mr-py', pendingPointer.y.toFixed(3))
  pendingPointer = null
}

function onPointerMove(e: PointerEvent) {
  if (reduceMotion.value)
    return
  const el = heroRef.value
  if (!el)
    return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0)
    return
  pendingPointer = {
    x: (e.clientX - rect.left) / rect.width - 0.5,
    y: (e.clientY - rect.top) / rect.height - 0.5,
  }
  if (!parallaxRaf)
    parallaxRaf = requestAnimationFrame(applyParallax)
}

let statRevealed = false

function syncStats(immediate: boolean) {
  const targets = statItems.value.map(s => s.value)
  if (immediate || reduceMotion.value) {
    if (countRaf) {
      cancelAnimationFrame(countRaf)
      countRaf = 0
    }
    shownStats.value = targets
    return
  }
  if (countRaf) {
    cancelAnimationFrame(countRaf)
    countRaf = 0
  }
  const from = targets.map((_, i) => shownStats.value[i] ?? 0)
  const start = performance.now()
  const duration = 1100
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration)
    const eased = 1 - (1 - t) ** 3
    shownStats.value = targets.map((v, i) => Math.round((from[i] ?? 0) + (v - (from[i] ?? 0)) * eased))
    if (t < 1)
      countRaf = requestAnimationFrame(step)
    else
      countRaf = 0
  }
  countRaf = requestAnimationFrame(step)
}

function animateCount() {
  statRevealed = true
  syncStats(false)
}

function revealAll(targets: HTMLElement[]) {
  targets.forEach((el) => {
    el.classList.add('is-in')
    if (el.dataset.stat === 'true') {
      statRevealed = true
      syncStats(true)
    }
  })
}

function setupReveal() {
  const root = rootRef.value
  if (!root)
    return

  const all = Array.from(root.querySelectorAll<HTMLElement>('.mr-reveal'))
  if (!all.length)
    return

  if (typeof IntersectionObserver === 'undefined' || reduceMotion.value) {
    revealAll(all)
    return
  }

  const targets = all.filter(el => !el.classList.contains('is-in'))
  if (!targets.length)
    return

  observer?.disconnect()
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting)
        continue
      const el = entry.target as HTMLElement
      el.classList.add('is-in')
      if (el.dataset.stat === 'true')
        animateCount()
      observer?.unobserve(el)
    }
  }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' })

  targets.forEach(el => observer!.observe(el))
}

function onWindowResize() {
  if (reduceMotion.value)
    return
  resizeCanvas()
}

onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function')
    reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  shownStats.value = statItems.value.map(() => 0)
  if (reduceMotion.value)
    syncStats(true)

  heroRef.value?.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('resize', onWindowResize, { passive: true })

  nextTick(() => {
    setupReveal()
    startCanvas()
  })
})

onBeforeUnmount(() => {
  stopCanvas()
  observer?.disconnect()
  observer = null
  if (countRaf) {
    cancelAnimationFrame(countRaf)
    countRaf = 0
  }
  if (parallaxRaf) {
    cancelAnimationFrame(parallaxRaf)
    parallaxRaf = 0
  }
  heroRef.value?.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('resize', onWindowResize)
})

watch(() => statItems.value.map(s => s.value).join('|'), () => {
  if (!statRevealed) {
    shownStats.value = statItems.value.map(() => 0)
    return
  }
  syncStats(reduceMotion.value)
})
</script>

<template>
  <VPHomeBox
    class="mr-home"
    container-class="mr-home-container"
    :type="type"
    :background-image="backgroundImage"
    :background-attachment="backgroundAttachment"
    :full="full"
  >
    <div ref="rootRef" class="mr-root">
      <!-- ================= 主视觉 ================= -->
      <section ref="heroRef" class="mr-hero">
        <div class="mr-hero-bg" aria-hidden="true">
          <span class="mr-aurora mr-aurora-a"></span>
          <span class="mr-aurora mr-aurora-b"></span>
          <span class="mr-aurora mr-aurora-c"></span>
          <canvas ref="canvasRef" class="mr-stars"></canvas>
          <span class="mr-grid"></span>
          <span class="mr-hero-fade"></span>
        </div>

        <div class="mr-hero-inner">
          <div v-if="profileAvatar" class="mr-avatar mr-reveal">
            <span class="mr-avatar-ring">
              <VPImage class="mr-avatar-img" :image="profileAvatar" :alt="siteName" />
            </span>
          </div>

          <p class="mr-eyebrow mr-reveal">
            <span class="mr-pulse"></span>
            <span class="mr-eyebrow-text">{{ siteName }} · PERSONAL SPACE</span>
          </p>

          <h1 class="mr-title mr-reveal">
            <span class="mr-title-text">{{ siteName }}</span>
          </h1>

          <p v-if="taglineLines.length" class="mr-tagline mr-reveal">
            <span v-for="(line, i) in taglineLines" :key="i" class="mr-tagline-line">{{ line }}</span>
          </p>

          <div v-if="postsPath" class="mr-actions mr-reveal">
            <VPLink class="mr-btn mr-btn-primary" :href="postsPath" no-icon>
              <span>博客首页</span>
              <svg class="mr-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="ICONS.arrow" />
              </svg>
            </VPLink>
          </div>
        </div>
      </section>

      <!-- ================= 统计行 ================= -->
      <section class="mr-stats-row mr-reveal" data-stat="true">
        <div class="mr-stats-head">
          <span class="mr-stats-kicker">SITE STATS</span>
          <h2 class="mr-stats-title">站点数据，一目了然。</h2>
        </div>
        <div class="mr-stats-items">
          <VPLink
            v-for="(item, i) in statItems"
            :key="item.key"
            class="mr-stat-item"
            :href="item.link"
            no-icon
          >
            <span class="mr-stat-item-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path :d="ICONS[item.key === 'posts' ? 'pen' : item.key === 'tags' ? 'tag' : 'book']" />
              </svg>
            </span>
            <span class="mr-stat-item-name">{{ item.label }}</span>
            <span class="mr-stat-item-value">
              {{ shownStats[i] ?? item.value }}<em class="mr-stat-item-unit">{{ item.unit }}</em>
            </span>
          </VPLink>
        </div>
      </section>
    </div>
  </VPHomeBox>
</template>

<style>
.mr-home.vp-home-box {
  padding: 0;
}

.mr-home .container.mr-home-container {
  width: 100%;
  max-width: none;
  padding: 0;
}

.mr-home {
  --mr-max-w: 1120px;
  --mr-accent: var(--vp-c-brand-1, #5086a1);
  --mr-accent-2: var(--vp-c-brand-2, #6aa1b7);
  --mr-accent-3: var(--vp-c-brand-3, #8cccd5);
  --mr-accent-soft: var(--vp-c-brand-soft, rgba(131, 208, 218, 0.314));
  --mr-t1: var(--vp-c-text-1, rgba(60, 60, 67, 1));
  --mr-t2: var(--vp-c-text-2, rgba(60, 60, 67, 0.78));
  --mr-t3: var(--vp-c-text-3, rgba(60, 60, 67, 0.56));
  --mr-line: var(--vp-c-border, rgba(60, 60, 67, 0.14));
  --mr-card: var(--vp-c-bg-soft, rgba(0, 0, 0, 0.025));
  --mr-aurora-opacity: 0.42;
  --mr-px: 0;
  --mr-py: 0;

  position: relative;
  overflow: hidden;
  background-color: var(--vp-c-bg);
  color: var(--mr-t1);
}

html[data-theme="dark"] .mr-home {
  --mr-aurora-opacity: 0.3;
  --mr-card: rgba(255, 255, 255, 0.035);
}

.mr-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: calc(100vh - var(--vp-nav-height, 64px) - var(--vp-footer-height, 120px));
}

/* ------------------------- 主视觉 ------------------------- */

.mr-hero {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 24px 12px;
  overflow: hidden;
  isolation: isolate;
}

.mr-hero-bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.mr-aurora {
  position: absolute;
  display: block;
  border-radius: 50%;
  filter: blur(78px);
  opacity: var(--mr-aurora-opacity);
  will-change: transform;
}

.mr-aurora-a {
  top: -14%;
  left: -8%;
  width: 46vw;
  height: 46vw;
  min-width: 340px;
  min-height: 340px;
  background: radial-gradient(circle at 32% 32%, var(--mr-accent-3), transparent 66%);
  animation: mr-float-a 21s ease-in-out infinite;
}

.mr-aurora-b {
  top: 4%;
  right: -12%;
  width: 42vw;
  height: 42vw;
  min-width: 320px;
  min-height: 320px;
  background: radial-gradient(circle at 60% 40%, var(--mr-accent-2), transparent 68%);
  animation: mr-float-b 26s ease-in-out infinite;
}

.mr-aurora-c {
  bottom: -22%;
  left: 26%;
  width: 40vw;
  height: 40vw;
  min-width: 300px;
  min-height: 300px;
  background: radial-gradient(circle at 50% 50%, var(--mr-accent), transparent 70%);
  animation: mr-float-c 24s ease-in-out infinite;
}

@keyframes mr-float-a {
  0%, 100% { transform: translate3d(calc(var(--mr-px) * 26px), calc(var(--mr-py) * 22px), 0) scale(1); }
  50% { transform: translate3d(calc(46px + var(--mr-px) * 26px), calc(34px + var(--mr-py) * 22px), 0) scale(1.1); }
}

@keyframes mr-float-b {
  0%, 100% { transform: translate3d(calc(var(--mr-px) * -30px), calc(var(--mr-py) * -20px), 0) scale(1.04); }
  50% { transform: translate3d(calc(-42px + var(--mr-px) * -30px), calc(28px + var(--mr-py) * -20px), 0) scale(0.94); }
}

@keyframes mr-float-c {
  0%, 100% { transform: translate3d(calc(var(--mr-px) * 18px), calc(var(--mr-py) * -18px), 0) scale(0.96); }
  50% { transform: translate3d(calc(-30px + var(--mr-px) * 18px), calc(-36px + var(--mr-py) * -18px), 0) scale(1.12); }
}

.mr-stars {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.85;
}

.mr-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, var(--mr-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--mr-line) 1px, transparent 1px);
  background-size: 68px 68px;
  opacity: 0.34;
  -webkit-mask-image: radial-gradient(ellipse 72% 58% at 50% 42%, #000 12%, transparent 76%);
  mask-image: radial-gradient(ellipse 72% 58% at 50% 42%, #000 12%, transparent 76%);
}

.mr-hero-fade {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 190px;
  background: linear-gradient(to bottom, transparent, var(--vp-c-bg) 92%);
}

.mr-hero-inner {
  position: relative;
  width: 100%;
  max-width: 880px;
  text-align: center;
}

/* ------------------------- 头像 ------------------------- */

.mr-avatar {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

.mr-avatar-ring {
  position: relative;
  display: grid;
  place-items: center;
  width: 116px;
  height: 116px;
  isolation: isolate;
  border-radius: 50%;
  animation: mr-avatar-float 7s ease-in-out infinite;
}

.mr-avatar-ring::before {
  content: "";
  position: absolute;
  inset: -5px;
  z-index: -1;
  background: conic-gradient(
    from 0deg,
    transparent 0%,
    var(--mr-accent-3) 16%,
    var(--mr-accent) 34%,
    transparent 54%,
    transparent 100%
  );
  border-radius: 50%;
  filter: blur(7px);
  opacity: 0.85;
  animation: mr-avatar-spin 7s linear infinite;
}

.mr-avatar-ring::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--mr-card);
  border: 1px solid var(--mr-line);
  border-radius: 50%;
  backdrop-filter: blur(10px);
}

.mr-avatar-img {
  width: 84px;
  height: 84px;
  object-fit: contain;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.mr-avatar-ring:hover .mr-avatar-img {
  transform: scale(1.07);
}

@keyframes mr-avatar-spin {
  to { transform: rotate(360deg); }
}

@keyframes mr-avatar-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-9px); }
}

.mr-eyebrow {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  padding: 7px 18px 7px 14px;
  margin: 0 0 16px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--mr-t2);
  text-transform: uppercase;
  background: var(--mr-card);
  border: 1px solid var(--mr-line);
  border-radius: 999px;
  backdrop-filter: blur(10px);
}

.mr-pulse {
  position: relative;
  width: 7px;
  height: 7px;
  background: var(--mr-accent-2);
  border-radius: 50%;
  box-shadow: 0 0 0 0 var(--mr-accent-soft);
  animation: mr-pulse 2.4s ease-out infinite;
}

@keyframes mr-pulse {
  0% { box-shadow: 0 0 0 0 var(--mr-accent-soft); }
  70% { box-shadow: 0 0 0 11px rgba(131, 208, 218, 0); }
  100% { box-shadow: 0 0 0 0 rgba(131, 208, 218, 0); }
}

.mr-title {
  margin: 0;
  font-size: clamp(2.7rem, 9.2vw, 5.6rem);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.035em;
}

.mr-title-text {
  display: inline-block;
  background: linear-gradient(
    104deg,
    var(--mr-t1) 0%,
    var(--mr-accent) 34%,
    var(--mr-accent-3) 58%,
    var(--mr-t1) 92%
  );
  background-size: 240% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: mr-sheen 9s ease-in-out infinite;
}

@keyframes mr-sheen {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.mr-tagline {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 14px auto 0;
  font-size: clamp(1rem, 2.3vw, 1.24rem);
  font-weight: 400;
  line-height: 1.7;
  color: var(--mr-t2);
  letter-spacing: 0.1em;
}

.mr-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  justify-content: center;
  margin-top: 24px;
}

/* ------------------------- 按钮 ------------------------- */

.mr-btn {
  display: inline-flex;
  gap: 9px;
  align-items: center;
  padding: 13px 28px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-decoration: none !important;
  border-radius: 999px;
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.26s ease, background-color 0.26s ease, border-color 0.26s ease;
}

.mr-btn-icon {
  width: 17px;
  height: 17px;
  fill: currentColor;
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}

.mr-btn-primary {
  color: #fff;
  background: linear-gradient(120deg, var(--mr-accent), var(--mr-accent-2) 52%, var(--mr-accent-3));
  background-size: 190% 100%;
  box-shadow: 0 10px 28px -10px var(--mr-accent-soft);
}

.mr-btn-primary:hover {
  background-position: 100% 50%;
  box-shadow: 0 16px 34px -12px var(--mr-accent-soft);
  transform: translateY(-2px);
}

.mr-btn:hover .mr-btn-icon {
  transform: translateX(4px);
}

.mr-btn:active {
  transform: translateY(0);
}

/* ------------------------- 统计行 ------------------------- */

.mr-stats-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
  max-width: 1400px;
  padding: 8px 24px;
  margin: 0 auto;
}

.mr-stats-head {
  flex-shrink: 0;
}

.mr-stats-kicker {
  display: block;
  margin-bottom: 8px;
  font-size: 11px;
  font-weight: 700;
  color: var(--mr-accent-2);
  letter-spacing: 0.24em;
}

.mr-stats-title {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--mr-t1);
  letter-spacing: -0.01em;
}

.mr-stats-items {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-around;
  min-width: 0;
}

.mr-stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 56px;
  position: relative;
  color: inherit;
  text-decoration: none !important;
  border-radius: 12px;
}

.mr-stat-item + .mr-stat-item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 36px;
  background: var(--mr-line);
}

.mr-stat-item-icon {
  display: grid;
  place-items: center;
  color: var(--mr-t2);
}

.mr-stat-item-icon svg {
  width: 22px;
  height: 22px;
  fill: currentColor;
}

.mr-stat-item-name {
  font-size: 14px;
  color: var(--mr-t2);
}

.mr-stat-item-value {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1;
  color: var(--mr-t1);
  font-variant-numeric: tabular-nums;
}

.mr-stat-item-unit {
  margin-left: 3px;
  font-size: 0.45em;
  font-style: normal;
  font-weight: 600;
  color: var(--mr-t3);
  -webkit-text-fill-color: var(--mr-t3);
}

/* ------------------------- 滚动揭示 ------------------------- */

.mr-reveal {
  opacity: 0;
  transform: translateY(26px);
  transition:
    opacity 0.72s cubic-bezier(0.22, 1, 0.36, 1) var(--mr-delay, 0ms),
    transform 0.72s cubic-bezier(0.22, 1, 0.36, 1) var(--mr-delay, 0ms);
}

.mr-reveal.is-in {
  opacity: 1;
  transform: translateY(0);
}

/* ------------------------- 响应式 ------------------------- */

@media (max-width: 768px) {
  .mr-hero {
    padding: 40px 20px 24px;
  }

  .mr-stats-row {
    flex-direction: column;
    gap: 20px;
    padding: 16px 20px;
  }

  .mr-stats-title {
    font-size: 1.3rem;
  }

  .mr-stats-items {
    width: 100%;
    flex-direction: column;
    gap: 0;
  }

  .mr-stat-item {
    width: 100%;
    justify-content: center;
    padding: 14px 0;
  }

  .mr-stat-item + .mr-stat-item::before {
    left: 50%;
    top: 0;
    transform: translateX(-50%);
    width: 60%;
    height: 1px;
  }

  .mr-avatar {
    margin-bottom: 22px;
  }

  .mr-avatar-ring {
    width: 92px;
    height: 92px;
  }

  .mr-avatar-img {
    width: 66px;
    height: 66px;
  }
}

/* ------------------------- 尊重系统减弱动态效果 ------------------------- */

@media (prefers-reduced-motion: reduce) {
  .mr-aurora,
  .mr-title-text,
  .mr-pulse,
  .mr-avatar-ring,
  .mr-avatar-ring::before {
    animation: none !important;
  }

  .mr-avatar-ring::before {
    opacity: 0.6;
  }

  .mr-stars {
    display: none;
  }

  .mr-reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .mr-btn,
  .mr-avatar-img {
    transition: none;
  }

  .mr-btn:hover,
  .mr-avatar-ring:hover .mr-avatar-img {
    transform: none;
  }
}
</style>
