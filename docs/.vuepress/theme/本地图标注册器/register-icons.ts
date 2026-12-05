/// <reference types="vite/client" />
// ↑ 引入 Vite 客户端类型声明：让编辑器认识 import.meta.glob 和 *.svg?raw 模块，
//   消除「找不到文件 ../public/图标/*.svg ts(2307)」等编辑器红线（不影响构建与运行）
import { addIcon } from '@iconify/vue'

const svgModules = import.meta.glob('../../public/图标/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function parseSvg(svgString: string) {
  // SSR 守卫：非浏览器环境直接跳过，避免 DOMParser 未定义
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return null
  }
  const parser = new DOMParser()
  const doc = parser.parseFromString(svgString, 'image/svg+xml')
  const svgEl = doc.documentElement

  // 防御：解析失败（svgString 不是合法 SVG 字符串）
  if (!svgEl || svgEl.nodeName !== 'svg') return null

  const body = [...svgEl.childNodes]
    .filter((n) => n.nodeType === Node.ELEMENT_NODE && n.nodeName !== 'defs')
    .map((n) => new XMLSerializer().serializeToString(n))
    .join('')

  const vb = (svgEl.getAttribute('viewBox') || '0 0 24 24').split(' ').map(Number)
  return {
    body,
    width: vb[2],
    height: vb[3],
    left: vb[0] || 0,
    top: vb[1] || 0,
  }
}

export function registerCustomIcons(prefix = 'mr') {
  for (const [path, raw] of Object.entries(svgModules)) {
    // 兼容 raw 可能是字符串或 { default: string }
    const svgContent = typeof raw === 'string' ? raw : (raw as any).default
    const iconName = path.split('/').pop()!.replace('.svg', '')
    const icon = parseSvg(svgContent)
    if (icon) addIcon(`${prefix}:${iconName}`, icon)
  }
}