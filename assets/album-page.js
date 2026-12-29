// 活動相簿頁：把 assets/album.js 的資料照年份排成照片牆，可搜尋、可放大。
(function () {
  var all = window.FAMILY_ALBUM || [], shown = [], cur = 0;
  var $ = function (id) { return document.getElementById(id); };
  var isYear = function (y) { return /^\d+$/.test(y); };
  var key = function (y) { return isYear(y) ? "y" + y : y.charAt(0) === "1" ? "y1990s" : "unknown"; };
  function meta(e) {
    var p = e.date.split("-");
    return [p[1] ? +p[1] + " 月" + (p[2] ? " " + +p[2] + " 日" : "") : "", e.place].filter(Boolean).join("・");
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function draw() {
    var words = $("album-q").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    shown = all.filter(function (e) {
      var t = [e.year, e.date, e.title, e.place].join(" ").toLowerCase();
      return words.every(function (w) { return t.indexOf(w) >= 0; });
    });
    var box = $("album"), years = $("album-years"), year = null, grid;
    box.textContent = ""; years.textContent = "";
    shown.forEach(function (e, i) {
      if (e.year !== year) {
        year = e.year;
        var a = el("a", "", year); a.href = "#" + key(year); years.appendChild(a);
        var sec = el("section"); sec.id = key(year);
        sec.appendChild(el("h2", "", year));
        grid = el("div", "album-grid"); sec.appendChild(grid); box.appendChild(sec);
      }
      var b = el("button", "album-card"); b.type = "button";
      var img = el("img"); img.loading = "lazy"; img.alt = ""; img.src = e.photo;
      b.appendChild(img); b.appendChild(el("strong", "", e.title)); b.appendChild(el("span", "", meta(e)));
      b.addEventListener("click", function () { open(i); });
      grid.appendChild(b);
    });
    if (!shown.length) box.appendChild(el("p", "", "找不到符合的活動，換個關鍵字試試。"));
  }
  function open(i) {
    cur = (i + shown.length) % shown.length;
    var e = shown[cur], m = meta(e);
    $("album-img").src = e.photo; $("album-img").alt = e.title;
    $("album-t").textContent = e.title;
    $("album-m").textContent = e.year + (isYear(e.year) ? " 年" : "") + (m ? "・" + m : "");
    var a = $("album-all"); a.hidden = !e.drive;
    if (e.cloud) { a.href = "https://drive.google.com/drive/folders/" + e.drive; a.textContent = "到雲端硬碟看 " + e.cloud + " 張照片 🔒"; }
    else if (e.drive) { a.href = "album-all.html#" + e.drive; a.textContent = "看全部 " + e.count + " 張照片 🔒"; }
    if (!$("album-box").open) $("album-box").showModal();
  }
  $("album-q").addEventListener("input", draw);
  $("album-prev").addEventListener("click", function () { open(cur - 1); });
  $("album-next").addEventListener("click", function () { open(cur + 1); });
  $("album-close").addEventListener("click", function () { $("album-box").close(); });
  $("album-box").addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowLeft") open(cur - 1);
    if (ev.key === "ArrowRight") open(cur + 1);
  });
  draw();
  var h = location.hash && document.getElementById(location.hash.slice(1));
  if (h) h.scrollIntoView();
})();
