/* The Academy: C++ memory visualizer UI, real clang runner, and multi-file IDE with a CMake front-end. */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U, CPP = window.CPP = window.CPP || {};
var ME = (document.currentScript && document.currentScript.src) || "";
var VBASE = ME.replace(/js\/cpp-viz\.js.*$/, "vendor/clang/").replace(/\/en\/assets\/vendor\//, "/assets/vendor/");
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c, title) { var b = el("button", c || "btn", t, p); b.type = "button"; if (title) b.title = title; return b; }
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
var hex = function (a) { return "0x" + (a >>> 0).toString(16); };

/* ---------------- C++ highlighting ---------------- */
var KW = /^(?:alignas|auto|bool|break|case|char|class|const|constexpr|continue|default|delete|do|double|else|enum|explicit|false|float|for|friend|if|inline|int|long|namespace|new|nullptr|operator|override|private|protected|public|return|short|signed|sizeof|static|static_cast|struct|switch|template|this|true|typedef|typename|unsigned|using|virtual|void|while|final|noexcept)$/;
var TY = /^(?:string|vector|size_t|std|cout|cin|cerr|endl|unique_ptr|shared_ptr|make_unique|make_shared|map|unordered_map|set|array|pair|optional)$/;
function hl(src) {
  return src.split("\n").map(function (ln) {
    if (/^\s*#/.test(ln)) return '<span class="hp">' + esc(ln) + "</span>";
    var out = "", i = 0, n = ln.length, m;
    while (i < n) {
      var r = ln.slice(i), c = ln[i];
      if (r.slice(0, 2) === "//") { out += '<i class="hc">' + esc(r) + "</i>"; break; }
      if (c === '"' || c === "'") { var j = i + 1; while (j < n && ln[j] !== c) { if (ln[j] === "\\") j++; j++; } out += '<span class="hs">' + esc(ln.slice(i, j + 1)) + "</span>"; i = j + 1; continue; }
      if (/[0-9]/.test(c) && !/\w/.test(ln[i - 1] || "")) { m = /^[0-9][\w.]*/.exec(r); out += '<span class="hn">' + esc(m[0]) + "</span>"; i += m[0].length; continue; }
      if (/[A-Za-z_]/.test(c)) { m = /^\w+/.exec(r); var w = m[0]; out += KW.test(w) ? '<b class="hk">' + w + "</b>" : TY.test(w) ? '<span class="hy">' + w + "</span>" : (/^\s*\(/.test(ln.slice(i + w.length)) ? '<span class="hf">' + w + "</span>" : esc(w)); i += w.length; continue; }
      out += esc(c); i++;
    }
    return out;
  }).join("\n");
}
CPP.hl = hl;

/* ---------------- tiny code editor ---------------- */
function Editor(parent, onChange, lang) {
  var w = el("div", "ed cpped", null, parent), g = el("div", "ed-g", null, w), box = el("div", "ed-b", null, w), pre = el("pre", "ed-h", null, box), ta = document.createElement("textarea");
  ta.className = "ed-t"; ta.spellcheck = false; ta.wrap = "off"; ta.dir = "ltr"; ta.setAttribute("autocapitalize", "off"); box.appendChild(ta);
  var mark = {};
  function paint() { var v = ta.value; pre.innerHTML = (lang === "cmake" ? esc(v) : hl(v)) + "\n"; var n = v.split("\n").length, s = ""; for (var i = 1; i <= n; i++) s += "<div" + (mark[i] ? ' class="' + mark[i] + '"' : "") + ">" + i + "</div>"; g.innerHTML = s; sync(); }
  function sync() { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; g.scrollTop = ta.scrollTop; }
  ta.addEventListener("scroll", sync);
  ta.addEventListener("input", function () { paint(); onChange && onChange(ta.value); });
  ta.addEventListener("keydown", function (e) {
    if (e.key === "Tab") { e.preventDefault(); ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"); paint(); onChange && onChange(ta.value); }
    else if (e.key === "Enter" && !e.ctrlKey) { var p = ta.selectionStart, ln = ta.value.slice(ta.value.lastIndexOf("\n", p - 1) + 1, p), ind = /^\s*/.exec(ln)[0]; if (/[{(]\s*$/.test(ln)) ind += "    "; e.preventDefault(); ta.setRangeText("\n" + ind, p, ta.selectionEnd, "end"); paint(); onChange && onChange(ta.value); }
  });
  return { el: w, ta: ta, set: function (v, lg) { if (lg) lang = lg; ta.value = v; paint(); }, get: function () { return ta.value; }, mark: function (m) { mark = m || {}; paint(); } };
}
CPP.Editor = Editor;

/* ---------------- real clang (WebAssembly) ---------------- */
var clangP = null, clangSt = [];
CPP.clang = function (onStatus) {
  if (onStatus) clangSt.push(onStatus);
  if (clangP) return clangP;
  clangP = new Promise(function (res, rej) {
    if (location.protocol === "file:") { rej(new Error("file")); return; }
    import(VBASE + "bundle.js").then(function (m) {
      var first = true;
      m.commands["clang++"]([], {}, { fetchProgress: function (s) { var p = s.totalLength ? Math.round(100 * s.doneLength / s.totalLength) : 0; clangSt.forEach(function (f) { f("⏳ Loading the clang compiler (once, about 27 MB): " + p + "%"); }); } })
        .then(function () { res(m); }, function () { res(m); });
    }, rej);
  });
  clangP.catch(function () { clangP = null; });
  return clangP;
};
var dec = new TextDecoder(), enc = new TextEncoder();
function asText(x) { return typeof x === "string" ? x : dec.decode(x); }
/* run clang++ with args over a file tree; returns {ok, files, err} */
CPP.cc = function (args, tree) {
  return CPP.clang().then(function (m) {
    var err = "";
    var opt = { stdout: function (b) { if (b) err += asText(b); }, stderr: function (b) { if (b) err += asText(b); }, fetchProgress: function () { } };
    return Promise.resolve(m.commands["clang++"](args, tree, opt)).then(function (files) { return { ok: true, files: files, err: err }; }, function (e) { return { ok: false, files: e.files || {}, err: err || String(e.message || e) }; });
  });
};
CPP.llvm = function (tool, args, tree) {
  return CPP.clang().then(function (m) {
    var out = "";
    var opt = { stdout: function (b) { if (b) out += asText(b); }, stderr: function (b) { if (b) out += asText(b); }, fetchProgress: function () { } };
    return Promise.resolve(m.commands[tool](args, tree, opt)).then(function (files) { return { ok: true, files: files, out: out }; }, function (e) { return { ok: false, files: e.files || {}, out: out || String(e.message || e) }; });
  });
};
/* minimal WASI preview1 to run the produced program */
CPP.runWasm = function (bytes, stdin, maxMs) {
  var mem, out = "", inb = enc.encode(stdin || ""), inPos = 0, t0 = performance.now(); maxMs = maxMs || 4000;
  function Exit(c) { this.code = c; }
  var V = function () { return new DataView(mem.buffer); }, B = function () { return new Uint8Array(mem.buffer); };
  var args = [enc.encode("app\0")];
  var imp = {
    args_sizes_get: function (pc, ps) { V().setUint32(pc, 1, true); V().setUint32(ps, args[0].length, true); return 0; },
    args_get: function (pv, pb) { V().setUint32(pv, pb, true); B().set(args[0], pb); return 0; },
    environ_sizes_get: function (pc, ps) { V().setUint32(pc, 0, true); V().setUint32(ps, 0, true); return 0; }, environ_get: function () { return 0; },
    clock_time_get: function (id, pr, p) { V().setBigUint64(p, BigInt(Math.round((id === 0 ? Date.now() : performance.now()) * 1e6)), true); return 0; },
    clock_res_get: function (id, p) { V().setBigUint64(p, 1000n, true); return 0; },
    random_get: function (p, n) { crypto.getRandomValues(B().subarray(p, p + n)); return 0; },
    fd_write: function (fd, iovs, n, pw) { var w = 0; for (var i = 0; i < n; i++) { var b = V().getUint32(iovs + 8 * i, true), l = V().getUint32(iovs + 8 * i + 4, true); out += dec.decode(B().slice(b, b + l)); w += l; } V().setUint32(pw, w, true); if (performance.now() - t0 > maxMs || out.length > 200000) throw new Exit(-2); return 0; },
    fd_read: function (fd, iovs, n, pr) { var r = 0; for (var i = 0; i < n; i++) { var b = V().getUint32(iovs + 8 * i, true), l = V().getUint32(iovs + 8 * i + 4, true), k = Math.min(l, inb.length - inPos); B().set(inb.subarray(inPos, inPos + k), b); inPos += k; r += k; if (k < l) break; } V().setUint32(pr, r, true); return 0; },
    fd_close: function () { return 0; }, fd_seek: function () { return 70; },
    fd_fdstat_get: function (fd, p) { V().setUint8(p, fd <= 2 ? 2 : 0); V().setUint16(p + 2, 0, true); V().setBigUint64(p + 8, 0n, true); V().setBigUint64(p + 16, 0n, true); return 0; },
    fd_fdstat_set_flags: function () { return 0; }, fd_prestat_get: function () { return 8; }, fd_prestat_dir_name: function () { return 8; }, fd_filestat_get: function () { return 8; },
    path_open: function () { return 44; }, path_filestat_get: function () { return 44; }, poll_oneoff: function () { return 52; }, sched_yield: function () { return 0; },
    proc_exit: function (c) { throw new Exit(c); }, proc_raise: function () { throw new Exit(134); }
  };
  var proxy = new Proxy(imp, { get: function (t, k) { return t[k] || function () { return 52; }; } });
  return WebAssembly.instantiate(bytes, { wasi_snapshot_preview1: proxy }).then(function (r) {
    mem = r.instance.exports.memory; var code = 0, crash = null;
    try { r.instance.exports._start(); } catch (e) { if (e instanceof Exit) code = e.code; else { crash = String(e.message || e); code = 139; } }
    return { out: out, code: code, crash: crash, timeout: code === -2 };
  });
};
var STD = ["-std=c++20", "-fno-exceptions"];
CPP.quickRun = function (src, stdin) {
  return CPP.cc(STD.concat(["-O1", "-Wall", "main.cpp", "-o", "app"]), { "main.cpp": src }).then(function (r) {
    if (!r.ok || !r.files.app) return { compileErr: r.err || "build failed" };
    return CPP.runWasm(r.files.app, stdin).then(function (x) { x.warn = r.err; return x; });
  });
};
function clangMsg(e) { return e && e.message === "file" ? "⚠ The real compiler needs the Academy opened through a web server (http), not from a file." : "✗ " + esc(e && e.message || e); }

/* ================================================================ VISUALIZER ================================================================ */
L.cppviz = function (host) {
  var key = host.dataset.ex, X = (CPP.EX || {})[key]; if (!X) { host.textContent = "example? " + key; return; }
  U.lab(host, X.title); host.classList.add("cppviz");
  if (X.intro) el("p", "note", X.intro, host);
  var S = { steps: 0, end: 0, edited: 0, real: 0 };
  var bar = el("div", "cv-bar", null, host);
  var bRun = btn(bar, "▶ Trace", "btn primary"), bEdit = btn(bar, "✎ Edit the code", "btn"), bReal = btn(bar, "⚙ Real compile (clang)", "btn"), bReset = btn(bar, "↺", "btn", "Original code");
  var inWrap = el("label", "cv-in", "stdin: ", bar), inp = el("input", null, null, inWrap); inp.dir = "ltr"; inp.value = X.stdin || ""; if (!X.stdin && !/\bcin\b|getline/.test(X.code)) inWrap.style.display = "none";
  var ctl = el("div", "cv-ctl", null, host);
  var bFirst = btn(ctl, "⏮"), bPrev = btn(ctl, "◀"), rng = el("input", null, null, ctl), bNext = btn(ctl, "▶", "btn primary"), bLast = btn(ctl, "⏭"), cnt = el("span", "cv-cnt", "", ctl);
  rng.type = "range"; rng.min = 0; rng.value = 0;
  var grid = el("div", "cv-grid", null, host), codeP = el("div", "cv-code", null, grid), memP = el("div", "cv-mem", null, grid);
  var evP = el("div", "cv-ev", null, host), outP = el("pre", "cv-out", "", host), realP = el("div", "cv-real", null, host);
  var SKEY = "cppviz:" + key, src = ls(SKEY) || X.code, R = null, cur = 0, editing = false, ed = null;
  function setSrc(v) { src = v; if (v === X.code) ls(SKEY, null); else ls(SKEY, v); }
  function renderCode(line, prevLine) {
    if (editing) return;
    var lines = hl(src).split("\n"), err = R && R.error && R.snaps[cur] && R.snaps[cur].final ? R.error.line : -1;
    codeP.innerHTML = '<pre class="cv-lines">' + lines.map(function (l, i) { var n = i + 1, c = n === line ? (n === err ? "err" : "cur") : (n === prevLine ? "prev" : ""); return '<div class="' + c + '"><i>' + n + "</i>" + (l || " ") + "</div>"; }).join("") + "</pre>";
    var c = codeP.querySelector(".cur,.err"); if (c) { var top = c.offsetTop - codeP.clientHeight / 2; codeP.scrollTop = Math.max(0, top); }
  }
  function nodeHtml(n, depth) {
    var cls = "cv-n k-" + n.kind + (n.changed ? " chg" : "") + (n.state ? " st-" + n.state : "") + (n.live === false ? " freed" : "");
    var addr = n.addr != null ? '<small class="ad">' + hex(n.addr) + "</small>" : "";
    if (n.kind === "arr") {
      return '<div class="' + cls + '" data-addr="' + n.addr + '" data-obj="1"><div class="nh"><b>' + esc(n.name) + '</b> <code>' + esc(n.type) + "</code>" + addr + (n.live === false ? ' <span class="tag dead">freed</span>' : "") + '</div><div class="cv-arr">' +
        n.children.map(function (c) { return '<div class="cv-cell' + (c.changed ? " chg" : "") + (c.state ? " st-" + c.state : "") + '"' + (c.kind === "ptr" || c.kind === "val" ? ' data-addr="' + c.addr + '" data-leaf="1"' : ' data-addr="' + c.addr + '"') + (c.target ? ' data-ptr="' + c.target + '" data-ts="' + (c.tstate || "") + '"' : "") + '><small>' + esc(c.name) + "</small>" + (c.children ? nodeHtml(c, depth + 1) : '<span class="v">' + esc(c.val) + "</span>") + '<small class="ad">' + hex(c.addr).slice(-4) + "</small></div>"; }).join("") + (n.more ? '<div class="cv-cell more">+' + n.more + "</div>" : "") + "</div></div>";
    }
    if (n.kind === "obj") {
      return '<div class="' + cls + (n.base ? " base" : "") + (n.vec ? " vec" : "") + '" data-addr="' + n.addr + '" data-obj="1"><div class="nh"><b>' + esc(n.name) + '</b> <code>' + esc(n.type) + "</code>" + (n.dyn ? ' <span class="tag">→ ' + esc(n.dyn) + "</span>" : "") + addr + (n.live === false ? ' <span class="tag dead">freed</span>' : "") + '</div><div class="kids">' + n.children.map(function (c) { return nodeHtml(c, depth + 1); }).join("") + "</div></div>";
    }
    if (n.kind === "vt") return '<div class="cv-n k-vt" data-addr="' + n.addr + '" data-obj="1"><div class="nh"><b>' + esc(n.name) + "</b>" + addr + '</div><div class="kids">' + n.entries.map(function (e) { return '<div class="vte">' + esc(e) + "</div>"; }).join("") + "</div></div>";
    var val = n.kind === "ref" ? '<span class="v ref" data-ptr="' + n.target + '" data-ts="ok">↪ alias</span>' : '<span class="v"' + (n.target ? ' data-ptr="' + n.target + '" data-ts="' + (n.tstate || "") + '"' : "") + ">" + esc(n.val) + (n.target ? ' <i class="dot">●</i>' : "") + "</span>";
    return '<div class="' + cls + '" data-addr="' + (n.addr != null ? n.addr : "") + '" data-leaf="1"><span class="nm">' + esc(n.name) + '</span><code>' + esc(n.type) + "</code>" + val + addr + (n.state === "uninit" ? '<span class="tag">uninitialized</span>' : "") + (n.state === "dead" ? '<span class="tag dead">lifetime ended</span>' : "") + (n.tstate === "dead" || n.tstate === "bad" ? '<span class="tag dead">⚠ dangling</span>' : "") + "</div>";
  }
  function renderMem(sn) {
    var h = "";
    h += '<div class="cv-sec"><div class="sh">📚 The stack <small>(grows down in addresses)</small></div>' + (sn.frames.length ? sn.frames.slice().reverse().map(function (f, i) { return '<div class="cv-fr' + (i === 0 ? " top" : "") + '"><div class="fh">' + esc(f.name) + "()</div>" + (f.vars.length ? f.vars.map(function (v) { return nodeHtml(v, 0); }).join("") : '<div class="cap">—</div>') + "</div>"; }).join("") : '<div class="cap">—</div>') + "</div>";
    h += '<div class="cv-sec"><div class="sh">🧱 The heap <small>(new / delete)</small></div>' + (sn.heap.length ? sn.heap.map(function (n) { return nodeHtml(n, 0); }).join("") : '<div class="cap">empty</div>') + "</div>";
    if (sn.stat.length) h += '<div class="cv-sec st"><div class="sh">📌 Static memory <small>(globals, constant strings, vtables)</small></div>' + sn.stat.map(function (n) { return nodeHtml(n, 0); }).join("") + "</div>";
    memP.innerHTML = h + '<svg class="cv-arrows"></svg>';
    requestAnimationFrame(arrows);
  }
  function arrows() {
    var svg = memP.querySelector(".cv-arrows"); if (!svg) return;
    var base = memP.getBoundingClientRect(), W = memP.scrollWidth, H = memP.scrollHeight;
    svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var s = '<defs><marker id="cvh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#f59e0b"/></marker><marker id="cvd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#ef4444"/></marker></defs>';
    memP.querySelectorAll("[data-ptr]").forEach(function (src, i) {
      var tgt = +src.dataset.ptr, ts = src.dataset.ts;
      var cands = memP.querySelectorAll('[data-addr="' + tgt + '"]'); if (!cands.length) return;
      var t = cands[cands.length - 1]; for (var k = 0; k < cands.length; k++) if (cands[k].dataset.obj) { t = cands[k]; break; }
      if (src.closest(".cv-n") && src.closest(".cv-n").dataset.addr == tgt && cands.length > 1) t = cands[1];
      var a = src.getBoundingClientRect(), b = t.getBoundingClientRect();
      var x1 = a.left - base.left + memP.scrollLeft, y1 = a.top + a.height / 2 - base.top + memP.scrollTop;
      var x2 = b.left - base.left + memP.scrollLeft, y2 = b.top + Math.min(b.height / 2, 14) - base.top + memP.scrollTop;
      if (Math.abs(y1 - y2) < 4 && x2 > x1) { }
      var bend = 34 + (i % 4) * 9, cx = Math.max(4, Math.min(x1, x2) - bend);
      var bad = ts === "dead" || ts === "bad";
      s += '<path d="M' + x1 + "," + y1 + " C" + cx + "," + y1 + " " + cx + "," + y2 + " " + (x2 - 2) + "," + y2 + '" fill="none" stroke="' + (bad ? "#ef4444" : (ts === "vt" ? "#a78bfa" : "#f59e0b")) + '" stroke-width="1.8"' + (bad ? ' stroke-dasharray="5 4"' : "") + ' marker-end="url(#' + (bad ? "cvd" : "cvh") + ')" opacity=".9"/>';
    });
    svg.innerHTML = s;
  }
  memP.addEventListener("scroll", function () { });
  window.addEventListener("resize", function () { if (R) arrows(); });
  function show(i) {
    if (!R || !R.snaps.length) return; cur = Math.max(0, Math.min(R.snaps.length - 1, i)); rng.value = cur;
    var sn = R.snaps[cur], prev = cur > 0 ? R.snaps[cur - 1] : null;
    cnt.textContent = "Step " + (cur + 1) + " / " + R.snaps.length + (sn.line ? " · line " + sn.line : "");
    renderCode(sn.line, prev && prev.line !== sn.line ? prev.line : -1); renderMem(sn);
    evP.innerHTML = sn.ev.map(function (e) { return '<div class="cv-e ' + e.c + '">' + esc(e.t) + "</div>"; }).join("");
    outP.textContent = sn.out || ""; outP.classList.toggle("empty", !sn.out);
    S.steps = Math.max(S.steps, cur + 1); if (cur === R.snaps.length - 1) S.end = 1; U.emit("cppviz", S);
  }
  function trace() {
    if (editing) { src = ed.get(); setSrc(src); leaveEdit(); }
    R = window.CPPI.run(src, { stdin: inp.value + "\n" });
    rng.max = Math.max(0, R.snaps.length - 1);
    if (!R.snaps.length) { codeP.innerHTML = ""; renderCodeErr(); memP.innerHTML = ""; evP.innerHTML = '<div class="cv-e err">💥 ' + esc(R.error.msg) + (R.error.line ? " (line " + R.error.line + ")" : "") + "</div>"; return; }
    show(0);
  }
  function renderCodeErr() { var lines = hl(src).split("\n"); codeP.innerHTML = '<pre class="cv-lines">' + lines.map(function (l, i) { return '<div class="' + (i + 1 === R.error.line ? "err" : "") + '"><i>' + (i + 1) + "</i>" + (l || " ") + "</div>"; }).join("") + "</pre>"; }
  function enterEdit() { editing = true; codeP.innerHTML = ""; ed = Editor(codeP, function (v) { S.edited = 1; }); ed.set(src); bEdit.textContent = "✓ Finished"; ed.ta.focus(); }
  function leaveEdit() { editing = false; bEdit.textContent = "✎ Edit the code"; }
  bEdit.onclick = function () { if (editing) { src = ed.get(); setSrc(src); leaveEdit(); trace(); } else enterEdit(); };
  bRun.onclick = trace; bReset.onclick = function () { setSrc(X.code); src = X.code; leaveEdit(); trace(); };
  bFirst.onclick = function () { show(0); }; bLast.onclick = function () { show(R ? R.snaps.length - 1 : 0); };
  bPrev.onclick = function () { show(cur - 1); }; bNext.onclick = function () { show(cur + 1); };
  rng.oninput = function () { show(+rng.value); };
  host.tabIndex = 0; host.addEventListener("keydown", function (e) { if (editing || e.target.tagName === "INPUT") return; if (e.key === "ArrowLeft") { show(cur + (document.dir === "rtl" ? 1 : -1)); e.preventDefault(); } if (e.key === "ArrowRight") { show(cur + (document.dir === "rtl" ? -1 : 1)); e.preventDefault(); } });
  bReal.onclick = function () {
    var code = editing ? ed.get() : src; realP.innerHTML = '<div class="cap">⏳ …</div>';
    CPP.clang(function (t) { realP.innerHTML = '<div class="cap">' + esc(t) + "</div>"; }).then(function () {
      realP.innerHTML = '<div class="cap">⏳ clang++ -std=c++20 -Wall main.cpp -o app …</div>';
      return CPP.quickRun(code, inp.value + "\n");
    }).then(function (r) {
      if (r.compileErr) { realP.innerHTML = '<div class="cv-rh bad">✗ Compile errors (clang)</div><pre class="cv-cerr">' + esc(r.compileErr) + "</pre>"; return; }
      S.real = 1; U.emit("cppviz", S);
      realP.innerHTML = '<div class="cv-rh">⚙ A real program (clang ← WebAssembly) · exit code ' + r.code + (r.timeout ? " · ⏱ stopped after 4 s" : "") + "</div>" + (r.warn ? '<pre class="cv-cerr warn">' + esc(r.warn) + "</pre>" : "") + '<pre class="cv-out">' + esc(r.out || "(no output)") + "</pre>" + (r.crash ? '<div class="cv-e err">💥 ' + esc(r.crash) + "</div>" : "");
    }, function (e) { realP.innerHTML = '<div class="cv-e err">' + clangMsg(e) + "</div>"; });
  };
  trace();
};

/* ================================================================ IDE (multi-file + CMake) ================================================================ */
function parseCMake(txt) {
  var vars = {}, cfg = { std: 17, targets: {}, order: [], opts: [], defs: [] };
  txt = txt.replace(/#.*$/gm, "");
  var re = /(\w+)\s*\(([^)]*)\)/g, m;
  function words(s) { return s.replace(/\$\{(\w+)\}/g, function (_, v) { return vars[v] || ""; }).trim().split(/\s+/).filter(Boolean).map(function (w) { return w.replace(/^"|"$/g, ""); }); }
  while ((m = re.exec(txt))) {
    var cmd = m[1].toLowerCase(), a = words(m[2]);
    if (cmd === "set" && a.length) { if (a[0] === "CMAKE_CXX_STANDARD") cfg.std = +a[1]; else vars[a[0]] = a.slice(1).join(" "); }
    else if (cmd === "project") cfg.project = a[0];
    else if (cmd === "cmake_minimum_required") cfg.min = a.join(" ");
    else if (cmd === "add_executable" || cmd === "add_library") {
      var name = a[0], kind = cmd === "add_executable" ? "exe" : "static", srcs = a.slice(1);
      if (srcs[0] === "STATIC" || srcs[0] === "SHARED" || srcs[0] === "OBJECT") { kind = srcs[0] === "SHARED" ? "shared" : "static"; srcs = srcs.slice(1); }
      cfg.targets[name] = { name: name, kind: kind, srcs: srcs, inc: [], libs: [], opts: [], defs: [] }; cfg.order.push(name);
    }
    else if (/^target_/.test(cmd) && cfg.targets[a[0]]) {
      var t = cfg.targets[a[0]], rest = a.slice(1).filter(function (w) { return !/^(PUBLIC|PRIVATE|INTERFACE)$/.test(w); });
      if (cmd === "target_include_directories") { t.inc = t.inc.concat(rest); t.pubInc = (t.pubInc || []).concat(/PUBLIC|INTERFACE/.test(m[2]) ? rest : []); }
      else if (cmd === "target_link_libraries") t.libs = t.libs.concat(rest);
      else if (cmd === "target_compile_options") t.opts = t.opts.concat(rest);
      else if (cmd === "target_compile_definitions") t.defs = t.defs.concat(rest);
      else if (cmd === "target_compile_features") { var mm = /cxx_std_(\d+)/.exec(m[2]); if (mm) cfg.std = +mm[1]; }
    }
    else if (cmd === "add_compile_options") cfg.opts = cfg.opts.concat(a);
    else if (cmd === "include_directories") cfg.inc = (cfg.inc || []).concat(a);
  }
  return cfg;
}
CPP.parseCMake = parseCMake;
function tree(files) { var t = {}; Object.keys(files).forEach(function (p) { var parts = p.split("/"), o = t; for (var i = 0; i < parts.length - 1; i++) o = o[parts[i]] = o[parts[i]] || {}; o[parts[parts.length - 1]] = files[p]; }); return t; }
function getPath(tr, p) { var parts = p.split("/"), o = tr; for (var i = 0; i < parts.length; i++) { if (!o) return null; o = o[parts[i]]; } return o; }
function setPath(tr, p, v) { var parts = p.split("/"), o = tr; for (var i = 0; i < parts.length - 1; i++) o = o[parts[i]] = o[parts[i]] || {}; o[parts[parts.length - 1]] = v; }
/* build with CMake (or a g++ command line); returns {ok, log, app} */
CPP.build = function (files, opts, logf) {
  opts = opts || {}; var log = [], L = function (s, c) { log.push({ t: s, c: c || "" }); if (logf) logf(s, c); };
  var tr = tree(files), objs = {};
  function step(args, label) { L("$ clang++ " + args.join(" "), "cmd"); return CPP.cc(args, tr).then(function (r) { if (r.err) L(r.err, r.ok ? "warn" : "err"); if (!r.ok) throw new Error(label); return r; }); }
  if (files["CMakeLists.txt"] && !opts.cmd) {
    var cfg = parseCMake(files["CMakeLists.txt"]);
    L("$ cmake -S . -B build", "cmd"); L("-- The CXX compiler identification is Clang 22 (wasm32-wasi)"); L("-- Project: " + (cfg.project || "?") + " · C++" + cfg.std); L("-- Targets: " + cfg.order.map(function (n) { return n + " (" + cfg.targets[n].kind + ")"; }).join(", ")); L("-- Build files have been written to: build");
    L("$ cmake --build build", "cmd");
    var total = 0; cfg.order.forEach(function (n) { total += cfg.targets[n].srcs.length + 1; }); var done = 0;
    function incOf(t) { var inc = (cfg.inc || []).concat(t.inc); t.libs.forEach(function (l) { if (cfg.targets[l]) inc = inc.concat(cfg.targets[l].pubInc || []); }); return inc.map(function (d) { return "-I" + d; }); }
    var p = Promise.resolve(), built = {}, missing = [];
    cfg.order.forEach(function (n) {
      var t = cfg.targets[n];
      t.srcs.forEach(function (s) { if (files[s] == null) missing.push(s); });
      p = p.then(function () {
        var q = Promise.resolve();
        t.srcs.filter(function (s) { return /\.(cpp|cc|cxx)$/.test(s); }).forEach(function (s) {
          q = q.then(function () {
            done++; L("[" + String(Math.round(100 * done / total)).padStart(3) + "%] Building CXX object CMakeFiles/" + n + ".dir/" + s + ".o");
            var o = "build/CMakeFiles/" + n + ".dir/" + s.replace(/\//g, "_") + ".o";
            return step(STD.slice(1).concat(["-std=c++" + cfg.std]).concat(cfg.opts, t.opts, t.defs.map(function (d) { return "-D" + d; }), incOf(t), ["-c", s, "-o", o]), s).then(function (r) { setPath(tr, o, getPath(r.files, o)); (objs[n] = objs[n] || []).push(o); });
          });
        });
        return q.then(function () {
          done++;
          if (t.kind !== "exe") { var lib = "build/lib" + n + ".a"; L("[" + String(Math.round(100 * done / total)).padStart(3) + "%] Linking CXX static library lib" + n + ".a"); L("$ ar rcs " + lib + " " + (objs[n] || []).join(" "), "cmd"); return CPP.llvm("ar", ["rcs", lib].concat(objs[n] || []), tr).then(function (r) { if (!r.ok) { L(r.out, "err"); throw new Error("ar"); } setPath(tr, lib, getPath(r.files, lib)); built[n] = lib; }); }
          L("[" + String(Math.round(100 * done / total)).padStart(3) + "%] Linking CXX executable " + n);
          var libs = []; (function add(ls2) { ls2.forEach(function (l) { if (cfg.targets[l]) { libs.push(built[l]); add(cfg.targets[l].libs); } }); })(t.libs);
          return step(STD.slice(1).concat(["-std=c++" + cfg.std], objs[n] || [], libs, ["-o", "build/" + n]), "link").then(function (r) { built[n] = "build/" + n; L("[100%] Built target " + n, "ok"); objs.__app = getPath(r.files, "build/" + n); objs.__name = n; });
        });
      });
    });
    if (!cfg.order.length) return Promise.resolve({ ok: false, log: log.concat([{ t: "CMakeLists.txt: there's no add_executable", c: "err" }]) });
    return p.then(function () { if (missing.length) L("⚠ Listed files that don't exist: " + missing.join(", "), "warn"); return { ok: !!objs.__app, log: log, app: objs.__app, name: objs.__name, cfg: cfg }; }, function (e) { if (missing.length) L("CMake Error: Cannot find source file: " + missing.join(", "), "err"); return { ok: false, log: log, failed: e.message, cfg: cfg }; });
  }
  // command line mode (g++/clang++)
  var cmd = (opts.cmd || "g++ -std=c++20 -Wall main.cpp -o app").trim(), parts = cmd.split(/\s+/);
  if (!/^(g\+\+|clang\+\+|c\+\+)$/.test(parts[0])) return Promise.resolve({ ok: false, log: [{ t: "Write a command that starts with g++ or clang++", c: "err" }] });
  var args = []; parts.slice(1).forEach(function (a) { if (/\*/.test(a)) { var rx = new RegExp("^" + a.replace(/\./g, "\\.").replace(/\*/g, "[^/]*") + "$"); Object.keys(files).filter(function (f) { return rx.test(f); }).forEach(function (f) { args.push(f); }); } else args.push(a); });
  var oi = args.indexOf("-o"), out = oi >= 0 ? args[oi + 1] : "a.out", mode = args.indexOf("-c") >= 0 ? "c" : (args.indexOf("-E") >= 0 ? "E" : (args.indexOf("-S") >= 0 ? "S" : "link"));
  if (oi < 0 && mode !== "link") { var srcf = args.filter(function (a) { return /\.(cpp|cc)$/.test(a); })[0] || "a"; out = srcf.replace(/\.(cpp|cc)$/, mode === "c" ? ".o" : mode === "S" ? ".s" : ".i"); args.push("-o", out); }
  if (oi < 0 && mode === "link") args.push("-o", out);
  L("$ " + cmd + (parts[0] === "g++" ? "    # (here: clang++, compatible with g++ options)" : ""), "cmd");
  return CPP.cc(["-fno-exceptions"].concat(args), tr).then(function (r) {
    if (r.err) L(r.err, r.ok ? "warn" : "err");
    if (!r.ok) return { ok: false, log: log };
    var outF = getPath(r.files, out);
    if (mode !== "link") return { ok: true, log: log, artifact: out, text: mode === "c" ? null : asText(outF), obj: mode === "c" ? outF : null, files: r.files };
    L("✓ " + out, "ok"); return { ok: true, log: log, app: outF, name: out };
  });
};

L.cppide = function (host) {
  var key = host.dataset.preset, Pz = (CPP.PRESETS || {})[key]; if (!Pz) { host.textContent = "preset? " + key; return; }
  U.lab(host, Pz.title); host.classList.add("cppide");
  if (Pz.intro) el("p", "note", Pz.intro, host);
  var SK = "cppide:" + key, sv = ls(SK); if (!sv || sv.v !== Pz.v) sv = { v: Pz.v, files: JSON.parse(JSON.stringify(Pz.files)) };
  var files = sv.files, curF = Pz.open || Object.keys(files)[0], S = { passed: 0, all: 0, built: 0 };
  function save() { ls(SK, sv); }
  var bar = el("div", "cv-bar", null, host);
  var bBuild = btn(bar, Pz.cmake === false ? "🔨 Compile" : "🔨 Build", "btn primary"), bRun = btn(bar, "▶ Run", "btn"), bCheck = Pz.checks ? btn(bar, "✔ Check my work", "btn") : null, bSol = Pz.solution ? btn(bar, "💡 Solution", "btn") : null, bReset = btn(bar, "↺ Start over", "btn");
  var stdinL = el("label", "cv-in", "stdin: ", bar), stdin = el("input", null, null, stdinL); stdin.dir = "ltr"; stdin.value = Pz.stdin || "";
  var cmdRow = null, cmdIn = null;
  if (Pz.cmake === false) { cmdRow = el("div", "cv-cmd", "<code>$</code>", host); cmdIn = el("input", null, null, cmdRow); cmdIn.dir = "ltr"; cmdIn.value = sv.cmd || Pz.cmd || "g++ -std=c++20 -Wall main.cpp -o app"; cmdIn.oninput = function () { sv.cmd = cmdIn.value; save(); }; }
  var stages = Pz.stages ? el("div", "cv-stages", null, host) : null;
  var wrap = el("div", "ide-wrap cpp", null, host), side = el("div", "ide-tree", null, wrap), main = el("div", "ide-main", null, wrap);
  var tabs = el("div", "ide-tabs", null, main), edBox = el("div", null, null, main);
  var ed = Editor(edBox, function (v) { files[curF] = v; save(); });
  var term = el("div", "cv-term", null, host), chk = el("div", "cv-checks", null, host);
  function drawTree() {
    side.innerHTML = "";
    Object.keys(files).sort().forEach(function (f) { var d = el("div", "tf" + (f === curF ? " on" : ""), (/CMakeLists/.test(f) ? "🛠 " : /\.h(pp)?$/.test(f) ? "📄 " : "📝 ") + esc(f), side); if ((Pz.ro || []).indexOf(f) >= 0) d.innerHTML += ' <small>🔒</small>'; d.onclick = function () { curF = f; open(); }; });
    var nf = el("div", "tf add", "+ New file", side); nf.onclick = function () { var n = prompt("File name (e.g. src/util.cpp or include/util.h)"); if (!n) return; n = n.trim().replace(/^\/+/, ""); if (!files[n]) files[n] = /\.h(pp)?$/.test(n) ? "#pragma once\n\n" : "\n"; curF = n; save(); open(); };
  }
  function open() { ed.set(files[curF] == null ? "" : files[curF], /CMakeLists/.test(curF) ? "cmake" : "cpp"); ed.ta.readOnly = (Pz.ro || []).indexOf(curF) >= 0; drawTree(); tabs.innerHTML = '<span class="on">' + esc(curF) + "</span>"; }
  function tlog(s, c) { var d = el("div", "tl " + (c || ""), null, term); d.textContent = s; term.scrollTop = term.scrollHeight; }
  var lastBuild = null, busy = false;
  function guard(f) { return function () { if (busy) return; busy = true; var p = f(); Promise.resolve(p).then(function () { busy = false; }, function () { busy = false; }); }; }
  function doBuild() {
    term.innerHTML = "";
    return CPP.clang(function (t) { term.innerHTML = '<div class="tl">' + esc(t) + "</div>"; }).then(function () { term.innerHTML = ""; return CPP.build(files, { cmd: cmdIn && cmdIn.value }, tlog); }).then(function (r) {
      lastBuild = r; if (r.ok) { S.built = 1; U.emit("ide", S); }
      if (r.text != null) { var pre = el("pre", "cv-art", null, term); var lines = r.text.split("\n"); pre.textContent = lines.length > 400 ? lines.slice(-400).join("\n") + "\n… (" + lines.length + " lines, last 400)" : r.text; }
      if (r.obj) { return CPP.llvm("nm", [r.artifact], r.files).then(function (n) { tlog("$ nm " + r.artifact, "cmd"); tlog(n.out || "(no symbols)"); }); }
      return r;
    }, function (e) { term.innerHTML = '<div class="tl err">' + clangMsg(e) + "</div>"; });
  }
  function doRun() {
    var go = function () { if (!lastBuild || !lastBuild.app) { tlog("No program built: press Build first, or the command doesn't produce an executable", "err"); return; } tlog("$ ./" + (lastBuild.name || "app").replace(/^build\//, "build/"), "cmd"); return CPP.runWasm(lastBuild.app, stdin.value + "\n").then(function (x) { tlog(x.out || "(no output)", "out"); tlog("[exit " + x.code + "]" + (x.crash ? " 💥 " + x.crash : ""), x.code ? "err" : "ok"); }); };
    return lastBuild ? go() : doBuild().then(go);
  }
  bBuild.onclick = guard(doBuild); bRun.onclick = guard(doRun);
  if (stages) Pz.stages.forEach(function (st) { var b = btn(stages, st[0], "btn sm"); b.title = st[1]; b.onclick = guard(function () { if (!cmdIn) return; cmdIn.value = st[1]; sv.cmd = st[1]; save(); return doBuild(); }); });
  bReset.onclick = function () { if (!confirm("Reset all files to the start?")) return; sv = { v: Pz.v, files: JSON.parse(JSON.stringify(Pz.files)) }; files = sv.files; if (cmdIn) cmdIn.value = Pz.cmd || cmdIn.value; save(); curF = Pz.open || Object.keys(files)[0]; open(); };
  if (bSol) bSol.onclick = function () { if (!confirm("Showing the solution replaces the task's files. Continue?")) return; Object.keys(Pz.solution).forEach(function (f) { files[f] = Pz.solution[f]; }); if (Pz.solCmd && cmdIn) { cmdIn.value = Pz.solCmd; sv.cmd = Pz.solCmd; } save(); open(); };
  if (bCheck) bCheck.onclick = guard(function () {
    chk.innerHTML = '<div class="cap">⏳ Building, running and checking…</div>';
    var cache = {}, ctx = {
      files: files, cmd: cmdIn && cmdIn.value, file: function (f) { return files[f] || ""; },
      build: function (o) { var k = JSON.stringify(o || {}); return cache[k] || (cache[k] = CPP.build(files, o || { cmd: cmdIn && cmdIn.value })); },
      run: function (inp, o) { return ctx.build(o).then(function (b) { if (!b.ok || !b.app) return { out: "", code: -1, build: b }; return CPP.runWasm(b.app, inp == null ? "" : inp).then(function (x) { x.build = b; return x; }); }); },
      cmake: function () { return parseCMake(files["CMakeLists.txt"] || ""); }
    };
    var res = [], p = Promise.resolve();
    Pz.checks.forEach(function (c, i) { p = p.then(function () { return Promise.resolve().then(function () { return c[1](ctx); }).then(function (r) { res[i] = r === true ? { ok: true } : { ok: false, why: r }; }, function (e) { res[i] = { ok: false, why: String(e && e.message || e) }; }); }); });
    return p.then(function () {
      chk.innerHTML = Pz.checks.map(function (c, i) { return '<div class="ck ' + (res[i].ok ? "ok" : "bad") + '">' + (res[i].ok ? "✓ " : "✗ ") + c[0] + (res[i].ok || !res[i].why ? "" : ' <small>— ' + esc(res[i].why) + "</small>") + "</div>"; }).join("");
      S.passed = res.filter(function (r) { return r.ok; }).length; S.all = S.passed === Pz.checks.length;
      if (S.all) { chk.innerHTML += '<div class="ck ok"><b>🎉 Well done! All tasks pass</b></div>'; try { var g = U.G && U.G.state(); if (g) { g.ideDone = g.ideDone || {}; if (!g.ideDone["cpp:" + key]) { g.ideDone["cpp:" + key] = 1; g.ideAll = (g.ideAll || 0) + 1; U.G.save(); } } } catch (e) { } }
      U.emit("ide", S);
    });
  });
  open(); if (Pz.checks) el("div", "cv-tasks", "<b>Tasks:</b><ol>" + Pz.checks.map(function (c) { return "<li>" + c[0] + "</li>"; }).join("") + "</ol>", host).parentNode.insertBefore(host.lastChild, wrap);
};

/* ================================================================ small visual labs ================================================================ */

/* GDB simulator on top of the interpreter's snapshots */
L.gdblab = function (host) {
  var X = (CPP.EX || {})[host.dataset.ex]; if (!X) return;
  U.lab(host, "GDB simulator: breakpoints, steps and printing");
  var S = { cmds: 0, bp: 0, printed: 0, found: 0 }, R = window.CPPI.run(X.code, { stdin: (X.stdin || "") + "\n" }), snaps = R.snaps, cur = -1, bps = {}, started = false;
  el("p", "note", "The program should print 43 but prints 33. Use GDB commands to find the cause: <code>break 7</code>, then <code>run</code>, then <code>print sum</code>, <code>print i</code> and <code>next</code>… Type <code>help</code> for the list.", host);
  var grid = el("div", "cv-grid", null, host), codeP = el("div", "cv-code", null, grid), con = el("div", "cv-term gdb", null, grid);
  var row = el("div", "cv-cmd", "<code>(gdb)</code>", host), inp = el("input", null, null, row); inp.dir = "ltr"; inp.placeholder = "break 7";
  var hint = el("div", "seg", null, host);
  ["break 7", "run", "next", "step", "print sum", "print i", "print values[0]", "info locals", "bt", "continue", "finish"].forEach(function (c) { var b = btn(hint, c, "btn sm"); b.onclick = function () { exec(c); }; });
  function code(line) { var lines = hl(X.code).split("\n"); codeP.innerHTML = '<pre class="cv-lines">' + lines.map(function (l, i) { var n = i + 1; return '<div class="' + (n === line ? "cur" : "") + '"><i>' + (bps[n] ? "●" : n) + "</i>" + (l || " ") + "</div>"; }).join("") + "</pre>"; }
  function out(s, c) { var d = el("div", "tl " + (c || ""), null, con); d.textContent = s; con.scrollTop = con.scrollHeight; }
  function depth(i) { return snaps[i].frames.length; }
  function at(i) { cur = i; var sn = snaps[i]; if (!sn) return; if (sn.final) { out(sn.out ? "[stdout] " + sn.out.trim() : ""); out("[Inferior 1 (process 4242) exited normally]", "ok"); started = false; code(0); return; } var fr = sn.frames[sn.frames.length - 1]; out(fr.name + " () at main.cpp:" + sn.line); out(sn.line + "\t" + X.code.split("\n")[sn.line - 1].trim(), "cmd"); code(sn.line); }
  function find(name) {
    var sn = snaps[cur]; if (!sn) return null; var fr = sn.frames[sn.frames.length - 1]; if (!fr) return null;
    var m = /^(\*)?(\w+)(?:\[(\d+)\])?(?:\.(\w+))?$/.exec(name.trim()); if (!m) return null;
    var v = fr.vars.filter(function (x) { return x.name === m[2]; })[0]; if (!v) return null;
    if (m[1] || m[3] != null) { var tg = v.target; if (tg == null) return { s: v.val }; var off = m[3] != null ? +m[3] : 0; var all = [].concat.apply([], sn.frames.map(function (f) { return f.vars; })); var cands = []; (function walk(ns) { ns.forEach(function (n) { if (n.addr != null && n.kind !== "arr" && n.kind !== "obj") cands.push(n); if (n.children) walk(n.children); }); })(all.concat(sn.heap)); var el0 = cands.filter(function (c) { return c.addr === tg; })[0]; if (!el0) return { s: "<error: Cannot access memory at address " + hex(tg) + ">" }; var sz = el0.size || 4; var t2 = cands.filter(function (c) { return c.addr === tg + off * sz; })[0]; return { s: t2 ? t2.val : "<error>" }; }
    if (v.kind === "arr") return { s: "{" + v.children.map(function (c) { return c.val; }).join(", ") + "}" };
    if (v.kind === "obj") return { s: "{" + v.children.map(function (c) { return c.name + " = " + (c.val || "{...}"); }).join(", ") + "}" };
    return { s: v.val + (v.kind === "ptr" ? "" : "") , t: v.type };
  }
  function nextBp(from) { for (var i = from; i < snaps.length; i++) { if (snaps[i].final || bps[snaps[i].line]) return i; } return snaps.length - 1; }
  var hist = 0;
  function exec(c) {
    c = c.trim(); if (!c) return; out("(gdb) " + c, "cmd"); S.cmds++; var w = c.split(/\s+/), cmd = w[0], arg = c.slice(cmd.length).trim();
    if (/^(b|break)$/.test(cmd)) { var n = parseInt(arg.replace(/^main\.cpp:/, ""), 10); if (!n) { var fn = arg; var li = X.code.split("\n").findIndex(function (l) { return new RegExp("\\b" + fn + "\\s*\\(").test(l) && /\)\s*\{?\s*$/.test(l); }); n = li + 2; } bps[n] = 1; S.bp++; out("Breakpoint " + Object.keys(bps).length + " at main.cpp, line " + n + "."); code(cur >= 0 && snaps[cur] ? snaps[cur].line : 0); }
    else if (/^(r|run)$/.test(cmd)) { started = true; out("Starting program: /home/user/app"); var i = nextBp(0); if (bps[snaps[i].line] && !snaps[i].final) out("\nBreakpoint, " + snaps[i].frames[snaps[i].frames.length - 1].name + " () at main.cpp:" + snaps[i].line, "ok"); at(i); }
    else if (!started && /^(n|next|s|step|c|continue|p|print|finish|bt|backtrace|info)$/.test(cmd)) out("The program is not being run.", "err");
    else if (/^(n|next)$/.test(cmd)) { var d = depth(cur), j = cur + 1; while (j < snaps.length - 1 && !snaps[j].final && (depth(j) > d || snaps[j].line === snaps[cur].line && depth(j) === d && snaps[j].kind === "enter")) j++; at(j); }
    else if (/^(s|step)$/.test(cmd)) at(cur + 1);
    else if (/^(c|continue)$/.test(cmd)) { out("Continuing."); var k = nextBp(cur + 1); if (bps[snaps[k].line] && !snaps[k].final) out("\nBreakpoint, main.cpp:" + snaps[k].line, "ok"); at(k); }
    else if (cmd === "finish") { var d2 = depth(cur), m2 = cur + 1; while (m2 < snaps.length - 1 && depth(m2) >= d2) m2++; out("Run till exit from #0 " + snaps[cur].frames[snaps[cur].frames.length - 1].name + " ()"); at(m2); }
    else if (/^(p|print)$/.test(cmd)) { var r = find(arg); S.printed++; out(r ? "$" + (++hist) + " = " + r.s : 'No symbol "' + arg + '" in current context.', r ? "out" : "err"); if (r && /^sum$/.test(arg) && snaps[cur] && snaps[cur].frames.length > 1) S.found = 1; }
    else if (cmd === "info" && /^locals/.test(arg)) { var fr = snaps[cur].frames[snaps[cur].frames.length - 1]; fr.vars.forEach(function (v) { if (!v.isThis) out(v.name + " = " + (v.kind === "arr" ? "{" + v.children.map(function (x) { return x.val; }).join(", ") + "}" : v.val)); }); }
    else if (/^(bt|backtrace|where)$/.test(cmd)) { snaps[cur].frames.slice().reverse().forEach(function (f, i) { out("#" + i + "  " + f.name + " ()" + (i === 0 ? " at main.cpp:" + snaps[cur].line : "")); }); }
    else if (/^(l|list)$/.test(cmd)) { var c0 = snaps[cur] ? snaps[cur].line : 1; X.code.split("\n").slice(Math.max(0, c0 - 5), c0 + 4).forEach(function (l, i) { out((Math.max(1, c0 - 4) + i) + "\t" + l); }); }
    else if (/^(q|quit)$/.test(cmd)) { started = false; out("A debugging session is active. Quit anyway? (y or n) y"); }
    else if (cmd === "help") out("break N | run | next | step | continue | finish | print EXPR | info locals | bt | list | quit");
    else out('Undefined command: "' + cmd + '".  Try "help".', "err");
    U.emit("gdblab", S);
  }
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { exec(inp.value); inp.value = ""; } });
  out("GNU gdb (simulated) — Reading symbols from app..."); code(0);
};

/* struct layout & padding */
L.cpplayout = function (host) {
  U.lab(host, "struct layout in memory: padding and alignment");
  var S = { best: 0 }, TYPES = { "char": [1, 1], "bool": [1, 1], "short": [2, 2], "int": [4, 4], "float": [4, 4], "double": [8, 8], "int*": [8, 8] };
  var fields = [["char", "a"], ["int", "b"], ["char", "c"], ["double", "d"]];
  el("p", "note", "Reorder the fields with the arrows and watch the size. Each type must start at an address that's a multiple of its size (alignment), so the compiler adds padding bytes.", host);
  var list = el("div", "cl-list", null, host), mem = el("div", "cl-mem", null, host), info = el("div", "w3stats", null, host), add = el("div", "seg", null, host);
  Object.keys(TYPES).forEach(function (t) { var b = btn(add, "+ " + t, "btn sm"); b.onclick = function () { if (fields.length < 8) { fields.push([t, String.fromCharCode(97 + fields.length)]); draw(); } }; });
  function draw() {
    list.innerHTML = ""; fields.forEach(function (f, i) { var r = el("div", "cl-f", "<code>" + f[0] + " " + f[1] + ";</code>", list); var u = btn(r, "▲", "btn sm"), d = btn(r, "▼", "btn sm"), x = btn(r, "✕", "btn sm"); u.onclick = function () { if (i) { var t = fields[i - 1]; fields[i - 1] = fields[i]; fields[i] = t; draw(); } }; d.onclick = function () { if (i < fields.length - 1) { var t = fields[i + 1]; fields[i + 1] = fields[i]; fields[i] = t; draw(); } }; x.onclick = function () { fields.splice(i, 1); draw(); }; });
    var off = 0, al = 1, cells = [], COL = ["#60a5fa", "#f59e0b", "#22c55e", "#a78bfa", "#f472b6", "#2dd4bf", "#facc15", "#fb7185"];
    fields.forEach(function (f, i) { var sz = TYPES[f[0]][0], a = TYPES[f[0]][1]; while (off % a) { cells.push({ pad: 1 }); off++; } for (var k = 0; k < sz; k++) cells.push({ f: f[1], c: COL[i % COL.length], first: k === 0 }); off += sz; if (a > al) al = a; });
    while (off % al) { cells.push({ pad: 1, tail: 1 }); off++; }
    var data = fields.reduce(function (s, f) { return s + TYPES[f[0]][0]; }, 0), pad = off - data;
    mem.innerHTML = cells.map(function (c, i) { return '<div class="clb' + (c.pad ? " pad" : "") + '" style="' + (c.c ? "background:" + c.c : "") + '"><small>' + i + "</small>" + (c.first ? "<b>" + c.f + "</b>" : (c.pad ? "·" : "")) + "</div>"; }).join("");
    var sorted = fields.slice().sort(function (a, b) { return TYPES[b[0]][1] - TYPES[a[0]][1]; }), o2 = 0, al2 = 1; sorted.forEach(function (f) { var a = TYPES[f[0]][1]; o2 = Math.ceil(o2 / a) * a + TYPES[f[0]][0]; al2 = Math.max(al2, a); }); var best = Math.ceil(o2 / al2) * al2;
    info.innerHTML = 'sizeof = <b>' + off + '</b> bytes · data <b>' + data + '</b> + padding <b>' + pad + '</b> · alignment <b>' + al + '</b> · smallest possible size by reordering: <b>' + best + "</b>" + (off === best ? " ✓" : "");
    if (fields.length >= 4 && off === best && pad < 8) S.best = 1; U.emit("cpplayout", S);
  }
  draw();
};
/* compilation pipeline animation */
L.cpppipe = function (host) {
  U.lab(host, "The code's journey: from main.cpp to a running program");
  var ST = [["📝 Source code", "main.cpp + math.h", "What you write: plain text."], ["🧩 The preprocessor (cpp)", "g++ -E main.cpp", "Executes # directives: pastes in the contents of include files, replaces defines and removes comments. The output is thousands of lines."], ["⚙ The compiler (cc1plus)", "g++ -S main.cpp", "Parses the code and checks types, optimizes it, then generates assembly for the target CPU."], ["🔩 The assembler (as)", "g++ -c main.cpp", "Turns the assembly into binary machine code in an object file main.o, with a symbol table: what it defines (T) and what it needs from others (U)."], ["🔗 The linker (ld)", "g++ main.o math.o -o app", "Collects the object files and libraries and binds each needed symbol (U) to its definition. If a definition is missing: undefined reference."], ["▶ An executable program", "./app", "A file the operating system loads into memory and starts from main."]];
  var i = 0, box = el("div", "cp-row", null, host), info = el("div", "w3stats", null, host), nav = el("div", "seg", null, host), pv = btn(nav, "◀"), nx = btn(nav, "Next ▶", "btn primary"), S = { seen: 0 };
  function draw() { box.innerHTML = ST.map(function (s, k) { return '<div class="cp-st' + (k === i ? " on" : k < i ? " done" : "") + '"><b>' + s[0] + "</b><code>" + s[1] + "</code></div>"; }).join('<i class="cp-ar">→</i>'); info.innerHTML = "<b>" + ST[i][0] + ":</b> " + ST[i][2]; S.seen = Math.max(S.seen, i + 1); U.emit("cpppipe", S); }
  pv.onclick = function () { i = Math.max(0, i - 1); draw(); }; nx.onclick = function () { i = Math.min(ST.length - 1, i + 1); draw(); }; draw();
};
})();
