# 标题锚点符号自定义图标（独立功能包）

从 `Github 1` 博客项目中单独摘出的功能：把 VuePress 标题悬停时出现的默认「#」锚点符号，替换为自定义 SVG 图标，并自带亮/暗双主题配色与悬停区域优化。

> 本文件夹是独立副本，原项目代码未做任何改动。原实现位于 `docs/.vuepress/theme/styles/flat-card.css` 第 61–108 行。

## 功能效果

1. **自定义图标**：标题锚点显示为 `link.svg` 的形状，而不是默认的 `#` 字符。
2. **亮暗自适应**：亮色模式图标为黑色，暗色模式自动变白色。原理是 CSS `mask` 遮罩——SVG 只提供形状，实际颜色由 `background-color` 决定，所以**换任何图标都不用管它原本是什么颜色**。
3. **悬停区域扩大**：锚点的可悬停范围从文字一直延伸到图标最右侧，鼠标划过文字与图标之间的间隙时图标不会消失。
4. **不影响排版**：用 `padding-right` + 等值负 `margin-right` 抵消占位，标题布局不变。

## 文件清单

| 文件 | 作用 |
| --- | --- |
| `header-anchor.css` | 功能全部样式（含中文注释） |
| `link.svg` | 默认锚点图标（内嵌 PNG 的 SVG，1067×1067，作遮罩用） |
| `README.md` | 本说明 |

## 接入步骤（VuePress 2 + Plume 主题）

以标准项目结构 `docs/.vuepress/` 为例，共 3 步：

**第 1 步：复制图标到 public 目录**

```powershell
Copy-Item ".\link.svg" -Destination "<你的项目>\docs\.vuepress\public\link.svg"
```

public 目录下的文件会被原样发布到站点根路径，因此 CSS 里用 `/link.svg` 就能引用到。

**第 2 步：复制样式文件**

```powershell
Copy-Item ".\header-anchor.css" -Destination "<你的项目>\docs\.vuepress\theme\styles\header-anchor.css"
```

目录不存在就先建：`New-Item -ItemType Directory -Force "<你的项目>\docs\.vuepress\theme\styles"`

**第 3 步：在客户端配置中引入**

编辑 `docs/.vuepress/client.ts`，加一行 import：

```ts
import { defineClientConfig } from 'vuepress/client'
import './theme/styles/header-anchor.css'   // ← 新增这一行

export default defineClientConfig({
  // ...原有配置保持不变
})
```

保存后重启开发服务（`pnpm docs:dev`）即可生效。

## 参数调整

全部开关都在 `header-anchor.css` 顶部的 `:root` 里：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `--vp-header-anchor-offset` | `1.15em` | 图标与标题文字的距离 |
| `--vp-header-anchor-size` | `18px` | 图标尺寸（宽高相同） |
| `--header-anchor-icon` | `url('/link.svg')` | 图标路径，换图标改这里 |

亮/暗颜色分别在两条 `background-color` 规则里（`#000000` / `#ffffff`），想要品牌色直接改色值即可。

## 换自己的图标

1. 准备一个 SVG（或 PNG），形状清晰、背景透明最佳——mask 只取不透明部分的形状。
2. 放进目标项目的 `docs/.vuepress/public/`，例如 `my-anchor.svg`。
3. 把 `:root` 里的变量改为 `--header-anchor-icon: url('/my-anchor.svg');`。

## 注意事项

- **主题依赖**：选择器 `.vp-doc a.header-anchor:only-child` 依赖 Plume 主题的锚点 DOM 结构（锚点是标题内唯一子元素）。VitePress 默认主题的锚点结构不同（`#` 字符直接写在 `::before` 的 `content` 里），如要移植需把选择器改成 `.vp-doc .header-anchor::before` 并去掉 `:only-child`，同时覆盖其原有 `content`。
- **暗色选择器**：`[data-theme="dark"]` 是 VuePress/Plume 的暗色标记；若目标站点用 `class="dark"`（如 VitePress 默认），需同步改为 `.dark`。
- **与源项目的差异**：仅把原代码里的局部变量 `--icp-icon-light` 更名为 `--header-anchor-icon` 并提升到 `:root` 方便配置，其余逻辑逐行保持一致。

## 源项目对应位置（备查）

- 样式：`docs/.vuepress/theme/styles/flat-card.css`（「标题锚点符号自定义」小节）
- 图标：`docs/.vuepress/public/link.svg`
- 引入：`docs/.vuepress/client.ts` 中 `import './theme/styles/flat-card.css'`