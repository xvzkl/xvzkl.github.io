# 页脚头像组件（独立功能包）

从 `Github 1` 博客项目中单独摘出的功能：在站点页脚显示一个自定义头像/签名图标，亮色模式印黑色、暗色模式自动印白色（CSS mask 遮罩实现），尺寸、间距、图标均可配置。

> 本文件夹是独立副本，原项目代码未做任何改动。

## 功能效果

1. **页脚图标**：页脚出现一个 100×50px 的图标（默认 `mr_row.svg` 签名图），可换成任意 SVG/PNG。
2. **亮暗自适应**：mask 遮罩只取图片形状，实际颜色由 `background-color` 决定——亮色黑、暗色白，换图标不用管原图颜色。
3. **运行时换图**（可选）：`bottomlog.js` 的 `initIcpIcon()` 可在客户端把图标切换成任意 public 下的图片。

## 工作原理（三个部件缺一不可）

| 部件 | 作用 |
| --- | --- |
| 主题配置 `footer.message` | 输出 `<span class="footer-xvzk"></span>` 到页脚（Plume 主题支持 HTML） |
| `footer-avatar.css` | 把这个空 span 变成指定尺寸的遮罩图标，并处理亮/暗配色 |
| `mr_row.svg` | 图标形状来源，放在 public 下供 CSS `url()` 引用 |
| `bottomlog.js`（可选） | 运行时覆盖 `--icp-icon-light` 变量，实现换图 |

## 文件清单

| 文件 | 对应原项目位置 |
| --- | --- |
| `footer-avatar.css` | `docs/.vuepress/theme/styles/flat-card.css` 第 113–137 行 |
| `bottomlog.js` | `docs/.vuepress/templates/bottomlog.js`（原样复制） |
| `mr_row.svg` | `docs/.vuepress/public/data/mr_row.svg`（原样复制） |
| `README.md` | 本说明 |

## 接入步骤（VuePress 2 + Plume 主题）

以标准项目结构 `docs/.vuepress/` 为例，共 4 步。

**第 1 步：复制图标到 public 目录**

```powershell
New-Item -ItemType Directory -Force "<你的项目>\docs\.vuepress\public\data"
Copy-Item ".\mr_row.svg" -Destination "<你的项目>\docs\.vuepress\public\data\mr_row.svg"
```

**第 2 步：复制样式文件并引入**

```powershell
New-Item -ItemType Directory -Force "<你的项目>\docs\.vuepress\theme\styles"
Copy-Item ".\footer-avatar.css" -Destination "<你的项目>\docs\.vuepress\theme\styles\footer-avatar.css"
```

编辑 `docs/.vuepress/client.ts`，加一行 import：

```ts
import './theme/styles/footer-avatar.css'   // ← 新增
```

**第 3 步：在主题配置里输出页脚 span**

找到 Plume 主题配置（原项目在 `navbar.ts` 导出、`plume.config.ts` 引入），把 `footer.message` 设为：

```ts
export const footer = {
  message: '<span class="footer-xvzk"></span>',
  // copyright 按你自己的项目写，与本组件无关
} as const
```

到这里组件已经能正常显示（CSS 里带了默认图标路径）。

**第 4 步（可选）：接入运行时换图脚本**

```powershell
New-Item -ItemType Directory -Force "<你的项目>\docs\.vuepress\templates"
Copy-Item ".\bottomlog.js" -Destination "<你的项目>\docs\.vuepress\templates\bottomlog.js"
```

`client.ts` 中引入并调用：

```ts
import { initIcpIcon } from './templates/bottomlog.js'

export default defineClientConfig({
  enhance({ app }) {
    // 页脚头像图标（想换图改这里的路径即可）
    initIcpIcon({ link: '/data/mr_row.svg' })
  },
})
```

保存后重启开发服务（`pnpm docs:dev`）即可生效。

## 参数调整

尺寸与对齐在 `footer-avatar.css` 的 `.footer-xvzk` 内部变量里：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `--avatar-width` | `100px` | 图标宽度 |
| `--avatar-height` | `50px` | 图标高度 |
| `--avatar-margin-left` | `8px` | 与左侧内容的间距 |
| `--avatar-vertical-align` | `middle` | 垂直对齐方式 |

其他可调项：

- **图标路径**：改 `:root` 里的 `--icp-icon-light`，或用 `initIcpIcon({ link: '...' })` 运行时覆盖。
- **亮/暗颜色**：两条 `background-color`（`#000000` / `#ffffff`），想要品牌色直接改色值。

## 换自己的图标

1. 准备形状清晰、背景透明的 SVG（或 PNG）——mask 只取不透明部分的形状。
2. 放进目标项目 `docs/.vuepress/public/data/`，例如 `my-logo.svg`。
3. 二选一：改 CSS `:root` 的 `--icp-icon-light: url('/data/my-logo.svg')`；或改 `initIcpIcon({ link: '/data/my-logo.svg' })`。
4. 图标比例与 100×50 的框不同时会自动 `contain` 缩放留白，想要更紧凑就按图片实际比例调 `--avatar-width/height`。

## 注意事项

- **主题依赖**：`footer.message` 渲染原始 HTML 是 Plume 主题的能力；其他主题需找到等价的页脚 HTML 注入口。暗色选择器 `[data-theme="dark"]` 若目标站点用 `class="dark"`（如 VitePress 默认）需同步改为 `.dark`。
- **与源项目的差异**：原项目 `--icp-icon-light` 完全靠 `bottomlog.js` 运行时注入（JS 失效则图标不显示）；本包在 CSS `:root` 里补了默认值，不引 JS 也能显示，其余逻辑逐行一致。
- **类名与变量名**：`.footer-xvzk`、`--icp-icon-light` 均保留原名，方便与原项目对照；改名时注意 CSS、JS、footer.message 三处要同步。
- **不含的内容**：原项目页脚的版权/备案文字（`footer.copyright`）属于站点个人信息，未包含在本包内；`mr_sunset.svg` 的黑白反转规则属于站点头像功能，也不在本包范围内。