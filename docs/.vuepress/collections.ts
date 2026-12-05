/**
 * @see https://theme-plume.vuejs.press/guide/collection/ 查看文档了解配置详情。
 *
 * Collections 配置文件，它在 `.vuepress/plume.config.ts` 中被导入。
 *
 * 请注意，你应该先在这里配置好 Collections，然后再启动 vuepress，主题会在启动 vuepress 时，
 * 读取这里配置的 Collections，然后在与 Collection 相关的 Markdown 文件中，自动生成 permalink。
 *
 * collection 的  type 为 `post` 时，表示为 文档列表类型（即没有侧边导航栏，有文档列表页）
 * 可用于实现如 博客、专栏 等以文章列表聚合形式的文档集合 （内容相对碎片化的）
 *
 * collection 的 type 为 `doc` 时，表示为文档类型（即有侧边导航栏）
 * 可用于实现如 笔记、知识库、文档等以侧边导航栏形式的文档集合 （内容强关联、成体系的）
 * 如果发现 侧边栏没有显示，那么请检查你的配置是否正确，以及 Markdown 文件中的 permalink
 * 是否是以对应的 Collection 配置的 link 的前缀开头。 是否展示侧边栏是根据 页面链接 的前缀 与 `collection.link`
 * 的前缀是否匹配来决定。
 */

/**
 * 在受支持的 IDE 中会智能提示配置项。
 *
 * - `defineCollections` 是用于定义 collection 集合的帮助函数
 * - `defineCollection` 是用于定义单个 collection 配置的帮助函数
 *
 * 通过 `defineCollection` 定义的 collection 配置，应该填入 `defineCollections` 中
 */
import { defineCollection, defineCollections } from 'vuepress-theme-plume'

const blog = defineCollection({
  type: 'post',
  dir: 'blog',
  title: 'Blog',
  link: '/blog/',
  categoriesTransform: (list) => list.map(c => ({
    ...c,
    name: ({ 'catalog-1': '我的分类', 'catalog-2': '技术' })[c.name] ?? c.name,
  })),

})

const demoDoc = defineCollection({
  type: 'doc',
  dir: 'demo',
  linkPrefix: '/demo',
  title: 'Demo',
  sidebar: ['', 'foo', 'bar'],
  // 根据文件结构自动生成侧边栏
  // sidebar: 'auto',
})


const lujing = '/GitHub/'

const GitHubDoc = defineCollection({
  type: 'doc',
  dir: 'GitHub',
  linkPrefix: '/xvzk',
  title: '指南',
  sidebarCollapsed: false, // 顶层分组默认展开


  sidebar: [
    {
      text: '电脑维护/软件',
      icon: 'mdi:lightbulb-on-outline',
      prefix: '电脑软件',
      collapsed: false, // 默认展开，显示为右箭头，点击展开
      items: [
        {
          text: '简介',
          link: '/GitHub/index',
          icon: 'mr:jianjie'
        },
        {
          text: 'VMware',
          link: `${lujing}/VMware/VMware`,
          icon: 'mr:vm',
          collapsed: true, //展开: false 不展开:  true
          items: [
            { text: 'VMware安装与下载', link: 'VMware/VMware安装' },
            { text: 'VMware优化', link: 'VMware/VMware优化' },
          ],
        },


        {
          text: 'Git',
          link: `${lujing}/Git/Git`,
          icon: 'mr:Git',
          collapsed: true, //展开: false 不展开:  true
          items: [
            { text: 'VMware安装与下载', link: 'VMware/VMware安装' },
            { text: 'VMware优化', link: 'VMware/VMware优化' },
          ],

        },
      ],

    },
    {
      text: '写作',
      icon: 'mdi:pencil-ruler',
      prefix: '实用技巧',
      items: [
        {
          text: 'markdown',
          icon: 'mr:qq1',
          prefix: 'markdown',
          collapsed: true, // 默认折叠，显示为右箭头，点击展开
          items: [
            { text: '基础语法', link: 'basic' },
            { text: '扩展语法', link: 'extend' },
          ],
        },
        { text: '代码块', link: '清理垃圾', icon: 'mr:mr_row' },
        { text: '代码演示', link: '123', icon: 'mdi:monitor' },
        { text: '图表', link: 'chart', icon: 'mdi:chart-line' },
        { text: '资源嵌入', link: 'embed', icon: 'mdi:play-box-multiple-outline' },
      ],
    },
    { link: '---' }, // 分组之间的水平分隔线
    {
      text: '功能',
      icon: 'mdi:cube-outline',
      prefix: '/features',
      items: [
        { text: '图标', link: 'icons', icon: 'mdi:emoticon-happy-outline' },
        { text: '内容搜索', link: 'search', icon: 'mdi:magnify' },
        { text: '图片预览', link: 'image-preview', icon: 'mdi:image-outline' },
        { text: '评论', link: 'comments', icon: 'mdi:comment-text-outline' },
        { text: '公告板', link: 'announcement', icon: 'mdi:bullhorn-outline' },
      ],
    },
  ],
} )

export default defineCollections([
  blog,
  demoDoc,
  GitHubDoc,
  // demoDocs,
])
