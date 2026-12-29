// 看全部照片：輸入家庭密碼，在瀏覽器裡解開加密的小圖。密碼不會送到任何地方。
// 密碼 → Argon2id → 解開 locked/key.json 裡的隨機金鑰 → AES-GCM 解開小圖。
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var enc = new TextEncoder(), AAD = enc.encode("album-key-v1");
  var un = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  var id = location.hash.slice(1), info = null, key = null, urls = [], run = 0;
  var album = (window.FAMILY_ALBUM || []).filter(function (e) { return e.drive === id; })[0];

  function store(mode, fn) {
    return new Promise(function (ok, no) {
      var r = indexedDB.open("family-album", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("k"); };
      r.onerror = function () { no(r.error); };
      r.onsuccess = function () {
        var t = r.result.transaction("k", mode), q = fn(t.objectStore("k"));
        t.oncomplete = function () { r.result.close(); ok(q.result); };
        t.onerror = function () { no(t.error); };
      };
    });
  }
  function get(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(url + " " + r.status); return r.arrayBuffer(); });
  }
  async function unseal(name) {
    var b = new Uint8Array(await get("locked/" + name));
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12), additionalData: enc.encode(name) }, key, b.subarray(12));
  }
  async function unlock(pw) {
    var raw = await hashwasm.argon2id({ password: pw.normalize("NFKC"), salt: un(info.salt), parallelism: info.p, iterations: info.t, memorySize: info.m, hashLength: 32, outputType: "binary" });
    var kek = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    var dek;
    try { dek = await crypto.subtle.decrypt({ name: "AES-GCM", iv: un(info.iv), additionalData: AAD }, kek, un(info.key)); }
    catch (e) { return false; }
    key = await crypto.subtle.importKey("raw", dek, "AES-GCM", false, ["decrypt"]);
    return true;
  }
  function say(t) { $("lock-msg").textContent = t; }
  function show(open) { $("lock").hidden = open; $("photos").hidden = !open; }

  async function draw() {
    var me = ++run, grid = $("photo-grid");
    urls.forEach(URL.revokeObjectURL); urls = []; grid.textContent = "";
    show(true);
    $("photo-msg").textContent = "照片載入中…";
    var h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(id)));
    var name = Array.from(h, function (x) { return x.toString(16).padStart(2, "0"); }).join("").slice(0, 20) + ".bin";
    var ix = JSON.parse(new TextDecoder().decode(await unseal(name)));
    if (me !== run) return;
    var cells = ix.ids.map(function (fid, i) {
      var a = document.createElement("a");
      a.href = "https://drive.google.com/file/d/" + fid + "/view"; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", "第 " + (i + 1) + " 張，看大張");
      grid.appendChild(a); return a;
    });
    $("photo-msg").textContent = ix.ids.length + " 張。點小圖看大張（要用受邀的 Google 帳號登入）。";
    var asked = {};
    var see = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return;
        see.unobserve(e.target);
        var c = +e.target.dataset.c;
        if (!asked[c]) { asked[c] = 1; load(c); } });
    }, { rootMargin: "800px" });
    async function load(c) {
      try {
        var buf = await unseal(ix.chunks[c]), v = new DataView(buf), n = v.getUint32(0, true), at = 4 + 4 * n;
        if (me !== run) return;
        for (var i = 0; i < n; i++) {
          var len = v.getUint32(4 + 4 * i, true), u = URL.createObjectURL(new Blob([new Uint8Array(buf, at, len)], { type: "image/webp" }));
          at += len; urls.push(u);
          var m = new Image(); m.alt = ""; m.src = u; cells[c * ix.size + i].appendChild(m);
        }
      } catch (e) { if (me === run) $("photo-msg").textContent = "有些照片載入失敗，請重新整理再試一次。"; }
    }
    cells.forEach(function (a, i) { a.dataset.c = Math.floor(i / ix.size); see.observe(a); });
  }
  function fail() { show(false); say("照片載入失敗，請重新整理再試一次。"); }

  async function start() {
    if (!album) { $("t").textContent = "找不到這個活動"; $("lock").hidden = true; return; }
    document.title = album.title + "｜全部照片"; $("t").textContent = album.title;
    $("m").textContent = [album.date || album.year, album.place].filter(Boolean).join("・");
    $("drive").href = "https://drive.google.com/drive/folders/" + id;
    info = JSON.parse(new TextDecoder().decode(await get("locked/key.json")));
    try {
      var s = await store("readonly", function (o) { return o.get("k"); });
      if (s && s.salt === info.salt) key = s.key;
    } catch (e) { /* 無痕模式可能不能記住，改成每次輸入 */ }
    if (key) return draw();
    show(false); $("pw").focus();
  }
  $("lock-form").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var pw = $("pw").value.replace(/\s/g, ""), b = $("lock-go");
    if (!pw || !info) return;
    b.disabled = true; say("正在打開，請等幾秒…");
    await new Promise(function (r) { setTimeout(r, 50); });
    try {
      if (!(await unlock(pw))) { say("密碼不對，再試一次。"); $("pw").select(); return; }
      $("pw").value = ""; say("");
      if ($("keep").checked) store("readwrite", function (o) { return o.put({ salt: info.salt, key: key }, "k"); }).catch(function () {});
      await draw();
    } catch (e) { fail(); } finally { b.disabled = false; }
  });
  $("forget").addEventListener("click", async function () {
    key = null; run++; urls.forEach(URL.revokeObjectURL); urls = []; $("photo-grid").textContent = "";
    try { await store("readwrite", function (o) { return o.delete("k"); }); } catch (e) { /* 沒有記住就不用清 */ }
    show(false); say("已清除，這台裝置下次要再輸入密碼。");
  });
  window.addEventListener("hashchange", function () { location.reload(); });
  start().catch(fail);
})();
