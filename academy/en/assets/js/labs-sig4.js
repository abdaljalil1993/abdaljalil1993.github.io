/* The Academy: extra labs for the signals foundations chapters. */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function css(host, v, d) { var x = getComputedStyle(host).getPropertyValue(v).trim(); return x || d; }
function fx(v, d) { return (+v).toFixed(d == null ? 1 : d); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function B(t) { return "<bdi dir=ltr>" + t + "</bdi>"; }
function rnd(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function cv(p, w, h) {
  var c = el("canvas", "vz-cv", null, p); c.width = w; c.height = h;
  var g = c.getContext("2d"), o = g.fillText;
  g.fillText = function (t, x, y, m) { t = String(t); var ar = /[\u0600-\u06FF]/.test(t); this.direction = ar ? "rtl" : "ltr"; if (ar) t = t.replace(/[0-9A-Za-zµ±−+\-][0-9A-Za-zµ°±.,:=×/+\-−%() ]*[0-9A-Za-zµ°%)]|[0-9A-Za-zµ]/g, function (r) { return "\u2066" + r + "\u2069"; }); return m == null ? o.call(this, t, x, y) : o.call(this, t, x, y, m); };
  return c;
}
var COL = { a: "#f59e0b", b: "#38bdf8", c: "#34d399", d: "#f472b6", e: "#a78bfa", f: "#f87171" };
function alive(h) { return document.body.contains(h); }
function plotLine(g, pts, col, w) { g.strokeStyle = col; g.lineWidth = w || 2; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); g.lineWidth = 1; }

/* ================================================================ 01: match the wave */
L.fx_wavebuild = function (host) {
  U.lab(host, "Match the wave: amplitude, frequency and phase");
  el("p", "note", "The dashed line is a target wave. Move the sliders until your wave matches it exactly. Each match unlocks a new target.", host);
  var S = { ok: 0 }, R = rnd(Date.now() & 0xffff), tgt;
  var ct = U.controls(host, [{ id: "a", label: "Amplitude", min: 0.2, max: 1, step: 0.1, value: 0.6 }, { id: "f", label: "Frequency", min: 1, max: 6, step: 1, value: 2, fmt: function (v) { return v + " Hz"; } }, { id: "p", label: "Phase", min: 0, max: 315, step: 45, value: 0, fmt: function (v) { return v + "°"; } }], draw);
  var c = cv(host, 760, 220), msg = el("div", "fll-msg", "", host);
  function next() { tgt = { a: Math.round((0.3 + R() * 0.7) * 10) / 10, f: 1 + Math.floor(R() * 6), p: 45 * Math.floor(R() * 8) }; draw(); }
  function draw() {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 220);
    g.strokeStyle = "rgba(148,163,184,.35)"; g.beginPath(); g.moveTo(0, 110); g.lineTo(760, 110); g.stroke();
    function wave(a, f, p) { var pts = []; for (var x = 0; x <= 760; x += 2) pts.push([x, 110 - a * 90 * Math.sin(2 * Math.PI * f * x / 760 + p * Math.PI / 180)]); return pts; }
    g.setLineDash([6, 5]); plotLine(g, wave(tgt.a, tgt.f, tgt.p), mu, 2); g.setLineDash([]);
    var a = ct.v("a"), f = ct.v("f"), p = ct.v("p"); plotLine(g, wave(a, f, p), COL.a, 2.5);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("One second", 680, 210);
    var ok = Math.abs(a - tgt.a) < 0.05 && f === tgt.f && p === tgt.p;
    var hint = []; if (f !== tgt.f) hint.push("The number of cycles per second is different"); else if (p !== tgt.p) hint.push("Same frequency, but one wave is delayed"); if (Math.abs(a - tgt.a) >= 0.05) hint.push("The height is different");
    msg.innerHTML = ok ? "✅ Perfect match! Matches: " + B(S.ok + 1) : "💡 " + hint.join(",");
    if (ok) { S.ok++; U.emit("fx_wavebuild", S); setTimeout(next, 900); }
  }
  next();
};

/* ================================================================ 02: decibel drill */
L.fx_dbdrill = function (host) {
  U.lab(host, "Decibel drill: work it out in your head");
  el("p", "note", "A quick question each time. Use the two rules: every 3 dB is double or half, and every 10 dB is ten times or a tenth.", host);
  var S = { ok: 0, streak: 0, best: 0 }, R = rnd(Date.now() & 0xfff), q;
  var box = el("div", "vz-info", "", host), row = el("div", "seg", null, host), inp = el("input", null, null, row); inp.type = "number"; inp.step = "any"; inp.style.width = "140px";
  var go = btn(row, "Check", "btn primary"), msg = el("div", "fll-msg", "", host);
  var Q = [
    function () { var w = [1, 2, 4, 10, 20, 100][Math.floor(R() * 6)]; return ["How many dBm is " + w + " W?", 30 + 10 * Math.log10(w), 1, "1 W = 30 dBm, then add 3 for each doubling and 10 for each ×10."]; },
    function () { var d = [0, 3, 10, 13, 20, 23, -10][Math.floor(R() * 7)]; return ["How many milliwatts is " + d + " dBm?", Math.pow(10, d / 10), 0.15, "0 dBm = 1 mW. Every 10 dB × 10, every 3 dB × 2.", true]; },
    function () { var a = 10 + Math.floor(R() * 20), l = 3 + Math.floor(R() * 10), gn = 10 + Math.floor(R() * 20); return ["Transmitter " + a + " dBm, cable loses " + l + " dB, antenna gains " + gn + " dBi. What is the EIRP in dBm?", a - l + gn, 0.5, "In decibels you only add and subtract."]; },
    function () { var r = [2, 4, 10, 100, 0.5][Math.floor(R() * 5)]; return ["A signal became " + r + " times stronger. How many decibels?", 10 * Math.log10(r), 0.6, "10 × log₁₀(ratio)."]; },
    function () { var d = [2, 4, 10][Math.floor(R() * 3)]; return ["You multiplied the distance by " + d + " in free space. How many extra dB do you lose?", 20 * Math.log10(d), 0.6, "Loss is 20 × log₁₀(distance ratio): doubling costs 6 dB."]; }];
  function next() { q = Q[Math.floor(R() * Q.length)](); box.innerHTML = "<b>" + q[0] + "</b>"; inp.value = ""; msg.innerHTML = "Score: " + B(S.ok) + " · best streak " + B(S.best); }
  go.onclick = function () {
    var v = parseFloat(inp.value); if (isNaN(v)) return; var ok = q[4] ? Math.abs(v - q[1]) / q[1] < q[2] : Math.abs(v - q[1]) <= q[2];
    if (ok) { S.ok++; S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
    msg.innerHTML = (ok ? "✅ Correct." : "❌ The answer ≈ " + B(fx(q[1], q[1] < 10 ? 1 : 0))) + " " + q[3]; U.emit("fx_dbdrill", S); setTimeout(next, ok ? 900 : 2600);
  };
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go.onclick(); });
  next();
};

/* ================================================================ 04: FFT size and resolution */
L.fx_rbw = function (host) {
  U.lab(host, "FFT size: do you see two signals or one?");
  el("p", "note", "Two signals very close to each other. A larger FFT gives narrower frequency bins and separates them, but needs more time for each waterfall line.", host);
  var S = {}, ct = U.controls(host, [{ id: "n", label: "FFT size", min: 6, max: 14, value: 8, fmt: function (v) { return Math.pow(2, v); } }, { id: "df", label: "Spacing between the two signals", min: 1, max: 20, step: 0.5, value: 4, fmt: function (v) { return v + " kHz"; } }], draw);
  var c = cv(host, 760, 240), msg = el("div", "fll-msg", "", host);
  function draw() {
    var N = Math.pow(2, ct.v("n")), fs = 1.024e6, rbw = fs / N, df = ct.v("df") * 1e3, g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 240);
    var span = 60e3, R = rnd(7), pts = [];
    for (var x = 0; x <= 760; x++) { var f = (x / 760 - 0.5) * span, k = Math.round(f / rbw) * rbw, s = function (u) { u = u / rbw; return u === 0 ? 1 : Math.pow(Math.sin(Math.PI * u) / (Math.PI * u), 2); }, v = s(k + df / 2 - (-df / 2) - df) * 0; v = s(f - df / 2) + s(f + df / 2); var nz = 0.004 * (1 + R()) * (1024 / N); var db = 10 * Math.log10(v + nz); pts.push([x, 30 - db * 4.5]); }
    plotLine(g, pts, COL.b, 1.8);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("Bin width (RBW) ≈ " + (rbw >= 1000 ? fx(rbw / 1000, 2) + " kHz" : fx(rbw, 0) + " Hz") + " · line time " + fx(N / fs * 1000, 2) + " ms", 10, 232);
    var sep = df > 2 * rbw;
    msg.innerHTML = sep ? "✅ The signals are separate: their spacing is more than two frequency bins." : "❌ The two signals are one peak: the bin is wider than their spacing. Increase the FFT size.";
    msg.innerHTML += "<br>Note: the larger the FFT, the slower the waterfall reacts, and very short pulses vanish inside the long line.";
    if (sep && df <= 2) S.fine = 1; if (!sep) S.merge = 1; U.emit("fx_rbw", S);
  }
  draw();
};

/* ================================================================ 05: averaging pulls a weak tone out */
L.fx_avg = function (host) {
  U.lab(host, "Averaging reveals the weak signal");
  el("p", "note", "A weak signal under fluctuating noise. Averaging several spectra does not raise the signal, but it smooths the noise, so the peak stands out.", host);
  var S = {}, ct = U.controls(host, [{ id: "n", label: "Number of spectra averaged", min: 1, max: 256, value: 1 }, { id: "s", label: "Signal strength above mean noise", min: 0.5, max: 6, step: 0.5, value: 2, fmt: function (v) { return v + " dB"; } }], draw);
  var c = cv(host, 760, 220), msg = el("div", "fll-msg", "", host);
  function draw() {
    var N = ct.v("n"), sdb = ct.v("s"), R = rnd(N * 31 + 7), g = c.getContext("2d"); g.clearRect(0, 0, 760, 220);
    var pts = [], pk = -99, floor = [], m = Math.min(N, 64), sh = N > 64 ? 1 / Math.sqrt(N / 64) : 1;
    for (var x = 0; x < 380; x++) { var acc = 0; for (var k = 0; k < m; k++) acc += -Math.log(R() || 1e-9); var p = 1 + (acc / m - 1) * sh; var sig = Math.abs(x - 190) < 2; if (sig) p += Math.pow(10, sdb / 10) - 1; var db = 10 * Math.log10(Math.max(p, 0.05)); pts.push([x * 2, 150 - db * 9]); if (sig) pk = Math.max(pk, db); else floor.push(db); }
    plotLine(g, pts, COL.c, 1.5);
    floor.sort(function (a, b) { return a - b; }); var top = floor[Math.floor(floor.length * 0.99)];
    var seen = pk > top + 0.5;
    msg.innerHTML = "Highest noise peaks ≈ " + B(fx(top, 1) + " dB") + " · signal peak ≈ " + B(fx(pk, 1) + " dB") + " · " + (seen ? "✅ The signal stands above all noise peaks." : "❌ Random noise peaks hide the signal.") + "<br>Each doubling of the number of spectra smooths the noise by about 1.5 dB, but doubles the waiting time.";
    if (seen && sdb <= 1) S.weak = 1; if (!seen && N === 1) S.hidden = 1; U.emit("fx_avg", S);
  }
  draw();
};

/* ================================================================ 06: the stroboscope wheel */
L.fx_alias = function (host) {
  U.lab(host, "The wheel and the strobe: aliasing before your eyes");
  el("p", "note", "A wheel turns at constant speed, and we only see it at the strobe flashes (the samples). Change the flash rate: the wheel may look still, turn slowly, or turn backwards.", host);
  var S = {}, ct = U.controls(host, [{ id: "w", label: "Wheel speed", min: 1, max: 30, value: 10, fmt: function (v) { return v + " rev/s"; } }, { id: "fs", label: "Flash rate (sampling)", min: 5, max: 80, value: 50, fmt: function (v) { return v + " flashes/s"; } }]);
  var c = cv(host, 760, 240), msg = el("div", "fll-msg", "", host), last = 0, shown = 0, t0 = performance.now();
  (function frame(now) {
    if (!alive(host)) return; requestAnimationFrame(frame);
    var w = ct.v("w"), fs = ct.v("fs"), t = (now - t0) / 1000, k = Math.floor(t * fs), ts = k / fs;
    var ang = 2 * Math.PI * w * ts, g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 240);
    var cx = 160, cy = 120; g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 90, 0, 7); g.stroke();
    g.strokeStyle = COL.a; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 85 * Math.cos(ang), cy - 85 * Math.sin(ang)); g.stroke(); g.lineWidth = 1;
    var fa = ((w + fs / 2) % fs + fs) % fs - fs / 2;
    g.fillStyle = css(host, "--text", "#e5e7eb"); g.font = "14px sans-serif"; g.textAlign = "left";
    g.fillText("True speed: " + w + " rev/s", 320, 70); g.fillText("Apparent speed: " + fx(fa, 1) + " rev/s" + (Math.abs(fa) < 0.05 ? " (still)" : fa < 0 ? " (backwards)" : ""), 320, 110);
    g.fillStyle = mu; g.fillText("Maximum without aliasing = half the flash rate = " + fs / 2 + " rev/s", 320, 150);
    var ok = w < fs / 2;
    msg.innerHTML = ok ? "✅ The strobe is faster than twice the speed: what you see is correct." : "❌ <b>Aliasing:</b> the strobe is slower than twice the wheel speed, so you see a false speed. The same happens to frequencies above half the sample rate.";
    if (Math.abs(fa) < 0.05 && !ok) S.stop = 1; if (fa < -0.5 && !ok) S.back = 1; U.emit("fx_alias", S);
  })(performance.now());
};

/* ================================================================ 07: positive and negative frequency */
L.fx_iqrot = function (host) {
  U.lab(host, "Rotating phasor: why is there a negative frequency?");
  el("p", "note", "A complex signal is a rotating arrow. I is its shadow on the horizontal axis and Q its shadow on the vertical axis. A positive frequency rotates counter-clockwise, a negative one clockwise. Notice that I alone looks identical in both cases!", host);
  var S = {}, ct = U.controls(host, [{ id: "f", label: "Frequency", min: -3, max: 3, step: 0.5, value: 1, fmt: function (v) { return v + " Hz"; } }]);
  var ck = U.checks(host, [{ id: "q", label: "Show Q", value: true }]);
  var c = cv(host, 760, 260), msg = el("div", "fll-msg", "", host), t0 = performance.now();
  (function frame(now) {
    if (!alive(host)) return; requestAnimationFrame(frame);
    var f = ct.v("f"), t = (now - t0) / 1000, ph = 2 * Math.PI * f * t, g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 260);
    var cx = 130, cy = 130, r = 90; g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.moveTo(cx - 110, cy); g.lineTo(cx + 110, cy); g.moveTo(cx, cy - 110); g.lineTo(cx, cy + 110); g.stroke();
    var x = cx + r * Math.cos(ph), y = cy - r * Math.sin(ph); g.strokeStyle = COL.a; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); g.lineWidth = 1;
    g.setLineDash([3, 3]); g.strokeStyle = COL.b; g.beginPath(); g.moveTo(x, y); g.lineTo(x, cy); g.stroke(); g.strokeStyle = COL.d; g.beginPath(); g.moveTo(x, y); g.lineTo(cx, y); g.stroke(); g.setLineDash([]);
    var Ip = [], Qp = []; for (var k = 0; k <= 480; k += 2) { var tt = t - k / 480 * 2; Ip.push([270 + k, 80 - 45 * Math.cos(2 * Math.PI * f * tt)]); Qp.push([270 + k, 190 - 45 * Math.sin(2 * Math.PI * f * tt)]); }
    plotLine(g, Ip, COL.b, 2); if (ck.v("q")) plotLine(g, Qp, COL.d, 2);
    g.fillStyle = COL.b; g.font = "13px sans-serif"; g.textAlign = "left"; g.fillText("I", 256, 84); g.fillStyle = COL.d; if (ck.v("q")) g.fillText("Q", 256, 194);
    msg.innerHTML = f === 0 ? "Zero frequency: the arrow is still." : (f > 0 ? "↺ Rotates counter-clockwise: positive frequency." : "↻ Rotates clockwise: negative frequency.") + (ck.v("q") ? " Q leads or lags I depending on the direction." : " From I alone you cannot tell the direction: that is why we need Q.");
    if (f < 0) S.neg = 1; if (!ck.v("q") && f !== 0) S.noq = 1; U.emit("fx_iqrot", S);
  })(performance.now());
};

/* ================================================================ 08: the image frequency */
L.fx_image = function (host) {
  U.lab(host, "Image frequency: two stations landing in the same place");
  el("p", "note", "A receiver with a fixed 10.7 MHz IF. The mixer moves to 10.7 every signal that is 10.7 MHz from the local oscillator, both above and below it. Tune the oscillator to the wanted station, and switch on the front-end filter.", host);
  var S = {}, ct = U.controls(host, [{ id: "lo", label: "Local oscillator frequency", min: 80, max: 130, step: 0.1, value: 108.7, fmt: function (v) { return fx(v, 1) + " MHz"; } }], draw);
  var ck = U.checks(host, [{ id: "flt", label: "Front-end filter around the wanted band (88–108 MHz)", value: false }], draw);
  var c = cv(host, 760, 240), msg = el("div", "fll-msg", "", host), SIG = [[98, "Wanted station", COL.c], [119.4, "Strong aviation signal", COL.f]];
  function draw() {
    var lo = ct.v("lo"), flt = ck.v("flt"), g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 240);
    var X = function (f) { return 20 + (f - 75) / 60 * 720; };
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(20, 150); g.lineTo(740, 150); g.stroke();
    if (flt) { g.fillStyle = "rgba(52,211,153,.12)"; g.fillRect(X(88), 40, X(108) - X(88), 110); }
    g.fillStyle = COL.a; g.fillRect(X(lo) - 2, 40, 4, 110); g.fillStyle = COL.a; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("LO " + fx(lo, 1), X(lo), 32);
    g.strokeStyle = "rgba(245,158,11,.5)"; g.setLineDash([4, 4]); [lo - 10.7, lo + 10.7].forEach(function (f) { g.beginPath(); g.moveTo(X(f), 50); g.lineTo(X(f), 150); g.stroke(); }); g.setLineDash([]);
    var hits = [];
    SIG.forEach(function (s) { var att = flt && (s[0] < 88 || s[0] > 108) ? 0.15 : 1, h = (s[2] === COL.f ? 100 : 70) * att; g.fillStyle = s[2]; g.fillRect(X(s[0]) - 4, 150 - h, 8, h); g.fillStyle = mu; g.fillText(s[1], X(s[0]), 168); g.fillText(s[0] + " MHz", X(s[0]), 184); if (Math.abs(Math.abs(s[0] - lo) - 10.7) < 0.15) hits.push([s, att]); });
    g.fillStyle = tx; g.fillText("Everything ±10.7 from the oscillator lands at 10.7 MHz (dashed lines)", 380, 222);
    var want = hits.filter(function (h) { return h[0][2] === COL.c; }).length, img = hits.filter(function (h) { return h[0][2] === COL.f && h[1] > 0.5; }).length;
    msg.innerHTML = !want ? "Tune the oscillator until one of the dashed lines falls on the wanted station." : img ? "❌ The wanted station and the aviation signal are both 10.7 MHz from the oscillator, on opposite sides: they mix together in the IF and no filter after the mixer can separate them. This is the <b>image frequency</b>." : "✅ You hear the wanted station alone." + (flt ? " The front-end filter removed the image before the mixer." : "");
    if (img) S.img = 1; if (want && !img && flt && Math.abs(lo - 108.7) < 0.2) S.fixed = 1; U.emit("fx_image", S);
  }
  draw();
};

/* ================================================================ 09: FIR taps */
L.fx_fir = function (host) {
  U.lab(host, "Digital filter: how many taps do you need?");
  el("p", "note", "A low-pass FIR filter. Goal: keep the wanted signal and attenuate a nearby interferer by more than 40 dB. More taps mean sharper edges, more computation and a longer delay.", host);
  var S = {}, ct = U.controls(host, [{ id: "n", label: "Number of parameters", min: 5, max: 151, step: 2, value: 21 }, { id: "fc", label: "Cutoff frequency", min: 5, max: 40, value: 20, fmt: function (v) { return v + " kHz"; } }], draw);
  var C2 = { w: "ham" }, cfg = el("div", "vl-cfg", null, host); U.seg(cfg, [["rect", "No window"], ["ham", "Hamming window"], ["bk", "Blackman window"]], "ham", function (v) { C2.w = v; draw(); }, "w");
  var c = cv(host, 760, 240), msg = el("div", "fll-msg", "", host);
  function draw() {
    var N = ct.v("n"), fs = 100, fc = ct.v("fc") / fs, h = [], M = N - 1;
    for (var n = 0; n < N; n++) { var k = n - M / 2, s = k === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * k) / (Math.PI * k), w = C2.w === "rect" ? 1 : C2.w === "ham" ? 0.54 - 0.46 * Math.cos(2 * Math.PI * n / M) : 0.42 - 0.5 * Math.cos(2 * Math.PI * n / M) + 0.08 * Math.cos(4 * Math.PI * n / M); h.push(s * w); }
    function H(f) { var re = 0, im = 0; h.forEach(function (v, n2) { re += v * Math.cos(2 * Math.PI * f * n2); im -= v * Math.sin(2 * Math.PI * f * n2); }); return 20 * Math.log10(Math.max(Math.hypot(re, im), 1e-6)); }
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), pts = []; g.clearRect(0, 0, 760, 240);
    for (var x = 0; x <= 720; x += 2) { var f = x / 720 * 0.5; pts.push([20 + x, 20 - clamp(H(f), -90, 5) * 2.2]); }
    g.strokeStyle = "rgba(148,163,184,.3)"; [0, -20, -40, -60, -80].forEach(function (d) { var y = 20 - d * 2.2; g.beginPath(); g.moveTo(20, y); g.lineTo(740, y); g.stroke(); g.fillStyle = mu; g.font = "10px sans-serif"; g.textAlign = "left"; g.fillText(d + " dB", 22, y - 2); });
    plotLine(g, pts, COL.b, 2);
    var fw = 15, fi = 30, X = function (k) { return 20 + k / 50 * 720; };
    g.fillStyle = COL.c; g.fillRect(X(fw) - 3, 20, 6, 180); g.fillStyle = COL.f; g.fillRect(X(fi) - 3, 20, 6, 180);
    g.fillStyle = mu; g.textAlign = "center"; g.fillText("Wanted 15 kHz", X(fw), 216); g.fillText("Interferer 30 kHz", X(fi), 216);
    var aw = H(fw / fs), ai = H(fi / fs), ok = aw > -1 && ai < -40;
    msg.innerHTML = "Wanted: " + B(fx(aw, 1) + " dB") + " · interferer: " + B(fx(ai, 1) + " dB") + " · delay " + B(fx(M / 2 / fs, 2) + " ms") + "<br>" + (ok ? "✅ Both conditions met." : aw <= -1 ? "❌ The filter attenuates the wanted signal: raise the cutoff frequency." : "❌ The interferer is not attenuated enough: add taps or try another window.");
    if (ok && N <= 41) S.lean = 1; if (C2.w === "rect" && N >= 51) S.rect = 1; U.emit("fx_fir", S);
  }
  draw();
};

/* ================================================================ 10: near field and far field */
L.fx_nearfar = function (host) {
  U.lab(host, "Near field and far field: where does the real wave begin?");
  el("p", "note", "Close to the antenna the field is stored and complex, and the usual propagation laws do not apply. Correct measurements of antenna pattern and gain are taken in the far field only.", host);
  var S = {}, ct = U.controls(host, [{ id: "f", label: "Frequency", min: 0, max: 100, value: 50, fmt: function (v) { var f = ff(v); return f >= 1000 ? fx(f / 1000, 1) + " GHz" : fx(f, 0) + " MHz"; } }, { id: "d", label: "Largest antenna dimension", min: 0.05, max: 5, step: 0.05, value: 0.3, fmt: function (v) { return v + " m"; } }], draw);
  function ff(v) { return 10 * Math.pow(10, v / 100 * 3); }
  var c = cv(host, 760, 180), msg = el("div", "fll-msg", "", host);
  function draw() {
    var f = ff(ct.v("f")), lam = 300 / f, D = ct.v("d"), r1 = lam / (2 * Math.PI), r2 = Math.max(2 * D * D / lam, lam * 3), g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 180);
    var rmax = r2 * 1.6, X = function (r) { return 40 + r / rmax * 700; };
    g.fillStyle = "rgba(248,113,113,.25)"; g.fillRect(40, 50, X(r1) - 40, 70); g.fillStyle = "rgba(245,158,11,.22)"; g.fillRect(X(r1), 50, X(r2) - X(r1), 70); g.fillStyle = "rgba(52,211,153,.22)"; g.fillRect(X(r2), 50, 740 - X(r2), 70);
    g.fillStyle = "#cbd5e1"; g.fillRect(34, 40, 6, 90);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center";
    g.fillText("Reactive near", (40 + X(r1)) / 2 + 20, 140); g.fillText("Transition", (X(r1) + X(r2)) / 2, 140); g.fillText("It's far away", (X(r2) + 740) / 2, 140);
    g.fillText(fx(r2, r2 < 1 ? 2 : 1) + " m", X(r2), 40);
    msg.innerHTML = "Wavelength " + B(fx(lam, lam < 1 ? 3 : 2) + " m") + " · the far field starts after about " + B(fx(r2, r2 < 1 ? 2 : 1) + " m") + " (greater than 2D²/λ and several wavelengths)." + (r2 > 50 ? "<br>A large dish at a high frequency: the far field starts tens or hundreds of metres away, so dishes are measured on special ranges or with near-field methods." : "");
    if (r2 > 100) S.far = 1; if (r2 < 1) S.near = 1; U.emit("fx_nearfar", S);
  }
  draw();
};

/* ================================================================ 14: FM deviation and Carson's rule */
L.fx_fmdev = function (host) {
  U.lab(host, "FM: deviation and bandwidth");
  el("p", "note", "In FM the frequency swings around the carrier by the \"deviation\". Carson's rule estimates the width: twice (deviation + highest audio frequency). The lines in the spectrum are the carrier and the sidebands.", host);
  var S = {}, ct = U.controls(host, [{ id: "dev", label: "Deviation", min: 1, max: 75, value: 5, fmt: function (v) { return "±" + v + " kHz"; } }, { id: "fm", label: "Highest audio frequency", min: 1, max: 15, step: 0.5, value: 3, fmt: function (v) { return v + " kHz"; } }], draw);
  var c = cv(host, 760, 230), msg = el("div", "fll-msg", "", host);
  function J(n, x) { var s = 0; for (var m = 0; m < 40; m++) { var t = Math.pow(-1, m) * Math.pow(x / 2, 2 * m + n), d = 1; for (var k = 1; k <= m; k++) d *= k; var e = 1; for (k = 1; k <= m + n; k++) e *= k; s += t / (d * e); } return s; }
  function draw() {
    var dev = ct.v("dev"), fm = ct.v("fm"), beta = dev / fm, bw = 2 * (dev + fm), g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 230);
    var span = Math.max(4 * (dev + fm), 40), X = function (f) { return 380 + f / span * 720; };
    g.fillStyle = "rgba(52,211,153,.12)"; g.fillRect(X(-bw / 2), 20, X(bw / 2) - X(-bw / 2), 170);
    var nmax = Math.min(60, Math.ceil(beta + 6));
    for (var n = -nmax; n <= nmax; n++) { var f = n * fm; if (Math.abs(f) > span / 2) continue; var a = Math.abs(J(Math.abs(n), beta)); if (!isFinite(a)) continue; var h = 160 * Math.min(1, a); g.fillStyle = n === 0 ? COL.a : COL.b; g.fillRect(X(f) - 1.5, 190 - h, 3, h); }
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(20, 190); g.lineTo(740, 190); g.stroke();
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("Carson width ≈ " + fx(bw, 1) + " kHz", 380, 214);
    msg.innerHTML = "Modulation index β = deviation ÷ audio frequency = " + B(fx(beta, 2)) + " · width ≈ <b>" + B(fx(bw, 1) + " kHz") + "</b><br>" + (dev >= 70 && fm >= 14 ? "✅ These are broadcast FM values: ±75 kHz and audio up to 15 kHz, so the width is about 180 kHz, which is why stations are spaced 200 kHz apart." : dev <= 5 && fm <= 3.5 ? "These are narrow handheld FM values: ±2.5 to ±5 kHz and audio up to 3 kHz, so a 12.5 kHz channel is enough." : "") + (beta > 1 ? " The larger β, the more sidebands appear." : "");
    if (dev >= 70 && fm >= 14) S.bc = 1; if (dev <= 3 && fm <= 3) S.nfm = 1; if (Math.abs(J(0, beta)) < 0.05) S.null = 1; U.emit("fx_fmdev", S);
  }
  draw();
};

/* ================================================================ 27: TDMA slots (DMR / TETRA) */
L.fx_tdma = function (host) {
  U.lab(host, "Time-dividing a channel: DMR and TETRA");
  el("p", "note", "One channel is divided into repeating time slots. Assign the calls to slots: each call needs one slot, and two calls may not share a slot.", host);
  var S = {}, C2 = { s: "dmr" }, cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["dmr", "DMR: two slots in 12.5 kHz"], ["tetra", "TETRA: four slots in 25 kHz"]], "dmr", function (v) { C2.s = v; asg = {}; draw(); }, "s");
  var CALLS = ["Team A", "Team B", "Ambulance", "Maintenance"], asg = {};
  var box = el("div", "vh-list", null, host), c = cv(host, 760, 150), msg = el("div", "fll-msg", "", host);
  function draw() {
    var ns = C2.s === "dmr" ? 2 : 4, slot = C2.s === "dmr" ? 30 : 14.17;
    box.innerHTML = "";
    CALLS.forEach(function (name, i) {
      var r = el("div", "vh-row", "<b>" + name + "</b> <span class='seg'></span>", box), seg = r.querySelector(".seg");
      for (var k = -1; k < ns; k++) (function (k) { var b = btn(seg, k < 0 ? "No slot" : "Slot " + (k + 1), (asg[i] === k || (k < 0 && asg[i] == null)) ? "btn on" : "btn"); b.onclick = function () { if (k < 0) delete asg[i]; else asg[i] = k; draw(); }; })(k);
    });
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 150); var cols = [COL.a, COL.b, COL.d, COL.e], conflict = false, used = {};
    Object.keys(asg).forEach(function (i) { if (used[asg[i]] != null) conflict = true; used[asg[i]] = i; });
    var frames = 4, w = 720 / (frames * ns);
    for (var fI = 0; fI < frames; fI++) for (var k = 0; k < ns; k++) {
      var x = 20 + (fI * ns + k) * w, who = Object.keys(asg).filter(function (i) { return asg[i] === k; });
      g.fillStyle = who.length > 1 ? COL.f : who.length ? cols[who[0]] : "rgba(148,163,184,.15)"; g.fillRect(x + 1, 40, w - 2, 60);
      g.fillStyle = "#111"; g.font = "11px sans-serif"; g.textAlign = "center"; if (who.length === 1) g.fillText(CALLS[who[0]], x + w / 2, 75);
    }
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("Each slot " + fx(slot, 2) + " ms · frame " + fx(slot * ns, 2) + " ms", 20, 125);
    var n = Object.keys(asg).length;
    msg.innerHTML = conflict ? "❌ Two calls in the same slot: they overlap and neither is intelligible." : "Calls on the channel: " + B(n) + " of" + B(ns) + (n === ns ? " ✅ The channel is used efficiently: " + (C2.s === "dmr" ? "two calls in 12.5 kHz, the efficiency of two 6.25 kHz channels." : "four calls in 25 kHz.") : "") + (n > ns ? "" : "");
    if (!conflict && n === 2 && C2.s === "dmr") S.dmr = 1; if (!conflict && n === 4 && C2.s === "tetra") S.tetra = 1; if (conflict) S.clash = 1; U.emit("fx_tdma", S);
  }
  draw();
};

/* ================================================================ 29: BLE discovery and connection hopping */
L.fx_ble = function (host) {
  U.lab(host, "BLE: advertising, discovery, then connection hopping");
  el("p", "note", "The device advertises periodically on three channels, and the phone listens in windows. The shorter the advertising interval and the longer the scan window, the faster the device is discovered, but the more battery is used. After connecting, both sides hop across 37 channels with a fixed increment.", host);
  var S = {}, ct = U.controls(host, [{ id: "adv", label: "Advertising interval", min: 20, max: 2000, step: 10, value: 500, fmt: function (v) { return v + " ms"; } }, { id: "win", label: "Phone scan window per 100 ms", min: 5, max: 100, step: 5, value: 30, fmt: function (v) { return v + " ms"; } }, { id: "hop", label: "Connection hop increment", min: 5, max: 16, value: 7 }], draw);
  var c = cv(host, 760, 200), msg = el("div", "fll-msg", "", host);
  function draw() {
    var adv = ct.v("adv"), win = ct.v("win"), hop = ct.v("hop"), duty = win / 100, lat = adv / Math.max(duty, 0.01), bat = 1000 / adv;
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 200);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("Next channel = previous channel + " + hop + ", then mod 37", 10, 18);
    var ch = 0, seen = {};
    for (var i = 0; i < 37; i++) { var x = 10 + i * 20; g.fillStyle = "rgba(148,163,184,.15)"; g.fillRect(x, 40, 18, 18); }
    for (i = 0; i < 37; i++) { ch = (ch + hop) % 37; seen[ch] = 1; var x2 = 10 + i * 20; g.fillStyle = COL.b; g.font = "10px monospace"; g.textAlign = "center"; g.fillText(ch, x2 + 9, 80); g.fillStyle = COL.c; g.fillRect(10 + ch * 20, 40, 18, 18); }
    var cover = Object.keys(seen).length;
    g.fillStyle = mu; g.font = "11px sans-serif"; g.textAlign = "left"; g.fillText("The first 37 hops visit " + cover + " distinct channels out of 37", 10, 104);
    [0, 12, 39].forEach(function (k, j) { var x = 40 + j * 250; g.fillStyle = COL.a; g.fillRect(x, 130, 30, 30); g.fillStyle = mu; g.textAlign = "left"; g.fillText("Advertising channel " + (37 + j) + " = " + [2402, 2426, 2480][j] + " MHz", x + 36, 150); });
    msg.innerHTML = "Expected discovery time ≈ <b>" + B(lat >= 1000 ? fx(lat / 1000, 1) + " s" : fx(lat, 0) + " ms") + "</b> · advertisements per second " + B(fx(bat, 1)) + (adv <= 100 ? "<br>⚠ Fast advertising: instant discovery, but the battery drains much faster." : adv >= 1000 ? "<br>Slow advertising: years of battery life, but discovery can take seconds." : "") + "<br>A hop between 5 and 16 with 37 channels, a prime number, guarantees visiting every channel.";
    if (lat < 300 && adv >= 100) S.quick = 1; if (adv >= 1000) S.slow = 1; if (cover === 37) S.cover = 1; U.emit("fx_ble", S);
  }
  draw();
};
})();
