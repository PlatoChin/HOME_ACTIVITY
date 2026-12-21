/**
 * LINE 家庭小幫手（雙向版）— Google Apps Script
 *
 * 功能：
 *   - 收到 LINE 訊息就記到這個試算表的「LINE 訊息」工作表（Claude 需要時可讀）。
 *   - 回覆指令：「近期活動」「生日」「說明」；其他訊息回「已記下」。
 *
 * 設定（專案設定 → 指令碼屬性，不要寫在程式裡）：
 *   LINE_CHANNEL_ACCESS_TOKEN  Messaging API channel 的 access token
 *   LINE_USER_ID               你的 user ID（U 開頭），只處理這些人傳的訊息，可用逗號分隔
 */

var SITE = 'https://platochin.github.io/HOME_ACTIVITY/';
var LOG_SHEET = 'LINE 訊息';

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var allowed = (props.getProperty('LINE_USER_ID') || '').split(',').map(function (s) { return s.trim(); });
  var body = JSON.parse(e.postData.contents || '{}');

  (body.events || []).forEach(function (ev) {
    var userId = ev.source && ev.source.userId;
    if (allowed.indexOf(userId) === -1) return; // 只理會家人名單裡的人
    if (ev.type !== 'message') return;

    var text = ev.message.type === 'text' ? ev.message.text : '[' + ev.message.type + ']';
    logMessage_(userId, text);
    reply_(ev.replyToken, answer_(text));
  });

  return ContentService.createTextOutput('OK');
}

function answer_(text) {
  var t = (text || '').trim();
  if (/^(說明|help|\?|？)$/i.test(t)) {
    return '我是秦家小幫手 🏠\n\n・傳「近期活動」：看接下來 60 天的家庭活動\n・傳「生日」：看接下來 60 天的家人生日\n・其他訊息我會記下來，之後 Claude 可以讀到';
  }
  if (/近期|活動|聚會/.test(t)) return upcoming_(false);
  if (/生日|壽星/.test(t)) return upcoming_(true);
  return '收到，已記下 📝（傳「說明」看我會做什麼）';
}

function upcoming_(birthdaysOnly) {
  var acts = loadActivities_();
  var tz = 'Asia/Taipei';
  var today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var year = Number(today.slice(0, 4));
  var limit = addDays_(today, 60);
  var items = [];
  var seen = {};

  acts.forEach(function (a) {
    if (!a.date) return;
    if (a.type === '生日') {
      if (seen[a.title]) return;
      var d = year + a.date.slice(4);
      if (d < today) d = (year + 1) + a.date.slice(4);
      if (d <= limit) { seen[a.title] = true; items.push({ date: d, text: '🎂 ' + a.title }); }
    } else if (!birthdaysOnly && a.date >= today && a.date <= limit) {
      items.push({ date: a.date, text: (a.type === '聚會' ? '🍽️ ' : a.type === '旅遊' ? '✈️ ' : '📅 ') + a.title + (a.place ? '（' + a.place + '）' : '') });
    }
  });

  if (!items.length) return birthdaysOnly ? '接下來 60 天沒有家人生日。' : '接下來 60 天還沒有排家庭活動。\n' + SITE;
  items.sort(function (x, y) { return x.date < y.date ? -1 : 1; });
  return items.map(function (i) { return Number(i.date.slice(5, 7)) + '/' + Number(i.date.slice(8)) + ' ' + i.text; }).join('\n') +
    '\n\n' + SITE + 'activities.html';
}

function loadActivities_() {
  var src = UrlFetchApp.fetch(SITE + 'assets/activities.js').getContentText();
  var window = {};
  // activities.js 是我們自己網站的資料檔，內容只有 window.FAMILY_ACTIVITIES = [...]
  new Function('window', src)(window);
  return window.FAMILY_ACTIVITIES || [];
}

function addDays_(ymd, n) {
  var d = new Date(ymd + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function logMessage_(userId, text) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(LOG_SHEET) || ss.insertSheet(LOG_SHEET);
  if (sheet.getLastRow() === 0) sheet.appendRow(['時間（台北）', 'user ID', '訊息']);
  sheet.appendRow([Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss'), userId, text]);
}

function reply_(replyToken, text) {
  var token = PropertiesService.getScriptProperties().getProperty('LINE_CHANNEL_ACCESS_TOKEN');
  UrlFetchApp.fetch('https://api.line.me/v2/bot/message/reply', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ replyToken: replyToken, messages: [{ type: 'text', text: text }] }),
    muteHttpExceptions: true
  });
}
