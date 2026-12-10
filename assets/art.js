// 網站上的可愛插圖（全部是自己畫的 SVG，可自由修改）。
// 在 HTML 放 <span data-art="hero"></span> 或 data-art="聚會" 等，就會換成對應的圖。
(function () {
  var face =
    '<circle cx="-4" cy="-1" r="1.6" fill="#4a3426"/><circle cx="4" cy="-1" r="1.6" fill="#4a3426"/>' +
    '<ellipse cx="-7" cy="3" rx="2.4" ry="1.5" fill="#f6a5b5" opacity=".8"/><ellipse cx="7" cy="3" rx="2.4" ry="1.5" fill="#f6a5b5" opacity=".8"/>' +
    '<path d="M-2.5 3.2q2.5 2.4 5 0" stroke="#4a3426" stroke-width="1.3" fill="none" stroke-linecap="round"/>';

  function person(x, y, s, body, extra) {
    return (
      '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
      '<rect x="-13" y="10" width="26" height="30" rx="13" fill="' + body + '"/>' +
      '<circle cx="0" cy="0" r="13" fill="#ffe0c4"/>' + (extra || "") + face + "</g>"
    );
  }

  var heart = function (x, y, s, c) {
    return '<path transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0 3C-3-3-10-1-8 4 -7 7-3 9 0 12 3 9 7 7 8 4 10-1 3-3 0 3Z" fill="' + (c || "#f07a7a") + '"/>';
  };

  var hero =
    '<svg viewBox="0 0 360 220" role="img" aria-label="一家人站在家門前的插圖" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="190" cy="118" r="96" fill="#ffe9c9"/>' +
    '<circle cx="306" cy="42" r="20" fill="#ffcf5c"/>' +
    '<g stroke="#ffcf5c" stroke-width="3" stroke-linecap="round"><path d="M306 12v-6M306 78v-6M276 42h-6M342 42h-6M285 21l-4-4M327 63l4 4M327 21l4-4M285 63l-4 4"/></g>' +
    '<path d="M40 52q8-10 20-4 8-10 20 0 12 0 10 10H38q-6-6 2-6Z" fill="#fff" opacity=".9"/>' +
    // house
    '<rect x="128" y="78" width="120" height="92" rx="8" fill="#fff6ea" stroke="#e8c9a6" stroke-width="2"/>' +
    '<path d="M116 86 188 34l72 52" fill="#e86f51" stroke="#e86f51" stroke-width="10" stroke-linejoin="round"/>' +
    '<rect x="220" y="40" width="16" height="28" rx="3" fill="#b9775a"/>' +
    heart(226, 24, .9, "#f6a5b5") + heart(240, 10, .65, "#f6a5b5") +
    '<rect x="172" y="118" width="32" height="52" rx="16" fill="#b9775a"/><circle cx="196" cy="146" r="2.5" fill="#ffcf5c"/>' +
    '<rect x="140" y="100" width="22" height="22" rx="5" fill="#bfe1f6"/><rect x="214" y="100" width="22" height="22" rx="5" fill="#bfe1f6"/>' +
    '<path d="M151 100v22M140 111h22M225 100v22M214 111h22" stroke="#fff" stroke-width="2"/>' +
    // ground
    '<rect x="0" y="168" width="360" height="52" rx="26" fill="#cfeedd"/>' +
    '<g fill="#7cc6a4"><circle cx="58" cy="166" r="14"/><circle cx="76" cy="160" r="18"/><circle cx="302" cy="164" r="16"/><circle cx="320" cy="168" r="11"/></g>' +
    // family
    person(70, 150, 1.05, "#9b8ec4",
      '<circle cx="0" cy="-13" r="6" fill="#d9d4cc"/><path d="M-13-1q0-14 13-14 13 0 13 14q-4-8-13-8-9 0-13 8Z" fill="#d9d4cc"/>' +
      '<g fill="none" stroke="#6b4f3a" stroke-width="1"><circle cx="-4" cy="-1" r="3.4"/><circle cx="4" cy="-1" r="3.4"/><path d="M-.6-1h1.2"/></g>') +
    person(118, 140, 1.2, "#7fb3e6", '<path d="M-13 0q0-15 13-15 13 0 13 13-8-6-14-6-6 0-12 8Z" fill="#4a3426"/>') +
    person(262, 140, 1.2, "#e86f51", '<path d="M-14 6q-2-21 14-21 16 0 14 21-3-12-14-13-11 1-14 13Z" fill="#4a3426"/>') +
    person(302, 160, .8, "#ffcf5c", '<path d="M-12-2q0-12 12-12 12 0 12 12-6-6-12-6-6 0-12 6Z" fill="#4a3426"/><circle cx="11" cy="-11" r="4" fill="#f07a7a"/>') +
    // baby in arms of mom
    '<g transform="translate(262 175)"><ellipse cx="0" cy="0" rx="12" ry="8" fill="#fff"/><circle cx="-6" cy="-4" r="6" fill="#ffe0c4"/><circle cx="-8" cy="-5" r=".9" fill="#4a3426"/><circle cx="-4" cy="-5" r=".9" fill="#4a3426"/></g>' +
    // cat
    '<g transform="translate(330 186)"><ellipse cx="0" cy="0" rx="13" ry="9" fill="#8a7b6d"/><circle cx="-10" cy="-8" r="7" fill="#8a7b6d"/><path d="M-16-12l2-7 4 5M-8-14l3-6 2 6" fill="#8a7b6d"/><path d="M12-2q10-6 6-14" stroke="#8a7b6d" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-12" cy="-9" r=".9" fill="#fff"/><circle cx="-8" cy="-9" r=".9" fill="#fff"/></g>' +
    heart(96, 96, .9) + heart(290, 100, .8, "#ffb36b") + heart(160, 56, .6, "#f6a5b5") +
    "</svg>";

  var icons = {
    "聚會":
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#ffe3d9"/>' +
      '<path d="M18 13q-2 3 0 6M24 11q-2 3 0 6M30 13q-2 3 0 6" stroke="#e86f51" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M9 23h30q0 13-15 13T9 23Z" fill="#e86f51"/><rect x="7" y="21" width="34" height="4" rx="2" fill="#c4553a"/>' +
      '<circle cx="18" cy="30" r="1.4" fill="#fff"/><circle cx="30" cy="30" r="1.4" fill="#fff"/><path d="M22 31q2 2 4 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
    "生日":
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#fff0c2"/>' +
      '<rect x="23" y="9" width="2.6" height="9" rx="1.3" fill="#7fb3e6"/><path d="M24.3 3q4 4 0 6-4-2 0-6Z" fill="#ffb36b"/>' +
      '<rect x="11" y="18" width="26" height="9" rx="4" fill="#f6a5b5"/><rect x="9" y="26" width="30" height="12" rx="4" fill="#fff6ea" stroke="#f6a5b5" stroke-width="2"/>' +
      '<path d="M11 22q3 3 6 0t6 0 6 0 6 0" stroke="#fff" stroke-width="2" fill="none"/><circle cx="17" cy="32" r="1.5" fill="#e86f51"/><circle cx="24" cy="32" r="1.5" fill="#7cc6a4"/><circle cx="31" cy="32" r="1.5" fill="#7fb3e6"/></svg>',
    "旅遊":
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#dcefff"/>' +
      '<path d="M8 28q0-10 9-11h14q8 1 9 11v4H8Z" fill="#7fb3e6"/><path d="M15 19h18l3 8H12Z" fill="#e8f5ff"/><path d="M24 19v8" stroke="#7fb3e6" stroke-width="2"/>' +
      '<circle cx="15" cy="33" r="4.5" fill="#4a3426"/><circle cx="33" cy="33" r="4.5" fill="#4a3426"/><circle cx="15" cy="33" r="1.6" fill="#fff"/><circle cx="33" cy="33" r="1.6" fill="#fff"/>' +
      '<rect x="18" y="12" width="12" height="6" rx="2" fill="#ffcf5c"/></svg>',
    "節慶":
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#ffe0e0"/>' +
      '<path d="M24 5v5" stroke="#c4553a" stroke-width="2"/><rect x="18" y="9" width="12" height="4" rx="2" fill="#ffcf5c"/>' +
      '<ellipse cx="24" cy="24" rx="13" ry="11" fill="#e8454a"/><path d="M24 13v22M17 15q-4 9 0 18M31 15q4 9 0 18" stroke="#c4303a" stroke-width="1.5" fill="none"/>' +
      '<rect x="18" y="34" width="12" height="4" rx="2" fill="#ffcf5c"/><path d="M21 38v6M24 38v7M27 38v6" stroke="#ffcf5c" stroke-width="1.6" stroke-linecap="round"/></svg>',
    "保險":
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#dcefff"/>' +
      '<path d="M24 8 37 13v9c0 9-6 15-13 18-7-3-13-9-13-18v-9Z" fill="#4f94d4"/>' +
      '<path d="M24 12 33 15.5v6.5c0 6.5-4 11-9 13.5-5-2.5-9-7-9-13.5v-6.5Z" fill="#e8f5ff"/>' +
      '<path d="M24 31c-3-3-7-5-5-8 1-2 4-2 5 1 1-3 4-3 5-1 2 3-2 5-5 8Z" fill="#f07a7a"/></svg>',
    "全部":
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#fff4cc"/>' +
      '<path d="M24 9l4.4 9 9.9 1.4-7.2 7 1.7 9.8L24 31.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4Z" fill="#ffc93c" stroke="#f0a92b" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<circle cx="20.5" cy="23" r="1.3" fill="#4a3426"/><circle cx="27.5" cy="23" r="1.3" fill="#4a3426"/><path d="M21.5 26.5q2.5 2 5 0" stroke="#4a3426" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>',
    "日常":
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#dff4e8"/>' +
      '<path d="M10 23 24 11l14 12" fill="none" stroke="#7cc6a4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="14" y="22" width="20" height="16" rx="3" fill="#fff6ea" stroke="#7cc6a4" stroke-width="2"/>' +
      '<path d="M24 35c-3-3-7-5-5-8 1-2 4-2 5 1 1-3 4-3 5-1 2 3-2 5-5 8Z" fill="#f07a7a"/></svg>'
  };

  window.FAMILY_ART = { hero: hero, icons: icons, heart: heart };

  function fill(root) {
    (root || document).querySelectorAll("[data-art]").forEach(function (el) {
      var k = el.getAttribute("data-art");
      el.innerHTML = k === "hero" ? hero : icons[k] || icons["日常"];
    });
  }
  window.FAMILY_ART.fill = fill;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { fill(); });
  else fill();
})();
