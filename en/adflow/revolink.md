---
title: Add a Revolink URL
description: Add Revolink to a button, text link or image, or use it as a Direct Link in a popup tool.
---

# Add a Revolink URL {#revolink}

Set the destination of a button, text link or image to your **Revolink URL**. When a visitor clicks, the browser redirects to a landing page. You don’t need the AdFlow JS Tag or a placement ID.

## 1. Get your Revolink URL {#requirements}

Give your AdFlow account manager your **account ID**, **source domain** including any subdomain (such as `news.example.com`), **where the link will appear** and **how it will open** (current tab, new tab or popunder). Once your account manager confirms the approved use, copy the full HTTPS URL assigned to your site.

## 2. Add the URL to your site {#setup}

Choose one of the following methods.

### Use your site editor {#website}

1. Select the button, text or image you want visitors to click.
2. Open the link settings and paste the Revolink URL into the **Link URL** or **Destination URL** field.
3. Choose the current tab or a new tab, then save the page.

### Edit the HTML directly {#html-link}

Replace `https://example.invalid/revolink` with the full URL you received. Paste the snippet where you want the link to appear.

**Text link in the current tab**

```html
<a href="https://example.invalid/revolink">View sponsored content</a>
```

**Image link in a new tab**. Replace `src` with the path to your image.

```html
<a href="https://example.invalid/revolink" target="_blank" rel="noopener">
  <img src="/images/sponsor.jpg" alt="View sponsored content">
</a>
```

### Use Revolink as a Direct Link {#open-window}

If your popup or popunder tool accepts a single URL and supports HTTP `302` redirects, paste the same Revolink URL into **Destination URL** or **Direct URL** and save. Let the tool open the link on a visitor’s click. You don’t need another popup script.

::: tip Keep the original URL
Use your assigned URL only on approved sites. The entry URL stays the same, but the landing page can change. Don’t append parameters or replace the entry URL with the final address.
:::

[Revolink FAQ and error codes](./revolink-qa)

<script setup>
import { useRevolinkHelpRedirect } from '../../.vitepress/theme/composables/useRevolinkHelpRedirect'
useRevolinkHelpRedirect()
</script>
