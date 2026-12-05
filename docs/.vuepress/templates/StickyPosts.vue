<script setup lang="ts">
import type { ThemePostsItem } from 'vuepress-theme-plume'
import { computed } from 'vue'
import { useRouteLocale } from 'vuepress/client'
import { useCollections, usePostsData, VPLink } from 'vuepress-theme-plume/client'

/**
 * 置顶文章页（自包含）。
 *
 * 正确读取方式：usePostsData() 返回的是「集合路径 → 文章数组」的映射对象，
 * 不是扁平数组。必须遍历 post 集合，按 key 取出每个集合下的文章再合并，
 * 否则直接 .filter() 会拿不到任何数据。
 */
const routeLocale = useRouteLocale()
const collections = useCollections()
const postsData = usePostsData()

/** 复刻主题的 key 归一化规则：locale + dir → '/blog/' 形式 */
function toPostsKey(locale: string, dir: string) {
  const clean = String(dir || '').replace(/^\/+/, '').replace(/\/+$/, '')
  return `/${locale || '/'}/${clean}/`.replace(/\/+/g, '/')
}

/** 取所有 post 集合下的文章，合并成一个扁平数组 */
const allPosts = computed<ThemePostsItem[]>(() => {
  const data = postsData.value || {}
  // 与 CustomBottom.vue 一致：优先取当前 locale 的集合，取不到则拍平所有集合
  const allCols: any = collections.value || {}
  const cols = allCols[routeLocale.value] ?? Object.values(allCols).flat()
  const merged: ThemePostsItem[] = []
  for (const col of cols) {
    if (!col || col.type !== 'post')
      continue
    const list = data[toPostsKey(routeLocale.value, col.dir)]
    if (Array.isArray(list))
      merged.push(...list)
  }
  return merged
})

/** 筛选置顶文章并排序：sticky 数字越大越靠前，并列按创建时间倒序 */
const stickyPosts = computed<ThemePostsItem[]>(() => {
  return allPosts.value
    .filter(p => p && p.title && p.path && !p.draft && p.sticky)
    .sort((a, b) => {
      const sa = typeof a.sticky === 'number' ? a.sticky : 0
      const sb = typeof b.sticky === 'number' ? b.sticky : 0
      if (sa !== sb)
        return sb - sa
      return new Date(b.createTime || 0).getTime() - new Date(a.createTime || 0).getTime()
    })
})

function formatDate(value?: string) {
  if (!value)
    return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime()))
    return String(value).slice(0, 10)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
</script>

<template>
  <div class="sp-page">
    <header class="sp-head">
      <span class="sp-kicker">PINNED</span>
      <h1 class="sp-title">
        置顶文章
        <em v-if="stickyPosts.length" class="sp-count">{{ stickyPosts.length }}</em>
      </h1>
    </header>

    <ul v-if="stickyPosts.length" class="sp-list">
      <li
        v-for="(post, i) in stickyPosts"
        :key="post.path"
        class="sp-item"
      >
        <VPLink class="sp-link" :href="post.path" no-icon>
          <span class="sp-index">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="sp-body">
            <span class="sp-name">
              <span class="sp-pin">置顶</span>{{ post.title }}
            </span>
            <span v-if="post.tags?.length" class="sp-tags">
              <span v-for="tag in post.tags.slice(0, 3)" :key="tag" class="sp-tag">{{ tag }}</span>
            </span>
          </span>
          <time class="sp-date" :datetime="post.createTime">{{ formatDate(post.createTime) }}</time>
        </VPLink>
      </li>
    </ul>

    <p v-else class="sp-empty">暂无置顶文章。在文章 frontmatter 写 <code>sticky: true</code> 即可置顶。</p>
  </div>
</template>

<style scoped>
.sp-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 48px 24px 64px;
}

.sp-head {
  margin-bottom: 32px;
}

.sp-kicker {
  display: block;
  margin-bottom: 12px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: var(--vp-c-brand-2);
}

.sp-title {
  margin: 0;
  font-size: clamp(1.7rem, 4vw, 2.3rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.025em;
  color: var(--vp-c-text-1);
}

.sp-count {
  margin-left: 12px;
  padding: 3px 12px;
  font-size: 0.5em;
  font-style: normal;
  font-weight: 600;
  color: var(--vp-c-text-3);
  vertical-align: middle;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  border-radius: 999px;
}

.sp-list {
  padding: 0;
  margin: 0;
  list-style: none;
  border-top: 1px solid var(--vp-c-border);
}

.sp-item {
  border-bottom: 1px solid var(--vp-c-border);
}

.sp-link {
  display: flex;
  gap: 20px;
  align-items: center;
  padding: 20px 12px 20px 4px;
  text-decoration: none !important;
  transition: padding-left 0.25s ease, background-color 0.25s ease;
}

.sp-link:hover {
  padding-left: 14px;
  background: var(--vp-c-bg-soft);
}

.sp-index {
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.sp-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.sp-name {
  overflow: hidden;
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sp-pin {
  display: inline-block;
  margin-right: 8px;
  padding: 1px 8px;
  font-size: 11px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border-radius: 999px;
}

.sp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.sp-tag {
  padding: 2px 9px;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  border-radius: 999px;
}

.sp-date {
  flex-shrink: 0;
  font-size: 13px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.sp-empty {
  padding: 32px 4px;
  margin: 0;
  font-size: 14px;
  line-height: 1.8;
  color: var(--vp-c-text-3);
  border-top: 1px solid var(--vp-c-border);
  border-bottom: 1px solid var(--vp-c-border);
}

.sp-empty code {
  padding: 2px 6px;
  font-size: 12.5px;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
}

@media (max-width: 768px) {
  .sp-page {
    padding: 32px 16px 48px;
  }

  .sp-link {
    gap: 14px;
  }

  .sp-date {
    display: none;
  }
}
</style>
