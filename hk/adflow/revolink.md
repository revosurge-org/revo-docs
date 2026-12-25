---
title: Revolink 單一網址接入
description: 取得 Revolink 網址並加到按鈕、文字或圖片連結。亦可用作開窗工具的 Direct Link。
---

# Revolink 單一網址接入 {#revolink}

將 **Revolink 網址**設為按鈕、文字或圖片的目標網址。訪客點擊後，瀏覽器會重新導向至到達網頁。無需安裝 AdFlow JS Tag 或填寫版位 ID。

## 1. 取得 Revolink 網址 {#requirements}

向 AdFlow 客戶經理提供**帳戶 ID、來源網域**（包括子網域，例如 `news.example.com`）、**放置位置**及**開啟方式**（目前分頁、新分頁或 Popunder）。確認開通範圍後，複製為該網站分配的完整 HTTPS 網址。

## 2. 將網址加到網站 {#setup}

請按網站的設定方式，選擇以下其中一種。

### 在網站後台加入連結 {#website}

1. 在網頁編輯器中選取要加入連結的按鈕、文字或圖片。
2. 開啟連結設定，將 Revolink 網址貼到「連結地址」或「目標網址」。
3. 選擇在目前分頁或新分頁開啟，然後儲存網頁。

### 直接編輯 HTML {#html-link}

將範例中的 `https://example.invalid/revolink` 換成收到的完整網址，再將程式碼放在網頁上希望訪客點擊的位置。

**文字連結，在目前分頁開啟**

```html
<a href="https://example.invalid/revolink">查看贊助內容</a>
```

**圖片連結，在新分頁開啟**。將 `src` 換成網站的圖片路徑。

```html
<a href="https://example.invalid/revolink" target="_blank" rel="noopener">
  <img src="/images/sponsor.jpg" alt="查看贊助內容">
</a>
```

### 作為 Direct Link 使用 {#open-window}

如現有的開窗工具（例如 Popunder）只需填寫一個網址，而且支援 HTTP `302` 重新導向，將同一條 Revolink 貼到**目標網址（Destination URL / Direct URL）**並儲存。由工具在訪客點擊時開啟連結，無需另加開窗指令碼。

::: tip 保留原始網址
請只在已獲批准的來源使用分配的網址。入口網址固定，到達網頁可能改變。請勿加入參數或以重新導向後的網址取代入口網址。
:::

[Revolink 常見問題與錯誤碼](./revolink-qa)

<script setup>
import { useRevolinkHelpRedirect } from '../../.vitepress/theme/composables/useRevolinkHelpRedirect'
useRevolinkHelpRedirect()
</script>
