// 讀取 window.FAMILY_ACTIVITIES 並畫成清單。
(function () {
  var all = (window.FAMILY_ACTIVITIES || []).slice().sort(function (a, b) {
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });
  var today = new Date().toISOString().slice(0, 10);

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function card(a) {
    var meta = [a.type, a.place, a.people].filter(Boolean).map(esc).join(" · ");
    var title = a.link
      ? '<a href="' + esc(a.link) + '" target="_blank" rel="noopener">' + esc(a.title) + "</a>"
      : esc(a.title);
    return (
      '<li class="item"><time>' + esc(a.date) + "</time>" +
      '<div><h3>' + title + "</h3>" +
      (meta ? '<p class="meta">' + meta + "</p>" : "") +
      (a.note ? "<p>" + esc(a.note) + "</p>" : "") +
      "</div></li>"
    );
  }

  function render(id, list, empty) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = list.length ? list.map(card).join("") : '<li class="empty">' + empty + "</li>";
  }

  var gatherings = all.filter(function (a) { return a.type === "聚會"; });
  render("upcoming", gatherings.filter(function (a) { return a.date >= today; }).reverse(), "目前沒有排定的聚會。");
  render("past", gatherings.filter(function (a) { return a.date < today; }), "還沒有聚會紀錄。");
  render("recent", all.filter(function (a) { return a.date <= today; }).slice(0, 5), "還沒有活動紀錄。");
  render("all", all, "還沒有活動紀錄。");
})();
