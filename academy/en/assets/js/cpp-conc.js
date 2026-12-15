/* The Academy: concurrency scheduler lab (threads, races, mutex, atomic, deadlock, condition_variable) and a bit-register lab. */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U, CPP = window.CPP = window.CPP || {};
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function hl(s) { return CPP.hl ? CPP.hl(s) : esc(s); }

var INC = function (v) { return [["r = " + v + ";", "load", v], ["r = r + 1;", "inc"], [v + " = r;", "store", v]]; };
var LOCKED = function (v) { return [["m.lock();", "lock", "m"]].concat(INC(v), [["m.unlock();", "unlock", "m"]]); };
var SC = {
  race: {
    title: "A data race: <code>counter++</code> from two threads",
    note: "<code>counter++</code> isn't a single step: the CPU reads the value into a register, increments it, then writes it back. You choose which thread moves forward. Can you make the result 3 instead of 4?",
    src: "int counter = 0;\n\nvoid work() {\n    for (int i = 0; i < 2; i++)\n        counter++;          // = load, add, store\n}\n\nint main() {\n    std::thread t1(work), t2(work);\n    t1.join(); t2.join();\n    std::cout << counter;   // 4? not always!\n}",
    vars: { counter: 0 }, expect: ["counter", 4],
    threads: [INC("counter").concat(INC("counter")), INC("counter").concat(INC("counter"))]
  },
  mutex: {
    title: "mutex: a critical section for one thread",
    note: "Now every increment is protected by <code>m.lock()</code>. Try to let both threads in together: the second is blocked ⛔ until the first releases the lock. The result is always 4.",
    src: "int counter = 0;\nstd::mutex m;\n\nvoid work() {\n    for (int i = 0; i < 2; i++) {\n        std::lock_guard<std::mutex> lk(m);  // lock ... unlock at }\n        counter++;\n    }\n}",
    vars: { counter: 0 }, mutex: ["m"], expect: ["counter", 4],
    threads: [LOCKED("counter").concat(LOCKED("counter")), LOCKED("counter").concat(LOCKED("counter"))]
  },
  atomic: {
    title: "atomic: an indivisible increment",
    note: "<code>std::atomic&lt;int&gt;</code> performs the read, increment and write as a single operation at the CPU level. No lock and no waiting, and the result is always correct.",
    src: "std::atomic<int> counter{0};\n\nvoid work() {\n    for (int i = 0; i < 2; i++)\n        counter.fetch_add(1);   // or counter++ — one indivisible step\n}",
    vars: { counter: 0 }, expect: ["counter", 4],
    threads: [[["counter.fetch_add(1);", "atomic", "counter"], ["counter.fetch_add(1);", "atomic", "counter"]], [["counter.fetch_add(1);", "atomic", "counter"], ["counter.fetch_add(1);", "atomic", "counter"]]]
  },
  deadlock: {
    title: "Deadlock: two locks in two different orders",
    note: "T1 locks a then b, and T2 locks b then a. Move each thread forward one step and see what happens. Then turn on \"same order\" and try again.",
    src: "std::mutex a, b;\n\nvoid transfer1() { a.lock(); b.lock(); /* ... */ b.unlock(); a.unlock(); }\nvoid transfer2() { b.lock(); a.lock(); /* ... */ a.unlock(); b.unlock(); }\n\n// fix: the same order everywhere, or lock both at once:\n// std::scoped_lock lk(a, b);",
    vars: { moved: 0 }, mutex: ["a", "b"], fixable: true,
    threads: [[["a.lock();", "lock", "a"], ["b.lock();", "lock", "b"], ["moved++;  // work", "add", "moved"], ["b.unlock();", "unlock", "b"], ["a.unlock();", "unlock", "a"]],
      [["b.lock();", "lock", "b"], ["a.lock();", "lock", "a"], ["moved++;  // work", "add", "moved"], ["a.unlock();", "unlock", "a"], ["b.unlock();", "unlock", "b"]]],
    fixed: [["a.lock();", "lock", "a"], ["b.lock();", "lock", "b"], ["moved++;  // work", "add", "moved"], ["b.unlock();", "unlock", "b"], ["a.unlock();", "unlock", "a"]]
  },
  cv: {
    title: "condition_variable: producer and consumer",
    note: "The consumer sleeps 💤 on <code>cv.wait</code> and releases the lock when the queue is empty, and the producer adds an item, then wakes it with <code>notify_one</code>. Run the consumer first and watch.",
    src: "std::queue<int> q;\nstd::mutex m;\nstd::condition_variable cv;\n\nvoid producer() {\n    for (int i = 1; i <= 2; i++) {\n        { std::lock_guard<std::mutex> lk(m); q.push(i); }\n        cv.notify_one();\n    }\n}\nvoid consumer() {\n    for (int k = 0; k < 2; k++) {\n        std::unique_lock<std::mutex> lk(m);\n        cv.wait(lk, [] { return !q.empty(); });   // sleeps, releases m\n        int x = q.front(); q.pop();\n    }\n}",
    vars: { got: 0 }, mutex: ["m"], queue: true, names: ["producer", "consumer"], expect: ["got", 2],
    threads: [[["m.lock();", "lock", "m"], ["q.push(1);", "push", 1], ["m.unlock();", "unlock", "m"], ["cv.notify_one();", "notify"], ["m.lock();", "lock", "m"], ["q.push(2);", "push", 2], ["m.unlock();", "unlock", "m"], ["cv.notify_one();", "notify"]],
      [["m.lock();", "lock", "m"], ["cv.wait(lk, !q.empty());", "cvwait", "m"], ["x = q.front(); q.pop(); got++;", "pop"], ["m.unlock();", "unlock", "m"], ["m.lock();", "lock", "m"], ["cv.wait(lk, !q.empty());", "cvwait", "m"], ["x = q.front(); q.pop(); got++;", "pop"], ["m.unlock();", "unlock", "m"]]]
  }
};
CPP.CONC = SC;

L.threadlab = function (host) {
  var key = host.dataset.sc || "race", X = SC[key];
  U.lab(host, X.title); host.classList.add("thl");
  el("p", "note", X.note, host);
  el("div", "code thl-src", hl(X.src), host).dir = "ltr";
  var S = { done: 0, lost: 0, right: 0, blocked: 0, dead: 0, fixed: 0, slept: 0, runs: 0 };
  var bar = el("div", "seg", null, host), cols = el("div", "thl-cols", null, host), shared = el("div", "thl-shared", null, host), msg = el("div", "w3stats thl-msg", null, host), log = el("div", "thl-log", null, host);
  var rnd = btn(bar, "🎲 Random step"), all = btn(bar, "⏩ Random scheduling to the end"), rs = btn(bar, "↺ Start over"), fix = null, useFix = false;
  if (X.fixable) { fix = btn(bar, "🔧 Same lock order: no"); fix.onclick = function () { useFix = !useFix; fix.textContent = "🔧 Same lock order: " + (useFix ? "Yes" : "No"); reset(); }; }
  var W, TH, lines, ended;
  function reset() {
    W = { v: JSON.parse(JSON.stringify(X.vars)), own: {}, q: [] };
    (X.mutex || []).forEach(function (m) { W.own[m] = null; });
    TH = X.threads.map(function (ops, i) { return { n: X.names ? X.names[i] : "T" + (i + 1), ops: i === 1 && useFix && X.fixed ? X.fixed : ops, pc: 0, r: null, st: "run", relock: null }; });
    lines = []; ended = false; draw();
  }
  function blockedOn(T) {
    if (T.st === "done" || T.st === "wait") return null;
    var m = T.relock || (T.ops[T.pc][1] === "lock" ? T.ops[T.pc][2] : null);
    return m && W.own[m] && W.own[m] !== T.n ? m : null;
  }
  function canRun(T) { return T.st === "run" && !blockedOn(T); }
  function step(T) {
    if (ended || T.st === "done") return;
    if (T.st === "wait") { lines.push(T.n + ": 💤 asleep, waiting for notify"); S.slept = 1; return draw(); }
    var b = blockedOn(T);
    if (b) { lines.push(T.n + ": ⛔ blocked, " + b + " is owned by " + W.own[b]); S.blocked = 1; return draw(); }
    if (T.relock) { W.own[T.relock] = T.n; lines.push(T.n + ": woke up and reacquired the lock " + T.relock); T.relock = null; return draw(); }
    var op = T.ops[T.pc], k = op[1], a = op[2], txt = op[0];
    switch (k) {
      case "load": T.r = W.v[a]; break;
      case "inc": T.r = T.r + 1; break;
      case "store": W.v[a] = T.r; break;
      case "atomic": case "add": W.v[a]++; break;
      case "lock": W.own[a] = T.n; break;
      case "unlock": W.own[a] = null; break;
      case "push": W.q.push(a); break;
      case "pop": W.q.shift(); W.v.got++; break;
      case "notify": var sl = TH.filter(function (t) { return t.st === "wait"; })[0]; if (sl) { sl.st = "run"; sl.relock = sl.waitM; txt += "  → wakes " + sl.n; } else txt += "  → no one is asleep"; break;
      case "cvwait":
        if (!W.q.length) { W.own[a] = null; T.st = "wait"; T.waitM = a; S.slept = 1; lines.push(T.n + ": " + txt + "  → the queue is empty: sleeps 💤 and releases " + a); return draw(); }
        txt += "  → the condition holds, continues"; break;
    }
    lines.push(T.n + ": " + txt + (k === "load" || k === "inc" ? "   (r=" + T.r + ")" : ""));
    T.pc++; if (T.pc >= T.ops.length) T.st = "done";
    draw();
  }
  function runnable() { return TH.filter(canRun); }
  function check() {
    if (TH.every(function (t) { return t.st === "done"; })) {
      ended = true; S.runs++;
      if (X.expect) { var got = W.v[X.expect[0]], ok = got === X.expect[1]; if (ok) S.right = 1; else S.lost = 1; msg.innerHTML = ok ? "✓ The result " + X.expect[0] + " = <b>" + got + "</b>, as expected." : "⚠ The result " + X.expect[0] + " = <b>" + got + "</b> instead of " + X.expect[1] + ": an increment was lost! Two threads read the same value before either wrote it back. This is a data race."; msg.className = "w3stats thl-msg " + (ok ? "ok" : "bad"); }
      else { msg.innerHTML = "✓ Both threads finished with no deadlock."; msg.className = "w3stats thl-msg ok"; }
      S.done = 1; if (X.fixable && useFix) S.fixed = 1; return;
    }
    if (!runnable().length) {
      var waiting = TH.filter(function (t) { return t.st === "wait"; }).length;
      ended = true;
      if (waiting && waiting === TH.filter(function (t) { return t.st !== "done"; }).length) msg.innerHTML = "💤 All remaining threads are asleep and no one will wake them.";
      else { S.dead = 1; msg.innerHTML = "💀 Deadlock: " + TH.filter(function (t) { return t.st !== "done"; }).map(function (t) { var m = blockedOn(t); return t.n + " waits for " + m + ", which is owned by " + W.own[m]; }).join(", and ") + ". No one can make progress, ever."; }
      msg.className = "w3stats thl-msg bad"; return;
    }
    msg.innerHTML = "Choose which thread moves forward a step. This is what the operating system's scheduler does, and in reality you can't predict it."; msg.className = "w3stats thl-msg";
  }
  function draw() {
    check();
    cols.innerHTML = "";
    TH.forEach(function (T) {
      var c = el("div", "thl-col " + (T.st === "done" ? "done" : blockedOn(T) ? "blk" : T.st === "wait" ? "wait" : ""), null, cols);
      var b = blockedOn(T), stt = T.st === "done" ? "✓ Finished" : T.st === "wait" ? "💤 Asleep on cv" : b ? "⛔ Blocked on " + b : T.relock ? "Wants to reacquire " + T.relock : "Ready";
      el("div", "thl-h", "<b>🧵 " + T.n + "</b><small>" + stt + "</small>" + (T.r !== null ? "<code>r = " + T.r + "</code>" : ""), c);
      var ol = el("div", "thl-ops", null, c); ol.dir = "ltr";
      T.ops.forEach(function (op, i) { el("div", "thl-op" + (i === T.pc && T.st !== "done" ? " cur" : i < T.pc ? " past" : ""), "<code>" + esc(op[0]) + "</code>", ol); });
      var sb = btn(c, "▶ Step " + T.n, "btn primary"); sb.disabled = ended || T.st === "done"; sb.onclick = function () { step(T); };
    });
    var h = Object.keys(W.v).map(function (k) { return '<span class="thl-v"><code>' + k + "</code> = <b>" + W.v[k] + "</b></span>"; }).join("");
    Object.keys(W.own).forEach(function (m) { h += '<span class="thl-v mx' + (W.own[m] ? " on" : "") + '">🔒 <code>' + m + "</code>: " + (W.own[m] ? "owned by <b>" + W.own[m] + "</b>" : "Released") + "</span>"; });
    if (X.queue) h += '<span class="thl-v">📦 <code>q</code> = [' + W.q.join(", ") + "]</span>";
    shared.innerHTML = "<b>Shared memory:</b> " + h;
    log.innerHTML = lines.slice(-8).map(function (l, i, a) { return "<div" + (i === a.length - 1 ? ' class="last"' : "") + ">" + (lines.length - a.length + i + 1) + ". " + esc(l) + "</div>"; }).join("");
    rnd.disabled = all.disabled = ended;
    var o = {}; for (var k in S) if (S[k]) o[key + "_" + k] = S[k]; U.emit("threadlab", o);
  }
  rnd.onclick = function () { var r = runnable(); if (r.length) step(r[Math.floor(Math.random() * r.length)]); };
  all.onclick = function () { var n = 0; while (!ended && n++ < 200) { var r = runnable(); if (!r.length) break; step(r[Math.floor(Math.random() * r.length)]); } };
  rs.onclick = reset;
  reset();
};

/* ---------------- bit register lab ---------------- */
L.bitreg = function (host) {
  U.lab(host, "The register lab: setting, clearing and toggling bits");
  el("p", "note", "On a microcontroller, each port is an 8-bit register and each bit is a pin. Write a C++ statement on <code>PORTB</code> and run it: <code>|=</code> to set a bit, <code>&amp;= ~</code> to clear it, <code>^=</code> to toggle it, and <code>&amp;</code> to test it.", host);
  var S = { set: 0, clr: 0, tog: 0, test: 0 }, INIT = 13, reg = INIT;
  var TASKS = [["set", "Set bit 5 (the LED on pin 13) without changing the rest", function (o, n) { return (n === (o | 32)) && !(o & 32); }],
    ["clr", "Clear bit 3 without changing the rest", function (o, n) { return (o & 8) && n === (o & ~8 & 255); }],
    ["tog", "Toggle bit 0", function (o, n) { return n === (o ^ 1); }],
    ["test", "Test whether bit 2 is set: <code>PORTB &amp; (1 &lt;&lt; 2)</code>", null]];
  var regv = el("div", "br-reg", null, host); regv.dir = "ltr";
  var row = el("div", "br-in", null, host); row.dir = "ltr";
  var inp = el("input", "br-inp", null, row); inp.value = "PORTB |= (1 << 5);"; inp.spellcheck = false;
  var go = btn(row, "▶ Run", "btn primary"), rs = btn(row, "↺");
  var quick = el("div", "seg", null, host); quick.dir = "ltr";
  ["PORTB |= (1 << 5);", "PORTB &= ~(1 << 3);", "PORTB ^= (1 << 0);", "PORTB & (1 << 2)", "PORTB = 0b10100000;"].forEach(function (q) { var b = btn(quick, q, "btn sm"); b.onclick = function () { inp.value = q; }; });
  var out = el("div", "w3stats", null, host), tl = el("ol", "br-tasks", null, host), changed = 0;
  function bits(v, ch) { var h = ""; for (var i = 7; i >= 0; i--) { var on = (v >> i) & 1; h += '<div class="br-b' + (on ? " on" : "") + ((ch >> i) & 1 ? " ch" : "") + '"><small>' + i + "</small><b>" + on + "</b></div>"; } return h; }
  function draw() {
    regv.innerHTML = '<span class="br-n">PORTB</span>' + bits(reg, changed) + '<span class="br-x">= 0b' + ("0000000" + reg.toString(2)).slice(-8) + " = 0x" + ("0" + reg.toString(16)).slice(-2) + " = " + reg + "</span>";
    tl.innerHTML = TASKS.map(function (t) { return "<li" + (S[t[0]] ? ' class="ok"' : "") + ">" + (S[t[0]] ? "✓ " : "") + t[1] + "</li>"; }).join("");
    U.emit("bitreg", S);
  }
  function evalExpr(s) {
    s = s.replace(/PORTB/g, "(" + reg + ")").replace(/0b([01]+)/g, function (_, b) { return String(parseInt(b, 2)); });
    if (!/^[\s\d()xa-fA-F<>|&^~+\-]*$/.test(s)) throw new Error("bad");
    return Function('"use strict";return (' + s + ")")();
  }
  go.onclick = function () {
    var src = inp.value.trim().replace(/;$/, ""), m = /^PORTB\s*(\|=|&=|\^=|=)\s*(.+)$/.exec(src), old = reg;
    try {
      if (m) {
        var v = evalExpr(m[2]) & 255;
        reg = m[1] === "|=" ? reg | v : m[1] === "&=" ? reg & v : m[1] === "^=" ? reg ^ v : v; reg &= 255; changed = old ^ reg;
        out.innerHTML = "<code>" + esc(src) + "</code> ← mask <code>0b" + ("0000000" + (v & 255).toString(2)).slice(-8) + "</code> · changed " + (changed ? "bit " + [7, 6, 5, 4, 3, 2, 1, 0].filter(function (i) { return (changed >> i) & 1; }).join(" and") : "Nothing");
        TASKS.forEach(function (t) { if (t[2] && t[2](old, reg) && m[1] !== "=") S[t[0]] = 1; });
      } else {
        var r = evalExpr(src); changed = 0;
        out.innerHTML = "<code>" + esc(src) + "</code> = " + r + " ← " + (r ? "<b>true</b>: the bit is set" : "<b>false</b>: the bit is clear");
        if (/\(\s*1\s*<<\s*2\s*\)/.test(src) && /&/.test(src)) S.test = 1;
      }
    } catch (e) { out.innerHTML = "⚠ Couldn't understand that statement. Examples: <code>PORTB |= (1 &lt;&lt; 5);</code>"; }
    draw();
  };
  inp.onkeydown = function (e) { if (e.key === "Enter") go.onclick(); };
  rs.onclick = function () { reg = INIT; changed = 0; out.innerHTML = ""; draw(); };
  draw();
};
})();
