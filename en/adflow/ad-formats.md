---
pageClass: adflow-doc-page
---

# Ad formats and sizes

> Planned for this release. Use these instructions once the corresponding features are live.

Direct website integration supports Banner, Native, In-page Push, Pop, and Push. For Banner, use the sizes offered when creating the placement and match the page container and any GAM or Prebid.js size mappings.

<div class="adflow-table" role="region" aria-label="Ad formats" tabindex="0">

| Format | Typical use |
| --- | --- |
| Banner | Fixed-size placement in the page. |
| Native | Blends into page content such as a feed. |
| In-page Push | Displays a notification-style ad within the page. |
| Pop | Triggers on the interaction specified in the integration guide. |
| Push | Follow the guide and check browser permissions. |

</div>

## Banner sizes {#banner-sizes}

Sizes are shown as width × height in pixels. Use the sizes offered when creating a placement.

| Orientation | Size (width × height, px) |
| --- | --- |
| Landscape | 300×50, 320×50, 300×100, 320×100, 468×60, 728×90, 900×250, 970×250, 480×320 |
| Square and near-square | 200×200, 250×250, 300×250, 320×250, 336×280, 300×300 |
| Portrait | 120×600, 160×600, 300×600, 320×480, 768×1024 |

After creating the placement, open its details and verify the width and height. If the integration uses a GAM ad unit or Prebid.js placement, use the relevant guide to check the size mapping.
