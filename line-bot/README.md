# LINE 家庭小幫手

## 每日提醒（已上線）
GitHub Actions 每天台北時間 8:00 執行 `scripts/line-reminder.mjs`，在聚會、旅遊前 3 天、前 1 天、當天，以及家人生日前 3 天和當天推播。
需要 repo Secrets：`LINE_CHANNEL_ACCESS_TOKEN`、`LINE_USER_ID`。到 Actions →「LINE 家庭小幫手」→ Run workflow 可傳測試訊息。

## 雙向對話（Google Apps Script）
LINE 訊息記在你自己的 Google 試算表（不放進這個公開 repo）。

1. 在 Google 雲端硬碟新增試算表，例如「秦家小幫手訊息」。
2. 試算表選單：擴充功能 → Apps Script，把 `Code.gs` 的內容整份貼上，儲存。
3. 左側齒輪「專案設定」→ 指令碼屬性，新增 `LINE_CHANNEL_ACCESS_TOKEN` 和 `LINE_USER_ID`。
4. 右上「部署」→ 新增部署作業 → 類型選「網頁應用程式」：執行身分「我」，存取權「所有人」。按部署並授權，複製網址（`https://script.google.com/macros/s/…/exec`）。
5. LINE Developers → 你的 channel → Messaging API：Webhook URL 貼上該網址，打開「Use webhook」。
   （按 Verify 可能顯示錯誤，這是 Apps Script 轉址造成的，訊息仍會送達；直接在 LINE 傳「說明」測試。）
6. 同一頁把「Auto-reply messages」關掉，免得 LINE 官方預設回覆蓋過小幫手。

注意：Apps Script 讀不到 LINE 的簽章標頭，所以程式只處理 `LINE_USER_ID` 名單裡的人傳的訊息。網頁應用程式網址請不要公開。
修改 `Code.gs` 後要在「部署 → 管理部署作業」編輯並選「新版本」，改動才會生效。
