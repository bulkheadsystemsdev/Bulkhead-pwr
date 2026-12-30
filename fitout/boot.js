/* Bulkhead Fitout, opened from a Pwr (http://bulkhead-pwr.local/fitout): the Pwr's page is one line that loads this file, and this
   brings in the rest of Fitout, so it can use the Pwr's own address and pairing. */
(function () {
var B = document.currentScript.src.replace(/[^/]*$/, ''), D = document;
window.FITOUT_PWR = 1;
function no() { D.body.textContent = 'Bulkhead Fitout couldn\'t load. This phone or computer needs the internet as well as the Pwr\'s Wi-Fi. A design file can still be loaded from the Pwr\'s own page: Setup, Updates and backup.'; }
fetch(B + 'index.html', {cache: 'no-cache'}).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
  var p = new DOMParser().parseFromString(t, 'text/html'), css = p.querySelector('link[rel=stylesheet]').getAttribute('href'), js = p.querySelector('script').getAttribute('src'), l = D.createElement('link');
  p.querySelector('script').remove(); D.documentElement.lang = 'en'; D.title = p.title; l.rel = 'stylesheet'; l.href = B + css;
  l.onload = function () { D.body.replaceWith(D.adoptNode(p.body)); var s = D.createElement('script'); s.src = B + js; s.onerror = no; D.body.appendChild(s); }; l.onerror = no; D.head.appendChild(l);
}).catch(no);
})();
