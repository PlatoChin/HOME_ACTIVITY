// LINE 家庭小幫手：讀 assets/activities.js，有提醒時透過 LINE Messaging API 推播。
//
// 環境變數（放在 GitHub Secrets，不要寫進程式或 git）：
//   LINE_CHANNEL_ACCESS_TOKEN  Messaging API channel 的 access token
//   LINE_USER_ID               收訊息的人的 user ID（U 開頭），可用逗號分隔多人
// 選用：
//   DRY_RUN=1      只印出訊息，不傳送
//   TODAY=YYYY-MM-DD  假裝今天是這一天（測試用）
//   FORCE_TEST=1   沒有提醒時也傳一則測試訊息，確認設定正確

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const SITE = "https://platochin.github.io/HOME_ACTIVITY/";
const AHEAD_DAYS = [3, 1, 0]; // 活動前 3 天、前 1 天、當天提醒

export function loadActivities() {
  const file = fileURLToPath(new URL("../assets/activities.js", import.meta.url));
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(file, "utf8"), sandbox);
  return sandbox.window.FAMILY_ACTIVITIES || [];
}

// 台北時間的今天（YYYY-MM-DD）
export function taipeiToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei" }).format(new Date());
}

function addDays(ymd, n) {
  const d = new Date(ymd + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const WEEKDAY = ["日", "一", "二", "三", "四", "五", "六"];
function fmtDate(ymd) {
  const d = new Date(ymd + "T00:00:00Z");
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${WEEKDAY[d.getUTCDay()]}）`;
}

function whenLabel(n) {
  return n === 0 ? "今天" : n === 1 ? "明天" : `${n} 天後`;
}

export function buildMessage(activities, today) {
  const lines = [];
  const seenBirthdays = new Set();

  for (const n of AHEAD_DAYS) {
    const day = addDays(today, n);
    for (const a of activities) {
      if (!a.date) continue;
      if (a.type === "生日") {
        // 生日每年都會到，只比對月日
        if (a.date.slice(5) !== day.slice(5) || seenBirthdays.has(a.title)) continue;
        if (n === 1) continue; // 生日只在 3 天前和當天提醒
        seenBirthdays.add(a.title);
        lines.push(n === 0 ? `🎂 今天是${a.title.replace(/生日$/, "")}的生日，記得傳祝福！`
                           : `🎁 ${fmtDate(day)} 是${a.title.replace(/生日$/, "")}的生日（${whenLabel(n)}）`);
      } else if (a.date === day) {
        const icon = a.type === "聚會" ? "🍽️" : a.type === "旅遊" ? "✈️" : "📅";
        let text = `${icon} ${whenLabel(n)} ${fmtDate(day)}：${a.title}`;
        if (a.place) text += `\n　地點：${a.place}`;
        if (a.people) text += `\n　參加：${a.people}`;
        lines.push(text);
      }
    }
  }

  if (!lines.length) return null;
  return `🏠 秦家小暖暖提醒\n\n${lines.join("\n\n")}\n\n家庭活動：${SITE}activities.html`;
}

async function push(token, to, text) {
  const res = await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ to, messages: [{ type: "text", text }] }),
  });
  if (!res.ok) throw new Error(`LINE push failed: ${res.status} ${await res.text()}`);
}

async function main() {
  const today = process.env.TODAY || taipeiToday();
  let text = buildMessage(loadActivities(), today);
  if (!text && process.env.FORCE_TEST === "1") {
    text = `🏠 秦家小暖暖測試訊息\n\n設定成功！之後有家庭聚會或家人生日時，會在這裡提醒你。\n${SITE}`;
  }
  if (!text) {
    console.log(`${today}：沒有需要提醒的活動。`);
    return;
  }
  console.log(text);
  if (process.env.DRY_RUN === "1") return;

  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const users = (process.env.LINE_USER_ID || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!token || !users.length) {
    // 還沒設定 Secrets 時不讓每天的排程失敗，只留下說明
    console.log("尚未設定 LINE_CHANNEL_ACCESS_TOKEN 或 LINE_USER_ID（GitHub Secrets），這次不傳送。");
    return;
  }
  for (const u of users) await push(token, u, text);
  console.log(`已傳送給 ${users.length} 人。`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
