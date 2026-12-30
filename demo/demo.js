// The page round the screen: draws what the program draws, passes touches on, and shows the example lights.
"use strict";
(async () => {
  const $ = s => document.querySelector(s);
  const W = 1024, H = 600, screen = $("#screen"), sx = screen.getContext("2d", {alpha: false});
  const answers = new Map();
  let M, nextId = 1;

  // ---- start ----
  try {
    const r = await fetch("pwr.wasm?v=" + PWR_VERSION);
    if (!r.ok) throw new Error(r.status);
    const total = PWR_SIZE, parts = [];              // the size unpacked (the site sends it compressed)
    let got = 0;
    for (const rd = r.body.getReader();;) {
      const {done, value} = await rd.read();
      if (done) break;
      parts.push(value); got += value.length; $("#wait-p").value = got / total;
    }
    M = await createPwr({print: () => {}, wasmBinary: await new Blob(parts).arrayBuffer(),
      pwrAnswer: (id, status, type, extra, body) => { const f = answers.get(id); answers.delete(id); if (f) f({status, type, extra, body}); }});
  } catch (e) {
    console.error(e);
    $("#wait-t").textContent = "The demo couldn't start. Reload the page, or try another browser."; $("#wait-p").remove();
    return;
  }
  let kept = null;                                   // saved settings, kept over a restart only
  try { kept = JSON.parse(sessionStorage.getItem("pwr-demo")); sessionStorage.removeItem("pwr-demo"); } catch (e) {}
  if (kept) { const t = M.stringToNewUTF8(kept.nvs); M._pwr_kept(t); M._free(t); }
  M._pwr_start();

  // ---- the program's own web server, as fetch() ----
  async function ask(path, opt = {}) {
    const h = new Headers(opt.headers || {});
    let heads = ""; h.forEach((v, k) => heads += k.toLowerCase() + ":" + v + "\n");
    const body = opt.body == null ? new Uint8Array(0) : new Uint8Array(await new Response(opt.body).arrayBuffer());
    const id = nextId++, u = M.stringToNewUTF8(path), hp = M.stringToNewUTF8(heads), b = M._malloc(body.length + 1);
    M.HEAPU8.set(body, b);
    const p = new Promise(ok => answers.set(id, ok));
    M._pwr_request(id, (opt.method || "GET").toUpperCase() === "POST" ? 1 : 0, u, hp, b, body.length);
    M._free(u); M._free(hp); M._free(b);
    const a = await p, headers = {"Content-Type": a.type};
    let out = a.body;
    for (const l of a.extra.split("\n")) {
      const k = l.indexOf(": "); if (k < 0) continue;
      if (l.startsWith("Content-Encoding")) out = await new Response(new Blob([out]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      else headers[l.slice(0, k)] = l.slice(k + 2);
    }
    return new Response(out, {status: parseInt(a.status), headers});
  }

  // ---- touch ----
  let downAt = 0, up = null, frames = 0;
  const at = e => { const r = screen.getBoundingClientRect(); return [Math.max(0, Math.min(W - 1, (e.clientX - r.left) / r.width * W)) | 0, Math.max(0, Math.min(H - 1, (e.clientY - r.top) / r.height * H)) | 0]; };
  screen.addEventListener("pointerdown", e => { if (e.button) return; try { screen.setPointerCapture(e.pointerId); } catch (x) {} up = null; frames = 0; downAt = performance.now(); M._pwr_touch(...at(e), 1); });
  screen.addEventListener("pointermove", e => { if (downAt && !up) M._pwr_touch(...at(e), 1); });
  const end = e => { if (downAt && !up) up = at(e); };
  screen.addEventListener("pointerup", end); screen.addEventListener("pointercancel", end);
  screen.addEventListener("contextmenu", e => e.preventDefault());

  // ---- lights ----
  const NAMES = ["Awning lights", "Cabin lights", "LED panel", "Spot lights"], ring = $("#ring"), dots = $("#dots"), dx = dots.getContext("2d");
  const glow = $("#glow"), gx = glow.getContext("2d"), panel = $("#panel"), px = panel.getContext("2d"), Q = 8, spots = $("#spots"), qx = spots.getContext("2d");    // glow drawn at an eighth size
  const slow = matchMedia("(prefers-reduced-motion: reduce)"), dpr = Math.min(2, devicePixelRatio || 1);
  let P = [[], []], lastLights = 0;
  function place() {      // 180 up the left, along the top and down the right; 90 along the bottom
    const w = ring.clientWidth, h = ring.clientHeight, m = w * 0.018, r = w * 0.03;
    if (dots.width !== Math.round(w * dpr) || dots.height !== Math.round(h * dpr)) { dots.width = w * dpr; dots.height = h * dpr; }
    const bw = document.documentElement.clientWidth, bh = document.body.scrollHeight;
    if (glow.width !== Math.ceil(bw / Q) || glow.height !== Math.ceil(bh / Q)) { glow.width = Math.ceil(bw / Q); glow.height = Math.ceil(bh / Q); glow.style.width = bw + "px"; glow.style.height = bh + "px"; }
    const q = Math.PI / 2 * r, side = h - 2 * m - 2 * r, top = w - 2 * m - 2 * r, L = 2 * side + 2 * q + top;
    P[0] = Array.from({length: 180}, (_, i) => {
      let d = (i + .5) / 180 * L;
      if (d < side) return [m, h - m - r - d];
      if ((d -= side) < q) { const a = d / r; return [m + r - Math.cos(a) * r, m + r - Math.sin(a) * r]; }
      if ((d -= q) < top) return [m + r + d, m];
      if ((d -= top) < q) { const a = d / r; return [w - m - r + Math.sin(a) * r, m + r - Math.cos(a) * r]; }
      return [w - m, m + r + d - q];
    });
    P[1] = Array.from({length: 90}, (_, i) => [m + r + (i + .5) / 90 * (w - 2 * m - 2 * r), h - m]);
  }
  new ResizeObserver(place).observe(document.body); new ResizeObserver(place).observe(ring);
  const read = i => { const p = M._pwr_leds(i) >> 2; return {n: M.HEAPU32[p], bri: M.HEAPU32[p + 1] / 255, c: M.HEAPU32.subarray(p + 2, p + 2 + M.HEAPU32[p])}; };
  const css = (v, k) => `rgb(${(v >> 16 & 255) * k | 0},${(v >> 8 & 255) * k | 0},${(v & 255) * k | 0})`;
  function lights(now) {
    if (now - lastLights < (slow.matches ? 1000 : 30)) return;
    lastLights = now;
    const R = ring.getBoundingClientRect(), ox = R.left + scrollX, oy = R.top + scrollY, w = R.width, led = Math.max(1.6, w * 0.0034);
    dx.setTransform(dpr, 0, 0, dpr, 0, 0); dx.clearRect(0, 0, w, R.height);
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, glow.width, glow.height); gx.globalCompositeOperation = "lighter";
    gx.setTransform(1 / Q, 0, 0, 1 / Q, ox / Q, oy / Q);
    for (let s = 0; s < 4; s++) {
      const L = read(s), k = Math.pow(L.bri, 0.6), name = NAMES[s] + (L.n ? "" : " (off)"), cap = $("#cap" + s);
      if (cap.textContent !== name) cap.textContent = name;
      if (s === 3) {                                 // the spot lights: outputs 1 and 2 have two lamps each
        const b = spots.getBoundingClientRect(), z = b.width / 336;
        qx.clearRect(0, 0, 336, 504); qx.textAlign = "center"; qx.textBaseline = "middle"; qx.font = "600 34px system-ui, sans-serif";
        [0, 0, 1, 1, 2, 3].forEach((o, i) => {
          const x = 92 + (i & 1) * 152, y = 92 + (i >> 1) * 160, v = o < L.n ? L.c[o] : 0, a = v ? (0.15 + 0.85 * Math.pow((v & 255) / 255, 0.6)) * (0.3 + 0.7 * k) : 0;
          if (o < 2 && !(i & 1)) { qx.strokeStyle = "#5c7296"; qx.lineWidth = 4; qx.setLineDash([6, 8]); qx.beginPath(); qx.moveTo(x + 58, y); qx.lineTo(x + 94, y); qx.stroke(); qx.setLineDash([]); }
          qx.fillStyle = "#101a2c"; qx.beginPath(); qx.arc(x, y, 56, 0, 7); qx.fill(); qx.strokeStyle = "#26334d"; qx.lineWidth = 4; qx.stroke();
          if (v) { qx.fillStyle = `rgba(255,232,196,${a})`; qx.beginPath(); qx.arc(x, y, 46, 0, 7); qx.fill(); }
          qx.fillStyle = a > 0.45 ? "#0b1a38" : "#9db0cf"; qx.fillText(o + 1, x, y + 2);
          if (v) { const g = 34; gx.fillStyle = `rgba(255,220,170,${a * 0.16})`; gx.fillRect(b.left + scrollX - ox + x * z - g, b.top + scrollY - oy + y * z - g, g * 2, g * 2); }
        });
        continue;
      }
      if (s === 2) {                                 // the panel
        const b = panel.getBoundingClientRect(), gz = b.width / 16;
        px.clearRect(0, 0, 256, 256);
        for (let i = 0; i < 256; i++) {
          const x = i % 16, y = i >> 4, v = i < L.n ? L.c[i] : 0;
          px.fillStyle = v ? css(v, 0.15 + 0.85 * k) : "#101a2c"; px.beginPath(); px.arc(x * 16 + 8, y * 16 + 8, 5.6, 0, 7); px.fill();
          if (v && !(x & 1) && !(y & 1)) { gx.fillStyle = css(v, k * 0.4); gx.fillRect(b.left + scrollX - ox + x * gz - gz, b.top + scrollY - oy + y * gz - gz, gz * 4, gz * 4); }
        }
        continue;
      }
      const g = w * 0.028;
      P[s].forEach(([x, y], i) => {
        const v = i < L.n ? L.c[i] : 0;
        dx.fillStyle = v ? css(v, 0.2 + 0.8 * k) : "#1a2740"; dx.beginPath(); dx.arc(x, y, led, 0, 7); dx.fill();
        if (!v) return;
        dx.fillStyle = `rgba(255,255,255,${0.55 * k * Math.max(v >> 16 & 255, v >> 8 & 255, v & 255) / 255})`; dx.beginPath(); dx.arc(x, y, led * 0.5, 0, 7); dx.fill();
        gx.fillStyle = css(v, k * 0.2); gx.fillRect(x - g, y - g, g * 2, g * 2);
      });
    }
  }

  // ---- every frame ----
  let light = -1, stopped = false;
  function frame(now) {
    if (stopped) return;
    if (up && ++frames > 3 && now - downAt > 70) { M._pwr_touch(...up, 0); up = null; downAt = 0; }     // a quick tap still lasts long enough to be seen
    M._pwr_tasks();
    if (M._pwr_screen()) { stopped = true; $("#wait-t").textContent = "Restarting"; $("#wait").hidden = false; 
      try { sessionStorage.setItem("pwr-demo", JSON.stringify({nvs: M.UTF8ToString(M._pwr_keep()), phone: document.body.classList.contains("phone-open")})); } catch (e) {}
      setTimeout(() => location.reload(), 900); return; }
    const d = M._pwr_dirty() >> 2, D = M.HEAP32, x1 = D[d], y1 = D[d + 1], x2 = D[d + 2], y2 = D[d + 3];
    if (x2 >= x1 && y2 >= y1) {
      sx.putImageData(new ImageData(new Uint8ClampedArray(M.HEAPU8.buffer, M._pwr_pixels(), W * H * 4), W, H), 0, 0, x1, y1, x2 - x1 + 1, y2 - y1 + 1);
      D[d] = W; D[d + 1] = H; D[d + 2] = D[d + 3] = -1;
    }
    const l = M._pwr_light();
    if (l !== light) { light = l; screen.style.filter = l >= 100 ? "" : `brightness(${l <= 0 ? 0 : 0.45 + 0.55 * l / 100})`; }
    lights(now);
    requestAnimationFrame(frame);
  }
  $("#wait").hidden = true;
  place(); requestAnimationFrame(frame);
  document.querySelectorAll("[data-page]").forEach(b => b.onclick = () => { M._pwr_page(+b.dataset.page); screen.scrollIntoView({block: "nearest", behavior: slow.matches ? "auto" : "smooth"}); });

  // ---- the phone ----
  const tab = $("#tab"), side = $("#side");
  let phone;
  function fit() { const s = Math.min(1, (side.clientHeight - 24) / 812, (side.clientWidth - 12) / 384); $("#phone").style.transform = `scale(${s})`; $("#phone-fit").style.cssText = `width:${384 * s}px;height:${812 * s}px;flex:none`; }
  addEventListener("resize", fit);
  tab.onclick = () => {
    const open = document.body.classList.toggle("phone-open");
    tab.setAttribute("aria-expanded", open); side.inert = !open;
    phone = phone || startPhone({ask, battery: (p, c) => M._pwr_phone(p, c)});
    phone.show(open); fit(); setTimeout(place, 320);
  };
  if (kept && kept.phone) tab.click();
})();
