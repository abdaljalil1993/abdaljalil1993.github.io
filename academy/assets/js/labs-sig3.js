/* The Academy: signals track, hands-on training (identification gym, unknown-signal analysis, protocol decoding). */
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
function fmtHz(f) { return f >= 1e6 ? fx(f / 1e6, f >= 1e7 ? 1 : 2) + " MHz" : f >= 1e3 ? fx(f / 1e3, f >= 1e4 ? 1 : 2) + " kHz" : fx(f, 0) + " Hz"; }
function cmap(v) { v = clamp(v, 0, 1); var P = [[0, 0, 0, 18], [0.3, 0, 0, 120], [0.5, 0, 150, 210], [0.72, 240, 220, 20], [1, 255, 40, 0]]; for (var i = 1; i < P.length; i++) if (v <= P[i][0]) { var a = P[i - 1], b = P[i], t = (v - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]; } return [255, 40, 0]; }
function band(x, c, w, e) { var d = Math.abs(x - c) - w / 2; return d <= 0 ? 1 : d < e ? 1 - d / e : 0; }
function frac(v) { return v - Math.floor(v); }
function lbl(b, t) { b.innerHTML = String(t).replace(/[A-Za-z0-9][A-Za-z0-9 .\-\/()]*[A-Za-z0-9)]|[A-Za-z0-9]/g, function (r) { return "<bdi dir=ltr>" + r + "</bdi>"; }); return b; }

/* ---------------------------------------------------------------- synthetic signal library (x: 0..1 across the span, y: 0..1 down the screen = time) */
var LIB = {
  nfm: { n: "صوت FM ضيق: قبضة تماثلية", span: 100e3, cf: "446 MHz", tip: "كتلة بعرض نحو 11 kHz، مستمرة أثناء الكلام وتختفي بين الجمل. لا تقطيع زمني منتظم داخلها.",
    f: function (x, y, R) { var on = (y > 0.05 && y < 0.38) || (y > 0.52 && y < 0.9); return on ? band(x, 0.5, 0.1, 0.015) * (0.55 + 0.35 * R(Math.floor(y * 240) * 7 + Math.floor(x * 60))) : 0; } },
  am: { n: "AM الطيران", span: 50e3, cf: "118.1 MHz", tip: "خط حامل ثابت قوي في الوسط، وحوله نطاقان جانبيان متناظران يتغيران مع الصوت.",
    f: function (x, y, R) { var on = y > 0.1 && y < 0.8; if (!on) return 0; var car = band(x, 0.5, 0.008, 0.004) * 1.0, sb = (band(x, 0.5, 0.2, 0.03) - band(x, 0.5, 0.02, 0.01)) * (0.25 + 0.35 * R(Math.floor(y * 60))); return Math.max(car, sb); } },
  dmr: { n: "DMR رقمي بتقسيم زمني", span: 100e3, cf: "435 MHz", tip: "عرض نحو 9 kHz بقمة مسطحة، مقطّع زمنياً بنمط منتظم: دفعة 30 ms ثم فراغ 30 ms. هذا التقطيع هو بصمة TDMA بشقّين زمنيين.",
    f: function (x, y) { var on = y > 0.08 && y < 0.85 && frac(y * 240 / 14) < 0.5; return on ? band(x, 0.5, 0.09, 0.006) * 0.85 : 0; } },
  pocsag: { n: "البيجر POCSAG", span: 50e3, cf: "466 MHz", tip: "خطان رفيعان متباعدان نحو 9 kHz، تنتقل الطاقة بينهما باستمرار: إزاحة ترددية ثنائية بسرعة منخفضة.",
    f: function (x, y, R) { if (y < 0.15 || y > 0.75) return 0; var bit = R(Math.floor(y * 240 / 2) * 13) > 0.5; return band(x, bit ? 0.59 : 0.41, 0.012, 0.006) * 0.9; } },
  gsm: { n: "GSM", span: 2e6, cf: "940 MHz", tip: "قنوات متجاورة بعرض نحو 200 kHz. قناة التحكم BCCH مستمرة دائماً، والقنوات الأخرى متقطعة بفتحات زمنية.",
    f: function (x, y, R) { var v = band(x, 0.3, 0.09, 0.01) * 0.8; [0.55, 0.75].forEach(function (c, i) { if (frac(y * 60 + i * 0.3) < 0.3 + 0.2 * i) v = Math.max(v, band(x, c, 0.09, 0.01) * 0.7); }); return v; } },
  lte: { n: "LTE (4G)", span: 30e6, cf: "1815 MHz", tip: "كتلة عريضة مستمرة بعرض 5 أو 10 أو 20 MHz، قمتها مسطحة وحوافها حادة. لا تنقطع أبداً لأن البرج يبث إشاراته المرجعية دائماً.",
    f: function (x, y, R) { return band(x, 0.5, 0.31, 0.006) * (0.62 + 0.1 * R(Math.floor(y * 240) * 3 + Math.floor(x * 90))); } },
  wifi: { n: "واي فاي 2.4 GHz", span: 40e6, cf: "2437 MHz", tip: "كتلة بعرض 20 MHz تظهر في دفعات قصيرة غير منتظمة، حسب حركة البيانات. الكتلة ثابتة في مكانها ولا تقفز.",
    f: function (x, y, R) { var row = Math.floor(y * 240); return R(Math.floor(row / 3) * 17) > 0.62 ? band(x, 0.5, 0.45, 0.02) * (0.75 - 0.25 * band(x, 0.5, 0.01, 0.005)) : 0; } },
  ble: { n: "إعلانات بلوتوث BLE", span: 80e6, cf: "2440 MHz", tip: "ومضات رفيعة جداً (نحو 2 MHz) على ثلاث قنوات ثابتة فقط: 2402 و 2426 و 2480 MHz، بالتتابع في كل حدث إعلان.",
    f: function (x, y) { var r = Math.floor(y * 240) % 30, chs = [0.025, 0.325, 0.975]; return r < 3 ? band(x, chs[r], 0.022, 0.004) * 0.9 : 0; } },
  bt: { n: "بلوتوث الكلاسيكي", span: 80e6, cf: "2440 MHz", tip: "نقاط قصيرة بعرض 1 MHz متناثرة عشوائياً على كل الحزمة: قفز سريع جداً بين 79 قناة.",
    f: function (x, y, R) { var row = Math.floor(y * 240), c = 0.02 + 0.96 * R(row * 31 + 5); return R(row * 7) > 0.35 ? band(x, c, 0.012, 0.004) * 0.85 : 0; } },
  lora: { n: "LoRa (chirp)", span: 250e3, cf: "868.1 MHz", tip: "خطوط مائلة تمسح العرض كله (125 kHz) ثم تعود: chirp. البداية خطوط متطابقة منتظمة (المقدمة)، ثم قفزات في مكان البداية تحمل البيانات.",
    f: function (x, y, R) { if (y < 0.1 || y > 0.9) return 0; var t = (y - 0.1) * 240 / 12, k = Math.floor(t), off = k < 8 ? 0 : R(k * 19), u = frac(t + off), cx = 0.25 + 0.5 * u; return Math.abs(x - cx) < 0.012 ? 0.95 : 0; } },
  elrs: { n: "رابط تحكم ELRS", span: 26e6, cf: "915 MHz", tip: "ومضات قصيرة ضيقة تقفز بين مواقع كثيرة بنمط شبه عشوائي، بمعدل ثابت. كل ومضة رزمة LoRa أو FSK قصيرة.",
    f: function (x, y, R) { var row = Math.floor(y * 240), k = Math.floor(row / 4); if (row % 4 > 1) return 0; return band(x, 0.04 + 0.92 * R(k * 23 + 1), 0.02, 0.005) * 0.9; } },
  fpv: { n: "فيديو FPV تماثلي", span: 20e6, cf: "5800 MHz", tip: "إشارة عريضة (نحو 6 إلى 8 MHz) مستمرة دائماً، فيها حامل قوي واضح وخطوط أفقية من نبضات المزامنة. لا تنقطع.",
    f: function (x, y) { var env = band(x, 0.45, 0.32, 0.06) * 0.55, car = band(x, 0.43, 0.01, 0.006) * 1.0, snd = band(x, 0.78, 0.01, 0.004) * 0.6; var sync = frac(y * 240 / 5) < 0.15 ? 0.2 : 0; return Math.max(env + sync * band(x, 0.45, 0.32, 0.02), car, snd); } },
  dji: { n: "فيديو رقمي OFDM بنمط DJI", span: 40e6, cf: "5770 MHz", tip: "كتلة OFDM مسطحة بعرض 10 أو 20 MHz، تأتي في إطارات منتظمة متقطعة، وقد تنتقل بين مواقع قليلة.",
    f: function (x, y) { var row = Math.floor(y * 240), fr = Math.floor(row / 8), c = [0.3, 0.6, 0.45][Math.floor(fr / 6) % 3]; return row % 8 < 5 ? band(x, c, 0.25, 0.005) * 0.75 : 0; } },
  adsb: { n: "ADS-B الطائرات", span: 4e6, cf: "1090 MHz", tip: "نبضات قصيرة جداً عريضة نسبياً (نحو 2 MHz) على تردد ثابت، متفرقة عشوائياً: كل نبضة رسالة طولها 120 µs فقط.",
    f: function (x, y, R) { var row = Math.floor(y * 240); return R(row * 41) > 0.9 ? band(x, 0.5, 0.45, 0.06) * 0.85 : 0; } }
};
var KEYS = Object.keys(LIB);
var GROUPS = { nfm: ["dmr", "pocsag", "am"], dmr: ["nfm", "pocsag", "gsm"], pocsag: ["nfm", "dmr", "lora"], am: ["nfm", "dmr", "pocsag"], gsm: ["dmr", "lte", "wifi"], lte: ["wifi", "dji", "gsm"], wifi: ["lte", "dji", "bt"], ble: ["bt", "wifi", "elrs"], bt: ["ble", "elrs", "wifi"], lora: ["elrs", "pocsag", "nfm"], elrs: ["bt", "lora", "ble"], fpv: ["dji", "lte", "wifi"], dji: ["wifi", "fpv", "lte"], adsb: ["wifi", "bt", "gsm"] };

function waterfall(c, key, snr, seed, extra) {
  var g = c.getContext("2d"), W = c.width, H = c.height, img = g.createImageData(W, H), d = img.data, R0 = rnd(seed), sig = LIB[key];
  var tab = []; for (var i = 0; i < 4096; i++) tab.push(R0());
  var R = function (k) { return tab[((k * 2654435761) >>> 0) % 4096]; };
  var nl = 0.18 + 0.12 * (1 - snr);
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var xn = x / W, yn = y / H, v = sig.f(xn, yn, R) * (0.55 + 0.45 * snr);
    if (extra) v = Math.max(v, LIB[extra].f(frac(xn + 0.5), frac(yn + 0.3), R) * 0.45 * band(xn, 0.06, 0.1, 0.04));
    v = v + nl * (0.5 + 0.5 * R0()) * (1 - 0.6 * v);
    var col = cmap(v), o = (y * W + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

/* ================================================================ 73: identification gym */
L.sig_gym = function (host) {
  U.lab(host, "صالة التدريب: ما هذه الإشارة؟");
  el("p", "note", "كل جولة تعرض شلالاً لمدة ثانية واحدة تقريباً (الزمن ينزل للأسفل). حدد نوع الإشارة. تستطيع القياس بالسحب على الشلال: يظهر عرض المنطقة وطولها الزمني.", host);
  var S = { easy: 0, hard: 0, streak: 0, best: 0 }, C2 = { lv: "easy" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["easy", "🟢 سهل"], ["hard", "🔴 صعب: ضجيج أعلى وإشارة مجاورة"]], "easy", function (v) { C2.lv = v; next(); }, "lv");
  var top = el("div", "vz-info", "", host), wrap = el("div", "gym-wrap", null, host), c = cv(wrap, 640, 300), ov = cv(wrap, 640, 300); ov.className = "vz-cv gym-ov";
  var opts = el("div", "seg vh-seg", null, host), msg = el("div", "fll-msg", "", host), row = el("div", "seg", null, host), nb = btn(row, "⏭ الجولة التالية", "btn primary");
  var cur, answered, t0, R = rnd(Date.now() & 0xffff), drag = null;
  function next() {
    var k = KEYS[Math.floor(R() * KEYS.length)]; if (cur && k === cur.k) k = KEYS[(KEYS.indexOf(k) + 1) % KEYS.length];
    var hard = C2.lv === "hard", extra = hard ? KEYS[Math.floor(R() * KEYS.length)] : null; if (extra === k) extra = null;
    cur = { k: k }; answered = false; t0 = performance.now();
    waterfall(c, k, hard ? 0.35 : 0.9, Math.floor(R() * 1e6), extra);
    clearOv(); var sp = LIB[k].span;
    top.innerHTML = "مدى العرض: <b>" + B(fmtHz(sp)) + "</b>" + (hard ? "" : " · حول " + B(LIB[k].cf)) + " · النتيجة: سهل " + B(S.easy) + "، صعب " + B(S.hard) + " · سلسلة صحيحة " + B(S.streak);
    var ch = [k].concat(GROUPS[k].slice(0, 3)); ch.sort(function () { return R() - 0.5; });
    opts.innerHTML = ""; ch.forEach(function (o) { var b = lbl(btn(opts, ""), LIB[o].n); b.onclick = function () { answer(o, b); }; });
    msg.innerHTML = "انظر إلى: العرض، والاستمرار أو التقطيع، والقمة المسطحة أو الخطوط، والقفز.";
  }
  function answer(o, b) {
    if (answered) return; answered = true; var ok = o === cur.k, sec = (performance.now() - t0) / 1000;
    if (ok) { b.classList.add("on"); S[C2.lv]++; S.streak++; S.best = Math.max(S.best, S.streak); } else { b.classList.add("bad"); S.streak = 0; [].forEach.call(opts.children, function (x) { if (x.textContent === LIB[cur.k].n) x.classList.add("on"); }); }
    msg.innerHTML = (ok ? "✅ صحيح" : "❌ هذه: <b>" + LIB[cur.k].n + "</b>") + " · " + B(fx(sec, 1) + " s") + "<br><b>البصمة:</b> " + LIB[cur.k].tip;
    U.emit("sig_gym", S);
  }
  function clearOv() { ov.getContext("2d").clearRect(0, 0, 640, 300); }
  function pos(ev) { var r = ov.getBoundingClientRect(), p = ev.touches ? ev.touches[0] : ev; return [(p.clientX - r.left) * 640 / r.width, (p.clientY - r.top) * 300 / r.height]; }
  function drawSel(a, b2) {
    var g = ov.getContext("2d"); clearOv(); var x = Math.min(a[0], b2[0]), y = Math.min(a[1], b2[1]), w = Math.abs(a[0] - b2[0]), h = Math.abs(a[1] - b2[1]);
    g.strokeStyle = "#fff"; g.setLineDash([4, 3]); g.strokeRect(x, y, w, h); g.setLineDash([]);
    var df = w / 640 * LIB[cur.k].span, dt = h / 300 * 1000; g.fillStyle = "rgba(0,0,0,.65)"; g.fillRect(x, Math.max(0, y - 20), 170, 18); g.fillStyle = "#fff"; g.font = "12px monospace"; g.textAlign = "left"; g.fillText("Δf " + fmtHz(df) + "  Δt " + fx(dt, 0) + " ms", x + 4, Math.max(13, y - 6));
    if (w > 4) S.measured = 1;
  }
  ov.addEventListener("pointerdown", function (ev) { drag = pos(ev); ov.setPointerCapture(ev.pointerId); });
  ov.addEventListener("pointermove", function (ev) { if (drag) drawSel(drag, pos(ev)); });
  ov.addEventListener("pointerup", function (ev) { if (drag) { drawSel(drag, pos(ev)); drag = null; U.emit("sig_gym", S); } });
  nb.onclick = next; next();
};

/* ================================================================ 73b: fingerprint reference cards */
L.sig_cards = function (host) {
  U.lab(host, "بطاقات البصمة: قارن الإشارات المتشابهة");
  el("p", "note", "اختر إشارتين متشابهتين لترى شلاليهما جنباً إلى جنب، مع الفرق الذي يحسم بينهما.", host);
  var PAIRS = [["nfm", "dmr", "كلاهما بعرض نحو 10 kHz. DMR مقطّع بانتظام كل 30 ms، والصوت التماثلي متصل."], ["lte", "wifi", "LTE مستمر لا ينقطع، والواي فاي دفعات غير منتظمة."], ["ble", "bt", "BLE يعلن على ثلاث قنوات ثابتة فقط، والكلاسيكي يقفز على كل الحزمة."], ["lora", "elrs", "LoRa خطوط مائلة على قناة واحدة، و ELRS ومضات تقفز بين قنوات كثيرة."], ["fpv", "dji", "التماثلي مستمر بحامل واضح، والرقمي كتل مسطحة بإطارات متقطعة."]];
  var S = { seen: {} }, seg = el("div", "seg", null, host), row = el("div", "vh-grid2", null, host), a = el("div", null, null, row), b2 = el("div", null, null, row);
  var ca = cv(a, 320, 200), cb = cv(b2, 320, 200), la = el("div", "muted", "", a), lb = el("div", "muted", "", b2), msg = el("div", "fll-msg", "", host);
  function show(i) { var p = PAIRS[i]; waterfall(ca, p[0], 0.9, 11 + i, null); waterfall(cb, p[1], 0.9, 29 + i, null); la.innerHTML = "<b>" + LIB[p[0]].n + "</b> · " + B(fmtHz(LIB[p[0]].span)); lb.innerHTML = "<b>" + LIB[p[1]].n + "</b> · " + B(fmtHz(LIB[p[1]].span)); msg.innerHTML = "🔑 " + p[2]; S.seen[i] = 1; S.n = Object.keys(S.seen).length; U.emit("sig_cards", S); }
  PAIRS.forEach(function (p, i) { lbl(btn(seg, ""), LIB[p[0]].n.split(" ")[0] + " / " + LIB[p[1]].n.split(" ")[0]).onclick = function () { show(i); }; });
  show(0);
};

/* ================================================================ 74: analyse an unknown signal */
L.sig_analyze = function (host) {
  U.lab(host, "حلّل الإشارة المجهولة: العرض ثم السرعة ثم التعديل");
  el("p", "note", "إشارة رقمية مجهولة. قِس عرضها بمؤشرين على الطيف، ثم قِس أقصر رمز بمؤشرين على الزمن، ثم احكم على التعديل من المشاهد الثلاثة.", host);
  var MODS = [["ook", "OOK (تشغيل وإطفاء)"], ["fsk2", "2-FSK"], ["fsk4", "4-FSK"], ["bpsk", "BPSK"], ["qpsk", "QPSK"]], RATES = [1200, 2400, 4800, 9600];
  var S = { solved: 0 }, cs, R = rnd(Date.now() & 0xfff);
  var row = el("div", "seg", null, host), nb = btn(row, "🎲 إشارة جديدة", "btn primary");
  el("h4", null, "1. الطيف: ضع المؤشرين على حافتي الإشارة", host);
  var c1 = cv(host, 700, 170), ct1 = U.controls(host, [{ id: "f1", label: "المؤشر الأيسر", min: 0, max: 1000, value: 300, fmt: function (v) { return cs ? fmtHz((v / 1000 - 0.5) * cs.span) : ""; } }, { id: "f2", label: "المؤشر الأيمن", min: 0, max: 1000, value: 700, fmt: function (v) { return cs ? fmtHz((v / 1000 - 0.5) * cs.span) : ""; } }], draw);
  el("h4", null, "2. الزمن: ضع المؤشرين على بداية أقصر رمز ونهايته", host);
  var c2 = cv(host, 700, 170), ct2 = U.controls(host, [{ id: "t1", label: "المؤشر الأول", min: 0, max: 1000, value: 100, fmt: function (v) { return cs ? fx(v / 1000 * cs.dur * 1000, 2) + " ms" : ""; } }, { id: "t2", label: "المؤشر الثاني", min: 0, max: 1000, value: 200, fmt: function (v) { return cs ? fx(v / 1000 * cs.dur * 1000, 2) + " ms" : ""; } }], draw);
  var rs = el("div", "seg vh-seg", null, host);
  el("h4", null, "3. التعديل: انظر إلى السعة والتردد اللحظي والكوكبة", host);
  var c3 = cv(host, 700, 170), ms = el("div", "seg vh-seg", null, host), msg = el("div", "fll-msg", "", host), got;
  function gen() {
    var m = MODS[Math.floor(R() * MODS.length)][0], rate = RATES[Math.floor(R() * RATES.length)], nsym = 24, syms = [];
    for (var i = 0; i < nsym; i++) syms.push(Math.floor(R() * (m === "fsk4" || m === "qpsk" ? 4 : 2)));
    var dev = m === "fsk2" ? rate * 0.75 : m === "fsk4" ? rate * 0.6 : 0, occ = m === "ook" ? rate * 2 : m === "fsk2" ? 2 * dev + rate : m === "fsk4" ? 3 * dev + rate : rate * 1.35;
    cs = { m: m, rate: rate, syms: syms, dev: dev, occ: occ, span: Math.max(occ * 2.2, rate * 4), dur: nsym / rate };
    got = { bw: false, rate: false, mod: false };
    rs.innerHTML = ""; RATES.forEach(function (r) { var b = btn(rs, r + " Bd"); b.dir = "ltr"; b.onclick = function () { if (got.rate) return; if (r === rate) { got.rate = true; b.classList.add("on"); msg.innerHTML = "✅ السرعة " + B(rate + " رمز/ثانية") + ": الرمز يدوم " + B(fx(1000 / rate, 3) + " ms") + "."; check(); } else { b.classList.add("bad"); msg.innerHTML = "قِس أقصر جزء ثابت بين تغيّرين، ثم السرعة = 1 ÷ مدته."; } }; });
    ms.innerHTML = ""; MODS.forEach(function (o) { var b = btn(ms, o[1]); b.onclick = function () { if (got.mod) return; if (o[0] === m) { got.mod = true; b.classList.add("on"); msg.innerHTML = "✅ " + o[1] + ". " + WHY[m]; check(); } else { b.classList.add("bad"); msg.innerHTML = "قارن: هل السعة تتغير؟ كم مستوى في التردد اللحظي؟ كم نقطة في الكوكبة؟"; } }; });
    draw(); msg.innerHTML = "ابدأ بالطيف.";
  }
  var WHY = { ook: "السعة تقفز بين قيمة وصفر، والتردد ثابت.", fsk2: "السعة ثابتة، والتردد اللحظي يقفز بين مستويين.", fsk4: "السعة ثابتة، والتردد اللحظي بين أربعة مستويات.", bpsk: "السعة والتردد ثابتان تقريباً، والكوكبة نقطتان متقابلتان.", qpsk: "الكوكبة أربع نقاط في أربعة أرباع." };
  function check() { if (got.bw && got.rate && got.mod) { S.solved++; msg.innerHTML += "<br>🏁 حللت الإشارة كاملة. عدد الإشارات المحللة: " + B(S.solved); U.emit("sig_analyze", S); } }
  function psd(f) {
    var m = cs.m, r = cs.rate, s = function (u) { return u === 0 ? 1 : Math.pow(Math.sin(Math.PI * u) / (Math.PI * u), 2); };
    if (m === "ook") return 0.5 * s(f / r) + (Math.abs(f) < cs.span / 300 ? 1 : 0);
    if (m === "fsk2") return Math.max(s((f - cs.dev) / r), s((f + cs.dev) / r));
    if (m === "fsk4") return Math.max(s((f - 1.5 * cs.dev) / r), s((f - 0.5 * cs.dev) / r), s((f + 0.5 * cs.dev) / r), s((f + 1.5 * cs.dev) / r));
    var a = Math.abs(f) / r; return a < 0.325 ? 1 : a < 0.675 ? 0.5 * (1 + Math.cos(Math.PI / 0.35 * (a - 0.325))) : 0;
  }
  function draw() {
    if (!cs) return; var mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb");
    var g = c1.getContext("2d"); g.clearRect(0, 0, 700, 170);
    g.strokeStyle = COL.b; g.lineWidth = 2; g.beginPath(); var Rn = rnd(3);
    for (var x = 0; x <= 700; x++) { var f = (x / 700 - 0.5) * cs.span, v = 10 * Math.log10(psd(f) + 0.003 + 0.002 * Rn()), y = 20 - v * 5.5; if (x) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke(); g.lineWidth = 1;
    var X1 = ct1.v("f1") * 0.7, X2 = ct1.v("f2") * 0.7; g.strokeStyle = COL.a; g.beginPath(); g.moveTo(X1, 0); g.lineTo(X1, 170); g.moveTo(X2, 0); g.lineTo(X2, 170); g.stroke();
    var bw = Math.abs(X2 - X1) / 700 * cs.span; g.fillStyle = tx; g.font = "13px sans-serif"; g.textAlign = "center"; g.fillText("العرض المقيس " + fmtHz(bw), 350, 162);
    if (!got.bw && Math.abs(bw - cs.occ) / cs.occ < 0.25) { got.bw = true; msg.innerHTML = "✅ العرض نحو " + B(fmtHz(cs.occ)) + ". في الإشارات الرقمية، العرض قريب من سرعة الرموز مضروبة في عامل صغير."; check(); }
    /* time view: amplitude for OOK, instantaneous frequency for FSK, real part for PSK */
    g = c2.getContext("2d"); g.clearRect(0, 0, 700, 170); g.strokeStyle = COL.c; g.lineWidth = 2; g.beginPath();
    var N = cs.syms.length;
    for (x = 0; x <= 700; x++) {
      var k = Math.min(N - 1, Math.floor(x / 700 * N)), s = cs.syms[k], yv;
      if (cs.m === "ook") yv = s ? 1 : 0.05; else if (cs.m === "fsk2") yv = s ? 0.85 : 0.15; else if (cs.m === "fsk4") yv = 0.12 + s * 0.25;
      else yv = cs.m === "bpsk" ? (s ? 0.85 : 0.15) : 0.12 + s * 0.25;
      var yy = 160 - yv * 145; if (x) g.lineTo(x, yy); else g.moveTo(x, yy);
    }
    g.stroke(); g.lineWidth = 1;
    var T1 = ct2.v("t1") * 0.7, T2 = ct2.v("t2") * 0.7; g.strokeStyle = COL.a; g.beginPath(); g.moveTo(T1, 0); g.lineTo(T1, 170); g.moveTo(T2, 0); g.lineTo(T2, 170); g.stroke();
    var dt = Math.abs(T2 - T1) / 700 * cs.dur; g.fillStyle = tx; g.textAlign = "center"; g.fillText("Δt = " + fx(dt * 1000, 3) + " ms  →  1/Δt ≈ " + (dt > 0 ? Math.round(1 / dt) : "—") + " Bd", 350, 14);
    g.fillStyle = mu; g.textAlign = "left"; g.fillText(cs.m === "ook" ? "السعة" : cs.m.indexOf("fsk") === 0 ? "التردد اللحظي" : "الطور اللحظي", 6, 30);
    /* constellation + amplitude summary */
    g = c3.getContext("2d"); g.clearRect(0, 0, 700, 170); var cx = 600, cy = 85; g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(cx - 70, cy); g.lineTo(cx + 70, cy); g.moveTo(cx, cy - 70); g.lineTo(cx, cy + 70); g.stroke();
    var Rc = rnd(9);
    for (var i = 0; i < 300; i++) {
      var s2 = cs.syms[i % N], a, bq;
      if (cs.m === "bpsk") { a = s2 ? -1 : 1; bq = 0; } else if (cs.m === "qpsk") { a = s2 & 1 ? -0.7 : 0.7; bq = s2 & 2 ? -0.7 : 0.7; } else if (cs.m === "ook") { a = s2 ? 0.9 : 0; bq = 0; } else { var th = Rc() * 6.283; a = 0.8 * Math.cos(th); bq = 0.8 * Math.sin(th); }
      g.fillStyle = COL.d; g.fillRect(cx + (a + (Rc() - 0.5) * 0.12) * 60 - 1, cy - (bq + (Rc() - 0.5) * 0.12) * 60 - 1, 3, 3);
    }
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("الكوكبة (بعد ضبط التردد)", cx, 165);
    g.textAlign = "left"; g.fillStyle = tx; g.fillText("السعة: " + (cs.m === "ook" ? "تتغير بين قيمة وصفر" : "ثابتة تقريباً"), 20, 50);
    g.fillText("التردد اللحظي: " + (cs.m === "fsk2" ? "مستويان" : cs.m === "fsk4" ? "أربعة مستويات" : "ثابت"), 20, 80);
    g.fillText("الطور: " + (cs.m === "bpsk" ? "يقفز 180°" : cs.m === "qpsk" ? "يقفز بمضاعفات 90°" : "لا يحمل البيانات"), 20, 110);
  }
  nb.onclick = gen; gen();
};

/* ================================================================ 75: decode a 433 MHz remote */
L.sig_decode = function (host) {
  U.lab(host, "فك بروتوكول جهاز تحكم 433 MHz");
  el("p", "note", "هذه الإشارة بعد فك OOK: نبضات عالية ومنخفضة. في الترميز بعرض النبضة، النبضة القصيرة صفر والطويلة واحد. اضبط العتبة حتى يمر فحص المجموع.", host);
  var S = {}, C2 = { m: "pwm", al: 0 }, R = rnd(Date.now() & 0xffff), frame;
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["pwm", "عرض النبضة PWM"], ["man", "مانشستر Manchester"]], "pwm", function (v) { C2.m = v; build(); }, "m");
  var row = el("div", "seg", null, host), nb = btn(row, "🎲 ضغطة زر جديدة", "btn primary"), fl = btn(row, "⚡ اقلب بتاً (ضجيج)");
  var ct = U.controls(host, [{ id: "th", label: "عتبة التمييز بين القصيرة والطويلة", min: 100, max: 1400, step: 10, value: 200, fmt: function (v) { return v + " µs"; } }], draw);
  var alb = el("div", "vl-cfg", null, host); U.seg(alb, [["0", "بداية الخلية عند 0"], ["1", "إزاحة نصف خلية"]], "0", function (v) { C2.al = +v; draw(); }, "al");
  var c = cv(host, 760, 190), out = el("div", "vz-info", "", host), msg = el("div", "fll-msg", "", host);
  function nib(bits, i) { return (bits[i] << 3) | (bits[i + 1] << 2) | (bits[i + 2] << 1) | bits[i + 3]; }
  function make() {
    var bits = []; for (var i = 0; i < 24; i++) bits.push(R() > 0.5 ? 1 : 0);
    var cs = 0; for (i = 0; i < 24; i += 4) cs ^= nib(bits, i); for (i = 3; i >= 0; i--) bits.push((cs >> i) & 1);
    frame = { bits: bits, flipped: -1 };
  }
  function build() { alb.style.display = C2.m === "man" ? "" : "none"; draw(); }
  function decode() {
    var u = 350, bits = frame.bits.slice(); if (frame.flipped >= 0) bits[frame.flipped] ^= 1;
    if (C2.m === "pwm") {
      var th = ct.v("th"), got = bits.map(function (b) { var hi = b ? 3 * u : u; return hi > th ? 1 : 0; });
      return { bits: got, ok: true };
    }
    if (C2.al !== 0) return { bits: null, ok: false };
    return { bits: bits, ok: true };
  }
  function draw() {
    if (!frame) return; var g = c.getContext("2d"), tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 190);
    var bits = frame.bits.slice(); if (frame.flipped >= 0) bits[frame.flipped] ^= 1;
    var seq = [];   /* [level, units] */
    if (C2.m === "pwm") { seq.push([0, 31]); bits.forEach(function (b) { seq.push([1, b ? 3 : 1]); seq.push([0, b ? 1 : 3]); }); }
    else { seq.push([0, 6]); bits.forEach(function (b) { seq.push(b ? [0, 1] : [1, 1]); seq.push(b ? [1, 1] : [0, 1]); }); seq.push([0, 4]); }
    var tot = seq.reduce(function (a, s) { return a + s[1]; }, 0), sx = 740 / tot, x = 10, y0 = 120, Rj = rnd(7);
    g.strokeStyle = COL.c; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y0);
    seq.forEach(function (s) { var w = s[1] * sx * (1 + (Rj() - 0.5) * 0.12), y = s[0] ? 40 : y0; g.lineTo(x, y); x += w; g.lineTo(x, y); });
    g.stroke(); g.lineWidth = 1;
    if (C2.m === "man") {
      var start = 10 + 6 * sx + C2.al * sx; g.strokeStyle = "rgba(245,158,11,.5)"; g.setLineDash([3, 3]);
      for (var i = 0; i <= bits.length; i++) { var xx = start + i * 2 * sx; g.beginPath(); g.moveTo(xx, 30); g.lineTo(xx, 130); g.stroke(); }
      g.setLineDash([]);
    }
    var d = decode();
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText(C2.m === "pwm" ? "فجوة مزامنة طويلة، ثم 28 بتاً: 20 للمعرّف + 4 للزر + 4 للمجموع" : "كل خلية فيها انتقال في منتصفها: الواحد من منخفض إلى عالٍ، والصفر من عالٍ إلى منخفض", 10, 160);
    if (!d.ok) { out.innerHTML = "❌ الخلايا في مكان خاطئ: بعضها بلا انتقال في المنتصف، وبعضها فيه انتقالان. غيّر الإزاحة."; msg.innerHTML = ""; return; }
    var b = d.bits, hex = "", cs = 0; for (i = 0; i < 24; i += 4) { var n = nib(b, i); hex += n.toString(16).toUpperCase(); cs ^= n; }
    var rx = nib(b, 24), ok = cs === rx, id = hex.slice(0, 5), btnN = hex.slice(5, 6);
    var same = b.every(function (z) { return z === b[0]; }); if (same) ok = false;
    out.innerHTML = "<code dir=ltr>" + b.slice(0, 20).join("") + " " + b.slice(20, 24).join("") + " " + b.slice(24).join("") + "</code><br>المعرّف: <b>" + B("0x" + id) + "</b> · الزر: <b>" + B("0x" + btnN) + "</b> · المجموع المستلم " + B("0x" + rx.toString(16).toUpperCase()) + " · المحسوب " + B("0x" + cs.toString(16).toUpperCase());
    msg.innerHTML = ok ? "✅ فحص المجموع صحيح: الرسالة سليمة." + (frame.flipped >= 0 ? "" : "") : "❌ فحص المجموع خاطئ: " + (frame.flipped >= 0 ? "الضجيج قلب بتاً، فرفض المستقبل الرسالة. هذا بالضبط عمل المجموع." : same ? "كل البتات متماثلة: العتبة خارج المجال بين الطولين. " : C2.m === "pwm" ? "العتبة تصنّف النبضات خطأ. القصيرة نحو 350 µs، والطويلة نحو 1050 µs: ضع العتبة بينهما." : "");
    if (ok && C2.m === "pwm" && frame.flipped < 0) S.pwm = 1; if (ok && C2.m === "man") S.man = 1; if (!ok && frame.flipped >= 0) S.caught = 1; U.emit("sig_decode", S);
  }
  nb.onclick = function () { make(); draw(); };
  fl.onclick = function () { frame.flipped = Math.floor(R() * 24); draw(); };
  make(); build();
};
})();
