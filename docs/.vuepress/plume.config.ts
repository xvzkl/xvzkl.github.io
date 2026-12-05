/**
 * 查看以下文档了解主题配置
 * - @see https://theme-plume.vuejs.press/config/intro/ 配置说明
 * - @see https://theme-plume.vuejs.press/config/theme/ 主题配置项
 *
 * 请注意，对此文件的修改不会重启 vuepress 服务，而是通过热更新的方式生效
 * 但同时部分配置项不支持热更新，请查看文档说明
 * 对于不支持热更新的配置项，请在 `.vuepress/config.ts` 文件中配置
 *
 * 特别的，请不要在两个配置文件中重复配置相同的项，当前文件的配置项会覆盖 `.vuepress/config.ts` 文件中的配置
 */

import { defineThemeConfig } from 'vuepress-theme-plume'
import collections from './collections'
import navbar from './navbar'

/**
 * @see https://theme-plume.vuejs.press/config/theme/
 */
export default defineThemeConfig({
  logo: './data/logo_mr.svg',
  logoDark: './data/logo_mr_dark.svg',

  social: [
    { icon: 'github', link: '/' },
  ],

  /**
   * @see https://theme-plume.vuejs.press/config/theme/#profile
   */
  profile: {
    avatar: '/data/mr_sunset.svg',
    name: 'Mr.Sunset',
    description: '墨染残阳，山河无恙，我自独行，不问归期',
  },

  /**
   * 页脚头像组件：输出空 span，由 theme/页脚头像组件/footer-avatar.css
   * 的 .footer-xvzk 遮罩样式渲染成图标（CustomLayout 的 #footer-content 插槽读取此配置）
   */
  footer: {
    message: '<span class="footer-xvzk"></span>',
     copyright: `<p class="footer-copyright">
      © ${new Date().getFullYear()} 墨染残阳 ·
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">
        豫ICP备2025113230号-2
      </a>
    </p>`,
  },

  navbar,
  collections,

})
