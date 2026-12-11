(function () {
  "use strict";
  var NF = window.NF, $ = NF.$;
  $("#aboutph").innerHTML = NF.img("s5");
  $("#trio").innerHTML = ["s1", "s2", "s6"].map(function (k) { return '<figure><div class="ph">' + NF.img(k) + "</div></figure>"; }).join("");
})();
