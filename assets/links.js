// 私人連結（data-private="true"）：點了先跳出「您沒有權限瀏覽」視窗。
// 靜態網站沒辦法知道誰登入了 claude.ai，所以視窗裡留一個「我是 Plato，繼續前往」按鈕；
// 沒有權限的人就算按了，claude.ai 也不會給他看內容。
(function () {
  var dlg = document.getElementById("no-access");
  if (!dlg) {
    // 其他頁面沒有這個視窗，就自動建立一個（內容和首頁相同）
    dlg = document.createElement("dialog");
    dlg.className = "no-access"; dlg.id = "no-access"; dlg.setAttribute("aria-labelledby", "no-access-title");
    dlg.innerHTML = '<span class="icon big" data-art="保險"></span>' +
      '<h2 id="no-access-title">您沒有權限瀏覽</h2>' +
      '<p>「家庭保險」是私人資料，只有大舅（Plato）登入自己的帳號才能看。需要查保單的話，請直接問大舅喔！</p>' +
      '<div class="actions"><button type="button" class="primary" data-close>知道了</button>' +
      '<button type="button" class="owner" data-continue>我是 Plato，繼續前往</button></div>';
    document.body.appendChild(dlg);
    if (window.FAMILY_ART && window.FAMILY_ART.fill) window.FAMILY_ART.fill(dlg);
  }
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
