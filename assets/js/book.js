(function () {
  "use strict";
  var NF = window.NF, $ = NF.$, $$ = NF.$$, esc = NF.esc, money = NF.money, t12 = NF.t12, niceDate = NF.niceDate, pkOf = NF.pk, bdOf = NF.bd;
  var today = NF.today, maxDay = NF.maxDay, MON = NF.MON;
  var STEPS = ["Package", "Backdrops", "Date and time", "Your details", "Review"];
  var B;
  function fresh() { return { step: 0, pkg: null, bds: [], date: null, time: null, name: "", phone: "", email: "", note: "", vy: today.getFullYear(), vm: today.getMonth(), errs: {}, done: null }; }
  B = fresh();
  var q = new URLSearchParams(location.search);
  if (pkOf(q.get("pkg"))) { B.pkg = q.get("pkg"); B.step = 1; }

  function canNext() {
    if (B.step === 0) return B.pkg ? "" : "Choose a package to continue.";
    if (B.step === 1) return B.bds.length ? "" : "Pick at least one backdrop.";
    if (B.step === 2) return B.date && B.time ? "" : (B.date ? "Choose a time." : "Choose a date.");
    return "";
  }
  function focusHead() { var f = $("#sheet h2"); if (f) { f.tabIndex = -1; f.focus({ preventScroll: false }); } }

  function render() {
    var sh = $("#sheet"); sh.replaceChildren();
    if (B.done) { renderDone(sh); renderSide(); return; }
    var ol = document.createElement("ol"); ol.className = "steps"; ol.setAttribute("aria-label", "Booking steps");
    STEPS.forEach(function (n, i) {
      var li = document.createElement("li");
      if (i === B.step) li.setAttribute("aria-current", "step"); else if (i < B.step) li.className = "done";
      if (i < B.step) { var b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", function () { collect(); B.step = i; render(); focusHead(); }); li.appendChild(b); } else li.textContent = n;
      ol.appendChild(li);
    });
    sh.appendChild(ol);
    var body = document.createElement("div"); sh.appendChild(body);
    [stepPkg, stepBd, stepDate, stepDetails, stepReview][B.step](body);
    var nav = document.createElement("div"); nav.className = "nav"; sh.appendChild(nav);
    if (B.step > 0) { var back = document.createElement("button"); back.type = "button"; back.className = "btn ghost"; back.textContent = "Back"; back.addEventListener("click", function () { collect(); B.step--; render(); focusHead(); }); nav.appendChild(back); }
    var next = document.createElement("button"); next.type = "button"; next.className = "btn red"; next.id = "next"; next.textContent = B.step === 4 ? "Confirm booking" : "Continue";
    var why = canNext(); if (why) { next.disabled = true; next.setAttribute("aria-describedby", "why"); }
    next.addEventListener("click", function () { collect(); if (B.step === 3 && !validate()) return; if (B.step === 4) { confirmBooking(); return; } B.step++; render(); focusHead(); });
    nav.appendChild(next);
    if (why) { var p = document.createElement("p"); p.className = "why"; p.id = "why"; p.textContent = why; nav.appendChild(p); }
    renderSide();
  }

  function stepPkg(body) {
    body.innerHTML = '<h2>Choose a package</h2><p class="hint">Every session includes a private gallery and retouched files, in colour and in black and white.</p>';
    var fs = document.createElement("fieldset"); fs.className = "opts"; fs.innerHTML = '<legend class="sr">Package</legend>';
    NF.PK.forEach(function (p) {
      var l = document.createElement("label"); l.className = "opt";
      l.innerHTML = '<input type="radio" name="pkg" value="' + p.id + '"' + (B.pkg === p.id ? " checked" : "") + "><b>" + esc(p.name) + '</b><span class="pp">' + money(p.price) + "</span><span>" + p.mins + " minutes, " + p.looks + (p.looks === 1 ? " look" : " looks") + ", " + p.bds + (p.bds === 1 ? " backdrop" : " backdrops") + ", " + p.imgs + " retouched photographs</span>";
      $("input", l).addEventListener("change", function () { B.pkg = p.id; B.bds = B.bds.slice(0, p.bds); render(); var c = $('input[value="' + p.id + '"]', $("#sheet")); if (c) c.focus(); });
      fs.appendChild(l);
    });
    body.appendChild(fs);
  }
  function stepBd(body) {
    var p = pkOf(B.pkg), lim = p.bds;
    body.innerHTML = "<h2>Choose " + (lim === 1 ? "a backdrop" : "up to " + lim + " backdrops") + '</h2><p class="hint">' + (lim === 1 ? "Your package includes one backdrop." : "Your package includes " + lim + " backdrops. Uncheck one to swap it.") + "</p>";
    var fs = document.createElement("fieldset"); fs.className = "bdgrid"; fs.innerHTML = '<legend class="sr">Backdrops</legend>';
    NF.BD.forEach(function (b) {
      var l = document.createElement("label"), on = B.bds.indexOf(b.id) >= 0; l.className = "bd";
      l.innerHTML = '<input type="checkbox" value="' + b.id + '"' + (on ? " checked" : "") + (!on && B.bds.length >= lim ? " disabled" : "") + '><i style="--c:' + b.c + '"></i><span>' + esc(b.name) + "</span>";
      $("input", l).addEventListener("change", function (e) { if (e.target.checked) B.bds.push(b.id); else B.bds = B.bds.filter(function (x) { return x !== b.id; }); render(); var c = $('.bd input[value="' + b.id + '"]', $("#sheet")); if (c) c.focus(); });
      fs.appendChild(l);
    });
    body.appendChild(fs);
  }
  function stepDate(body) {
    var p = pkOf(B.pkg);
    body.innerHTML = '<h2>Pick a date and time</h2><p class="hint">Open Monday to Saturday. Dates are shown for the next 30 days.</p>';
    var cap = document.createElement("div"); cap.className = "calhead"; var ttl = document.createElement("span"); ttl.textContent = MON[B.vm] + " " + B.vy; ttl.setAttribute("aria-live", "polite"); cap.appendChild(ttl);
    var cn = document.createElement("span"); cn.className = "cn";
    var pv = document.createElement("button"), nx = document.createElement("button"); pv.type = nx.type = "button"; pv.textContent = "‹"; nx.textContent = "›"; pv.setAttribute("aria-label", "Previous month"); nx.setAttribute("aria-label", "Next month");
    pv.disabled = B.vy === today.getFullYear() && B.vm === today.getMonth(); nx.disabled = B.vy === maxDay.getFullYear() && B.vm === maxDay.getMonth();
    pv.addEventListener("click", function () { B.vm--; if (B.vm < 0) { B.vm = 11; B.vy--; } render(); var bs = $$(".cn button", $("#sheet")); (bs[0].disabled ? bs[1] : bs[0]).focus(); });
    nx.addEventListener("click", function () { B.vm++; if (B.vm > 11) { B.vm = 0; B.vy++; } render(); var bs = $$(".cn button", $("#sheet")); (bs[1].disabled ? bs[0] : bs[1]).focus(); });
    cn.appendChild(pv); cn.appendChild(nx); cap.appendChild(cn); body.appendChild(cap);
    var t = document.createElement("table"); t.className = "cal"; t.setAttribute("aria-label", MON[B.vm] + " " + B.vy);
    var first = new Date(B.vy, B.vm, 1), dim = new Date(B.vy, B.vm + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
    var hd = document.createElement("thead"), hr = document.createElement("tr"); ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(function (d) { var th = document.createElement("th"); th.scope = "col"; th.textContent = d; hr.appendChild(th); }); hd.appendChild(hr); t.appendChild(hd);
    var tb = document.createElement("tbody"), day = 1 - lead;
    while (day <= dim) {
      var tr = document.createElement("tr");
      for (var c = 0; c < 7; c++, day++) {
        var td = document.createElement("td");
        if (day >= 1 && day <= dim) {
          var d = new Date(B.vy, B.vm, day), st = NF.dayState(d), b = document.createElement("button"); b.type = "button"; b.className = "day"; b.textContent = day;
          var k = NF.dkey(d), why = st === "closed" ? "closed" : st === "full" ? "fully booked" : st === "out" ? "not available" : "available";
          b.setAttribute("aria-label", niceDate(k) + ", " + why);
          if (st !== "open") b.disabled = true; else { b.dataset.k = k; b.setAttribute("aria-pressed", String(B.date === k)); b.addEventListener("click", function () { var kk = this.dataset.k; if (B.date !== kk) { B.date = kk; B.time = null; } render(); var s = $('.day[data-k="' + kk + '"]', $("#sheet")); if (s) s.focus(); }); }
          td.appendChild(b);
        }
        tr.appendChild(td);
      }
      tb.appendChild(tr);
    }
    t.appendChild(tb); body.appendChild(t);
    var lg = document.createElement("p"); lg.className = "legend"; lg.textContent = "Greyed days are closed, fully booked or outside the next 30 days."; body.appendChild(lg);
    if (B.date) {
      var sub = document.createElement("p"); sub.className = "sub"; sub.id = "slotsH"; sub.textContent = "Times on " + niceDate(B.date) + " (" + p.mins + " minute session)"; body.appendChild(sub);
      var ul = document.createElement("ul"); ul.className = "slots"; ul.setAttribute("aria-labelledby", "slotsH");
      NF.SLOTS.forEach(function (tm) {
        var st = NF.slotState(B.date, tm), li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.className = "slot"; b.dataset.t = tm;
        b.textContent = t12(tm) + (st === "taken" || st === "yours" ? " booked" : st === "past" ? " passed" : "");
        if (st !== "open") b.disabled = true; else { b.setAttribute("aria-pressed", String(B.time === tm)); b.addEventListener("click", function () { B.time = tm; render(); var s = $('.slot[data-t="' + tm + '"]', $("#sheet")); if (s) s.focus(); }); }
        li.appendChild(b); ul.appendChild(li);
      });
      body.appendChild(ul);
    }
  }
  function field(id, label, type, extra, hint) {
    var e = B.errs[id];
    return '<div class="f' + (e ? " bad" : "") + '"><label for="f-' + id + '">' + label + "</label>" + (type === "textarea" ? '<textarea id="f-' + id + '" maxlength="300" ' + (extra || "") + (e ? ' aria-invalid="true" aria-describedby="e-' + id + '"' : "") + ">" + esc(B[id]) + "</textarea>" : '<input id="f-' + id + '" type="' + type + '" value="' + esc(B[id]) + '" ' + (extra || "") + (e ? ' aria-invalid="true" aria-describedby="e-' + id + '"' : "") + ">") + (hint ? "<small>" + hint + "</small>" : "") + '<p class="err" id="e-' + id + '">' + esc(e || "") + "</p></div>";
  }
  function stepDetails(body) {
    body.innerHTML = '<h2>Your details</h2><p class="hint">We use these to confirm your slot. In this project they stay in your browser.</p><div class="fg">' +
      field("name", "Full name", "text", 'autocomplete="name"') + field("phone", "Mobile number", "tel", 'autocomplete="tel" inputmode="tel" placeholder="0300 1234567"') + '<div class="full">' + field("email", "Email", "email", 'autocomplete="email"') + '</div><div class="full">' + field("note", "Anything we should know? (optional)", "textarea", "", "A mood, what the photographs are for, or who is coming.") + "</div></div>";
    $$("input,textarea", body).forEach(function (i) { i.addEventListener("input", function () { var k = i.id.slice(2); B[k] = i.value; if (B.errs[k]) { delete B.errs[k]; i.removeAttribute("aria-invalid"); i.removeAttribute("aria-describedby"); i.closest(".f").classList.remove("bad"); } }); });
  }
  function collect() { $$("#sheet input[id^=f-],#sheet textarea[id^=f-]").forEach(function (i) { B[i.id.slice(2)] = i.value; }); }
  function validate() {
    var e = {}, ph = B.phone.replace(/[\s-]/g, "");
    if (B.name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^(\+92|0)?3\d{9}$/.test(ph)) e.phone = "Enter a Pakistani mobile number, like 0300 1234567.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(B.email.trim())) e.email = "Enter an email address like name@example.com.";
    B.errs = e;
    if (Object.keys(e).length) { render(); var f = $("#f-" + ["name", "phone", "email"].filter(function (k) { return e[k]; })[0]); if (f) f.focus(); return false; }
    return true;
  }
  function stepReview(body) {
    var p = pkOf(B.pkg);
    body.innerHTML = '<h2>Review your booking</h2><p class="hint">Check everything, then confirm. You pay at the studio.</p><dl class="rev"><dt>Package</dt><dd>' + esc(p.name) + ", " + p.mins + " minutes</dd><dt>Backdrops</dt><dd>" + B.bds.map(function (b) { return esc(bdOf(b).name); }).join(", ") + "</dd><dt>When</dt><dd>" + esc(niceDate(B.date)) + " at " + t12(B.time) + "</dd><dt>Name</dt><dd>" + esc(B.name) + "</dd><dt>Mobile</dt><dd>" + esc(B.phone) + "</dd><dt>Email</dt><dd>" + esc(B.email) + "</dd>" + (B.note.trim() ? "<dt>Note</dt><dd>" + esc(B.note) + "</dd>" : "") + "<dt>Total</dt><dd>" + money(p.price) + ", paid at the studio</dd></dl>";
  }
  function confirmBooking() {
    if (NF.slotState(B.date, B.time) !== "open") { B.step = 2; B.time = null; render(); NF.toast("That time was just taken. Please pick another."); return; }
    var ref = "NF-" + (10000 + NF.hash(B.date + B.time + B.name + Date.now()) % 89999);
    var rec = { ref: ref, pkg: B.pkg, bds: B.bds.slice(), date: B.date, time: B.time, name: B.name.trim(), phone: B.phone, email: B.email.trim(), note: B.note.trim() };
    NF.mine.push(rec); NF.saveMine(); B.done = rec; render(); focusHead();
  }
  function renderDone(sh) {
    var r = B.done, p = pkOf(r.pkg);
    sh.innerHTML = '<div class="done"><h2>You are booked in</h2><p class="hint">' + esc(p.name) + " on " + esc(niceDate(r.date)) + " at " + t12(r.time) + ". A real studio would email a confirmation to " + esc(r.email) + ". Here, nothing was sent.</p><span class=\"ref\">" + r.ref + '</span><p>Keep the reference code. You can see or cancel this booking under My bookings.</p><div class="row" style="margin-top:22px"><button class="btn ghost" type="button" id="seeMine">View my bookings</button><button class="btn red" type="button" id="another">Book another session</button></div></div>';
    $("#seeMine", sh).addEventListener("click", NF.openMine); $("#another", sh).addEventListener("click", function () { B = fresh(); render(); focusHead(); });
  }
  function renderSide() {
    var s = $("#side"), p = B.pkg ? pkOf(B.pkg) : null;
    s.innerHTML = '<h2>Your booking</h2><div class="ph">' + NF.img("s2", "", "") + "</div><dl><dt>Package</dt><dd>" + (p ? esc(p.name) : "Not chosen yet") + "</dd><dt>Backdrops</dt><dd>" + (B.bds.length ? B.bds.map(function (b) { return esc(bdOf(b).name); }).join(", ") + '<span class="sws">' + B.bds.map(function (b) { return '<i style="--c:' + bdOf(b).c + '"></i>'; }).join("") + "</span>" : "Not chosen yet") + "</dd><dt>When</dt><dd>" + (B.date ? esc(niceDate(B.date)) + (B.time ? ", " + t12(B.time) : "") : "Not chosen yet") + '</dd></dl><div class="tot"><span>Total</span><span>' + (p ? money(p.price) : "Rs 0") + "</span></div><p>Pay at the studio on the day. Nothing is charged online.</p>";
  }
  document.addEventListener("nf:bookings", function () { if (!B.done) render(); });
  render();
})();
