# HOME_ACTIVITY

記錄所有家庭活動，並提供家庭入口網站（含家庭聚會入口）。

## 家庭入口網站

純靜態網頁，不需要安裝任何東西，直接用瀏覽器開 `index.html` 就能看。

| 頁面 | 內容 |
| --- | --- |
| `index.html` | 首頁：各入口與最近的活動 |
| `gatherings.html` | 家庭聚會：即將到來與過去的聚會 |
| `activities.html` | 活動紀錄：全家所有活動的時間軸 |

### 新增一筆活動

編輯 `assets/activities.js`，在陣列裡加一筆：

```js
{ date: "2027-01-01", title: "元旦爬山", type: "旅遊", place: "陽明山", people: "全家", note: "", link: "" },
```

`type` 設為 `"聚會"` 的活動會同時出現在家庭聚會頁。`link` 可以放相簿網址。
