---
title: Telegram Mini App 常見問答
description: 排查 Telegram 啟動問題、Banner 或 Native 廣告未顯示、網域過濾及報表缺少曝光記錄的原因。
---

# Telegram Mini App 常見問答 {#tma-faq}

使用[機械人選單範例](./adflow-tma-sdk#adflow-tma-bot)前先確認測試隔離。每輪競價請一併記錄請求 ID、版位 ID 和測試時間。

## 開啟 `data-debug` 會切換至測試流量嗎？ {#isolation}

不會。即使填寫 `data-debug="false"`，只要屬性存在就會開啟日誌，關閉時請移除整個屬性。Modern 的 `debug` 也只控制日誌。隔離複測中，開啟日誌後請求仍帶有 `test: 0`。使用測試帳號、測試版位和測試身分前，請先與支援團隊確認投放和計費已隔離。

## 為甚麼請求按鈕無法使用？ {#launch}

[範例頁面](./adflow-tma-sdk#adflow-tma-example) 需要辨識到 Telegram 平台，並收到非空的 `initData`，才會啟用按鈕。請在手機上開啟與機械人的對話，再輕觸已設定的選單按鈕。直接開啟 HTTPS 連結時，瀏覽器也能載入 `Telegram.WebApp`，但 Mini App 可能尚未啟動。

如果按鈕仍無法使用，請核對透過 `/setmenubutton` 設定的網址、已發佈的頁面版本，以及 `telegram-web-app.js` 是否成功載入。在 Telegram 完成初始化前，重新導向及前端路由都要保留啟動參數。部分啟動方式不會提供 `initData`。請使用選單按鈕重試範例。

## 為甚麼在瀏覽器測試也會看到 App 請求？ {#preview}

TMA SDK 在 Telegram 以外也可以建立 `app` 請求。在 Chrome 看到 App 名稱、收到出價或看到 Banner，只能確認瀏覽器完成了相應步驟。請在目標手機上從機械人啟動 Mini App 重新測試，並記下平台名稱。

## 為甚麼沒有競價請求？ {#request}

核對 `data-account-id` 和 `data-placement-id` 是否屬於同一個 AdFlow 帳號。確認 SDK 載入時頁面上已有該 iframe。檢查 `window.__adflowTMA.slots`，並留意 AdFlow、Telegram 或 Prebid.js 有否遇到腳本錯誤、網絡問題或內容安全政策（CSP）限制。[安裝檢查](./install-check-qa) 只會查詢已有流量，不會發出測試請求。如已看到請求，但檢查仍顯示為零，請待資料處理完成，確認所選網站和版位一致後再試。

[範例頁面](./adflow-tma-sdk#adflow-tma-example)載入 AdFlow 腳本失敗時會在頁面顯示提示。其後如載入 Prebid.js 失敗，頁面可能仍顯示平台名稱。請在 Console 尋找 `Failed to load Prebid.js`，並在 Network 核對腳本請求。

## 為甚麼收到 HTTP 200 後版位仍是空白？ {#empty}

經典版腳本遇到沒有出價、請求失敗或逾時都可能隱藏 iframe。請在 Network 找到本輪 `/openrtb2/auction`，再配合 Prebid 事件判斷。

| 觀察結果 | 下一步 |
| --- | --- |
| HTTP 503 或 `bidderError` | 檢查請求狀態與回應錯誤。記下時間及請求 ID，交給支援團隊排查。 |
| `bidTimeout` | 比對回應時間與逾時設定，檢查回應是否延遲送達。 |
| HTTP 200，沒有對應出價 | 檢查 `seatbid` 和 `ext.errors`，向支援團隊確認有否過濾記錄。 |

單憑空白回應無法判斷原因。如有出價，請檢查廣告素材網址、iframe 寬度及實際顯示的內容。詳見[有請求，但沒有廣告展示](./no-ad-display)。

如果支援團隊確認請求命中 `SUPPLY_RULE:domain`，請比對頁面的最終主機名稱與版位所屬網站的登記網域。請客戶經理核查網域後再測試，並保留真實的請求來源及流量類型。改用 App 流量會測試另一種接入方式。

## 為甚麼 Native 版位會發出 Banner 請求，或隱藏 iframe？ {#native}

TMA SDK v1.0.0 只會建立 Banner 請求。請[另建頁面使用 Web Tag 測試兩個版位](./adflow-tma-sdk#adflow-tma-web)，並檢查請求是否包含 `imp[].native`。成功顯示 Native 廣告時，Web Tag 會隱藏原有的 iframe，並在旁邊插入帶有 `[data-adflow-native]` 屬性的卡片。請先查看卡片及圖片，再判斷版位是否空白。請預留足夠空間顯示整張卡片，避免按圖片高度裁切內容。

## 為甚麼重試會夾帶舊版位，或有素材卻看不到廣告？ {#retry}

Modern v2.0.0 分開請求 A、B 時，第二輪可能同時包含 A 和 B。A 首次沒有出價，重試時可能出現兩個 A，容器仍為 `display: none`。即使容器高度為零，素材的追蹤像素也可能觸發。

請等候所有容器就緒後，[合併為一次請求](./adflow-tma-sdk#adflow-tma-prepare)，避免自動重試或反覆掛載。如需獨立複測，請重新開啟頁面。比對 `imp[]` 內的版位 ID，檢查容器的實際顯示樣式、高度及螢幕上的素材。

## 為甚麼廣告已顯示，報表的曝光次數仍為零？ {#report}

贏標通知、素材顯示、曝光記錄和點擊是不同事件。每次顯示廣告時，請確認每個預期的曝光追蹤器各收到一次曝光上報。待[報表資料處理完成](./report-data-issues)後，再核對版位、時區及日期範圍。單憑點擊或到訪着陸頁無法確認曝光已記錄。請勿點擊正在投放的廣告來測試接收情況。

## 聯絡支援團隊時應提供哪些資料？ {#support}

請提供頁面的主機名稱和路徑、從機械人啟動的方式、手機作業系統、Telegram 版本、SDK 版本、廣告格式及尺寸、版位 ID、測試時間及時區、競價 ID，以及已遮蓋敏感資料的螢幕截圖。如有請求中的 `imp[].id` 和曝光 ID，請一併提供。分享前請移除網址參數、Bot Token、`initData`、Cookie、IP 位址及用戶識別資料。

亦請檢查請求內容。即使網址已清理，經典 SDK 仍可能傳入 `user.ext.telegram_user_id`。請遮蓋該欄位後才分享。
