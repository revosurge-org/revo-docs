---
title: 移動端 App 常見問答
---

# 移動端 App 常見問答 {#pbm-faq}

[移動端 App 接入指南](./prebid-mobile-sdk)

## 為甚麼 App 沒有廣告？ {#pbm-reference-app-verification}

| 觀察結果 | 核對項 |
| --- | --- |
| PBS 返回空 `seatbid` 或 0 bid | 核對 Account、Placement 或 stored impression 配置、`app.bundle`、格式及尺寸。同時檢查 `ext.errors`，其中的上游 HTTP 500 需按服務錯誤排查，即使除錯記錄顯示 `status: 0` |
| GAM + Prebid 僅有 `hb_cache_id_local` | 用 PBS 響應中的實際 bid 和 GAM line item 使用的 targeting 判斷競價是否成功 |
| GAM 返回 no-fill | 核對廣告單元路徑、Web/App 庫存定向、尺寸、line item 狀態及結束時間、素材關聯。GAM + Prebid 還要核對傳入的 targeting |
| 已有 bid 或 GAM 素材，但畫面空白 | 確認素材適用於當前 App 容器，檢查載入和渲染回調。Native 檢查標題與主圖是否渲染，另行驗證曝光與點擊 |

::: tip
保留同一次測試的 PBS request ID、bid 數、targeting、GAM 返回結果及展示截圖。Web GPT 與原生 Google Mobile Ads SDK 分開驗收。測試 App 中的幣種、價格粒度及除錯設定應按生產配置核對，分享日誌前移除設備標識、IP 等敏感欄位。
:::

## 為甚麼 App 收不到出價？ {#pbm-faq-no-bids}

| 檢查項 | 說明 |
| --- | --- |
| SDK 是否初始化成功？ | `initializeSdk` 回調應返回 `SUCCEEDED`，否則檢查服務地址和網絡 |
| Account ID 是否正確？ | 需與 Revosurge 分配的 Account ID 一致 |
| Config ID 是否正確？ | 未知的 Config ID 不會返回競價，請與 Revosurge 對接人確認 |
| 尺寸是否匹配？ | 廣告尺寸需與 Config ID 配置的尺寸一致 |

1. SDK 未初始化，或在初始化完成前就請求了廣告
2. Account ID 或 Config ID 填寫錯誤
3. 超時設置過短（建議至少 2000ms）
4. iOS 未彈出 App Tracking Transparency 授權，無法傳遞 IDFA，可能導致填充率降低

## 如何判斷 Push 未配對指定活動？ {#pbm-faq-push-campaign}

先在同一請求核對 Placement、`type=push`、Native 素材資產、環境和回應。空的 `seatbid` 表示此次未回傳出價。要確認指定活動在哪一個條件被篩選掉，請以 request ID 查詢競價端的活動配對及篩選記錄。

---

如需技术支持，请联系 Revosurge 技术团队。
