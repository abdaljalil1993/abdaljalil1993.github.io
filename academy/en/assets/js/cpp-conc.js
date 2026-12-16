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
var CASI = [["r = counter.load();", "load", "counter"], ["counter.compare_exchange_weak(r, r + 1);", "cas", "counter"]];
SC.cas = {
  title: "CAS: a lock-free increment with compare_exchange",
  note: "Each thread reads the value, then tries to swap it on condition that it hasn't changed: <code>compare_exchange</code>. If another thread got there first, it fails, takes the new value and retries. Try to make CAS fail.",
  src: "std::atomic<int> counter{0};\n\nvoid work() {\n    for (int i = 0; i < 2; i++) {\n        int r = counter.load();\n        while (!counter.compare_exchange_weak(r, r + 1)) {\n            // failed: r now holds the current value, retry\n        }\n    }\n}",
  vars: { counter: 0 }, expect: ["counter", 4], threads: [CASI.concat(CASI), CASI.concat(CASI)]
};
SC.reorder = {
  title: "Memory ordering: release and acquire",
  note: "The writer prepares data, then raises the ready flag, and the reader waits for the flag, then reads data. With <code>memory_order_relaxed</code>, the CPU and compiler are allowed to reorder the two writes. Switch the mode and try to make the reader read 0.",
  src: "int data = 0;\nstd::atomic<bool> ready{false};\n\nvoid writer() {\n    data = 42;\n    ready.store(true, std::memory_order_release);   // everything before is visible…\n}\nvoid reader() {\n    while (!ready.load(std::memory_order_acquire)) {}   // …to whoever sees ready == true\n    std::cout << data;\n}",
  vars: { data: 0, ready: 0, printed: "—" }, names: ["writer", "reader"], relaxable: true,
  threads: [[["data = 42;", "set", ["data", 42]], ["ready.store(true, release);", "set", ["ready", 1]]], [["while (!ready.load(acquire));", "spin", "ready"], ["std::cout << data;", "print", "data"]]],
  relaxed: [["ready.store(true, relaxed);  // reordered!", "set", ["ready", 1]], ["data = 42;", "set", ["data", 42]]]
};
SC.future = {
  title: "future: wait for the result only when you need it",
  note: "The main thread launches a task with <code>std::async</code> and carries on, then asks for the result with <code>get()</code>. If it isn't ready, it blocks until it is.",
  src: "int compute() { /* slow */ return 42; }\n\nint main() {\n    std::future<int> f = std::async(std::launch::async, compute);\n    prepareUI();                 // runs in parallel with compute\n    int v = f.get();             // waits only if compute isn't finished\n    std::cout << v;\n}",
  vars: { v: "—" }, names: ["main", "worker"], futureLab: true,
  threads: [[["auto f = std::async(compute);", "spawn"], ["prepareUI();", "nop"], ["int v = f.get();", "get", "v"], ["std::cout << v;", "nop"]], [["// compute(): step 1", "nop"], ["// compute(): step 2", "nop"], ["return 42;   // the future becomes ready", "setf"]]]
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
  var useRelax = false;
  if (X.relaxable) { var rx = btn(bar, "⚙ Mode: release/acquire"); rx.onclick = function () { useRelax = !useRelax; rx.textContent = "⚙ Mode: " + (useRelax ? "relaxed" : "release/acquire"); reset(); }; }
  if (X.fixable) { fix = btn(bar, "🔧 Same lock order: no"); fix.onclick = function () { useFix = !useFix; fix.textContent = "🔧 Same lock order: " + (useFix ? "Yes" : "No"); reset(); }; }
  var W, TH, lines, ended;
  function reset() {
    W = { v: JSON.parse(JSON.stringify(X.vars)), own: {}, q: [] };
    (X.mutex || []).forEach(function (m) { W.own[m] = null; });
    TH = X.threads.map(function (ops, i) { return { n: X.names ? X.names[i] : "T" + (i + 1), ops: i === 1 && useFix && X.fixed ? X.fixed : (i === 0 && useRelax && X.relaxed ? X.relaxed : ops), pc: 0, r: null, st: X.futureLab && i === 1 ? "idle" : "run", relock: null }; });
    W.fut = false;
    lines = []; ended = false; draw();
  }
  function blockedOn(T) {
    if (T.st === "done" || T.st === "wait") return null;
    if (T.st === "idle") return "async";
    if (T.ops[T.pc] && T.ops[T.pc][1] === "get" && !W.fut) return "future";
    var m = T.relock || (T.ops[T.pc][1] === "lock" ? T.ops[T.pc][2] : null);
    return m && W.own[m] && W.own[m] !== T.n ? m : null;
  }
  function canRun(T) { return T.st === "run" && !blockedOn(T); }
  function step(T) {
    if (ended || T.st === "done") return;
    if (T.st === "wait") { lines.push(T.n + ": 💤 asleep, waiting for notify"); S.slept = 1; return draw(); }
    var b = blockedOn(T);
    if (b === "future") { lines.push(T.n + ": ⛔ get() is waiting: the result isn't ready"); S.blocked = 1; return draw(); }
    if (b === "async") { lines.push(T.n + ": ⏸ the task hasn't been launched yet"); return draw(); }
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
      case "cas": if (W.v[a] === T.r) { W.v[a] = T.r + 1; txt += "  ✓ succeeded"; } else { lines.push(T.n + ": " + txt + "  ✗ failed: the value is now " + W.v[a] + ", retrying"); T.r = W.v[a]; S.casfail = 1; return draw(); } break;
      case "set": W.v[a[0]] = a[1]; break;
      case "spin": if (!W.v[a]) { lines.push(T.n + ": " + txt + "  (still false, spinning)"); return draw(); } break;
      case "print": W.v.printed = W.v[a]; txt += "  → " + W.v[a]; break;
      case "spawn": TH.forEach(function (t) { if (t.st === "idle") t.st = "run"; }); break;
      case "setf": W.fut = true; break;
      case "get": W.v[a] = 42; break;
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
      if (X.relaxable) { var good = W.v.printed === 42; if (good) S.right = 1; else S.bug = 1; msg.innerHTML = good ? "✓ The reader printed <b>42</b>." : "⚠ The reader saw ready = true but printed <b>0</b>: the two writes were reordered. release/acquire prevents that."; msg.className = "w3stats thl-msg " + (good ? "ok" : "bad"); S.done = 1; return; }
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
      var b = blockedOn(T), stt = T.st === "done" ? "✓ Finished" : T.st === "wait" ? "💤 Asleep on cv" : b === "async" ? "⏸ Not started yet" : b === "future" ? "⛔ Waiting on the future" : b ? "⛔ Blocked on " + b : T.relock ? "Wants to reacquire " + T.relock : "Ready";
      el("div", "thl-h", "<b>🧵 " + T.n + "</b><small>" + stt + "</small>" + (T.r !== null ? "<code>r = " + T.r + "</code>" : ""), c);
      var ol = el("div", "thl-ops", null, c); ol.dir = "ltr";
      T.ops.forEach(function (op, i) { el("div", "thl-op" + (i === T.pc && T.st !== "done" ? " cur" : i < T.pc ? " past" : ""), "<code>" + esc(op[0]) + "</code>", ol); });
      var sb = btn(c, "▶ Step " + T.n, "btn primary"); sb.disabled = ended || T.st === "done"; sb.onclick = function () { step(T); };
    });
    if (X.futureLab) W.v.future = W.fut ? "ready" : "pending";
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

/* ---------------- shared_ptr / weak_ptr control-block lab ---------------- */
var SP = {
  basic: { title: "shared_ptr from the inside: the control block and counts", note: "Every object managed by shared_ptr has a \"control block\" with two counts: strong (the owners) and weak (the observers). The object is destroyed when strong reaches 0, and the block is freed when both reach 0.",
    steps: [["auto a = std::make_shared<Device>(\"SRV\");", function (M) { M.obj.SRV = { alive: true, s: 1, w: 0 }; M.vars.a = "SRV"; }],
      ["auto b = a;               // copy: strong++", function (M) { M.obj.SRV.s++; M.vars.b = "SRV"; }],
      ["std::weak_ptr<Device> w = a;   // weak++", function (M) { M.obj.SRV.w++; M.vars.w = "~SRV"; }],
      ["a.reset();                // strong--", function (M) { M.obj.SRV.s--; M.vars.a = null; }],
      ["if (auto p = w.lock()) …  // a temporary owner", function (M) { M.note = "lock() succeeded: strong = " + M.obj.SRV.s + " > 0"; }],
      ["b.reset();                // strong → 0: ~Device()", function (M) { M.obj.SRV.s--; M.vars.b = null; M.obj.SRV.alive = false; M.log.push("~Device SRV"); }],
      ["w.expired()  →  true;  w.lock() → nullptr", function (M) { M.note = "The object was destroyed, but the control block remains because weak = 1"; }],
      ["}  // w leaves scope: weak → 0, control block freed", function (M) { M.obj.SRV.w--; M.vars.w = null; M.obj.SRV.freed = true; }]] },
  cycle: { title: "The cycle: shared_ptr both ways = a leak", note: "Node A owns B, and B owns A. When the variables leave scope, each object remains owned by the other: strong never reaches 0. Switch the back link to weak_ptr and try again.", weakable: true,
    steps: [["auto a = std::make_shared<Node>(\"A\");", function (M) { M.obj.A = { alive: true, s: 1, w: 0 }; M.vars.a = "A"; }],
      ["auto b = std::make_shared<Node>(\"B\");", function (M) { M.obj.B = { alive: true, s: 1, w: 0 }; M.vars.b = "B"; }],
      ["a->next = b;              // A owns B", function (M) { M.obj.B.s++; M.edges.push(["A", "B", "s"]); }],
      ["b->prev = a;              // back link", function (M, weak) { if (weak) { M.obj.A.w++; M.edges.push(["B", "A", "w"]); } else { M.obj.A.s++; M.edges.push(["B", "A", "s"]); } }],
      ["}  // a leaves scope", function (M) { M.obj.A.s--; M.vars.a = null; if (!M.obj.A.s) { M.obj.A.alive = false; M.log.push("~Node A"); M.edges = M.edges.filter(function (e) { return e[0] !== "A"; }); M.obj.B.s--; } }],
      ["}  // b leaves scope", function (M) { M.obj.B.s--; M.vars.b = null; if (M.obj.B.s <= 0 && M.obj.B.alive) { M.obj.B.s = 0; M.obj.B.alive = false; M.log.push("~Node B"); M.edges = M.edges.filter(function (e) { return e[0] !== "B"; }); if (M.obj.A.alive && M.edges.every(function (e) { return e[1] !== "A" || e[2] !== "s"; })) { M.obj.A.s = Math.max(0, M.obj.A.s - 1); } } }]] }
};
L.sptrlab = function (host) {
  var key = host.dataset.sc || "basic", X = SP[key], weak = false, i = 0, M, S = { end: 0, leak: 0, fixed: 0 };
  U.lab(host, X.title); el("p", "note", X.note, host);
  var bar = el("div", "seg", null, host), nx = btn(bar, "▶ Next step", "btn primary"), rs = btn(bar, "↺"), wb = X.weakable ? btn(bar, "🔗 Back link: shared_ptr") : null;
  var code = el("div", "code sp-code", null, host), view = el("div", "sp-view", null, host), msg = el("div", "w3stats", null, host); code.dir = "ltr";
  function reset() { i = 0; M = { obj: {}, vars: {}, edges: [], log: [], note: "" }; draw(); }
  function draw() {
    code.innerHTML = X.steps.map(function (st, k) { return '<div class="' + (k < i ? "past" : k === i ? "cur" : "") + '">' + hl(st[0]) + "</div>"; }).join("");
    var v = '<div class="sp-col"><b>Stack</b>' + Object.keys(M.vars).map(function (k) { return '<div class="sp-var">' + k + " → " + (M.vars[k] ? (M.vars[k][0] === "~" ? "👁 " + M.vars[k].slice(1) : "🔒 " + M.vars[k]) : "∅") + "</div>"; }).join("") + '</div><div class="sp-col"><b>Heap</b>';
    Object.keys(M.obj).forEach(function (k) { var o = M.obj[k]; v += '<div class="sp-obj' + (o.alive ? "" : " dead") + (o.freed ? " freed" : "") + '"><div class="sp-cb">control block · strong <b>' + o.s + "</b> · weak <b>" + o.w + "</b></div><div>" + (o.alive ? "📦 " + k : "✗ " + k + " (destroyed)") + "</div>" + M.edges.filter(function (e) { return e[0] === k; }).map(function (e) { return '<div class="sp-edge ' + e[2] + '">' + (e[2] === "s" ? "shared → " : "weak ⇢ ") + e[1] + "</div>"; }).join("") + "</div>"; });
    view.innerHTML = v + "</div>";
    view.dir = "ltr";
    var done = i >= X.steps.length;
    msg.innerHTML = (M.note ? "💡 " + M.note + "<br>" : "") + (M.log.length ? "Output: <code>" + M.log.join(" · ") + "</code>" : "");
    if (done) { var leaked = Object.keys(M.obj).filter(function (k) { return M.obj[k].alive; }); S.end = 1; if (leaked.length) { S.leak = 1; msg.innerHTML += '<div class="ck bad">⚠ Leak: ' + leaked.join(", ") + " are still alive and nothing on the stack points to them.</div>"; } else { if (X.weakable && weak) S.fixed = 1; msg.innerHTML += '<div class="ck ok">✓ Everything was destroyed.</div>'; } }
    nx.disabled = done; U.emit("sptrlab", S);
  }
  nx.onclick = function () { X.steps[i][1](M, weak); i++; draw(); };
  rs.onclick = reset;
  if (wb) wb.onclick = function () { weak = !weak; wb.textContent = "🔗 Back link: " + (weak ? "weak_ptr" : "shared_ptr"); reset(); };
  reset();
};

/* ---------------- coroutine stepper ---------------- */
L.corolab = function (host) {
  U.lab(host, "The coroutine: a function that suspends and resumes");
  el("p", "note", "At <code>co_yield</code> the function stops and returns to the caller, but its variables aren't lost: they live in the \"coroutine frame\" on the heap. Each <code>next()</code> resumes it from where it stopped.", host);
  var SRC = ["Generator<int> fibonacci(int n) {", "    int a = 0, b = 1;", "    for (int i = 0; i < n; i++) {", "        co_yield a;              // suspend, hand a to the caller", "        int t = a + b; a = b; b = t;", "    }", "}                                // final_suspend", "", "auto g = fibonacci(4);           // frame allocated, suspended at start", "while (g.next())                 // resume", "    std::cout << g.value() << ' ';"];
  var S = { yields: 0, done: 0 }, st;
  var bar = el("div", "seg", null, host), nx = btn(bar, "▶ g.next()", "btn primary"), rs = btn(bar, "↺");
  var grid = el("div", "co-grid", null, host), code = el("div", "code", null, grid), side = el("div", "co-side", null, grid), out = el("div", "w3stats", null, host); code.dir = "ltr"; side.dir = "ltr";
  function reset() { st = { a: 0, b: 1, i: 0, n: 4, line: 8, frame: true, status: "suspended (initial)", out: [], done: false, phase: 0 }; draw(); }
  function draw() {
    code.innerHTML = SRC.map(function (l, k) { return '<div class="' + (k === st.line ? "cur" : "") + '">' + (l ? hl(l) : "&nbsp;") + "</div>"; }).join("");
    side.innerHTML = '<div class="co-box"><b>caller (stack)</b><div>g.h → coroutine frame</div><div>output: ' + (st.out.join(" ") || "—") + '</div></div><div class="co-box heap' + (st.done ? " dead" : "") + '"><b>coroutine frame (heap)</b><div>n = ' + st.n + "</div><div>a = " + st.a + "  b = " + st.b + "</div><div>i = " + st.i + "</div><div>promise.current = " + (st.cur == null ? "—" : st.cur) + '</div><div class="co-st">' + st.status + "</div></div>";
    out.innerHTML = st.done ? '<div class="ck ok">✓ done() = true: the loop ended, and the frame is freed in Generator\'s destructor.</div>' : "";
    nx.disabled = st.done; U.emit("corolab", S);
  }
  nx.onclick = function () {
    if (st.phase > 0) { var t = st.a + st.b; st.a = st.b; st.b = t; st.i++; }
    st.phase++;
    if (st.i < st.n) { st.cur = st.a; st.line = 3; st.status = "suspended at co_yield (value " + st.a + ")"; st.out.push(st.a); S.yields++; }
    else { st.line = 6; st.status = "final_suspend · done()"; st.done = true; S.done = 1; }
    draw();
  };
  rs.onclick = reset; reset();
};

/* ---------------- Amdahl's law ---------------- */
L.amdahl = function (host) {
  U.lab(host, "Amdahl's law: how much does multithreading really speed things up?");
  el("p", "note", "If part of the program is serial (reading a file, a shared lock, merging results), it limits the speedup however many cores you add: <code>speedup = 1 / ((1 − p) + p / n)</code>.", host);
  var S = { p95: 0, cores64: 0 }, f = el("div", "awsl-form", null, host);
  function sl(lbl, min, max, v, step) { var r = el("label", null, "<span>" + lbl + " <b></b></span>", f), i = el("input", null, null, r); i.type = "range"; i.min = min; i.max = max; i.step = step || 1; i.value = v; i.oninput = draw; return i; }
  var P = sl("Parallel fraction p %", 0, 100, 90), N = sl("Number of cores n", 1, 128, 8);
  var cv = el("canvas", "amd-cv", null, host), out = el("div", "w3stats", null, host); cv.width = 640; cv.height = 220;
  function sp(p, n) { return 1 / ((1 - p) + p / n); }
  function draw() {
    var p = P.value / 100, n = +N.value; P.parentNode.querySelector("b").textContent = P.value + "%"; N.parentNode.querySelector("b").textContent = n;
    var g = cv.getContext("2d"), W = cv.width, H = cv.height, cs = getComputedStyle(host); g.clearRect(0, 0, W, H);
    var maxS = 1 / (1 - Math.min(p, 0.999)), top = Math.min(130, Math.max(4, Math.ceil(maxS)));
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); for (var k = 0; k <= 4; k++) { var y = H - 20 - (H - 30) * k / 4; g.moveTo(30, y); g.lineTo(W, y); } g.stroke();
    g.fillStyle = "#94a3b8"; g.font = "11px sans-serif"; for (k = 0; k <= 4; k++) g.fillText((top * k / 4).toFixed(0) + "×", 2, H - 20 - (H - 30) * k / 4 + 4);
    [[1, "#ef4444"], [p, "#f59e0b"]].forEach(function (c) { g.strokeStyle = c[1]; g.lineWidth = 2; g.beginPath(); for (var x = 1; x <= 128; x++) { var X2 = 30 + (W - 40) * (x - 1) / 127, Y = H - 20 - (H - 30) * Math.min(top, c[0] === 1 ? x : sp(c[0], x)) / top; if (x === 1) g.moveTo(X2, Y); else g.lineTo(X2, Y); } g.stroke(); });
    var xn = 30 + (W - 40) * (n - 1) / 127; g.fillStyle = "#22c55e"; g.beginPath(); g.arc(xn, H - 20 - (H - 30) * sp(p, n) / top, 5, 0, 7); g.fill();
    out.innerHTML = "With " + n + " cores: a speedup of <b>" + sp(p, n).toFixed(2) + "×</b> (the theoretical maximum for this p is " + (p >= 1 ? "∞" : (1 / (1 - p)).toFixed(1) + "×") + "). Red: ideal speedup; orange: actual.";
    if (p >= 0.95) S.p95 = 1; if (n >= 64) S.cores64 = 1; U.emit("amdahl", S);
  }
  draw();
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
