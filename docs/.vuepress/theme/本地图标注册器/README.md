# 本地图标注册器（独立功能包）

从 `Github 1` 博客项目中单独摘出的功能：把一个目录下的所有本地 SVG 文件，自动注册成 Iconify 图标库的自定义图标（如 `mr:star`），让全站任何支持 Iconify 图标的地方都能直接引用你自己的 SVG——**离线可用，不请求 Iconify 在线 API**。

> 本文件夹是独立副本，原项目代码未做任何改动。`register-icons.ts` 为原样复制。

## 文件清单

| 文件 | 说明 |
| --- | --- |
| `register-icons.ts` | 注册器本体（原样复制自 `docs/.vuepress/templates/register-icons.ts`） |
| `star.svg` | 示例图标（五角星，带 viewBox、currentColor 填色），用于接入后验证 |
| `README.md` | 本说明 |

## 工作原理

1. **构建期**：Vite 的 `import.meta.glob('../public/data/*.svg', { query: '?raw', eager: true })` 把目录下所有 SVG 以源码字符串打进客户端包。
2. **客户端**：`DOMParser` 解析每个 SVG → 提取内部图形（剔除 `defs`）→ 读 `viewBox` 得宽高原点。
3. **注册**：`addIcon('前缀:文件名', 数据)` 存入 `@iconify/vue` 本地图标库，之后 `mr:star` 这类名字即可全站使用。

## 接入步骤（VuePress 2 + Plume 主题）

### 第 0 步：确认依赖

注册器依赖 `@iconify/vue`。Plume 主题自带，无需安装；如果目标项目不是 Plume，先装：

```powershell
pnpm add @iconify/vue
```

### 第 1 步：复制注册器到固定位置

```powershell
New-Item -ItemType Directory -Force "<你的项目>\docs\.vuepress\templates"
Copy-Item ".\register-icons.ts" -Destination "<你的项目>\docs\.vuepress\templates\register-icons.ts"
```

**位置很重要**：文件内的 glob 路径写死为 `../public/data/*.svg`，即「注册器所在目录的上一级 / public / data」。放在 `templates/` 下正好指向 `docs/.vuepress/public/data/`。想放别处见下文「路径约束」。

### 第 2 步：准备图标目录

```powershell
New-Item -ItemType Directory -Force "<你的项目>\docs\.vuepress\public\data"
Copy-Item ".\star.svg" -Destination "<你的项目>\docs\.vuepress\public\data\star.svg"
```

以后你自己的 SVG 都丢进这个目录即可，**一个文件 = 一个图标**，文件名就是图标名。

### 第 3 步：在 client.ts 中调用

编辑 `docs/.vuepress/client.ts`：

```ts
import { defineClientConfig } from 'vuepress/client'
import { registerCustomIcons } from './templates/register-icons'   // ← 新增

export default defineClientConfig({
  enhance({ app }) {
    registerCustomIcons('mr')   // ← 新增：注册为 mr:文件名，前缀可改
  },
})
```

### 第 4 步：重启并验证

重启开发服务（glob 是构建期展开的，新增文件后建议重启）：

```powershell
pnpm docs:dev
```

在任意 Markdown 正文里写一行（Plume 图标容器语法）：

```md
::mr:star =36px /#f00::
```

页面上出现一个 36px 的红色五角星，说明整条链路通了。

## 详细用法（注册后怎么引用图标）

以下四种用法的示例均已在源项目中核实（前缀按你注册时传的来，默认 `mr`）：

### 1. 文章 frontmatter 图标

```yaml
---
icon: mr:star
---
```

Plume 会在文章标题、文章列表卡片等处显示该图标。源项目实例：`VMware安装.md` 的 `icon: mr:vm`。

### 2. Markdown 正文图标容器（Plume 语法）

```md
::mr:star::                    ← 默认尺寸颜色
::mr:star =36px::              ← 指定尺寸
::mr:star =36px /#f00::        ← 指定尺寸 + 颜色
```

源项目实例：`Git.md` 里的 `github: ::mr:Git =36px /#f00::`。
注意：`/颜色` 只对 `fill="currentColor"`（或未写死 fill）的 SVG 生效；SVG 里写死了填充色的，颜色参数改不动它。

### 3. 主题配置里的图标字段（侧边栏/导航/集合）

```ts
// collections.ts 侧边栏条目
{ text: '代码块', link: '清理垃圾', icon: 'mr:star' }
```

源项目实例：`collections.ts` 第 222 行 `icon: 'mr:mr_row'`。导航栏 `navbar` 配置同理。

### 4. 自定义 Vue 组件中

```vue
<script setup>
import { VPIcon } from 'vuepress-theme-plume/client'
</script>

<template>
  <VPIcon name="mr:star" size="24px" color="#5086a1" />
</template>
```

或直接用 `@iconify/vue` 的 `<Icon icon="mr:star" />`，效果相同。

### 与在线图标共存

注册本地图标不影响 Iconify 在线图标：`mdi:home`、`logos:github` 这类仍走正常 Iconify 流程。只有 `mr:` 前缀（或你自定义的前缀）走本地。

## 日常维护

| 想做什么 | 怎么做 |
| --- | --- |
| 新增图标 | 把 `foo.svg` 丢进 `public/data/`，重启 dev，即可用 `mr:foo` |
| 删除图标 | 从 `public/data/` 删掉文件，重启 |
| 换前缀 | `registerCustomIcons('abc')` → 引用变为 `abc:文件名` |
| 换图标目录 | 见下方「路径约束」 |

## 路径约束（最容易踩的坑）

`import.meta.glob` 是 **Vite 构建期语法，路径必须是字符串字面量**，不能传变量、不能拼接。所以换目录只能改源码第 3 行：

| 注册器放置位置 | 第 3 行应改为 |
| --- | --- |
| `docs/.vuepress/templates/`（推荐，原样） | `'../public/data/*.svg'` |
| `docs/.vuepress/` 根目录 | `'./public/data/*.svg'` |
| 任意位置指向任意目录 | 从注册器文件出发的相对路径，如 `'../icons/*.svg'` |

## SVG 文件要求（三个硬性注意点）

1. **必须带 `viewBox`**：解析器只读 viewBox，不读 width/height 属性；没有 viewBox 会被硬套 `0 0 24 24` 视口，图形可能显示不全。
2. **不要依赖 `<defs>`**：defs 节点（渐变、滤镜、mask 定义）会被剔除，只适合纯路径/形状类图标。
3. **想跟随文字颜色就用 `currentColor`**：`fill="currentColor"` 的 SVG 才能被主题/容器的颜色参数控制（本包 `star.svg` 就是这种写法，可作模板）。

## 已知限制

- **SSR 不渲染**：解析用了浏览器 API（DOMParser），服务端阶段跳过注册，图标在客户端注水后才出现；对搜索引擎/无 JS 环境不可见，装饰性图标无影响。
- **仅限 Vite 体系**：`import.meta.glob` 是 Vite 专属，VuePress 2 / VitePress 可用；webpack 体系（VuePress 1）不能直接用。
- **用法 2 的容器语法是 Plume 专属**：VitePress 等其他主题没有 `::图标::` 语法，但 frontmatter、配置字段、Vue 组件三种用法按各自主题的图标字段接入即可，注册器本身与主题无关。

## 源项目对应位置（备查）

- 注册器：`docs/.vuepress/templates/register-icons.ts`
- 图标目录：`docs/.vuepress/public/data/`（12 个 SVG）
- 调用：`docs/.vuepress/client.ts` → `enhance()` 中 `registerCustomIcons('mr')`