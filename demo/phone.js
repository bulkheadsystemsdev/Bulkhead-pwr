// The phone at the side: Bulkhead Companion as it looks on Android. Home, Devices and Phone link are drawn here from the
// same readings the app gets; Controls and Setup are the screen's own web pages, as in the app.
"use strict";
function startPhone({ask, battery}) {
  const $ = s => document.querySelector(s), TOKEN = "test".repeat(12);
  const TABS = [
    ["Home", '<path d="M4 4h7v8H4zM4 15.500h7V20H4zM14 4h6v4.500h-6zM14 12h6v8h-6z"/>'],
    ["Controls", '<path d="M4 7h8M16 7h4M4 12h3M11 12h9M4 17h9M17 17h3M14 5v4M9 10v4M15 15v4"/>'],
    ["Setup", '<circle cx="12" cy="12" r="3"/><path d="M12 4v2.500M12 17.500V20M4 12h2.500M17.500 12H20M6.300 6.300l1.800 1.800M15.900 15.900l1.800 1.800M17.700 6.300l-1.800 1.800M8.100 15.900l-1.800 1.800"/>'],
    ["Devices", '<path d="M3 17h9M5 14V6h14v2"/><rect x="15" y="10.500" width="6" height="9" rx="1"/>'],
    ["Phone link", '<rect x="7.500" y="3" width="9" height="18" rx="2"/><path d="M11 18h2"/>']];
  const views = $("#views"), nav = $("#nav"), V = [];
  let cur = 0, open = false, S = null, timer, paired = true;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

  TABS.forEach(([name, icon], i) => {
    const b = document.createElement("button");
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${name}`; b.onclick = () => go(i); nav.append(b);
    const web = i === 1 || i === 2, v = document.createElement(web ? "iframe" : "div");
    v.className = "view"; if (web) v.title = name; views.append(v); V.push(v);
  });

  // Controls and Setup: the program's own pages, with their requests sent to it
  const icon = ask("/icon-192.png").then(r => r.arrayBuffer()).then(b => "data:image/png;base64," + btoa(String.fromCharCode(...new Uint8Array(b))));
  window.PwrPhone = {
    fetch: (path, opt) => /^\//.test(path) ? ask(path, opt) : Promise.reject(new TypeError("Failed to fetch")),
    save(name, base64) {
      const a = document.createElement("a");
      a.href = "data:application/octet-stream;base64," + base64; a.download = name; a.click();
    },
    async go(path) {
      if (path.startsWith("/fitout")) return void window.open("../fitout/", "_blank", "noopener");     // the public page, beside this one
      if (path.startsWith("/setup")) return go(2);
      if (path === "/" || path.startsWith("/remote")) return go(1);
    }};
  async function load(i) {
    const f = V[i]; if (f.dataset.on) return; f.dataset.on = 1;
    let h = await (await ask(i === 1 ? "/remote" : "/setup")).text();
    h = h.replace(/<link rel="(manifest|icon|alternate icon|apple-touch-icon)"[^>]*>/g, "").replace('<script src="/btaudio.js"></' + "script>", "")
      .replaceAll("/icon-192.png", await icon).replace(/location\.href = ("\/[^;]*);/g, "parent.PwrPhone.go($1);")
      .replace(/location\.href='(\/[^']*)'/g, "parent.PwrPhone.go('$1')");
    const boot = `<style>html{scrollbar-width:none}.wl-own{display:none!important}</style><script>(() => {
      try { localStorage.setItem("vanpi-token", "${TOKEN}"); } catch (e) {}
      Object.defineProperty(navigator, "userAgent", {value: navigator.userAgent + " Android; wv)"});
      window.fetch = (p, o) => parent.PwrPhone.fetch(p, o);
      window.BulkheadApp = Object.assign(window.BulkheadApp || {}, {saveFile: (n, b) => parent.PwrPhone.save(n, b)});      // the app saves backups
      window.XMLHttpRequest = class {                  // sends a file (restoring a backup)
        constructor() { this.upload = {}; this.h = {}; } open(m, p) { this.p = p; } setRequestHeader(k, v) { this.h[k] = v; }
        send(body) { parent.PwrPhone.fetch(this.p, {method: "POST", headers: this.h, body}).then(async r => { this.status = r.status; this.responseText = await r.text(); this.upload.onload && this.upload.onload(); this.onload(); }, () => this.onerror()); }
      };
      document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[href]"); if (!a) return; const h = a.getAttribute("href"); if (h[0] === "/") { e.preventDefault(); parent.PwrPhone.go(h); } });
    })()</` + "script>";
    f.srcdoc = h.replace(/<head[^>]*>/, m => m + boot);
  }

  const num = (v, f) => v == null || isNaN(v) ? null : f(v);
  function inOut(d) {
    const c = d.climate || {}, k = Object.keys(c), i = k.find(n => /in|cabin/i.test(n)) || k[0], o = k.find(n => /out/i.test(n));
    return [i && c[i], o && c[o]];
  }
  const fill = (v, h) => { if (v.dataset.h !== h) { v.dataset.h = h; v.innerHTML = h; return true; } };
  function home() {
    const d = S, v = V[0], head = `<div class="head"><h3>Bulkhead-Pwr</h3><span class="pill">● Connected</span></div>`;
    if (!paired) return fill(v, `<div class="head"><h3>Bulkhead-Pwr</h3></div><div class="card al">Bulkhead-Pwr has forgotten this phone. Pair again in Controls.</div>`);
    if (!d) return fill(v, head + `<div class="card sub">Waiting for Bulkhead-Pwr…</div>`);
    const b = d.battery || {}, s = d.solar, [ti, to] = inOut(d), h = d.heater?.enabled ? d.heater : null, f = d.fridge?.enabled ? d.fridge : null, al = d.alerts || [];
    const left = [num(b.power, x => (x >= 0 ? "+" : "") + x.toFixed(0) + " W"), b.time_left].filter(Boolean).map(esc).join(" · ");
    const changed = fill(v, head + (d.simulated ? `<div class="card al">Test mode: these are made-up readings</div>` : "") +
      `<div class="card"><div class="lab">LEISURE BATTERY</div><div class="big">${num(b.soc, x => (x | 0) + "%") ?? "—"}<small>${num(b.voltage, x => x.toFixed(2) + " V") ?? ""}</small></div>
        <div class="bar"><i style="width:${b.soc || 0}%"></i></div><div class="sub">${left}</div></div>` +
      (al.length ? `<div class="card al"><div class="lab" style="color:inherit">ALERTS</div>${al.map(esc).join("<br>")}</div>` : "") +
      `<div class="two"><div class="card"><div class="lab">SOLAR</div><div class="mid">${num(s?.power, x => (x | 0) + " W") ?? "—"}</div><div class="sub">${num(s?.today_kwh, x => x.toFixed(2) + " kWh today") ?? ""}</div></div>
        <div class="card"><div class="lab">INSIDE</div><div class="mid">${num(ti, x => x.toFixed(1) + "°") ?? "—"}</div><div class="sub">${num(to, x => "Out " + x.toFixed(1) + "°") ?? ""}</div></div></div>` +
      (h || f ? `<div class="two">` + (h ? `<div class="card"><div class="lab">HEATER</div><div class="mid">${num(h.target, x => (x | 0) + "° set") ?? esc(h.mode_text)}</div><div class="sub${h.active ? " ok" : ""}">${esc(h.phase_text)}</div><button class="act" id="ph-heat">${h.on ? "Turn off" : "Turn on"}</button></div>` : "") +
        (f ? `<div class="card"><div class="lab">FRIDGE</div><div class="mid">${[f.fridge, f.dual ? f.freezer : null].filter(x => x != null).map(x => x.toFixed(0) + "°").join(" / ") || "—"}</div><div class="sub">${esc(f.mode_text)}</div></div>` : "") + `</div>` : "") +
      `<p class="sub" style="padding:0 6px">Readings from Bulkhead-Pwr, updated every 2 seconds while linked.</p>`);
    const btn = $("#ph-heat");
    if (changed && btn) btn.onclick = async () => {
      btn.disabled = true;
      const r = await ask("/api/remote/heater", {method: "POST", headers: {"X-Token": TOKEN, "Content-Type": "application/json"}, body: JSON.stringify({action: "power", value: !h.on})});
      if (r.ok) refresh(); else btn.disabled = false;
    };
  }
  function devices() {
    const d = S || {}, b = d.battery || {}, n = (k, v) => `<div><span class="sub">${k}</span><b>${v ?? "—"}</b></div>`;
    fill(V[3], `<div class="head"><h3>Devices</h3></div><div class="card"><div class="two"><div style="flex:1"><div class="mid" style="font-size:17px">Bulkhead-Pwr</div><div class="sub">Bulkhead-Pwr ${esc(d.version)} · 192.168.1.52</div></div><span class="pill" style="align-self:center">● Connected</span></div>
      <div class="nums">${n("Battery", num(b.soc, x => (x | 0) + "%")) + n("Volts", num(b.voltage, x => x.toFixed(2))) + n("Solar", num(d.solar?.power, x => (x | 0) + " W")) + n("Inside", num(inOut(d)[0], x => x.toFixed(1) + "°"))}</div></div>
      <p class="sub" style="padding:0 6px">Have another Bulkhead? The app can hold several, and you switch between them at the top of the screen.</p>`);
  }
  let pct = 78, charging = false;
  const phoneNow = on => battery(on ? pct : -1, charging ? 1 : 0);
  V[4].innerHTML = `<div class="head"><h3>Phone link</h3></div>
    <div class="card"><div class="lab">BULKHEAD-PWR</div><p class="sub" style="font-size:13px;margin-top:6px">Bulkhead-Pwr, the touchscreen power monitor, can follow this phone's location and sends its alerts here. It doesn't use messages, calls, music or find my phone. Those need Bulkhead-Hub on a Raspberry Pi.</p></div>
    <div class="card"><label class="sw"><span>Phone battery &amp; signal<small>Shown at the top of the Bulkhead-Pwr screen</small></span><input type="checkbox" id="pl-b" checked></label>
    <label class="sw"><span>Pretend it's charging<small>Only in this demo: watch the top of the screen</small></span><input type="checkbox" id="pl-c"></label></div>
    <div class="card"><div class="lab">ABOUT</div><div style="font-weight:600;margin-top:4px">Bulkhead Companion</div><div class="sub">Part of Bulkhead Systems. The app is for Android. This is a copy of it made for the demo.</div></div>`;
  $("#pl-b").onchange = e => phoneNow(e.target.checked);
  $("#pl-c").onchange = e => { charging = e.target.checked; phoneNow($("#pl-b").checked); };

  async function refresh() {
    $("#sb-t").textContent = new Date().toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit"});
    const r = await ask("/api/remote/state", {headers: {"X-Token": TOKEN}}).catch(() => null);
    if (r?.ok) { S = await r.json(); paired = true; } else if (r?.status === 401) { S = null; paired = false; }
    home(); devices();
  }
  function go(i) {
    cur = i; V.forEach((v, k) => v.classList.toggle("on", k === i));
    [...nav.children].forEach((b, k) => k === i ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    if (i === 1 || i === 2) load(i);
  }
  go(0);
  return {show(on) { open = on; clearInterval(timer); if (on) { refresh(); timer = setInterval(refresh, 2000); } }};
}
