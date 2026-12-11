(function () {
  "use strict";
  var NF = window.NF, $ = NF.$, esc = NF.esc;

  $("#heroph").innerHTML = NF.img("hero", "", undefined, true);
  var nx = NF.nextOpen();
  if (nx) { var t = "Next free time: <b>" + esc(NF.niceDate(nx.date)) + " at " + NF.t12(nx.time) + "</b>."; $("#nextslot").innerHTML = t; $("#closer-p").textContent = "The next free time is " + NF.niceDate(nx.date) + " at " + NF.t12(nx.time) + ". The calendar shows the next 30 days, Monday to Saturday."; }

  /* contact sheet: nine frames from the portfolio. Keeping one is only for fun and is not saved */
  var keys = ["p01", "p05", "p03", "p08", "p02", "p06", "p04", "p07", "p09"], cur = 8, kept = 8;
  var strip = $("#strip");
  keys.forEach(function (k, i) {
    var li = document.createElement("li");
    li.innerHTML = '<button type="button" aria-pressed="' + (i === cur) + '" aria-label="Frame ' + (i + 1) + '"><div class="ph">' + NF.img(k, "", "") + "</div><small>" + (i + 1) + "</small></button>";
    li.firstChild.addEventListener("click", function () { cur = i; paint(); });
    strip.appendChild(li);
  });
  function paint() {
    $("#bigph").className = "ph"; $("#bigph").innerHTML = NF.img(keys[cur], "", NF.photo(keys[cur]).alt);
    $("#bignum").textContent = "Frame " + (cur + 1);
    $("#big").classList.toggle("kept", cur === kept);
    Array.prototype.forEach.call(strip.querySelectorAll("button"), function (b, i) { b.setAttribute("aria-pressed", String(i === cur)); b.classList.toggle("kept", i === kept); });
    $("#keep").disabled = cur === kept;
    $("#keepmsg").textContent = cur === kept ? "Frame " + (kept + 1) + " is your keeper." : "Frame " + (kept + 1) + " is your keeper so far.";
  }
  $("#keep").addEventListener("click", function () { kept = cur; paint(); $("#keepmsg").textContent = "You kept frame " + (kept + 1) + "."; });
  paint();

  /* packages */
  $("#rows").innerHTML = NF.PK.map(function (p) {
    return '<li><div><h3>' + esc(p.name) + '</h3><p class="meta">' + p.mins + " minutes, " + p.looks + (p.looks === 1 ? " look" : " looks") + '</p></div><div><p>' + esc(p.blurb) + '</p><p class="meta">' + p.bds + (p.bds === 1 ? " backdrop" : " backdrops") + ", " + p.imgs + ' retouched photographs</p></div><div class="pr"><b>' + NF.money(p.price) + '</b><a class="btn small" href="book.html?pkg=' + p.id + '">Book this</a></div></li>';
  }).join("");

  /* recent work */
  $("#selected").innerHTML = ["p03", "p13", "p17"].map(function (k) { return '<figure><div class="ph">' + NF.img(k) + "</div></figure>"; }).join("");

  /* journal */
  $("#cards").innerHTML = NF.POSTS.slice(0, 3).map(function (p) {
    return '<a class="card" href="journal.html?post=' + p.id + '"><div class="ph">' + NF.img(p.photo, "", "") + '</div><p class="meta">' + esc(p.cat) + ", " + p.mins + ' minute read</p><h3>' + esc(p.title) + "</h3><p>" + esc(p.intro) + "</p></a>";
  }).join("");
})();
