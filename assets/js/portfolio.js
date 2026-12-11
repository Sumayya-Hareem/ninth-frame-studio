(function () {
  "use strict";
  var NF = window.NF, $ = NF.$, $$ = NF.$$, esc = NF.esc;
  var cat = "all", list = [], cur = 0, opener = null;
  var q = new URLSearchParams(location.search); if (NF.CATS.some(function (c) { return c[0] === q.get("cat"); })) cat = q.get("cat");

  function filters() {
    $("#filters").innerHTML = NF.CATS.map(function (c) { var n = c[0] === "all" ? NF.WORK.length : NF.WORK.filter(function (w) { return w.cat === c[0]; }).length; return '<button type="button" class="chip" data-c="' + c[0] + '" aria-pressed="' + (cat === c[0]) + '">' + c[1] + " (" + n + ")</button>"; }).join("");
  }
  function draw() {
    list = NF.WORK.filter(function (w) { return cat === "all" || w.cat === cat; });
    $("#grid").innerHTML = list.map(function (w, i) {
      return '<figure><button type="button" data-i="' + i + '" aria-label="Open photograph ' + (i + 1) + " of " + list.length + ": " + esc(w.cap) + '"><div class="ph" style="aspect-ratio:' + w.r + '">' + NF.img(w.photo, "", "") + '</div></button><span class="tag">' + esc(w.cap) + "</span></figure>";
    }).join("");
    $("#count").textContent = list.length + (list.length === 1 ? " photograph" : " photographs");
    filters();
  }
  $("#filters").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; cat = b.dataset.c; if (history.replaceState) history.replaceState(null, "", cat === "all" ? location.pathname : "?cat=" + cat); draw(); });

  var lb = $("#lb");
  function show() {
    var w = list[cur]; $("#lb-ph").className = "ph"; $("#lb-ph").innerHTML = NF.img(w.photo, "", NF.photo(w.photo).alt, true);
    $("#lb-n").textContent = (cur + 1) + " of " + list.length; $("#lb-c").textContent = w.cap;
    var ph = $("#lb-ph"); ph.style.aspectRatio = w.r;
    [1, -1].forEach(function (d) { var n = list[(cur + d + list.length) % list.length]; var i = new Image(); i.src = "assets/img/" + n.photo + ".jpg"; });
  }
  function open(i) { cur = i; opener = document.activeElement; show(); if (!lb.open) lb.showModal(); $("#lb-x").focus(); }
  function step(d) { cur = (cur + d + list.length) % list.length; show(); }
  $("#grid").addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) open(+b.dataset.i); });
  $("#lb-p").addEventListener("click", function () { step(-1); }); $("#lb-nx").addEventListener("click", function () { step(1); });
  $("#lb-x").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("close", function () { if (opener && opener.focus) opener.focus(); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  var tx = null; lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { if (tx == null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); tx = null; });
  draw();
})();
