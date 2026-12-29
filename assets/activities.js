// 家庭活動資料：新增活動時，在下方陣列加一筆即可。
// 欄位：
//   date      日期，格式 YYYY-MM-DD；還沒出發的旅遊只寫年月 YYYY-MM（網站是公開的）
//   title     活動名稱
//   type      "聚會" 會出現在家庭聚會頁；其他如 "旅遊"、"生日"、"節慶"、"日常"
//   place     地點（可留空）
//   people    參加的人（可留空）
//   note      備註（可留空）
//   link      相簿或詳細資料連結（可留空）
//
// 2025-10 ～ 2026-12 的資料整理自 LINE 群組「秦奶奶家」聊天紀錄（原始紀錄不放進 git）。
window.FAMILY_ACTIVITIES = [
  {
    date: "2025-10-28",
    title: "大舅、大舅媽埃及郵輪之旅",
    type: "旅遊",
    place: "埃及",
    people: "大舅、大舅媽",
    note: "聊天紀錄開始時已在旅途中，群組分享郵輪房間的毛巾摺鱷魚、大象。",
    link: "trip.html?id=2025-egypt"
  },
  {
    date: "2025-10-29",
    title: "九九重陽節拜拜",
    type: "節慶",
    place: "內湖秦奶奶家",
    people: "奶奶、姑姑、小舅",
    note: "奶奶準備六七樣素菜拜拜。",
    link: ""
  },
  {
    date: "2025-11-01",
    title: "姑姑帶奶奶宜蘭一日遊",
    type: "旅遊",
    place: "宜蘭",
    people: "奶奶、姑姑",
    note: "宜蘭市場吃早點、買麵包、泡溫泉。",
    link: ""
  },
  {
    date: "2025-11-08",
    title: "禾希寶寶性別派對",
    type: "聚會",
    place: "桃園（餐廳下午茶）",
    people: "全家",
    note: "猜性別小遊戲，壓對性別的人抽獎；LINE 相簿「性別派對1108」。",
    link: ""
  },
  {
    date: "2025-11-15",
    title: "鈺淳婚禮",
    type: "聚會",
    place: "",
    people: "全家",
    note: "全家從早忙到晚，禾希大著肚子幫忙；LINE 相簿「鈺淳婚禮」。",
    link: ""
  },
  {
    date: "2025-12-05",
    title: "筠翔生日",
    type: "生日",
    place: "",
    people: "筠翔",
    note: "",
    link: ""
  },
  {
    date: "2025-12-06",
    title: "家聚：12 月壽星慶生",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "慶祝夏爸、姑姑、筠翔生日，大舅媽訂了翻糖蛋糕。",
    link: ""
  },
  {
    date: "2025-12-08",
    title: "姑姑生日",
    type: "生日",
    place: "",
    people: "姑姑",
    note: "",
    link: ""
  },
  {
    date: "2025-12-17",
    title: "夏爸生日",
    type: "生日",
    place: "",
    people: "夏爸",
    note: "",
    link: ""
  },
  {
    date: "2025-12-21",
    title: "冬至吃湯圓",
    type: "節慶",
    place: "",
    people: "全家",
    note: "前一天（12/20）在家拜拜。",
    link: ""
  },
  {
    date: "2025-12-29",
    title: "姑姑帶奶奶板橋吃牛排、逛 Costco",
    type: "日常",
    place: "板橋",
    people: "奶奶、姑姑",
    note: "帶奶奶出門走走。",
    link: ""
  },
  {
    date: "2026-01-03",
    title: "家聚：新年第一次聚會",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "馬年新年聚會。",
    link: ""
  },
  {
    date: "2026-02-16",
    title: "除夕年夜飯＋珮珮慶生",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "LINE 相簿「20260216除夕夜」。",
    link: ""
  },
  {
    date: "2026-02-17",
    title: "大年初一看電影",
    type: "日常",
    place: "哈拉影城",
    people: "大舅、大舅媽、小舅、小舅媽、斌、奶奶；禾希、秉弘另一場",
    note: "看《雙喜》，晚上回內湖吃火鍋、刮刮樂。",
    link: ""
  },
  {
    date: "2026-02-18",
    title: "珮珮生日",
    type: "生日",
    place: "",
    people: "珮珮",
    note: "",
    link: ""
  },
  {
    date: "2026-02-25",
    title: "農曆初九拜天公",
    type: "節慶",
    place: "",
    people: "奶奶",
    note: "奶奶跟阿姨們一起去拜拜。",
    link: ""
  },
  {
    date: "2026-02-28",
    title: "家聚：鈺淳提前慶生＋預祝禾希順產",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "",
    link: ""
  },
  {
    date: "2026-03-04",
    title: "鈺淳生日",
    type: "生日",
    place: "",
    people: "鈺淳",
    note: "",
    link: ""
  },
  {
    date: "2026-03-09",
    title: "禾希的女兒樂樂出生",
    type: "日常",
    place: "台北馬偕醫院",
    people: "禾希、秉弘",
    note: "小公主平安出生，全家又多一位 B 型生力軍。",
    link: ""
  },
  {
    date: "2026-03-16",
    title: "大舅、大舅媽帶奶奶新馬旅遊",
    type: "旅遊",
    place: "馬來西亞（吉隆坡等）",
    people: "奶奶、大舅、大舅媽",
    note: "3/16 出發，住大紅花渡假飯店、逛吉隆坡雙子星。",
    link: ""
  },
  {
    date: "2026-03-29",
    title: "軍人公墓探望爺爺",
    type: "節慶",
    place: "軍人公墓",
    people: "大舅邀全家",
    note: "大舅提議大家有空一起去。",
    link: ""
  },
  {
    date: "2026-04-05",
    title: "家聚：4 月壽星提前慶生",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "慶祝大舅、小舅媽、San 生日。",
    link: ""
  },
  {
    date: "2026-04-05",
    title: "小舅媽生日",
    type: "生日",
    place: "",
    people: "小舅媽",
    note: "",
    link: ""
  },
  {
    date: "2026-04-11",
    title: "大舅、大舅媽去台中探望丈母娘",
    type: "日常",
    place: "台中",
    people: "大舅、大舅媽",
    note: "",
    link: ""
  },
  {
    date: "2026-04-28",
    title: "大舅生日",
    type: "生日",
    place: "",
    people: "大舅",
    note: "",
    link: ""
  },
  {
    date: "2026-04-28",
    title: "姑姑、夏爸帶奶奶看電影、宜蘭泡溫泉",
    type: "旅遊",
    place: "宜蘭",
    people: "奶奶、姑姑、夏爸",
    note: "",
    link: ""
  },
  {
    date: "2026-05-08",
    title: "奶奶生日",
    type: "生日",
    place: "",
    people: "奶奶",
    note: "",
    link: ""
  },
  {
    date: "2026-05-09",
    title: "母親節宜蘭一日遊",
    type: "旅遊",
    place: "宜蘭",
    people: "奶奶、大舅、大舅媽、姑姑",
    note: "泡溫泉、吃小吃。",
    link: ""
  },
  {
    date: "2026-05-10",
    title: "洋洋生日",
    type: "生日",
    place: "",
    people: "洋洋",
    note: "",
    link: ""
  },
  {
    date: "2026-05-17",
    title: "南投紫南宮一日遊",
    type: "旅遊",
    place: "南投紫南宮",
    people: "奶奶、姑姑、大舅、大舅媽、小舅媽",
    note: "跟小舅媽的遊覽車團去，回程奶奶唱歌唱到爽。",
    link: ""
  },
  {
    date: "2026-05-28",
    title: "奶奶參加故宮、金山老街一日遊",
    type: "旅遊",
    place: "故宮、金山老街",
    people: "奶奶",
    note: "姑姑幫奶奶報名的團體一日遊。",
    link: ""
  },
  {
    date: "2026-06-05",
    title: "姑姑、夏爸帶奶奶金門、廈門旅遊",
    type: "旅遊",
    place: "金門、福建湄洲、廈門",
    people: "奶奶、姑姑、夏爸",
    note: "6/5～6/9。",
    link: ""
  },
  {
    date: "2026-06-13",
    title: "家聚：6 月壽星提前慶生",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "慶祝小舅、大舅媽生日。",
    link: ""
  },
  {
    date: "2026-06-14",
    title: "姑姑、夏爸帶奶奶墾丁三天旅遊",
    type: "旅遊",
    place: "墾丁、車城",
    people: "奶奶、姑姑、夏爸",
    note: "6/14～6/16，箱根渡假村、中社賞花烤肉；晚上奶奶唱卡拉 OK、原住民之夜。",
    link: ""
  },
  {
    date: "2026-06-14",
    title: "小舅生日",
    type: "生日",
    place: "",
    people: "小舅",
    note: "",
    link: ""
  },
  {
    date: "2026-06-21",
    title: "大舅媽生日",
    type: "生日",
    place: "",
    people: "大舅媽",
    note: "",
    link: ""
  },
  {
    date: "2026-07-04",
    title: "家聚：7 月壽星慶生＋樂樂收涎",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "慶祝禾希、秉弘生日，幫樂樂收涎；LINE 相簿「2026/07/04樂樂收涎」。",
    link: ""
  },
  {
    date: "2026-07-17",
    title: "禾希生日",
    type: "生日",
    place: "",
    people: "禾希",
    note: "",
    link: ""
  },
  {
    date: "2026-08-01",
    title: "家聚：8 月壽星慶生＋父親節",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "慶祝斌斌、乃芸生日，提前過 88 節。",
    link: ""
  },
  {
    date: "2026-08-08",
    title: "父親節",
    type: "節慶",
    place: "",
    people: "全家",
    note: "鈺淳在群組祝爸爸們父親節快樂。",
    link: ""
  },
  {
    date: "2026-09-22",
    title: "奶奶陽明山、八里、淡水一日遊",
    type: "旅遊",
    place: "陽明山、八里、淡水",
    people: "奶奶",
    note: "雪花阿姨帶大家出去走走。",
    link: ""
  },
  {
    date: "2026-10-09",
    title: "大舅、大舅媽帶奶奶找鈺淳打疫苗",
    type: "日常",
    place: "",
    people: "奶奶、大舅、大舅媽、鈺淳",
    note: "順便出門走走、買水果拜拜。",
    link: ""
  },
  {
    date: "2026-10-10",
    title: "帶奶奶鶯歌半日遊",
    type: "旅遊",
    place: "鶯歌",
    people: "奶奶、大舅、大舅媽",
    note: "搭三鶯線捷運。",
    link: ""
  },
  {
    date: "2026-11-03",
    title: "姑姑帶奶奶宜蘭逛市場、泡溫泉",
    type: "旅遊",
    place: "宜蘭",
    people: "奶奶、姑姑",
    note: "",
    link: ""
  },
  {
    date: "2026-11-14",
    title: "奶奶搭台北雙層觀光巴士",
    type: "旅遊",
    place: "台北市區",
    people: "奶奶、姑姑",
    note: "龍山寺、中正紀念堂、國父紀念館、大安森林公園。",
    link: ""
  },
  {
    date: "2026-12-03",
    title: "家庭入口網站上線",
    type: "日常",
    place: "",
    people: "",
    note: "開始記錄全家的活動。",
    link: ""
  },
  {
    date: "2026-12-05",
    title: "家聚：12 月壽星慶生",
    type: "聚會",
    place: "內湖秦奶奶家餐酒館",
    people: "全家",
    note: "慶祝姑姑、夏爸、翔翔生日，星期六下午五點。",
    link: ""
  },
  {
    date: "2027-04",
    title: "大舅、大舅媽重慶七日遊（計畫中）",
    type: "旅遊",
    place: "重慶、大足、武隆、彭水、黔江",
    people: "大舅、大舅媽",
    note: "請當地導遊包車。",
    link: "trip.html?id=2027-chongqing"
  }
];
