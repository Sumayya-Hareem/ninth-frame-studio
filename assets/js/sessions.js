(function () {
  "use strict";
  var NF = window.NF, $ = NF.$, esc = NF.esc;
  $("#pkgrid").innerHTML = NF.PK.map(function (p) {
    var pick = p.id === "port";
    return '<article class="pkcol' + (pick ? " pick" : "") + '">' + (pick ? '<span class="flag">Most chosen</span>' : "") + "<h3>" + esc(p.name) + '</h3><p class="blurb">' + esc(p.blurb) + '</p><p class="price">' + NF.money(p.price) + '</p><p class="for">Best for ' + esc(p.best.charAt(0).toLowerCase() + p.best.slice(1)) + "</p><ul>" +
      "<li>Time in the studio<b>" + p.mins + " minutes</b></li><li>Looks<b>" + p.looks + "</b></li><li>Backdrops<b>" + p.bds + "</b></li><li>Retouched photographs<b>" + p.imgs + "</b></li><li>People<b>" + esc(p.people) + "</b></li></ul>" +
      '<a class="btn" href="book.html?pkg=' + p.id + '">Book the ' + esc(p.name.toLowerCase()) + "</a></article>";
  }).join("");
  var rows = [["Time in the studio", function (p) { return p.mins + " minutes"; }], ["Looks (outfit changes)", function (p) { return p.looks; }], ["Backdrops", function (p) { return p.bds; }], ["Retouched photographs", function (p) { return p.imgs; }], ["People", function (p) { return p.people; }], ["Gallery ready in", function (p) { return p.days + " days"; }], ["Colour and black and white", function () { return "Both"; }], ["Price", function (p) { return NF.money(p.price); }]];
  $("#cmp").innerHTML += "<thead><tr><th scope=\"col\"><span class=\"sr\">Feature</span></th>" + NF.PK.map(function (p) { return '<th scope="col">' + esc(p.name) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + "</th>" + NF.PK.map(function (p) { return "<td>" + esc(r[1](p)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
  $("#bdsw").innerHTML = NF.BD.map(function (b) { return '<div><i style="--c:' + b.c + '"></i>' + esc(b.name) + "</div>"; }).join("");
  var faq = [
    ["Do I need to bring anything?", "Just yourself and two or three outfits. If you wear glasses, bring the pair you usually wear. We provide paper backdrops, light, a stool, a mirror and tea."],
    ["How many photographs will I get?", "Five retouched photographs with the Headshot, twelve with the Portrait session and twenty with the Family session. Extra photographs can be added after you see the gallery."],
    ["When do I pay?", "At the studio on the day, by cash or card. There is no deposit, and nothing is charged when you book online."],
    ["Can I cancel or change my time?", "Yes. Use My bookings at the top of any page to cancel, and then book a new time. In a real studio we would ask for 24 hours of notice."],
    ["Do you photograph children?", "Yes, they are very welcome in a Family session, and a child can sit alone in a Portrait session. We build in breaks so nobody is rushed."],
    ["Can I have the photographs in colour only?", "Of course. Every selected photograph comes in both versions, and you can simply ignore the one you do not want."],
    ["Is this a real studio?", "No. Ninth Frame is a portfolio project, so the studio, the prices and the bookings are all made up. Nothing is sent anywhere and nothing is charged."]
  ];
  $("#faqlist").innerHTML = faq.map(function (f) { return "<details><summary>" + esc(f[0]) + "</summary><div>" + esc(f[1]) + "</div></details>"; }).join("");
  function openFaq() { if (location.hash === "#faq") { var d = $("#faqlist details"); if (d) d.open = true; } }
  openFaq(); window.addEventListener("hashchange", openFaq);
})();
