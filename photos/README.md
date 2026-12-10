# 旅遊照片

每一趟旅遊一個資料夾，資料夾名稱和 `assets/trips.js` 裡的 `id` 一樣，例如 `photos/2027-chongqing/`。

放好照片後，在 `assets/trips.js` 那趟旅遊的 `photos` 加上：

```js
photos: [
  { src: "photos/2027-chongqing/day1-hongyadong.jpg", caption: "洪崖洞夜景", day: 1 },
  { src: "photos/2027-chongqing/day4-wulong.jpg", caption: "天生三橋", day: 4 }
]
```

- `day` 是第幾天，照片會同時出現在那天的行程下面和最下方的相簿。
- 第一張照片會當作封面。
- 照片建議先縮到寬 1600px 左右（手機原圖太大，網頁會載很慢）。
