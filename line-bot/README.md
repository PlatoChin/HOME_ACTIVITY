# LINE 家庭小幫手

## 建立 LINE 官方帳號（第一次設定）
1. 打開 https://manager.line.biz/ ，用你的 LINE 帳號登入，點「建立新帳號」，名稱填「秦家小暖暖」。
2. 進到帳號管理頁 → 右上「設定」→ 左側「Messaging API」→「啟用 Messaging API」，選或建立一個 Provider。
3. 到 https://developers.line.biz/console/ 找到這個 channel：
   - Messaging API 分頁：按「Issue」產生 Channel access token，並用手機掃 QR code 加小助理好友。
   - Basic settings 分頁最下方：複製 Your user ID（U 開頭）。

## 每日提醒（已上線）
GitHub Actions 每天台北時間 8:00 執行 `scripts/line-reminder.mjs`，在聚會、旅遊前 3 天、前 1 天、當天，以及家人生日前 3 天和當天推播。
需要 repo Secrets：`LINE_CHANNEL_ACCESS_TOKEN`、`LINE_USER_ID`。到 Actions →「LINE 家庭小幫手」→ Run workflow 可傳測試訊息。

## AI 小助理（Google Apps Script）
在 LINE 裡跟小助理說話（按手機鍵盤的麥克風用說的也可以），它用 Claude AI 回答，認得家人稱呼和近期活動，遇到可疑訊息會提醒可能是詐騙。
對話記在你自己的 Google 試算表（不放進這個公開 repo），Claude 需要時可以讀。
沒設定 `ANTHROPIC_API_KEY` 時，只回覆「近期活動」「生日」「說明」指令。

1. 在 Google 雲端硬碟新增試算表，例如「秦家小暖暖訊息」。
2. 試算表選單：擴充功能 → Apps Script，把 `Code.gs` 的內容整份貼上，儲存。
3. 左側齒輪「專案設定」→ 指令碼屬性，新增：
   - `LINE_CHANNEL_ACCESS_TOKEN`：LINE channel 的 access token
   - `LINE_USER_ID`：家人的 user ID，逗號分隔
   - `USER_NAMES`：稱呼對應，例如 `Uaaa:大舅,Ubbb:奶奶`（小助理會依對象調整說法，對奶奶用簡單短句）
   - `ANTHROPIC_API_KEY`：到 console.anthropic.com 建立的 API 金鑰（依用量付費）
4. 右上「部署」→ 新增部署作業 → 類型選「網頁應用程式」：執行身分「我」，存取權「所有人」。按部署並授權，複製網址（`https://script.google.com/macros/s/…/exec`）。
5. LINE Developers → 你的 channel → Messaging API：Webhook URL 貼上該網址，打開「Use webhook」。
   （按 Verify 可能顯示錯誤，這是 Apps Script 轉址造成的，訊息仍會送達；直接在 LINE 傳「說明」測試。）
6. 同一頁把「Auto-reply messages」關掉，免得 LINE 官方預設回覆蓋過小幫手。

## 傳照片給小暖暖
在 LINE 直接傳照片（藥袋、帳單、通知單、可疑訊息截圖都可以），小暖暖會看完用文字說明重點，之後可以接著追問。照片不會存下來，試算表只記「[圖片]」。看圖可能看錯，藥品和重要日期請再核對。

想把照片（例如班表、課表）存起來以後查：傳完照片後回「存成資料 名稱」，例如「存成資料 珮珮1月班表」。小暖暖會整理成表格，存成「資料-名稱」工作表（同名時加 (2)，不會蓋掉舊的），請到試算表核對內容。最後一張照片記 6 小時。

## 讓小暖暖查資料
在同一份試算表新增工作表，名稱用「資料」開頭，例如「資料-珮珮班表」。第一列寫欄位名稱（例如 日期、班別），下面一列一筆。
小暖暖回答時會讀所有「資料」開頭的工作表，不用改程式也不用重新部署。資料只在你的試算表裡，不會放進這個公開 repo。

## 教奶奶用說的（Android / Gboard）
1. 在小助理的聊天室，點一下下面打字的地方，鍵盤會跳出來。
2. 按鍵盤右上角的麥克風 🎤。
3. 對著手機說話，字會自己出現。
4. 說完按綠色的送出箭頭。
（看不到麥克風時：手機「設定 → 系統 → 鍵盤 → Gboard → 語音輸入」打開。）

## 加家人進來（例如奶奶）
1. 請奶奶用手機掃 LINE Developers → Messaging API 頁的 QR code，加小助理好友。
2. 奶奶隨便傳一句話，小助理會回一串 U 開頭的代碼。
3. 把代碼加進指令碼屬性的 `LINE_USER_ID` 和 `USER_NAMES`（例如 `,Ubbb:奶奶`）。想讓奶奶也收到每日提醒，也加進 GitHub Secrets 的 `LINE_USER_ID`。

注意：Apps Script 讀不到 LINE 的簽章標頭，所以程式只處理 `LINE_USER_ID` 名單裡的人傳的訊息。網頁應用程式網址請不要公開。
修改 `Code.gs` 後要在「部署 → 管理部署作業」編輯並選「新版本」，改動才會生效。
