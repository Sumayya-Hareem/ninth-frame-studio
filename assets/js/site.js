/* Shared by every page: helpers, header, footer, saved bookings and the My bookings dialog. */
(function () {
  "use strict";
  var NF = (window.NF = window.NF || {});
  NF.$ = function (s, r) { return (r || document).querySelector(s); };
  NF.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var $ = NF.$, $$ = NF.$$;
  NF.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  NF.money = function (n) { return "Rs " + n.toLocaleString("en-US"); };
  NF.hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  NF.t12 = function (t) { var p = t.split(":"), h = +p[0]; return (h % 12 || 12) + ":" + p[1] + (h < 12 ? " am" : " pm"); };
  var MON = NF.MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DOW = NF.DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  NF.dkey = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  NF.fromKey = function (k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  NF.niceDate = function (k) { var d = NF.fromKey(k); return DOW[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()]; };
  NF.longDate = function (k) { var d = NF.fromKey(k); return d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); };

  /* photographs */
  NF.photo = function (key) { return (window.PHOTOS || {})[key] || { alt: "" }; };
  NF.img = function (key, cls, alt, eager) { return '<img src="assets/img/' + key + '.jpg" alt="' + NF.esc(alt != null ? alt : NF.photo(key).alt) + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + (cls ? ' class="' + cls + '"' : "") + ">"; };
  document.addEventListener("error", function (e) { var t = e.target; if (t && t.tagName === "IMG" && t.parentElement) t.parentElement.classList.add("noimg"); }, true);
  window.addEventListener("load", function () { $$("img").forEach(function (i) { if (i.complete && i.naturalWidth === 0 && i.parentElement) i.parentElement.classList.add("noimg"); }); });

  /* toast */
  var tt;
  NF.toast = function (m) { var t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); } t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2800); };

  /* saved bookings (kept in this browser only) */
  NF.mine = [];
  try { NF.mine = JSON.parse(localStorage.getItem("ninth-bookings") || "[]") || []; } catch (e) { NF.mine = []; }
  NF.saveMine = function () { try { localStorage.setItem("ninth-bookings", JSON.stringify(NF.mine)); } catch (e) {} paintCount(); document.dispatchEvent(new CustomEvent("nf:bookings")); };

  /* availability: a fixed pattern, so the calendar looks the same every time */
  var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  NF.today = today; NF.maxDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);
  NF.slotState = function (k, t) {
    if (NF.mine.some(function (b) { return b.date === k && b.time === t; })) return "yours";
    var now = new Date();
    if (k === NF.dkey(today)) { var p = t.split(":"); if (+p[0] * 60 + +p[1] <= now.getHours() * 60 + now.getMinutes() + 30) return "past"; }
    return NF.hash(k + "|" + t) % 100 < 36 ? "taken" : "open";
  };
  NF.dayState = function (d) {
    if (d < today || d > NF.maxDay) return "out";
    if (d.getDay() === 0) return "closed";
    var k = NF.dkey(d); if (NF.hash("day" + k) % 11 === 0) return "full";
    return NF.SLOTS.some(function (t) { return NF.slotState(k, t) === "open"; }) ? "open" : "full";
  };
  NF.nextOpen = function () { for (var i = 0; i <= 30; i++) { var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i); if (NF.dayState(d) === "open") { var k = NF.dkey(d), t = NF.SLOTS.filter(function (x) { return NF.slotState(k, x) === "open"; })[0]; return { date: k, time: t }; } } return null; };

  /* header and footer */
  var page = document.body.getAttribute("data-page") || "";
  var LINKS = [["portfolio.html", "Portfolio", "portfolio"], ["sessions.html", "Sessions", "sessions"], ["journal.html", "Journal", "journal"], ["about.html", "About", "about"], ["contact.html", "Contact", "contact"]];
  var hdr = $("#hdr");
  if (hdr) {
    hdr.className = "bar";
    hdr.innerHTML = '<div class="wrap"><a class="brand" href="index.html" aria-label="Ninth Frame, home"><i aria-hidden="true"></i>Ninth Frame</a>' +
      '<button class="menu" type="button" id="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>' +
      '<nav id="nav" aria-label="Main">' + LINKS.map(function (l) { return '<a href="' + l[0] + '"' + (page === l[2] ? ' aria-current="page"' : "") + ">" + l[1] + "</a>"; }).join("") + "</nav>" +
      '<div class="act"><button class="linkbtn" type="button" id="openMine">My bookings</button><a class="btn small" href="book.html">Book a session</a></div></div>';
    var mb = $("#menu"), nav = $("#nav");
    mb.addEventListener("click", function () { var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", String(o)); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.focus(); } });
  }
  var ftr = $("#ftr");
  if (ftr) {
    ftr.className = "foot";
    ftr.innerHTML = '<div class="wrap"><div class="grid"><div><a class="brand" href="index.html"><i aria-hidden="true"></i>Ninth Frame</a><p style="margin-top:14px;max-width:22em">A small portrait studio in Lahore. Natural-looking light, patient sessions and photographs you will want to print.</p></div>' +
      '<div><h3>Explore</h3><ul>' + LINKS.map(function (l) { return '<li><a href="' + l[0] + '">' + l[1] + "</a></li>"; }).join("") + '</ul></div>' +
      '<div><h3>Book</h3><ul><li><a href="book.html">Book a session</a></li><li><a href="sessions.html">Packages and prices</a></li><li><a href="sessions.html#faq">Questions</a></li></ul></div>' +
      '<div><h3>Studio</h3><p>Studio 9, Gulberg III<br>Lahore, Pakistan<br>Monday to Saturday, 10 am to 7 pm<br>Closed on Sundays</p></div></div>' +
      '<div class="base"><span>Ninth Frame is a portfolio project. The studio, prices and bookings are made up, and nothing is sent or charged.</span><span>Photographs from Pexels. See CREDITS.md.</span></div></div>';
  }

  /* My bookings dialog on every page */
  var dlg = document.createElement("dialog"); dlg.className = "dlg"; dlg.id = "mineDlg"; dlg.setAttribute("aria-labelledby", "mineT");
  dlg.innerHTML = '<header><h2 id="mineT">My bookings</h2><button class="x" type="button" id="mineX" aria-label="Close">×</button></header><div class="db"><div id="mineBody"></div><p class="muted" style="margin-top:14px;font-size:.88rem">Bookings are saved in this browser only. No one at a real studio will see them.</p></div>';
  document.body.appendChild(dlg);
  function paintCount() { var b = $("#openMine"); if (b) b.textContent = NF.mine.length ? "My bookings (" + NF.mine.length + ")" : "My bookings"; }
  NF.openMine = function () { renderMine(); if (!dlg.open) dlg.showModal(); };
  var bm = $("#openMine"); if (bm) bm.addEventListener("click", NF.openMine);
  $("#mineX").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  function renderMine() {
    var body = $("#mineBody"); body.replaceChildren();
    if (!NF.mine.length) { var e = document.createElement("p"); e.className = "empty"; e.textContent = "No bookings yet. Choose a package and a time and it will appear here."; body.appendChild(e); return; }
    NF.mine.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }).forEach(function (r) {
      var p = NF.pk(r.pkg), el = document.createElement("div"); el.className = "bk";
      el.innerHTML = "<h3>" + NF.esc(p.name) + "</h3><p>" + NF.esc(NF.niceDate(r.date)) + " at " + NF.t12(r.time) + ". Backdrops: " + r.bds.map(function (b) { return NF.esc(NF.bd(b).name); }).join(", ") + ". Reference " + r.ref + ".</p>";
      var row = document.createElement("div"); row.className = "row"; el.appendChild(row);
      function idle() { row.replaceChildren(); var c = document.createElement("button"); c.type = "button"; c.className = "btn ghost small"; c.textContent = "Cancel booking"; c.addEventListener("click", ask); row.appendChild(c); return c; }
      function ask() {
        row.replaceChildren(); var q = document.createElement("span"); q.textContent = "Cancel this booking?"; q.setAttribute("role", "status"); row.appendChild(q);
        var y = document.createElement("button"), n = document.createElement("button"); y.type = n.type = "button"; y.className = "btn small"; n.className = "btn ghost small"; y.textContent = "Yes, cancel it"; n.textContent = "Keep it";
        y.addEventListener("click", function () { NF.mine = NF.mine.filter(function (m) { return m.ref !== r.ref; }); NF.saveMine(); renderMine(); NF.toast("Booking " + r.ref + " cancelled"); var f = $(".bk .btn", dlg) || $("#mineX"); f.focus(); });
        n.addEventListener("click", function () { idle().focus(); }); row.appendChild(y); row.appendChild(n); n.focus();
      }
      idle(); body.appendChild(el);
    });
  }
  paintCount();
  NF.hasSection = function (id) { return !!$("#" + id); };
})();
