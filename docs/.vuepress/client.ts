import { defineClientConfig } from 'vuepress/client'
import CustomBottom from './templates/CustomBottom.vue'
import StickyPosts from './templates/StickyPosts.vue'
import CustomLayout from './templates/CustomLayout.vue'
import './theme/标题锚点图标/header-anchor.css'   // ← 新增这一行
import './theme/页脚头像组件/footer-avatar.css' 
import { initIcpIcon } from './theme/页脚头像组件/bottomlog.js'
import { registerCustomIcons } from './theme/本地图标注册器/register-icons'

import './theme/黑白切换css/assa.css' 

// import './theme/styles/custom.css' // import your custom styles / 导入自定义样式

export default defineClientConfig({
  layouts: {
    Layout: CustomLayout,
  },
  enhance({ app }) {
    // 注册首页主视觉组件
    app.component('CustomBottom', CustomBottom)
    // 注册置顶文章页面组件
    app.component('StickyPosts', StickyPosts)
    // 页脚头像图标：必须用站点绝对路径（public/data/mr_row.svg → /data/mr_row.svg）。
    // 相对路径 './mr_row.svg' 会按当前页面 URL 解析，导致 mask 图片 404、图标不显示
    initIcpIcon({ link: '/data/mr_row.svg' })
    // 注册本地 SVG 图标（public/图标/*.svg → mr:文件名），全站可用
    registerCustomIcons('mr')
  },
})
