---
title: 行動裝置 App 常見問答
---

# 行動裝置 App 常見問答 {#pbm-faq}

## 為什麼 App 沒有廣告？ {#pbm-reference-app-verification}

| 觀察結果 | 核對項 |
| --- | --- |
| PBS 回傳空 `seatbid` 或 0 bid | 核對 Account、Placement 或 stored impression 配置、`app.bundle`、格式及尺寸。同時檢查 `ext.errors`，其中的上游 HTTP 500 需按服務錯誤排查，即使調試記錄顯示 `status: 0`。 |
| GAM + Prebid 僅有 `hb_cache_id_local` | 用 PBS 響應中的實際 bid 和 GAM line item 使用的 targeting 判斷競價是否成功。 |
| GAM 回傳 no-fill | 核對廣告單元路徑、App 庫存定向、尺寸、line item 狀態及結束時間、素材關聯。GAM + Prebid 還要核對傳入的 targeting。 |
| 已有 bid 或 GAM 素材，但畫面空白 | 確認素材適用於當前 App 容器，檢查加載和渲染回調。Native 檢查標題與主圖是否渲染，另行驗證曝光與點按。 |

保留同一次測試的 PBS request ID、bid 數、targeting、GAM 回傳結果及展示截圖。測試 App 中的幣種、價格粒度及調試設置應按生產配置核對。分享日誌前移除設備標識、IP 等敏感字段。

## 為什麼 App 中收不到競價？ {#pbm-faq-no-bids}

| 檢查項 | 說明 |
| --- | --- |
| SDK 是否初始化成功？ | 查看初始化回調。失敗時先檢查服務地址和網絡。 |
| Account ID 是否正確？ | 需與 Revosurge 分配的 Account ID 一致。 |
| Config ID 是否正確？ | 未知的 Config ID 不會回傳競價，請與 Revosurge 對接人確認。 |
| 尺寸是否匹配？ | 廣告尺寸需與 Config ID 配置的尺寸一致。 |

- 核對是否在初始化完成前就請求了廣告。
- 排查超時設置。原生 App 的時限以實際聯合測試配置為準。
- iOS 無法取得 IDFA 時，仍可驗證請求、回填及渲染。按 App 的隱私設置核對可傳送的字段。

如需技術支持，請聯繫 Revosurge 技術團隊。

## AdMob 接入常見問答 {#admob-faq}

### 為什麼切到 Banner 後仍然呼叫 Native adapter？

檢查 Ad Inspector 是否仍啟用 Native 單源測試。此設定對測試裝置的後續請求生效。停止該測試，選擇 Banner adapter 或恢復共享模式，再重新啟動 App。

### 為什麼有出價卻顯示無填充或缺少 Response ID？

先用同一次請求核對 Prebid 回應裡的 Native 素材、得標出價和 SDK 本地快取。內嵌素材存在時，檢查目前 SDK 的選標是否依賴伺服器端快取 ID。若 Custom Event 已載入但 React Native 橋接層回報缺少 Google Response ID，可為已成功載入的廣告使用穩定的本地識別碼，統一用於渲染、事件和釋放。

### 為什麼 AdFlow 有點擊而 AdMob 報表沒有？

Google 的測試模式事件不會進入帳號報表。單獨核對 App 是否向 Google SDK 轉發點擊、測試到達頁是否開啟，以及 AdFlow 是否按 Click ID 入庫。若只開啟了瀏覽器的首次設定頁，需在瀏覽器準備好後複測到達頁。 [Google iOS 測試廣告](https://developers.google.com/admob/ios/test-ads) · [Google Android 測試廣告](https://developers.google.com/admob/android/test-ads)

### 為什麼 Banner 點擊已入庫，手機卻沒有開啟到達頁？

點擊上報與開啟頁面是兩個步驟。可用同一 Click ID 核對 AdFlow 的點擊記錄，再查看 Prebid 的 URL handler 日誌和瀏覽器是否進入前景。若日誌顯示 `Failed to handleUrl`，記錄請求時間、Android 版本和 SDK 版本，排查點擊連結重新導向與瀏覽器啟動。
