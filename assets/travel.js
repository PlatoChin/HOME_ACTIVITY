// 家庭旅遊頁面：讀取 window.FAMILY_TRIPS，畫出旅遊列表（trips.html）和單趟行程（trip.html?id=...）。
(function () {
  var trips = (window.FAMILY_TRIPS || []).slice().sort(function (a, b) {
    return a.start < b.start ? 1 : a.start > b.start ? -1 : 0;
  });
  var icons = (window.FAMILY_ART && window.FAMILY_ART.icons) || {};

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function md(d) { var p = (d || "").split("-"); return p.length === 3 ? +p[1] + "/" + +p[2] : ""; }
  function range(t) {
    if (!t.start) return "日期未定";
    var y = t.start.split("-")[0];
    return y + " 年 " + md(t.start) + (t.end && t.end !== t.start ? " ～ " + md(t.end) : "");
  }
  function nights(t) {
    if (!t.start || !t.end) return "";
    var n = Math.round((Date.parse(t.end) - Date.parse(t.start)) / 864e5) + 1;
    return n > 0 ? n + " 天" : "";
  }
  function cover(t) {
    var p = (t.photos || [])[0];
    return p
      ? '<img src="' + esc(p.src) + '" alt="' + esc(p.caption || t.title) + '" loading="lazy">'
      : '<span class="icon big">' + (icons["旅遊"] || "") + "</span>";
  }
  function badge(t) {
    return '<span class="badge' + (t.status === "已完成" ? " done" : "") + '">' + esc(t.status || "計畫中") + "</span>";
  }

  // ---- 旅遊列表 ----
  var listEl = document.getElementById("trips");
  if (listEl) {
    listEl.innerHTML = trips.length
      ? trips.map(function (t) {
          return (
            '<li><a class="trip-card" href="trip.html?id=' + encodeURIComponent(t.id) + '">' +
            '<div class="cover">' + cover(t) + "</div>" +
            '<div class="body"><p class="when">' + esc(range(t)) + (nights(t) ? " · " + nights(t) : "") + badge(t) + "</p>" +
            "<h3>" + esc(t.title) + "</h3>" +
            (t.place ? '<p class="meta">' + esc(t.place) + "</p>" : "") +
            (t.summary ? '<p class="note">' + esc(t.summary) + "</p>" : "") +
            '<p class="more">' + (t.days || []).length + " 天行程 · " + (t.photos || []).length + " 張照片 →</p>" +
            "</div></a></li>"
          );
        }).join("")
      : '<li class="empty">還沒有旅遊紀錄。</li>';
  }

  // 列表頁下方：活動紀錄裡其他「旅遊」類活動
  var otherEl = document.getElementById("other-trips");
  if (otherEl && window.FAMILY_ACTIVITIES) {
    var others = window.FAMILY_ACTIVITIES.filter(function (a) {
      return a.type === "旅遊" && !/trip\.html/.test(a.link || "");
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    otherEl.innerHTML = others.length
      ? others.map(function (a) {
          return '<li><time datetime="' + esc(a.date) + '">' + esc(a.date.replace(/-/g, "/")) + "</time>" +
            "<span>" + esc(a.title) + (a.place ? '<small> · ' + esc(a.place) + "</small>" : "") + "</span></li>";
        }).join("")
      : '<li class="empty">還沒有其他旅遊紀錄。</li>';
  }

  // ---- 單趟行程 ----
  var tripEl = document.getElementById("trip");
  if (!tripEl) return;
  var id = new URLSearchParams(location.search).get("id");
  var t = trips.filter(function (x) { return x.id === id; })[0];
  if (!t) {
    tripEl.innerHTML = '<p class="empty">找不到這趟旅遊，<a href="trips.html">回旅遊列表</a>。</p>';
    return;
  }
  document.title = t.title + "｜家庭旅遊";
  var photos = t.photos || [];
  function dateOf(i) {
    if (!t.start) return "";
    var d = new Date(Date.parse(t.start) + i * 864e5);
    return d.getUTCMonth() + 1 + "/" + d.getUTCDate() + " (" + "日一二三四五六".charAt(d.getUTCDay()) + ")";
  }
  function thumbs(list) {
    return list.map(function (p) {
      var i = photos.indexOf(p);
      return '<button type="button" class="thumb" data-i="' + i + '"><img src="' + esc(p.src) + '" alt="' + esc(p.caption || "") + '" loading="lazy"></button>';
    }).join("");
  }

  var html =
    '<div class="trip-head">' +
    '<div class="cover">' + cover(t) + "</div>" +
    '<div><p class="when">' + esc(range(t)) + (nights(t) ? " · " + nights(t) : "") + badge(t) + "</p>" +
    "<h2 class=\"plain\">" + esc(t.title) + "</h2>" +
    (t.place ? '<p class="meta">📍 ' + esc(t.place) + "</p>" : "") +
    (t.people ? '<p class="meta">👨‍👩 ' + esc(t.people) + "</p>" : "") +
    (t.dateNote ? '<p class="meta">🗓️ ' + esc(t.dateNote) + "</p>" : "") +
    (t.summary ? '<p class="note">' + esc(t.summary) + "</p>" : "") +
    "</div></div>";

  if ((t.tips || []).length) {
    html += '<section><h2>行前提醒</h2><ul class="tips">' +
      t.tips.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></section>";
  }

  html += '<section><h2>每日行程</h2><ol class="days">' +
    (t.days || []).map(function (d, i) {
      var dayPhotos = photos.filter(function (p) { return +p.day === i + 1; });
      return '<li class="day"><div class="num"><strong>Day ' + (i + 1) + "</strong><span>" + esc(dateOf(i)) + "</span></div>" +
        '<div class="body"><h3>' + esc(d.title) + "</h3>" +
        '<ul class="spots">' + (d.spots || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
        (d.note ? '<p class="note">💡 ' + esc(d.note) + "</p>" : "") +
        (d.stay ? '<p class="meta">🏨 住宿：' + esc(d.stay) + "</p>" : "") +
        (dayPhotos.length ? '<div class="gallery small">' + thumbs(dayPhotos) + "</div>" : "") +
        "</div></li>";
    }).join("") + "</ol></section>";

  if ((t.options || []).length) {
    html += '<section><h2>備案行程</h2><ul class="tips">' +
      t.options.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></section>";
  }

  html += "<section><h2>相簿</h2>" + (photos.length
    ? '<div class="gallery">' + thumbs(photos) + "</div>"
    : '<p class="empty">還沒有照片。旅行回來後，把照片放進 <code>photos/' + esc(t.id) + '/</code>，再到 <code>assets/trips.js</code> 的 <code>photos</code> 加上檔名就會出現在這裡。</p>') +
    "</section>";

  tripEl.innerHTML = html;

  // 看大圖
  var box = document.getElementById("lightbox");
  if (!box || !photos.length) return;
  var img = box.querySelector("img"), cap = box.querySelector("figcaption"), cur = 0;
  function show(i) {
    cur = (i + photos.length) % photos.length;
    img.src = photos[cur].src;
    img.alt = photos[cur].caption || "";
    cap.textContent = (photos[cur].day ? "Day " + photos[cur].day + "　" : "") + (photos[cur].caption || "") + "（" + (cur + 1) + " / " + photos.length + "）";
  }
  tripEl.addEventListener("click", function (e) {
    var b = e.target.closest(".thumb");
    if (!b) return;
    show(+b.dataset.i);
    if (box.showModal) box.showModal(); else box.setAttribute("open", "");
  });
  box.addEventListener("click", function (e) {
    if (e.target.closest("[data-prev]")) return show(cur - 1);
    if (e.target.closest("[data-next]")) return show(cur + 1);
    if (e.target === box || e.target.closest("[data-close]")) box.close ? box.close() : box.removeAttribute("open");
  });
  document.addEventListener("keydown", function (e) {
    if (!box.open) return;
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });
})();
