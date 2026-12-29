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
  var S = { seen: {} }, seg = el("div", "seg", null, host), row = el("div", "sg-two", null, host), a = el("div", null, null, row), b2 = el("div", null, null, row);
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

/* ================================================================ 76: phased array beam steering */
L.sig_array = function (host) {
  U.lab(host, "مصفوفة الهوائيات: توجيه الشعاع بلا حركة");
  el("p", "note", "عدة هوائيات متجاورة. إن أخّرت إشارة كل هوائي قليلاً عن جاره، تتجمع الموجات في اتجاه واحد وتلغي بعضها في الاتجاهات الأخرى. غيّر العدد والمسافة وزاوية التوجيه.", host);
  var S = {}, ct = U.controls(host, [
    { id: "n", label: "عدد الهوائيات", min: 1, max: 16, value: 4 },
    { id: "d", label: "المسافة بين الهوائيات (بأطوال الموجة)", min: 0.25, max: 1.2, step: 0.05, value: 0.5, fmt: function (v) { return fx(v, 2) + " λ"; } },
    { id: "a", label: "زاوية التوجيه", min: -60, max: 60, value: 0, fmt: function (v) { return v + "°"; } }]);
  var row = el("div", "sg-two", null, host), c1 = cv(row, 380, 300), c2 = cv(row, 380, 300), msg = el("div", "fll-msg", "", host);
  function af(th, n, d, a0) { var k = 2 * Math.PI * d, re = 0, im = 0, ps = k * (Math.sin(th) - Math.sin(a0)); for (var i = 0; i < n; i++) { re += Math.cos(i * ps); im += Math.sin(i * ps); } return Math.hypot(re, im) / n; }
  var t0 = performance.now();
  (function frame() {
    if (!document.body.contains(host)) return; requestAnimationFrame(frame);
    var t = (performance.now() - t0) / 1000, n = ct.v("n"), d = ct.v("d"), a0 = ct.v("a") * Math.PI / 180, tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8");
    /* polar pattern (upper half plane = in front of the array) */
    var g = c1.getContext("2d"), cx = 190, cy = 270, R = 240; g.clearRect(0, 0, 380, 300);
    g.strokeStyle = "rgba(148,163,184,.3)"; [0.25, 0.5, 0.75, 1].forEach(function (r) { g.beginPath(); g.arc(cx, cy, R * r, Math.PI, 2 * Math.PI); g.stroke(); });
    [-60, -30, 0, 30, 60].forEach(function (an) { var r = an * Math.PI / 180; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(r), cy - R * Math.cos(r)); g.stroke(); g.fillStyle = mu; g.font = "11px sans-serif"; g.textAlign = "center"; g.fillText(an + "°", cx + (R + 12) * Math.sin(r), cy - (R + 12) * Math.cos(r) + 4); });
    g.fillStyle = "rgba(56,189,248,.25)"; g.strokeStyle = COL.b; g.lineWidth = 2; g.beginPath(); var side = 0, grat = false;
    for (var i = 0; i <= 360; i++) { var th = -Math.PI / 2 + i / 360 * Math.PI, v = af(th, n, d, a0), r2 = R * v, x = cx + r2 * Math.sin(th), y = cy - r2 * Math.cos(th); if (i) g.lineTo(x, y); else g.moveTo(x, y); if (Math.abs(th - a0) > 0.35 && v > 0.9 && n > 1) grat = true; if (Math.abs(th - a0) > 0.35) side = Math.max(side, v); }
    g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1;
    var bw = n > 1 ? 0.886 / (n * d * Math.max(0.2, Math.cos(a0))) * 180 / Math.PI : 180;
    /* elements and wavefronts */
    g = c2.getContext("2d"); g.clearRect(0, 0, 380, 300);
    var sp = 26 * d / 0.5 * Math.min(1, 7 / n), x0 = 190 - (n - 1) * sp / 2, lam = 52;
    for (i = 0; i < n; i++) {
      var ex = x0 + i * sp, delay = i * 2 * Math.PI * d * Math.sin(a0);
      for (var k = 0; k < 6; k++) { var rr = ((t * 40 - delay / (2 * Math.PI) * lam) % lam + lam) % lam + k * lam; g.strokeStyle = "rgba(245,158,11," + (0.5 * (1 - rr / 330)) + ")"; g.beginPath(); g.arc(ex, 270, rr, Math.PI, 2 * Math.PI); g.stroke(); }
      g.fillStyle = COL.a; g.fillRect(ex - 3, 266, 6, 14); g.fillStyle = mu; g.font = "10px monospace"; g.textAlign = "center"; if (n <= 8) g.fillText(fx(((delay * 180 / Math.PI) % 360 + 360) % 360, 0) + "°", ex, 295);
    }
    g.strokeStyle = COL.c; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(190, 270); g.lineTo(190 + 260 * Math.sin(a0), 270 - 260 * Math.cos(a0)); g.stroke(); g.setLineDash([]);
    msg.innerHTML = "عرض الشعاع ≈ <b>" + B(n > 1 ? fx(bw, 1) + "°" : "كل الاتجاهات") + "</b> · أقوى فص جانبي " + B(fx(20 * Math.log10(Math.max(side, 1e-3)), 0) + " dB") + (grat ? "<br>❌ <b>فص شبكي:</b> المسافة بين الهوائيات كبيرة، فظهر شعاع ثانٍ بالقوة نفسها في اتجاه آخر. أبقِ المسافة نحو نصف طول الموجة." : "") + "<br>الأرقام تحت الهوائيات: تأخير الطور المطبق على كل هوائي.";
    if (n >= 8 && Math.abs(ct.v("a") - 30) < 3 && !grat) S.steer = 1; if (grat) S.grat = 1; if (n >= 16 && bw < 8) S.narrow = 1; U.emit("sig_array", S);
  })();
};

/* ================================================================ 77: cellular structure */
L.sig_cell = function (host) {
  U.lab(host, "الشبكة الخلوية من الداخل: الإطار والشبكة والبحث عن الخلية");
  var S = {}, C2 = { v: "gsm" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["gsm", "إطار GSM"], ["lte", "شبكة موارد LTE"], ["pci", "البحث عن الخلية"], ["ta", "تقدم التوقيت والمسافة"]], "gsm", function (v) { C2.v = v; S["v_" + v] = 1; show(); }, "v");
  var c = cv(host, 760, 280), box = el("div", "vz-info", "", host), msg = el("div", "fll-msg", "", host), R = rnd(Date.now() & 0xfff), pci, ta;
  function newCell() { var g1 = Math.floor(R() * 168), g2 = Math.floor(R() * 3); pci = { n1: g1, n2: g2 }; ta = { gsm: 1 + Math.floor(R() * 40), lte: 20 + Math.floor(R() * 900) }; }
  function show() {
    var g = c.getContext("2d"), tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 280); box.innerHTML = ""; msg.innerHTML = "";
    if (C2.v === "gsm") {
      g.font = "13px sans-serif"; g.textAlign = "center";
      for (var i = 0; i < 8; i++) { var x = 20 + i * 90; g.fillStyle = i === 2 ? "rgba(245,158,11,.5)" : i === 0 ? "rgba(56,189,248,.35)" : "rgba(148,163,184,.15)"; g.fillRect(x, 60, 84, 70); g.fillStyle = tx; g.fillText("TS" + i, x + 42, 90); g.fillStyle = mu; g.fillText("577 µs", x + 42, 112); }
      g.fillStyle = tx; g.fillText("إطار واحد فيه 8 فتحات، ومدته 4.615 ms", 380, 40);
      g.fillStyle = mu; g.fillText("الفتحة 0 على قناة التحكم: إشارات المزامنة والتحكم · الفتحة 2 هنا: مكالمة هاتفك", 380, 160);
      for (i = 0; i < 26; i++) { g.fillStyle = i === 12 || i === 25 ? COL.e : "rgba(148,163,184,.3)"; g.fillRect(20 + i * 27.6, 200, 25, 30); }
      g.fillStyle = mu; g.fillText("كل 26 إطاراً تستغرق 120 ms: الإطاران الملونان للتحكم المصاحب، والبقية للصوت", 380, 255);
      msg.innerHTML = "كل هاتف يرسل في فتحة واحدة من ثمانٍ، فيتشارك 8 مستخدمين قناة 200 kHz. لهذا يظهر GSM في الشلال متقطعاً، ولهذا تسمع طنيناً بتردد نحو 217 Hz (= 1 ÷ 4.615 ms) قرب السماعات.";
    } else if (C2.v === "lte") {
      var cols = 14, rows = 12, w = 40, h = 18, x0 = 100, y0 = 20;
      for (var r = 0; r < rows; r++) for (var k = 0; k < cols; k++) {
        var ref = ((k === 0 || k === 7) && r % 6 === 0) || ((k === 4 || k === 11) && r % 6 === 3), pdcch = k < 2 && !ref;
        g.fillStyle = ref ? COL.f : pdcch ? "rgba(167,139,250,.6)" : "rgba(52,211,153,.35)"; g.fillRect(x0 + k * w, y0 + (rows - 1 - r) * h, w - 2, h - 2);
      }
      g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("14 رمز OFDM = 1 ms (إطار فرعي)", x0 + cols * w / 2, y0 + rows * h + 18);
      g.save(); g.translate(x0 - 18, y0 + rows * h / 2); g.rotate(-Math.PI / 2); g.fillText("12 حاملاً فرعياً × 15 kHz = 180 kHz", 0, 0); g.restore();
      [[COL.f, "إشارات مرجعية: يقيس بها الهاتف القناة"], ["rgba(167,139,250,.9)", "قناة التحكم: لمن هذه الموارد؟"], ["rgba(52,211,153,.8)", "بيانات المستخدمين"]].forEach(function (l, i) { g.fillStyle = l[0]; g.fillRect(x0 + cols * w + 20, 40 + i * 30, 14, 14); g.fillStyle = tx; g.textAlign = "left"; g.fillText(l[1], x0 + cols * w + 40, 52 + i * 30); });
      msg.innerHTML = "هذه «كتلة موارد» واحدة. قناة 10 MHz فيها 50 كتلة متجاورة، والبرج يوزعها على المستخدمين كل ميلي ثانية. لهذا يبدو LTE في الشلال كتلة مسطحة مستمرة.";
    } else if (C2.v === "pci") {
      g.font = "14px sans-serif"; g.textAlign = "center"; g.fillStyle = tx;
      var st = ["1. يمسح الهاتف الترددات بحثاً عن طاقة", "2. يجد PSS: رقم داخل المجموعة N2 = " + pci.n2, "3. يجد SSS: رقم المجموعة N1 = " + pci.n1, "4. يحسب رقم الخلية الفيزيائي PCI", "5. يقرأ معلومات النظام MIB و SIB", "6. يطلب الاتصال عبر RACH"];
      st.forEach(function (s, i) { g.fillStyle = i === 3 ? COL.a : i < 3 ? tx : mu; g.fillText(s, 380, 34 + i * 40); });
      box.innerHTML = "PCI = 3 × N1 + N2 = ؟ <input type=number id=pciIn style='width:90px'> <button class='btn primary' type=button id=pciGo>تحقق</button>";
      box.querySelector("#pciGo").onclick = function () { var v = +box.querySelector("#pciIn").value, ok = v === 3 * pci.n1 + pci.n2; msg.innerHTML = ok ? "✅ PCI = " + B(3 * pci.n1 + pci.n2) + ". يوجد 504 رقماً في LTE (0 إلى 503)، وتتكرر بين الخلايا البعيدة." : "❌ اضرب رقم المجموعة في 3 ثم أضف الرقم داخلها."; if (ok) { S.pci = 1; newCell(); setTimeout(show, 1500); } U.emit("sig_cell", S); };
    } else {
      g.font = "14px sans-serif"; g.textAlign = "center"; g.fillStyle = tx;
      g.fillText("الهاتف البعيد يجب أن يرسل أبكر قليلاً كي تصل رسالته في فتحتها تماماً", 380, 40);
      g.fillStyle = COL.b; g.fillRect(60, 120, 30, 60); g.fillStyle = COL.a; var px = 120 + Math.min(560, ta.gsm * 13); g.beginPath(); g.arc(px, 150, 12, 0, 7); g.fill();
      g.strokeStyle = mu; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(90, 150); g.lineTo(px - 14, 150); g.stroke(); g.setLineDash([]);
      g.fillStyle = mu; g.fillText("البرج", 75, 200); g.fillText("الهاتف", px, 185);
      box.innerHTML = "في GSM قيمة تقدم التوقيت TA = <b>" + ta.gsm + "</b>، وكل خطوة نحو 553 m. كم المسافة تقريباً بالكيلومتر؟ <input type=number step=0.1 id=taIn style='width:90px'> <button class='btn primary' type=button id=taGo>تحقق</button>";
      box.querySelector("#taGo").onclick = function () { var v = +box.querySelector("#taIn").value, d = ta.gsm * 0.5535, ok = Math.abs(v - d) < 0.3; msg.innerHTML = ok ? "✅ نحو " + B(fx(d, 1) + " km") + ". الخطوة = نصف زمن البت (3.69 µs) × سرعة الضوء، لأن الإشارة تذهب وتعود. وأقصى قيمة 63، أي نحو 35 km." : "❌ اضرب TA في 0.5535 km."; if (ok) { S.ta = 1; newCell(); setTimeout(show, 1500); } U.emit("sig_cell", S); };
    }
    U.emit("sig_cell", S);
  }
  newCell(); S.v_gsm = 1; show();
};

/* ================================================================ 78: carrier recovery (PLL / Costas) */
L.sig_pll = function (host) {
  U.lab(host, "التزامن: كيف يلحق المستقبل بتردد المرسل؟");
  el("p", "note", "ساعة المرسل وساعة المستقبل لا تتطابقان أبداً، فتدور الكوكبة. حلقة تتبع الطور (PLL) تقيس الخطأ وتصحح نفسها باستمرار. غيّر الإزاحة وعرض الحلقة والضجيج.", host);
  var S = {}, ck = U.checks(host, [{ id: "on", label: "تشغيل حلقة التتبع", value: false }], run);
  var ct = U.controls(host, [{ id: "df", label: "إزاحة التردد", min: 0, max: 60, value: 20, fmt: function (v) { return v + " Hz"; } }, { id: "bw", label: "عرض الحلقة", min: 1, max: 60, value: 15, fmt: function (v) { return v + " Hz"; } }, { id: "nz", label: "الضجيج", min: 0, max: 50, value: 10, fmt: function (v) { return v + "%"; } }], run);
  var row = el("div", "sg-two", null, host), c1 = cv(row, 380, 260), c2 = cv(row, 380, 260), msg = el("div", "fll-msg", "", host);
  function run() {
    var fs = 1000, N = 800, df = ct.v("df"), Bn = ct.v("bw"), nz = ct.v("nz") / 100, on = ck.v("on"), z = 0.707, th = Bn / fs / (z + 1 / (4 * z)), den = 1 + 2 * z * th + th * th, kp = 4 * z * th / den, ki = 4 * th * th / den;
    var Rn = rnd(5), phase = 0, est = 0, w = 0, errs = [], pts = [], gauss = function () { var u = Rn() || 1e-9, v = Rn(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
    for (var n = 0; n < N; n++) {
      phase += 2 * Math.PI * df / fs; var sym = (Rn() > 0.5 ? 1 : -1), I = sym * Math.cos(phase - est) + nz * gauss(), Q = sym * Math.sin(phase - est) + nz * gauss();
      var e = on ? (Math.sign(I) * Q) : 0; if (on) { w += ki * e; est += w + kp * e; }
      var pe = Math.atan2(Math.sin(phase - est), Math.cos(phase - est)); errs.push(pe); if (n > N - 250) pts.push([I, Q]);
    }
    var g = c1.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 380, 260);
    g.strokeStyle = "rgba(148,163,184,.35)"; g.beginPath(); g.moveTo(0, 130); g.lineTo(380, 130); g.stroke();
    g.strokeStyle = COL.a; g.lineWidth = 1.5; g.beginPath(); errs.forEach(function (v, i) { var x = i / N * 380, y = 130 - v / Math.PI * 110; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); g.lineWidth = 1;
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("خطأ الطور خلال 0.8 s", 8, 16); g.fillText("+180°", 8, 30); g.fillText("−180°", 8, 250);
    g = c2.getContext("2d"); g.clearRect(0, 0, 380, 260); g.strokeStyle = "rgba(148,163,184,.35)"; g.beginPath(); g.moveTo(190, 20); g.lineTo(190, 240); g.moveTo(80, 130); g.lineTo(300, 130); g.stroke();
    pts.forEach(function (p) { g.fillStyle = COL.d; g.fillRect(190 + p[0] * 80 - 1.5, 130 - p[1] * 80 - 1.5, 3, 3); });
    g.fillStyle = mu; g.textAlign = "center"; g.fillText("كوكبة BPSK في آخر 250 رمزاً", 190, 254);
    var tail = errs.slice(-200), jit = Math.sqrt(tail.reduce(function (a, v) { return a + v * v; }, 0) / tail.length) * 180 / Math.PI, locked = on && jit < 25;
    var lockT = -1; if (on) for (var i = 0; i < N; i++) { var ok = true; for (var j = i; j < Math.min(N, i + 50); j++) if (Math.abs(errs[j]) > 0.4) { ok = false; break; } if (ok) { lockT = i; break; } }
    msg.innerHTML = !on ? "الحلقة متوقفة: الكوكبة تدور بسرعة الإزاحة، فلا يمكن قراءة الرموز." : locked ? "✅ مقفلة بعد نحو " + B(lockT >= 0 ? lockT + " ms" : "—") + " · اهتزاز الطور المتبقي " + B(fx(jit, 0) + "°") + (Bn > 40 ? "<br>الحلقة العريضة تقفل بسرعة، لكنها تتبع الضجيج أيضاً فيهتز الطور." : "") : "❌ لم تُقفل: " + (df > Bn * 2 ? "الإزاحة أكبر بكثير من عرض الحلقة. وسّع الحلقة أو صحح التردد تقريبياً أولاً." : "الضجيج كبير، أو الحلقة ضيقة جداً.");
    if (locked && df >= 40) S.lockBig = 1; if (on && !locked && df > Bn * 2) S.fail = 1; if (locked && Bn <= 10 && jit < 10) S.clean = 1; U.emit("sig_pll", S);
  }
  run();
};

/* ================================================================ 79: multipath fading */
L.sig_fading = function (host) {
  U.lab(host, "التلاشي وتعدد المسارات: لماذا تختفي الإشارة وتعود؟");
  el("p", "note", "الإشارة تصل عبر انعكاسات كثيرة، كل منها بطور مختلف. أثناء الحركة تتجمع أحياناً وتلغي بعضها أحياناً. اليمين: القوة عبر الزمن. اليسار: القوة عبر الترددات في لحظة واحدة.", host);
  var S = {}, ct = U.controls(host, [{ id: "spd", label: "سرعة الحركة", min: 0, max: 120, value: 30, fmt: function (v) { return v + " km/h"; } }, { id: "ds", label: "انتشار التأخير بين المسارات", min: 0, max: 5, step: 0.1, value: 1, fmt: function (v) { return v + " µs"; } }], draw);
  var ck = U.checks(host, [{ id: "div", label: "هوائيان واختيار الأقوى (تنويع)", value: false }, { id: "los", label: "مسار مباشر قوي موجود", value: false }], draw);
  var row = el("div", "sg-two", null, host), c1 = cv(row, 380, 240), c2 = cv(row, 380, 240), msg = el("div", "fll-msg", "", host);
  var P = []; (function () { var R = rnd(17); for (var k = 0; k < 2; k++) { var a = []; for (var i = 0; i < 14; i++) a.push([R() * 6.283, R() * 6.283, R(), 0.5 + R() * 0.5]); P.push(a); } })();
  function h(set, t, f, fd, ds, los) { var re = los ? 2.2 : 0, im = 0; P[set].forEach(function (p) { var ph = 2 * Math.PI * fd * Math.cos(p[0]) * t - 2 * Math.PI * f * p[2] * ds * 1e-6 + p[1]; re += p[3] * Math.cos(ph); im += p[3] * Math.sin(ph); }); return (re * re + im * im) / (los ? 12 : 7); }
  function db(x) { return 10 * Math.log10(Math.max(x, 1e-4)); }
  function draw() {
    var v = ct.v("spd") / 3.6, fd = v / 0.15, ds = ct.v("ds"), div = ck.v("div"), los = ck.v("los"), mu = css(host, "--muted", "#94a3b8");
    var g = c1.getContext("2d"); g.clearRect(0, 0, 380, 240); var minDb = 99, below = 0;
    g.strokeStyle = "rgba(148,163,184,.35)"; [0, -10, -20, -30].forEach(function (d) { var y = 30 - d * 6; g.beginPath(); g.moveTo(30, y); g.lineTo(380, y); g.stroke(); g.fillStyle = mu; g.font = "10px sans-serif"; g.textAlign = "right"; g.fillText(d + " dB", 28, y + 3); });
    g.strokeStyle = COL.b; g.lineWidth = 1.5; g.beginPath();
    for (var i = 0; i <= 350; i++) { var t = i / 350, p = h(0, t, 0, Math.max(fd, 0.5), ds, los); if (div) p = Math.max(p, h(1, t, 0, Math.max(fd, 0.5), ds, los)); var d2 = clamp(db(p), -35, 5); minDb = Math.min(minDb, d2); if (d2 < -15) below++; var y2 = 30 - d2 * 6; if (i) g.lineTo(30 + i, y2); else g.moveTo(30 + i, y2); }
    g.stroke(); g.lineWidth = 1; g.fillStyle = mu; g.textAlign = "left"; g.fillText("ثانية واحدة", 300, 236);
    g = c2.getContext("2d"); g.clearRect(0, 0, 380, 240); g.strokeStyle = COL.c; g.lineWidth = 1.5; g.beginPath(); var fmin = 99, fmax = -99;
    for (i = 0; i <= 350; i++) { var f = (i / 350 - 0.5) * 20e6, q = h(0, 0.3, f, fd, ds, los), d3 = clamp(db(q), -35, 5); fmin = Math.min(fmin, d3); fmax = Math.max(fmax, d3); var y3 = 30 - d3 * 6; if (i) g.lineTo(15 + i, y3); else g.moveTo(15 + i, y3); }
    g.stroke(); g.lineWidth = 1;
    for (i = 0; i < 24; i++) { g.fillStyle = "rgba(245,158,11,.5)"; g.fillRect(15 + i * 14.6, 225, 10, 6); }
    g.fillStyle = mu; g.textAlign = "center"; g.fillText("20 MHz · المربعات: حوامل OFDM الفرعية", 190, 220);
    var sel = fmax - fmin;
    msg.innerHTML = "أعمق تلاشٍ في الزمن ≈ <b>" + B(fx(minDb, 0) + " dB") + "</b> · نسبة الوقت تحت −15 dB ≈ " + B(fx(below / 3.5, 0) + "%") + " · تفاوت القوة عبر العرض ≈ " + B(fx(sel, 0) + " dB") +
      "<br>" + (sel > 12 ? "التلاشي انتقائي بالتردد: بعض أجزاء القناة ضعيفة وأخرى قوية. OFDM يقسم العرض إلى حوامل ضيقة، فيعالج كل حامل كقناة مسطحة ويصحح الترميز ما ضاع." : "القناة شبه مسطحة عبر العرض: الانتشار الزمني صغير.") + (los ? "<br>المسار المباشر القوي يجعل التلاشي أخف بكثير (قناة Rician)." : "");
    if (minDb < -20 && !div && !los) S.deep = 1; if (div && below < 4) S.div = 1; if (sel > 15) S.sel = 1; U.emit("sig_fading", S);
  }
  draw();
};

/* ================================================================ 80: FMCW radar */
L.sig_fmcw = function (host) {
  U.lab(host, "رادار FMCW: المسافة من فرق التردد");
  el("p", "note", "الرادار يرسل نغمة يرتفع ترددها خطياً (chirp)، ويستقبل صداها متأخراً. الفرق بين التردد المرسل والمستقبل في أي لحظة يتناسب مع المسافة.", host);
  var S = {}, ct = U.controls(host, [
    { id: "r", label: "مسافة الهدف الأول", min: 1, max: 150, step: 0.5, value: 40, fmt: function (v) { return v + " m"; } },
    { id: "sep", label: "بُعد الهدف الثاني عنه", min: 0.1, max: 10, step: 0.1, value: 3, fmt: function (v) { return v + " m"; } },
    { id: "bw", label: "عرض المسح B", min: 50, max: 4000, step: 50, value: 250, fmt: function (v) { return v + " MHz"; } }], draw);
  var ck = U.checks(host, [{ id: "two", label: "هدف ثانٍ", value: true }], draw);
  var row = el("div", "sg-two", null, host), c1 = cv(row, 380, 240), c2 = cv(row, 380, 240), msg = el("div", "fll-msg", "", host);
  function draw() {
    var Rg = ct.v("r"), sep = ct.v("sep"), B0 = ct.v("bw") * 1e6, Tc = 50e-6, Sl = B0 / Tc, c = 3e8, fb1 = 2 * Rg * Sl / c, fb2 = 2 * (Rg + sep) * Sl / c, res = c / (2 * B0), two = ck.v("two");
    var mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb");
    var g = c1.getContext("2d"); g.clearRect(0, 0, 380, 240);
    var tau = 2 * Rg / c, xs = 300 / Tc;
    g.strokeStyle = COL.a; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 210); g.lineTo(340, 30); g.stroke();
    var dx = Math.min(120, tau * xs * 40); g.strokeStyle = COL.b; g.beginPath(); g.moveTo(40 + dx, 210); g.lineTo(340, 210 - 180 * (300 - dx) / 300); g.stroke(); g.lineWidth = 1;
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("التردد", 6, 20); g.fillText("الزمن ←", 300, 232); g.fillStyle = COL.a; g.fillText("المرسل", 250, 50); g.fillStyle = COL.b; g.fillText("الصدى (مكبّر التأخير)", 200, 150);
    g.strokeStyle = COL.c; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(200, 210 - 180 * (160) / 300); g.lineTo(200, 210 - 180 * (160 - dx) / 300); g.stroke(); g.setLineDash([]);
    g.fillStyle = COL.c; g.fillText("فرق التردد", 206, 120 - 0);
    g = c2.getContext("2d"); g.clearRect(0, 0, 380, 240); var bins0 = 1 / Tc, fmin = Math.max(0, fb1 - 12 * bins0), fmax = (two ? Math.max(fb2, fb1) : fb1) + 12 * bins0;
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(20, 210); g.lineTo(360, 210); g.stroke();
    var bins = 1 / Tc;
    g.strokeStyle = COL.d; g.lineWidth = 2; g.beginPath();
    for (var i = 0; i <= 340; i++) { var f = fmin + i / 340 * (fmax - fmin), s = function (u) { return u === 0 ? 1 : Math.abs(Math.sin(Math.PI * u) / (Math.PI * u)); }, v = s((f - fb1) / bins) + (two ? 0.8 * s((f - fb2) / bins) : 0); var y = 210 - Math.min(1.6, v) * 110; if (i) g.lineTo(20 + i, y); else g.moveTo(20 + i, y); }
    g.stroke(); g.lineWidth = 1;
    g.fillStyle = mu; g.textAlign = "center"; g.fillText("طيف تردد الفرق (مكبّر حول الهدف)", 190, 232);
    var resolved = !two || sep > res * 1.1;
    msg.innerHTML = "تردد الفرق للهدف الأول ≈ <b>" + B(fx(fb1 / 1e6, 2) + " MHz") + "</b> ← المسافة = c × f<sub>b</sub> ÷ (2 × ميل المسح) = " + B(Rg + " m") + "<br>دقة التمييز في المسافة = c ÷ (2B) = <b>" + B(res >= 1 ? fx(res, 2) + " m" : fx(res * 100, 1) + " cm") + "</b>" + (two ? (resolved ? " · ✅ الهدفان منفصلان." : " · ❌ الهدفان قمة واحدة: وسّع عرض المسح.") : "");
    if (two && resolved && sep <= 0.5) S.fine = 1; if (two && !resolved) S.merge = 1; U.emit("sig_fmcw", S);
  }
  draw();
};
})();
