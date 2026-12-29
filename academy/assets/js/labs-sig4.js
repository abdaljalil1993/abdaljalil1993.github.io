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
  U.lab(host, "طابق الموجة: السعة والتردد والطور");
  el("p", "note", "الخط المتقطع موجة هدف. حرّك المقابض حتى تنطبق موجتك عليها تماماً. كل مطابقة تفتح هدفاً جديداً.", host);
  var S = { ok: 0 }, R = rnd(Date.now() & 0xffff), tgt;
  var ct = U.controls(host, [{ id: "a", label: "السعة", min: 0.2, max: 1, step: 0.1, value: 0.6 }, { id: "f", label: "التردد", min: 1, max: 6, step: 1, value: 2, fmt: function (v) { return v + " Hz"; } }, { id: "p", label: "الطور", min: 0, max: 315, step: 45, value: 0, fmt: function (v) { return v + "°"; } }], draw);
  var c = cv(host, 760, 220), msg = el("div", "fll-msg", "", host);
  function next() { tgt = { a: Math.round((0.3 + R() * 0.7) * 10) / 10, f: 1 + Math.floor(R() * 6), p: 45 * Math.floor(R() * 8) }; draw(); }
  function draw() {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 220);
    g.strokeStyle = "rgba(148,163,184,.35)"; g.beginPath(); g.moveTo(0, 110); g.lineTo(760, 110); g.stroke();
    function wave(a, f, p) { var pts = []; for (var x = 0; x <= 760; x += 2) pts.push([x, 110 - a * 90 * Math.sin(2 * Math.PI * f * x / 760 + p * Math.PI / 180)]); return pts; }
    g.setLineDash([6, 5]); plotLine(g, wave(tgt.a, tgt.f, tgt.p), mu, 2); g.setLineDash([]);
    var a = ct.v("a"), f = ct.v("f"), p = ct.v("p"); plotLine(g, wave(a, f, p), COL.a, 2.5);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("ثانية واحدة", 680, 210);
    var ok = Math.abs(a - tgt.a) < 0.05 && f === tgt.f && p === tgt.p;
    var hint = []; if (f !== tgt.f) hint.push("عدد الدورات في الثانية مختلف"); else if (p !== tgt.p) hint.push("الموجتان بالتردد نفسه لكن إحداهما متأخرة"); if (Math.abs(a - tgt.a) >= 0.05) hint.push("الارتفاع مختلف");
    msg.innerHTML = ok ? "✅ مطابقة تامة! عدد المطابقات: " + B(S.ok + 1) : "💡 " + hint.join("، ");
    if (ok) { S.ok++; U.emit("fx_wavebuild", S); setTimeout(next, 900); }
  }
  next();
};

/* ================================================================ 02: decibel drill */
L.fx_dbdrill = function (host) {
  U.lab(host, "تمرين الديسيبل: احسبها في رأسك");
  el("p", "note", "سؤال سريع كل مرة. استعمل القاعدتين: كل 3 dB ضعف أو نصف، وكل 10 dB عشرة أضعاف أو عُشر.", host);
  var S = { ok: 0, streak: 0, best: 0 }, R = rnd(Date.now() & 0xfff), q;
  var box = el("div", "vz-info", "", host), row = el("div", "seg", null, host), inp = el("input", null, null, row); inp.type = "number"; inp.step = "any"; inp.style.width = "140px";
  var go = btn(row, "تحقق", "btn primary"), msg = el("div", "fll-msg", "", host);
  var Q = [
    function () { var w = [1, 2, 4, 10, 20, 100][Math.floor(R() * 6)]; return ["كم dBm تساوي " + w + " W؟", 30 + 10 * Math.log10(w), 1, "1 W = 30 dBm، ثم أضف 3 لكل ضعف و 10 لكل عشرة أضعاف."]; },
    function () { var d = [0, 3, 10, 13, 20, 23, -10][Math.floor(R() * 7)]; return ["كم ملي واط تساوي " + d + " dBm؟", Math.pow(10, d / 10), 0.15, "0 dBm = 1 mW. كل 10 dB × 10، وكل 3 dB × 2.", true]; },
    function () { var a = 10 + Math.floor(R() * 20), l = 3 + Math.floor(R() * 10), gn = 10 + Math.floor(R() * 20); return ["مرسل " + a + " dBm، كبل يخسر " + l + " dB، هوائي يربح " + gn + " dBi. كم EIRP بالـ dBm؟", a - l + gn, 0.5, "في الديسيبل تجمع وتطرح فقط."]; },
    function () { var r = [2, 4, 10, 100, 0.5][Math.floor(R() * 5)]; return ["إشارة صارت أقوى " + r + " مرة. كم ديسيبل؟", 10 * Math.log10(r), 0.6, "10 × log₁₀(النسبة)."]; },
    function () { var d = [2, 4, 10][Math.floor(R() * 3)]; return ["ضاعفت المسافة " + d + " مرات في الفضاء الحر. كم dB تخسر إضافة؟", 20 * Math.log10(d), 0.6, "الخسارة 20 × log₁₀(نسبة المسافة): الضعف 6 dB."]; }];
  function next() { q = Q[Math.floor(R() * Q.length)](); box.innerHTML = "<b>" + q[0] + "</b>"; inp.value = ""; msg.innerHTML = "النتيجة: " + B(S.ok) + " · أفضل سلسلة " + B(S.best); }
  go.onclick = function () {
    var v = parseFloat(inp.value); if (isNaN(v)) return; var ok = q[4] ? Math.abs(v - q[1]) / q[1] < q[2] : Math.abs(v - q[1]) <= q[2];
    if (ok) { S.ok++; S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
    msg.innerHTML = (ok ? "✅ صحيح." : "❌ الجواب ≈ " + B(fx(q[1], q[1] < 10 ? 1 : 0))) + " " + q[3]; U.emit("fx_dbdrill", S); setTimeout(next, ok ? 900 : 2600);
  };
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go.onclick(); });
  next();
};

/* ================================================================ 04: FFT size and resolution */
L.fx_rbw = function (host) {
  U.lab(host, "حجم FFT: هل ترى إشارتين أم واحدة؟");
  el("p", "note", "إشارتان قريبتان جداً من بعضهما. حجم FFT الأكبر يعطي خانات تردد أضيق فيفصلهما، لكنه يحتاج زمناً أطول لكل سطر في الشلال.", host);
  var S = {}, ct = U.controls(host, [{ id: "n", label: "حجم FFT", min: 6, max: 14, value: 8, fmt: function (v) { return Math.pow(2, v); } }, { id: "df", label: "المسافة بين الإشارتين", min: 1, max: 20, step: 0.5, value: 4, fmt: function (v) { return v + " kHz"; } }], draw);
  var c = cv(host, 760, 240), msg = el("div", "fll-msg", "", host);
  function draw() {
    var N = Math.pow(2, ct.v("n")), fs = 1.024e6, rbw = fs / N, df = ct.v("df") * 1e3, g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 240);
    var span = 60e3, R = rnd(7), pts = [];
    for (var x = 0; x <= 760; x++) { var f = (x / 760 - 0.5) * span, k = Math.round(f / rbw) * rbw, s = function (u) { u = u / rbw; return u === 0 ? 1 : Math.pow(Math.sin(Math.PI * u) / (Math.PI * u), 2); }, v = s(k + df / 2 - (-df / 2) - df) * 0; v = s(f - df / 2) + s(f + df / 2); var nz = 0.004 * (1 + R()) * (1024 / N); var db = 10 * Math.log10(v + nz); pts.push([x, 30 - db * 4.5]); }
    plotLine(g, pts, COL.b, 1.8);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("عرض الخانة (RBW) ≈ " + (rbw >= 1000 ? fx(rbw / 1000, 2) + " kHz" : fx(rbw, 0) + " Hz") + " · زمن السطر " + fx(N / fs * 1000, 2) + " ms", 10, 232);
    var sep = df > 2 * rbw;
    msg.innerHTML = sep ? "✅ الإشارتان منفصلتان: المسافة بينهما أكبر من خانتي تردد." : "❌ الإشارتان قمة واحدة: الخانة أعرض من المسافة بينهما. كبّر FFT.";
    msg.innerHTML += "<br>انتبه: كلما كبر FFT صار الشلال أبطأ في رد الفعل، وتختفي النبضات القصيرة جداً داخل السطر الطويل.";
    if (sep && df <= 2) S.fine = 1; if (!sep) S.merge = 1; U.emit("fx_rbw", S);
  }
  draw();
};

/* ================================================================ 05: averaging pulls a weak tone out */
L.fx_avg = function (host) {
  U.lab(host, "المتوسط يُظهر الإشارة الضعيفة");
  el("p", "note", "إشارة ضعيفة تحت تذبذب الضجيج. متوسط عدة أطياف لا يرفع الإشارة، لكنه يجعل الضجيج أنعم، فتبرز القمة.", host);
  var S = {}, ct = U.controls(host, [{ id: "n", label: "عدد الأطياف في المتوسط", min: 1, max: 256, value: 1 }, { id: "s", label: "قوة الإشارة فوق متوسط الضجيج", min: 0.5, max: 6, step: 0.5, value: 2, fmt: function (v) { return v + " dB"; } }], draw);
  var c = cv(host, 760, 220), msg = el("div", "fll-msg", "", host);
  function draw() {
    var N = ct.v("n"), sdb = ct.v("s"), R = rnd(N * 31 + 7), g = c.getContext("2d"); g.clearRect(0, 0, 760, 220);
    var pts = [], pk = -99, floor = [], m = Math.min(N, 64), sh = N > 64 ? 1 / Math.sqrt(N / 64) : 1;
    for (var x = 0; x < 380; x++) { var acc = 0; for (var k = 0; k < m; k++) acc += -Math.log(R() || 1e-9); var p = 1 + (acc / m - 1) * sh; var sig = Math.abs(x - 190) < 2; if (sig) p += Math.pow(10, sdb / 10) - 1; var db = 10 * Math.log10(Math.max(p, 0.05)); pts.push([x * 2, 150 - db * 9]); if (sig) pk = Math.max(pk, db); else floor.push(db); }
    plotLine(g, pts, COL.c, 1.5);
    floor.sort(function (a, b) { return a - b; }); var top = floor[Math.floor(floor.length * 0.99)];
    var seen = pk > top + 0.5;
    msg.innerHTML = "أعلى قمم الضجيج ≈ " + B(fx(top, 1) + " dB") + " · قمة الإشارة ≈ " + B(fx(pk, 1) + " dB") + " · " + (seen ? "✅ الإشارة بارزة فوق كل قمم الضجيج." : "❌ قمم الضجيج العشوائية تخفي الإشارة.") + "<br>كل مضاعفة لعدد الأطياف تنعّم الضجيج نحو 1.5 dB تقريباً، لكنها تضاعف زمن الانتظار.";
    if (seen && sdb <= 1) S.weak = 1; if (!seen && N === 1) S.hidden = 1; U.emit("fx_avg", S);
  }
  draw();
};

/* ================================================================ 06: the stroboscope wheel */
L.fx_alias = function (host) {
  U.lab(host, "العجلة والمصباح الوامض: الانطواء أمام عينيك");
  el("p", "note", "عجلة تدور بسرعة ثابتة، ونراها فقط في لحظات الوميض (العينات). غيّر معدل الوميض: قد تبدو العجلة واقفة، أو تدور ببطء، أو تدور إلى الخلف.", host);
  var S = {}, ct = U.controls(host, [{ id: "w", label: "سرعة العجلة", min: 1, max: 30, value: 10, fmt: function (v) { return v + " دورة/ث"; } }, { id: "fs", label: "معدل الوميض (أخذ العينات)", min: 5, max: 80, value: 50, fmt: function (v) { return v + " ومضة/ث"; } }]);
  var c = cv(host, 760, 240), msg = el("div", "fll-msg", "", host), last = 0, shown = 0, t0 = performance.now();
  (function frame(now) {
    if (!alive(host)) return; requestAnimationFrame(frame);
    var w = ct.v("w"), fs = ct.v("fs"), t = (now - t0) / 1000, k = Math.floor(t * fs), ts = k / fs;
    var ang = 2 * Math.PI * w * ts, g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 240);
    var cx = 160, cy = 120; g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 90, 0, 7); g.stroke();
    g.strokeStyle = COL.a; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 85 * Math.cos(ang), cy - 85 * Math.sin(ang)); g.stroke(); g.lineWidth = 1;
    var fa = ((w + fs / 2) % fs + fs) % fs - fs / 2;
    g.fillStyle = css(host, "--text", "#e5e7eb"); g.font = "14px sans-serif"; g.textAlign = "left";
    g.fillText("السرعة الحقيقية: " + w + " دورة/ث", 320, 70); g.fillText("السرعة الظاهرة: " + fx(fa, 1) + " دورة/ث" + (Math.abs(fa) < 0.05 ? " (واقفة)" : fa < 0 ? " (إلى الخلف)" : ""), 320, 110);
    g.fillStyle = mu; g.fillText("الحد الأقصى بلا انطواء = نصف معدل الوميض = " + fs / 2 + " دورة/ث", 320, 150);
    var ok = w < fs / 2;
    msg.innerHTML = ok ? "✅ الوميض أسرع من ضعف السرعة: ما تراه صحيح." : "❌ <b>انطواء:</b> الوميض أبطأ من ضعف سرعة العجلة، فترى سرعة وهمية. الشيء نفسه يحدث للترددات الأعلى من نصف معدل العينات.";
    if (Math.abs(fa) < 0.05 && !ok) S.stop = 1; if (fa < -0.5 && !ok) S.back = 1; U.emit("fx_alias", S);
  })(performance.now());
};

/* ================================================================ 07: positive and negative frequency */
L.fx_iqrot = function (host) {
  U.lab(host, "الطور الدوّار: لماذا يوجد تردد سالب؟");
  el("p", "note", "الإشارة العقدية سهم يدور. I ظله على المحور الأفقي، و Q ظله على المحور العمودي. التردد الموجب يدور عكس عقارب الساعة، والسالب معها. لاحظ أن I وحده يبدو متطابقاً في الحالتين!", host);
  var S = {}, ct = U.controls(host, [{ id: "f", label: "التردد", min: -3, max: 3, step: 0.5, value: 1, fmt: function (v) { return v + " Hz"; } }]);
  var ck = U.checks(host, [{ id: "q", label: "إظهار Q", value: true }]);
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
    msg.innerHTML = f === 0 ? "تردد صفر: السهم واقف." : (f > 0 ? "↺ يدور عكس عقارب الساعة: تردد موجب." : "↻ يدور مع عقارب الساعة: تردد سالب.") + (ck.v("q") ? " Q يتقدم على I أو يتأخر عنه حسب الاتجاه." : " من I وحده لا تستطيع أن تعرف الاتجاه: لهذا نحتاج Q.");
    if (f < 0) S.neg = 1; if (!ck.v("q") && f !== 0) S.noq = 1; U.emit("fx_iqrot", S);
  })(performance.now());
};

/* ================================================================ 08: the image frequency */
L.fx_image = function (host) {
  U.lab(host, "تردد الصورة: محطتان تهبطان في المكان نفسه");
  el("p", "note", "مستقبل بتردد وسيط ثابت 10.7 MHz. الخالط ينقل إلى 10.7 كل إشارة تبعد عن المذبذب المحلي 10.7 MHz، من فوقه ومن تحته معاً. اضبط المذبذب على المحطة المطلوبة، وشغّل فلتر الدخل.", host);
  var S = {}, ct = U.controls(host, [{ id: "lo", label: "تردد المذبذب المحلي", min: 80, max: 130, step: 0.1, value: 108.7, fmt: function (v) { return fx(v, 1) + " MHz"; } }], draw);
  var ck = U.checks(host, [{ id: "flt", label: "فلتر دخل حول الحزمة المطلوبة (88–108 MHz)", value: false }], draw);
  var c = cv(host, 760, 240), msg = el("div", "fll-msg", "", host), SIG = [[98, "المحطة المطلوبة", COL.c], [119.4, "إشارة طيران قوية", COL.f]];
  function draw() {
    var lo = ct.v("lo"), flt = ck.v("flt"), g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 240);
    var X = function (f) { return 20 + (f - 75) / 60 * 720; };
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(20, 150); g.lineTo(740, 150); g.stroke();
    if (flt) { g.fillStyle = "rgba(52,211,153,.12)"; g.fillRect(X(88), 40, X(108) - X(88), 110); }
    g.fillStyle = COL.a; g.fillRect(X(lo) - 2, 40, 4, 110); g.fillStyle = COL.a; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("LO " + fx(lo, 1), X(lo), 32);
    g.strokeStyle = "rgba(245,158,11,.5)"; g.setLineDash([4, 4]); [lo - 10.7, lo + 10.7].forEach(function (f) { g.beginPath(); g.moveTo(X(f), 50); g.lineTo(X(f), 150); g.stroke(); }); g.setLineDash([]);
    var hits = [];
    SIG.forEach(function (s) { var att = flt && (s[0] < 88 || s[0] > 108) ? 0.15 : 1, h = (s[2] === COL.f ? 100 : 70) * att; g.fillStyle = s[2]; g.fillRect(X(s[0]) - 4, 150 - h, 8, h); g.fillStyle = mu; g.fillText(s[1], X(s[0]), 168); g.fillText(s[0] + " MHz", X(s[0]), 184); if (Math.abs(Math.abs(s[0] - lo) - 10.7) < 0.15) hits.push([s, att]); });
    g.fillStyle = tx; g.fillText("يهبط في 10.7 MHz كل ما يبعد ±10.7 عن المذبذب (الخطان المتقطعان)", 380, 222);
    var want = hits.filter(function (h) { return h[0][2] === COL.c; }).length, img = hits.filter(function (h) { return h[0][2] === COL.f && h[1] > 0.5; }).length;
    msg.innerHTML = !want ? "اضبط المذبذب حتى يقع أحد الخطين المتقطعين على المحطة المطلوبة." : img ? "❌ المحطة المطلوبة وإشارة الطيران كلتاهما تبعدان 10.7 MHz عن المذبذب، من جهتين متعاكستين: تختلطان في التردد الوسيط ولا يفصلهما أي فلتر بعد الخالط. هذا <b>تردد الصورة</b>." : "✅ تسمع المحطة المطلوبة وحدها." + (flt ? " فلتر الدخل أزال تردد الصورة قبل الخالط." : "");
    if (img) S.img = 1; if (want && !img && flt && Math.abs(lo - 108.7) < 0.2) S.fixed = 1; U.emit("fx_image", S);
  }
  draw();
};

/* ================================================================ 09: FIR taps */
L.fx_fir = function (host) {
  U.lab(host, "الفلتر الرقمي: كم معاملاً تحتاج؟");
  el("p", "note", "فلتر FIR يمرر الترددات المنخفضة. المطلوب: إبقاء الإشارة المفيدة، وإضعاف إشارة مزعجة قريبة أكثر من 40 dB. المعاملات الأكثر تعني حواف أحدّ، وحساباً أكثر وتأخيراً أطول.", host);
  var S = {}, ct = U.controls(host, [{ id: "n", label: "عدد المعاملات", min: 5, max: 151, step: 2, value: 21 }, { id: "fc", label: "تردد القطع", min: 5, max: 40, value: 20, fmt: function (v) { return v + " kHz"; } }], draw);
  var C2 = { w: "ham" }, cfg = el("div", "vl-cfg", null, host); U.seg(cfg, [["rect", "بلا نافذة"], ["ham", "نافذة Hamming"], ["bk", "نافذة Blackman"]], "ham", function (v) { C2.w = v; draw(); }, "w");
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
    g.fillStyle = mu; g.textAlign = "center"; g.fillText("مفيدة 15 kHz", X(fw), 216); g.fillText("مزعجة 30 kHz", X(fi), 216);
    var aw = H(fw / fs), ai = H(fi / fs), ok = aw > -1 && ai < -40;
    msg.innerHTML = "المفيدة: " + B(fx(aw, 1) + " dB") + " · المزعجة: " + B(fx(ai, 1) + " dB") + " · التأخير " + B(fx(M / 2 / fs, 2) + " ms") + "<br>" + (ok ? "✅ الشرطان متحققان." : aw <= -1 ? "❌ الفلتر يضعف الإشارة المفيدة: ارفع تردد القطع." : "❌ الإشارة المزعجة لم تضعف بما يكفي: زد المعاملات أو جرّب نافذة أخرى.");
    if (ok && N <= 41) S.lean = 1; if (C2.w === "rect" && N >= 51) S.rect = 1; U.emit("fx_fir", S);
  }
  draw();
};

/* ================================================================ 10: near field and far field */
L.fx_nearfar = function (host) {
  U.lab(host, "الحقل القريب والحقل البعيد: أين تبدأ الموجة الحقيقية؟");
  el("p", "note", "قرب الهوائي يكون الحقل مخزناً ومعقداً، ولا تصح فيه قوانين الانتشار المعتادة. القياسات الصحيحة لنمط الهوائي وربحه تؤخذ في الحقل البعيد فقط.", host);
  var S = {}, ct = U.controls(host, [{ id: "f", label: "التردد", min: 0, max: 100, value: 50, fmt: function (v) { var f = ff(v); return f >= 1000 ? fx(f / 1000, 1) + " GHz" : fx(f, 0) + " MHz"; } }, { id: "d", label: "أكبر بُعد في الهوائي", min: 0.05, max: 5, step: 0.05, value: 0.3, fmt: function (v) { return v + " m"; } }], draw);
  function ff(v) { return 10 * Math.pow(10, v / 100 * 3); }
  var c = cv(host, 760, 180), msg = el("div", "fll-msg", "", host);
  function draw() {
    var f = ff(ct.v("f")), lam = 300 / f, D = ct.v("d"), r1 = lam / (2 * Math.PI), r2 = Math.max(2 * D * D / lam, lam * 3), g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 180);
    var rmax = r2 * 1.6, X = function (r) { return 40 + r / rmax * 700; };
    g.fillStyle = "rgba(248,113,113,.25)"; g.fillRect(40, 50, X(r1) - 40, 70); g.fillStyle = "rgba(245,158,11,.22)"; g.fillRect(X(r1), 50, X(r2) - X(r1), 70); g.fillStyle = "rgba(52,211,153,.22)"; g.fillRect(X(r2), 50, 740 - X(r2), 70);
    g.fillStyle = "#cbd5e1"; g.fillRect(34, 40, 6, 90);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center";
    g.fillText("قريب تفاعلي", (40 + X(r1)) / 2 + 20, 140); g.fillText("انتقالي", (X(r1) + X(r2)) / 2, 140); g.fillText("بعيد", (X(r2) + 740) / 2, 140);
    g.fillText(fx(r2, r2 < 1 ? 2 : 1) + " m", X(r2), 40);
    msg.innerHTML = "طول الموجة " + B(fx(lam, lam < 1 ? 3 : 2) + " m") + " · الحقل البعيد يبدأ بعد نحو " + B(fx(r2, r2 < 1 ? 2 : 1) + " m") + " (أكبر من 2D²/λ وعدة أطوال موجة)." + (r2 > 50 ? "<br>صحن كبير على تردد عالٍ: الحقل البعيد يبدأ بعد عشرات أو مئات الأمتار، لذلك تُقاس الصحون في ميادين خاصة أو بطرق الحقل القريب." : "");
    if (r2 > 100) S.far = 1; if (r2 < 1) S.near = 1; U.emit("fx_nearfar", S);
  }
  draw();
};

/* ================================================================ 14: FM deviation and Carson's rule */
L.fx_fmdev = function (host) {
  U.lab(host, "FM: الانحراف وعرض الحزمة");
  el("p", "note", "في FM يتأرجح التردد حول الحامل بمقدار «الانحراف». قاعدة كارسون تقدّر العرض: ضعف (الانحراف + أعلى تردد صوتي). الخطوط في الطيف هي الحامل والنطاقات الجانبية.", host);
  var S = {}, ct = U.controls(host, [{ id: "dev", label: "الانحراف", min: 1, max: 75, value: 5, fmt: function (v) { return "±" + v + " kHz"; } }, { id: "fm", label: "أعلى تردد صوتي", min: 1, max: 15, step: 0.5, value: 3, fmt: function (v) { return v + " kHz"; } }], draw);
  var c = cv(host, 760, 230), msg = el("div", "fll-msg", "", host);
  function J(n, x) { var s = 0; for (var m = 0; m < 40; m++) { var t = Math.pow(-1, m) * Math.pow(x / 2, 2 * m + n), d = 1; for (var k = 1; k <= m; k++) d *= k; var e = 1; for (k = 1; k <= m + n; k++) e *= k; s += t / (d * e); } return s; }
  function draw() {
    var dev = ct.v("dev"), fm = ct.v("fm"), beta = dev / fm, bw = 2 * (dev + fm), g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 230);
    var span = Math.max(4 * (dev + fm), 40), X = function (f) { return 380 + f / span * 720; };
    g.fillStyle = "rgba(52,211,153,.12)"; g.fillRect(X(-bw / 2), 20, X(bw / 2) - X(-bw / 2), 170);
    var nmax = Math.min(60, Math.ceil(beta + 6));
    for (var n = -nmax; n <= nmax; n++) { var f = n * fm; if (Math.abs(f) > span / 2) continue; var a = Math.abs(J(Math.abs(n), beta)); if (!isFinite(a)) continue; var h = 160 * Math.min(1, a); g.fillStyle = n === 0 ? COL.a : COL.b; g.fillRect(X(f) - 1.5, 190 - h, 3, h); }
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(20, 190); g.lineTo(740, 190); g.stroke();
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("عرض كارسون ≈ " + fx(bw, 1) + " kHz", 380, 214);
    msg.innerHTML = "مؤشر التعديل β = الانحراف ÷ التردد الصوتي = " + B(fx(beta, 2)) + " · العرض ≈ <b>" + B(fx(bw, 1) + " kHz") + "</b><br>" + (dev >= 70 && fm >= 14 ? "✅ هذه أرقام إذاعة FM: ±75 kHz وصوت حتى 15 kHz، فالعرض نحو 180 kHz، ولهذا تتباعد المحطات 200 kHz." : dev <= 5 && fm <= 3.5 ? "هذه أرقام قبضة FM ضيقة: ±2.5 إلى ±5 kHz وصوت حتى 3 kHz، فتكفي قناة 12.5 kHz." : "") + (beta > 1 ? " كلما كبر β ظهرت نطاقات جانبية أكثر." : "");
    if (dev >= 70 && fm >= 14) S.bc = 1; if (dev <= 3 && fm <= 3) S.nfm = 1; if (Math.abs(J(0, beta)) < 0.05) S.null = 1; U.emit("fx_fmdev", S);
  }
  draw();
};

/* ================================================================ 27: TDMA slots (DMR / TETRA) */
L.fx_tdma = function (host) {
  U.lab(host, "تقسيم القناة زمنياً: DMR و TETRA");
  el("p", "note", "قناة واحدة تُقسم إلى شقوق زمنية متكررة. وزّع المكالمات على الشقوق: كل مكالمة تحتاج شقاً واحداً، ولا يجوز أن تتشارك مكالمتان شقاً.", host);
  var S = {}, C2 = { s: "dmr" }, cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["dmr", "DMR: شقّان في 12.5 kHz"], ["tetra", "TETRA: أربعة شقوق في 25 kHz"]], "dmr", function (v) { C2.s = v; asg = {}; draw(); }, "s");
  var CALLS = ["فريق أ", "فريق ب", "الإسعاف", "الصيانة"], asg = {};
  var box = el("div", "vh-list", null, host), c = cv(host, 760, 150), msg = el("div", "fll-msg", "", host);
  function draw() {
    var ns = C2.s === "dmr" ? 2 : 4, slot = C2.s === "dmr" ? 30 : 14.17;
    box.innerHTML = "";
    CALLS.forEach(function (name, i) {
      var r = el("div", "vh-row", "<b>" + name + "</b> <span class='seg'></span>", box), seg = r.querySelector(".seg");
      for (var k = -1; k < ns; k++) (function (k) { var b = btn(seg, k < 0 ? "بلا شق" : "شق " + (k + 1), (asg[i] === k || (k < 0 && asg[i] == null)) ? "btn on" : "btn"); b.onclick = function () { if (k < 0) delete asg[i]; else asg[i] = k; draw(); }; })(k);
    });
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 150); var cols = [COL.a, COL.b, COL.d, COL.e], conflict = false, used = {};
    Object.keys(asg).forEach(function (i) { if (used[asg[i]] != null) conflict = true; used[asg[i]] = i; });
    var frames = 4, w = 720 / (frames * ns);
    for (var fI = 0; fI < frames; fI++) for (var k = 0; k < ns; k++) {
      var x = 20 + (fI * ns + k) * w, who = Object.keys(asg).filter(function (i) { return asg[i] === k; });
      g.fillStyle = who.length > 1 ? COL.f : who.length ? cols[who[0]] : "rgba(148,163,184,.15)"; g.fillRect(x + 1, 40, w - 2, 60);
      g.fillStyle = "#111"; g.font = "11px sans-serif"; g.textAlign = "center"; if (who.length === 1) g.fillText(CALLS[who[0]], x + w / 2, 75);
    }
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("كل شق " + fx(slot, 2) + " ms · الإطار " + fx(slot * ns, 2) + " ms", 20, 125);
    var n = Object.keys(asg).length;
    msg.innerHTML = conflict ? "❌ مكالمتان في الشق نفسه: تتداخلان ولا تُفهم أي منهما." : "مكالمات على القناة: " + B(n) + " من " + B(ns) + (n === ns ? " ✅ القناة ممتلئة بكفاءة: " + (C2.s === "dmr" ? "مكالمتان في عرض 12.5 kHz، أي كفاءة قناتين من 6.25 kHz." : "أربع مكالمات في 25 kHz.") : "") + (n > ns ? "" : "");
    if (!conflict && n === 2 && C2.s === "dmr") S.dmr = 1; if (!conflict && n === 4 && C2.s === "tetra") S.tetra = 1; if (conflict) S.clash = 1; U.emit("fx_tdma", S);
  }
  draw();
};

/* ================================================================ 29: BLE discovery and connection hopping */
L.fx_ble = function (host) {
  U.lab(host, "BLE: الإعلان والاكتشاف ثم القفز في الاتصال");
  el("p", "note", "الجهاز يعلن كل فترة على ثلاث قنوات، والهاتف يستمع في نوافذ. كلما قصرت فترة الإعلان وطالت نافذة الاستماع، اكتُشف الجهاز أسرع، لكن البطارية تُستهلك أكثر. بعد الاتصال يقفز الطرفان بين 37 قناة بقفزة ثابتة.", host);
  var S = {}, ct = U.controls(host, [{ id: "adv", label: "فترة الإعلان", min: 20, max: 2000, step: 10, value: 500, fmt: function (v) { return v + " ms"; } }, { id: "win", label: "نافذة استماع الهاتف من كل 100 ms", min: 5, max: 100, step: 5, value: 30, fmt: function (v) { return v + " ms"; } }, { id: "hop", label: "قيمة القفزة في الاتصال", min: 5, max: 16, value: 7 }], draw);
  var c = cv(host, 760, 200), msg = el("div", "fll-msg", "", host);
  function draw() {
    var adv = ct.v("adv"), win = ct.v("win"), hop = ct.v("hop"), duty = win / 100, lat = adv / Math.max(duty, 0.01), bat = 1000 / adv;
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 200);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("القناة التالية = القناة السابقة + " + hop + "، ثم باقي القسمة على 37", 10, 18);
    var ch = 0, seen = {};
    for (var i = 0; i < 37; i++) { var x = 10 + i * 20; g.fillStyle = "rgba(148,163,184,.15)"; g.fillRect(x, 40, 18, 18); }
    for (i = 0; i < 37; i++) { ch = (ch + hop) % 37; seen[ch] = 1; var x2 = 10 + i * 20; g.fillStyle = COL.b; g.font = "10px monospace"; g.textAlign = "center"; g.fillText(ch, x2 + 9, 80); g.fillStyle = COL.c; g.fillRect(10 + ch * 20, 40, 18, 18); }
    var cover = Object.keys(seen).length;
    g.fillStyle = mu; g.font = "11px sans-serif"; g.textAlign = "left"; g.fillText("أول 37 قفزة تزور " + cover + " قناة مختلفة من 37", 10, 104);
    [0, 12, 39].forEach(function (k, j) { var x = 40 + j * 250; g.fillStyle = COL.a; g.fillRect(x, 130, 30, 30); g.fillStyle = mu; g.textAlign = "left"; g.fillText("قناة إعلان " + (37 + j) + " = " + [2402, 2426, 2480][j] + " MHz", x + 36, 150); });
    msg.innerHTML = "زمن الاكتشاف المتوقع ≈ <b>" + B(lat >= 1000 ? fx(lat / 1000, 1) + " s" : fx(lat, 0) + " ms") + "</b> · إعلانات في الثانية " + B(fx(bat, 1)) + (adv <= 100 ? "<br>⚠ إعلان سريع: اكتشاف فوري، لكن البطارية تنفد أسرع بكثير." : adv >= 1000 ? "<br>إعلان بطيء: بطارية لسنوات، لكن الاكتشاف قد يستغرق ثواني." : "") + "<br>القفزة بين 5 و 16 مع 37 قناة، وهو عدد أولي، تضمن المرور على كل القنوات.";
    if (lat < 300 && adv >= 100) S.quick = 1; if (adv >= 1000) S.slow = 1; if (cover === 37) S.cover = 1; U.emit("fx_ble", S);
  }
  draw();
};
})();
