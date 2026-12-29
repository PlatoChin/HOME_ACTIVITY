// 家庭旅遊頁面：讀取 window.FAMILY_TRIPS，畫出旅遊列表（trips.html）和單趟行程（trip.html?id=...）。
(function () {
  var trips = (window.FAMILY_TRIPS || []).slice().sort(function (a, b) {
    return a.start < b.start ? 1 : a.start > b.start ? -1 : 0;
  });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function md(d) { var p = (d || "").split("-"); return p.length === 3 ? +p[1] + "/" + +p[2] : ""; }
  function range(t) {
    if (!t.start) return "日期未定";
    var y = t.start.split("-")[0];
    if (t.start.length === 7) return y + " 年 " + +t.start.slice(5) + " 月";
    return y + " 年 " + md(t.start) + (t.end && t.end !== t.start ? " ～ " + md(t.end) : "");
  }
  function nights(t) {
    if (!t.start || !t.end) return (t.days || []).length ? t.days.length + " 天" : "";
    var n = Math.round((Date.parse(t.end) - Date.parse(t.start)) / 864e5) + 1;
    return n > 0 ? n + " 天" : "";
  }
  // 還沒有照片的旅遊：畫一張山城夜景插圖當封面
  var SCENE = '<svg class="scene" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<rect width="320" height="180" fill="#cfeaf5"/><circle cx="258" cy="42" r="20" fill="#ffc93c"/>' +
    '<g fill="#fff"><ellipse cx="66" cy="38" rx="26" ry="9"/><ellipse cx="84" cy="32" rx="16" ry="9"/><ellipse cx="196" cy="28" rx="20" ry="7"/></g>' +
    '<path d="M0 118 58 62l40 38 46-58 56 62 42-34 78 56v64H0z" fill="#9fd3c7"/><path d="M0 140 70 100l60 32 70-40 120 52v36H0z" fill="#5fb3a3"/>' +
    '<path d="M44 74 272 58" stroke="#4a5b5e" stroke-width="2"/><path d="M160 66v9" stroke="#4a5b5e" stroke-width="2"/><rect x="142" y="75" width="36" height="21" rx="6" fill="#ff7a59"/><g fill="#fff"><rect x="147" y="80" width="7" height="8" rx="2"/><rect x="157" y="80" width="7" height="8" rx="2"/><rect x="167" y="80" width="7" height="8" rx="2"/></g>' +
    '<g fill="#fff4dc"><rect x="30" y="122" width="34" height="34"/><rect x="250" y="116" width="40" height="40"/></g><g fill="#c2401c"><path d="M24 124 47 108l23 16z"/><path d="M243 118 270 99l27 19z"/></g><g fill="#ffc93c"><rect x="37" y="130" width="7" height="8"/><rect x="50" y="130" width="7" height="8"/><rect x="258" y="126" width="8" height="9"/><rect x="274" y="126" width="8" height="9"/></g>' +
    '<path d="M0 156q40-8 80 0t80 0 80 0 80 0v24H0z" fill="#3a9ee4"/><path d="M0 168q40-6 80 0t80 0 80 0 80 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></svg>';
  function cover(t) {
    var p = (t.photos || [])[0];
    return p
      ? '<img src="' + esc(p.src) + '" alt="' + esc(p.caption || t.title) + '" loading="lazy">'
      : SCENE;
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
            '<p class="more">' + (t.days || []).length + " 天行程" + ((t.photos || []).length ? " · " + t.photos.length + " 張照片" : "") + " →</p>" +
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
    if (!t.start || t.start.length < 10) return "";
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
    : '<p class="empty">還沒有照片，等旅行回來再放上來。</p>') +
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
