# 有请求，但没有广告展示


<p>适合已经确认目标版位发出请求，却没有看到广告的情况。先准备可复现的页面和广告位 ID。</p>
<h2 id="1-确认是否有广告返回">1. 确认是否有广告返回</h2>
<p>检查请求是否成功，以及竞价是否返回可用广告。无报价或无填充时，按<a href="./choose-integration">你的接入方式</a>核对版位、格式、尺寸和对应的回退行为。</p>
<h2 id="2-检查广告是否渲染">2. 检查广告是否渲染</h2>
<p>有广告返回时，检查目标广告容器是否在页面中可见，尺寸和广告位是否匹配，以及浏览器是否拦截了资源。使用 GAM 的 Publisher 核对 line item 和创意是否命中，再按对应的 GAM 指南检查渲染条件。</p>
<h3 id="adflow-passback-check">自助检查备用广告源</h3>
<p>网站直装的广告位可以按以下步骤检查。先打开浏览器开发者工具，在 Network 勾选 Preserve log，再刷新测试页面。</p>
<p><strong>1. 核对模板和竞价响应。</strong>在 Elements 搜索广告位 ID，确认该 iframe 后面紧邻 <code>&lt;template data-adflow-passback&gt;</code>，并且两者在同一个父元素下。在 Network 筛选 <code>/openrtb2/auction</code>，在响应的 <code>seatnonbid</code> 中找到同一广告位对应的 <code>impid</code>，确认 <code>statuscode</code> 为 <code>0</code>（<code>NO_BID</code>）。主请求须在竞价时间预算内完成。有出价时继续检查主广告渲染。<a href="./adflow-sdk#adflow-passback">查看配置示例</a>。</p>
<p><strong>2. 确认 SDK 是否尝试加载。</strong>在测试页面的 AdFlow JS Tag 前临时加入以下代码，再刷新页面。在 Console 中看到目标广告位 ID，表示 SDK 已尝试在原 iframe 内加载备用内容。实际展示以页面上的广告为准。</p>

```html
<script>
  document.addEventListener('adflow:nofill', (event) => {
    console.log('AdFlow passback', event.detail.placementId);
  });
</script>
```

<p><strong>3. 已触发但仍然空白。</strong>在 Network 按备用图片文件名或第三方域名筛选请求，查看是否有超时、加载失败或被拦截的记录。在 Console 检查内容安全策略（CSP）和脚本错误。可以在测试页面先用一张已确认可访问的自有图片替换第三方 Tag，再复测同一广告位的无报价场景。若图片能显示，换回 Tag 并在服务商侧核对站点授权、尺寸、iframe 使用限制和填充记录。若已有创意返回，在 Elements 检查 iframe 及外层容器的尺寸和可见性。若 iframe 首次加载超过竞价截止时间，SDK 会清理备用内容。</p>
<h2 id="3-用对应工具复现">3. 用对应工具复现</h2>
<p>进入<a href="./debuggers">调试工具</a>选择你的广告格式或 S2S，记录与实际网页表现的差异。如果返回正常但始终无法展示，请把页面、版位、测试时段和脱敏截图交给客户经理。</p>
