/* The Academy: C++ autonomous vehicles labs (boats and quadcopters), part 1: shared foundation. */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function css(host, v, d) { var x = getComputedStyle(host).getPropertyValue(v).trim(); return x || d; }
function rnd(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function fx(v, d) { return (+v).toFixed(d == null ? 1 : d); }
function canvas(p, w, h) { var c = el("canvas", "vh-cv", null, p); c.width = w; c.height = h; return c; }

/* generic line chart: series = [{d:[...], c:color, n:name}], y range auto or given */
function chart(cv, series, o) {
  o = o || {}; var g = cv.getContext("2d"), W = cv.width, H = cv.height, host = cv.parentNode;
  var fg = css(host, "--muted", "#94a3b8"), grid = "rgba(148,163,184,.22)";
  g.clearRect(0, 0, W, H);
  var lo = o.lo, hi = o.hi;
  if (lo == null || hi == null) { lo = Infinity; hi = -Infinity; series.forEach(function (s) { s.d.forEach(function (v) { if (v < lo) lo = v; if (v > hi) hi = v; }); }); if (lo === hi) { lo -= 1; hi += 1; } var m = (hi - lo) * 0.08; lo -= m; hi += m; }
  var n = o.n || Math.max.apply(null, series.map(function (s) { return s.d.length; })), L0 = 40, R0 = W - 8, T0 = 8, B0 = H - 20;
  var X = function (i) { return L0 + (R0 - L0) * i / Math.max(1, n - 1); }, Y = function (v) { return B0 - (B0 - T0) * (v - lo) / (hi - lo); };
  g.strokeStyle = grid; g.lineWidth = 1; g.fillStyle = fg; g.font = "12px sans-serif"; g.textAlign = "right";
  for (var k = 0; k <= 4; k++) { var v = lo + (hi - lo) * k / 4, y = Y(v); g.beginPath(); g.moveTo(L0, y); g.lineTo(R0, y); g.stroke(); g.fillText(fx(v, Math.abs(hi - lo) < 5 ? 1 : 0), L0 - 4, y + 4); }
  if (o.ref != null) { g.setLineDash([5, 4]); g.strokeStyle = fg; g.beginPath(); g.moveTo(L0, Y(o.ref)); g.lineTo(R0, Y(o.ref)); g.stroke(); g.setLineDash([]); }
  if (o.xl) { g.textAlign = "left"; g.fillText(o.xl, L0, H - 4); }
  series.forEach(function (s) {
    g.strokeStyle = s.c; g.lineWidth = s.w || 2; g.setLineDash(s.dash || []); g.beginPath();
    s.d.forEach(function (v, i) { var y = Math.max(T0 - 4, Math.min(B0 + 4, Y(v))); if (i) g.lineTo(X(i), y); else g.moveTo(X(i), y); });
    g.stroke(); g.setLineDash([]);
  });
  if (o.legend !== false) {
    var lg = cv._lg || (cv._lg = el("div", "vh-legend", "", host)); if (lg.parentNode !== host || lg.previousSibling !== cv) host.insertBefore(lg, cv.nextSibling);
    lg.innerHTML = series.filter(function (s) { return s.n; }).map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + s.n + "</span>"; }).join("");
  }
}

/* ============================================================ C41: anatomy */
L.vh_anatomy = function (host) {
  U.lab(host, "صنّف أجزاء المركبة");
  el("p", "note", "كل قطعة في الزورق أو الطائرة تنتمي إلى واحد من خمسة أدوار. اضغط الدور الصحيح لكل قطعة، واقرأ الشرح الذي يظهر.", host);
  var CAT = [["sense", "👁 حساس"], ["brain", "🧠 عقل"], ["act", "⚙ مشغّل"], ["link", "📡 اتصال"], ["power", "🔋 طاقة"]];
  var ITEMS = [
    ["IMU", "sense", "وحدة قياس الحركة: تقيس سرعة الدوران والتسارع، فيعرف العقل إن كانت المركبة تميل أو تدور."],
    ["البوصلة الإلكترونية", "sense", "تقيس المجال المغناطيسي للأرض، فيعرف العقل جهة الشمال وبالتالي اتجاه المقدمة."],
    ["GPS", "sense", "يستقبل إشارات الأقمار الصناعية ويحسب الموقع على الأرض: خط العرض وخط الطول."],
    ["المتحكم الدقيق ESP32", "brain", "حاسوب صغير على شريحة واحدة: يقرأ الحساسات، ويحسب القرار، ويرسل الأوامر للمحركات."],
    ["منظم السرعة ESC", "act", "دارة تأخذ أمراً صغيراً من العقل وتعطي المحرك تياراً كبيراً بالسرعة المطلوبة."],
    ["المحرك والمروحة", "act", "يحوّل الكهرباء إلى دفع: يدفع الماء خلف الزورق أو الهواء تحت الطائرة."],
    ["المؤازر Servo", "act", "محرك صغير يدور إلى زاوية محددة ويثبت عليها، مثل تحريك دفة الزورق."],
    ["مستقبل جهاز التحكم", "link", "يستقبل أوامرك من جهاز التحكم اليدوي ويمررها إلى العقل."],
    ["وحدة القياس عن بعد Telemetry", "link", "ترسل حالة المركبة إلى حاسوبك: الموقع والبطارية والاتجاه."],
    ["بطارية LiPo", "power", "بطارية ليثيوم خفيفة تعطي تياراً كبيراً، وتحتاج تعاملاً حذراً."],
    ["منظم الجهد BEC", "power", "يخفض جهد البطارية العالي إلى 5 أو 3.3 فولت المناسب للعقل والحساسات."]
  ];
  var S = { ok: 0, total: ITEMS.length }, done = {};
  var list = el("div", "vh-list", null, host), sc = el("div", "fll-msg", "", host);
  ITEMS.forEach(function (it, i) {
    var row = el("div", "vh-row", '<b>' + it[0] + '</b><div class="seg vh-seg"></div><div class="vh-why muted"></div>', list);
    var seg = row.querySelector(".vh-seg"), why = row.querySelector(".vh-why");
    CAT.forEach(function (c) {
      var b = btn(seg, c[1]);
      b.onclick = function () {
        if (done[i]) return;
        if (c[0] === it[1]) { done[i] = 1; b.classList.add("on"); row.classList.add("ok"); why.textContent = it[2]; S.ok++; }
        else { b.classList.add("bad"); why.textContent = "ليس هذا دورها. فكّر: هل تقيس شيئاً، أم تقرر، أم تحرّك، أم تنقل الأوامر، أم تغذي بالكهرباء؟"; }
        sc.textContent = "صحيحة: " + S.ok + " من " + S.total; U.emit("vh_anatomy", S);
      };
    });
  });
  sc.textContent = "صحيحة: 0 من " + S.total;
};

/* ============================================================ C42: choose the board */
L.vh_board = function (host) {
  U.lab(host, "أي لوحة لهذه المهمة؟");
  el("p", "note", "لكل مهمة لوحة تناسبها. اقرأ المتطلبات واختر، ثم اقرأ السبب.", host);
  var B = [["uno", "Arduino Uno"], ["esp32", "ESP32"], ["stm32", "STM32"], ["pi", "Raspberry Pi"]];
  var Q = [
    ["تجربتك الأولى: تحريك مؤازر واحد وإضاءة مصباح حسب زر.", "uno", "أبسط لوحة وأكثرها شروحاً. لا تحتاج سرعة ولا اتصالاً لاسلكياً."],
    ["زورق يقرأ GPS والبوصلة، ويتبع نقاط طريق، ويرسل حالته إلى هاتفك عبر Wi-Fi.", "esp32", "نواتان بسرعة 240 MHz، و Wi-Fi و Bluetooth مدمجان، وسعر منخفض. يكفي بسهولة لحلقة تحكم بطيئة كالزورق."],
    ["متحكم طيران لرباعي مراوح يقرأ IMU آلاف المرات في الثانية بتوقيت دقيق جداً.", "stm32", "مؤقتات دقيقة كثيرة، ونقل بيانات مباشر DMA، وأداء ثابت. أغلب متحكمات الطيران التجارية مبنية عليه."],
    ["معالجة صور كاميرا لاكتشاف خط على الماء، بجانب متحكم يقود المحركات.", "pi", "حاسوب كامل بنظام Linux وذاكرة كبيرة. يُستعمل حاسوباً مرافقاً للمهام الثقيلة، ويترك التحكم الآني للمتحكم الدقيق."]
  ];
  var S = { ok: 0 }, box = el("div", "vh-list", null, host);
  Q.forEach(function (q, i) {
    var row = el("div", "vh-row", "<b>" + (i + 1) + ". " + q[0] + '</b><div class="seg vh-seg"></div><div class="vh-why muted"></div>', box), seg = row.querySelector(".vh-seg"), why = row.querySelector(".vh-why"), got = false;
    B.forEach(function (b) {
      var x = btn(seg, b[1]); x.dir = "ltr";
      x.onclick = function () {
        if (got) return;
        if (b[0] === q[1]) { got = true; x.classList.add("on"); row.classList.add("ok"); why.textContent = q[2]; S.ok++; U.emit("vh_board", S); }
        else { x.classList.add("bad"); why.textContent = "ممكن نظرياً، لكنه ليس الأنسب. فكّر في السرعة المطلوبة، والاتصال، وهل تحتاج نظام تشغيل كاملاً."; }
      };
    });
  });
};

/* ============================================================ C43: the fixed-rate loop */
L.vh_loop = function (host) {
  U.lab(host, "الحلقة: delay أم توقيت ثابت؟");
  el("p", "note", "الهدف: تنفيذ الحلقة كل 10 ملي ثانية بالضبط. غيّر طريقة الانتظار وزمن العمل داخل الحلقة، وراقب الزمن الفعلي بين دورة وأخرى.", host);
  var C = { mode: "delay", work: 4, spike: 0 }, S = {};
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["delay", "delay(10)"], ["fixed", "توقيت ثابت"]], C.mode, function (v) { C.mode = v; run(); }, "mode");
  var ct = U.controls(host, [{ id: "work", label: "زمن العمل في كل دورة", min: 1, max: 14, value: 4, fmt: function (v) { return v + " ms"; } }, { id: "spike", label: "دورات بطيئة أحياناً", min: 0, max: 8, value: 0, fmt: function (v) { return v ? "+" + v + " ms" : "لا"; } }], run);
  var cv = canvas(host, 640, 220), info = el("div", "fll-msg", "", host);
  function run() {
    C.work = ct.v("work"); C.spike = ct.v("spike");
    var r = rnd(7), P = 10, t = 0, next = 0, dts = [], over = 0, last = 0;
    for (var i = 0; i < 120; i++) {
      var w = C.work + r() * 0.6 + (C.spike && r() < 0.15 ? C.spike : 0);
      if (C.mode === "delay") { t += w + P; }
      else { next += P; t += w; if (t < next) t = next; else { over++; next = t; } }
      if (i) dts.push(t - last); last = t;
    }
    var mean = dts.reduce(function (a, b) { return a + b; }, 0) / dts.length, mx = Math.max.apply(null, dts), mn = Math.min.apply(null, dts);
    chart(cv, [{ d: dts, c: "#f59e0b", n: "الزمن بين دورتين (ms)" }], { lo: 0, hi: 30, ref: 10, xl: "رقم الدورة ←" });
    var hz = 1000 / mean;
    info.innerHTML = "المتوسط <b>" + fx(mean) + " ms</b>، أي <b>" + fx(hz) + " Hz</b> بدل 100 Hz · التذبذب <b>" + fx(mx - mn) + " ms</b>" + (C.mode === "fixed" ? " · دورات تجاوزت وقتها: <b>" + over + "</b>" : "") + "<br>" +
      (C.mode === "delay" ? "مع <code>delay(10)</code> الانتظار يُضاف فوق زمن العمل، فالدورة أطول دائماً من 10 ms وتتغير مع كل تغيّر في العمل." :
        (over ? "العمل أطول من الفترة في بعض الدورات: لا يمكن لأي طريقة انتظار أن تصلح هذا. خفّف العمل أو أطل الفترة." : "الانتظار يحسب من موعد الدورة التالية، لا من نهاية العمل، فتبقى الدورات 10 ms بالضبط رغم تغيّر العمل."));
    S.mode = C.mode; S.work = C.work; S.spike = C.spike; S.jit = mx - mn; S.over = over; S.mean = mean;
    if (C.mode === "fixed" && !over && C.work >= 5) S.goodFixed = 1;
    if (C.mode === "fixed" && over) S.sawOver = 1;
    U.emit("vh_loop", S);
  }
  run();
};

/* ============================================================ C44/C45: IMU simulator (shared engine) */
function imuLab(host, mode) {
  var name = mode === "comp" ? "vh_comp" : "vh_imu";
  U.lab(host, mode === "comp" ? "المرشح التكاملي: ادمج الجيروسكوب مع مقياس التسارع" : "الجيروسكوب ومقياس التسارع: ماذا يقيس كل منهما؟");
  el("p", "note", mode === "comp"
    ? "الخط المتقطع هو الميل الحقيقي. حرّك معامل الدمج α، وراقب الخط الأخضر: نريده قريباً من الحقيقي، بلا انجراف الجيروسكوب وبلا اهتزاز مقياس التسارع."
    : "اللوحة تميل ذهاباً وإياباً. الجيروسكوب يقيس سرعة الدوران فنجمعها لنحصل على الزاوية، ومقياس التسارع يحسب الزاوية من اتجاه الجاذبية. قارن الخطين بالخط الحقيقي.", host);
  var defs = [{ id: "bias", label: "انحراف الجيروسكوب الثابت", min: 0, max: 3, step: 0.1, value: 1, fmt: function (v) { return fx(v) + " °/s"; } },
              { id: "shake", label: "اهتزاز المحركات", min: 0, max: 10, value: 3, fmt: function (v) { return v ? fx(v, 0) : "لا"; } }];
  if (mode === "comp") defs.push({ id: "alpha", label: "α", min: 0.5, max: 0.999, step: 0.001, value: 0.6, fmt: function (v) { return fx(v, 3); } });
  var ct = U.controls(host, defs, run), S = {};
  var cv = canvas(host, 640, 240), info = el("div", "fll-msg", "", host);
  function run() {
    var bias = ct.v("bias"), shake = ct.v("shake"), a = mode === "comp" ? ct.v("alpha") : 0, r = rnd(11), dt = 0.01, N = 2000;
    var tru = [], gy = [], ac = [], fu = [], g = 0, f = 0, eG = 0, eA = 0, eF = 0;
    for (var i = 0; i < N; i++) {
      var t = i * dt, th = 25 * Math.sin(2 * Math.PI * t / 6) + 8 * Math.sin(2 * Math.PI * t / 1.7);
      var rate = 25 * 2 * Math.PI / 6 * Math.cos(2 * Math.PI * t / 6) + 8 * 2 * Math.PI / 1.7 * Math.cos(2 * Math.PI * t / 1.7);
      var gyro = rate + bias + gauss(r) * 0.5;
      var acc = th + gauss(r) * (1 + shake * 1.6);
      g += gyro * dt;
      f = i ? a * (f + gyro * dt) + (1 - a) * acc : acc;
      if (i % 10 === 0) { tru.push(th); gy.push(g); ac.push(acc); fu.push(f); }
      eG += (g - th) * (g - th); eA += (acc - th) * (acc - th); eF += (f - th) * (f - th);
    }
    eG = Math.sqrt(eG / N); eA = Math.sqrt(eA / N); eF = Math.sqrt(eF / N);
    var ser = [{ d: ac, c: "#f87171", n: "مقياس التسارع وحده", w: 1 }, { d: gy, c: "#60a5fa", n: "الجيروسكوب وحده" }];
    if (mode === "comp") ser.push({ d: fu, c: "#34d399", n: "المدموج", w: 2.5 });
    ser.push({ d: tru, c: css(host, "--text", "#e5e7eb"), n: "الميل الحقيقي", w: 1.5, dash: [6, 4] });
    chart(cv, ser, { lo: -60, hi: 60, xl: "الزمن: 20 ثانية ←" });
    var line = "متوسط الخطأ: الجيروسكوب <b>" + fx(eG) + "°</b> · مقياس التسارع <b>" + fx(eA) + "°</b>" + (mode === "comp" ? " · المدموج <b>" + fx(eF) + "°</b>" : "");
    var tip = mode === "comp"
      ? (a < 0.8 ? "α صغير: الناتج يتبع مقياس التسارع كثيراً فيهتز معه." : a > 0.995 ? "α كبير جداً: الناتج يتبع الجيروسكوب تقريباً، فيبدأ بالانجراف ببطء." : "هنا يأخذ الناتج الحركة السريعة من الجيروسكوب، ويصحح الانجراف ببطء من مقياس التسارع.")
      : (bias > 0 ? "الجيروسكوب ناعم لكنه ينجرف: كل ثانية يضيف الانحراف " + fx(bias) + "° إلى الزاوية، ولا يعود أبداً." : "دون انحراف يبقى الجيروسكوب دقيقاً، لكن الحساس الحقيقي له انحراف دائماً.") + " " + (shake > 0 ? "ومقياس التسارع لا ينجرف، لكن الاهتزاز يجعله قافزاً." : "");
    info.innerHTML = line + "<br>" + tip;
    S.bias = bias; S.shake = shake; S.eG = eG; S.eA = eA; S.eF = eF; if (mode === "comp") { S.alpha = a; if (eF < eG && eF < eA && eF < 1.5) S.best = 1; }
    if (bias >= 1.5) S.sawDrift = 1; if (shake >= 6) S.sawShake = 1;
    U.emit(name, S);
  }
  run();
}
L.vh_imu = function (host) { imuLab(host, "imu"); };
L.vh_comp = function (host) { imuLab(host, "comp"); };

/* ============================================================ C46: PID on a boat heading */
L.vh_pid = function (host) {
  U.lab(host, "اضبط PID: توجيه زورق من 0° إلى 90°");
  el("p", "note", "الزورق متجه شمالاً، ونطلب منه الدوران إلى 90°. المتحكم يحرك الدفة بين −100% و +100%. غيّر المعاملات الثلاثة وراقب المنحنى.", host);
  var ct = U.controls(host, [
    { id: "kp", label: "Kp: قوة التصحيح الآن", min: 0, max: 6, step: 0.1, value: 1, fmt: function (v) { return fx(v); } },
    { id: "ki", label: "Ki: تراكم الخطأ القديم", min: 0, max: 2, step: 0.05, value: 0, fmt: function (v) { return fx(v, 2); } },
    { id: "kd", label: "Kd: كبح سرعة الاقتراب", min: 0, max: 3, step: 0.05, value: 0, fmt: function (v) { return fx(v, 2); } }], run);
  var cfg = el("div", "vl-cfg", null, host), C = { cur: 0, aw: 1 }, S = {};
  var ck = U.checks(cfg, [{ id: "cur", label: "تيار ماء جانبي يدفع الزورق", value: false }, { id: "aw", label: "منع التشبع التكاملي", value: true }], run);
  var cv = canvas(host, 640, 240), info = el("div", "fll-msg", "", host);
  function run() {
    var kp = ct.v("kp"), ki = ct.v("ki"), kd = ct.v("kd"), cur = ck.v("cur"), aw = ck.v("aw");
    var dt = 0.02, th = 0, w = 0, I = 0, prev = 90, out = [], u_ = [], peak = -1e9, settle = null, N = 750, sp = 90;
    for (var i = 0; i < N; i++) {
      var e = sp - th, d = (e - prev) / dt; prev = e;
      var u = kp * e / 45 + ki * I / 45 + kd * (i ? d : 0) / 45;
      var us = Math.max(-1, Math.min(1, u));
      if (!aw || us === u) I += e * dt;
      if (aw) I = Math.max(-400, Math.min(400, I));
      var torque = 40 * us - 0.4 * w + (cur ? -6 : 0);
      w += torque * dt; th += w * dt;
      if (i % 5 === 0) { out.push(th); u_.push(us * 45 + 0); }
      if (th > peak) peak = th;
    }
    for (var k = out.length - 1; k >= 0; k--) { if (Math.abs(out[k] - sp) > 3) { settle = (k + 1) * 5 * dt; break; } }
    if (settle === null) settle = 0;
    var ss = sp - out[out.length - 1], os = Math.max(0, (peak - sp) / sp * 100), settled = settle < N * dt - 0.5;
    chart(cv, [{ d: u_, c: "rgba(245,158,11,.55)", n: "أمر الدفة (مقيَّس)", w: 1.5 }, { d: out, c: "#34d399", n: "اتجاه الزورق °", w: 2.5 }], { lo: -45, hi: 135, ref: 90, xl: "الزمن: 15 ثانية ←" });
    var tip = kp === 0 ? "دون Kp لا يتحرك شيء: P هو الأساس." :
      os > 25 ? "تجاوز كبير: الزورق يصل بسرعة فيتخطى الهدف ويتأرجح. زد Kd لتكبح الاقتراب، أو خفّض Kp." :
      Math.abs(ss) > 2 ? (cur ? "التيار يدفع الزورق باستمرار، فيبقى خطأ ثابت. P وحده لا يزيله: أضف قليلاً من Ki." : "يبقى بعيداً عن الهدف. زد Kp.") :
      !settled ? "ما زال يتأرجح حول الهدف. زد Kd قليلاً." : "استجابة جيدة: يصل بسرعة ويستقر دون تأرجح يذكر.";
    info.innerHTML = "التجاوز <b>" + fx(os, 0) + "%</b> · زمن الاستقرار ضمن ±3° <b>" + (settled ? fx(settle) + " s" : "لم يستقر") + "</b> · الخطأ النهائي <b>" + fx(ss) + "°</b><br>" + tip;
    S.os = os; S.settle = settled ? settle : 99; S.ss = Math.abs(ss); S.cur = cur; S.kp = kp; S.ki = ki; S.kd = kd;
    if (os < 10 && settled && settle < 5 && Math.abs(ss) < 1 && !cur) S.tuned = 1;
    if (cur && Math.abs(ss) < 1 && settled && os < 15) S.tunedCur = 1;
    U.emit("vh_pid", S);
  }
  run();
};

/* ============================================================ C47: PWM / servo / ESC */
L.vh_pwm = function (host) {
  U.lab(host, "PWM: إشارة واحدة لثلاث مهام");
  el("p", "note", "النبضة نفسها تُفهم بطرق مختلفة. اختر الجهاز، وحرّك عرض النبضة، وراقب الموجة والنتيجة.", host);
  var C = { m: "servo" }, S = { seen: {} };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["servo", "مؤازر Servo"], ["esc", "منظم سرعة ESC"], ["duty", "محرك عادي عبر ترانزستور"]], C.m, function (v) { C.m = v; rebuild(); }, "m");
  var ctlBox = el("div", null, null, host), ct;
  var grid = el("div", "vh-grid2", null, host), cv = canvas(grid, 420, 170), dv = canvas(grid, 180, 170), info = el("div", "fll-msg", "", host);
  function rebuild() {
    ctlBox.innerHTML = "";
    ct = C.m === "duty" ? U.controls(ctlBox, [{ id: "pw", label: "نسبة التشغيل Duty", min: 0, max: 100, value: 50, fmt: function (v) { return v + "%"; } }], draw)
                        : U.controls(ctlBox, [{ id: "pw", label: "عرض النبضة", min: 1000, max: 2000, step: 10, value: 1500, fmt: function (v) { return v + " µs"; } }], draw);
    S.seen[C.m] = 1; draw();
  }
  function draw() {
    var v = ct.v("pw"), g = cv.getContext("2d"), W = cv.width, H = cv.height, fg = css(host, "--muted", "#94a3b8");
    g.clearRect(0, 0, W, H); g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    var period = C.m === "duty" ? 1000 : 20000, high = C.m === "duty" ? period * v / 100 : v, shown = C.m === "duty" ? 3000 : 42000, sx = (W - 20) / shown, y0 = H - 30, y1 = 30;
    g.moveTo(10, y0);
    for (var t0 = 0; t0 < shown; t0 += period) { var a = 10 + t0 * sx, b = 10 + Math.min(shown, t0 + high) * sx, c = 10 + Math.min(shown, t0 + period) * sx; g.lineTo(a, y0); if (high > 0) { g.lineTo(a, y1); g.lineTo(b, y1); g.lineTo(b, y0); } g.lineTo(c, y0); }
    g.stroke(); g.fillStyle = fg; g.font = "11px sans-serif"; g.textAlign = "left";
    g.fillText(C.m === "duty" ? "1 kHz · 1 ms" : "50 Hz · 20 ms = 20000 µs", 10, H - 8);
    var d = dv.getContext("2d"); d.clearRect(0, 0, 180, 170); d.save(); d.translate(90, 100);
    var res;
    if (C.m === "servo") {
      var ang = (v - 1000) / 1000 * 180; res = "زاوية الذراع: <b>" + fx(ang, 0) + "°</b>";
      d.fillStyle = "rgba(148,163,184,.35)"; d.fillRect(-40, -12, 80, 40); d.rotate(-ang * Math.PI / 180); d.fillStyle = "#60a5fa"; d.fillRect(0, -5, 60, 10); d.beginPath(); d.arc(0, 0, 9, 0, 7); d.fill();
      if (Math.abs(ang - 90) < 2) S.mid = 1;
    } else {
      var pct = C.m === "esc" ? (v - 1000) / 10 : v; res = C.m === "esc" ? "دفع المحرك: <b>" + fx(pct, 0) + "%</b>" + (v <= 1050 ? " · هذه قيمة «توقف»: منظم السرعة يحتاجها عند التشغيل حتى يقبل الأوامر" : "") : "الجهد المتوسط على المحرك: <b>" + fx(12 * v / 100) + " V</b> من 12 V";
      d.strokeStyle = fg; d.lineWidth = 2; d.beginPath(); d.arc(0, 0, 50, 0, 7); d.stroke();
      d.rotate((performance.now() / 1000) * pct * 0.2); d.fillStyle = "#34d399"; d.fillRect(-48, -6, 96, 12);
      if (C.m === "esc" && pct >= 50) S.half = 1;
    }
    d.restore();
    info.innerHTML = res + "<br>" + (C.m === "servo" ? "المؤازر يقرأ <b>عرض النبضة</b>: 1000 µs طرف، و 1500 µs منتصف، و 2000 µs الطرف الآخر. التكرار 50 مرة في الثانية." :
      C.m === "esc" ? "منظم السرعة يقرأ عرض النبضة كالمؤازر تماماً، لكنه يحوّلها إلى سرعة دوران بدل زاوية." :
      "هنا العبرة <b>بنسبة الزمن</b> الذي تبقى فيه الإشارة عالية. الترانزستور يفتح ويغلق بسرعة، فيرى المحرك جهداً متوسطاً.");
    U.emit("vh_pwm", S);
  }
  rebuild();
  var tick = setInterval(function () { if (!document.body.contains(host)) return clearInterval(tick); if (C.m !== "servo") draw(); }, 60);
};

/* ============================================================ C48: arming and failsafe state machine */
L.vh_failsafe = function (host) {
  U.lab(host, "آلة الحالات: التسليح والأمان");
  el("p", "note", "العقل لا يدير المحركات إلا وهو «مسلّح»، ويتصرف تلقائياً عند فقد الإشارة أو ضعف البطارية. جرّب كل حالة، واقرأ السجل.", host);
  var st = { s: "DISARMED", thr: 0, link: true, cell: 4.1, gps: true }, S = {}, log = [];
  var NAMES = { DISARMED: "غير مسلّح", ARMED: "مسلّح", FAILSAFE: "أمان: فقد الإشارة", RTL: "عودة تلقائية", STOP: "توقف آمن" };
  var stBox = el("div", "vh-state", "", host);
  var ct = U.controls(host, [{ id: "thr", label: "ذراع الدفع", min: 0, max: 100, value: 0, fmt: function (v) { return v + "%"; } },
                             { id: "cell", label: "جهد كل خلية في البطارية", min: 3.2, max: 4.2, step: 0.05, value: 4.1, fmt: function (v) { return fx(v, 2) + " V"; } }], tick);
  var row = el("div", "seg vh-btns", null, host), bArm = btn(row, "🔓 تسليح", "btn primary"), bDis = btn(row, "🔒 نزع التسليح"), bLink = btn(row, "📡 اقطع الإشارة"), ck = U.checks(host, [{ id: "gps", label: "GPS يعمل", value: true }], tick);
  var lg = el("div", "vh-log", "", host);
  function add(m) { log.unshift(m); log = log.slice(0, 7); lg.innerHTML = log.map(function (x) { return "<div>" + x + "</div>"; }).join(""); }
  function render() {
    var cls = st.s === "ARMED" ? "ok" : st.s === "DISARMED" ? "" : "bad";
    stBox.className = "vh-state " + cls; stBox.innerHTML = "الحالة: <b>" + NAMES[st.s] + "</b> · الإشارة: " + (st.link ? "متصلة" : "<b>مقطوعة</b>") + " · البطارية: " + fx(st.cell, 2) + " V للخلية";
    bLink.textContent = st.link ? "📡 اقطع الإشارة" : "📡 أعد الإشارة";
    U.emit("vh_failsafe", S);
  }
  function tick() {
    st.thr = ct.v("thr"); st.cell = ct.v("cell"); st.gps = ck.v("gps");
    if (st.s === "ARMED" || st.s === "FAILSAFE") {
      if (st.cell <= 3.3) { st.s = st.gps ? "RTL" : "STOP"; add("⚠ البطارية حرجة (" + fx(st.cell, 2) + " V): " + (st.gps ? "عودة تلقائية إلى نقطة الانطلاق." : "لا GPS، فالتصرف الآمن هو الإيقاف.")); S.critical = 1; }
      else if (st.cell <= 3.5 && !st._warned) { st._warned = 1; add("🔔 البطارية منخفضة: حان وقت العودة."); S.lowWarn = 1; }
    }
    render();
  }
  bArm.onclick = function () {
    if (st.s !== "DISARMED") return add("مسلّح أصلاً.");
    if (st.thr > 5) { S.refused = 1; add("✋ رُفض التسليح: ذراع الدفع ليس عند الصفر. لو قُبل لانطلقت المحركات فجأة."); return render(); }
    if (!st.link) { add("✋ رُفض التسليح: لا إشارة من جهاز التحكم."); return render(); }
    if (st.cell <= 3.5) { add("✋ رُفض التسليح: البطارية ضعيفة."); return render(); }
    st.s = "ARMED"; st._warned = 0; S.armed = 1; add("✅ مسلّح. المحركات تستجيب للأوامر الآن."); render();
  };
  bDis.onclick = function () { st.s = "DISARMED"; add("🔒 نُزع التسليح: المحركات متوقفة ولا تستجيب."); render(); };
  bLink.onclick = function () {
    st.link = !st.link;
    if (!st.link) { add("📡 انقطعت الإشارة."); if (st.s === "ARMED") { st.s = st.gps ? "RTL" : "STOP"; S.fs = 1; add("🛟 أمان: " + (st.gps ? "عودة تلقائية إلى نقطة الانطلاق." : "لا GPS: إيقاف المحركات.")); } }
    else { add("📡 عادت الإشارة. التحكم يعود إليك بعد تبديل الوضع يدوياً."); }
    render();
  };
  render();
};
})();
