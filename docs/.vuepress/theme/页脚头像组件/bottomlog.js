/**
 * 页脚备案图标初始化。
 *
 * 通过给 <html> 设置 CSS 变量 --icp-icon-light，让 flat-card.css 里的
 * 页脚图标遮罩（mask）指向指定图片。仅在浏览器端执行，SSR 阶段直接返回。
 *
 * 用法：在 .vuepress/client.ts 的 enhance({ app }) 中调用
 *   initIcpIcon({ link: '/data/mr_row.svg' })
 */
export function initIcpIcon(siteConfig) {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  const link = siteConfig?.link

  if (link) {
    root.style.setProperty('--icp-icon-light', `url("${link}")`)
  }
}
