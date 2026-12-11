(function () {
  "use strict";
  var NF = window.NF, $ = NF.$;
  var msg = $("#c-msg"); msg.addEventListener("input", function () { $("#c-count").textContent = msg.value.length + " of 1000 characters"; $("#g-msg").classList.remove("bad"); });
  ["c-name", "c-email"].forEach(function (id) { $("#" + id).addEventListener("input", function () { this.closest(".f").classList.remove("bad"); this.removeAttribute("aria-invalid"); }); });
  $("#cf").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("#c-name").value.trim(), m = $("#c-email").value.trim(), t = msg.value.trim();
    var ok = { name: n.length >= 2, email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m), msg: t.length >= 10 };
    $("#g-name").classList.toggle("bad", !ok.name); $("#g-email").classList.toggle("bad", !ok.email); $("#g-msg").classList.toggle("bad", !ok.msg);
    $("#c-name").setAttribute("aria-invalid", String(!ok.name)); $("#c-email").setAttribute("aria-invalid", String(!ok.email)); msg.setAttribute("aria-invalid", String(!ok.msg));
    if (!ok.name) return $("#c-name").focus(); if (!ok.email) return $("#c-email").focus(); if (!ok.msg) return msg.focus();
    try { var all = JSON.parse(localStorage.getItem("ninth-messages") || "[]"); all.push({ name: n, email: m, topic: $("#c-topic").value, message: t, at: Date.now() }); localStorage.setItem("ninth-messages", JSON.stringify(all)); } catch (er) {}
    $("#formbox").innerHTML = '<div class="sent" role="status" tabindex="-1" id="sent"><h2>Message saved</h2><p>Thank you, ' + NF.esc(n.split(" ")[0]) + '. A real studio would reply to ' + NF.esc(m) + ' within a working day. In this project the message only stays in your browser.</p><div class="row" style="margin-top:20px"><a class="btn" href="book.html">Book a session</a><a class="btn ghost" href="journal.html">Read the journal</a></div></div>';
    $("#sent").focus();
  });
})();
