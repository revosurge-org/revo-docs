---
title: 行動裝置 App 常見問答
---

# 行動裝置 App 常見問答 {#pbm-faq}

[行動裝置 App 接入指南](./prebid-mobile-sdk)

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

## 怎樣判斷 Push 沒有匹配到指定活動？ {#pbm-faq-push-campaign}

網頁 Push 調試時，在同一請求內先核對 Placement、`type=push`、Native 資產、環境和響應。空 `seatbid` 只能說明這次沒有回傳出價。要確認某個活動在哪個條件被篩掉，需要用 request ID 在競價側查詢活動匹配與過濾記錄。

如需技術支持，請聯繫 Revosurge 技術團隊。
