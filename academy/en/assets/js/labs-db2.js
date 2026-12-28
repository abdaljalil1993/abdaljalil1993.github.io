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
  U.lab(host, "A transfer between two accounts: what if the power fails halfway?");
  el("p", "note", "A transfer is two commands: a debit from Samer's account, then a credit to Reem's. Choose the method, decide whether the failure will happen between the two, then run it.", host);
  var S = {}, C2 = { m: "none" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["none", "Without a transaction"], ["tx", "Inside a BEGIN … COMMIT transaction"]], "none", function (v) { C2.m = v; reset(); }, "m");
  var ck = U.checks(host, [{ id: "crash", label: "⚡ Power cut between the two commands", value: true }], reset);
  var row = el("div", "seg", null, host), go = btn(row, "▶ Run the transfer of 100", "btn primary"), rs = btn(row, "↺ Start again");
  var box = el("div", "vh-grid2", null, host), acc = el("div", "vz-info", "", box), log = el("div", "vz-info", "", box), msg = el("div", "fll-msg", "", host);
  var st;
  function reset() { st = { a: 500, b: 300, lines: [], done: false }; draw(); msg.innerHTML = "Total before the transfer: <b>800</b>. This number must not change, whatever happens."; }
  function draw() {
    acc.innerHTML = "<h4>Accounts</h4><table class='vz-t'><tr><td>Samer</td><td dir=ltr><b>" + st.a + "</b></td></tr><tr><td>Reem</td><td dir=ltr><b>" + st.b + "</b></td></tr><tr><td>Total</td><td dir=ltr><b style='color:" + (st.a + st.b === 800 ? COL.c : COL.f) + "'>" + (st.a + st.b) + "</b></td></tr></table>";
    log.innerHTML = "<h4>What the database ran</h4>" + (st.lines.length ? st.lines.map(function (l) { return "<div>" + l + "</div>"; }).join("") : "<p class='muted'>Nothing yet</p>");
  }
  go.onclick = function () {
    if (st.done) return; st.done = true; var crash = ck.v("crash"), tx = C2.m === "tx";
    if (tx) st.lines.push(C("BEGIN;"));
    st.lines.push(C("UPDATE accounts SET balance = balance - 100 WHERE id = 1;")); st.a -= 100;
    if (crash) {
      st.lines.push("<b style='color:" + COL.f + "'>⚡ The power failed. The server restarted.</b>");
      if (tx) { st.lines.push("The database reads its log at startup: an unfinished transaction → undone."); st.a += 100; msg.innerHTML = "✅ <b>Atomicity:</b> the transaction was not committed, so the debit was undone automatically. No money lost: the total is still 800."; S.saved = 1; }
      else { msg.innerHTML = "❌ The debit was committed on its own, and the credit never happened. 100 vanished from the system."; S.lost = 1; }
    } else {
      st.lines.push(C("UPDATE accounts SET balance = balance + 100 WHERE id = 2;")); st.b += 100;
      if (tx) st.lines.push(C("COMMIT;"));
      msg.innerHTML = "✅ The transfer succeeded. " + (tx ? "And after COMMIT it is permanent: it won't be lost even if the power fails a moment later." : "But its success was luck: try it with the power cut.");
    }
    draw(); U.emit("txbank", S);
  };
  rs.onclick = reset; reset();
  /* ACID cards */
  var ac = el("div", "vh-list", null, host);
  [["A", "Atomicity", "All the transaction's commands succeed together, or are undone together. No half transfers."], ["C", "Consistency", "A transaction moves the database from one valid state to another: constraints and keys stay respected."], ["I", "Isolation", "Concurrent transactions don't see each other's half-finished work, depending on the isolation level."], ["D", "Durability", "After COMMIT the change is written to the log on disk, so it survives any outage."]].forEach(function (a) {
    var r = el("div", "vh-row", "<b>" + a[0] + " · " + a[1] + "</b> <span class='muted'>(tap)</span><div class='vh-why'></div>", ac);
    r.onclick = function () { r.querySelector(".vh-why").textContent = a[2]; S["k" + a[0]] = 1; S.nk = ["A", "C", "I", "D"].filter(function (k) { return S["k" + k]; }).length; U.emit("txbank", S); };
  });
};

/* ================================================================ B13: isolation levels */
L.isosim = function (host) {
  U.lab(host, "Isolation levels: two transactions at the same moment");
  el("p", "note", "Choose the anomaly and the isolation level, then step forward. Transaction T1 is on the right and T2 on the left. Account 1 has a balance of 500.", host);
  var SC = {
    dirty: ["Dirty read", [
      ["T1", "BEGIN;\nUPDATE accounts SET balance = 0 WHERE id = 1;", "The change is not committed yet."],
      ["T2", "SELECT balance FROM accounts WHERE id = 1;", "Result 500: it only sees what is committed.", "Result 0: it saw an uncommitted change!"],
      ["T1", "ROLLBACK;", "The change was undone. The real balance was always 500."],
      ["T2", "COMMIT;", "Its decision is based on 500: correct.", "❌ Its decision is based on a balance of 0 that never existed."]]],
    nonrep: ["Non-repeatable read", [
      ["T2", "BEGIN;\nSELECT balance FROM accounts WHERE id = 1;", "Result 500."],
      ["T1", "UPDATE accounts SET balance = 300 WHERE id = 1;\nCOMMIT;", "The change is committed."],
      ["T2", "SELECT balance FROM accounts WHERE id = 1;", "Result 500: the read stays fixed inside your transaction.", "Result 300: the value changed inside your own transaction!"]]],
    phantom: ["Phantom row", [
      ["T2", "BEGIN;\nSELECT COUNT(*) FROM accounts WHERE balance > 100;", "Result 2."],
      ["T1", "INSERT INTO accounts VALUES (4, 'Hiba', 1000);\nCOMMIT;", "The new row is committed."],
      ["T2", "SELECT COUNT(*) FROM accounts WHERE balance > 100;", "Result 2: the count is fixed.", "Result 3: a \"phantom\" row appeared that was not there before!"]]],
    lost: ["Lost update", [
      ["T1", "BEGIN;\nSELECT balance FROM accounts WHERE id = 1;", "Read 500."],
      ["T2", "BEGIN;\nSELECT balance FROM accounts WHERE id = 1;", "Also read 500."],
      ["T1", "UPDATE accounts SET balance = 600 WHERE id = 1;  -- 500 + 100\nCOMMIT;", "600 committed."],
      ["T2", "UPDATE accounts SET balance = 450 WHERE id = 1;  -- 500 − 50\nCOMMIT;", "❌ Rejected with a serialization error. T2 retries: reads 600 and writes 550 ✅", "Result 450: a deposit of 100 was lost. The correct value is 550!"]]] };
  var LV = [["ru", "Read Uncommitted"], ["rc", "Read Committed"], ["rr", "Repeatable Read"], ["s", "Serializable"]];
  var HAP = { dirty: { ru: 1, rc: 0, rr: 0, s: 0 }, nonrep: { ru: 1, rc: 1, rr: 0, s: 0 }, phantom: { ru: 1, rc: 1, rr: 1, s: 0 }, lost: { ru: 1, rc: 1, rr: 0, s: 0 } };
  var NOTE = { "phantom-rr": "The standard allows it here, but PostgreSQL and MySQL prevent it in practice for plain reads because they read from a fixed snapshot.", "lost-rr": "This is PostgreSQL's behaviour. MySQL at this level may lose the update, so use FOR UPDATE or an atomic update.", "lost-rc": "This happens at the default level of most databases. The fix is in the next chapter." };
  var C2 = { sc: "dirty", lv: "rc", i: 0 }, S = { seen: {} };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["dirty", "Dirty read"], ["nonrep", "Non-repeatable read"], ["phantom", "Phantom row"], ["lost", "Lost update"]], "dirty", function (v) { C2.sc = v; C2.i = 0; draw(); }, "sc");
  var cfg2 = el("div", "vl-cfg", null, host);
  U.seg(cfg2, LV, "rc", function (v) { C2.lv = v; C2.i = 0; draw(); }, "lv");
  var row = el("div", "seg", null, host), nx = btn(row, "⏭ Next step", "btn primary"), all = btn(row, "⏩ All steps"), rs = btn(row, "↺ From the start");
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
      msg.innerHTML = (hap ? "❌ At level <b>" + B(LV.filter(function (l) { return l[0] === C2.lv; })[0][1]) + "</b> you get the anomaly «" + sc[0] + "»." : "✅ This level prevents the anomaly «" + sc[0] + "».") + (NOTE[key] ? "<br>" + NOTE[key] : "");
      S.seen[key] = hap ? "y" : "n"; S.n = Object.keys(S.seen).length;
      ["dirty", "nonrep", "phantom", "lost"].forEach(function (z) { if (S.seen[z + "-ru"] === "y" || S.seen[z + "-rc"] === "y" || S.seen[z + "-rr"] === "y") S["h_" + z] = 1; });
      if (S.seen["lost-rc"] === "y") S.lostRC = 1; if (S.seen["phantom-s"] === "n") S.phS = 1;
      U.emit("isosim", S);
    } else msg.innerHTML = "Step " + C2.i + " of" + sc[1].length;
  }
  nx.onclick = function () { if (C2.i < SC[C2.sc][1].length) C2.i++; draw(); };
  all.onclick = function () { C2.i = SC[C2.sc][1].length; draw(); };
  rs.onclick = function () { C2.i = 0; draw(); };
  draw();
};

/* ================================================================ B14: locks and deadlocks */
L.deadlock = function (host) {
  U.lab(host, "Locks and deadlocks: who is waiting for whom?");
  el("p", "note", "T1 transfers from account A to B, and T2 from B to A. Every update locks its row until the end of the transaction. Step each transaction forward in whatever order you like.", host);
  var S = {}, ck = U.checks(host, [{ id: "ord", label: "Fixed order: each transaction locks the lower-numbered account first", value: false }], reset);
  var row = el("div", "seg", null, host), b1 = btn(row, "▶ T1: next step", "btn primary"), b2 = btn(row, "▶ T2: next step", "btn primary"), rs = btn(row, "↺ From the start");
  var c = cv(host, 760, 260), msg = el("div", "fll-msg", "", host), st;
  function plan(t) { return t === 1 || ck.v("ord") ? ["A", "B", "C"] : ["B", "A", "C"]; }
  function reset() { st = { lock: {}, pc: { 1: 0, 2: 0 }, wait: {}, dead: false, done: {}, aborted: {}, log: [] }; draw(); msg.innerHTML = "Press the buttons in turn: T1, then T2, then T1…"; }
  function step(t) {
    if (st.done[t] || st.aborted[t]) return;
    var a = plan(t)[st.pc[t]], o = t === 1 ? 2 : 1;
    if (a === "C") { st.log.push("T" + t + ": COMMIT, and its locks are released"); for (var k in st.lock) if (st.lock[k] === t) delete st.lock[k]; st.done[t] = 1; st.wait = {}; if (st.done[1] && st.done[2]) { msg.innerHTML = "✅ Both transactions finished successfully."; if (ck.v("ord")) S.fixed = 1; } else msg.innerHTML = "T" + t + " finished. The other transaction can continue."; }
    else if (!st.lock[a] || st.lock[a] === t) { st.lock[a] = t; st.pc[t]++; delete st.wait[t]; st.log.push("T" + t + ": UPDATE account " + a + " → locked it"); msg.innerHTML = "T" + t + " took the lock on account " + a + "."; }
    else {
      st.wait[t] = a; st.log.push("T" + t + ": wants " + a + " but it is locked by T" + o + " → waits"); msg.innerHTML = "⏳ T" + t + " is waiting for T" + o + ".";
      if (st.wait[o] && st.lock[st.wait[o]] === t) {
        st.dead = true; S.dead = 1; st.aborted[2] = 1; for (k in st.lock) if (st.lock[k] === 2) delete st.lock[k]; st.wait = {};
        st.log.push("💥 Deadlock! The database detects it and cancels T2 with a deadlock detected error");
        msg.innerHTML = "💥 <b>Deadlock:</b> each transaction is waiting for a lock the other holds, and neither will ever move. The database detects the cycle and cancels one of them (here T2), and the application must retry it.";
      }
    }
    draw(); U.emit("deadlock", S);
  }
  function draw() {
    var g = c.getContext("2d"), tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 260);
    var P = { T1: [560, 70], T2: [560, 190], A: [380, 70], B: [380, 190] };
    function node(k, col, label) { var p = P[k]; g.fillStyle = col; rrect(g, p[0] - 55, p[1] - 26, 110, 52, 12); g.fill(); g.fillStyle = "#111"; g.font = "bold 15px sans-serif"; g.textAlign = "center"; g.fillText(label, p[0], p[1] + 5); }
    function arrow(a, b, col, txt) { var p = P[a], q = P[b], dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy), ux = dx / L2, uy = dy / L2, x1 = p[0] + ux * 60, y1 = p[1] + uy * 32, x2 = q[0] - ux * 60, y2 = q[1] - uy * 32; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - ux * 12 - uy * 7, y2 - uy * 12 + ux * 7); g.lineTo(x2 - ux * 12 + uy * 7, y2 - uy * 12 - ux * 7); g.fill(); g.lineWidth = 1; g.font = "12px sans-serif"; g.fillText(txt, (x1 + x2) / 2 + 14, (y1 + y2) / 2 - 6); }
    for (var k in st.lock) arrow(k, "T" + st.lock[k], COL.c, "holds");
    for (k in st.wait) arrow("T" + k, st.wait[k], COL.f, "waits");
    node("A", "#cbd5e1", "Account A"); node("B", "#cbd5e1", "Account B");
    node("T1", st.done[1] ? COL.c : COL.a, "T1"); node("T2", st.aborted[2] ? COL.f : st.done[2] ? COL.c : COL.b, st.aborted[2] ? "T2 ✖" : "T2");
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left";
    st.log.slice(-8).forEach(function (l, i) { g.fillStyle = /جمود/.test(l) ? COL.f : mu; g.fillText(l, 12, 24 + i * 28); });
    g.fillStyle = tx; g.textAlign = "center"; g.fillText("T1: " + plan(1).slice(0, 2).join(" → ") + "     T2: " + plan(2).slice(0, 2).join(" → "), 470, 252);
  }
  b1.onclick = function () { step(1); }; b2.onclick = function () { step(2); }; rs.onclick = reset; reset();
};

/* ================================================================ B15: the wallet race */
L.wallet = function (host) {
  U.lab(host, "The wallet lab: two requests withdrawing at the same moment");
  el("p", "note", "The balance is 100. Two requests arrive together, each withdrawing 70. The correct rule: only one succeeds, and the other is refused. Choose how to write it and watch the interleaving.", host);
  var M = {
    naive: ["Read then write", [
      ["R1", "SELECT balance FROM wallets WHERE id = 1;", "100"], ["R2", "SELECT balance FROM wallets WHERE id = 1;", "100"],
      ["R1", "-- 100 ≥ 70 ✓\nUPDATE wallets SET balance = 30 WHERE id = 1;", "Balance 30"], ["R2", "-- 100 ≥ 70 ✓\nUPDATE wallets SET balance = 30 WHERE id = 1;", "Balance 30"]], 30, 140],
    atomic: ["Conditional atomic update", [
      ["R1", "UPDATE wallets SET balance = balance - 70\nWHERE id = 1 AND balance >= 70;", "One row changed → success, balance 30"],
      ["R2", "UPDATE wallets SET balance = balance - 70\nWHERE id = 1 AND balance >= 70;", "0 rows changed → insufficient balance, refused"]], 30, 70],
    lock: ["Row lock FOR UPDATE", [
      ["R1", "BEGIN;\nSELECT balance FROM wallets WHERE id = 1 FOR UPDATE;", "100, and the row is locked"],
      ["R2", "BEGIN;\nSELECT balance FROM wallets WHERE id = 1 FOR UPDATE;", "⏳ Waits until the lock is released"],
      ["R1", "UPDATE wallets SET balance = 30 WHERE id = 1;\nCOMMIT;", "Balance 30, the lock is released"],
      ["R2", "-- → 30\nROLLBACK;  -- 30 < 70", "Now it continues and reads 30, so it is refused: insufficient balance"]], 30, 70],
    ver: ["Optimistic locking with a version column", [
      ["R1", "SELECT balance, version FROM wallets WHERE id = 1;", "100, version 7"], ["R2", "SELECT balance, version FROM wallets WHERE id = 1;", "100, version 7"],
      ["R1", "UPDATE wallets SET balance = 30, version = 8\nWHERE id = 1 AND version = 7;", "One row → success"],
      ["R2", "UPDATE wallets SET balance = 30, version = 8\nWHERE id = 1 AND version = 7;", "0 rows: someone changed it first → re-read: 30 < 70 → refused"]], 30, 70] };
  var C2 = { m: "naive", i: 0 }, S = { ok: {} };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["naive", "Read then write"], ["atomic", "Atomic update"], ["lock", "FOR UPDATE"], ["ver", "Version column"]], "naive", function (v) { C2.m = v; C2.i = 0; draw(); }, "m");
  var row = el("div", "seg", null, host), nx = btn(row, "⏭ Next step", "btn primary"), all = btn(row, "⏩ All steps"), rs = btn(row, "↺ From the start");
  var tl = el("div", "iso-tl", "", host), msg = el("div", "fll-msg", "", host);
  function draw() {
    var m = M[C2.m], h = "<table class='vz-t iso'><tr><th>Request R1</th><th>Request R2</th></tr>";
    m[1].forEach(function (s, k) { var cell = k < C2.i ? "<pre dir=ltr>" + esc(s[1]) + "</pre><div>" + s[2] + "</div>" : "<span class='muted'>…</span>"; h += "<tr><td>" + (s[0] === "R1" ? cell : "") + "</td><td>" + (s[0] === "R2" ? cell : "") + "</td></tr>"; });
    tl.innerHTML = h + "</table>";
    if (C2.i >= m[1].length) {
      var bad = m[3] > 70;
      msg.innerHTML = "Final balance <b>" + B(m[2]) + "</b> · actually withdrawn <b>" + B(m[3]) + "</b> · " + (bad ? "❌ <b>Race condition:</b> both requests succeeded, so 140 was withdrawn from a balance of 100. Each request read a stale value and built on it." : "✅ One request succeeded and the other was refused. The account is sound.");
      if (bad) S.race = 1; else S.ok[C2.m] = 1; S.nok = Object.keys(S.ok).length; U.emit("wallet", S);
    } else msg.innerHTML = "Step " + C2.i + " of" + m[1].length;
  }
  nx.onclick = function () { if (C2.i < M[C2.m][1].length) C2.i++; draw(); };
  all.onclick = function () { C2.i = M[C2.m][1].length; draw(); };
  rs.onclick = function () { C2.i = 0; draw(); }; draw();
  /* idempotency */
  el("h4", null, "The double click and the retry", host);
  el("p", "note", "The user pressed \"Pay 20\" twice, or the app resent the request because the response was slow. How many times will it be charged?", host);
  var ck = U.checks(host, [{ id: "key", label: "Send an Idempotency-Key with the request", value: false }], function () { log = []; bal = 100; seen = {}; show(); });
  var r2 = el("div", "seg", null, host), pay = btn(r2, "💳 Pay 20 (double click)", "btn primary"), out = el("div", "vz-info", "", host), log = [], bal = 100, seen = {}, n = 0;
  function show() { out.innerHTML = "<b>Balance: " + B(bal) + "</b>" + (log.length ? "<table class='vz-t'>" + log.map(function (l) { return "<tr><td>" + l + "</td></tr>"; }).join("") + "</table>" : ""); }
  pay.onclick = function () {
    n++; var key = "pay-" + n;
    for (var k = 0; k < 2; k++) {
      if (ck.v("key") && seen[key]) { log.push("Request " + (k + 1) + " · key " + B(key) + " · duplicate → the stored response is returned, with no new charge"); S.idem = 1; }
      else { bal -= 20; seen[key] = 1; log.push("Request " + (k + 1) + (ck.v("key") ? " · key " + B(key) : "") + " · charged 20"); if (!ck.v("key")) S.double = 1; }
    }
    show(); U.emit("wallet", S);
  };
  show();
};

/* ================================================================ B19: B-tree */
L.btree = function (host) {
  U.lab(host, "The index from inside: a B-Tree");
  el("p", "note", "An index is a sorted tree: each node holds up to 3 keys. A search goes down from the root and makes only a few comparisons instead of passing over every row. Add values and search.", host);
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
  var row = el("div", "seg", null, host), a1 = btn(row, "➕ Add 5 values"), a2 = btn(row, "➕ Add 20 values"), rs = btn(row, "↺ Start again");
  var r2 = el("div", "seg", null, host), inp = el("input", null, null, r2); inp.type = "number"; inp.placeholder = "Number to search"; inp.style.width = "120px"; var sb = btn(r2, "🔎 Search", "btn primary");
  var c = cv(host, 760, 300), msg = el("div", "fll-msg", "", host);
  sb.onclick = function () {
    var key = +inp.value; if (!root || !inp.value) return; path = []; cmp = 0; var nd = root;
    while (nd) { path.push(nd); var i = 0; while (i < nd.k.length && key > nd.k[i]) { i++; cmp++; } if (i < nd.k.length) cmp++; if (nd.k[i] === key) { found = nd; break; } if (!nd.c) { found = null; break; } nd = nd.c[i]; }
    msg.innerHTML = (found ? "✅ Found" : "❌ Not found") + " after <b>" + B(cmp) + "</b> comparisons, in <b>" + B(path.length) + "</b> nodes. A search with no index passes over <b>" + B(n) + "</b> rows.";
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
    g.fillStyle = mu; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("Values " + n + " · tree depth " + depth(root), 10, 294);
    S.depth = depth(root); S.n = n; U.emit("btree", S);
  }
  addRand(8);
};

/* ================================================================ B19b: composite index prefix */
L.idxprefix = function (host) {
  U.lab(host, "The composite index: does the query use it?");
  el("p", "note", "We have the index: CREATE INDEX ix ON employees(dept_id, salary). It is sorted by department first, then by salary within each department, like a phone book sorted by surname then first name.", host);
  var Q = [["WHERE dept_id = 2 AND salary > 800", "full", "Both columns are in the condition, in an order that suits the index."], ["WHERE dept_id = 2", "part", "The first column alone is enough to use the index: like looking up a whole family in the phone book."], ["WHERE salary > 800", "no", "Without the first column, the index doesn't know where to start: like looking for everyone called \"Ahmad\" in a book sorted by surname."], ["WHERE salary = 900 AND dept_id = 2", "full", "The order of conditions in WHERE doesn't matter. What matters is which columns are present."], ["WHERE dept_id = 2 ORDER BY salary", "full", "It finds the department, and the salaries inside it are already sorted: no extra sort needed."], ["WHERE dept_id + 0 = 2", "no", "Any calculation or function on the column usually prevents index use."]];
  var S = { ok: 0 }, box = el("div", "vh-list", null, host);
  Q.forEach(function (q) {
    var r = el("div", "vh-row", "<code dir=ltr>" + esc(q[0]) + "</code><div class='seg vh-seg'></div><div class='vh-why muted'></div>", box), seg = r.querySelector(".vh-seg"), why = r.querySelector(".vh-why"), got = false;
    [["full", "Uses it fully"], ["part", "Partly"], ["no", "Doesn't use it"]].forEach(function (o) {
      var b = btn(seg, o[1]); b.onclick = function () { if (got) return; if (o[0] === q[1]) { got = true; b.classList.add("on"); r.classList.add("ok"); why.textContent = q[2]; S.ok++; U.emit("idxprefix", S); } else { b.classList.add("bad"); why.textContent = "Think of the phone book: do you know where to start?"; } };
    });
  });
};

/* ================================================================ B20: N+1 */
L.n1sim = function (host) {
  U.lab(host, "The N+1 problem: how many queries does the code really send?");
  el("p", "note", "We show a list of devices, each with its department's name. The code looks innocent, but an ORM may send one query per row.", host);
  var S = {}, C2 = { m: "lazy" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["lazy", "Lazy loading (loop)"], ["join", "One JOIN"], ["in", "Two queries with IN"]], "lazy", function (v) { C2.m = v; calc(); }, "m");
  var ct = U.controls(host, [{ id: "n", label: "Number of devices", min: 5, max: 500, value: 20 }, { id: "lat", label: "Round-trip time to the database", min: 1, max: 50, value: 5, fmt: function (v) { return v + " ms"; } }], calc);
  var code = el("pre", "code", "", host), out = el("div", "iso-tl", "", host), msg = el("div", "fll-msg", "", host);
  var CODE = { lazy: "const devices = await Device.findAll();          // query 1\nfor (const d of devices) {\n  const dept = await d.getDepartment();        // one query per device!\n  print(d.name, dept.name);\n}", join: "const devices = await Device.findAll({ include: Department });\n// SELECT ... FROM devices JOIN departments ON ...", in: "const devices = await Device.findAll();\nconst ids = [...new Set(devices.map(d => d.deptId))];\nconst depts = await Department.findAll({ where: { id: ids } });\n// SELECT ... FROM departments WHERE id IN (1, 2, 3, ...)" };
  function calc() {
    var N = ct.v("n"), lat = ct.v("lat"), q = C2.m === "lazy" ? N + 1 : C2.m === "join" ? 1 : 2, t = q * lat + N * 0.02;
    code.textContent = CODE[C2.m]; code.dir = "ltr";
    var lines = [];
    if (C2.m === "lazy") { lines.push("SELECT * FROM devices;"); for (var i = 1; i <= Math.min(N, 6); i++) lines.push("SELECT * FROM departments WHERE id = " + ((i % 4) + 1) + ";"); if (N > 6) lines.push("… and " + (N - 6) + " more queries like it"); }
    else if (C2.m === "join") lines.push("SELECT d.*, p.name FROM devices d JOIN departments p ON p.id = d.dept_id;");
    else { lines.push("SELECT * FROM devices;"); lines.push("SELECT * FROM departments WHERE id IN (1, 2, 3, 4);"); }
    out.innerHTML = "<table class='vz-t'>" + lines.map(function (l, i) { return /^…/.test(l) ? "<tr><td></td><td>" + esc(l) + "</td></tr>" : "<tr><td dir=ltr>" + (i + 1) + "</td><td dir=ltr><code>" + esc(l) + "</code></td></tr>"; }).join("") + "</table>";
    msg.innerHTML = "Number of queries: <b>" + B(q) + "</b> · approximate time: <b>" + B(fx(t, 0) + " ms") + "</b>" + (q > 50 ? "<br>❌ The page is slow, and the database is busy with hundreds of tiny requests. And the problem doesn't show up during development with ten rows." : "");
    if (C2.m === "lazy" && N >= 100) S.slow = 1; if (C2.m !== "lazy" && N >= 100) S.fast = 1; U.emit("n1sim", S);
  }
  calc();
};

/* ================================================================ B21: backups, RPO and RTO */
L.rpo = function (host) {
  U.lab(host, "Backups: how much data will you lose, and how long will you wait?");
  el("p", "note", "Choose the backup plan, then the kind of disaster. The timeline shows the last point you can return to, and what is lost after it.", host);
  var S = {}, C2 = { f: "disk" };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["disk", "💽 Disk failure"], ["del", "🗑 Accidental delete"], ["ransom", "🔒 Ransomware"]], "disk", function (v) { C2.f = v; calc(); }, "f");
  var ct = U.controls(host, [{ id: "h", label: "Full backup every", min: 1, max: 168, value: 24, fmt: function (v) { return v + " hours"; } }, { id: "gb", label: "The size of the database", min: 1, max: 500, value: 50, fmt: function (v) { return v + " GB"; } }], calc);
  var ck = U.checks(host, [{ id: "wal", label: "Continuous log archiving (WAL or binlog)", value: false }, { id: "off", label: "An off-server, immutable copy", value: false }, { id: "test", label: "We test restores regularly", value: false }], calc);
  var c = cv(host, 760, 170), msg = el("div", "fll-msg", "", host);
  function calc() {
    var h = ct.v("h"), wal = ck.v("wal"), off = ck.v("off"), f = C2.f, lostH, rto, ok = true, why = "";
    var failAt = h * 0.8;
    if (f === "ransom" && !off) { ok = false; lostH = Infinity; why = "The ransomware encrypted the server and the backups stored on it too. Nothing can be restored."; }
    else if (wal) { lostH = 5 / 60; why = f === "del" ? "Point-in-time recovery, PITR: we go back to one minute before the delete, then carry on." : "We restore the last full backup, then replay the log up to roughly the moment of failure."; }
    else { lostH = failAt; why = "We go back to the last full backup only. Everything written after it is lost."; }
    rto = ct.v("gb") / 100 + (wal ? 0.3 : 0) + (ck.v("test") ? 0 : 1.5);
    var g = c.getContext("2d"), tx = css(host, "--text", "#e5e7eb"), mu = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 760, 170);
    var x0 = 30, w = 700, span = h * 1.2, X = function (t) { return x0 + t / span * w; };
    g.strokeStyle = "rgba(148,163,184,.5)"; g.beginPath(); g.moveTo(x0, 80); g.lineTo(x0 + w, 80); g.stroke();
    [0, h].forEach(function (t) { if (t > span) return; g.fillStyle = COL.c; g.fillRect(X(t) - 3, 62, 6, 36); g.fillStyle = mu; g.font = "11px sans-serif"; g.textAlign = "center"; g.fillText("Full backup", X(t), 56); });
    if (wal) { g.strokeStyle = COL.b; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0), 110); g.lineTo(X(failAt), 110); g.stroke(); g.lineWidth = 1; g.fillStyle = COL.b; g.textAlign = "left"; g.fillText("Continuously archived log", X(0), 128); }
    g.fillStyle = "rgba(248,113,113,.3)"; var ls = ok ? Math.max(0, failAt - lostH) : 0; g.fillRect(X(ls), 66, Math.max(3, X(failAt) - X(ls)), 28);
    g.fillStyle = COL.f; g.font = "20px sans-serif"; g.textAlign = "center"; g.fillText("💥", X(failAt), 40);
    g.fillStyle = tx; g.font = "12px sans-serif"; g.fillText("Moment of disaster", X(failAt), 150);
    var rpoTxt = !ok ? "Everything" : lostH < 1 ? "About " + Math.round(lostH * 60) + " minutes" : "About " + fx(lostH, 0) + " hours";
    msg.innerHTML = (ok ? "" : "❌ ") + why + "<br>Data lost <b>RPO</b>: <b>" + rpoTxt + "</b> · time back to work <b>RTO</b>: " + (ok ? "about <b>" + B(fx(rto, 1) + " h") + "</b>" + (ck.v("test") ? "" : " (longer because nobody has ever tested a restore)") : "—");
    if (ok && lostH < 0.5) S.rpo = 1; if (f === "ransom" && ok) S.ransom = 1; if (f === "ransom" && !ok) S.ransomFail = 1; U.emit("rpo", S);
  }
  calc();
};

/* ================================================================ B22: scaling */
L.scale = function (host) {
  U.lab(host, "Scaling the database: where is the bottleneck?");
  el("p", "note", "In this simplification each database server handles about 3000 queries per second. Increase the load, then add a cache and read replicas, and watch where the system chokes.", host);
  var S = {}, ct = U.controls(host, [
    { id: "rps", label: "Requests per second", min: 0, max: 100, value: 30, fmt: function (v) { return Math.round(rps(v)); } },
    { id: "rd", label: "Read share", min: 50, max: 99, value: 90, fmt: function (v) { return v + "%"; } },
    { id: "hit", label: "Redis cache hit rate", min: 0, max: 95, value: 0, fmt: function (v) { return v + "%"; } },
    { id: "rep", label: "Read replicas", min: 0, max: 4, value: 0 },
    { id: "pool", label: "Connection pool size", min: 5, max: 200, value: 20 }], calc);
  var ck = U.checks(host, [{ id: "raw", label: "The user reads what they just wrote from a read replica", value: false }], calc);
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
    box(20, 95, 120, 60, "Application", 0.3); box(180, 95, 120, 60, "Connection pool", poolU);
    box(340, 20, 120, 60, "Redis", hit > 0 ? 0.2 : 0); box(520, 95, 120, 60, "Primary server", pLoad);
    for (var i = 0; i < rep; i++) box(520 + (i % 2) * 130 - (rep > 1 ? 65 : 0), 175, 110, 60, "Replica " + (i + 1), rLoad);
    g.strokeStyle = "rgba(148,163,184,.5)"; [[140, 125, 180, 125], [300, 125, 520, 125], [300, 115, 340, 60]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    if (rep) { g.setLineDash([4, 4]); g.beginPath(); g.moveTo(580, 155); g.lineTo(580, 175); g.stroke(); g.setLineDash([]); g.fillStyle = mu; g.fillText("Replicated with a slight delay", 650, 168); }
    var notes = [];
    if (pLoad >= 1) notes.push(writes > cap ? "❌ Writes alone exceed what one server can take: you need to spread the data across several servers, sharding." : "❌ The primary server is choking: add a cache or read replicas.");
    if (rLoad >= 1) notes.push("❌ The read replicas are choking: add a replica or raise the cache hit rate.");
    if (poolU >= 1) notes.push("❌ Requests are waiting for a free connection in the pool: enlarge it carefully, since each connection uses memory on the server.");
    if (ck.v("raw") && rep) { notes.push("⚠ The user saved an edit and then didn't see it! The replicas lag by fractions of a second. Read what they just wrote from the primary."); S.lag = 1; }
    msg.innerHTML = "Reads reaching the database " + B(Math.round(reads) + "/s") + " · writes " + B(Math.round(writes) + "/s") + " · response time ≈ <b>" + B(fx(lat, 0) + " ms") + "</b><br>" + (notes.join("<br>") || "✅ The system is comfortable.");
    if (R > 9000 && worst < 0.9) S.big = 1; if (writes > cap) S.shard = 1; U.emit("scale", S);
  }
  calc();
};

/* ================================================================ B23: choose the database */
L.dbpick = function (host) {
  U.lab(host, "Choose the right kind of database");
  el("p", "note", "Each case has a kind that suits it best. Choose, then read why.", host);
  var T = [["rel", "Relational SQL"], ["doc", "Documents"], ["kv", "Key-value"], ["ts", "Time series"], ["search", "Full-text search"], ["graph", "Graph"]];
  var Q = [["A balance wallet and transfers between users, where not a penny may be lost.", "rel", "Transactions, consistency constraints and relationships: this is where relational databases such as PostgreSQL win."],
    ["Login sessions and rate-limiting counters, with sub-millisecond latency.", "kv", "An in-memory key-value store such as Redis: instant reads and writes, and an expiry time on each key."],
    ["Readings from 5000 sensors every second, always queried by time range, with anything older than 90 days deleted.", "ts", "Time-series databases such as TimescaleDB or InfluxDB: strong compression, aggregation by time, and automatic deletion of old data."],
    ["A product catalogue where each category has completely different fields, and a product is read whole in one go.", "doc", "A document database such as MongoDB stores each product as a flexible JSON document. A JSONB column in PostgreSQL is also an option."],
    ["Search across millions of articles that tolerates typos and ranks results by relevance.", "search", "Search engines such as Elasticsearch or OpenSearch build an inverted index of words, and tolerate typos."],
    ["Suggesting \"friends of your friends\" in a large social network.", "graph", "A graph database such as Neo4j follows relationships across several hops quickly, where SQL needs a large number of joins."],
    ["A small app on a Raspberry Pi where a single program writes and reads.", "rel", "SQLite: one file, no server, and full transactions. Entirely enough for a single writer."]];
  var S = { ok: 0 }, box = el("div", "vh-list", null, host);
  Q.forEach(function (q, i) {
    var r = el("div", "vh-row", "<b>" + (i + 1) + ". " + q[0] + "</b><div class='seg vh-seg'></div><div class='vh-why muted'></div>", box), seg = r.querySelector(".vh-seg"), why = r.querySelector(".vh-why"), got = false;
    T.forEach(function (t) { var b = btn(seg, t[1]); b.onclick = function () { if (got) return; if (t[0] === q[1]) { got = true; b.classList.add("on"); r.classList.add("ok"); why.textContent = q[2]; S.ok++; U.emit("dbpick", S); } else { b.classList.add("bad"); why.textContent = "Think: what matters most here? Consistency? Speed? Time? Flexibility? Search? Relationships?"; } }; });
  });
};
})();
