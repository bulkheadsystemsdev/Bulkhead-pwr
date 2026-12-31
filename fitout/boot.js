/* Bulkhead Fitout, opened from a Pwr (http://bulkhead-pwr.local/fitout): the Pwr's page only loads this file, from the first of its
   addresses that answers, and this brings in the rest of Fitout, so it can use the Pwr's own address and pairing. */
(function () {
if (window.FITOUT_PWR) return;   // the first address answered, so the second has nothing to do unless it is called on below
window.FITOUT_PWR = 1;
var D = document, from = [D.currentScript.src];
function no() {
  D.querySelectorAll('script[src$="/boot.js"]').forEach(function (s) { if (from.indexOf(s.src) < 0) from.push(s.src); });
  var i = from.indexOf(at) + 1; if (i < from.length) return go(from[i]);
  D.body.textContent = 'Bulkhead Fitout couldn\'t load. This phone or computer needs the internet as well as the Pwr\'s Wi-Fi. A design file can still be loaded from the Pwr\'s own page: Setup, Updates and backup.';
}
var at; function go(u) {
  at = u; var B = u.replace(/[^/]*$/, ''), failed = false, bad = function () { if (!failed) { failed = true; no(); } };
  fetch(B, {cache: 'no-cache'}).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
    var p = new DOMParser().parseFromString(t, 'text/html'), css = p.querySelector('link[rel=stylesheet]').getAttribute('href'), js = p.querySelector('script[src^="fitout.js"]').getAttribute('src'), l = D.createElement('link');
    p.querySelectorAll('script').forEach(function (s) { s.remove(); }); l.rel = 'stylesheet'; l.href = B + css;
    D.querySelectorAll('script[src$="/boot.js"]').forEach(function (s) { if (from.indexOf(s.src) < 0) from.push(s.src); });
    l.onload = function () { D.documentElement.lang = 'en'; D.title = p.title; D.body.replaceWith(D.adoptNode(p.body)); var s = D.createElement('script'); s.src = B + js; s.onerror = bad; D.body.appendChild(s); }; l.onerror = function () { l.remove(); bad(); }; D.head.appendChild(l);
  }).catch(bad);
}
go(from[0]);
})();
