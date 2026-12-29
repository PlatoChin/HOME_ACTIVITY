// 讀取 window.FAMILY_ACTIVITIES 並畫成卡片。
(function () {
  var all = (window.FAMILY_ACTIVITIES || []).slice().sort(function (a, b) {
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });
  var now = new Date();
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var today = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  var TYPES = ["聚會", "旅遊", "生日", "節慶", "日常"];
  var icons = (window.FAMILY_ART && window.FAMILY_ART.icons) || {};

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function typeOf(a) { return TYPES.indexOf(a.type) >= 0 ? a.type : "日常"; }

  function card(a) {
    var t = typeOf(a);
    var d = a.date.split("-");
    var meta = [a.place, a.people].filter(Boolean).map(esc).join(" · ");
    var title = a.link
      ? '<a href="' + esc(a.link) + '"' + (/^https?:/.test(a.link) ? ' target="_blank" rel="noopener"' : "") + ">" + esc(a.title) + "</a>"
      : esc(a.title);
    return (
      '<li class="item" data-type="' + esc(t) + '">' +
      '<span class="icon">' + (icons[t] || "") + "</span>" +
      '<div class="body">' +
      '<p class="when"><time datetime="' + esc(a.date) + '">' + esc(d[0] + " / " + +d[1] + (d[2] ? " / " + +d[2] : " 月")) + '</time><span class="tag">' + esc(t) + "</span></p>" +
      "<h3>" + title + "</h3>" +
      (meta ? '<p class="meta">' + meta + "</p>" : "") +
      (a.note ? '<p class="note">' + esc(a.note) + "</p>" : "") +
      "</div></li>"
    );
  }

  function render(id, list, empty) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = list.length ? list.map(card).join("") : '<li class="empty">' + empty + "</li>";
  }

  var gatherings = all.filter(function (a) { return a.type === "聚會"; });
  var upcoming = gatherings.filter(function (a) { return a.date >= today; }).reverse();
  render("upcoming", upcoming, "目前沒有排定的聚會。");
  render("past", gatherings.filter(function (a) { return a.date < today; }), "還沒有聚會紀錄。");
  render("recent", all.filter(function (a) { return a.date <= today; }).slice(0, 6), "還沒有活動紀錄。");
  render("all", all, "還沒有活動紀錄。");

  // 下一次家聚倒數
  var next = document.getElementById("next");
  if (next) {
    if (upcoming.length) {
      var g = upcoming[0];
      var p = g.date.split("-");
      var days = Math.round((new Date(+p[0], p[1] - 1, +p[2]) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
      next.innerHTML =
        '<span class="icon big">' + (icons["聚會"] || "") + "</span>" +
        '<div><p class="eyebrow">下一次家聚</p><h3>' + esc(g.title) + "</h3>" +
        '<p class="meta">' + esc(+p[1] + " 月 " + +p[2] + " 日") + (g.place ? " · " + esc(g.place) : "") + "</p>" +
        (g.note ? '<p class="note">' + esc(g.note) + "</p>" : "") + "</div>" +
        '<div class="count"><strong>' + (days === 0 ? "今天" : days) + "</strong>" + (days === 0 ? "" : "<span>天後</span>") + "</div>";
    } else {
      next.innerHTML = '<span class="icon big">' + (icons["聚會"] || "") + '</span><div><p class="eyebrow">下一次家聚</p><h3>還沒排定，等大舅媽發通知囉！</h3></div>';
    }
  }

  // 統計
  var stats = document.getElementById("stats");
  if (stats) {
    stats.innerHTML = TYPES.map(function (t) {
      var n = all.filter(function (a) { return typeOf(a) === t; }).length;
      return '<a class="stat" href="activities.html#' + encodeURIComponent(t) + '" data-type="' + t + '"><span class="icon sm">' + (icons[t] || "") + "</span><strong>" + n + "</strong><span>" + t + "</span></a>";
    }).join("");
  }

  // 活動頁篩選
  var filters = document.getElementById("filters");
  var list = document.getElementById("all");
  if (filters && list) {
    var opts = ["全部"].concat(TYPES);
    filters.innerHTML = opts.map(function (t) {
      return '<button type="button" data-f="' + t + '">' + (t === "全部" ? "" : '<span class="icon xs">' + (icons[t] || "") + "</span>") + t + "</button>";
    }).join("");
    function apply(f) {
      if (opts.indexOf(f) < 0) f = "全部";
      filters.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.f === f); });
      render("all", f === "全部" ? all : all.filter(function (a) { return typeOf(a) === f; }), "這一類還沒有活動。");
    }
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { apply(b.dataset.f); try { history.replaceState(null, "", "#" + encodeURIComponent(b.dataset.f)); } catch (x) {} }
    });
    apply(decodeURIComponent((location.hash || "").slice(1)));
  }
})();
