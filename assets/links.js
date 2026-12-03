// 私人連結（data-private="true"）：點了先跳出「您沒有權限瀏覽」視窗。
// 靜態網站沒辦法知道誰登入了 claude.ai，所以視窗裡留一個「我是 Plato，繼續前往」按鈕；
// 沒有權限的人就算按了，claude.ai 也不會給他看內容。
(function () {
  var dlg = document.getElementById("no-access");
  if (!dlg) return;
  var target = "";
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[data-private="true"]');
    if (!a) return;
    e.preventDefault();
    target = a.href;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  });
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg || e.target.closest("[data-close]")) close();
    if (e.target.closest("[data-continue]")) { close(); window.open(target, "_blank", "noopener"); }
  });
})();
