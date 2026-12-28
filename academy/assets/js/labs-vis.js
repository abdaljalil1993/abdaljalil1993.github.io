/* The Academy: "communications, visualised" labs (signals track). */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function css(host, v, d) { var x = getComputedStyle(host).getPropertyValue(v).trim(); return x || d; }
function fx(v, d) { return (+v).toFixed(d == null ? 1 : d); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function cv(p, w, h) {
  var c = el("canvas", "vz-cv", null, p); c.width = w; c.height = h;
  var g = c.getContext("2d"), o = g.fillText;   /* Arabic text right-to-left, Latin left-to-right */
  g.fillText = function (t, x, y, m) { t = String(t); var ar = /[\u0600-\u06FF]/.test(t); this.direction = ar ? "rtl" : "ltr"; if (ar) t = t.replace(/[0-9A-Za-zµλ±−+\-][0-9A-Za-zµλ°±.,:=×/+\-−%()₀√π ]*[0-9A-Za-zµλ°%)₀]|[0-9A-Za-zµλ]/g, function (r) { return "\u2066" + r + "\u2069"; }); return m == null ? o.call(this, t, x, y) : o.call(this, t, x, y, m); };
  return c;
}
function B(t) { return "<bdi dir=ltr>" + t + "</bdi>"; }
function alive(host) { return document.body.contains(host); }
function loop(host, fn) { var t0 = performance.now(); (function f(now) { if (!alive(host)) return; fn(Math.max(0, (now - t0) / 1000)); requestAnimationFrame(f); })(t0); }
function rnd(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
var COL = { a: "#f59e0b", b: "#38bdf8", c: "#34d399", d: "#f472b6", e: "#a78bfa", f: "#f87171", g: "#facc15" };
function fmtHz(f) { return f >= 1e9 ? fx(f / 1e9, f >= 1e10 ? 0 : 2) + " GHz" : f >= 1e6 ? fx(f / 1e6, f >= 1e8 ? 0 : 1) + " MHz" : fx(f / 1e3, 0) + " kHz"; }
function fmtLen(m) { return m >= 1 ? fx(m, m >= 10 ? 0 : 2) + " m" : m >= 0.01 ? fx(m * 100, 1) + " cm" : fx(m * 1000, 1) + " mm"; }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ================================================================ 59: the whole journey */
L.vis_journey = function (host) {
  U.lab(host, "رحلة الإشارة: من البيانات إلى الهواء ثم إلى البيانات");
  el("p", "note", "اضغط على أي مرحلة لتعرف ما يحدث فيها. غيّر المسافة والاستطاعة والضجيج، وراقب الإشارة وهي تضعف ثم تُستعاد.", host);
  var S = { seen: {} };
  var ct = U.controls(host, [
    { id: "d", label: "المسافة", min: 0, max: 100, value: 40, fmt: function (v) { return fmtLen(dist(v)); } },
    { id: "p", label: "استطاعة المرسل", min: 0, max: 100, value: 50, fmt: function (v) { return pw(v) >= 1 ? fx(pw(v), 1) + " W" : fx(pw(v) * 1000, 0) + " mW"; } }], calc);
  var ck = U.checks(host, [{ id: "city", label: "بيئة مدينة صاخبة", value: false }, { id: "lna", label: "مضخم LNA عند هوائي الاستقبال", value: true }], calc);
  function dist(v) { return 10 * Math.pow(10, v / 100 * 4); }          /* 10 m .. 100 km */
  function pw(v) { return 0.001 * Math.pow(10, v / 100 * 4); }         /* 1 mW .. 10 W */
  var c = cv(host, 760, 300), row = el("div", "vh-grid2", null, host), info = el("div", "vz-info", "", row), con = cv(row, 180, 180);
  var ST = [
    ["📄", "البيانات", "tx", "كل شيء يبدأ ببتات: صوت أو صورة أو رسالة تحوّل إلى أصفار وآحاد. هنا تُضاف أيضاً بتات لتصحيح الأخطاء."],
    ["〰", "التعديل", "tx", "البتات تغيّر شيئاً في موجة حاملة: سعتها أو ترددها أو طورها. هكذا تركب المعلومة على الموجة."],
    ["🔺", "المضخم PA", "tx", "يأخذ إشارة ضعيفة ويضخمها إلى استطاعة الإرسال بطاقة من البطارية. هنا تُصنع «الاستطاعة العالية»."],
    ["📡", "هوائي الإرسال", "tx", "يحوّل تيار الإلكترونات المتذبذب إلى موجة كهرومغناطيسية تنطلق في الهواء بسرعة الضوء."],
    ["🌫", "الهواء", "air", "الموجة تنتشر في كل اتجاه فتضعف مع المسافة، وتختلط بالضجيج وإشارات الآخرين، وتنعكس عن المباني."],
    ["📡", "هوائي الاستقبال", "rx", "الموجة المارّة تحرّك إلكترونات الهوائي فيظهر جهد صغير جداً: ميكروفولتات أو أقل."],
    ["🔼", "المضخم LNA", "rx", "يضخم الإشارة الضعيفة فوراً قبل أن يضيف لها الكبل وبقية الدوائر ضجيجها."],
    ["⧖", "الفلتر", "rx", "يمرر الحزمة التي تريدها ويرفض الإشارات القوية الأخرى التي قد تُربك الجهاز."],
    ["✖", "الخالط والمحوّل", "rx", "ينقل الإشارة إلى تردد منخفض، ثم يحوّلها المحوّل التماثلي الرقمي إلى أرقام."],
    ["🧮", "فك التعديل", "rx", "البرنامج يقرأ السعة أو الطور أو التردد في كل رمز، فيستعيد البتات ويصحح أخطاءها."]];
  var sel = 0, res = {};
  function calc() {
    var d = dist(ct.v("d")), P = pw(ct.v("p")), city = ck.v("city"), lna = ck.v("lna");
    var f = 433e6, fspl = 20 * Math.log10(d / 1000) + 20 * Math.log10(f / 1e6) + 32.44, ptx = 10 * Math.log10(P * 1000);
    var prx = ptx - fspl, nf = lna ? 1.5 : 9, noise = -174 + 10 * Math.log10(25e3) + nf + (city ? 12 : 0), snr = prx - noise;
    res = { d: d, ptx: ptx, fspl: fspl, prx: prx, noise: noise, snr: snr };
    if (snr > 15 && d > 20000) S.far = 1; if (snr < 3) S.fail = 1;
    drawCon(); show(); U.emit("vis_journey", S);
  }
  function drawCon() {
    var g = con.getContext("2d"), r = rnd(5), sig = Math.pow(10, -res.snr / 20) * 1.2; g.clearRect(0, 0, 180, 180);
    g.strokeStyle = "rgba(148,163,184,.35)"; g.beginPath(); g.moveTo(90, 8); g.lineTo(90, 172); g.moveTo(8, 90); g.lineTo(172, 90); g.stroke();
    var pts = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (var i = 0; i < 260; i++) { var p = pts[i % 4], x = 90 + (p[0] + gauss(r) * sig) * 45, y = 90 - (p[1] + gauss(r) * sig) * 45; g.fillStyle = res.snr > 10 ? COL.c : res.snr > 4 ? COL.a : COL.f; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
    g.fillStyle = css(host, "--muted", "#94a3b8"); g.font = "11px sans-serif"; g.textAlign = "center"; g.fillText("QPSK constellation", 90, 178);
  }
  function show() {
    var s = ST[sel];
    info.innerHTML = "<h4>" + s[0] + " " + s[1] + "</h4><p>" + s[3] + "</p><table class='vz-t'><tr><td>المرسل</td><td dir=ltr>" + fx(res.ptx) + " dBm</td></tr><tr><td>خسارة المسافة</td><td dir=ltr>−" + fx(res.fspl) + " dB</td></tr><tr><td>تصل إلى الهوائي</td><td dir=ltr>" + fx(res.prx) + " dBm</td></tr><tr><td>الضجيج</td><td dir=ltr>" + fx(res.noise) + " dBm</td></tr><tr><td>نسبة الإشارة للضجيج</td><td dir=ltr><b>" + fx(res.snr) + " dB</b></td></tr></table><p class='muted'>" +
      (res.snr > 15 ? "✅ النقاط مرتبة: البيانات تصل سليمة." : res.snr > 6 ? "⚠ النقاط تتسع: بعض الأخطاء، ويصححها الترميز." : "❌ النقاط ذابت في الضجيج: البيانات لا تُفهم.") + "</p>";
  }
  var boxes = [];
  c.addEventListener("click", function (ev) { var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) * 760 / r.width, y = (ev.clientY - r.top) * 300 / r.height; boxes.forEach(function (b, i) { if (x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) { sel = i; S.seen[i] = 1; S.nSeen = Object.keys(S.seen).length; show(); U.emit("vis_journey", S); } }); });
  calc();
  loop(host, function (t) {
    var g = c.getContext("2d"), W = 760, H = 300, tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, W, H);
    var bg = g.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, "rgba(245,158,11,.07)"); bg.addColorStop(0.5, "rgba(56,189,248,.05)"); bg.addColorStop(1, "rgba(52,211,153,.07)"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    /* layout: 4 TX blocks on the left column, the air in the middle, 5 RX blocks on the right */
    boxes = [];
    var pos = [[20, 30], [20, 95], [20, 160], [130, 225], [300, 120], [530, 225], [640, 30], [640, 95], [640, 160], [640, 225]];
    pos[9] = [530, 30]; pos[8] = [640, 225]; pos[7] = [640, 160]; pos[6] = [640, 95];
    pos = [[20, 20], [20, 85], [20, 150], [120, 215], [300, 110], [520, 215], [640, 150], [640, 85], [640, 20], [470, 20]];
    ST.forEach(function (s, i) {
      var p = pos[i], w = i === 4 ? 160 : 100, h = i === 4 ? 70 : 48; boxes.push([p[0], p[1], w, h]);
      g.fillStyle = i === sel ? "rgba(245,158,11,.25)" : "rgba(148,163,184,.12)"; rrect(g, p[0], p[1], w, h, 10); g.fill();
      g.strokeStyle = i === sel ? COL.a : S.seen[i] ? "rgba(52,211,153,.6)" : "rgba(148,163,184,.4)"; g.lineWidth = i === sel ? 2 : 1; g.stroke();
      g.fillStyle = tx; g.font = "16px sans-serif"; g.textAlign = "center"; g.fillText(s[0], p[0] + w / 2, p[1] + 20); g.font = "12px sans-serif"; g.fillText(s[1], p[0] + w / 2, p[1] + 38);
    });
    /* flow arrows with travelling dots */
    var path = [[70, 68], [70, 85], [70, 133], [70, 150], [70, 198], [70, 239], [120, 239], [220, 239], [270, 239], [300, 160], [460, 160], [490, 239], [520, 239], [620, 239], [690, 215], [690, 198], [690, 150], [690, 133], [690, 85], [690, 68], [690, 44], [570, 44]];
    g.strokeStyle = "rgba(148,163,184,.35)"; g.lineWidth = 1.5; g.beginPath(); path.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke();
    var segs = [], tot = 0; for (var i = 1; i < path.length; i++) { var l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(l); tot += l; }
    var snrq = clamp((res.snr + 5) / 30, 0, 1);
    for (var k = 0; k < 7; k++) {
      var s = ((t * 120 + k * tot / 7) % tot), j = 0; while (s > segs[j]) { s -= segs[j]; j++; }
      var a = path[j], b = path[j + 1], u = s / segs[j], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      var inAir = j >= 9 && j <= 10, after = j >= 11, rad = inAir ? 3 : after ? 3 + 2 * snrq : 5;
      g.fillStyle = j < 3 ? COL.a : inAir ? COL.b : (after ? (res.snr > 6 ? COL.c : COL.f) : COL.d); g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    /* the air: expanding rings and noise specks */
    var ax = 300, ay = 110, aw = 160, ah = 70; g.save(); rrect(g, ax, ay, aw, ah, 10); g.clip();
    for (var r = 0; r < 6; r++) { var rr = ((t * 40 + r * 22) % 130); g.strokeStyle = "rgba(56,189,248," + (0.5 * (1 - rr / 130)) + ")"; g.beginPath(); g.arc(ax, ay + ah / 2, rr, -1.2, 1.2); g.stroke(); }
    var nr = rnd(Math.floor(t * 20)), nn = ck.v("city") ? 70 : 25; for (var q = 0; q < nn; q++) { g.fillStyle = "rgba(248,113,113,.5)"; g.fillRect(ax + nr() * aw, ay + nr() * ah, 2, 2); }
    g.restore();
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText(fmtLen(res.d) + " · 433 MHz", ax + aw / 2, ay + ah + 16);
    g.fillStyle = COL.a; g.textAlign = "left"; g.fillText("المرسل", 20, 290); g.fillStyle = COL.c; g.textAlign = "right"; g.fillText("المستقبل", 740, 290);
  });
};

/* ================================================================ 60: the antenna from inside */
L.vis_antenna = function (host) {
  U.lab(host, "الهوائي من الداخل: إلكترونات تتأرجح وموجة تنطلق");
  el("p", "note", "في «الإرسال» ترى التيار يتأرجح في ذراعي الهوائي والموجة تنفصل عنه. في «الاستقبال» تصل إليه أربع إشارات معاً، فترى كم يلتقط من كل واحدة حسب طوله.", host);
  var S = {}, C = { m: "tx" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["tx", "📤 الإرسال"], ["rx", "📥 الاستقبال"]], "tx", function (v) { C.m = v; S["m_" + v] = 1; U.emit("vis_antenna", S); }, "m");
  var ct = U.controls(host, [{ id: "L", label: "طول الهوائي الكلي", min: 10, max: 120, value: 34, fmt: function (v) { return v + " cm"; } },
                             { id: "f", label: "تردد الإرسال", min: 100, max: 1500, step: 5, value: 433, fmt: function (v) { return v + " MHz"; } }]);
  var c = cv(host, 760, 320), info = el("div", "fll-msg", "", host);
  var SIG = [[150, "VHF 150 MHz", COL.e], [433, "433 MHz", COL.a], [900, "GSM 900 MHz", COL.b], [1300, "1.3 GHz", COL.d]];
  function resp(f, f0) { var q = 6, x = f / f0 - f0 / f; return 1 / Math.sqrt(1 + q * q * x * x); }
  loop(host, function (t) {
    var g = c.getContext("2d"), W = 760, H = 320, tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, W, H);
    var Lcm = ct.v("L"), f0 = 300 / (Lcm / 100 * 2) * 0.95, f = ct.v("f"), cx = 150, cy = 160, half = Math.min(120, Lcm * 1.1);
    if (C.m === "tx") {
      var eff = resp(f, f0), w = 2 * Math.PI * 1.2 * t;
      /* field rings: strongest broadside, weak along the axis */
      for (var r = 0; r < 9; r++) {
        var rr = ((t * 70 + r * 60) % 560) + 10, ph = Math.cos(w - rr / 30), alpha = 0.55 * eff * (1 - rr / 580);
        for (var a = -80; a <= 80; a += 4) {
          var th = a * Math.PI / 180, gain = Math.pow(Math.cos(th), 2);
          g.fillStyle = (ph > 0 ? "rgba(56,189,248," : "rgba(244,114,182,") + (alpha * gain * Math.abs(ph)) + ")";
          g.fillRect(cx + rr * Math.cos(th) - 2, cy - rr * Math.sin(th) - 2, 4, 4);
        }
      }
      /* the dipole and its current (standing wave: max at the centre) */
      g.lineWidth = 6; g.strokeStyle = "#cbd5e1"; g.beginPath(); g.moveTo(cx, cy - 6); g.lineTo(cx, cy - half); g.moveTo(cx, cy + 6); g.lineTo(cx, cy + half); g.stroke();
      var I = Math.sin(w);
      for (var k = 0; k < 18; k++) {
        var yy = (k / 17) * 2 - 1, amp = Math.cos(yy * Math.PI / 2), y = cy + yy * half + I * amp * 10;
        g.fillStyle = "rgba(250,204,21," + (0.3 + 0.7 * amp * eff) + ")"; g.beginPath(); g.arc(cx + (k % 2 ? 4 : -4), y, 3, 0, 7); g.fill();
      }
      g.fillStyle = COL.a; g.fillRect(cx - 9, cy - 5, 18, 10);
      /* efficiency gauge */
      var gx = 520, gy = 40; g.fillStyle = mu; g.font = "13px sans-serif"; g.textAlign = "left";
      g.fillText("ما يُشع فعلاً", gx, gy); g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(gx, gy + 8, 200, 14); g.fillStyle = eff > 0.8 ? COL.c : eff > 0.4 ? COL.a : COL.f; g.fillRect(gx, gy + 8, 200 * eff, 14);
      g.fillStyle = mu; g.fillText("يرتد إلى المرسل", gx, gy + 50); g.fillStyle = "rgba(148,163,184,.25)"; g.fillRect(gx, gy + 58, 200, 14); g.fillStyle = COL.f; g.fillRect(gx, gy + 58, 200 * (1 - eff), 14);
      g.fillStyle = tx; g.fillText("الطول المناسب لـ " + f + " MHz: " + fx(300 / f / 2 * 95, 0) + " cm", gx, gy + 100);
      g.fillText("تردد هذا الهوائي الطبيعي: " + fx(f0, 0) + " MHz", gx, gy + 122);
      g.fillStyle = mu; g.fillText("الموجة أقوى عمودياً على الهوائي،", gx, gy + 240); g.fillText("وتكاد تنعدم على امتداده.", gx, gy + 260);
      info.innerHTML = eff > 0.9 ? "✅ الطول قريب من نصف طول الموجة: الهوائي في <b>رنين</b>، فيُشع معظم الطاقة." : "⚠ الطول لا يناسب هذا التردد: جزء كبير من الطاقة يرتد إلى المرسل بدل أن يُشع.";
      if (eff > 0.95) S.txRes = 1;
    } else {
      /* incoming plane waves of four frequencies from the right */
      var bars = SIG.map(function (s) { return resp(s[0], f0); });
      for (var i = 0; i < 4; i++) {
        var lam = 300 / SIG[i][0] * 40; g.strokeStyle = SIG[i][2]; g.globalAlpha = 0.25 + 0.5 * bars[i]; g.lineWidth = 2; g.beginPath();
        for (var x = 200; x < 480; x += 3) { var y = 50 + i * 60 + 14 * Math.sin(2 * Math.PI * (x / lam + t * 1.4)); if (x === 200) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke(); g.globalAlpha = 1; g.fillStyle = SIG[i][2]; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText(SIG[i][1], 400, 40 + i * 60);
      }
      g.lineWidth = 6; g.strokeStyle = "#cbd5e1"; g.beginPath(); g.moveTo(cx, cy - half); g.lineTo(cx, cy + half); g.stroke();
      var tot = bars.reduce(function (a, b) { return a + b; }, 0), sum = 0;
      for (k = 0; k < 4; k++) sum += bars[k] * Math.sin(2 * Math.PI * (SIG[k][0] / 150) * t * 0.6 + k);
      g.fillStyle = "rgba(250,204,21,.8)"; g.fillRect(cx - 8, cy - 4 + sum * 6, 16, 8);
      var bx = 520; g.font = "13px sans-serif"; g.fillStyle = mu; g.fillText("الجهد الذي يولّده كل إشارة في الهوائي", bx, 30);
      SIG.forEach(function (s, i) { var y = 50 + i * 48; g.fillStyle = mu; g.fillText(s[1], bx, y); g.fillStyle = "rgba(148,163,184,.2)"; g.fillRect(bx, y + 6, 200, 14); g.fillStyle = s[2]; g.fillRect(bx, y + 6, 200 * bars[i], 14); });
      g.fillStyle = tx; g.fillText("تردد الرنين: " + fx(f0, 0) + " MHz", bx, 260);
      var best = bars.indexOf(Math.max.apply(null, bars));
      info.innerHTML = "الهوائي يلتقط <b>كل</b> الإشارات معاً في سلك واحد، لكن بقوى مختلفة: أقواها القريبة من تردد رنينه. الإشارات الأخرى لا تختفي، ولهذا نحتاج <b>الفلتر</b> بعده.";
      if (best === 1 && bars[1] > 0.95) S.rx433 = 1; if (best === 2 && bars[2] > 0.95) S.rx900 = 1;
    }
    U.emit("vis_antenna", S);
  });
};

/* ================================================================ 61: the air around you */
L.vis_air = function (host) {
  U.lab(host, "الهواء من حولك: كل الإشارات في سلك واحد");
  el("p", "note", "شغّل المصادر من حولك. الهوائي يرى مجموعها فقط: موجة واحدة متشابكة. ثم حرّك «الضبط» لتختار تردداً، فيفصله الفلتر عن الباقي.", host);
  var SRC = [["📻", "إذاعة FM", 98e6, 1.0, COL.e], ["📞", "قبضة لاسلكية", 160e6, 0.5, COL.g], ["📱", "برج هاتف GSM", 935e6, 0.8, COL.b], ["🛰", "GPS", 1575e6, 0.15, COL.d], ["🏠", "واي فاي", 2437e6, 0.7, COL.a], ["🎧", "بلوتوث", 2402e6, 0.35, COL.c], ["📶", "4G", 1800e6, 0.6, "#60a5fa"], ["🍲", "ميكروويف", 2450e6, 0.4, COL.f]];
  var on = SRC.map(function (s, i) { return i < 3; }), S = {};
  var row = el("div", "vz-chips", null, host);
  SRC.forEach(function (s, i) { var b = btn(row, s[0] + " " + s[1], on[i] ? "btn on" : "btn"); b.onclick = function () { on[i] = !on[i]; b.className = on[i] ? "btn on" : "btn"; }; });
  var ct = U.controls(host, [{ id: "tune", label: "الضبط: التردد الذي تريد سماعه", min: 0, max: 1000, value: 60, fmt: function (v) { return fmtHz(tf(v)); } }]);
  function tf(v) { return 80e6 * Math.pow(10, v / 1000 * Math.log10(3e9 / 80e6)); }
  var c = cv(host, 760, 360), info = el("div", "fll-msg", "", host);
  loop(host, function (t) {
    var g = c.getContext("2d"), W = 760, H = 360, tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, W, H);
    var tune = tf(ct.v("tune")), N = on.filter(Boolean).length;
    /* sources around the antenna, sending ripples */
    var ax = 110, ay = 120;
    SRC.forEach(function (s, i) {
      var ang = -Math.PI / 2 + i / SRC.length * 2 * Math.PI, x = ax + 85 * Math.cos(ang), y = ay + 85 * Math.sin(ang);
      g.globalAlpha = on[i] ? 1 : 0.25; g.font = "18px sans-serif"; g.textAlign = "center"; g.fillText(s[0], x, y + 6);
      if (on[i]) { for (var k = 0; k < 3; k++) { var rr = (t * 30 + k * 18 + i * 7) % 54; g.strokeStyle = s[4]; g.globalAlpha = 0.6 * (1 - rr / 54); g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke(); } }
      g.globalAlpha = 1;
    });
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, ay - 28); g.lineTo(ax, ay + 28); g.stroke(); g.lineWidth = 1;
    /* the voltage on the antenna: the sum of everything */
    var x0 = 240, w = 500, y0 = 70; g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("الجهد على الهوائي = مجموع كل الإشارات", x0, 22);
    g.strokeStyle = tx; g.lineWidth = 1.5; g.beginPath();
    for (var px = 0; px <= w; px += 2) {
      var v = 0, tt = px / w + t * 0.15;
      SRC.forEach(function (s, i) { if (on[i]) v += s[3] * Math.sin(2 * Math.PI * tt * (8 + Math.log(s[2] / 8e7) * 22) + i * 1.7); });
      var yy = y0 - v * 14; if (px) g.lineTo(x0 + px, yy); else g.moveTo(x0 + px, yy);
    }
    g.stroke();
    /* the spectrum: separate peaks */
    var sy = 290, sh = 110, lo = Math.log10(80e6), hi = Math.log10(3e9), X = function (f) { return x0 + (Math.log10(f) - lo) / (hi - lo) * w; };
    g.fillStyle = mu; g.fillText("الطيف: الجهاز يحلل المجموع إلى ترددات (تحويل فورييه)", x0, sy - sh - 10);
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(x0, sy); g.lineTo(x0 + w, sy); g.stroke();
    [1e8, 3e8, 1e9, 2.5e9].forEach(function (f) { g.fillStyle = mu; g.textAlign = "center"; g.fillText(fmtHz(f), X(f), sy + 14); });
    var r = rnd(Math.floor(t * 8)); g.strokeStyle = "rgba(148,163,184,.5)"; g.beginPath(); for (px = 0; px <= w; px += 3) { var yN = sy - 4 - r() * 5; if (px) g.lineTo(x0 + px, yN); else g.moveTo(x0 + px, yN); } g.stroke();
    var picked = -1;
    SRC.forEach(function (s, i) { if (!on[i]) return; var x = X(s[2]), h = s[3] * sh * 0.85; g.fillStyle = s[4]; g.globalAlpha = 0.85; g.fillRect(x - 3, sy - h, 6, h); g.globalAlpha = 1; g.textAlign = "center"; g.font = "15px sans-serif"; g.fillText(s[0], x, sy - h - 4); g.font = "12px sans-serif"; if (Math.abs(Math.log10(s[2] / tune)) < 0.012) picked = i; });
    var fxp = X(tune); g.fillStyle = "rgba(52,211,153,.15)"; g.fillRect(fxp - 8, sy - sh - 2, 16, sh + 2); g.strokeStyle = COL.c; g.strokeRect(fxp - 8, sy - sh - 2, 16, sh + 2);
    /* the extracted signal */
    g.fillStyle = mu; g.textAlign = "left"; g.fillText("بعد الفلتر", x0, 132);
    g.strokeStyle = picked >= 0 ? SRC[picked][4] : "rgba(148,163,184,.5)"; g.lineWidth = 2; g.beginPath();
    for (px = 0; px <= w; px += 2) { var s2 = picked >= 0 ? SRC[picked][3] * Math.sin(2 * Math.PI * (px / w + t * 0.15) * 14) : (rnd(px + Math.floor(t * 30))() - 0.5) * 0.15; var y2 = 150 - s2 * 14; if (px) g.lineTo(x0 + px, y2); else g.moveTo(x0 + px, y2); }
    g.stroke(); g.lineWidth = 1;
    info.innerHTML = "المصادر الشغالة: <b>" + N + "</b> · الضبط على <b>" + fmtHz(tune) + "</b> · " + (picked >= 0 ? "الفلتر عزل <b>" + SRC[picked][1] + "</b> عن كل ما حوله." : "لا إشارة هنا: لا يخرج من الفلتر إلا ضجيج خفيف.");
    if (N >= 6) S.many = 1; if (picked === 4 && N >= 4) S.wifi = 1; if (picked === 3) S.gps = 1;
    U.emit("vis_air", S);
  });
};

/* ================================================================ 62: frequencies compared */
L.vis_waves = function (host) {
  U.lab(host, "الترددات جنباً إلى جنب: الطول والسلوك والاستعمال");
  el("p", "note", "حرّك التردد من " + B("3 MHz") + " إلى " + B("30 GHz") + ". ترى طول الموجة الحقيقي مقارنة بأشياء تعرفها، وكيف يتغير سلوكها.", host);
  var S = { picks: {} };
  var ct = U.controls(host, [{ id: "f", label: "التردد", min: 0, max: 1000, value: 500, fmt: function (v) { return fmtHz(ff(v)); } }], function () {});
  function ff(v) { return 3e6 * Math.pow(10, v / 1000 * 4); }
  var c = cv(host, 760, 330), info = el("div", "fll-msg", "", host);
  function band(f) { return f < 30e6 ? ["HF", "موجات قصيرة"] : f < 300e6 ? ["VHF", "عالية جداً"] : f < 3e9 ? ["UHF", "فوق العالية"] : f < 30e9 ? ["SHF", "فائقة العلو"] : ["EHF", "ميليمترية"]; }
  function uses(f) { return f < 30e6 ? "اتصالات بعيدة عبر الأيونوسفير، إذاعات دولية، هواة، سفن" : f < 88e6 ? "قبضات منخفضة، تلفزيون قديم" : f < 110e6 ? "إذاعة FM" : f < 300e6 ? "طيران، قبضات VHF، أقمار طقس" : f < 1e9 ? "قبضات UHF، حساسات 433/868، GSM 900، تلفزيون رقمي" : f < 3e9 ? "GPS، 4G، واي فاي 2.4، بلوتوث، أقمار" : f < 10e9 ? "واي فاي 5 GHz، فيديو الدرونات 5.8، 5G، رادارات" : "وصلات ميكروويف، أقمار Ku و Ka، رادارات دقيقة"; }
  var OBJ = [[30, "🚌 حافلة"], [1.7, "🧍 إنسان"], [0.3, "📏 مسطرة"], [0.12, "📱 هاتف"], [0.025, "🪙 قطعة نقدية"]];
  loop(host, function (t) {
    var f = ff(ct.v("f")), lam = 3e8 / f, g = c.getContext("2d"), W = 760, tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, W, 330);
    var b = band(f), lf = Math.log10(f);
    /* scale: show 3 wavelengths across 600 px, with the reference object for size */
    var ref = OBJ.reduce(function (best, o) { return Math.abs(Math.log10(o[0] / lam)) < Math.abs(Math.log10(best[0] / lam)) ? o : best; }), span = Math.max(lam * 3, ref[0] * 1.3), pxm = 600 / span;
    g.strokeStyle = COL.b; g.lineWidth = 3; g.beginPath();
    for (var x = 0; x <= 600; x += 2) { var y = 80 + 34 * Math.sin(2 * Math.PI * (x / pxm / lam) - t * 3); if (x) g.lineTo(80 + x, y); else g.moveTo(80 + x, y); }
    g.stroke(); g.lineWidth = 1;
    var lpx = lam * pxm; g.strokeStyle = COL.a; g.beginPath(); g.moveTo(80, 132); g.lineTo(80 + lpx, 132); g.moveTo(80, 126); g.lineTo(80, 138); g.moveTo(80 + lpx, 126); g.lineTo(80 + lpx, 138); g.stroke();
    g.fillStyle = COL.a; g.font = "13px sans-serif"; g.textAlign = "center"; g.fillText("λ = " + fmtLen(lam), 80 + Math.min(lpx, 600) / 2, 152);
    g.fillStyle = "rgba(148,163,184,.35)"; g.fillRect(80, 170, ref[0] * pxm, 8); g.fillStyle = mu; g.textAlign = "left"; g.fillText(ref[1] + " ≈ " + fmtLen(ref[0]), 80, 196);
    g.fillStyle = tx; g.font = "bold 15px sans-serif"; g.fillText(fmtHz(f) + "  ·  " + b[0], 80, 26); g.font = "13px sans-serif"; g.fillStyle = mu; g.fillText(b[1], 80 + g.measureText(fmtHz(f) + "  ·  " + b[0]).width + 60, 26);
    /* behaviour bars */
    var props = [["المدى فوق الأرض بلا خط نظر", clamp((8.5 - lf) / 2.2, 0.03, 1)], ["اختراق الجدران والمباني", clamp((10.6 - lf) / 2.4, 0.03, 1)], ["الالتفاف حول العوائق", clamp((9.3 - lf) / 2.5, 0.03, 1)], ["العرض المتاح للبيانات", clamp((lf - 6.4) / 3.6, 0.03, 1)], ["صغر الهوائي", clamp((lf - 6.5) / 3.5, 0.03, 1)], ["التأثر بالمطر", clamp((lf - 9.7) / 0.9, 0, 1)]];
    props.forEach(function (p, i) { var y = 220 + (i % 3) * 34, x0 = i < 3 ? 80 : 420; g.fillStyle = mu; g.textAlign = "left"; g.fillText(p[0], x0, y); g.fillStyle = "rgba(148,163,184,.2)"; g.fillRect(x0, y + 6, 240, 10); g.fillStyle = i === 5 ? COL.f : COL.c; g.fillRect(x0, y + 6, 240 * p[1], 10); });
    info.innerHTML = "<b>استعمالات هذه المنطقة:</b> " + uses(f) + "<br>هوائي نصف موجة لهذا التردد طوله نحو <b>" + B(fmtLen(lam / 2 * 0.95)) + "</b>.";
    S.picks[b[0]] = 1; S.nb = Object.keys(S.picks).length; U.emit("vis_waves", S);
  });
};

/* ================================================================ 62b: choose the frequency for a system */
L.vis_pickfreq = function (host) {
  U.lab(host, "اختر التردد لمنظومتك");
  el("p", "note", "لكل منظومة متطلبات. اختر الحزمة الأنسب، ثم اقرأ لماذا.", host);
  var BANDS = [["hf", "HF 3–30 MHz"], ["vhf", "VHF 30–300 MHz"], ["sub", "UHF تحت 1 GHz"], ["l", "1–3 GHz"], ["c", "3–10 GHz"], ["ka", "فوق 10 GHz"]];
  var Q = [
    ["سفينة في عرض البحر تريد الاتصال بالساحل على بعد 1500 km، بلا أقمار صناعية، وبسرعة بيانات منخفضة.", "hf", "HF ينعكس عن طبقة الأيونوسفير فيعود إلى الأرض بعيداً جداً. الثمن: عرض ضيق وسرعة منخفضة، وجودة تتغير بين الليل والنهار."],
    ["حساس مياه داخل غرفة تحت الأرض يرسل قراءة كل ساعة إلى بوابة على بعد 3 km، ببطارية لسنوات.", "sub", "تحت 1 GHz (مثل 433 أو 868 MHz) يخترق الجدران ويلتف حول العوائق جيداً، والهوائي ما زال صغيراً، والبيانات القليلة لا تحتاج عرضاً كبيراً."],
    ["فيديو عالي الدقة من درون على بعد 1 km مع خط نظر مفتوح.", "c", "الفيديو يحتاج عرضاً كبيراً (عشرات MHz)، وهو متوفر في 5.8 GHz. خط النظر موجود، فلا مشكلة في ضعف الاختراق."],
    ["قبضات لفرق إنقاذ في منطقة جبلية ومبانٍ متفرقة، مدى بضعة كيلومترات.", "vhf", "VHF يلتف حول التلال والمباني أفضل من الترددات الأعلى، والصوت لا يحتاج عرضاً كبيراً."],
    ["وصلة إنترنت سريعة جداً بين برجين بينهما 10 km وخط نظر واضح، بهوائيات صحنية.", "ka", "الترددات العالية جداً تتيح عروضاً هائلة وهوائيات ضيقة الشعاع. عيبها التأثر بالمطر، فتُترك هوامش أكبر."],
    ["نظام تحديد مواقع من الأقمار الصناعية يصل إلى أي هاتف على الأرض.", "l", "حزمة L (نحو 1.2–1.6 GHz) تعبر الغلاف الجوي بسهولة، وهوائيها صغير يدخل الهاتف، وتأثرها بالمطر ضعيف."]];
  var S = { ok: 0 }, box = el("div", "vh-list", null, host);
  Q.forEach(function (q, i) {
    var row = el("div", "vh-row", "<b>" + (i + 1) + ". " + q[0] + '</b><div class="seg vh-seg"></div><div class="vh-why muted"></div>', box), seg = row.querySelector(".vh-seg"), why = row.querySelector(".vh-why"), got = false;
    BANDS.forEach(function (b) {
      var x = btn(seg, b[1]); x.dir = "ltr";
      x.onclick = function () {
        if (got) return;
        if (b[0] === q[1]) { got = true; x.classList.add("on"); row.classList.add("ok"); why.textContent = q[2]; S.ok++; U.emit("vis_pickfreq", S); }
        else { x.classList.add("bad"); why.textContent = "فكّر: كم يجب أن تبعد الإشارة؟ هل هناك جدران أو جبال؟ كم بيانات تحتاج؟ وما حجم الهوائي المقبول؟"; }
      };
    });
  });
};

/* ================================================================ 63: putting data on a wave */
function axes(g, x, y, w, h) { g.strokeStyle = "rgba(148,163,184,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke(); }
L.vis_mod = function (host) {
  U.lab(host, "كيف تركب البيانات على الموجة");
  el("p", "note", "اختر طريقة التعديل وراقب كيف تغيّر البتات شكل الموجة. كل «رمز» يحمل بتاً واحداً أو أكثر.", host);
  var SCH = { ask: ["ASK", 1, "السعة"], fsk: ["FSK", 1, "التردد"], bpsk: ["BPSK", 1, "الطور"], qpsk: ["QPSK", 2, "الطور (4 قيم)"], qam: ["16-QAM", 4, "السعة والطور معاً"] }, C = { s: "ask" }, S = { seen: { ask: 1 }, n: 1 };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["ask", "ASK"], ["fsk", "FSK"], ["bpsk", "BPSK"], ["qpsk", "QPSK"], ["qam", "16-QAM"]], "ask", function (v) { C.s = v; S.seen[v] = 1; S.n = Object.keys(S.seen).length; U.emit("vis_mod", S); }, "s");
  var ct = U.controls(host, [{ id: "rs", label: "سرعة الرموز", min: 1, max: 10, value: 3, fmt: function (v) { return v + " kBd"; } }]);
  var c = cv(host, 760, 330), info = el("div", "fll-msg", "", host), r = rnd(9), bits = []; for (var i = 0; i < 64; i++) bits.push(r() > 0.5 ? 1 : 0);
  function sym(k, n) { var v = 0; for (var j = 0; j < n; j++) v = v * 2 + bits[(k * n + j) % 64]; return v; }
  function iq(s, n) {
    if (C.s === "ask") return [s ? 1 : 0.25, 0]; if (C.s === "bpsk" || C.s === "fsk") return [s ? 1 : -1, 0];
    if (C.s === "qpsk") return [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]][s];
    var lv = [-1, -1 / 3, 1 / 3, 1]; return [lv[s & 3] * 0.9, lv[s >> 2] * 0.9];
  }
  loop(host, function (t) {
    var g = c.getContext("2d"), W = 760, mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"), sc = SCH[C.s], n = sc[1], N = 8; g.clearRect(0, 0, W, 330);
    var off = Math.floor(t * 0.8) % 8, x0 = 20, w = 520, sw = w / N;
    for (var k = 0; k < N; k++) {
      var s = sym(k + off, n), b = ""; for (var j = 0; j < n; j++) b += bits[((k + off) * n + j) % 64];
      g.fillStyle = k % 2 ? "rgba(148,163,184,.07)" : "rgba(148,163,184,.13)"; g.fillRect(x0 + k * sw, 20, sw, 200);
      g.fillStyle = COL.a; g.font = "bold 13px monospace"; g.textAlign = "center"; g.fillText(b, x0 + k * sw + sw / 2, 38);
    }
    axes(g, x0, 60, w, 140); g.strokeStyle = COL.b; g.lineWidth = 2; g.beginPath();
    for (var px = 0; px <= w; px++) {
      var kk = Math.min(N - 1, Math.floor(px / sw)), s2 = sym(kk + off, n), p = iq(s2, n), ph = 2 * Math.PI * px / sw * 3, y;
      if (C.s === "fsk") y = Math.sin(2 * Math.PI * px / sw * (s2 ? 4 : 2));
      else y = p[0] * Math.cos(ph) - p[1] * Math.sin(ph);
      y = 130 - y * 55; if (px) g.lineTo(x0 + px, y); else g.moveTo(x0 + px, y);
    }
    g.stroke(); g.lineWidth = 1;
    /* constellation */
    var cx = 650, cy = 120; g.strokeStyle = "rgba(148,163,184,.35)"; g.beginPath(); g.moveTo(cx - 80, cy); g.lineTo(cx + 80, cy); g.moveTo(cx, cy - 80); g.lineTo(cx, cy + 80); g.stroke();
    var M = Math.pow(2, n), cur = sym(off + Math.floor((t * 0.8 % 1) * N), n);
    if (C.s === "fsk") { [[-40, 0], [40, 0]].forEach(function (q, i) { g.fillStyle = i === cur ? COL.a : COL.b; g.beginPath(); g.arc(cx + q[0], cy + 60, 7, 0, 7); g.fill(); g.fillStyle = mu; g.font = "11px sans-serif"; g.fillText(i ? "f2 → 1" : "f1 → 0", cx + q[0], cy + 84); }); }
    else for (var m = 0; m < M; m++) { var q = iq(m, n); g.fillStyle = m === cur ? COL.a : COL.b; g.beginPath(); g.arc(cx + q[0] * 70, cy - q[1] * 70, m === cur ? 7 : 5, 0, 7); g.fill(); }
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("كل نقطة = رمز", cx, 222);
    /* spectrum width */
    var rs = ct.v("rs"), bw = rs * 1.35 * (C.s === "fsk" ? 1.6 : 1), y0 = 300; g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(20, y0); g.lineTo(740, y0); g.stroke();
    g.fillStyle = "rgba(56,189,248,.5)"; g.beginPath(); var half = bw * 22; g.moveTo(380 - half - 10, y0); g.lineTo(380 - half, y0 - 40); g.lineTo(380 + half, y0 - 40); g.lineTo(380 + half + 10, y0); g.fill();
    g.fillStyle = tx; g.fillText("العرض المشغول ≈ " + fx(bw, 1) + " kHz", 380, y0 - 48);
    info.innerHTML = "<b>" + B(sc[0]) + "</b>: تتغير " + sc[2] + " · كل رمز يحمل <b>" + n + "</b> " + (n === 1 ? "بت" : "بتات") + " · السرعة = " + B(rs + " kBd × " + n + " = " + rs * n + " kbps") +
      (n >= 4 ? "<br>نقاط أكثر = بيانات أكثر في العرض نفسه، لكن النقاط تتقارب فتحتاج إشارة أنظف من الضجيج." : "");
  });
};

/* ================================================================ 63b: Shannon */
L.vis_shannon = function (host) {
  U.lab(host, "لماذا العرض الأكبر ينقل بيانات أكثر، وما الذي يحدّه؟");
  el("p", "note", "غيّر عرض الحزمة واستطاعة الإشارة المستقبلة. الخط يبين أقصى سرعة ممكنة نظرياً (حد شانون). لاحظ أن العرض الأكبر يُدخل ضجيجاً أكثر أيضاً.", host);
  var S = {}, ct = U.controls(host, [
    { id: "b", label: "عرض الحزمة", min: 0, max: 100, value: 40, fmt: function (v) { return fmtHz(bw(v)); } },
    { id: "p", label: "الإشارة المستقبلة", min: -120, max: -50, value: -90, fmt: function (v) { return v + " dBm"; } }], calc);
  function bw(v) { return 1e3 * Math.pow(10, v / 100 * 5); }
  var c = cv(host, 760, 300), info = el("div", "fll-msg", "", host);
  function cap(B0, P) { var N = -174 + 10 * Math.log10(B0) + 5, snr = Math.pow(10, (P - N) / 10); return [B0 * Math.log2(1 + snr), P - N, N]; }
  function fmtR(r) { return r >= 1e6 ? fx(r / 1e6, 1) + " Mbps" : r >= 1e3 ? fx(r / 1e3, 1) + " kbps" : fx(r, 0) + " bps"; }
  function calc() {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"), B0 = bw(ct.v("b")), P = ct.v("p"), cur = cap(B0, P); g.clearRect(0, 0, 760, 300);
    var x0 = 60, w = 660, y0 = 260, h = 230, mx = 0, pts = [];
    for (var i = 0; i <= 100; i++) { var cc = cap(bw(i), P)[0]; pts.push(cc); mx = Math.max(mx, cc); }
    mx = Math.max(mx, 1);
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + w, y0); g.moveTo(x0, y0); g.lineTo(x0, y0 - h); g.stroke();
    g.strokeStyle = COL.c; g.lineWidth = 2.5; g.beginPath(); pts.forEach(function (v, i) { var x = x0 + i / 100 * w, y = y0 - v / mx * h; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); g.lineWidth = 1;
    var xm = x0 + ct.v("b") / 100 * w, ym = y0 - cur[0] / mx * h; g.fillStyle = COL.a; g.beginPath(); g.arc(xm, ym, 7, 0, 7); g.fill();
    g.fillStyle = tx; g.font = "13px sans-serif"; g.textAlign = "center"; g.fillText(fmtR(cur[0]), xm, ym - 12);
    g.fillStyle = mu; g.font = "11px sans-serif"; [0, 20, 40, 60, 80, 100].forEach(function (v) { g.fillText(fmtHz(bw(v)), x0 + v / 100 * w, y0 + 16); });
    g.textAlign = "left"; g.fillText("أقصى سرعة", x0 + 6, y0 - h + 4);
    var sat = cur[1] < 0;
    info.innerHTML = "الضجيج في هذا العرض: " + B(fx(cur[2]) + " dBm") + " · الإشارة فوقه بـ " + B(fx(cur[1]) + " dB") + " · أقصى سرعة: <b>" + B(fmtR(cur[0])) + "</b><br>" +
      (sat ? "⚠ الإشارة صارت تحت الضجيج: توسيع العرض بعد الآن يعطي زيادة صغيرة فقط، لأن الضجيج يكبر معه." : "العرض الأكبر يعني رموزاً أكثر في الثانية. وما دامت الإشارة فوق الضجيج بهامش جيد، تزيد السرعة تقريباً بنسبة العرض.");
    if (cur[0] > 1e7) S.fast = 1; if (sat && ct.v("b") > 80) S.sat = 1; U.emit("vis_shannon", S);
  }
  calc();
};

/* ================================================================ 64: power and distance */
L.vis_power = function (host) {
  U.lab(host, "الاستطاعة والمسافة: لماذا تضعف الإشارة، وكيف تصل أبعد؟");
  el("p", "note", "الطاقة تنتشر على سطح كرة تكبر مع المسافة. المربع الصغير هو هوائي الاستقبال: كلما ابتعد التقط جزءاً أصغر. جرّب الاستطاعة، وربح الهوائي، والمسافة.", host);
  var S = {}, ct = U.controls(host, [
    { id: "p", label: "استطاعة المرسل", min: -10, max: 50, value: 20, fmt: function (v) { return v + " dBm (" + mw(v) + ")"; } },
    { id: "g", label: "ربح هوائي الإرسال", min: 0, max: 30, value: 2, fmt: function (v) { return v + " dBi"; } },
    { id: "d", label: "المسافة", min: 0, max: 100, value: 40, fmt: function (v) { return fmtLen(dd(v)); } }]);
  function mw(v) { var w = Math.pow(10, v / 10) / 1000; return w >= 1 ? fx(w, w >= 10 ? 0 : 1) + " W" : fx(w * 1000, w * 1000 >= 10 ? 0 : 1) + " mW"; }
  function dd(v) { return 100 * Math.pow(10, v / 100 * 3); }
  var c = cv(host, 760, 320), info = el("div", "fll-msg", "", host);
  loop(host, function (t) {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 320);
    var P = ct.v("p"), G = ct.v("g"), d = dd(ct.v("d")), f = 868, fspl = 20 * Math.log10(d / 1000) + 20 * Math.log10(f) + 32.44, eirp = P + G, prx = eirp + 2 - fspl, sens = -120, margin = prx - sens;
    var bw = clamp(180 / Math.pow(10, G / 20), 6, 180) * Math.PI / 180, x0 = 60, y0 = 160;
    for (var k = 0; k < 7; k++) {
      var rr = (t * 60 + k * 70) % 490 + 10, a = 0.6 * (1 - rr / 500);
      g.strokeStyle = "rgba(56,189,248," + a + ")"; g.lineWidth = 2; g.beginPath(); g.arc(x0, y0, rr, -bw / 2, bw / 2); g.stroke();
    }
    g.lineWidth = 1; g.fillStyle = COL.a; g.beginPath(); g.arc(x0, y0, 9, 0, 7); g.fill();
    var rx = x0 + 60 + ct.v("d") * 4.2; g.fillStyle = margin > 10 ? COL.c : margin > 0 ? COL.a : COL.f; g.fillRect(rx - 7, y0 - 7, 14, 14);
    [1, 2, 3].forEach(function (m) { var rr = 100 * m; g.strokeStyle = "rgba(148,163,184,.25)"; g.setLineDash([3, 4]); g.beginPath(); g.arc(x0, y0, rr, -bw / 2, bw / 2); g.stroke(); g.setLineDash([]); g.fillStyle = mu; g.font = "11px sans-serif"; g.textAlign = "center"; g.fillText("×" + m + " ← ÷" + m * m, x0 + rr, y0 + Math.min(150, rr * Math.sin(bw / 2) + 14)); });
    var bx = 540; g.textAlign = "left"; g.font = "13px sans-serif";
    var rows = [["المرسل", P + " dBm"], ["+ ربح الهوائي", G + " dBi"], ["= الاستطاعة الفعالة EIRP", eirp + " dBm"], ["− خسارة المسافة", fx(fspl) + " dB"], ["+ هوائي الاستقبال", "2 dBi"], ["= تصل", fx(prx) + " dBm"], ["حساسية المستقبل", sens + " dBm"], ["الهامش", fx(margin) + " dB"]];
    rows.forEach(function (r, i) { var y = 30 + i * 30; g.fillStyle = i === 7 ? (margin > 10 ? COL.c : margin > 0 ? COL.a : COL.f) : i === 2 || i === 5 ? tx : mu; g.fillText(r[0], bx, y); g.fillText(r[1], bx + 70, y + 14); });
    info.innerHTML = "ضاعفت المسافة؟ تنقص الإشارة 4 مرات (" + B("−6 dB") + "). المسافة × 10؟ تنقص 100 مرة (" + B("−20 dB") + ").<br>" +
      (margin > 10 ? "✅ الوصلة تعمل بهامش مريح." : margin > 0 ? "⚠ الوصلة على الحافة: أي عائق أو مطر قد يقطعها." : "❌ الإشارة أضعف من حساسية المستقبل.");
    if (d >= 30000 && margin > 10 && P <= 20) S.gain = 1; if (P >= 40) S.big = 1; U.emit("vis_power", S);
  });
};

/* ================================================================ 65: HF and the ionosphere */
L.vis_hf = function (host) {
  U.lab(host, "HF والأيونوسفير: أين تنعكس الموجة، وأين تهبط؟");
  el("p", "note", "اختر التردد وزاوية الإطلاق، ونهاراً أو ليلاً. الارتفاعات مكبّرة حتى تُرى الطبقات. الخط البرتقالي هو موجتك، والخطوط الخافتة زوايا أخرى بالتردد نفسه.", host);
  var C = { tod: "day" }, S = {};
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["day", "☀ نهار"], ["night", "🌙 ليل"]], "day", function (v) { C.tod = v; S[v] = 1; }, "tod");
  var ct = U.controls(host, [{ id: "f", label: "التردد", min: 2, max: 30, step: 0.5, value: 7, fmt: function (v) { return v + " MHz"; } }, { id: "e", label: "زاوية الإطلاق فوق الأفق", min: 2, max: 85, value: 15, fmt: function (v) { return v + "°"; } }]);
  var c = cv(host, 760, 360), info = el("div", "fll-msg", "", host), R = 6371, EX = 4.5;
  function iono() { return C.tod === "day" ? { foF2: 9, hF2: 300, foE: 3.2, hE: 110, D: true } : { foF2: 5, hF2: 350, foE: 0.6, hE: 110, D: false }; }
  function trace(f, e) {
    var io = iono(), er = e * Math.PI / 180, out = { e: e };
    if (io.D && f < 4.5) out.abs = clamp((4.5 - f) / 2.5, 0, 1);
    var layers = [[io.foE, io.hE, "E"], [io.foF2, io.hF2, "F2"]];
    for (var i = 0; i < 2; i++) {
      var h = layers[i][1], si = R * Math.cos(er) / (R + h), inc = Math.asin(si), muf = layers[i][0] / Math.cos(inc);
      if (f <= muf) { out.h = h; out.layer = layers[i][2]; out.phi = Math.acos(si) - er; out.dist = 2 * R * out.phi; out.muf = muf; return out; }
      out.mufF2 = muf;
    }
    out.esc = true; return out;
  }
  function P(phi, h, cx, cy, s, a0) { var r = (R + h * EX) * s, a = phi - a0; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }
  loop(host, function (t) {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 360);
    var s = 0.155, a0 = 0.32, cx = 380, cy = 335 + R * s * Math.cos(a0), io = iono(), f = ct.v("f"), e = ct.v("e");
    /* sky and layers */
    function band(h1, h2, col) { g.fillStyle = col; g.beginPath(); for (var a = -0.05; a <= 0.7; a += 0.01) { var p = P(a, h1, cx, cy, s, a0); if (a === -0.05) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); } for (a = 0.7; a >= -0.05; a -= 0.01) { var q = P(a, h2, cx, cy, s, a0); g.lineTo(q[0], q[1]); } g.fill(); }
    if (io.D) band(60, 90, "rgba(248,113,113,.18)");
    if (io.foE > 1) band(90, 150, "rgba(167,139,250,.18)");
    band(io.hF2 - 60, io.hF2 + 60, C.tod === "day" ? "rgba(56,189,248,.22)" : "rgba(56,189,248,.14)");
    g.fillStyle = mu; g.font = "11px sans-serif"; g.textAlign = "left";
    var lp = function (h, txt) { var p = P(0.63, h, cx, cy, s, a0); g.fillText(txt, p[0] - 120, p[1] + 4); };
    if (io.D) lp(75, "D · 60–90 km"); if (io.foE > 1) lp(120, "E · 90–150 km"); lp(io.hF2, "F2 · ~" + io.hF2 + " km");
    /* earth */
    g.fillStyle = "rgba(52,211,153,.25)"; g.beginPath(); g.arc(cx, cy, R * s, 0, 7); g.fill(); g.strokeStyle = "rgba(52,211,153,.7)"; g.stroke();
    var tp = P(0, 0, cx, cy, s, a0); g.fillStyle = COL.a; g.beginPath(); g.arc(tp[0], tp[1] - 4, 5, 0, 7); g.fill();
    /* fan of other angles */
    var skip = null;
    for (var ee = 3; ee <= 85; ee += 6) {
      var tr = trace(f, ee); g.strokeStyle = "rgba(148,163,184,.22)"; g.beginPath(); g.moveTo(tp[0], tp[1]);
      if (tr.esc) { var top = R * Math.cos(ee * Math.PI / 180) / (R + 600), ph = Math.acos(top) - ee * Math.PI / 180, q = P(ph, 600, cx, cy, s, a0); g.lineTo(q[0], q[1]); }
      else { var m = P(tr.phi, tr.h, cx, cy, s, a0), l = P(2 * tr.phi, 0, cx, cy, s, a0); g.lineTo(m[0], m[1]); g.lineTo(l[0], l[1]); if (!tr.abs && (skip === null || tr.dist < skip)) skip = tr.dist; }
      g.stroke();
    }
    /* the chosen ray: up to 3 hops */
    var tr0 = trace(f, e), er = e * Math.PI / 180, prog = (t * 0.35) % 1.2;
    g.strokeStyle = COL.a; g.lineWidth = 2.5; g.globalAlpha = tr0.abs ? 1 - tr0.abs * 0.85 : 1; g.beginPath(); g.moveTo(tp[0], tp[1]);
    var hops = 0;
    if (tr0.esc) { var top2 = R * Math.cos(er) / (R + 700), ph2 = Math.acos(top2) - er, q2 = P(ph2, 700, cx, cy, s, a0); g.lineTo(q2[0], q2[1]); }
    else { hops = Math.min(3, Math.max(1, Math.floor(0.62 / (2 * tr0.phi)))); for (var hN = 0; hN < hops; hN++) { var m2 = P((2 * hN + 1) * tr0.phi, tr0.h, cx, cy, s, a0), l2 = P((2 * hN + 2) * tr0.phi, 0, cx, cy, s, a0); g.lineTo(m2[0], m2[1]); g.lineTo(l2[0], l2[1]); } }
    g.stroke(); g.lineWidth = 1; g.globalAlpha = 1;
    if (!tr0.esc) { var land = P(2 * tr0.phi, 0, cx, cy, s, a0); g.fillStyle = COL.c; g.beginPath(); g.arc(land[0], land[1] - 3, 6, 0, 7); g.fill(); }
    if (skip) { var s1 = P(0.004, 0, cx, cy, s, a0), s2 = P(skip / R, 0, cx, cy, s, a0); g.strokeStyle = COL.f; g.lineWidth = 4; g.beginPath(); g.moveTo(s1[0], s1[1] + 6); g.lineTo(s2[0], s2[1] + 6); g.stroke(); g.lineWidth = 1; g.fillStyle = COL.f; g.textAlign = "center"; g.fillText("منطقة الصمت", (s1[0] + s2[0]) / 2, (s1[1] + s2[1]) / 2 + 22); }
    var msg;
    if (tr0.esc) msg = "❌ التردد أعلى من أقصى تردد يعكسه الأيونوسفير بهذه الزاوية (" + B("MUF ≈ " + fx(tr0.mufF2) + " MHz") + "): الموجة تخترق الطبقات وتضيع في الفضاء. خفّض التردد أو الزاوية.";
    else msg = "✅ تنعكس عن طبقة <b>" + B(tr0.layer) + "</b> على ارتفاع نحو " + B(tr0.h + " km") + " وتهبط على بعد <b>" + B(fx(tr0.dist, 0) + " km") + "</b> في القفزة الأولى." + (tr0.abs ? "<br>⚠ لكن طبقة D في النهار تمتص الترددات المنخفضة: الإشارة تصل ضعيفة جداً." : "") + (skip ? "<br>بين المرسل و " + B(fx(skip, 0) + " km") + " منطقة صمت لا تهبط فيها موجة منعكسة بهذا التردد." : "");
    info.innerHTML = msg;
    if (!tr0.esc && tr0.dist > 2500 && !tr0.abs) S.far = 1; if (tr0.esc && C.tod === "night") S.escN = 1; if (tr0.abs > 0.5) S.abs = 1; U.emit("vis_hf", S);
    g.fillStyle = tx; g.textAlign = "left"; g.font = "12px sans-serif"; g.fillText(C.tod === "day" ? "نهار: أيونوسفير كثيف، يعكس ترددات أعلى" : "ليل: طبقات D و E تختفي تقريباً، و F2 أضعف وأعلى", 14, 20);
  });
};

/* ================================================================ 66: receiver chain and noise */
L.vis_rxchain = function (host) {
  U.lab(host, "سلسلة الاستقبال: أين تضع المضخم LNA؟");
  el("p", "note", "إشارة ضعيفة تصل إلى الهوائي، ثم تمر بكبل طويل ثم بالجهاز. جرّب ثلاثة ترتيبات وراقب كم ضجيجاً يُضاف عند كل مرحلة.", host);
  var C = { o: "none" }, S = {};
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["none", "بلا LNA"], ["after", "LNA بعد الكبل"], ["mast", "LNA عند الهوائي"]], "none", function (v) { C.o = v; calc(); }, "o");
  var ct = U.controls(host, [{ id: "cl", label: "خسارة الكبل", min: 0, max: 12, step: 0.5, value: 6, fmt: function (v) { return v + " dB"; } }, { id: "nf", label: "رقم ضجيج المضخم", min: 0.3, max: 4, step: 0.1, value: 0.8, fmt: function (v) { return v + " dB"; } }], calc);
  var c = cv(host, 760, 260), info = el("div", "fll-msg", "", host);
  function lin(db) { return Math.pow(10, db / 10); }
  function calc() {
    var cl = ct.v("cl"), st = [];
    var cable = ["الكبل", -cl, cl], lna = ["LNA", 20, ct.v("nf")], rx = ["الجهاز", 30, 8];
    st = C.o === "mast" ? [lna, cable, rx] : C.o === "after" ? [cable, lna, rx] : [cable, rx];
    var F = 0, G = 1, nfs = [];
    st.forEach(function (s, i) { var Fi = lin(s[2]); F += i === 0 ? Fi : (Fi - 1) / G; G *= lin(s[1]); nfs.push(10 * Math.log10(F)); });
    var NF = 10 * Math.log10(F), P = -118, N = -174 + 10 * Math.log10(12.5e3) + NF, snr = P - N;
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 260);
    var blocks = [["📡", "الهوائي", null]].concat(st.map(function (s) { return [s[0] === "LNA" ? "🔼" : s[0] === "الكبل" ? "〰" : "📻", s[0], s]; })), bw = 140, gap = (720 - blocks.length * bw) / (blocks.length - 1);
    blocks.forEach(function (b, i) {
      var x = 20 + i * (bw + gap); g.fillStyle = b[1] === "LNA" ? "rgba(52,211,153,.2)" : "rgba(148,163,184,.12)"; rrect(g, x, 30, bw, 70, 10); g.fill();
      g.fillStyle = tx; g.font = "18px sans-serif"; g.textAlign = "center"; g.fillText(b[0], x + bw / 2, 58); g.font = "12px sans-serif"; g.fillText(b[1], x + bw / 2, 80);
      if (b[2]) { g.fillStyle = mu; g.fillText((b[2][1] >= 0 ? "+" : "") + b[2][1] + " dB · NF " + b[2][2], x + bw / 2, 95); }
      if (i) { g.strokeStyle = "rgba(148,163,184,.5)"; g.beginPath(); g.moveTo(x - gap, 65); g.lineTo(x, 65); g.stroke(); }
      var nf = i ? nfs[i - 1] : 0, hh = clamp(nf * 9, 2, 120); g.fillStyle = COL.f; g.globalAlpha = 0.75; g.fillRect(x + bw / 2 - 18, 240 - hh, 36, hh); g.globalAlpha = 1;
      g.fillStyle = mu; g.fillText(i ? "NF حتى هنا " + fx(nf) + " dB" : "", x + bw / 2, 236 - hh);
    });
    g.fillStyle = mu; g.textAlign = "left"; g.fillText("الضجيج المتراكم", 20, 130);
    info.innerHTML = "رقم الضجيج الكلي: <b>" + B(fx(NF) + " dB") + "</b> · إشارة " + B(P + " dBm") + " فوق الضجيج بـ <b>" + B(fx(snr) + " dB") + "</b> " + (snr > 10 ? "✅" : snr > 3 ? "⚠" : "❌") +
      "<br>" + (C.o === "mast" ? "المضخم الأول يحدد الضجيج تقريباً: بعده تصبح خسارة الكبل شبه غير مؤثرة." : C.o === "after" ? "الكبل قبل المضخم يضيف ضجيجه كاملاً: كل ديسيبل خسارة قبله يُضاف إلى رقم الضجيج." : "بلا مضخم، يُضاف ضجيج الكبل والجهاز كله إلى الإشارة.");
    if (C.o === "mast" && cl >= 6) S.mast = 1; if (NF < 1.5) S.low = 1; S["o_" + C.o] = 1; U.emit("vis_rxchain", S);
  }
  calc();
};

/* ================================================================ 67: filters */
L.vis_filter = function (host) {
  U.lab(host, "الفلتر من الداخل: لماذا يمرر تردداً ويرفض غيره؟");
  el("p", "note", "في فلتر LC تتأرجح الطاقة بين المكثف (حقل كهربائي) والملف (حقل مغناطيسي). يتأرجح بسهولة على تردد واحد فقط: تردد الرنين. غيّر L و C، ثم قارن أنواع الفلاتر.", host);
  var T = { lc: ["LC", 15, "ملف نحاسي ومكثف: رخيص وسهل، لكن حاد قليلاً فقط."], xtal: ["كريستال", 20000, "شريحة كوارتز تهتز ميكانيكياً (كهرضغطية): حادة جداً، لكن على تردد ثابت."], saw: ["SAW", 300, "موجة صوتية على سطح بلورة كهرضغطية بين أصابع معدنية دقيقة: صغير جداً، في كل هاتف."], cav: ["تجويف", 3000, "صندوق معدني مجوّف ترتد فيه الموجة: يتحمل استطاعة عالية، لكنه كبير."], dsp: ["رقمي", 800, "حساب رياضي على العينات بعد المحوّل: مرن جداً، لكنه لا يحمي المضخم من الإشارات القوية."] };
  var C = { t: "lc" }, S = { seen: { lc: 1 }, n: 1 };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["lc", "LC"], ["xtal", "كريستال"], ["saw", "SAW"], ["cav", "تجويف"], ["dsp", "رقمي"]], "lc", function (v) { C.t = v; S.seen[v] = 1; S.n = Object.keys(S.seen).length; }, "t");
  var ct = U.controls(host, [{ id: "L", label: "الملف L", min: 2, max: 100, value: 20, fmt: function (v) { return v + " nH"; } }, { id: "C", label: "المكثف C", min: 1, max: 40, step: 0.5, value: 12, fmt: function (v) { return v + " pF"; } }]);
  var c = cv(host, 760, 320), info = el("div", "fll-msg", "", host);
  var SIGS = [[315, COL.e], [433, COL.a], [470, COL.b], [600, COL.d], [868, COL.c]];
  loop(host, function (t) {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 320);
    var Lh = ct.v("L") * 1e-9, Cf = ct.v("C") * 1e-12, f0 = 1 / (2 * Math.PI * Math.sqrt(Lh * Cf)) / 1e6, ty = T[C.t], Q = ty[1];
    /* tank circuit */
    var ph = t * 3, ec = Math.cos(ph) * Math.cos(ph), x0 = 40, y0 = 40;
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 2; g.strokeRect(x0, y0, 200, 120);
    g.fillStyle = css(host, "--panel", "#0f172a"); g.fillRect(x0 - 12, y0 + 40, 24, 40); g.fillRect(x0 + 188, y0 + 30, 24, 60);
    g.fillStyle = "#cbd5e1"; g.fillRect(x0 - 14, y0 + 52, 28, 4); g.fillRect(x0 - 14, y0 + 64, 28, 4);
    g.fillStyle = "rgba(250,204,21," + ec + ")"; g.fillRect(x0 - 10, y0 + 57, 20, 6);
    for (var k = 0; k < 4; k++) { g.beginPath(); g.arc(x0 + 200, y0 + 38 + k * 15, 7, -Math.PI / 2, Math.PI / 2); g.stroke(); }
    g.strokeStyle = "rgba(56,189,248," + (1 - ec) + ")"; for (k = 1; k <= 3; k++) { g.beginPath(); g.ellipse(x0 + 200, y0 + 60, 10 + k * 9, 28 + k * 6, 0, 0, 7); g.stroke(); }
    g.lineWidth = 1; g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("المكثف C", x0, y0 + 145); g.fillText("الملف L", x0 + 200, y0 + 145);
    g.fillStyle = COL.g; g.fillRect(x0 + 40, y0 + 170, 120 * ec, 8); g.fillStyle = COL.b; g.fillRect(x0 + 40, y0 + 184, 120 * (1 - ec), 8); g.fillStyle = mu; g.textAlign = "left"; g.fillText("طاقة كهربائية", x0 + 165, y0 + 178); g.fillText("طاقة مغناطيسية", x0 + 165, y0 + 192);
    g.fillStyle = tx; g.font = "bold 14px sans-serif"; g.textAlign = "center"; g.fillText("f₀ = 1 / (2π√LC) = " + fx(f0, 1) + " MHz", 140, 280);
    /* response */
    var gx = 330, gw = 410, gy = 240, gh = 200, lo = 250, hi = 950, X = function (f) { return gx + (f - lo) / (hi - lo) * gw; };
    function H(f) { var x = f / f0 - f0 / f; return 1 / Math.sqrt(1 + Q * Q * x * x); }
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + gw, gy); g.stroke();
    g.strokeStyle = COL.c; g.lineWidth = 2; g.beginPath(); for (var px = 0; px <= gw; px++) { var f = lo + px / gw * (hi - lo), y = gy - H(f) * gh; if (px) g.lineTo(gx + px, y); else g.moveTo(gx + px, y); } g.stroke(); g.lineWidth = 1;
    var passed = [];
    SIGS.forEach(function (s) { var h = H(s[0]), x = X(s[0]); g.fillStyle = s[1]; g.globalAlpha = 0.3; g.fillRect(x - 3, gy - gh * 0.9, 6, gh * 0.9); g.globalAlpha = 1; g.fillRect(x - 3, gy - gh * 0.9 * h, 6, gh * 0.9 * h); g.fillStyle = mu; g.font = "11px sans-serif"; g.fillText(s[0], x, gy + 14); if (h > 0.7) passed.push(s[0]); });
    g.fillStyle = mu; g.fillText("MHz", gx + gw - 10, gy + 28); g.textAlign = "left"; g.fillText("ما يمر من كل إشارة", gx, 26);
    var bw3 = f0 / Q;
    info.innerHTML = "<b>" + ty[0] + ":</b> " + ty[2] + "<br>العرض المار ≈ " + B(f0 / Q >= 1 ? fx(bw3, 1) + " MHz" : fx(bw3 * 1000, 1) + " kHz") + " (الحدّة " + B("Q ≈ " + Q) + ") · يمر: " + (passed.length ? B(passed.join("، ") + " MHz") : "لا شيء من الإشارات المعروضة");
    if (C.t === "lc" && Math.abs(f0 - 433) < 6) S.lc433 = 1; if (C.t !== "lc" && passed.length === 1 && passed[0] === 433) S.only433 = 1; U.emit("vis_filter", S);
  });
};

/* ================================================================ 68: frequency hopping */
L.vis_hop = function (host) {
  U.lab(host, "قفز الترددات: كيف يتفق جهازان على القفز، ولماذا لا يتصادمان؟");
  el("p", "note", "زوجان من الأجهزة يقفزان بين 40 قناة. كل زوج يولّد التسلسل نفسه من «بذرة» مشتركة (العنوان والساعة)، فيقفز الطرفان معاً. شغّل الواي فاي، ثم فعّل القفز المتكيف AFH.", host);
  var S = {}, ck = U.checks(host, [{ id: "wifi", label: "شبكة واي فاي تشغل جزءاً من القنوات", value: false }, { id: "afh", label: "قفز متكيف AFH: تجنّب القنوات المشغولة", value: false }, { id: "b", label: "زوج ثانٍ قريب", value: true }]);
  var c = cv(host, 760, 340), info = el("div", "fll-msg", "", host), NCH = 40, COLS = 60, hist = [], slot = 0, stat = { ok: 0, bad: 0 };
  function seq(seed, n) { var x = (seed * 2654435761 + n * 40503) >>> 0; x ^= x >>> 13; x = Math.imul(x, 1274126177) >>> 0; x ^= x >>> 16; return x % NCH; }
  function busy(ch) { return ck.v("wifi") && ch >= 12 && ch < 30; }
  function pick(seed, n) { var ch = seq(seed, n); if (ck.v("afh") && busy(ch)) { var free = []; for (var i = 0; i < NCH; i++) if (!busy(i)) free.push(i); ch = free[seq(seed + 7, n) % free.length]; } return ch; }
  var last = 0;
  loop(host, function (t) {
    if (t - last > 0.12) {
      last = t; slot++;
      var a = pick(0x5A17, slot), b = ck.v("b") ? pick(0x9C03, slot) : -1, aBad = busy(a) || a === b, bBad = b >= 0 && (busy(b) || a === b);
      hist.push([a, b, aBad, bBad]); if (hist.length > COLS) hist.shift();
      if (aBad) stat.bad++; else stat.ok++;
      if (stat.ok + stat.bad > 300) { stat.ok *= 0.5; stat.bad *= 0.5; }
    }
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 340);
    var x0 = 60, y0 = 20, cw = 660 / COLS, chh = 280 / NCH;
    if (ck.v("wifi")) { g.fillStyle = "rgba(248,113,113,.15)"; g.fillRect(x0, y0 + 12 * chh, 660, 18 * chh); g.fillStyle = COL.f; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("واي فاي", x0 + 4, y0 + 21 * chh); }
    hist.forEach(function (h, i) {
      var x = x0 + i * cw;
      g.fillStyle = h[2] ? COL.f : COL.a; g.fillRect(x + 1, y0 + h[0] * chh + 1, cw - 2, chh - 1);
      if (h[1] >= 0) { g.fillStyle = h[3] ? COL.f : COL.b; g.fillRect(x + 1, y0 + h[1] * chh + 1, cw - 2, chh - 1); }
      if (h[0] === h[1]) { g.strokeStyle = "#fff"; g.strokeRect(x, y0 + h[0] * chh, cw, chh); }
    });
    g.fillStyle = mu; g.font = "11px sans-serif"; g.textAlign = "right"; [0, 10, 20, 30, 39].forEach(function (ch) { g.fillText("ق" + ch, x0 - 6, y0 + ch * chh + chh); });
    g.textAlign = "center"; g.fillText("الزمن ←", x0 + 330, 334);
    var tot = stat.ok + stat.bad || 1, pct = stat.ok / tot * 100;
    info.innerHTML = "<span style='color:" + COL.a + "'>■</span> الزوج أ <span style='color:" + COL.b + "'>■</span> الزوج ب <span style='color:" + COL.f + "'>■</span> تصادم أو تداخل · نجاح رزم الزوج أ: <b>" + B(fx(pct, 0) + "%") + "</b><br>" +
      (ck.v("afh") ? "الطرفان يعرفان خريطة القنوات المحظورة نفسها، فيستبدلان أي قناة مشغولة بقناة حرة في اللحظة نفسها." : ck.v("wifi") ? "القفز وحده لا يكفي هنا: نحو نصف القفزات تقع على الواي فاي." : "التصادمات بين الزوجين نادرة: احتمال أن يختارا القناة نفسها في اللحظة نفسها نحو 1 من 40.");
    if (ck.v("wifi") && ck.v("afh") && pct > 93 && slot > 80) S.afh = 1; if (ck.v("wifi") && !ck.v("afh") && pct < 75) S.hurt = 1; U.emit("vis_hop", S);
  });
};

/* ================================================================ dishes 69: GNSS */
L.vis_gnss = function (host) {
  U.lab(host, "كيف يعرف جهاز GNSS موقعه؟");
  el("p", "note", "تبسيط على مستوٍ واحد. كل قمر يرسل الوقت بدقة، والجهاز يحسب المسافة من زمن الوصول. لكن ساعة الجهاز رخيصة وغير دقيقة: اجعل خطأ الساعة غير صفري ولاحظ أن الدوائر لا تلتقي، ثم اضغط «احسب».", host);
  var S = {}, C = { geo: "good" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["good", "أقمار متفرقة"], ["bad", "أقمار متقاربة"]], "good", function (v) { C.geo = v; sol = null; draw(); }, "geo");
  var ct = U.controls(host, [{ id: "b", label: "خطأ ساعة الجهاز", min: 0, max: 100, value: 30, fmt: function (v) { return v + " ns = " + fx(v * 0.3, 0) + " m"; } }, { id: "n", label: "ضجيج القياس", min: 0, max: 20, value: 3, fmt: function (v) { return v + " m"; } }], function () { sol = null; draw(); });
  var row = el("div", "seg", null, host), go = btn(row, "🧮 احسب الموقع والساعة معاً", "btn primary");
  var c = cv(host, 760, 360), info = el("div", "fll-msg", "", host), rx = [380, 200], sol = null;
  function sats() { return C.geo === "good" ? [[120, 40], [640, 60], [700, 330], [60, 320]] : [[330, 30], [380, 25], [430, 35], [480, 40]]; }
  var SC = 0.3; /* metres per pixel: errors are magnified so they can be seen */
  function meas() { var r = rnd(42), b = ct.v("b") * 0.3 / SC, n = ct.v("n") / SC; return sats().map(function (s) { return Math.hypot(s[0] - rx[0], s[1] - rx[1]) + b + gauss(r) * n; }); }
  function solve() {
    var m = meas(), st = sats(), x = 380, y = 180, b = 0;
    for (var it = 0; it < 20; it++) {
      var A = [], r = []; st.forEach(function (s, i) { var d = Math.hypot(x - s[0], y - s[1]) || 1; A.push([(x - s[0]) / d, (y - s[1]) / d, 1]); r.push(m[i] - (d + b)); });
      var N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [0, 0, 0]; A.forEach(function (a, i) { for (var p = 0; p < 3; p++) { v[p] += a[p] * r[i]; for (var q = 0; q < 3; q++) N[p][q] += a[p] * a[q]; } });
      var dx = gaussSolve(N, v); if (!dx) break; x += dx[0]; y += dx[1]; b += dx[2];
    }
    var Ni = inv3(N0(st, x, y)); var dop = Ni ? Math.sqrt(Ni[0][0] + Ni[1][1]) : 99;
    return { x: x, y: y, b: b, dop: dop };
  }
  function N0(st, x, y) { var N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; st.forEach(function (s) { var d = Math.hypot(x - s[0], y - s[1]) || 1, a = [(x - s[0]) / d, (y - s[1]) / d, 1]; for (var p = 0; p < 3; p++) for (var q = 0; q < 3; q++) N[p][q] += a[p] * a[q]; }); return N; }
  function gaussSolve(A, b) { var M = A.map(function (r, i) { return r.concat([b[i]]); }), n = 3; for (var i = 0; i < n; i++) { var p = i; for (var k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; var tmp = M[i]; M[i] = M[p]; M[p] = tmp; if (Math.abs(M[i][i]) < 1e-12) return null; for (k = i + 1; k < n; k++) { var f = M[k][i] / M[i][i]; for (var j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } var x = [0, 0, 0]; for (i = n - 1; i >= 0; i--) { var s = M[i][n]; for (j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x; }
  function inv3(m) { var a = m[0][0], b = m[0][1], c2 = m[0][2], d = m[1][0], e = m[1][1], f = m[1][2], g = m[2][0], h = m[2][1], i = m[2][2], A = e * i - f * h, B2 = -(d * i - f * g), C2 = d * h - e * g, det = a * A + b * B2 + c2 * C2; if (Math.abs(det) < 1e-12) return null; return [[A / det, -(b * i - c2 * h) / det, (b * f - c2 * e) / det], [B2 / det, (a * i - c2 * g) / det, -(a * f - c2 * d) / det], [C2 / det, -(a * h - b * g) / det, (a * e - b * d) / det]]; }
  function draw() {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"), st = sats(), m = meas(); g.clearRect(0, 0, 760, 360);
    var cols = [COL.a, COL.b, COL.d, COL.e];
    st.forEach(function (s, i) { g.strokeStyle = cols[i]; g.globalAlpha = 0.7; g.beginPath(); g.arc(s[0], s[1], m[i], 0, 7); g.stroke(); g.globalAlpha = 1; g.font = "20px sans-serif"; g.textAlign = "center"; g.fillText("🛰", s[0], s[1] + 7); });
    g.fillStyle = COL.c; g.beginPath(); g.arc(rx[0], rx[1], 6, 0, 7); g.fill(); g.fillStyle = mu; g.font = "12px sans-serif"; g.fillText("الموقع الحقيقي", rx[0], rx[1] + 22);
    if (sol) { g.strokeStyle = COL.f; g.lineWidth = 2; g.beginPath(); g.moveTo(sol.x - 8, sol.y - 8); g.lineTo(sol.x + 8, sol.y + 8); g.moveTo(sol.x + 8, sol.y - 8); g.lineTo(sol.x - 8, sol.y + 8); g.stroke(); g.lineWidth = 1; }
    var e = sol ? Math.hypot(sol.x - rx[0], sol.y - rx[1]) * SC : 0;
    info.innerHTML = sol ? "الحل: الخطأ في الموقع ≈ <b>" + B(fx(e, 1) + " m") + "</b> · خطأ الساعة المحسوب ≈ " + B(fx(sol.b * SC / 0.3, 0) + " ns") + " · مُعامل الهندسة " + B("DOP ≈ " + fx(sol.dop, 1)) + "<br>" + (sol.dop > 4 ? "الأقمار متقاربة: خطوط التقاطع شبه متوازية، فيتضخم كل خطأ صغير." : "الأقمار متفرقة: التقاطع حاد، والخطأ قريب من ضجيج القياس.")
      : "كل دائرة = المسافة المقيسة من قمر. خطأ الساعة يضيف المسافة نفسها إلى كل الدوائر، فلا تلتقي في نقطة واحدة. اضغط على الخريطة لتغيير موقعك.";
  }
  go.onclick = function () { sol = solve(); var e = Math.hypot(sol.x - rx[0], sol.y - rx[1]) * SC; if (ct.v("b") >= 30 && e < 10 && C.geo === "good") S.ok = 1; if (C.geo === "bad") S.bad = 1; draw(); U.emit("vis_gnss", S); };
  c.addEventListener("click", function (ev) { var r = c.getBoundingClientRect(); rx = [(ev.clientX - r.left) * 760 / r.width, (ev.clientY - r.top) * 360 / r.height]; sol = null; draw(); });
  draw();
};

/* ================================================================ dishes 70: pointing a dish */
L.vis_dish = function (host) {
  U.lab(host, "توجيه الصحن نحو قمر ثابت: السمت والارتفاع");
  el("p", "note", "أدخل موقعك وخط طول القمر. الحساب هندسي: نقطة على الأرض، وقمر فوق خط الاستواء على ارتفاع نحو 35786 km. ثم انظر كم خطأً في الاتجاه يتحمل صحنك.", host);
  var S = {}, ct = U.controls(host, [
    { id: "lat", label: "خط عرض الموقع", min: -70, max: 70, step: 0.1, value: 35.5, fmt: function (v) { return fx(v, 1) + "°"; } },
    { id: "lon", label: "خط طول الموقع", min: -180, max: 180, step: 0.1, value: 35.8, fmt: function (v) { return fx(v, 1) + "°"; } },
    { id: "sat", label: "خط طول القمر", min: -180, max: 180, step: 0.5, value: 26, fmt: function (v) { return fx(v, 1) + "°"; } },
    { id: "D", label: "قطر الصحن", min: 0.4, max: 5, step: 0.1, value: 1.2, fmt: function (v) { return fx(v, 1) + " m"; } },
    { id: "dec", label: "خطأ البوصلة (انحراف مغناطيسي أو معادن)", min: 0, max: 10, step: 0.5, value: 0, fmt: function (v) { return v + "°"; } }], calc);
  var c = cv(host, 760, 300), info = el("div", "fll-msg", "", host);
  function azel(lat, lon, slon) {
    var R = 6378, rs = 42164, la = lat * Math.PI / 180, dl = (slon - lon) * Math.PI / 180;
    var px = rs * Math.cos(dl) - R * Math.cos(la), py = rs * Math.sin(dl), pz = -R * Math.sin(la);
    var e = py, n = -Math.sin(la) * (rs * Math.cos(dl)) + Math.cos(la) * 0 + 0, u;
    /* rotate to local east-north-up at (lat, lon=0 frame) */
    var X = rs * Math.cos(dl) - R * Math.cos(la), Y = rs * Math.sin(dl), Z = -R * Math.sin(la);
    var Xs = rs * Math.cos(dl), Zs = 0, sx = Xs, sz = Zs;
    var dx = sx - R * Math.cos(la), dz = sz - R * Math.sin(la), dy = Y;
    e = dy; n = -Math.sin(la) * dx + Math.cos(la) * dz; u = Math.cos(la) * dx + Math.sin(la) * dz;
    var az = (Math.atan2(e, n) * 180 / Math.PI + 360) % 360, el2 = Math.atan2(u, Math.hypot(e, n)) * 180 / Math.PI;
    return [az, el2];
  }
  function calc() {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 300);
    var ae = azel(ct.v("lat"), ct.v("lon"), ct.v("sat")), az = ae[0], elv = ae[1], D = ct.v("D"), f = 12, lam = 0.3 / f, bw = 70 * lam / D, err = ct.v("dec"), loss = 12 * Math.pow(err / bw, 2);
    /* compass */
    var cx = 160, cy = 150, R = 110; g.strokeStyle = "rgba(148,163,184,.5)"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    g.fillStyle = mu; g.font = "13px sans-serif"; g.textAlign = "center"; [["N", 0], ["E", 90], ["S", 180], ["W", 270]].forEach(function (d) { var a = d[1] * Math.PI / 180; g.fillText(d[0], cx + (R + 14) * Math.sin(a), cy - (R + 14) * Math.cos(a) + 4); });
    function ray(a, col, w) { var r = a * Math.PI / 180; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(r), cy - R * Math.cos(r)); g.stroke(); g.lineWidth = 1; }
    ray(az, COL.c, 3); if (err) ray(az + err, COL.f, 2);
    g.fillStyle = tx; g.fillText("السمت " + fx(az, 1) + "° من الشمال الحقيقي", cx, 290);
    /* elevation view */
    var ex = 440, ey = 240; g.strokeStyle = "rgba(52,211,153,.7)"; g.beginPath(); g.moveTo(ex - 20, ey); g.lineTo(ex + 290, ey); g.stroke();
    var er = Math.max(elv, 0) * Math.PI / 180; g.strokeStyle = COL.a; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + 280 * Math.cos(er), ey - 280 * Math.sin(er)); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(ex, ey - 10); g.rotate(-er + Math.PI / 2); g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.beginPath(); g.arc(0, 30, 34, Math.PI + 0.6, -0.6); g.stroke(); g.restore(); g.lineWidth = 1;
    g.font = "22px sans-serif"; g.fillText("🛰", ex + 270 * Math.cos(er), ey - 270 * Math.sin(er)); g.font = "13px sans-serif"; g.fillStyle = tx; g.fillText("الارتفاع " + fx(elv, 1) + "°", ex + 140, 290);
    var vis = elv > 3;
    info.innerHTML = (vis ? "" : "❌ القمر تحت الأفق أو قريب منه جداً من هذا الموقع.<br>") + "عرض شعاع الصحن على " + B("12 GHz") + " ≈ <b>" + B(fx(bw, 2) + "°") + "</b>" + (err ? " · خطأ " + B(err + "°") + " يكلّف نحو <b>" + B(fx(Math.min(loss, 40), 0) + " dB") + "</b> " + (loss > 3 ? "❌ الإشارة تضيع عملياً." : "⚠") : "") +
      "<br>الصحن الأكبر شعاعه أضيق: يجمع إشارة أكثر، لكنه يحتاج دقة توجيه أعلى.";
    if (Math.abs(ct.v("lat") - 35.5) < 0.3 && Math.abs(ct.v("sat") - 26) < 0.6 && vis) S.badr = 1; if (err >= 5 && loss > 3) S.err = 1; if (D >= 3) S.big = 1; U.emit("vis_dish", S);
  }
  calc();
};

/* ================================================================ dishes 71: TDOA */
L.vis_tdoa = function (host) {
  U.lab(host, "تحديد الموقع بفرق زمن الوصول TDOA");
  el("p", "note", "ثلاث محطات متزامنة تستقبل الإشارة نفسها. فرق زمن وصولها بين محطتين يضع المصدر على منحنى (قطع زائد). منحنيان يتقاطعان عند المصدر. اضغط على الخريطة لتحريك المصدر.", host);
  var S = {}, ct = U.controls(host, [{ id: "sync", label: "خطأ التزامن بين المحطات", min: 0, max: 3000, step: 10, value: 200, fmt: function (v) { return v + " ns ≈ " + fx(v * 0.3, 0) + " m"; } }], draw);
  var c = cv(host, 760, 380), info = el("div", "fll-msg", "", host), src = [470, 160], KM = 0.01;   /* km per pixel */
  var ST = [[200, 300], [560, 300], [380, 80]];
  function d(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]) * KM * 1000; }
  function draw() {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 380);
    var se = ct.v("sync") * 0.3, r = rnd(7), off = [0, gauss(r) * se, gauss(r) * se];
    var m = ST.map(function (s, i) { return d(src, s) + off[i]; });   /* measured ranges incl. clock error, metres */
    var pairs = [[0, 1, COL.a], [0, 2, COL.b]], best = [0, 0, 1e18];
    var img = g.createImageData(760, 380), px = img.data;
    for (var y = 0; y < 380; y += 2) for (var x = 0; x < 760; x += 2) {
      var p = [x, y], cost = 0;
      pairs.forEach(function (pr, k) { var v = (d(p, ST[pr[0]]) - d(p, ST[pr[1]])) - (m[pr[0]] - m[pr[1]]); cost += v * v; if (Math.abs(v) < 0.9 * 1000 * KM * 2) { var cc = k ? [56, 189, 248] : [245, 158, 11]; for (var dy = 0; dy < 2; dy++) for (var dx = 0; dx < 2; dx++) { var o = ((y + dy) * 760 + x + dx) * 4; px[o] = cc[0]; px[o + 1] = cc[1]; px[o + 2] = cc[2]; px[o + 3] = 200; } } });
      if (cost < best[2]) best = [x, y, cost];
    }
    g.putImageData(img, 0, 0);
    ST.forEach(function (s, i) { g.fillStyle = tx; g.font = "20px sans-serif"; g.textAlign = "center"; g.fillText("📡", s[0], s[1] + 7); g.font = "12px sans-serif"; g.fillStyle = mu; g.fillText("محطة " + (i + 1), s[0], s[1] + 26); });
    g.fillStyle = COL.c; g.beginPath(); g.arc(src[0], src[1], 6, 0, 7); g.fill();
    g.strokeStyle = COL.f; g.lineWidth = 2; g.beginPath(); g.moveTo(best[0] - 7, best[1] - 7); g.lineTo(best[0] + 7, best[1] + 7); g.moveTo(best[0] + 7, best[1] - 7); g.lineTo(best[0] - 7, best[1] + 7); g.stroke(); g.lineWidth = 1;
    var err = Math.hypot(best[0] - src[0], best[1] - src[1]) * KM * 1000, dt = (d(src, ST[0]) - d(src, ST[1])) / 0.3;
    g.fillStyle = mu; g.textAlign = "left"; g.fillText("المسافة بين أول محطتين: " + fx(360 * KM, 1) + " km", 14, 20);
    var inside = src[1] > 80 && src[1] < 300 && src[0] > 200 && src[0] < 560;
    info.innerHTML = "فرق الوصول بين المحطة الأولى والثانية: " + B(fx(dt / 1000, 2) + " µs") + " · خطأ التقدير ≈ <b>" + B(err < 25 ? "< 25 m" : err < 1000 ? fx(err, 0) + " m" : fx(err / 1000, 2) + " km") + "</b><br>" +
      (inside ? "المصدر داخل المثلث: المنحنيات تتقاطع بزوايا جيدة." : "المصدر خارج المثلث: المنحنيات تتقاطع بزاوية حادة، فيكبر الخطأ مع أي خطأ تزامن.") + " كل " + B("1 ns") + " خطأ في الساعة ≈ " + B("30 cm") + " خطأ في المسافة.";
    if (!inside && ct.v("sync") >= 1000 && err > 300) S.out = 1; if (inside && ct.v("sync") <= 20) S.good = 1; U.emit("vis_tdoa", S);
  }
  c.addEventListener("click", function (ev) { var r = c.getBoundingClientRect(); src = [(ev.clientX - r.left) * 760 / r.width, (ev.clientY - r.top) * 380 / r.height]; draw(); });
  draw();
};

/* ================================================================ dishes 72: AOA direction finding */
L.vis_aoa = function (host) {
  U.lab(host, "تحديد الاتجاه AOA: تقاطع خطوط الاتجاه");
  el("p", "note", "كل محطة تقيس الاتجاه الذي تأتي منه الإشارة، بخطأ بضع درجات. يظهر كل قياس «إسفيناً»، والمصدر في منطقة تقاطعها. اضغط لتحريك المصدر.", host);
  var S = {}, ct = U.controls(host, [{ id: "e", label: "خطأ قياس الاتجاه", min: 0.5, max: 10, step: 0.5, value: 3, fmt: function (v) { return "±" + v + "°"; } }], draw);
  var ck = U.checks(host, [{ id: "three", label: "محطة ثالثة", value: false }], draw);
  var c = cv(host, 760, 360), info = el("div", "fll-msg", "", host), src = [430, 120], KM = 0.1;
  var ST = [[150, 320], [610, 320], [380, 340]];
  function draw() {
    var g = c.getContext("2d"), mu = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 760, 360);
    var e = ct.v("e") * Math.PI / 180, st = ck.v("three") ? ST : ST.slice(0, 2), cols = [COL.a, COL.b, COL.d];
    st.forEach(function (s, i) {
      var a = Math.atan2(src[1] - s[1], src[0] - s[0]), L2 = 900;
      g.fillStyle = cols[i]; g.globalAlpha = 0.18; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[0] + L2 * Math.cos(a - e), s[1] + L2 * Math.sin(a - e)); g.lineTo(s[0] + L2 * Math.cos(a + e), s[1] + L2 * Math.sin(a + e)); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = cols[i]; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[0] + L2 * Math.cos(a), s[1] + L2 * Math.sin(a)); g.stroke();
      g.font = "20px sans-serif"; g.textAlign = "center"; g.fillStyle = tx; g.fillText("📡", s[0], s[1] + 7);
    });
    g.fillStyle = COL.c; g.beginPath(); g.arc(src[0], src[1], 6, 0, 7); g.fill();
    /* size of the uncertainty: approximate from the crossing angle of the first two lines */
    var a1 = Math.atan2(src[1] - st[0][1], src[0] - st[0][0]), a2 = Math.atan2(src[1] - st[1][1], src[0] - st[1][0]), cross = Math.abs(Math.sin(a1 - a2));
    var r1 = Math.hypot(src[0] - st[0][0], src[1] - st[0][1]) * KM, r2 = Math.hypot(src[0] - st[1][0], src[1] - st[1][1]) * KM, unc = Math.max(r1, r2) * Math.tan(e) / Math.max(cross, 0.05) * (ck.v("three") ? 0.6 : 1);
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("المسافة بين المحطتين: " + fx(460 * KM, 0) + " km", 14, 20);
    info.innerHTML = "زاوية تقاطع الخطين ≈ " + B(fx(Math.abs((a1 - a2) * 180 / Math.PI) % 180, 0) + "°") + " · حجم منطقة الشك ≈ <b>" + B(fx(unc, 1) + " km") + "</b><br>" +
      (cross < 0.35 ? "الخطوط شبه متوازية: المصدر قريب من امتداد الخط بين المحطتين أو بعيد جداً عنهما، والخطأ كبير." : "تقاطع جيد قريب من الزاوية القائمة: أفضل دقة.") + " وكلما بعد المصدر كبرت المنطقة: خطأ درجة واحدة على بعد " + B("50 km") + " ≈ " + B("0.9 km") + ".";
    if (cross > 0.8 && unc < 1.5) S.good = 1; if (cross < 0.3) S.bad = 1; if (ck.v("three")) S.three = 1; U.emit("vis_aoa", S);
  }
  c.addEventListener("click", function (ev) { var r = c.getBoundingClientRect(); src = [(ev.clientX - r.left) * 760 / r.width, (ev.clientY - r.top) * 360 / r.height]; draw(); });
  draw();
};
})();
