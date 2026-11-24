# 有請求，但沒有廣告顯示

適用於已確認目標版位送出請求，卻沒有看到廣告的情況。先準備可重現問題的網頁和版位 ID。

## 1. 確認是否有廣告傳回

檢查請求是否成功，以及競價是否傳回可用廣告。如果沒有出價或填充，請依照[你的接入方式](./choose-integration)核對版位、格式、尺寸和備援行為。

## 2. 檢查廣告是否顯示

有廣告傳回時，檢查目標容器在網頁上是否可見、尺寸是否符合版位，以及瀏覽器是否封鎖了資源。使用 GAM 時，請核對委刊項目和廣告素材是否命中，再依對應的 GAM 指南檢查顯示條件。

### 排查備援廣告來源 {#adflow-passback-check}

若版位是直接在網站安裝 SDK，請先開啟瀏覽器開發者工具，在 **Network** 勾選 **Preserve log**，再重新整理測試網頁。

1. **核對範本和競價回應。** 在 **Elements** 搜尋版位 ID，確認 `<template data-adflow-passback>` 緊接在 iframe 後方，且兩者位於同一個父元素下。在 **Network** 篩選 `/openrtb2/auction`，在回應的 `seatnonbid` 中找到同一版位對應的 `impid`，確認 `statuscode` 為 `0`（`NO_BID`）。主要請求須在競價時間預算內完成。有出價時，請繼續檢查主要廣告是否顯示。請參閱[設定範例](./adflow-sdk#adflow-passback)。
2. **確認 SDK 是否嘗試載入。** 在測試網頁的 AdFlow JS Tag 前暫時加入以下程式碼，再重新整理網頁。在 **Console** 看到目標版位 ID，表示 SDK 已嘗試在原本的 iframe 內載入備援內容。請在網頁上確認備援廣告是否實際顯示。

   ```html
   <script>
     document.addEventListener('adflow:nofill', (event) => {
       console.log('AdFlow passback', event.detail.placementId);
     });
   </script>
   ```

3. **排查已觸發但仍空白的版位。** 在 **Network** 依備援圖片檔名或第三方網域篩選請求，查看是否有逾時、載入失敗或遭封鎖的紀錄。在 **Console** 檢查內容安全政策（CSP）和指令碼錯誤。可先在測試網頁以一張已確認可存取的自有圖片取代第三方標籤，再測試同一版位無出價的情況。若圖片能顯示，請換回標籤，並向供應商核對網站授權、尺寸、iframe 使用限制和填充紀錄。若已傳回廣告素材，請在 **Elements** 檢查 iframe 和外層容器的尺寸及可見性。若 iframe 首次載入超過競價截止時間，SDK 會清除備援內容。

## 3. 使用對應工具重現問題

開啟[偵錯工具](./debuggers)，選擇廣告格式或 S2S，記錄與實際網頁表現的差異。如果回應正常但仍無法顯示，請將網頁、版位、測試時段及已移除敏感資訊的截圖提供給客戶經理。
