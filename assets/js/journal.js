(function () {
  "use strict";
  var NF = window.NF, $ = NF.$, esc = NF.esc, cat = "All";
  var cats = ["All"]; NF.POSTS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
  function fmt(k) { return NF.longDate(k); }
  function list() {
    $("#jf").innerHTML = cats.map(function (c) { return '<button type="button" class="chip" data-c="' + esc(c) + '" aria-pressed="' + (c === cat) + '">' + esc(c) + "</button>"; }).join("");
    $("#jl").innerHTML = NF.POSTS.filter(function (p) { return cat === "All" || p.cat === cat; }).map(function (p) {
      return '<li><div class="ph">' + NF.img(p.photo, "", "") + '</div><div><p class="meta">' + esc(p.cat) + ", " + fmt(p.date) + ", " + p.mins + ' minute read</p><h2><a href="journal.html?post=' + p.id + '">' + esc(p.title) + "</a></h2><p>" + esc(p.intro) + "</p></div></li>";
    }).join("");
  }
  $("#jf").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; cat = b.dataset.c; list(); });
  function post(id) {
    var i = NF.POSTS.map(function (p) { return p.id; }).indexOf(id), p = NF.POSTS[i]; if (!p) return false;
    var prev = NF.POSTS[i - 1], next = NF.POSTS[i + 1];
    document.title = p.title + " | Ninth Frame";
    $("#article").innerHTML = '<a class="back" href="journal.html">All articles</a><p class="meta">' + esc(p.cat) + ", " + fmt(p.date) + ", " + p.mins + ' minute read</p><h1>' + esc(p.title) + '</h1><p class="intro">' + esc(p.intro) + '</p><div class="ph cover">' + NF.img(p.photo, "", NF.photo(p.photo).alt, true) + "</div>" + p.body.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
      '<div class="row" style="margin-top:34px"><a class="btn" href="book.html">Book a session</a></div><nav class="adj" aria-label="More articles"><span>' + (prev ? '<a href="journal.html?post=' + prev.id + '"><small>Newer</small><b>' + esc(prev.title) + "</b></a>" : "") + "</span><span>" + (next ? '<a href="journal.html?post=' + next.id + '"><small>Older</small><b>' + esc(next.title) + "</b></a>" : "") + "</span></nav>";
    $("#list-view").hidden = true; $("#post-view").hidden = false; return true;
  }
  var id = new URLSearchParams(location.search).get("post");
  if (!(id && post(id))) list();
})();
