# HOME_ACTIVITY

記錄所有家庭活動，並提供家庭入口網站（含家庭聚會入口）。

## 家庭入口網站

純靜態網頁，不需要安裝任何東西，直接用瀏覽器開 `index.html` 就能看。

| 頁面 | 內容 |
| --- | --- |
| `index.html` | 首頁：各入口與最近的活動 |
| `trips.html` | 家庭旅遊：每一趟旅遊的列表 |
| `trip.html?id=...` | 單趟旅遊：行前提醒、每日行程、備案、相簿 |
| `gatherings.html` | 家庭聚會：即將到來與過去的聚會 |
| `activities.html` | 活動紀錄：全家所有活動的時間軸 |
| `album.html` | 活動相簿：每一年的活動，每個活動一張代表照（資料在 `assets/album.js`，照片在 `photos/album/`） |

### 新增一筆活動

編輯 `assets/activities.js`，在陣列裡加一筆：

```js
{ date: "2027-01-01", title: "元旦爬山", type: "旅遊", place: "陽明山", people: "全家", note: "", link: "" },
```

`type` 設為 `"聚會"` 的活動會同時出現在家庭聚會頁。`link` 可以放相簿網址。

### 新增一趟旅遊

1. 編輯 `assets/trips.js`，照裡面的「重慶七日遊」範例加一筆（`id`、日期、每日行程等）。
2. 照片放在 `photos/<id>/`，再到那趟旅遊的 `photos` 加檔名，詳見 `photos/README.md`。
3. 想讓它也出現在活動紀錄，就在 `assets/activities.js` 加一筆 `type: "旅遊"`，`link` 填 `trip.html?id=<id>`。
