/* The Academy: databases track, part 2 (transactions, concurrency, internals, operations). */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function css(host, v, d) { var x = getComputedStyle(host).getPropertyValue(v).trim(); return x || d; }
function fx(v, d) { return (+v).toFixed(d == null ? 1 : d); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function B(t) { return "<bdi dir=ltr>" + t + "</bdi>"; }
function C(t) { return '<code dir="ltr">' + esc(t) + "</code>"; }
function cv(p, w, h) {
  var c = el("canvas", "vz-cv", null, p); c.width = w; c.height = h;
  var g = c.getContext("2d"), o = g.fillText;
  g.fillText = function (t, x, y, m) { t = String(t); var ar = /[\u0600-\u06FF]/.test(t); this.direction = ar ? "rtl" : "ltr"; if (ar) t = t.replace(/[0-9A-Za-z±−+\-][0-9A-Za-z°±.,:=×/+\-−%() ]*[0-9A-Za-z°%)]|[0-9A-Za-z]/g, function (r) { return "\u2066" + r + "\u2069"; }); return m == null ? o.call(this, t, x, y) : o.call(this, t, x, y, m); };
  return c;
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
var COL = { a: "#f59e0b", b: "#38bdf8", c: "#34d399", d: "#f472b6", e: "#a78bfa", f: "#f87171" };

/* ================================================================ B12: a transfer with and without a transaction */
L.txbank = function (host) {
  U.lab(host, "تحويل بين حسابين: ماذا لو انقطعت الكهرباء في المنتصف؟");
  el("p", "note", "التحويل أمران: خصم من حساب سامر، ثم إضافة إلى حساب ريم. اختر الطريقة، وقرر إن كان العطل سيحدث بين الأمرين، ثم نفّذ.", host);
  var S = {}, C2 = { m: "none" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["none", "بلا معاملة"], ["tx", "داخل معاملة BEGIN … COMMIT"]], "none", function (v) { C2.m = v; reset(); }, "m");
  var ck = U.checks(host, [{ id: "crash", label: "⚡ انقطاع الكهرباء بين الأمرين", value: true }], reset);
  var row = el("div", "seg", null, host), go = btn(row, "▶ نفّذ التحويل 100", "btn primary"), rs = btn(row, "↺ ابدأ من جديد");
  var box = el("div", "vh-grid2", null, host), acc = el("div", "vz-info", "", box), log = el("div", "vz-info", "", box), msg = el("div", "fll-msg", "", host);
  var st;
  function reset() { st = { a: 500, b: 300, lines: [], done: false }; draw(); msg.innerHTML = "المجموع قبل التحويل: <b>800</b>. هذا الرقم يجب ألا يتغير مهما حدث."; }
  function draw() {
    acc.innerHTML = "<h4>الحسابات</h4><table class='vz-t'><tr><td>سامر</td><td dir=ltr><b>" + st.a + "</b></td></tr><tr><td>ريم</td><td dir=ltr><b>" + st.b + "</b></td></tr><tr><td>المجموع</td><td dir=ltr><b style='color:" + (st.a + st.b === 800 ? COL.c : COL.f) + "'>" + (st.a + st.b) + "</b></td></tr></table>";
    log.innerHTML = "<h4>ما نفّذته القاعدة</h4>" + (st.lines.length ? st.lines.map(function (l) { return "<div>" + l + "</div>"; }).join("") : "<p class='muted'>لا شيء بعد</p>");
  }
  go.onclick = function () {
    if (st.done) return; st.done = true; var crash = ck.v("crash"), tx = C2.m === "tx";
    if (tx) st.lines.push(C("BEGIN;"));
    st.lines.push(C("UPDATE accounts SET balance = balance - 100 WHERE id = 1;")); st.a -= 100;
    if (crash) {
      st.lines.push("<b style='color:" + COL.f + "'>⚡ انقطعت الكهرباء. أُعيد تشغيل الخادم.</b>");
      if (tx) { st.lines.push("القاعدة تقرأ سجلها عند الإقلاع: معاملة لم تكتمل ← تُلغى."); st.a += 100; msg.innerHTML = "✅ <b>الذرية:</b> المعاملة لم تُثبَّت، فأُلغي الخصم تلقائياً. لا مال ضائع: المجموع ما زال 800."; S.saved = 1; }
      else { msg.innerHTML = "❌ الخصم ثُبّت وحده، والإضافة لم تحدث أبداً. اختفت 100 من النظام."; S.lost = 1; }
    } else {
      st.lines.push(C("UPDATE accounts SET balance = balance + 100 WHERE id = 2;")); st.b += 100;
      if (tx) st.lines.push(C("COMMIT;"));
      msg.innerHTML = "✅ نجح التحويل. " + (tx ? "وبعد COMMIT صار دائماً: لن يضيع حتى لو انقطعت الكهرباء بعد لحظة." : "لكن نجاحه كان حظاً: جرّب مع الانقطاع.");
    }
    draw(); U.emit("txbank", S);
  };
  rs.onclick = reset; reset();
  /* ACID cards */
  var ac = el("div", "vh-list", null, host);
  [["A", "الذرية Atomicity", "كل أوامر المعاملة تنجح معاً، أو تُلغى معاً. لا نصف تحويل."], ["C", "الاتساق Consistency", "المعاملة تنقل القاعدة من حالة صحيحة إلى حالة صحيحة: القيود والمفاتيح تبقى محترمة."], ["I", "العزل Isolation", "المعاملات المتزامنة لا ترى أنصاف أعمال بعضها، بحسب مستوى العزل."], ["D", "الديمومة Durability", "بعد COMMIT يُكتب التغيير في السجل على القرص، فيبقى بعد أي انقطاع."]].forEach(function (a) {
    var r = el("div", "vh-row", "<b>" + a[0] + " · " + a[1] + "</b> <span class='muted'>(اضغط)</span><div class='vh-why'></div>", ac);
    r.onclick = function () { r.querySelector(".vh-why").textContent = a[2]; S["k" + a[0]] = 1; S.nk = ["A", "C", "I", "D"].filter(function (k) { return S["k" + k]; }).length; U.emit("txbank", S); };
  });
};

/* ================================================================ B13: isolation levels */
L.isosim = function (host) {
  U.lab(host, "مستويات العزل: معاملتان في اللحظة نفسها");
  el("p", "note", "اختر الظاهرة ومستوى العزل، ثم تقدّم خطوة خطوة. المعاملة T1 على اليمين، و T2 على اليسار. الحساب رقم 1 رصيده 500.", host);
  var SC = {
    dirty: ["قراءة قذرة", [
      ["T1", "BEGIN;\nUPDATE accounts SET balance = 0 WHERE id = 1;", "التغيير لم يُثبَّت بعد."],
      ["T2", "SELECT balance FROM accounts WHERE id = 1;", "النتيجة 500: لا يرى إلا ما ثُبّت.", "النتيجة 0: رأى تغييراً لم يُثبَّت!"],
      ["T1", "ROLLBACK;", "أُلغي التغيير. الرصيد الحقيقي 500 دائماً."],
      ["T2", "COMMIT;", "قراره مبني على 500: صحيح.", "❌ قراره مبني على رصيد 0 لم يوجد أبداً."]]],
    nonrep: ["قراءة غير قابلة للتكرار", [
      ["T2", "BEGIN;\nSELECT balance FROM accounts WHERE id = 1;", "النتيجة 500."],
      ["T1", "UPDATE accounts SET balance = 300 WHERE id = 1;\nCOMMIT;", "ثُبّت التغيير."],
      ["T2", "SELECT balance FROM accounts WHERE id = 1;", "النتيجة 500: القراءة ثابتة داخل معاملتك.", "النتيجة 300: القيمة تغيرت داخل معاملتك نفسها!"]]],
    phantom: ["صف شبح", [
      ["T2", "BEGIN;\nSELECT COUNT(*) FROM accounts WHERE balance > 100;", "النتيجة 2."],
      ["T1", "INSERT INTO accounts VALUES (4, 'هبة', 1000);\nCOMMIT;", "ثُبّت الصف الجديد."],
      ["T2", "SELECT COUNT(*) FROM accounts WHERE balance > 100;", "النتيجة 2: العدد ثابت.", "النتيجة 3: ظهر صف «شبح» لم يكن موجوداً!"]]],
    lost: ["تحديث ضائع", [
      ["T1", "BEGIN;\nSELECT balance FROM accounts WHERE id = 1;", "قرأ 500."],
      ["T2", "BEGIN;\nSELECT balance FROM accounts WHERE id = 1;", "قرأ 500 أيضاً."],
      ["T1", "UPDATE accounts SET balance = 600 WHERE id = 1;  -- 500 + 100\nCOMMIT;", "ثُبّت 600."],
      ["T2", "UPDATE accounts SET balance = 450 WHERE id = 1;  -- 500 − 50\nCOMMIT;", "❌ رُفض بخطأ تسلسل. يُعيد T2 المحاولة: يقرأ 600 ويكتب 550 ✅", "النتيجة 450: ضاع إيداع 100. الصحيح 550!"]]] };
  var LV = [["ru", "Read Uncommitted"], ["rc", "Read Committed"], ["rr", "Repeatable Read"], ["s", "Serializable"]];
  var HAP = { dirty: { ru: 1, rc: 0, rr: 0, s: 0 }, nonrep: { ru: 1, rc: 1, rr: 0, s: 0 }, phantom: { ru: 1, rc: 1, rr: 1, s: 0 }, lost: { ru: 1, rc: 1, rr: 0, s: 0 } };
  var NOTE = { "phantom-rr": "المعيار يسمح به هنا، لكن PostgreSQL و MySQL يمنعانه عملياً في القراءات العادية لأنهما يقرآن من لقطة ثابتة.", "lost-rr": "هذا سلوك PostgreSQL. أما MySQL في هذا المستوى فقد يضيع التحديث، فاستعمل FOR UPDATE أو تحديثاً ذرياً.", "lost-rc": "في المستوى الافتراضي لأغلب القواعد يحدث هذا. الحل في الفصل التالي." };
  var C2 = { sc: "dirty", lv: "rc", i: 0 }, S = { seen: {} };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["dirty", "قراءة قذرة"], ["nonrep", "قراءة غير متكررة"], ["phantom", "صف شبح"], ["lost", "تحديث ضائع"]], "dirty", function (v) { C2.sc = v; C2.i = 0; draw(); }, "sc");
  var cfg2 = el("div", "vl-cfg", null, host);
  U.seg(cfg2, LV, "rc", function (v) { C2.lv = v; C2.i = 0; draw(); }, "lv");
  var row = el("div", "seg", null, host), nx = btn(row, "⏭ الخطوة التالية", "btn primary"), all = btn(row, "⏩ كل الخطوات"), rs = btn(row, "↺ من البداية");
  var tl = el("div", "iso-tl", "", host), msg = el("div", "fll-msg", "", host);
  function draw() {
    var sc = SC[C2.sc], hap = HAP[C2.sc][C2.lv], h = "<table class='vz-t iso'><tr><th>T1</th><th>T2</th></tr>";
    sc[1].forEach(function (s, k) {
      var shown = k < C2.i, res = s[3] && hap ? s[3] : s[2], cell = shown ? "<pre dir=ltr>" + esc(s[1]) + "</pre><div class='" + (s[3] && hap ? "bad" : "") + "'>" + res + "</div>" : "<span class='muted'>…</span>";
      h += "<tr><td>" + (s[0] === "T1" ? cell : "") + "</td><td>" + (s[0] === "T2" ? cell : "") + "</td></tr>";
    });
    tl.innerHTML = h + "</table>";
    if (C2.i >= sc[1].length) {
      var key = C2.sc + "-" + C2.lv;
      msg.innerHTML = (hap ? "❌ في مستوى <b>" + B(LV.filter(function (l) { return l[0] === C2.lv; })[0][1]) + "</b> تحدث ظاهرة «" + sc[0] + "»." : "✅ هذا المستوى يمنع ظاهرة «" + sc[0] + "».") + (NOTE[key] ? "<br>" + NOTE[key] : "");
      S.seen[key] = hap ? "y" : "n"; S.n = Object.keys(S.seen).length;
      ["dirty", "nonrep", "phantom", "lost"].forEach(function (z) { if (S.seen[z + "-ru"] === "y" || S.seen[z + "-rc"] === "y" || S.seen[z + "-rr"] === "y") S["h_" + z] = 1; });
      if (S.seen["lost-rc"] === "y") S.lostRC = 1; if (S.seen["phantom-s"] === "n") S.phS = 1;
      U.emit("isosim", S);
    } else msg.innerHTML = "الخطوة " + C2.i + " من " + sc[1].length;
  }
  nx.onclick = function () { if (C2.i < SC[C2.sc][1].length) C2.i++; draw(); };
  all.onclick = function () { C2.i = SC[C2.sc][1].length; draw(); };
  rs.onclick = function () { C2.i = 0; draw(); };
  draw();
};

/* ================================================================ B14: locks and deadlocks */
L.deadlock = function (host) {
  U.lab(host, "الأقفال والجمود: من ينتظر من؟");
  el("p", "note", "T1 تحوّل من الحساب A إلى B، و T2 تحوّل من B إلى A. كل تعديل يقفل صفه حتى نهاية المعاملة. تقدّم بكل معاملة بالترتيب الذي تريده.", host);
  var S = {}, ck = U.checks(host, [{ id: "ord", label: "ترتيب ثابت: كل معاملة تقفل الحساب الأصغر رقماً أولاً", value: false }], reset);
  var row = el("div", "seg", null, host), b1 = btn(row, "▶ T1: الخطوة التالية", "btn primary"), b2 = btn(row, "▶ T2: الخطوة التالية", "btn primary"), rs = btn(row, "↺ من البداية");
  var c = cv(host, 760, 260), msg = el("div", "fll-msg", "", host), st;
  function plan(t) { return t === 1 || ck.v("ord") ? ["A", "B", "C"] : ["B", "A", "C"]; }
  function reset() { st = { lock: {}, pc: { 1: 0, 2: 0 }, wait: {}, dead: false, done: {}, aborted: {}, log: [] }; draw(); msg.innerHTML = "اضغط الأزرار بالتناوب: T1 ثم T2 ثم T1…"; }
  function step(t) {
    if (st.done[t] || st.aborted[t]) return;
    var a = plan(t)[st.pc[t]], o = t === 1 ? 2 : 1;
    if (a === "C") { st.log.push("T" + t + ": COMMIT، وتحررت أقفالها"); for (var k in st.lock) if (st.lock[k] === t) delete st.lock[k]; st.done[t] = 1; st.wait = {}; if (st.done[1] && st.done[2]) { msg.innerHTML = "✅ انتهت المعاملتان بنجاح."; if (ck.v("ord")) S.fixed = 1; } else msg.innerHTML = "T" + t + " انتهت. المعاملة الأخرى تستطيع المتابعة."; }
    else if (!st.lock[a] || st.lock[a] === t) { st.lock[a] = t; st.pc[t]++; delete st.wait[t]; st.log.push("T" + t + ": UPDATE الحساب " + a + " ← قفلته"); msg.innerHTML = "T" + t + " أخذت قفل الحساب " + a + "."; }
    else {
      st.wait[t] = a; st.log.push("T" + t + ": تريد " + a + " لكنه مقفول عند T" + o + " ← تنتظر"); msg.innerHTML = "⏳ T" + t + " تنتظر T" + o + ".";
      if (st.wait[o] && st.lock[st.wait[o]] === t) {
        st.dead = true; S.dead = 1; st.aborted[2] = 1; for (k in st.lock) if (st.lock[k] === 2) delete st.lock[k]; st.wait = {};
        st.log.push("💥 جمود! القاعدة تكشفه وتلغي T2 بخطأ deadlock detected");
        msg.innerHTML = "💥 <b>جمود Deadlock:</b> كل معاملة تنتظر قفلاً تملكه الأخرى، ولن تتحرك أي منهما أبداً. القاعدة تكشف الدائرة وتلغي إحداهما (هنا T2)، وعلى التطبيق إعادة محاولتها.";
      }
    }
    draw(); U.emit("deadlock", S);
  }
  function draw() {
    var g = c.getContext("2d"), tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 260);
    var P = { T1: [560, 70], T2: [560, 190], A: [380, 70], B: [380, 190] };
    function node(k, col, label) { var p = P[k]; g.fillStyle = col; rrect(g, p[0] - 55, p[1] - 26, 110, 52, 12); g.fill(); g.fillStyle = "#111"; g.font = "bold 15px sans-serif"; g.textAlign = "center"; g.fillText(label, p[0], p[1] + 5); }
    function arrow(a, b, col, txt) { var p = P[a], q = P[b], dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy), ux = dx / L2, uy = dy / L2, x1 = p[0] + ux * 60, y1 = p[1] + uy * 32, x2 = q[0] - ux * 60, y2 = q[1] - uy * 32; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - ux * 12 - uy * 7, y2 - uy * 12 + ux * 7); g.lineTo(x2 - ux * 12 + uy * 7, y2 - uy * 12 - ux * 7); g.fill(); g.lineWidth = 1; g.font = "12px sans-serif"; g.fillText(txt, (x1 + x2) / 2 + 14, (y1 + y2) / 2 - 6); }
    for (var k in st.lock) arrow(k, "T" + st.lock[k], COL.c, "يملكه");
    for (k in st.wait) arrow("T" + k, st.wait[k], COL.f, "ينتظر");
    node("A", "#cbd5e1", "الحساب A"); node("B", "#cbd5e1", "الحساب B");
    node("T1", st.done[1] ? COL.c : COL.a, "T1"); node("T2", st.aborted[2] ? COL.f : st.done[2] ? COL.c : COL.b, st.aborted[2] ? "T2 ✖" : "T2");
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left";
    st.log.slice(-8).forEach(function (l, i) { g.fillStyle = /جمود/.test(l) ? COL.f : mu; g.fillText(l, 12, 24 + i * 28); });
    g.fillStyle = tx; g.textAlign = "center"; g.fillText("T1: " + plan(1).slice(0, 2).join(" → ") + "     T2: " + plan(2).slice(0, 2).join(" → "), 470, 252);
  }
  b1.onclick = function () { step(1); }; b2.onclick = function () { step(2); }; rs.onclick = reset; reset();
};

/* ================================================================ B15: the wallet race */
L.wallet = function (host) {
  U.lab(host, "مختبر المحفظة: طلبان يسحبان في اللحظة نفسها");
  el("p", "note", "الرصيد 100. يصل طلبان معاً، كل منهما يسحب 70. القاعدة الصحيحة: ينجح واحد فقط، ويُرفض الثاني. اختر طريقة الكتابة وشاهد التداخل.", host);
  var M = {
    naive: ["قراءة ثم كتابة", [
      ["R1", "SELECT balance FROM wallets WHERE id = 1;", "100"], ["R2", "SELECT balance FROM wallets WHERE id = 1;", "100"],
      ["R1", "-- 100 ≥ 70 ✓\nUPDATE wallets SET balance = 30 WHERE id = 1;", "الرصيد 30"], ["R2", "-- 100 ≥ 70 ✓\nUPDATE wallets SET balance = 30 WHERE id = 1;", "الرصيد 30"]], 30, 140],
    atomic: ["تحديث ذري مشروط", [
      ["R1", "UPDATE wallets SET balance = balance - 70\nWHERE id = 1 AND balance >= 70;", "صف واحد تغيّر ← نجح، الرصيد 30"],
      ["R2", "UPDATE wallets SET balance = balance - 70\nWHERE id = 1 AND balance >= 70;", "0 صفوف تغيّرت ← الرصيد غير كافٍ، رُفض"]], 30, 70],
    lock: ["قفل الصف FOR UPDATE", [
      ["R1", "BEGIN;\nSELECT balance FROM wallets WHERE id = 1 FOR UPDATE;", "100، والصف مقفول"],
      ["R2", "BEGIN;\nSELECT balance FROM wallets WHERE id = 1 FOR UPDATE;", "⏳ ينتظر حتى يتحرر القفل"],
      ["R1", "UPDATE wallets SET balance = 30 WHERE id = 1;\nCOMMIT;", "الرصيد 30، تحرر القفل"],
      ["R2", "-- → 30\nROLLBACK;  -- 30 < 70", "يكمل الآن فيقرأ 30، فيُرفض: الرصيد غير كافٍ"]], 30, 70],
    ver: ["قفل متفائل بعمود الإصدار", [
      ["R1", "SELECT balance, version FROM wallets WHERE id = 1;", "100، الإصدار 7"], ["R2", "SELECT balance, version FROM wallets WHERE id = 1;", "100، الإصدار 7"],
      ["R1", "UPDATE wallets SET balance = 30, version = 8\nWHERE id = 1 AND version = 7;", "صف واحد ← نجح"],
      ["R2", "UPDATE wallets SET balance = 30, version = 8\nWHERE id = 1 AND version = 7;", "0 صفوف: أحد غيّره قبلي ← أعيد القراءة: 30 < 70 ← رُفض"]], 30, 70] };
  var C2 = { m: "naive", i: 0 }, S = { ok: {} };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["naive", "قراءة ثم كتابة"], ["atomic", "تحديث ذري"], ["lock", "FOR UPDATE"], ["ver", "عمود الإصدار"]], "naive", function (v) { C2.m = v; C2.i = 0; draw(); }, "m");
  var row = el("div", "seg", null, host), nx = btn(row, "⏭ الخطوة التالية", "btn primary"), all = btn(row, "⏩ كل الخطوات"), rs = btn(row, "↺ من البداية");
  var tl = el("div", "iso-tl", "", host), msg = el("div", "fll-msg", "", host);
  function draw() {
    var m = M[C2.m], h = "<table class='vz-t iso'><tr><th>الطلب R1</th><th>الطلب R2</th></tr>";
    m[1].forEach(function (s, k) { var cell = k < C2.i ? "<pre dir=ltr>" + esc(s[1]) + "</pre><div>" + s[2] + "</div>" : "<span class='muted'>…</span>"; h += "<tr><td>" + (s[0] === "R1" ? cell : "") + "</td><td>" + (s[0] === "R2" ? cell : "") + "</td></tr>"; });
    tl.innerHTML = h + "</table>";
    if (C2.i >= m[1].length) {
      var bad = m[3] > 70;
      msg.innerHTML = "الرصيد النهائي <b>" + B(m[2]) + "</b> · المسحوب فعلاً <b>" + B(m[3]) + "</b> · " + (bad ? "❌ <b>سباق Race Condition:</b> نجح الطلبان معاً، فسُحب 140 من رصيد 100. كل طلب قرأ قيمة قديمة وبنى عليها." : "✅ نجح طلب واحد، ورُفض الثاني. الحساب سليم.");
      if (bad) S.race = 1; else S.ok[C2.m] = 1; S.nok = Object.keys(S.ok).length; U.emit("wallet", S);
    } else msg.innerHTML = "الخطوة " + C2.i + " من " + m[1].length;
  }
  nx.onclick = function () { if (C2.i < M[C2.m][1].length) C2.i++; draw(); };
  all.onclick = function () { C2.i = M[C2.m][1].length; draw(); };
  rs.onclick = function () { C2.i = 0; draw(); }; draw();
  /* idempotency */
  el("h4", null, "النقرة المزدوجة وإعادة المحاولة", host);
  el("p", "note", "المستخدم ضغط «ادفع 20» مرتين، أو أعاد التطبيق الطلب لأن الرد تأخر. كم مرة سيُخصم؟", host);
  var ck = U.checks(host, [{ id: "key", label: "أرسل مفتاح منع التكرار Idempotency-Key مع الطلب", value: false }], function () { log = []; bal = 100; seen = {}; show(); });
  var r2 = el("div", "seg", null, host), pay = btn(r2, "💳 ادفع 20 (نقرة مزدوجة)", "btn primary"), out = el("div", "vz-info", "", host), log = [], bal = 100, seen = {}, n = 0;
  function show() { out.innerHTML = "<b>الرصيد: " + B(bal) + "</b>" + (log.length ? "<table class='vz-t'>" + log.map(function (l) { return "<tr><td>" + l + "</td></tr>"; }).join("") + "</table>" : ""); }
  pay.onclick = function () {
    n++; var key = "pay-" + n;
    for (var k = 0; k < 2; k++) {
      if (ck.v("key") && seen[key]) { log.push("الطلب " + (k + 1) + " · المفتاح " + B(key) + " · مكرر ← يُعاد الرد المحفوظ، بلا خصم جديد"); S.idem = 1; }
      else { bal -= 20; seen[key] = 1; log.push("الطلب " + (k + 1) + (ck.v("key") ? " · المفتاح " + B(key) : "") + " · خُصم 20"); if (!ck.v("key")) S.double = 1; }
    }
    show(); U.emit("wallet", S);
  };
  show();
};

/* ================================================================ B19: B-tree */
L.btree = function (host) {
  U.lab(host, "الفهرس من الداخل: شجرة B-Tree");
  el("p", "note", "الفهرس شجرة مرتبة: كل عقدة فيها حتى 3 مفاتيح. عند البحث تنزل من الجذر، وتقارن بضع مرات فقط بدل المرور على كل الصفوف. أضف قيماً وابحث.", host);
  var S = {}, root = null, n = 0, path = [], found = null, cmp = 0;
  function Node(keys, kids) { return { k: keys, c: kids || null }; }
  function ins(nd, key) {
    if (!nd.c) { nd.k.push(key); nd.k.sort(function (a, b) { return a - b; }); }
    else { var i = 0; while (i < nd.k.length && key > nd.k[i]) i++; var sp = ins(nd.c[i], key); if (sp) { nd.k.splice(i, 0, sp[0]); nd.c.splice(i + 1, 0, sp[1]); } }
    if (nd.k.length > 3) { var mid = nd.k[2], right = Node(nd.k.slice(3), nd.c ? nd.c.slice(3) : null); nd.k = nd.k.slice(0, 2); if (nd.c) nd.c = nd.c.slice(0, 3); return [mid, right]; }
    return null;
  }
  function add(key) { if (!root) root = Node([key]); else { var sp = ins(root, key); if (sp) root = Node([sp[0]], [root, sp[1]]); } n++; }
  function has(nd, key) { if (!nd) return false; if (nd.k.indexOf(key) >= 0) return true; if (!nd.c) return false; var i = 0; while (i < nd.k.length && key > nd.k[i]) i++; return has(nd.c[i], key); }
  function depth(nd) { return nd ? 1 + (nd.c ? depth(nd.c[0]) : 0) : 0; }
  function addRand(m) { for (var j = 0; j < m; j++) { var v; do { v = 1 + Math.floor(Math.random() * 999); } while (has(root, v)); add(v); } path = []; found = null; draw(); }
  var row = el("div", "seg", null, host), a1 = btn(row, "➕ أضف 5 قيم"), a2 = btn(row, "➕ أضف 20 قيمة"), rs = btn(row, "↺ ابدأ من جديد");
  var r2 = el("div", "seg", null, host), inp = el("input", null, null, r2); inp.type = "number"; inp.placeholder = "رقم للبحث"; inp.style.width = "120px"; var sb = btn(r2, "🔎 ابحث", "btn primary");
  var c = cv(host, 760, 300), msg = el("div", "fll-msg", "", host);
  sb.onclick = function () {
    var key = +inp.value; if (!root || !inp.value) return; path = []; cmp = 0; var nd = root;
    while (nd) { path.push(nd); var i = 0; while (i < nd.k.length && key > nd.k[i]) { i++; cmp++; } if (i < nd.k.length) cmp++; if (nd.k[i] === key) { found = nd; break; } if (!nd.c) { found = null; break; } nd = nd.c[i]; }
    msg.innerHTML = (found ? "✅ وُجد" : "❌ غير موجود") + " بعد <b>" + B(cmp) + "</b> مقارنة، في <b>" + B(path.length) + "</b> عقد. البحث بلا فهرس يمر على <b>" + B(n) + "</b> صفاً.";
    if (n >= 25 && cmp <= 12) S.fast = 1; S.searched = 1; draw(); U.emit("btree", S);
  };
  a1.onclick = function () { addRand(5); }; a2.onclick = function () { addRand(20); };
  rs.onclick = function () { root = null; n = 0; addRand(8); };
  function draw() {
    var g = c.getContext("2d"), tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 300);
    var levels = [], q = root ? [root] : [];
    while (q.length) { levels.push(q); var nq = []; q.forEach(function (x) { if (x.c) nq = nq.concat(x.c); }); q = nq; }
    var pos = new Map(), H = Math.min(80, 260 / Math.max(1, levels.length));
    levels.forEach(function (lv, li) {
      var tot = lv.length, w = Math.min(110, 740 / tot - 4), gap = (740 - tot * w) / (tot + 1), y = 14 + li * H;
      lv.forEach(function (nd, i) {
        var x = 10 + gap + i * (w + gap); pos.set(nd, [x + w / 2, y, w]);
        var on = path.indexOf(nd) >= 0; g.fillStyle = nd === found ? "rgba(52,211,153,.35)" : on ? "rgba(245,158,11,.3)" : "rgba(148,163,184,.14)"; rrect(g, x, y, w, 26, 6); g.fill();
        g.strokeStyle = on ? COL.a : "rgba(148,163,184,.5)"; g.stroke(); var txt = nd.k.join(" "); g.fillStyle = tx; g.font = Math.round(clamp((w - 4) / (txt.length * 0.62), 7, 12)) + "px monospace"; g.textAlign = "center"; g.fillText(txt, x + w / 2, y + 17);
      });
    });
    levels.forEach(function (lv) { lv.forEach(function (nd) { if (!nd.c) return; var p = pos.get(nd); nd.c.forEach(function (ch) { var q2 = pos.get(ch); g.strokeStyle = path.indexOf(ch) >= 0 && path.indexOf(nd) >= 0 ? COL.a : "rgba(148,163,184,.35)"; g.beginPath(); g.moveTo(p[0], p[1] + 26); g.lineTo(q2[0], q2[1]); g.stroke(); }); }); });
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("عدد القيم " + n + " · عمق الشجرة " + depth(root), 10, 294);
    S.depth = depth(root); S.n = n; U.emit("btree", S);
  }
  addRand(8);
};

/* ================================================================ B19b: composite index prefix */
L.idxprefix = function (host) {
  U.lab(host, "الفهرس المركّب: هل يستعمله الاستعلام؟");
  el("p", "note", "عندنا الفهرس: CREATE INDEX ix ON employees(dept_id, salary). هو مرتب بالقسم أولاً، ثم بالراتب داخل كل قسم، كدليل هاتف مرتب بالعائلة ثم الاسم.", host);
  var Q = [["WHERE dept_id = 2 AND salary > 800", "full", "العمودان في الشرط، بالترتيب الذي يناسب الفهرس."], ["WHERE dept_id = 2", "part", "العمود الأول وحده يكفي ليستعمل الفهرس: كالبحث عن عائلة كاملة في الدليل."], ["WHERE salary > 800", "no", "بلا العمود الأول، لا يعرف الفهرس من أين يبدأ: كالبحث عن كل من اسمه «أحمد» في دليل مرتب بالعائلة."], ["WHERE salary = 900 AND dept_id = 2", "full", "ترتيب الشروط في WHERE لا يهم. المهم أي الأعمدة موجودة."], ["WHERE dept_id = 2 ORDER BY salary", "full", "يجد القسم، والرواتب داخله مرتبة أصلاً: لا حاجة لفرز إضافي."], ["WHERE dept_id + 0 = 2", "no", "أي حساب أو دالة على العمود تمنع استعمال الفهرس عادة."]];
  var S = { ok: 0 }, box = el("div", "vh-list", null, host);
  Q.forEach(function (q) {
    var r = el("div", "vh-row", "<code dir=ltr>" + esc(q[0]) + "</code><div class='seg vh-seg'></div><div class='vh-why muted'></div>", box), seg = r.querySelector(".vh-seg"), why = r.querySelector(".vh-why"), got = false;
    [["full", "يستعمله بالكامل"], ["part", "جزئياً"], ["no", "لا يستعمله"]].forEach(function (o) {
      var b = btn(seg, o[1]); b.onclick = function () { if (got) return; if (o[0] === q[1]) { got = true; b.classList.add("on"); r.classList.add("ok"); why.textContent = q[2]; S.ok++; U.emit("idxprefix", S); } else { b.classList.add("bad"); why.textContent = "فكّر في دليل الهاتف: هل تعرف من أين تبدأ؟"; } };
    });
  });
};

/* ================================================================ B20: N+1 */
L.n1sim = function (host) {
  U.lab(host, "مشكلة N+1: كم استعلاماً يرسل الكود فعلاً؟");
  el("p", "note", "نعرض قائمة أجهزة، ولكل جهاز اسم قسمه. الكود يبدو بريئاً، لكن مكتبة ORM قد ترسل استعلاماً لكل صف.", host);
  var S = {}, C2 = { m: "lazy" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["lazy", "تحميل كسول (حلقة)"], ["join", "JOIN واحد"], ["in", "استعلامان بـ IN"]], "lazy", function (v) { C2.m = v; calc(); }, "m");
  var ct = U.controls(host, [{ id: "n", label: "عدد الأجهزة", min: 5, max: 500, value: 20 }, { id: "lat", label: "زمن الذهاب والعودة إلى القاعدة", min: 1, max: 50, value: 5, fmt: function (v) { return v + " ms"; } }], calc);
  var code = el("pre", "code", "", host), out = el("div", "iso-tl", "", host), msg = el("div", "fll-msg", "", host);
  var CODE = { lazy: "const devices = await Device.findAll();          // استعلام 1\nfor (const d of devices) {\n  const dept = await d.getDepartment();        // استعلام لكل جهاز!\n  print(d.name, dept.name);\n}", join: "const devices = await Device.findAll({ include: Department });\n// SELECT ... FROM devices JOIN departments ON ...", in: "const devices = await Device.findAll();\nconst ids = [...new Set(devices.map(d => d.deptId))];\nconst depts = await Department.findAll({ where: { id: ids } });\n// SELECT ... FROM departments WHERE id IN (1, 2, 3, ...)" };
  function calc() {
    var N = ct.v("n"), lat = ct.v("lat"), q = C2.m === "lazy" ? N + 1 : C2.m === "join" ? 1 : 2, t = q * lat + N * 0.02;
    code.textContent = CODE[C2.m]; code.dir = "ltr";
    var lines = [];
    if (C2.m === "lazy") { lines.push("SELECT * FROM devices;"); for (var i = 1; i <= Math.min(N, 6); i++) lines.push("SELECT * FROM departments WHERE id = " + ((i % 4) + 1) + ";"); if (N > 6) lines.push("… و " + (N - 6) + " استعلاماً آخر مثله"); }
    else if (C2.m === "join") lines.push("SELECT d.*, p.name FROM devices d JOIN departments p ON p.id = d.dept_id;");
    else { lines.push("SELECT * FROM devices;"); lines.push("SELECT * FROM departments WHERE id IN (1, 2, 3, 4);"); }
    out.innerHTML = "<table class='vz-t'>" + lines.map(function (l, i) { return /^…/.test(l) ? "<tr><td></td><td>" + esc(l) + "</td></tr>" : "<tr><td dir=ltr>" + (i + 1) + "</td><td dir=ltr><code>" + esc(l) + "</code></td></tr>"; }).join("") + "</table>";
    msg.innerHTML = "عدد الاستعلامات: <b>" + B(q) + "</b> · الزمن التقريبي: <b>" + B(fx(t, 0) + " ms") + "</b>" + (q > 50 ? "<br>❌ الصفحة بطيئة، والقاعدة مشغولة بمئات الطلبات الصغيرة. والمشكلة لا تظهر أثناء التطوير بعشرة صفوف." : "");
    if (C2.m === "lazy" && N >= 100) S.slow = 1; if (C2.m !== "lazy" && N >= 100) S.fast = 1; U.emit("n1sim", S);
  }
  calc();
};

/* ================================================================ B21: backups, RPO and RTO */
L.rpo = function (host) {
  U.lab(host, "النسخ الاحتياطي: كم بيانات ستخسر، وكم ستنتظر؟");
  el("p", "note", "اختر خطة النسخ، ثم نوع الكارثة. الخط الزمني يبين آخر نقطة تستطيع العودة إليها، وما يضيع بعدها.", host);
  var S = {}, C2 = { f: "disk" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["disk", "💽 تلف القرص"], ["del", "🗑 حذف بالخطأ"], ["ransom", "🔒 برنامج فدية"]], "disk", function (v) { C2.f = v; calc(); }, "f");
  var ct = U.controls(host, [{ id: "h", label: "نسخة كاملة كل", min: 1, max: 168, value: 24, fmt: function (v) { return v + " ساعة"; } }, { id: "gb", label: "حجم القاعدة", min: 1, max: 500, value: 50, fmt: function (v) { return v + " GB"; } }], calc);
  var ck = U.checks(host, [{ id: "wal", label: "أرشفة السجل باستمرار (WAL أو binlog)", value: false }, { id: "off", label: "نسخة خارج الخادم، غير قابلة للتعديل", value: false }, { id: "test", label: "نجرب الاستعادة دورياً", value: false }], calc);
  var c = cv(host, 760, 170), msg = el("div", "fll-msg", "", host);
  function calc() {
    var h = ct.v("h"), wal = ck.v("wal"), off = ck.v("off"), f = C2.f, lostH, rto, ok = true, why = "";
    var failAt = h * 0.8;
    if (f === "ransom" && !off) { ok = false; lostH = Infinity; why = "البرنامج شفّر الخادم ونسخه المحفوظة عليه أيضاً. لا شيء يُستعاد."; }
    else if (wal) { lostH = 5 / 60; why = f === "del" ? "الاستعادة إلى نقطة زمنية PITR: نعود إلى ما قبل الحذف بدقيقة، ثم نكمل." : "نستعيد آخر نسخة كاملة، ثم نعيد تطبيق السجل حتى لحظة العطل تقريباً."; }
    else { lostH = failAt; why = "نعود إلى آخر نسخة كاملة فقط. كل ما كُتب بعدها ضاع."; }
    rto = ct.v("gb") / 100 + (wal ? 0.3 : 0) + (ck.v("test") ? 0 : 1.5);
    var g = c.getContext("2d"), tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 170);
    var x0 = 30, w = 700, span = h * 1.2, X = function (t) { return x0 + t / span * w; };
    g.strokeStyle = "rgba(148,163,184,.5)"; g.beginPath(); g.moveTo(x0, 80); g.lineTo(x0 + w, 80); g.stroke();
    [0, h].forEach(function (t) { if (t > span) return; g.fillStyle = COL.c; g.fillRect(X(t) - 3, 62, 6, 36); g.fillStyle = mu; g.font = "11px sans-serif"; g.textAlign = "center"; g.fillText("نسخة كاملة", X(t), 56); });
    if (wal) { g.strokeStyle = COL.b; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0), 110); g.lineTo(X(failAt), 110); g.stroke(); g.lineWidth = 1; g.fillStyle = COL.b; g.textAlign = "left"; g.fillText("سجل مؤرشف باستمرار", X(0), 128); }
    g.fillStyle = "rgba(248,113,113,.3)"; var ls = ok ? Math.max(0, failAt - lostH) : 0; g.fillRect(X(ls), 66, Math.max(3, X(failAt) - X(ls)), 28);
    g.fillStyle = COL.f; g.font = "20px sans-serif"; g.textAlign = "center"; g.fillText("💥", X(failAt), 40);
    g.fillStyle = tx; g.font = "12px sans-serif"; g.fillText("لحظة الكارثة", X(failAt), 150);
    var rpoTxt = !ok ? "كل شيء" : lostH < 1 ? "نحو " + Math.round(lostH * 60) + " دقائق" : "نحو " + fx(lostH, 0) + " ساعة";
    msg.innerHTML = (ok ? "" : "❌ ") + why + "<br>ما يضيع من البيانات <b>RPO</b>: <b>" + rpoTxt + "</b> · زمن العودة للعمل <b>RTO</b>: " + (ok ? "نحو <b>" + B(fx(rto, 1) + " h") + "</b>" + (ck.v("test") ? "" : " (أطول لأن أحداً لم يجرّب الاستعادة من قبل)") : "—");
    if (ok && lostH < 0.5) S.rpo = 1; if (f === "ransom" && ok) S.ransom = 1; if (f === "ransom" && !ok) S.ransomFail = 1; U.emit("rpo", S);
  }
  calc();
};

/* ================================================================ B22: scaling */
L.scale = function (host) {
  U.lab(host, "توسيع القاعدة: أين عنق الزجاجة؟");
  el("p", "note", "كل خادم قاعدة يتحمل نحو 3000 استعلام في الثانية في هذا التبسيط. زد الحمل، ثم أضف ذاكرة مؤقتة ونسخاً للقراءة، وراقب أين يختنق النظام.", host);
  var S = {}, ct = U.controls(host, [
    { id: "rps", label: "الطلبات في الثانية", min: 0, max: 100, value: 30, fmt: function (v) { return Math.round(rps(v)); } },
    { id: "rd", label: "نسبة القراءة", min: 50, max: 99, value: 90, fmt: function (v) { return v + "%"; } },
    { id: "hit", label: "إصابة الذاكرة المؤقتة Redis", min: 0, max: 95, value: 0, fmt: function (v) { return v + "%"; } },
    { id: "rep", label: "نسخ القراءة", min: 0, max: 4, value: 0 },
    { id: "pool", label: "حجم مجمع الاتصالات", min: 5, max: 200, value: 20 }], calc);
  var ck = U.checks(host, [{ id: "raw", label: "المستخدم يقرأ ما كتبه للتو من نسخة قراءة", value: false }], calc);
  function rps(v) { return 100 * Math.pow(10, v / 100 * 2.5); }
  var c = cv(host, 760, 250), msg = el("div", "fll-msg", "", host);
  function calc() {
    var R = rps(ct.v("rps")), rd = ct.v("rd") / 100, hit = ct.v("hit") / 100, rep = ct.v("rep"), pool = ct.v("pool");
    var reads = R * rd * (1 - hit), writes = R * (1 - rd), cap = 3000;
    var pLoad = (writes + (rep ? 0 : reads)) / cap, rLoad = rep ? reads / rep / cap : 0;
    var conns = R * 0.004, poolU = conns / pool, worst = Math.max(pLoad, rLoad, poolU);
    var lat = 3 / Math.max(0.05, 1 - Math.min(worst, 0.95)) + (worst >= 1 ? 400 : 0);
    var g = c.getContext("2d"), tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 250);
    function box(x, y, w, h, t, u) { var col = u >= 1 ? COL.f : u > 0.75 ? COL.a : COL.c; g.fillStyle = "rgba(148,163,184,.12)"; rrect(g, x, y, w, h, 10); g.fill(); g.fillStyle = col; g.fillRect(x + 8, y + h - 14, (w - 16) * Math.min(1, u), 6); g.fillStyle = tx; g.font = "13px sans-serif"; g.textAlign = "center"; g.fillText(t, x + w / 2, y + 22); g.fillStyle = mu; g.font = "11px sans-serif"; g.fillText(Math.round(u * 100) + "%", x + w / 2, y + 40); }
    box(20, 95, 120, 60, "التطبيق", 0.3); box(180, 95, 120, 60, "مجمع الاتصالات", poolU);
    box(340, 20, 120, 60, "Redis", hit > 0 ? 0.2 : 0); box(520, 95, 120, 60, "الخادم الرئيسي", pLoad);
    for (var i = 0; i < rep; i++) box(520 + (i % 2) * 130 - (rep > 1 ? 65 : 0), 175, 110, 60, "نسخة " + (i + 1), rLoad);
    g.strokeStyle = "rgba(148,163,184,.5)"; [[140, 125, 180, 125], [300, 125, 520, 125], [300, 115, 340, 60]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    if (rep) { g.setLineDash([4, 4]); g.beginPath(); g.moveTo(580, 155); g.lineTo(580, 175); g.stroke(); g.setLineDash([]); g.fillStyle = mu; g.fillText("نسخ متأخر قليلاً", 650, 168); }
    var notes = [];
    if (pLoad >= 1) notes.push(writes > cap ? "❌ الكتابات وحدها أكثر من طاقة خادم واحد: تحتاج تقسيم البيانات على عدة خوادم Sharding." : "❌ الخادم الرئيسي مختنق: أضف ذاكرة مؤقتة أو نسخاً للقراءة.");
    if (rLoad >= 1) notes.push("❌ نسخ القراءة مختنقة: أضف نسخة أو ارفع نسبة الإصابة في الذاكرة المؤقتة.");
    if (poolU >= 1) notes.push("❌ الطلبات تنتظر اتصالاً فارغاً في المجمع: كبّره بحذر، فكل اتصال يستهلك ذاكرة في الخادم.");
    if (ck.v("raw") && rep) { notes.push("⚠ المستخدم حفظ تعديله ثم لم يره! النسخ متأخرة أجزاء من الثانية. اقرأ ما كتبه للتو من الخادم الرئيسي."); S.lag = 1; }
    msg.innerHTML = "قراءات تصل للقاعدة " + B(Math.round(reads) + "/s") + " · كتابات " + B(Math.round(writes) + "/s") + " · زمن الاستجابة ≈ <b>" + B(fx(lat, 0) + " ms") + "</b><br>" + (notes.join("<br>") || "✅ النظام مرتاح.");
    if (R > 9000 && worst < 0.9) S.big = 1; if (writes > cap) S.shard = 1; U.emit("scale", S);
  }
  calc();
};

/* ================================================================ B23: choose the database */
L.dbpick = function (host) {
  U.lab(host, "اختر نوع القاعدة المناسب");
  el("p", "note", "لكل حالة نوع يناسبها أكثر. اختر، ثم اقرأ لماذا.", host);
  var T = [["rel", "جدولية SQL"], ["doc", "مستندات"], ["kv", "مفتاح وقيمة"], ["ts", "سلاسل زمنية"], ["search", "بحث نصي"], ["graph", "رسم بياني"]];
  var Q = [["محفظة رصيد وتحويلات بين المستخدمين، يجب ألا يضيع فيها قرش.", "rel", "المعاملات وقيود الاتساق والعلاقات: هنا تتفوق القواعد الجدولية مثل PostgreSQL."],
    ["جلسات تسجيل الدخول وعدادات تحديد معدل الطلبات، بزمن أقل من ميلي ثانية.", "kv", "قاعدة مفتاح وقيمة في الذاكرة مثل Redis: قراءة وكتابة فوريتان، ومدة صلاحية لكل مفتاح."],
    ["قراءات 5000 حساس كل ثانية، والاستعلام دائماً بمجال زمني، مع حذف ما هو أقدم من 90 يوماً.", "ts", "قواعد السلاسل الزمنية مثل TimescaleDB أو InfluxDB: ضغط قوي، وتجميع بالزمن، وحذف تلقائي للقديم."],
    ["كتالوج منتجات لكل فئة فيه حقول مختلفة تماماً، ويُقرأ المنتج كاملاً دفعة واحدة.", "doc", "قاعدة مستندات مثل MongoDB تحفظ كل منتج كمستند JSON مرن. ويمكن أيضاً استعمال عمود JSONB في PostgreSQL."],
    ["بحث في ملايين المقالات يتحمل الأخطاء الإملائية ويرتب النتائج بالأهمية.", "search", "محركات البحث مثل Elasticsearch أو OpenSearch تبني فهرساً معكوساً للكلمات، وتتحمل الأخطاء الإملائية."],
    ["اقتراح «أصدقاء أصدقائك» في شبكة اجتماعية كبيرة.", "graph", "قاعدة رسم بياني مثل Neo4j تتبع العلاقات عدة قفزات بسرعة، حيث تحتاج SQL عدداً كبيراً من الربط."],
    ["تطبيق صغير على راسبيري باي يكتب فيه برنامج واحد ويقرأ منه.", "rel", "SQLite: ملف واحد، بلا خادم، ومعاملات كاملة. كافية تماماً لكاتب واحد."]];
  var S = { ok: 0 }, box = el("div", "vh-list", null, host);
  Q.forEach(function (q, i) {
    var r = el("div", "vh-row", "<b>" + (i + 1) + ". " + q[0] + "</b><div class='seg vh-seg'></div><div class='vh-why muted'></div>", box), seg = r.querySelector(".vh-seg"), why = r.querySelector(".vh-why"), got = false;
    T.forEach(function (t) { var b = btn(seg, t[1]); b.onclick = function () { if (got) return; if (t[0] === q[1]) { got = true; b.classList.add("on"); r.classList.add("ok"); why.textContent = q[2]; S.ok++; U.emit("dbpick", S); } else { b.classList.add("bad"); why.textContent = "فكّر: ما أهم شيء هنا؟ الاتساق؟ السرعة؟ الزمن؟ المرونة؟ البحث؟ العلاقات؟"; } }; });
  });
};
})();
