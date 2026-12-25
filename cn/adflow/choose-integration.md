# 选择接入方式

从你已有的广告技术栈出发。每条指南包含所需的配置和验证步骤。

## 网站接入

<div aria-label="表格" class="adflow-table" role="region" tabindex="0"><table>
<thead>
<tr>
<th>你的情况</th>
<th>进入指南</th>
</tr>
</thead>
<tbody>
<tr>
<td>可以直接编辑网页，想安装一段 AdFlow 代码</td>
<td><a href="./adflow-sdk">网站直接安装 AdFlow JS Tag</a></td>
</tr>
<tr id="revolink">
<td>在按钮、文字、图片或开窗工具中填入一个网址，支持跳转到不同的落地页</td>
<td><a href="./revolink">Revolink 单链接接入</a></td>
</tr>
<tr>
<td>需要用 Prebid.js 自行配置 AdFlow S2S 竞价</td>
<td><a href="./s2s-integration">网站通过 Prebid.js 接入 AdFlow S2S</a></td>
</tr>
</tbody>
</table></div>

## 移动端 App 接入 {#mobile-app}

通过 Prebid Mobile SDK 接入 Android 或 iOS App，支持 Banner 和 Native。

- [移动端 App 接入（Prebid Mobile SDK）](./prebid-mobile-sdk)

## Telegram Mini App {#telegram-mini-app}

使用 TMA SDK 接入 Banner。要验证 Telegram WebView 中的 Native 展示，请在独立页面使用 Web Tag 测试。

- [Telegram Mini App 接入指南](./adflow-tma-sdk)

## 自有 GAM {#gam}

<div aria-label="表格" class="adflow-table" role="region" tabindex="0"><table>
<thead>
<tr>
<th>你的情况</th>
<th>进入指南</th>
</tr>
</thead>
<tbody>
<tr>
<td>已有 GAM，网页用 Prebid.js 做竞价</td>
<td><a href="./gam-prebid">自有 GAM + Prebid.js</a></td>
</tr>
<tr>
<td>已有 GAM，希望通过 GAM 创意调用 AdFlow JS Tag</td>
<td><a href="./gam-adflow-sdk">自有 GAM + AdFlow JS Tag（无 Prebid.js）</a></td>
</tr>
</tbody>
</table></div>

使用广告位时，请按<a href="./verify-and-launch">验证接入与上线</a>核对请求、展示和报表。
