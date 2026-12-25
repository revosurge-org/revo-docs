---
title: 有请求，但没有广告展示
description: 按请求、出价、中选和曝光定位广告位空白的原因，区分未出价、超时、渲染失败和报表延迟。
---

# 有请求，但没有广告展示

**安装检查通过后，广告位仍可能空白。** 报表有请求（Requests），表示 AdFlow 收到了广告机会。买方自行决定是否出价（Bid）。即使出价中选（Win），广告也要实际加载并上报，才可能记录曝光（Impression）。仅凭请求或出价无法确认[收益](./billing)。

先选定同一个账号、网站、广告位、国家或地区和时间段，核对时区和[报表更新时间](./report-data-issues)。不要把广告位列表的「近 3 天」请求量与「今天」的曝光量直接比较。使用单个 URL 的发布商请看 [Revolink 跳转排查](./revolink-qa)。

<div class="adflow-table" role="region" aria-label="按广告位数据定位问题" tabindex="0">

| 你看到的数据 | 先查哪一步 |
| --- | --- |
| 请求量为 0 | 核对报表范围，再查[页面是否触发请求、请求是否到达](./install-check-qa)。 |
| 有请求，出价和曝光都为 0 | 先查[本次为何没有可用出价](#no-bid)。暂时不用重装代码。 |
| 有出价，曝光为 0 | 先确认这次出价是否中选，再查[广告加载与曝光记录](#bid-no-impression)。 |
| 已看到广告，报表曝光为 0 | 确认是 AdFlow 广告还是其他广告源的内容，再查[曝光上报和报表范围](./report-data-issues)。 |

</div>

## 1. 确认是否有广告返回 {#1-确认是否有广告返回}

### 为什么只有请求，没有出价和曝光？ {#no-bid}

例如，同一广告位当天有 **1,000 次请求、0 次出价、0 次曝光**，出价率为 **0%**。这段时间没有记录到可用于展示的 AdFlow 出价，因此应先查竞价环节。仅凭这三个数无法确定具体原因。若请求量为 0，出价率无法计算。报表尚未更新或数值为空时，也不要按 0% 解读。

- **先核对广告位。** 确认账号、网站和广告位已启用，实际域名（含子域名）与广告位归属一致，广告格式和尺寸正确。网站直装还要核对 `data-account-id` 和 `data-placement-id`。配置不符可能使请求被拒绝或过滤。
- **再看需求是否匹配。** 例如，某买方只投印度的 300×250 Banner，其他地区或尺寸就不符合这笔需求。设备、浏览器、预算、投放时段、频次限制和底价也可能影响出价。可对照该广告位过去有出价的地区、设备和时段。具体原因请客户经理按请求记录核实。
- **区分未出价与请求失败。** 明确的 `NO_BID` 表示对应买方对这次机会没有报价。超时、网络错误、响应无效或出价被过滤也可能导致没有可用广告。单凭广告位空白或 HTTP `200` 无法区分。

**空白广告位怎么处理？** 网站直装时，可以为明确未出价的情况[设置备用广告源](./adflow-sdk#adflow-passback)。备用内容来自其他广告源时，请在对应服务商处核对曝光。不要通过反复刷新或点击自己的广告来验证填充。

### 怎样确认未出价（NO_BID）？ {#auction-response}

在浏览器 **Network** 面板保留日志，找到对应的 `/openrtb2/auction`。一个请求可以包含多个广告位。先在请求里找到目标广告位的 `imp[].id`，再检查对应买方的 `seatbid[].bid[].impid` 是否与它相同。其他广告位有出价，不能证明这个广告位有出价。

如果浏览器显示请求失败或超时，先查网络和请求耗时。若响应提供 `seatnonbid`，核对对应买方和 `impid` 的 `statuscode`。其中 `0` 表示 `NO_BID`。若未提供原因，保留请求 ID、耗时和 `ext.errors`（如有），请支持团队核对。参见 [Prebid Server 竞价响应说明](https://docs.prebid.org/prebid-server/endpoints/openrtb2/pbs-endpoint-auction.html)。

## 2. 检查广告是否渲染 {#2-检查广告是否渲染}

### 有出价，为什么还没有曝光？ {#bid-no-impression}

先确认同一次竞价最终选择了哪个广告源。其他买方胜出、出价返回太晚，或 GAM 选择了其他素材时，这次 AdFlow 出价都可能没有曝光。

- **使用 GAM 时**，按接入顺序检查。[Prebid.js + GAM](./gam-prebid) 先查本轮 `hb_pb` 等定向值和实际命中的订单项、素材。[GAM + AdFlow JS Tag](./gam-adflow-sdk) 先查 GAM 是否返回了指定素材，再查 `adflow.js` 是否执行并发起请求。
- **确认中选后**，检查创意内容是否为空、资源是否加载成功、容器或 iframe 是否隐藏或尺寸为零。查看 **Console** 中的脚本、内容安全策略（CSP）或浏览器拦截提示。Pop 还要核对点击和拦窗，Push 要核对通知权限。
- **广告已经出现时**，核对曝光请求是否发出、被拦截或中断。用户提前离开也可能影响记录。若报表已有曝光但本人没看到，先核对具体访问、设备和时间，汇总数据无法证明某一次访问展示了广告。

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

## 3. 用对应工具复现 {#3-用对应工具复现}

在[调试工具](./debuggers)选择对应的广告格式或 S2S。若同一广告位持续没有出价，或确认中选后仍无曝光，请把以下资料交给客户经理。

- 去掉查询参数的页面地址、广告位 ID、接入方式、广告格式和尺寸。
- 发生时间及时区、国家或地区、设备和浏览器，以及同一时段的请求量、出价量和曝光量。
- 同一次竞价的脱敏请求 ID、响应状态和耗时、页面及 Network / Console 截图。使用 GAM 时附上实际命中的订单项和素材。

请遮盖 Cookie、令牌、访客标识和其他个人信息，无需发送完整的网络日志。
