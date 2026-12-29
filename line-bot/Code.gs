/**
 * LINE 家庭小幫手（雙向版）— Google Apps Script
 *
 * 功能：
 *   - 收到 LINE 訊息就記到這個試算表的「LINE 訊息」工作表（Claude 需要時可讀）。
 *   - 回覆指令：「近期活動」「生日」「說明」。
 *   - 其他訊息：有設定 ANTHROPIC_API_KEY 時由 Claude AI 回答；沒設定時回「已記下」。
 *   - 語音：直接用手機鍵盤的麥克風說話，就會變成文字送出。
 *
 * 設定（專案設定 → 指令碼屬性，不要寫在程式裡）：
 *   LINE_CHANNEL_ACCESS_TOKEN  Messaging API channel 的 access token
 *   LINE_USER_ID               家人的 user ID（U 開頭），只處理這些人傳的訊息，可用逗號分隔
 *   USER_NAMES                 （選用）user ID 對應的稱呼，例如 Uaaa:大舅,Ubbb:奶奶
 *   ANTHROPIC_API_KEY          （選用）Anthropic API 金鑰，設定後開啟 AI 回覆
 */

var SITE = 'https://platochin.github.io/HOME_ACTIVITY/';
var LOG_SHEET = 'LINE 訊息';
var CLAUDE_MODEL = 'claude-haiku-5-5'; // 便宜快速，家庭聊天夠用
var HISTORY_ROWS = 20; // AI 回覆時參考最近幾則對話
var DATA_PREFIX = '資料'; // 名稱以「資料」開頭的工作表（例如「資料-珮珮班表」），AI 回答時會讀
var DATA_MAX_CHARS = 60000; // 每張「資料」工作表最多讀這麼多字（約 270 個活動的相簿清單約 3.3 萬字）

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var allowed = (props.getProperty('LINE_USER_ID') || '').split(',').map(function (s) { return s.trim(); });
  var body = JSON.parse(e.postData.contents || '{}');

  (body.events || []).forEach(function (ev) {
    var userId = ev.source && ev.source.userId;
    if (ev.type !== 'message') return;
    if (allowed.indexOf(userId) === -1) {
      // 還不在家人名單：回覆他的代碼，讓大舅加進 LINE_USER_ID
      reply_(ev.replyToken, '您好！我是秦家小暖暖 🏠\n請把下面這串代碼傳給大舅，他設定好之後我就能幫您了：\n' + userId);
      return;
    }

    var text = ev.message.type === 'text' ? ev.message.text
      : ev.message.type === 'image' ? '[圖片]' : '[' + ev.message.type + ']';
    var answer;
    try {
      var history = recentHistory_(userId); // 先讀舊對話，才不會把這則重複算進去
      logMessage_(userId, 'user', text);
      answer = ev.message.type === 'image'
        ? answerImage_(ev.message, history, nameOf_(userId), userId)
        : answer_(text, history, nameOf_(userId), userId);
    } catch (err) {
      // 任何錯誤都要回覆，並記到試算表，方便查原因
      console.error(err && err.stack || err);
      try { logMessage_(userId, 'error', String(err && err.message || err)); } catch (e2) {}
      answer = '抱歉，我剛剛出了點問題，請稍後再試一次 🙏';
    }
    try { logMessage_(userId, 'assistant', answer); } catch (e3) {}
    reply_(ev.replyToken, answer);
  });

  return ContentService.createTextOutput('OK');
}

function nameOf_(userId) {
  var map = PropertiesService.getScriptProperties().getProperty('USER_NAMES') || '';
  var found = '';
  map.split(',').forEach(function (pair) {
    var i = pair.indexOf(':');
    if (i > 0 && pair.slice(0, i).trim() === userId) found = pair.slice(i + 1).trim();
  });
  return found;
}

function answer_(text, history, name, userId) {
  var t = (text || '').trim();
  var hasAi = !!PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (/^(說明|help|\?|？)$/i.test(t)) {
    return '我是秦家小暖暖 🏠\n\n・傳「近期活動」：看接下來 60 天的家庭活動\n・傳「生日」：看接下來 60 天的家人生日\n' +
      (hasAi ? '・其他問題直接問我，我會用 AI 回答\n・想用說的：按手機鍵盤上的麥克風，講完再送出' : '・其他訊息我會記下來，之後 Claude 可以讀到');
  }
  if (/^近期(活動)?$|^(家庭)?活動$|^聚會$/.test(t)) return upcoming_(false);
  if (/^(生日|壽星)$/.test(t)) return upcoming_(true);
  var save = t.match(/^存(成|為|起來|到)?資料[\s：:]*(.*)$/);
  if (hasAi && save) return saveImageAsData_(userId, save[2].trim());
  if (hasAi && t.charAt(0) !== '[') return askClaude_(t, history, name);
  if (t.charAt(0) === '[') return '目前看得懂文字和照片。想用說的，請按手機鍵盤上的麥克風，講完再送出 🎤';
  return '收到，已記下 📝（傳「說明」看我會做什麼）';
}

// 收到照片：從 LINE 下載，交給 AI 看，用文字回答
function answerImage_(message, history, name, userId) {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ANTHROPIC_API_KEY')) return '收到照片了 📷（要開啟 AI 才看得懂照片）';
  if (message.contentProvider && message.contentProvider.type !== 'line') return '這張照片我打不開，請直接從相簿傳給我 📷';

  var img = fetchLineImage_(message.id);
  if (typeof img === 'string') return img; // 錯誤訊息
  // 記住最後一張照片 6 小時，之後說「存成資料」就能存
  CacheService.getScriptCache().put('img_' + userId, message.id, 21600);

  var reply = askClaude_([
    img,
    { type: 'text', text: '（家人傳來一張照片）請說明照片裡是什麼、重點寫了什麼。如果是藥品、帳單、通知或日期，把重要內容整理出來，並提醒重要的事要再核對；如果像詐騙訊息就提醒。' }
  ], history, name);
  return reply + '\n\n（想存起來以後查，回我「存成資料 名稱」，例如：存成資料 珮珮1月班表）';
}

// 從 LINE 下載照片，回傳 Claude 的 image 區塊；失敗時回傳給使用者看的訊息
function fetchLineImage_(messageId) {
  var res = UrlFetchApp.fetch('https://api-data.line.me/v2/bot/message/' + messageId + '/content', {
    headers: { Authorization: 'Bearer ' + PropertiesService.getScriptProperties().getProperty('LINE_CHANNEL_ACCESS_TOKEN') },
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) {
    console.error('LINE content error ' + res.getResponseCode() + ': ' + res.getContentText());
    return '照片下載失敗了，請再傳一次 🙏';
  }
  var blob = res.getBlob();
  var type = blob.getContentType() || 'image/jpeg';
  if (['image/jpeg', 'image/png', 'image/gif', 'image/webp'].indexOf(type) === -1) type = 'image/jpeg';
  if (blob.getBytes().length > 3.5 * 1024 * 1024) return '這張照片太大了，請截圖後再傳一次 📷';
  return { type: 'image', source: { type: 'base64', media_type: type, data: Utilities.base64Encode(blob.getBytes()) } };
}

// 「存成資料 名稱」：把最後一張照片整理成表格，存成「資料-名稱」工作表
function saveImageAsData_(userId, title) {
  var id = CacheService.getScriptCache().get('img_' + userId);
  if (!id) return '請先傳照片給我，再說「存成資料 名稱」📷';
  var img = fetchLineImage_(id);
  if (typeof img === 'string') return img;

  var res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-api-key': PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY'), 'anthropic-version': '2026-10-21' },
    payload: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 16000,
      output_config: {
        effort: 'medium',
        format: { type: 'json_schema', schema: {
          type: 'object',
          properties: {
            header: { type: 'array', items: { type: 'string' } },
            rows: { type: 'array', items: { type: 'array', items: { type: 'string' } } }
          },
          required: ['header', 'rows'],
          additionalProperties: false
        } }
      },
      messages: [{ role: 'user', content: [img, { type: 'text', text:
        '把這張照片的內容整理成一張表格，用台灣繁體中文。header 是欄位名稱，rows 每列一筆，欄位數和 header 一樣。' +
        '月曆或班表請整理成「日期」「星期」「內容」等欄位，每天一列，日期寫成 YYYY-MM-DD（年份看不出來就用最可能的年份）。' +
        '照抄看到的文字和數字（例如班別 07-16、休假），看不清楚的格子寫「?」，不要猜。' }] }]
    }),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) {
    console.error('Claude API error ' + res.getResponseCode() + ': ' + res.getContentText());
    return '抱歉，整理照片時出了問題，請稍後再試 🙏';
  }
  var data = JSON.parse(res.getContentText());
  if (data.stop_reason === 'refusal') return '這張照片我沒辦法整理，換一張試試？';
  var textBlock = (data.content || []).filter(function (b) { return b.type === 'text'; })[0];
  var table = JSON.parse(textBlock.text);
  if (!table.header.length || !table.rows.length) return '這張照片我整理不出表格，換一張清楚一點的試試？';

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var base = DATA_PREFIX + '-' + (title || ('照片 ' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'MM-dd HHmm')))
    .replace(/[\[\]\*\?\/\\:]/g, ' ').trim().slice(0, 80);
  var sheetName = base, n = 2;
  while (ss.getSheetByName(sheetName)) sheetName = base + ' (' + (n++) + ')'; // 不覆蓋舊資料
  var sheet = ss.insertSheet(sheetName);

  var cols = table.header.length;
  var values = [table.header].concat(table.rows).map(function (r) {
    var row = r.slice(0, cols).map(String);
    while (row.length < cols) row.push('');
    return row;
  });
  var range = sheet.getRange(1, 1, values.length, cols);
  range.setNumberFormat('@'); // 純文字，07-16 這類班別才不會被變成日期
  range.setValues(values);
  sheet.setFrozenRows(1);

  var preview = values.slice(1, 4).map(function (r) { return r.join(' | '); }).join('\n');
  return '已存成「' + sheetName + '」，共 ' + (values.length - 1) + ' 筆 ✅\n\n前幾筆：\n' + preview +
    '\n\n看照片可能會看錯，請到試算表核對，有錯可以直接改。之後問我就查得到了。';
}

function askClaude_(text, history, name) {
  var key = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  var today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd EEEE');
  var system =
    '你是「秦家小暖暖」，住在 LINE 裡的家庭 AI 小助理，用台灣繁體中文回答，口氣親切。' +
    '家裡的稱呼（從孫輩角度）：奶奶是吳雪卿；大舅是秦海龍（Plato）、大舅媽；姑姑、夏爸；小舅、小舅媽；孫輩有鈺淳、珮珮、筠翔、禾希、秉弘、洋洋、斌，曾孫樂樂。' +
    '現在跟你說話的是：' + (name || '家人') + '。' +
    (name === '奶奶'
      ? '奶奶年紀大，請用很簡單、溫暖的短句，一次只講一件事，像孫子跟奶奶說話；需要她操作手機時，一步一步說，每步一行。奶奶的手機是 Android，用 Gboard 鍵盤；教她用說的打字時，步驟是：1. 點一下 LINE 下面打字的地方 2. 按鍵盤右上角的麥克風 3. 對著手機說話 4. 說完按綠色的送出箭頭。'
      : '') +
    '家人也可能傳照片給你看，看不清楚就直說，不要猜。' +
    '使用者多半用語音輸入，文字可能有錯字或同音字，請猜出原意。回答要短，適合在手機上讀，不用 Markdown 符號、標題或表格。' +
    '遇到可疑訊息（中獎、帳號停用、要求點連結或給驗證碼、匯款）時，提醒可能是詐騙，並建議撥 165 反詐騙專線查證。' +
    '今天是 ' + today + '（台北時間）。\n\n家庭近期活動與生日：\n' + upcoming_(false) + '\n' + upcoming_(true) +
    familyData_();

  var messages = history.concat([{ role: 'user', content: text }]);
  var res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'x-api-key': key,
      'anthropic-version': '2026-10-21'
    },
    payload: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 16000,
      output_config: { effort: 'medium' },
      system: system,
      messages: messages
    }),
    muteHttpExceptions: true
  });

  if (res.getResponseCode() !== 200) {
    console.error('Claude API error ' + res.getResponseCode() + ': ' + res.getContentText());
    return '抱歉，AI 暫時無法回答，請稍後再試 🙏';
  }
  var data = JSON.parse(res.getContentText());
  if (data.stop_reason === 'refusal') return '這個問題我沒辦法回答，換個方式問問看？';
  var out = (data.content || [])
    .filter(function (b) { return b.type === 'text'; })
    .map(function (b) { return b.text; })
    .join('\n').trim();
  return (out || '嗯…我想不到怎麼回答，換個方式問問看？').slice(0, 4900); // LINE 單則上限 5000 字
}

// 讀試算表裡「資料」開頭的工作表，整理成文字給 AI 查（班表、電話簿以外的家庭資料等）
function familyData_() {
  var out = '';
  SpreadsheetApp.getActiveSpreadsheet().getSheets().forEach(function (sh) {
    var name = sh.getName();
    if (name.indexOf(DATA_PREFIX) !== 0 || sh.getLastRow() === 0) return;
    var rows = sh.getDataRange().getDisplayValues()
      .filter(function (r) { return r.join('').trim() !== ''; })
      .map(function (r) { return r.join(' | ').replace(/( \| )+$/, ''); });
    var text = rows.join('\n');
    if (text.length > DATA_MAX_CHARS) text = text.slice(0, DATA_MAX_CHARS) + '\n（資料太長，後面省略）';
    out += '\n\n【' + name + '】\n' + text; // 每張分開算長度，一張太長不會擠掉其他張
  });
  if (!out) return '';
  return '\n\n以下是家人整理的資料，回答時可以查，找不到就說沒有，不要猜。有相簿連結時直接附上連結：' + out;
}

// 讀這個人最近的對話，給 AI 當上下文（user/assistant 必須交替，且從 user 開始）
function recentHistory_(userId) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LOG_SHEET);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var n = Math.min(sheet.getLastRow() - 1, 200);
  var rows = sheet.getRange(sheet.getLastRow() - n + 1, 1, n, 4).getValues()
    .filter(function (r) { return r[1] === userId && (r[2] === 'user' || r[2] === 'assistant') && r[3]; })
    .slice(-HISTORY_ROWS);
  var msgs = [];
  rows.forEach(function (r) {
    var last = msgs[msgs.length - 1];
    if (last && last.role === r[2]) last.content += '\n' + r[3];
    else msgs.push({ role: r[2], content: String(r[3]) });
  });
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (msgs.length && msgs[msgs.length - 1].role === 'user') msgs.pop(); // 接著要加入新的 user 訊息
  return msgs;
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
  return items.map(function (i) { return Number(i.date.slice(5, 7)) + (i.date.length > 7 ? '/' + Number(i.date.slice(8)) : ' 月') + ' ' + i.text; }).join('\n') +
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

function logMessage_(userId, role, text) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(LOG_SHEET) || ss.insertSheet(LOG_SHEET);
  if (sheet.getLastRow() === 0) sheet.appendRow(['時間（台北）', 'user ID', '誰說的', '訊息']);
  sheet.appendRow([Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss'), userId, role, text]);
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
