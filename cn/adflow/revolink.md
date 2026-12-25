---
title: Revolink 单链接接入
description: 获取 Revolink 网址，添加到网站按钮、文字或图片链接，或用作开窗工具的 Direct Link。
---

# Revolink 单链接接入 {#revolink}

把 **Revolink 网址**设为按钮、文字或图片的目标地址。访客点击后，浏览器会跳转到落地页。无需安装 AdFlow JS Tag，也无需填写广告位 ID。

## 1. 获取 Revolink 网址 {#requirements}

向 AdFlow 客户经理提供**账号 ID、来源域名**（含子域名，例如 `news.example.com`）、**放置位置**和**打开方式**（当前页、新标签页或 Popunder）。确认开通范围后，复制为该网站分配的完整 HTTPS 网址。

## 2. 将网址添加到网站 {#setup}

按你的网站配置方式，任选以下一种。

### 在网站后台添加 {#website}

1. 在页面编辑器中选中要添加链接的按钮、文字或图片。
2. 打开链接设置，将 Revolink 网址粘贴到「链接地址」或「目标网址」。
3. 选择在当前页或新标签页打开，保存页面。

### 直接编辑 HTML {#html-link}

将示例中的 `https://example.invalid/revolink` 替换为收到的完整网址，再把代码放到页面上希望访客点击的位置。

**文字链接，在当前页打开**

```html
<a href="https://example.invalid/revolink">查看赞助内容</a>
```

**图片链接，在新标签页打开**。将 `src` 换成你的网站图片路径。

```html
<a href="https://example.invalid/revolink" target="_blank" rel="noopener">
  <img src="/images/sponsor.jpg" alt="查看赞助内容">
</a>
```

### 作为 Direct Link 使用 {#open-window}

如果已有的开窗工具（如 Popunder）只需填写一个网址，且支持 HTTP `302` 跳转，将同一条 Revolink 粘贴到**目标网址（Destination URL / Direct URL）**并保存。由工具在访客点击时打开链接，无需另写开窗脚本。

::: tip 保留原始网址
请仅在已获准的来源使用分配的网址。入口网址固定，落地页可能变化。不要追加参数，也不要用跳转后的地址替换入口网址。
:::

[Revolink 常见问题与错误码](./revolink-qa)

<script setup>
import { useRevolinkHelpRedirect } from '../../.vitepress/theme/composables/useRevolinkHelpRedirect'
useRevolinkHelpRedirect()
</script>
