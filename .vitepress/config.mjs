import { copyFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const staticFiles = ['docs/images/logo.png', 'docs/protocol-test.html']

export default defineConfig({
  lang: 'zh-CN',
  title: 'Vivid Player 帮助中心',
  description: 'Vivid Player 的安装、功能组件和问题反馈说明',
  rewrites: { 'README.md': 'index.md' },
  markdown: {
    config(md) {
      const renderLink = md.renderer.rules.link_open
      md.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
        const token = tokens[index]
        const href = token.attrGet('href')
        if (href === '../README.md') token.attrSet('href', '../index.md')
        // The standalone tester must load as HTML outside the VitePress router.
        if (/^(?:\.\/)?protocol-test\.html(?:#|$)/.test(href ?? '')) {
          token.attrSet('target', '_self')
        }
        return renderLink(tokens, index, options, env, renderer)
      }
    },
  },
  themeConfig: {
    logo: '/docs/images/logo.png',
    nav: [{ text: '帮助首页', link: '/' }],
    footer: { message: '<a href="https://beian.miit.gov.cn/">粤ICP备2026070214号</a>' },
    outline: { level: [2, 3], label: '本页目录' },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '外观',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            noResultsText: '没有找到结果',
            resetButtonTitle: '清除搜索',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
  },
  async buildEnd({ outDir }) {
    for (const file of staticFiles) {
      const destination = join(outDir, file)
      await mkdir(dirname(destination), { recursive: true })
      await copyFile(join(projectRoot, file), destination)
    }
  },
})
