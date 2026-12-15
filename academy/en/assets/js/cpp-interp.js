/* The Academy: a C++ subset interpreter built for memory visualization.
   Parses and runs a program, recording a snapshot of the stack, heap and static memory before each statement. */
(function (root) {
"use strict";
var MSG = {
  parse: "Syntax error", line: "Line", unsupported: "Not supported in the tracer: ", tryReal: " — try \"⚙ Real compile\".",
  expected: "Expected ", got: " but found ", undef: "Undefined name: ", nomain: "There's no main function",
  segNull: "Segmentation fault: dereferencing a null pointer (nullptr)", segBad: "Segmentation fault: access to an address that belongs to no variable ",
  div0: "Integer division by zero (undefined behavior: the program crashes)", overflow: "Stack overflow: endless recursion?",
  steps: "Tracing stopped after 3000 steps (an endless loop?)", uninit: "⚠ Reading an uninitialized variable: the value is random (undefined behavior)",
  oob: "⚠ Access out of the array's bounds: writing/reading another variable's memory!", dangling: "⚠ Dangling pointer: the memory was freed or went out of scope",
  doubleFree: "Double free: deleting the same memory twice (the program crashes)", badFree: "delete of an address not allocated with new",
  leak: "⚠ Memory leak: heap blocks never freed: ", newb: "Heap allocation: ", del: "Freeing memory: ", call: "Calling ", ret: "Returning from ",
  ctor: "Constructor ", dtor: "Destructor ", nonVirtDtor: "⚠ The destructor isn't virtual: the derived class's destructor was not called!", realloc: "vector is full: it allocated a new capacity and moved the elements, and the old addresses now dangle",
  noInput: "⚠ Not enough input in the stdin box", noMethod: "No member ", inCls: " on", args: "Wrong number of arguments for ", exit: "The program ended with code ",
  outOfRange: "vector::at out of range (the program crashes)", strIdx: "Index out of the string's bounds", moved: "Move: ownership transferred with no copy ← ", movedFrom: "The source is empty after the move: ", mv: " (move)"
};

/* ------------------------------------------------------------------ lexer */
var OPS = ["<<=", ">>=", "...", "->*", "->", "++", "--", "<<", ">>", "<=", ">=", "==", "!=", "&&", "||", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "::",
  "{", "}", "(", ")", "[", "]", ";", ",", ".", "?", ":", "+", "-", "*", "/", "%", "&", "|", "^", "!", "~", "=", "<", ">"];
function CErr(msg, line) { var e = new Error(msg); e.cline = line; return e; }
function lex(src) {
  var t = [], i = 0, line = 1, n = src.length, bol = true;
  function esc(s, j) { var c = s[j + 1], m = { n: "\n", t: "\t", r: "\r", "0": "\0", "\\": "\\", "'": "'", '"': '"', a: "\x07" }; return [m[c] != null ? m[c] : c, 2]; }
  while (i < n) {
    var c = src[i];
    if (c === "\n") { line++; i++; bol = true; continue; }
    if (c === " " || c === "\t" || c === "\r") { i++; continue; }
    if (c === "/" && src[i + 1] === "/") { while (i < n && src[i] !== "\n") i++; continue; }
    if (c === "/" && src[i + 1] === "*") { i += 2; while (i < n && !(src[i] === "*" && src[i + 1] === "/")) { if (src[i] === "\n") line++; i++; } i += 2; continue; }
    if (c === "#" && bol) { var e0 = i; while (i < n && src[i] !== "\n") i++; t.push({ k: "pp", v: src.slice(e0, i), line: line }); continue; }
    bol = false;
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1]))) {
      var m = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d*\.?\d+(?:[eE][+-]?\d+)?\.?)([uUlLfF]*)/.exec(src.slice(i));
      var raw = m[1], hex = /^0[xX]/.test(raw), bin = /^0[bB]/.test(raw), fl = !hex && !bin && /[.eE]/.test(raw);
      t.push({ k: "num", v: hex ? parseInt(raw, 16) : bin ? parseInt(raw.slice(2), 2) : Number(raw), f: fl, fsfx: /[fF]/.test(m[2]) && fl, lsfx: /[lL]/.test(m[2]), usfx: /[uU]/.test(m[2]), line: line });
      i += m[0].length; continue;
    }
    if (c === '"') { var s = "", j = i + 1; while (j < n && src[j] !== '"') { if (src[j] === "\\") { var r = esc(src, j); s += r[0]; j += r[1]; } else { s += src[j]; j++; } } t.push({ k: "str", v: s, line: line }); i = j + 1; continue; }
    if (c === "'") { var j2 = i + 1, ch; if (src[j2] === "\\") { var r2 = esc(src, j2); ch = r2[0]; j2 += r2[1]; } else { ch = src[j2]; j2++; } t.push({ k: "chr", v: ch.charCodeAt(0), line: line }); i = j2 + 1; continue; }
    if (/[A-Za-z_]/.test(c)) { var id = /^[A-Za-z_]\w*/.exec(src.slice(i))[0]; t.push({ k: "id", v: id, line: line }); i += id.length; continue; }
    var op = null; for (var k = 0; k < OPS.length; k++) if (src.substr(i, OPS[k].length) === OPS[k]) { op = OPS[k]; break; }
    if (!op) throw CErr(MSG.parse + ": '" + c + "'", line);
    t.push({ k: "op", v: op, line: line }); i += op.length;
  }
  t.push({ k: "eof", v: "<eof>", line: line });
  return t;
}

/* ------------------------------------------------------------------ types */
var PRIMS = { "uint8_t": [1, 1], "int8_t": [1, 1], "uint16_t": [2, 2], "int16_t": [2, 2], "uint32_t": [4, 4], "int32_t": [4, 4], "uint64_t": [8, 8], "int64_t": [8, 8], "int": [4, 4], "short": [2, 2], "long": [8, 8], "long long": [8, 8], "char": [1, 1], "bool": [1, 1], "float": [4, 4], "double": [8, 8], "void": [1, 1],
  "unsigned int": [4, 4], "unsigned char": [1, 1], "unsigned short": [2, 2], "unsigned long": [8, 8], "size_t": [8, 8], "string": [32, 8], "long double": [8, 8] };
function P(n) { return { k: "prim", n: n }; }
function PTR(t) { return { k: "ptr", to: t }; }
function isInt(t) { return t.k === "prim" && /int|short|long|char|bool|size_t/.test(t.n) && t.n !== "long double"; }
function isFloat(t) { return t.k === "prim" && (t.n === "double" || t.n === "float" || t.n === "long double"); }
function isNum(t) { return isInt(t) || isFloat(t); }
function isStr(t) { return t.k === "prim" && t.n === "string"; }

/* ------------------------------------------------------------------ parser */
function Parser(toks) { this.t = toks; this.p = 0; this.classes = {}; this.typedefs = {}; }
var PP = Parser.prototype;
PP.peek = function (o) { return this.t[this.p + (o || 0)]; };
PP.is = function (v, o) { var x = this.peek(o); return x.v === v && (x.k === "op" || x.k === "id"); };
PP.next = function () { return this.t[this.p++]; };
PP.accept = function (v) { if (this.is(v)) { return this.next(); } return null; };
PP.expect = function (v) { var x = this.peek(); if (!this.is(v)) throw CErr(MSG.expected + "'" + v + "'" + MSG.got + "'" + x.v + "'", x.line); return this.next(); };
PP.ident = function () { var x = this.peek(); if (x.k !== "id") throw CErr(MSG.expected + "identifier" + MSG.got + "'" + x.v + "'", x.line); return this.next().v; };
var TYKW = { "uint8_t": 1, "int8_t": 1, "uint16_t": 1, "int16_t": 1, "uint32_t": 1, "int32_t": 1, "uint64_t": 1, "int64_t": 1, "int": 1, "char": 1, "bool": 1, "float": 1, "double": 1, "void": 1, "long": 1, "short": 1, "unsigned": 1, "signed": 1, "auto": 1, "string": 1, "vector": 1, "size_t": 1, "const": 1, "struct": 1, "static": 1, "constexpr": 1, "unique_ptr": 0 };
PP.isTypeAt = function (o) {
  o = o || 0; var x = this.peek(o);
  if (x.k !== "id") return false;
  if (x.v === "std" && this.is("::", o + 1)) return this.isTypeAt(o + 2);
  if (TYKW[x.v]) return true;
  if (this.classes[x.v] || this.typedefs[x.v]) { var y = this.peek(o + 1); return y.k === "id" || y.v === "*" || y.v === "&" || (y.v === "::" && this.peek(o + 2).k === "id") || y.v === ">" || y.v === ","; }
  return false;
};
PP.baseType = function () {
  var line = this.peek().line;
  this._stat = false;
  for (;;) { if (this.accept("static")) { this._stat = true; continue; } if (this.accept("const") || this.accept("constexpr") || this.accept("struct") || this.accept("class") || this.accept("inline")) continue; break; }
  if (this.accept("std")) this.expect("::");
  var x = this.next(), n = x.v, t;
  if (n === "unsigned" || n === "signed") {
    var u = n === "unsigned" ? "unsigned " : "", b = "int";
    if (this.is("int") || this.is("char") || this.is("short") || this.is("long")) { b = this.next().v; if (b === "long" && this.accept("long")) b = "long"; this.accept("int"); }
    t = P(u ? (u + b) : b); if (!PRIMS[t.n]) t = P(b);
  } else if (n === "long") { if (this.accept("long")) { this.accept("int"); t = P("long"); } else if (this.accept("double")) t = P("double"); else { this.accept("int"); t = P("long"); } }
  else if (n === "short") { this.accept("int"); t = P("short"); }
  else if (n === "vector") { this.expect("<"); var et = this.fullType(); if (this.is(">>")) { this.t[this.p] = { k: "op", v: ">", line: this.peek().line }; } else this.expect(">"); t = { k: "vec", to: et }; }
  else if (n === "auto") t = { k: "auto" };
  else if (PRIMS[n]) t = P(n === "long double" ? "double" : n);
  else if (this.classes[n]) t = { k: "cls", n: n };
  else if (this.typedefs[n]) t = this.typedefs[n];
  else throw CErr(MSG.unsupported + n + MSG.tryReal, line);
  while (this.accept("const")) { }
  return t;
};
PP.ptrs = function (t) { while (this.is("*")) { this.next(); t = PTR(t); this.accept("const"); } if (this.accept("&")) t = { k: "ref", to: t }; else if (this.accept("&&")) t = { k: "ref", to: t, rv: true }; return t; };
PP.fullType = function () { return this.ptrs(this.baseType()); };

PP.program = function () {
  var prog = { funcs: {}, classes: this.classes, globals: [], methodsOut: [] };
  // pre-scan class names so they can be used before their definition body ends
  for (var i = 0; i < this.t.length - 1; i++) if ((this.t[i].v === "class" || this.t[i].v === "struct") && this.t[i + 1].k === "id") this.classes[this.t[i + 1].v] = this.classes[this.t[i + 1].v] || null;
  while (this.peek().k !== "eof") {
    var x = this.peek();
    if (x.k === "pp") { this.next(); continue; }
    if (this.accept(";")) continue;
    if (this.is("using")) { this.next(); if (this.accept("namespace")) { this.ident(); this.expect(";"); continue; } var al = this.ident(); this.expect("="); this.typedefs[al] = this.fullType(); this.expect(";"); continue; }
    if (this.is("typedef")) { this.next(); var tt = this.fullType(); this.typedefs[this.ident()] = tt; this.expect(";"); continue; }
    if (this.is("template")) throw CErr(MSG.unsupported + "template" + MSG.tryReal, x.line);
    if (this.is("namespace")) throw CErr(MSG.unsupported + "namespace" + MSG.tryReal, x.line);
    if ((this.is("class") || this.is("struct")) && this.peek(1).k === "id" && (this.is("{", 2) || this.is(":", 2) || this.is(";", 2))) { this.classDef(prog); continue; }
    // ClassName::method / ctor / dtor
    if (this.peek().k === "id" && this.classes[this.peek().v] !== undefined && this.is("::", 1)) { this.outMethod(prog, null); continue; }
    var line = x.line, rt = this.fullType();
    if (this.peek().k === "id" && this.classes[this.peek().v] !== undefined && this.is("::", 1)) { this.outMethod(prog, rt); continue; }
    var name = this.ident();
    if (this.is("(")) { var f = this.funcRest(name, rt, line); if (f.body) { (prog.funcs[name] = prog.funcs[name] || []).push(f); } continue; }
    this.p -= 1; var decl = this.declRest(rt, line); prog.globals.push(decl);
  }
  return prog;
};
PP.params = function () {
  var ps = []; this.expect("(");
  if (this.is("void") && this.is(")", 1)) { this.next(); }
  while (!this.is(")")) {
    var t = this.fullType(), nm = this.peek().k === "id" ? this.next().v : "_" + ps.length;
    if (this.accept("[")) { if (!this.is("]")) this.expr(); this.expect("]"); t = PTR(t); }
    var def = null; if (this.accept("=")) def = this.assign();
    ps.push({ name: nm, t: t, def: def }); if (!this.accept(",")) break;
  }
  this.expect(")"); return ps;
};
PP.funcRest = function (name, rt, line) {
  var f = { name: name, rt: rt, params: this.params(), line: line, body: null };
  while (this.accept("const") || this.accept("override") || this.accept("noexcept") || this.accept("final")) { }
  if (this.accept("=")) { var z = this.next(); if (z.v === 0) f.pure = true; else if (z.v === "default") f.isDefault = true; else if (z.v === "delete") f.deleted = true; this.expect(";"); return f; }
  if (this.accept(";")) return f;
  if (this.accept(":")) { f.inits = []; do { var nm = this.ident(), args = []; if (this.accept("(")) { while (!this.is(")")) { args.push(this.assign()); if (!this.accept(",")) break; } this.expect(")"); } else { this.expect("{"); while (!this.is("}")) { args.push(this.assign()); if (!this.accept(",")) break; } this.expect("}"); } f.inits.push({ name: nm, args: args }); } while (this.accept(",")); }
  f.body = this.block(); return f;
};
PP.classDef = function (prog) {
  var kw = this.next().v, name = this.ident(), c = { name: name, base: null, fields: [], methods: {}, ctors: [], dtor: null, virt: {}, isStruct: kw === "struct", line: this.peek().line };
  this.classes[name] = c;
  if (this.accept(";")) return;
  if (this.accept(":")) { this.accept("public") || this.accept("private") || this.accept("protected"); this.accept("virtual"); c.base = this.ident(); if (this.is(",")) throw CErr(MSG.unsupported + "multiple inheritance" + MSG.tryReal, this.peek().line); }
  this.expect("{");
  var access = c.isStruct ? "public" : "private";
  while (!this.accept("}")) {
    if (this.is("public") || this.is("private") || this.is("protected")) { access = this.next().v; this.expect(":"); continue; }
    if (this.accept(";")) continue;
    if (this.is("friend") || this.is("template") || this.is("operator", 1) || this.is("operator", 2) || this.is("operator", 3)) throw CErr(MSG.unsupported + this.peek().v + " / operator" + MSG.tryReal, this.peek().line);
    var line = this.peek().line, virt = false, stat = false;
    if (this.accept("virtual")) virt = true;
    if (this.is("static")) stat = true;
    if (this.is("~")) { this.next(); this.ident(); var d = this.funcRest("~" + name, P("void"), line); d.cls = name; d.virt = virt; c.dtor = d; if (virt) c.virt["~"] = true; continue; }
    if (this.is(name) && this.is("(", 1)) { this.next(); var ct = this.funcRest(name, null, line); ct.cls = name; ct.isCtor = true; if (!ct.deleted) c.ctors.push(ct); continue; }
    if (this.is("explicit")) { this.next(); continue; }
    var bt = this.baseType();
    do {
      var t = this.ptrs(bt), nm = this.ident();
      if (this.is("(")) { var f = this.funcRest(nm, t, line); f.cls = name; f.virt = virt; f.access = access; if (virt) c.virt[nm] = true; (c.methods[nm] = c.methods[nm] || []).push(f); break; }
      var fd = { name: nm, t: t, access: access, line: line, stat: stat };
      while (this.accept("[")) { var n = this.cexpr(); this.expect("]"); fd.dims = (fd.dims || []).concat([n]); }
      if (fd.dims) fd.t = arrT(t, fd.dims);
      if (this.accept("=")) fd.init = this.assign(); else if (this.is("{")) fd.init = this.braceList();
      c.fields.push(fd);
    } while (this.accept(","));
    if (!this.is("}") && this.peek(-1).v !== "}") this.accept(";");
  }
  this.expect(";");
};
function arrT(t, dims) { for (var i = dims.length - 1; i >= 0; i--) t = { k: "arr", to: t, n: dims[i] }; return t; }
PP.outMethod = function (prog, rt) {
  var cls = this.ident(); this.expect("::"); var line = this.peek().line, f;
  if (this.accept("~")) { this.ident(); f = this.funcRest("~" + cls, P("void"), line); f.cls = cls; prog.methodsOut.push({ cls: cls, kind: "dtor", f: f }); return; }
  var nm = this.ident(); f = this.funcRest(nm, rt, line); f.cls = cls;
  prog.methodsOut.push({ cls: cls, kind: (rt ? "method" : "ctor"), f: f });
};
PP.cexpr = function () { var e = this.ternary(); if (e.k === "id" && this.consts && this.consts[e.name] != null) return this.consts[e.name]; if (e.k !== "num") throw CErr(MSG.unsupported + "non-constant array size" + MSG.tryReal, e.line); return e.v; };
PP.braceList = function () { var line = this.expect("{").line, items = []; while (!this.is("}")) { items.push(this.is("{") ? this.braceList() : this.assign()); if (!this.accept(",")) break; } this.expect("}"); return { k: "list", items: items, line: line }; };
PP.declRest = function (bt, line) {
  var decls = [];
  do {
    var t = this.ptrs(bt), nm = this.ident(), d = { name: nm, t: t, line: line };
    var dims = []; while (this.accept("[")) { if (this.is("]")) { dims.push(-1); } else dims.push(this.cexpr()); this.expect("]"); }
    if (dims.length) d.t = arrT(t, dims);
    if (this.accept("=")) d.init = this.is("{") ? this.braceList() : this.assign();
    else if (this.is("{")) d.init = this.braceList();
    if (d.init && d.init.k === "num" && t.k === "prim") { this.consts = this.consts || {}; this.consts[nm] = d.init.v; }
    else if (this.is("(")) { this.next(); var args = []; while (!this.is(")")) { args.push(this.assign()); if (!this.accept(",")) break; } this.expect(")"); d.ctorArgs = args; }
    decls.push(d);
  } while (this.accept(","));
  this.expect(";");
  return { k: "decl", decls: decls, line: line };
};
PP.block = function () { var line = this.expect("{").line, b = []; while (!this.is("}")) { if (this.peek().k === "eof") this.expect("}"); b.push(this.stmt()); } var end = this.next().line; return { k: "block", body: b, line: line, endLine: end }; };
PP.stmt = function () {
  var x = this.peek(), line = x.line;
  if (x.k === "pp") { this.next(); return { k: "empty", line: line }; }
  if (this.is("{")) return this.block();
  if (this.accept(";")) return { k: "empty", line: line };
  if (this.accept("if")) { this.expect("("); var c = this.condOrDecl(); this.expect(")"); var th = this.stmt(), el = this.accept("else") ? this.stmt() : null; return { k: "if", c: c, th: th, el: el, line: line }; }
  if (this.accept("while")) { this.expect("("); var wc = this.expr(); this.expect(")"); return { k: "while", c: wc, body: this.stmt(), line: line }; }
  if (this.accept("do")) { var db = this.stmt(); this.expect("while"); this.expect("("); var dc = this.expr(); this.expect(")"); this.expect(";"); return { k: "do", c: dc, body: db, line: line, endLine: this.peek(-1).line }; }
  if (this.accept("for")) {
    this.expect("(");
    if (this.isTypeAt()) { var save = this.p, bt = this.baseType(), t2 = this.ptrs(bt); if (this.peek().k === "id" && this.is(":", 1)) { var vn = this.next().v; this.next(); var rng = this.expr(); this.expect(")"); return { k: "rfor", t: t2, name: vn, rng: rng, body: this.stmt(), line: line }; } this.p = save; }
    var init = this.is(";") ? null : (this.isTypeAt() ? this.declRest(this.baseType(), line) : { k: "expr", e: this.expr(), line: line }); if (!init || init.k === "expr") this.expect(";");
    var fc = this.is(";") ? null : this.expr(); this.expect(";");
    var st = this.is(")") ? null : this.expr(); this.expect(")");
    return { k: "for", init: init, c: fc, step: st, body: this.stmt(), line: line };
  }
  if (this.accept("switch")) { this.expect("("); var se = this.expr(); this.expect(")"); this.expect("{"); var items = []; while (!this.accept("}")) { var l2 = this.peek().line; if (this.accept("case")) { var ce = this.ternary(); this.expect(":"); items.push({ k: "case", e: ce, line: l2 }); } else if (this.accept("default")) { this.expect(":"); items.push({ k: "default", line: l2 }); } else items.push(this.stmt()); } return { k: "switch", e: se, items: items, line: line }; }
  if (this.accept("break")) { this.expect(";"); return { k: "break", line: line }; }
  if (this.accept("continue")) { this.expect(";"); return { k: "continue", line: line }; }
  if (this.accept("return")) { var re = this.is(";") ? null : (this.is("{") ? this.braceList() : this.expr()); this.expect(";"); return { k: "return", e: re, line: line }; }
  if (this.is("try") || this.is("throw") || this.is("goto")) throw CErr(MSG.unsupported + x.v + MSG.tryReal, line);
  if (this.isTypeAt() && !(this.peek().v === "std" && /^(cout|cin|cerr|endl|swap|move|max|min|sort|getline|to_string|abs|sqrt|pow)$/.test(this.peek(2).v))) { var bt0 = this.baseType(), st0 = this._stat, dd = this.declRest(bt0, line); dd.stat = st0; return dd; }
  var e = this.expr(); this.expect(";"); return { k: "expr", e: e, line: line };
};
PP.condOrDecl = function () { return this.expr(); };
PP.expr = function () { var e = this.assign(); while (this.is(",")) { this.next(); e = { k: "comma", a: e, b: this.assign(), line: e.line }; } return e; };
var ASSIGN = { "=": 1, "+=": 1, "-=": 1, "*=": 1, "/=": 1, "%=": 1, "&=": 1, "|=": 1, "^=": 1, "<<=": 1, ">>=": 1 };
PP.assign = function () { var l = this.ternary(); var x = this.peek(); if (x.k === "op" && ASSIGN[x.v]) { this.next(); var r = this.is("{") ? this.braceList() : this.assign(); return { k: "assign", op: x.v, l: l, r: r, line: x.line }; } return l; };
PP.ternary = function () { var c = this.bin(0); if (this.is("?")) { var line = this.next().line, a = this.assign(); this.expect(":"); var b = this.assign(); return { k: "cond", c: c, a: a, b: b, line: line }; } return c; };
var LEVELS = [["||"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]];
PP.bin = function (lv) {
  if (lv >= LEVELS.length) return this.unary();
  var l = this.bin(lv + 1);
  for (;;) { var x = this.peek(); if (x.k === "op" && LEVELS[lv].indexOf(x.v) >= 0) { this.next(); var r = this.bin(lv + 1); l = { k: "bin", op: x.v, l: l, r: r, line: x.line }; } else return l; }
};
PP.unary = function () {
  var x = this.peek(), line = x.line;
  if (x.k === "op" && ["-", "+", "!", "~", "*", "&", "++", "--"].indexOf(x.v) >= 0) { this.next(); return { k: "un", op: x.v, e: this.unary(), line: line }; }
  if (this.is("sizeof")) { this.next(); if (this.is("(") && (this.isTypeAt(1) || (this.classes[this.peek(1).v] !== undefined && this.peek(1).k === "id"))) { this.next(); var st = this.fullType(); var dims = []; while (this.accept("[")) { dims.push(this.cexpr()); this.expect("]"); } this.expect(")"); return { k: "sizeofT", t: dims.length ? arrT(st, dims) : st, line: line }; } return { k: "sizeofE", e: this.unary(), line: line }; }
  if (this.is("new")) { this.next(); var nt = this.baseType(); nt = this.ptrsNoRef(nt); if (this.accept("[")) { var cnt = this.expr(); this.expect("]"); var il = this.is("{") ? this.braceList() : null; return { k: "newArr", t: nt, n: cnt, init: il, line: line }; } var args = null; if (this.accept("(")) { args = []; while (!this.is(")")) { args.push(this.assign()); if (!this.accept(",")) break; } this.expect(")"); } else if (this.is("{")) args = this.braceList().items; return { k: "new", t: nt, args: args, line: line }; }
  if (this.is("delete")) { this.next(); var arr = false; if (this.accept("[")) { this.expect("]"); arr = true; } return { k: "delete", arr: arr, e: this.unary(), line: line }; }
  if (this.is("(") && this.isTypeAt(1) && !this.isFuncStyle(1)) { this.next(); var ct = this.fullType(); this.expect(")"); return { k: "cast", t: ct, e: this.unary(), line: line }; }
  if (this.peek().k === "id" && /^(static_cast|reinterpret_cast|const_cast)$/.test(this.peek().v)) { this.next(); this.expect("<"); var ct2 = this.fullType(); this.expect(">"); this.expect("("); var ce = this.expr(); this.expect(")"); return this.postfix({ k: "cast", t: ct2, e: ce, line: line }); }
  return this.postfix(this.primary());
};
PP.ptrsNoRef = function (t) { while (this.accept("*")) t = PTR(t); return t; };
PP.isFuncStyle = function (o) { var x = this.peek(o); return this.classes[x.v] !== undefined && this.is("(", o + 1); };
PP.args = function () { var a = []; this.expect("("); while (!this.is(")")) { a.push(this.is("{") ? this.braceList() : this.assign()); if (!this.accept(",")) break; } this.expect(")"); return a; };
PP.postfix = function (e) {
  for (;;) {
    var x = this.peek();
    if (this.is("(")) { e = { k: "call", f: e, args: this.args(), line: x.line }; continue; }
    if (this.is("[")) { this.next(); var i = this.expr(); this.expect("]"); e = { k: "index", e: e, i: i, line: x.line }; continue; }
    if (this.is(".") || this.is("->")) { this.next(); var nm = this.ident(); e = { k: "member", e: e, name: nm, arrow: x.v === "->", line: x.line }; continue; }
    if (this.is("++") || this.is("--")) { this.next(); e = { k: "post", op: x.v, e: e, line: x.line }; continue; }
    return e;
  }
};
PP.primary = function () {
  var x = this.next(), line = x.line;
  if (x.k === "num") return { k: "num", v: x.v, f: x.f, fsfx: x.fsfx, lsfx: x.lsfx, line: line };
  if (x.k === "chr") return { k: "chr", v: x.v, line: line };
  if (x.k === "str") { var s = x.v; while (this.peek().k === "str") s += this.next().v; return { k: "str", v: s, line: line }; }
  if (x.k === "op" && x.v === "(") { var e = this.expr(); this.expect(")"); return e; }
  if (x.k === "op" && x.v === "{") { this.p--; return this.braceList(); }
  if (x.k === "id") {
    var n = x.v;
    if (n === "true" || n === "false") return { k: "bool", v: n === "true", line: line };
    if (n === "nullptr" || n === "NULL") return { k: "null", line: line };
    if (n === "this") return { k: "this", line: line };
    if (n === "std" && this.is("::")) { this.next(); n = this.ident(); }
    if (this.classes[n] !== undefined && (this.is("(") || this.is("{"))) { var a = this.is("(") ? this.args() : this.braceList().items; return { k: "temp", cls: n, args: a, line: line }; }
    if (this.classes[n] !== undefined && this.is("::")) { this.next(); var mm = this.ident(); return { k: "qual", cls: n, name: mm, line: line }; }
    if ((n === "string" || n === "vector") && this.is("(")) { return { k: "strCtor", args: this.args(), line: line }; }
    if (n === "setprecision" || n === "setw") return { k: "manip", name: n, args: this.args(), line: line };
    return { k: "id", name: n, line: line };
  }
  throw CErr(MSG.parse + ": '" + x.v + "'", line);
};

/* ------------------------------------------------------------------ runtime */
function hex(a) { return "0x" + (a >>> 0).toString(16); }
function fmtG(v, prec) { if (!isFinite(v)) return isNaN(v) ? "nan" : (v < 0 ? "-inf" : "inf"); if (v === 0) return "0"; var s = Number(v).toPrecision(prec || 6); if (s.indexOf("e") >= 0) { var m = s.split("e"); var mant = m[0].indexOf(".") >= 0 ? m[0].replace(/0+$/, "").replace(/\.$/, "") : m[0]; var ex = parseInt(m[1], 10); return mant + "e" + (ex < 0 ? "-" : "+") + (Math.abs(ex) < 10 ? "0" : "") + Math.abs(ex); } if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, ""); return s; }

function Interp(src, opts) {
  opts = opts || {};
  this.src = src; this.stdin = (opts.stdin || ""); this.inPos = 0; this.maxSteps = opts.maxSteps || 3000;
  this.cells = new Map(); this.snaps = []; this.out = ""; this.events = []; this.steps = 0;
  this.frames = []; this.globals = []; this.heap = []; this.statics = []; this.vtables = {}; this.strLits = {};
  this.sp = 0x7ffd4000; this.hp = 0x55a0c000; this.stp = 0x00403000; this.stream = { fixed: false, prec: 6, w: 0 };
  this.prev = new Map(); this.error = null; this.exitCode = 0;
}
var IP = Interp.prototype;
IP.ev = function (s, cls) { this.events.push({ t: s, c: cls || "" }); };
IP.fail = function (msg, line) { throw CErr(msg, line); };

/* ---- layout ---- */
IP.cls = function (n) { var c = this.prog.classes[n]; if (!c) this.fail(MSG.undef + n); return c; };
IP.sizeOf = function (t) {
  if (t.k === "prim") return PRIMS[t.n][0]; if (t.k === "ptr" || t.k === "nul") return 8; if (t.k === "ref") return this.sizeOf(t.to);
  if (t.k === "arr") return t.n * this.sizeOf(t.to); if (t.k === "vec") return 24; if (t.k === "cls") return this.layout(t.n).size; return 8;
};
IP.alignOf = function (t) {
  if (t.k === "prim") return PRIMS[t.n][1]; if (t.k === "arr") return this.alignOf(t.to); if (t.k === "cls") return this.layout(t.n).align; return 8;
};
IP.isPoly = function (n) { var c = this.cls(n); for (var k in c.virt) return true; return c.base ? this.isPoly(c.base) : false; };
IP.layout = function (n) {
  var c = this.cls(n); if (c._lay) return c._lay;
  var f = [], off = 0, al = 1, poly = this.isPoly(n);
  if (c.base) { var b = this.layout(c.base); f.push({ name: c.base, t: { k: "cls", n: c.base }, off: 0, isBase: true }); off = b.size; al = b.align; }
  else if (poly) { f.push({ name: "__vptr", t: PTR(P("void")), off: 0, vptr: true }); off = 8; al = 8; }
  var self = this;
  c.fields.forEach(function (fd) { if (fd.stat) return; var a = self.alignOf(fd.t); off = Math.ceil(off / a) * a; f.push({ name: fd.name, t: fd.t, off: off, fd: fd }); off += self.sizeOf(fd.t); if (a > al) al = a; });
  var size = Math.max(1, Math.ceil(off / al) * al);
  c._lay = { fields: f, size: size, align: al, poly: poly };
  return c._lay;
};
IP.leaves = function (t, a, cb) {
  var self = this;
  if (t.k === "arr") { var es = this.sizeOf(t.to); for (var i = 0; i < t.n; i++) this.leaves(t.to, a + i * es, cb); return; }
  if (t.k === "cls") { this.layout(t.n).fields.forEach(function (f) { self.leaves(f.t, a + f.off, cb); }); return; }
  if (t.k === "vec") { cb(a, PTR(t.to)); cb(a + 8, P("size_t")); cb(a + 16, P("size_t")); return; }
  cb(a, t);
};
IP.mkCells = function (t, a, region, init) { var self = this; this.leaves(t, a, function (ad, lt) { self.cells.set(ad, { t: lt, v: (t.k === "vec" || init) ? 0 : undefined, init: t.k === "vec" || !!init, region: region, live: true }); }); };

/* ---- memory access ---- */
IP.cell = function (a, line) {
  if (a === 0) this.fail(MSG.segNull, line);
  var c = this.cells.get(a);
  if (!c) this.fail(MSG.segBad + hex(a), line);
  return c;
};
IP.load = function (a, t, line) {
  if (t.k === "arr" || t.k === "cls" || t.k === "vec") return { t: t, a: a, lv: true };
  var c = this.cell(a, line);
  if (!c.live) this.warn(MSG.dangling, line);
  if (!c.init) { this.warn(MSG.uninit, line); return { t: t, v: isFloat(t) ? 6.9533558e-310 : (isStr(t) ? "" : (t.k === "ptr" ? 0xdeadbeef : 21845 + (a & 0xff))) }; }
  return { t: t, v: c.v };
};
IP.store = function (a, t, v, line) {
  if (t.k === "cls" || t.k === "arr" || t.k === "vec") return this.copyObj(a, t, v, line);
  var c = this.cell(a, line); if (!c.live) this.warn(MSG.dangling, line);
  c.v = this.conv(v, t, line); c.init = true;
};
IP.copyObj = function (dst, t, src, line) {
  if (t.k === "cls") { var cc = this.findCopyCtor(t.n); if (cc && dst !== src.a) { return this.callFn(cc, [src], dst, line); } }
  if (t.k === "vec") { return this.vecAssign(dst, t, src, line); }
  var self = this, offs = [], base = src.a;
  this.leaves(t, 0, function (o, lt) { offs.push([o, lt]); });
  offs.forEach(function (x) { var c = self.cells.get(base + x[0]); var d = self.cells.get(dst + x[0]); if (c && d && !(x[1].k === "ptr" && self.layoutIsVptr(t, x[0]))) { d.v = c.v; d.init = c.init; } });
};
IP.layoutIsVptr = function (t, off) { return t.k === "cls" && off === 0 && this.layout(t.n).poly && !this.cls(t.n).base ? true : (t.k === "cls" && off === 0 && this.layout(t.n).poly); };
IP.warn = function (m, line) { if (!this._warned) this._warned = {}; var k = m + line; if (this._warned[k]) return; this._warned[k] = 1; this.ev(m, "warn"); };

/* ---- conversions ---- */
IP.conv = function (val, t, line) {
  var v = val.v, ft = val.t;
  if (t.k === "prim") {
    if (isStr(t)) { if (ft && ft.k === "strlit") return val.v; if (ft && isStr(ft)) return v; if (ft && ft.k === "ptr" && isCharT(ft.to)) return this.cstr(v, line); if (ft && ft.n === "char") return String.fromCharCode(v); return String(v); }
    if (ft && (ft.k === "ptr" || ft.k === "nul")) { if (t.n === "bool") return v !== 0; return v; }
    if (typeof v === "boolean") v = v ? 1 : 0;
    if (t.n === "bool") return !!v;
    if (isFloat(t)) return t.n === "float" ? Math.fround(v) : Number(v);
    v = Math.trunc(Number(v)); if (!isFinite(v)) v = -2147483648;
    switch (t.n) { case "int": case "int32_t": return v | 0; case "unsigned int": case "uint32_t": return v >>> 0; case "uint8_t": return v & 255; case "int8_t": return (v << 24) >> 24; case "uint16_t": return v & 65535; case "int16_t": return (v << 16) >> 16; case "char": return (v << 24) >> 24; case "unsigned char": return v & 255; case "short": return (v << 16) >> 16; case "unsigned short": return v & 65535; default: return v; }
  }
  if (t.k === "ptr") { if (ft && ft.k === "strlit") return this.litAddr(v); return typeof v === "number" ? v : 0; }
  return v;
};
function isCharT(t) { return t && t.k === "prim" && (t.n === "char" || t.n === "unsigned char"); }
IP.cstr = function (a, line) { var s = "", n = 0; for (;;) { var c = this.cell(a + n, line); if (!c.init || c.v === 0 || n > 4000) break; s += String.fromCharCode(c.v & 255); n++; } return s; };
IP.litAddr = function (s) {
  if (this.strLits[s] != null) return this.strLits[s];
  var a = this.stp; this.stp += s.length + 1 + ((8 - (s.length + 1) % 8) % 8);
  var t = { k: "arr", to: P("char"), n: s.length + 1 }; this.mkCells(t, a, "static", true);
  for (var i = 0; i <= s.length; i++) { var c = this.cells.get(a + i); c.v = i < s.length ? s.charCodeAt(i) : 0; c.ro = true; }
  this.strLits[s] = a; this.statics.push({ name: JSON.stringify(s), t: t, a: a, lit: true }); return a;
};

/* ---- allocation ---- */
IP.stackAlloc = function (t) { var sz = Math.max(1, this.sizeOf(t)), al = this.alignOf(t); this.sp = Math.floor((this.sp - sz) / al) * al; return this.sp; };
IP.heapAlloc = function (t, n) { var sz = Math.max(1, this.sizeOf(t) * n); var a = Math.ceil(this.hp / 16) * 16; this.hp = a + sz + 16; return a; };
IP.declare = function (name, t, line, region) {
  var fr = this.frames[this.frames.length - 1], a = region === "global" ? this.globAlloc(t) : this.stackAlloc(t);
  this.mkCells(t, a, region === "global" ? "static" : "stack", region === "global");
  var v = { name: name, t: t, a: a, line: line };
  if (region === "global") this.globals.push(v); else { fr.vars.push(v); fr.scopes[fr.scopes.length - 1].push(v); }
  return v;
};
IP.globAlloc = function (t) { var al = this.alignOf(t); var a = Math.ceil(this.stp / al) * al; this.stp = a + Math.max(1, this.sizeOf(t)); return a; };

/* ---- lookup ---- */
IP.lookup = function (name, line) {
  var fr = this.frames[this.frames.length - 1];
  if (fr) for (var s = fr.scopes.length - 1; s >= 0; s--) { var sc = fr.scopes[s]; for (var i = sc.length - 1; i >= 0; i--) if (sc[i].name === name) return sc[i]; }
  if (fr && fr.thisA != null) { var m = this.memberOf(fr.thisCls, fr.thisA, name); if (m) return m; }
  for (var g = 0; g < this.globals.length; g++) if (this.globals[g].name === name) return this.globals[g];
  return null;
};
IP.memberOf = function (cn, a, name) {
  var L = this.layout(cn);
  for (var i = 0; i < L.fields.length; i++) { var f = L.fields[i]; if (f.isBase) continue; if (f.name === name) return { name: name, t: f.t, a: a + f.off }; }
  var c = this.cls(cn);
  if (c.base) return this.memberOf(c.base, a, name);
  return null;
};
IP.findMethod = function (cn, name) { var c = this.cls(cn); if (c.methods[name]) return { list: c.methods[name], cls: cn }; return c.base ? this.findMethod(c.base, name) : null; };
IP.isVirtual = function (cn, name) { var c = this.cls(cn); if (c.virt[name]) return true; return c.base ? this.isVirtual(c.base, name) : false; };
IP.dynClass = function (a, cn) { if (!this.layout(cn).poly) return cn; var c = this.cells.get(a); if (c && c.init && this.vtables[c.v]) return this.vtables[c.v].cls; return cn; };
IP.vtableFor = function (cn) {
  for (var k in this.vtables) if (this.vtables[k].cls === cn) return +k;
  var a = this.stp; this.stp += 16; var entries = [], seen = {}, self = this;
  (function walk(n) { var c = self.cls(n); if (c.base) walk(c.base); Object.keys(c.methods).concat(c.dtor ? ["~"] : []).forEach(function (m) { if (self.isVirtual(n, m === "~" ? "~" : m) && !seen[m]) { seen[m] = 1; } }); })(cn);
  Object.keys(seen).forEach(function (m) { var impl = m === "~" ? self.findDtorOwner(cn) : (self.findMethod(cn, m) || {}).cls; entries.push((m === "~" ? "~" + cn : m) + " → " + (m === "~" ? impl + "::~" + impl : impl + "::" + m)); });
  this.vtables[a] = { cls: cn, entries: entries }; this.statics.push({ name: "vtable for " + cn, a: a, vt: this.vtables[a] });
  return a;
};
IP.findDtorOwner = function (cn) { var c = this.cls(cn); if (c.dtor) return cn; return c.base ? this.findDtorOwner(c.base) : cn; };

/* ---- program ---- */
IP.run = function () {
  try {
    var p = new Parser(lex(this.src)); this.prog = p.program();
    var self = this, cs = this.prog.classes;
    this.prog.methodsOut.forEach(function (m) {
      var c = cs[m.cls]; if (!c) return;
      if (m.kind === "dtor") { if (c.dtor) { m.f.virt = c.dtor.virt; } c.dtor = m.f; }
      else if (m.kind === "ctor") { m.f.isCtor = true; var i = c.ctors.findIndex(function (x) { return !x.body && x.params.length === m.f.params.length; }); if (i >= 0) c.ctors[i] = m.f; else c.ctors.push(m.f); }
      else { var l = c.methods[m.f.name] || (c.methods[m.f.name] = []); var j = l.findIndex(function (x) { return !x.body && x.params.length === m.f.params.length; }); m.f.virt = j >= 0 ? l[j].virt : false; if (j >= 0) l[j] = m.f; else l.push(m.f); }
    });
    Object.keys(cs).forEach(function (n) { if (!cs[n]) self.fail(MSG.unsupported + "class " + n + " (declared only)"); });
    this.frames.push({ name: "(global)", vars: [], scopes: [[]], line: 0, glob: true });
    this.prog.globals.forEach(function (d) { self.execDecl(d, "global"); });
    this.frames.pop();
    var mains = this.prog.funcs.main; if (!mains) this.fail(MSG.nomain);
    var r = this.callFn(mains[0], [], null, 0);
    this.exitCode = r && r.v != null ? r.v : 0;
    var leaked = this.heap.filter(function (h) { return h.live; });
    if (leaked.length) this.ev(MSG.leak + leaked.map(function (h) { return hex(h.a) + " (" + self.tname(h.t) + (h.n > 1 ? "[" + h.n + "]" : "") + ")"; }).join(","), "warn");
    this.ev(MSG.exit + this.exitCode, "ok");
    this.snap(this.lastLine || 0, true);
  } catch (e) {
    if (e && e.exitCode != null) { this.ev(MSG.exit + e.exitCode, "ok"); this.snap(this.lastLine || 0, true); return this; }
    if (!e.cline && !(e.message === MSG.steps)) { if (!/fault|Stack overflow|Double free|delete|قسمة|خارج/.test(e.message)) e.message = e.message; }
    this.error = { msg: e.message, line: e.cline != null ? e.cline : this.lastLine };
    this.ev("💥 " + e.message, "err");
    if (!this.prog) { this.snaps = []; return this; }
    this.snap(this.error.line || this.lastLine || 0, true);
  }
  return this;
};

IP.callFn = function (f, args, thisA, line, thisCls) {
  if (this.frames.length > 120) this.fail(MSG.overflow, line);
  var fr = { name: f.cls ? (f.isCtor ? f.cls + "::" + f.cls : (f.name.charAt(0) === "~" ? f.cls + "::" + f.name : f.cls + "::" + f.name)) : f.name, vars: [], scopes: [[]], line: f.line, thisA: thisA, thisCls: thisCls || f.cls, spSave: this.sp, fn: f };
  // bind params BEFORE pushing the frame so argument expressions were evaluated in the caller
  this.frames.push(fr);
  if (f.name !== "main" || this.frames.length > 1) this.ev(MSG.call + fr.name + "()", "call");
  var self = this;
  if (args.length < f.params.length) for (var k = args.length; k < f.params.length; k++) { if (!f.params[k].def) this.fail(MSG.args + f.name, line); args.push(this.eval(f.params[k].def)); }
  f.params.forEach(function (p, i) {
    var a = args[i];
    if (p.t.k === "ref") {
      if (!a.lv || a.a == null || (a.strIdx)) { var tv = self.declare("(tmp " + p.name + ")", p.t.to, f.line); self.initVar(tv, a, f.line); a = { a: tv.a }; }
      fr.vars.push({ name: p.name, t: p.t.to, a: a.a, ref: true, line: f.line }); fr.scopes[0].push(fr.vars[fr.vars.length - 1]); return;
    }
    var v = self.declare(p.name, p.t.k === "arr" ? PTR(p.t.to) : p.t, f.line);
    self.initVar(v, a, f.line);
  });
  var res = null;
  if (f.isCtor) this.ctorPrologue(f, thisA, line);
  this.snap(f.line, false, "enter");
  var r = this.execBlock(f.body, true);
  if (r && r.ret) res = r.val;
  else this.step(f.body.endLine);
  this.popScope(fr, 0);
  this.frames.pop(); this.sp = fr.spSave;
  if (this.frames.length) this.ev(MSG.ret + fr.name + (res && res.v !== undefined && f.rt && !(f.rt.k === "prim" && f.rt.n === "void") ? " ← " + this.fmtVal(res) : ""), "ret");
  return res;
};

IP.ctorPrologue = function (f, a, line) {
  var c = this.cls(f.cls), self = this, inits = {};
  (f.inits || []).forEach(function (x) { inits[x.name] = x.args; });
  if (c.base) { var bargs = (inits[c.base] || []).map(function (e) { return self.eval(e); }); this.construct(c.base, a, bargs, line, true); }
  if (this.layout(f.cls).poly) { var vc = this.cells.get(a); vc.v = this.vtableFor(f.cls); vc.init = true; }
  c.fields.forEach(function (fd) { if (fd.stat) return; var m = self.memberOf(f.cls, a, fd.name); var mv = { name: fd.name, t: fd.t, a: m.a };
    if (inits[fd.name]) { var ar = inits[fd.name].map(function (e) { return self.eval(e, fd.t); }); if (fd.t.k === "cls") self.construct(fd.t.n, m.a, ar, line); else self.initVar(mv, ar.length === 1 ? ar[0] : { t: { k: "list" }, items: ar }, line); }
    else if (fd.init) self.initVar(mv, fd.init.k === "list" ? self.evalList(fd.init, fd.t) : self.eval(fd.init, fd.t), line);
    else if (fd.t.k === "cls") self.construct(fd.t.n, m.a, [], line);
    else if (fd.t.k === "vec" || isStr(fd.t)) self.initVar(mv, null, line);
  });
};
IP.construct = function (cn, a, args, line, quietBase) {
  var c = this.cls(cn), ct = this.pickFn(c.ctors, args, line, true);
  if (args.length === 1 && args[0].t && args[0].t.k === "cls" && args[0].t.n === cn && args[0].a != null && args[0].xv) {
    var self0 = this, mc = (c.ctors || []).filter(function (f) { return self0.isMoveCtor(f, cn) && f.body; })[0];
    if (mc) { this.ev(MSG.ctor + cn + MSG.mv, "ctor"); this.callFn(mc, args, a, line, cn); return; }
    ct = this.findCopyCtor(cn);
  }
  if (args.length === 1 && args[0].t && args[0].t.k === "cls" && args[0].a != null && (!ct || this.isCopyCtor(ct, cn))) {
    if (ct && ct.body) { this.ev(MSG.ctor + cn + " (copy)", "ctor"); this.callFn(ct, args, a, line, cn); return; }
    this.copyMembers(cn, a, args[0].a, line); return;
  }
  if (!ct) {
    if (args.length && !c.ctors.length) { this.aggregate(cn, a, args, line); return; }
    if (args.length || c.ctors.length) this.fail(MSG.args + cn + "(" + args.length + ")", line);
    var dummy = { name: cn, cls: cn, isCtor: true, params: [], inits: [], body: null };
    this.ctorPrologue(dummy, a, line); return;
  }
  this.ev(MSG.ctor + cn + "()", "ctor");
  this.callFn(ct, args, a, line, cn);
};
IP.isMoveCtor = function (f, cn) { return f.params.length === 1 && f.params[0].t.k === "ref" && f.params[0].t.rv && f.params[0].t.to.k === "cls" && f.params[0].t.to.n === cn; };
IP.isCopyCtor = function (f, cn) { return f.params.length === 1 && f.params[0].t.k === "ref" && !f.params[0].t.rv && f.params[0].t.to.k === "cls" && f.params[0].t.to.n === cn; };
IP.findCopyCtor = function (cn) { var c = this.cls(cn), self = this; return (c.ctors || []).filter(function (f) { return self.isCopyCtor(f, cn) && f.body; })[0] || null; };
IP.copyMembers = function (cn, dst, src, line) {
  var self = this, L = this.layout(cn);
  L.fields.forEach(function (f) {
    if (f.vptr) { var vc = self.cells.get(dst); vc.v = self.vtableFor(cn); vc.init = true; return; }
    if (f.isBase) return self.copyMembers(f.t.n, dst, src, line);
    if (f.t.k === "cls") return self.construct(f.t.n, dst + f.off, [{ t: f.t, a: src + f.off, lv: true }], line);
    if (f.t.k === "vec") return self.vecAssign(dst + f.off, f.t, { t: f.t, a: src + f.off }, line);
    self.leaves(f.t, 0, function (o) { var s = self.cells.get(src + f.off + o), d = self.cells.get(dst + f.off + o); if (s && d) { d.v = s.v; d.init = s.init; } });
  });
};
IP.aggregate = function (cn, a, args, line) {
  var self = this, i = 0;
  this.ctorPrologue({ name: cn, cls: cn, isCtor: true, params: [], inits: [], body: null }, a, line);
  this.layout(cn).fields.forEach(function (f) { if (f.vptr || f.isBase) return; if (i < args.length) { self.initVar({ name: f.name, t: f.t, a: a + f.off }, args[i], line); i++; } });
};
IP.destroy = function (cn, a, line, dynamic) {
  var c = this.cls(cn);
  if (c.dtor && c.dtor.body) { this.ev(MSG.dtor + cn + "::~" + cn + "()", "dtor"); this.callFn(c.dtor, [], a, line, cn); }
  var self = this, L = this.layout(cn);
  for (var i = L.fields.length - 1; i >= 0; i--) { var f = L.fields[i]; if (f.isBase) continue; if (f.t.k === "cls") this.destroy(f.t.n, a + f.off, line); else if (f.t.k === "vec") this.vecFree(a + f.off, line, true); }
  if (c.base) this.destroy(c.base, a, line);
};
IP.pickFn = function (list, args, line, allowNone) {
  if (!list || !list.length) { if (allowNone) return null; this.fail(MSG.undef, line); }
  var self = this, best = null, bs = -1;
  list.forEach(function (f) {
    if (!f.body && !f.isCtor && !f.pure) return;
    var req = f.params.filter(function (p) { return !p.def; }).length;
    if (args.length < req || args.length > f.params.length) return;
    var s = 1, bad = false; args.forEach(function (a, i) { var pt = f.params[i].t; if (pt.k === "ref" && pt.rv) { if (a.lv && !a.xv) bad = true; else s += 1; } else if (pt.k === "ref" && a.xv) s -= 0.5; if (pt.k === "ref") pt = pt.to; var m = self.match(a.t, pt); if (m < 0) bad = true; s += m; });
    if (bad) return;
    if (s > bs) { bs = s; best = f; }
  });
  if (!best && !allowNone) this.fail(MSG.args + (list[0].cls ? list[0].cls + "::" : "") + list[0].name, line);
  return best;
};
IP.match = function (at, pt) {
  if (!at) return 0;
  if (at.k === "prim" && pt.k === "prim") return at.n === pt.n ? 3 : (isNum(at) && isNum(pt) ? 1 : (isStr(pt) ? 0 : 0));
  if (at.k === "strlit") return isStr(pt) ? 2 : (pt.k === "ptr" ? 3 : 0);
  if (at.k === "cls" && pt.k === "cls") return at.n === pt.n ? 3 : 1;
  if ((at.k === "ptr" || at.k === "nul" || at.k === "arr") && pt.k === "ptr") return 2;
  if (at.k === "vec" && pt.k === "vec") return 3;
  if (at.k === "cls" || pt.k === "cls" || at.k === "vec" || pt.k === "vec") return -1;
  if (at.k === "list") return 1;
  return 0;
};

/* ---- statements ---- */
var BRK = { brk: 1 }, CONT = { cont: 1 };
IP.step = function (line) { this.lastLine = line; if (++this.steps > this.maxSteps) this.fail(MSG.steps, line); this.snap(line); };
IP.execBlock = function (b, fnBody) {
  var fr = this.frames[this.frames.length - 1]; if (!fnBody) fr.scopes.push([]);
  var r = null;
  for (var i = 0; i < b.body.length; i++) { r = this.exec(b.body[i]); if (r) break; }
  if (!fnBody) this.popScope(fr, fr.scopes.length - 1);
  return r;
};
IP.popScope = function (fr, idx) {
  var sc = fr.scopes[idx]; if (!sc) return;
  for (var i = sc.length - 1; i >= 0; i--) { var v = sc[i]; if (v.ref) continue; if (v.t.k === "cls") this.destroy(v.t.n, v.a, this.lastLine); else if (v.t.k === "vec") this.vecFree(v.a, this.lastLine, true); this.kill(v.t, v.a); }
  if (idx > 0) fr.scopes.pop(); else fr.scopes[0] = [];
};
IP.kill = function (t, a) { var self = this; this.leaves(t, a, function (ad) { var c = self.cells.get(ad); if (c) c.live = false; }); };
IP.exec = function (s) {
  switch (s.k) {
    case "empty": return null;
    case "block": return this.execBlock(s);
    case "decl": this.step(s.line); this.execDecl(s); return null;
    case "expr": this.step(s.line); this.eval(s.e); return null;
    case "if": this.step(s.line); if (this.truthy(this.eval(s.c))) return this.exec(s.th); else if (s.el) return this.exec(s.el); return null;
    case "while": for (;;) { this.step(s.line); if (!this.truthy(this.eval(s.c))) return null; var r = this.exec(s.body); if (r === BRK) return null; if (r && r !== CONT) return r; }
    case "do": for (;;) { var r2 = this.exec(s.body); if (r2 === BRK) return null; if (r2 && r2 !== CONT) return r2; this.step(s.endLine || s.line); if (!this.truthy(this.eval(s.c))) return null; }
    case "for": {
      var fr = this.frames[this.frames.length - 1]; fr.scopes.push([]);
      if (s.init) { this.step(s.line); if (s.init.k === "decl") this.execDecl(s.init); else this.eval(s.init.e); }
      var res = null, first = true;
      for (;;) {
        if (!first) { this.step(s.line); if (s.step) this.eval(s.step); } first = false;
        if (s.c && !this.truthy(this.eval(s.c))) break;
        var r3 = this.exec(s.body); if (r3 === BRK) break; if (r3 && r3 !== CONT) { res = r3; break; }
      }
      this.popScope(fr, fr.scopes.length - 1); return res;
    }
    case "rfor": return this.execRangeFor(s);
    case "switch": {
      this.step(s.line); var v = this.rv(this.eval(s.e)).v, start = -1, self = this;
      for (var i = 0; i < s.items.length; i++) { var it = s.items[i]; if (it.k === "case" && this.eval(it.e).v == v) { start = i; break; } }
      if (start < 0) for (var j = 0; j < s.items.length; j++) if (s.items[j].k === "default") { start = j; break; }
      if (start < 0) return null;
      var f2 = this.frames[this.frames.length - 1]; f2.scopes.push([]); var out = null;
      for (var k = start; k < s.items.length; k++) { var x = s.items[k]; if (x.k === "case" || x.k === "default") continue; var r4 = this.exec(x); if (r4 === BRK) break; if (r4) { out = r4; break; } }
      this.popScope(f2, f2.scopes.length - 1); return out;
    }
    case "break": this.step(s.line); return BRK;
    case "continue": this.step(s.line); return CONT;
    case "return": {
      this.step(s.line); var fn = this.frames[this.frames.length - 1].fn, val = null;
      if (s.e) { if (s.e.k === "list" && fn && fn.rt) val = this.evalList(s.e, fn.rt); else val = this.eval(s.e, fn && fn.rt); val = this.materialize(val, fn && fn.rt, s.line); }
      return { ret: 1, val: val };
    }
  }
  this.fail(MSG.unsupported + s.k, s.line);
};
IP.materialize = function (val, rt, line) {
  if (!val) return val;
  if (rt && rt.k === "ref") return val;
  if (rt && (rt.k === "cls" || rt.k === "vec")) { // copy into caller-owned temporary so it survives the callee's stack frame
    var a = this.heapTemp(rt); var tmp = { name: "(tmp)", t: rt, a: a };
    this.initVar(tmp, val, line); return { t: rt, a: a, lv: true, tmp: true };
  }
  if (val.lv) val = this.rv(val, line);
  if (rt && rt.k !== "auto" && rt.k !== "ref" && !(rt.k === "prim" && rt.n === "void")) val = { t: rt, v: this.conv(val, rt, line) };
  return val;
};
IP.heapTemp = function (t) { var a = 0x10000000 + (this._tmp = (this._tmp || 0) + 64 + this.sizeOf(t)); this.mkCells(t, a, "temp", false); return a; };
IP.execRangeFor = function (s) {
  var fr = this.frames[this.frames.length - 1], rng = this.eval(s.rng), self = this, n, elemAt, et;
  if (rng.t.k === "arr") { n = rng.t.n; et = rng.t.to; elemAt = function (i) { return rng.a + i * self.sizeOf(et); }; }
  else if (rng.t.k === "vec") { et = rng.t.to; n = function () { return self.cells.get(rng.a + 8).v; }; elemAt = function (i) { return self.cells.get(rng.a).v + i * self.sizeOf(et); }; }
  else if (isStr(rng.t)) { var str = this.rv(rng).v; et = P("char"); n = str.length; elemAt = null; }
  else if (rng.t.k === "list") { var items = rng.items; n = items.length; et = items.length ? this.rv(items[0]).t : P("int"); elemAt = null; }
  else this.fail(MSG.unsupported + "range-for", s.line);
  for (var i = 0; i < (typeof n === "function" ? n() : n); i++) {
    fr.scopes.push([]); this.step(s.line);
    var t = s.t.k === "auto" ? et : (s.t.k === "ref" && s.t.to.k === "auto" ? { k: "ref", to: et } : s.t);
    if (t.k === "ref") { var rv = { name: s.name, t: t.to, a: elemAt(i), ref: true, line: s.line }; fr.vars.push(rv); fr.scopes[fr.scopes.length - 1].push(rv); }
    else { var v = this.declare(s.name, t, s.line); var src = elemAt ? this.load(elemAt(i), et, s.line) : (isStr(rng.t) ? { t: et, v: str.charCodeAt(i) } : this.rv(rng.items[i])); this.initVar(v, src, s.line); }
    var r = this.exec(s.body); this.popScope(fr, fr.scopes.length - 1);
    if (r === BRK) break; if (r && r !== CONT) return r;
  }
  return null;
};
IP.execDecl = function (d, region) {
  var self = this;
  if (d.stat && region !== "global") {
    var fr0 = this.frames[this.frames.length - 1];
    d.decls.forEach(function (x) {
      if (!x._sa) { var gv = self.declare(fr0.name + "::" + x.name, x.t, x.line, "global"); x._sa = gv.a; self.initVar(gv, x.init ? (x.init.k === "list" ? self.evalList(x.init, x.t) : self.eval(x.init, x.t)) : null, x.line); }
      var rv = { name: x.name, t: x.t, a: x._sa, ref: true, line: x.line, stat: true }; fr0.vars.push(rv); fr0.scopes[fr0.scopes.length - 1].push(rv);
    });
    return;
  }
  d.decls.forEach(function (x) {
    var t = x.t;
    if (t.k === "arr" && t.n === -1) { var cnt = x.init ? (x.init.k === "list" ? x.init.items.length : (x.init.k === "str" ? x.init.v.length + 1 : 0)) : 0; t = { k: "arr", to: t.to, n: cnt }; }
    if (t.k === "ref") { var tgt = self.eval(x.init); if (!tgt.lv) { var tv = self.declare("(tmp " + x.name + ")", t.to, x.line, region); self.initVar(tv, tgt, x.line); tgt = { a: tv.a }; } var rv = { name: x.name, t: t.to, a: tgt.a, ref: true, line: x.line }; var fr = self.frames[self.frames.length - 1]; if (region === "global") self.globals.push(rv); else { fr.vars.push(rv); fr.scopes[fr.scopes.length - 1].push(rv); } return; }
    var initVal = null;
    if (x.init) initVal = x.init.k === "list" ? self.evalList(x.init, t) : self.eval(x.init, t);
    if (t.k === "auto") { var it = initVal.t; if (it.k === "strlit") t = PTR(P("char")); else if (it.k === "arr") t = PTR(it.to); else if (it.k === "nul") t = PTR(P("void")); else t = it; }
    var v = self.declare(x.name, t, x.line, region);
    if (x.ctorArgs) { var args = x.ctorArgs.map(function (e) { return self.eval(e); }); if (t.k === "cls") self.construct(t.n, v.a, args, x.line); else if (t.k === "vec") self.vecInit(v.a, t, args, x.line); else if (isStr(t)) self.store(v.a, t, args.length === 2 ? { t: t, v: new Array(self.rv(args[0]).v + 1).join(String.fromCharCode(self.rv(args[1]).v)) } : self.rv(args[0]), x.line); else self.initVar(v, args[0], x.line); return; }
    self.initVar(v, initVal, x.line);
  });
};
IP.initVar = function (v, val, line) {
  var t = v.t, self = this;
  if (t.k === "cls") { if (val == null) return this.construct(t.n, v.a, [], line); if (val.t.k === "list") return this.construct(t.n, v.a, val.items.map(function (x) { return x.t ? x : self.rv(x); }), line); return this.construct(t.n, v.a, [val], line); }
  if (t.k === "vec") return this.vecInit(v.a, t, val == null ? [] : (val.t.k === "list" ? [val] : [val]), line);
  if (t.k === "arr") {
    if (val == null) { if (v.region === "global") return; return; }
    if (val.t.k === "strlit") { for (var i = 0; i < t.n; i++) this.store(v.a + i, t.to, { t: P("char"), v: i < val.v.length ? val.v.charCodeAt(i) : 0 }, line); return; }
    var items = val.items || [], es = this.sizeOf(t.to);
    for (var j = 0; j < t.n; j++) { var ea = v.a + j * es; if (j < items.length) this.initVar({ t: t.to, a: ea }, items[j], line); else this.zero(t.to, ea); }
    return;
  }
  if (isStr(t) && val == null) { var c = this.cells.get(v.a); c.v = ""; c.init = true; return; }
  if (val == null) return;
  if (val.t.k === "list") { if (!val.items.length) { this.zero(t, v.a); return; } val = val.items[0]; }
  this.store(v.a, t, this.rv(val, line), line);
  if (val.xv && isStr(t) && val.a != null && val.a !== v.a) { this.cells.get(val.a).v = ""; this.ev(MSG.moved + "string", "new"); }
};
IP.zero = function (t, a) { var self = this; this.leaves(t, a, function (ad, lt) { var c = self.cells.get(ad); if (c) { c.v = isStr(lt) ? "" : (lt.n === "bool" ? false : 0); c.init = true; } }); };
IP.evalList = function (l, t) { var self = this; var et = t && t.k === "arr" ? t.to : (t && t.k === "vec" ? t.to : null); return { t: { k: "list" }, items: l.items.map(function (x) { return x.k === "list" ? self.evalList(x, et) : self.eval(x, et); }) }; };

/* ---- vector ---- */
IP.vecInit = function (a, t, args, line) {
  var self = this, et = t.to, items = [];
  if (args.length === 1 && args[0].t.k === "list") items = args[0].items;
  else if (args.length === 1 && args[0].t.k === "vec") return this.vecAssign(a, t, args[0], line);
  else if (args.length >= 1) { var n = this.rv(args[0]).v, fill = args[1] ? this.rv(args[1]) : null; for (var i = 0; i < n; i++) items.push(fill || { t: et, v: 0, zero: true }); }
  if (!items.length) return;
  var buf = this.vecBuf(et, items.length, line);
  items.forEach(function (it, i) { var ea = buf + i * self.sizeOf(et); if (it.zero) self.zero(et, ea); else self.initVar({ t: et, a: ea }, it, line); });
  this.cells.get(a).v = buf; this.cells.get(a + 8).v = items.length; this.cells.get(a + 16).v = items.length;
};
IP.vecBuf = function (et, cap, line) { var b = this.heapAlloc(et, cap); this.mkCells({ k: "arr", to: et, n: cap }, b, "heap", false); this.heap.push({ a: b, t: et, n: cap, live: true, vec: true }); this.ev(MSG.newb + this.tname(et) + "[" + cap + "] @ " + hex(b), "new"); return b; };
IP.vecFree = function (a, line, quiet) {
  var d = this.cells.get(a).v; if (!d) return; var h = this.heapBlock(d);
  if (h && h.live) { var es = this.sizeOf(h.t), sz = this.cells.get(a + 8).v; if (h.t.k === "cls") for (var i = 0; i < sz; i++) this.destroy(h.t.n, d + i * es, line); if (h.t.k === "vec") for (var i2 = 0; i2 < sz; i2++) this.vecFree(d + i2 * es, line, true); h.live = false; this.kill({ k: "arr", to: h.t, n: h.n }, d); if (!quiet) this.ev(MSG.del + hex(d), "del"); }
};
IP.vecAssign = function (dst, t, src, line) {
  if (src.xv && src.a !== dst) {
    var Cs = this.cells, d0 = Cs.get(src.a).v;
    this.vecFree(dst, line, true);
    [0, 8, 16].forEach(function (k) { Cs.get(dst + k).v = Cs.get(src.a + k).v; Cs.get(src.a + k).v = 0; });
    this.ev(MSG.moved + "vector @ " + hex(d0), "new"); this.ev(MSG.movedFrom + "size=0 data=nullptr", "warn"); return;
  }
  var sa = src.a, sd = this.cells.get(sa).v, sn = this.cells.get(sa + 8).v, es = this.sizeOf(t.to), self = this;
  this.vecFree(dst, line, true);
  if (!sn) { this.cells.get(dst).v = 0; this.cells.get(dst + 8).v = 0; this.cells.get(dst + 16).v = 0; return; }
  var b = this.vecBuf(t.to, sn, line);
  for (var i = 0; i < sn; i++) this.initVar({ t: t.to, a: b + i * es }, this.load(sd + i * es, t.to, line), line);
  this.cells.get(dst).v = b; this.cells.get(dst + 8).v = sn; this.cells.get(dst + 16).v = sn;
};
IP.vecMethod = function (o, name, args, line) {
  var a = o.a, et = o.t.to, es = this.sizeOf(et), self = this, C = function (k) { return self.cells.get(a + k); };
  var data = C(0).v, size = C(8).v, cap = C(16).v;
  switch (name) {
    case "size": return { t: P("size_t"), v: size };
    case "capacity": return { t: P("size_t"), v: cap };
    case "empty": return { t: P("bool"), v: size === 0 };
    case "clear": if (et.k === "cls") for (var i0 = 0; i0 < size; i0++) this.destroy(et.n, data + i0 * es, line); C(8).v = 0; return null;
    case "pop_back": if (size) { if (et.k === "cls") this.destroy(et.n, data + (size - 1) * es, line); C(8).v = size - 1; } return null;
    case "back": return { t: et, a: data + (size - 1) * es, lv: true };
    case "front": return { t: et, a: data, lv: true };
    case "at": { var ix = this.rv(args[0]).v; if (ix < 0 || ix >= size) this.fail(MSG.outOfRange, line); return { t: et, a: data + ix * es, lv: true }; }
    case "reserve": { var nc = this.rv(args[0]).v; if (nc > cap) this.vecGrow(a, et, nc, line); return null; }
    case "push_back": case "emplace_back": {
      var val = name === "emplace_back" && et.k === "cls" ? { t: { k: "list" }, items: args } : args[0];
      if (size === cap) this.vecGrow(a, et, cap ? cap * 2 : 1, line);
      data = C(0).v; var ea = data + size * es;
      this.leaves(et, ea, function (ad) { var c = self.cells.get(ad); if (c) c.live = true; });
      this.initVar({ t: et, a: ea }, val, line); C(8).v = size + 1; return null;
    }
  }
  this.fail(MSG.unsupported + "vector::" + name + MSG.tryReal, line);
};
IP.vecGrow = function (a, et, nc, line) {
  var self = this, C = function (k) { return self.cells.get(a + k); }, old = C(0).v, size = C(8).v, es = this.sizeOf(et);
  var b = this.vecBuf(et, nc, line);
  for (var i = 0; i < size; i++) { var src = old + i * es, dst = b + i * es; if (et.k === "cls") this.copyMembers(et.n, dst, src, line); else { var sc = this.cells.get(src), dc = this.cells.get(dst); dc.v = sc.v; dc.init = sc.init; } }
  for (var j = size; j < nc; j++) this.kill(et, b + j * es);
  for (var k = 0; k < size; k++) this.leaves(et, b + k * es, function (ad) { self.cells.get(ad).live = true; });
  if (old) { var h = this.heapBlock(old); if (h) { h.live = false; this.kill({ k: "arr", to: et, n: h.n }, old); } this.ev(MSG.realloc, "warn"); }
  C(0).v = b; C(16).v = nc;
};
IP.heapBlock = function (a) { for (var i = 0; i < this.heap.length; i++) if (this.heap[i].a === a) return this.heap[i]; return null; };

/* ---- expressions ---- */
IP.truthy = function (v) { v = this.rv(v); return v.t.k === "ptr" || v.t.k === "nul" ? v.v !== 0 : !!v.v; };
IP.rv = function (v, line) {
  if (!v) return { t: P("void"), v: undefined };
  if (v.lv && v.t.k === "arr") return { t: PTR(v.t.to), v: v.a, decay: true };
  if (v.lv && (v.t.k === "cls" || v.t.k === "vec")) return v;
  if (v.lv) { if (v.strIdx) { var s = this.cells.get(v.a).v; return { t: P("char"), v: s.charCodeAt(v.i) || 0 }; } return this.load(v.a, v.t, line); }
  return v;
};
IP.eval = function (e, hint) {
  var self = this, line = e.line;
  switch (e.k) {
    case "num": return { t: e.f ? P(e.fsfx ? "float" : "double") : P(e.lsfx || Math.abs(e.v) > 2147483647 ? "long" : "int"), v: e.v };
    case "chr": return { t: P("char"), v: e.v };
    case "bool": return { t: P("bool"), v: e.v };
    case "null": return { t: { k: "nul" }, v: 0 };
    case "str": return { t: { k: "strlit" }, v: e.v };
    case "list": return this.evalList(e, hint);
    case "this": { var fr = this.frames[this.frames.length - 1]; return { t: PTR({ k: "cls", n: fr.thisCls }), v: fr.thisA }; }
    case "id": {
      if (e.name === "cout" || e.name === "cerr") return { t: { k: "ostream" }, v: e.name };
      if (e.name === "cin") return { t: { k: "istream" } };
      if (e.name === "endl") return { t: { k: "endl" } };
      if (e.name === "fixed") return { t: { k: "fixed" } };
      var v = this.lookup(e.name, line);
      if (!v) { if (this.prog.funcs[e.name] || BUILTIN[e.name]) return { t: { k: "fn" }, name: e.name }; this.fail(MSG.undef + e.name, line); }
      return { t: v.t, a: v.a, lv: true, ref: v.ref };
    }
    case "qual": return { t: { k: "fn" }, name: e.name, qual: e.cls };
    case "manip": return { t: { k: "manip" }, name: e.name, v: this.rv(this.eval(e.args[0])).v };
    case "assign": return this.evalAssign(e);
    case "cond": return this.truthy(this.eval(e.c)) ? this.eval(e.a, hint) : this.eval(e.b, hint);
    case "comma": this.eval(e.a); return this.eval(e.b, hint);
    case "bin": return this.evalBin(e);
    case "un": return this.evalUn(e);
    case "post": { var lv = this.eval(e.e); var old = this.rv(lv, line); this.store(lv.a, lv.t, this.arith(old, { t: P("int"), v: 1 }, e.op === "++" ? "+" : "-", line), line); return old; }
    case "sizeofT": return { t: P("size_t"), v: this.sizeOf(e.t) };
    case "sizeofE": { var se = this.eval(e.e); return { t: P("size_t"), v: this.sizeOf(se.t.k === "strlit" ? { k: "arr", to: P("char"), n: se.v.length + 1 } : se.t) }; }
    case "cast": { var cv = this.rv(this.eval(e.e), line); if (e.t.k === "ptr") return { t: e.t, v: cv.v }; return { t: e.t, v: this.conv(cv, e.t, line) }; }
    case "index": {
      var b = this.eval(e.e), i = this.rv(this.eval(e.i), line).v;
      if (isStr(b.t)) { var s = this.rv(b).v; if (i < 0 || i > s.length) this.warn(MSG.strIdx, line); return { t: P("char"), a: b.a, lv: true, strIdx: true, i: i }; }
      if (b.t.k === "vec") { var d = this.cells.get(b.a).v, n = this.cells.get(b.a + 8).v; if (i < 0 || i >= n) this.warn(MSG.oob, line); return { t: b.t.to, a: d + i * this.sizeOf(b.t.to), lv: true }; }
      if (b.lv && b.t.k === "arr") { if (i < 0 || i >= b.t.n) this.warn(MSG.oob, line); return { t: b.t.to, a: b.a + i * this.sizeOf(b.t.to), lv: true }; }
      var p = this.rv(b, line); if (p.t.k !== "ptr") this.fail(MSG.unsupported + "[] on " + this.tname(p.t), line);
      var at = p.v + i * this.sizeOf(p.t.to); this.checkBounds(at, p.v, line);
      return { t: p.t.to, a: at, lv: true };
    }
    case "member": {
      var o = this.eval(e.e);
      if (e.arrow) { var pp = this.rv(o, line); if (pp.v === 0) this.fail(MSG.segNull, line); o = { t: pp.t.to, a: pp.v, lv: true }; this.cell(pp.v, line); if (!this.cells.get(pp.v).live) this.warn(MSG.dangling, line); }
      if (o.t.k === "vec" || isStr(o.t)) return { t: { k: "bmethod" }, obj: o, name: e.name };
      if (o.t.k !== "cls") this.fail(MSG.noMethod + e.name, line);
      var m = this.memberOf(o.t.n, o.a, e.name);
      if (m) return { t: m.t, a: m.a, lv: true };
      if (this.findMethod(o.t.n, e.name)) return { t: { k: "method" }, obj: o, name: e.name };
      this.fail(MSG.noMethod + e.name + MSG.inCls + o.t.n, line);
    }
    case "call": return this.evalCall(e);
    case "temp": { var ta = this.heapTemp({ k: "cls", n: e.cls }); this.construct(e.cls, ta, e.args.map(function (x) { return self.eval(x); }), line); return { t: { k: "cls", n: e.cls }, a: ta, lv: true, tmp: true }; }
    case "strCtor": { var sa = e.args.map(function (x) { return self.rv(self.eval(x)); }); if (sa.length === 2) return { t: P("string"), v: new Array(sa[0].v + 1).join(String.fromCharCode(sa[1].v)) }; return { t: P("string"), v: sa.length ? this.conv(sa[0], P("string"), line) : "" }; }
    case "new": {
      var nt = e.t, ha = this.heapAlloc(nt, 1); this.mkCells(nt, ha, "heap", false); this.heap.push({ a: ha, t: nt, n: 1, live: true });
      this.ev(MSG.newb + this.tname(nt) + " @ " + hex(ha), "new");
      if (nt.k === "cls") this.construct(nt.n, ha, (e.args || []).map(function (x) { return self.eval(x); }), line);
      else if (nt.k === "vec") this.vecInit(ha, nt, [], line);
      else if (e.args && e.args.length) this.store(ha, nt, this.rv(this.eval(e.args[0]), line), line);
      else if (e.args) this.zero(nt, ha);
      return { t: PTR(nt), v: ha };
    }
    case "newArr": {
      var cnt = this.rv(this.eval(e.n), line).v, et = e.t, ab = this.heapAlloc(et, cnt); this.mkCells({ k: "arr", to: et, n: cnt }, ab, "heap", false); this.heap.push({ a: ab, t: et, n: cnt, live: true, arr: true });
      this.ev(MSG.newb + this.tname(et) + "[" + cnt + "] @ " + hex(ab), "new");
      var es = this.sizeOf(et);
      for (var q = 0; q < cnt; q++) { if (et.k === "cls") this.construct(et.n, ab + q * es, [], line); else if (e.init) { if (q < e.init.items.length) this.store(ab + q * es, et, this.rv(this.eval(e.init.items[q]), line), line); else this.zero(et, ab + q * es); } }
      return { t: PTR(et), v: ab };
    }
    case "delete": {
      var dp = this.rv(this.eval(e.e), line); if (!dp.v) return null;
      var hb = this.heapBlock(dp.v);
      if (!hb) this.fail(MSG.badFree + " (" + hex(dp.v) + ")", line);
      if (!hb.live) this.fail(MSG.doubleFree + " " + hex(dp.v), line);
      var st = dp.t.to;
      if (st.k === "cls") {
        var esz = this.sizeOf(hb.t), cntd = e.arr ? hb.n : 1;
        for (var z = cntd - 1; z >= 0; z--) {
          var oa = dp.v + z * esz, dyn = hb.t.k === "cls" ? hb.t.n : this.dynClass(oa, st.n);
          if (dyn !== st.n && !this.isVirtual(st.n, "~")) { this.ev(MSG.nonVirtDtor, "warn"); this.destroy(st.n, oa, line); }
          else this.destroy(dyn, oa, line);
        }
      }
      hb.live = false; this.kill({ k: "arr", to: hb.t, n: hb.n }, hb.a);
      this.ev(MSG.del + hex(dp.v), "del"); return null;
    }
  }
  this.fail(MSG.unsupported + e.k + MSG.tryReal, line);
};
IP.checkBounds = function (a, base, line) {
  var c = this.cells.get(a); if (!c) return; var b = this.cells.get(base);
  if (b && c.region === b.region && c.ownerBlock !== b.ownerBlock) { }
  if (c && !c.live) this.warn(MSG.dangling, line);
};
IP.evalAssign = function (e) {
  var line = e.line, l = this.eval(e.l);
  if (!l.lv) this.fail(MSG.parse + ": lvalue", line);
  var r = e.r.k === "list" ? this.evalList(e.r, l.t) : this.eval(e.r, l.t);
  if (l.strIdx) { var c = this.cells.get(l.a); var s = c.v; var ch = String.fromCharCode(this.rv(r).v); c.v = s.slice(0, l.i) + ch + s.slice(l.i + 1); return l; }
  if (e.op === "=") {
    if (l.t.k === "vec") { if (r.t.k === "list") { this.vecFree(l.a, line, true); this.cells.get(l.a).v = 0; this.cells.get(l.a + 8).v = 0; this.cells.get(l.a + 16).v = 0; this.vecInit(l.a, l.t, [r], line); } else this.vecAssign(l.a, l.t, r, line); return l; }
    if (l.t.k === "cls") { if (r.t.k === "list") { var tmp = this.heapTemp(l.t); this.construct(l.t.n, tmp, r.items, line); r = { t: l.t, a: tmp }; } this.copyMembers(l.t.n, l.a, r.a, line); return l; }
    var rv = this.rv(r, line);
    if (l.t.k === "ptr" && rv.t.k === "ptr" && rv.v && !this.cells.get(rv.v)) { }
    this.store(l.a, l.t, rv, line);
    if (r.xv && isStr(l.t) && r.a != null && r.a !== l.a) { this.cells.get(r.a).v = ""; this.ev(MSG.moved + "string", "new"); }
    return l;
  }
  var op = e.op.slice(0, -1), cur = this.rv(l, line), res;
  if (isStr(l.t) && op === "+") res = { t: l.t, v: cur.v + this.conv(this.rv(r), P("string"), line) };
  else res = this.arith(cur, this.rv(r, line), op, line);
  this.store(l.a, l.t, res, line); return l;
};
IP.arith = function (a, b, op, line) {
  if (a.t.k === "ptr" || (a.t.k === "nul")) {
    if (op === "+" || op === "-") { if (b.t.k === "ptr") return { t: P("long"), v: (a.v - b.v) / this.sizeOf(a.t.to) }; return { t: a.t, v: a.v + (op === "+" ? 1 : -1) * b.v * this.sizeOf(a.t.to) }; }
  }
  if (b.t.k === "ptr" && op === "+") return { t: b.t, v: b.v + a.v * this.sizeOf(b.t.to) };
  if (isStr(a.t) || isStr(b.t) || a.t.k === "strlit") { if (op === "+") return { t: P("string"), v: this.conv(a, P("string"), line) + this.conv(b, P("string"), line) }; }
  var x = typeof a.v === "boolean" ? +a.v : a.v, y = typeof b.v === "boolean" ? +b.v : b.v;
  var fl = isFloat(a.t) || isFloat(b.t), rt = fl ? P("double") : ((a.t.n === "long" || b.t.n === "long" || a.t.n === "size_t" || b.t.n === "size_t") ? P("long") : ((a.t.n === "unsigned int" || b.t.n === "unsigned int") ? P("unsigned int") : P("int")));
  if (a.t.n === "float" && (b.t.n === "float" || isInt(b.t)) || b.t.n === "float" && isInt(a.t)) rt = P("float");
  var v;
  switch (op) {
    case "+": v = x + y; break; case "-": v = x - y; break; case "*": v = fl ? x * y : Math.imul ? (rt.n === "int" ? Math.imul(x, y) : x * y) : x * y; break;
    case "/": if (!fl && y === 0) this.fail(MSG.div0, line); v = fl ? x / y : Math.trunc(x / y); break;
    case "%": if (!fl && y === 0) this.fail(MSG.div0, line); v = x % y; break;
    case "&": v = x & y; break; case "|": v = x | y; break; case "^": v = x ^ y; break; case "<<": v = x << y; break; case ">>": v = x >> y; break;
  }
  return { t: rt, v: this.conv({ t: rt, v: v }, rt, line) };
};
IP.evalBin = function (e) {
  var line = e.line, op = e.op;
  if (op === "&&") return { t: P("bool"), v: this.truthy(this.eval(e.l)) && this.truthy(this.eval(e.r)) };
  if (op === "||") return { t: P("bool"), v: this.truthy(this.eval(e.l)) || this.truthy(this.eval(e.r)) };
  var l = this.eval(e.l);
  if (op === "<<" && l.t.k === "ostream") { var r = this.eval(e.r); this.print(r, line); return l; }
  if (op === ">>" && l.t.k === "istream") { var t = this.eval(e.r); this.read(t, line); return l; }
  var a = this.rv(l, line), b = this.rv(this.eval(e.r), line);
  if (["==", "!=", "<", ">", "<=", ">="].indexOf(op) >= 0) {
    var x = a.v, y = b.v;
    if (isStr(a.t) || isStr(b.t)) { x = this.conv(a, P("string"), line); y = this.conv(b, P("string"), line); }
    if (typeof x === "boolean") x = +x; if (typeof y === "boolean") y = +y;
    var res = op === "==" ? x === y : op === "!=" ? x !== y : op === "<" ? x < y : op === ">" ? x > y : op === "<=" ? x <= y : x >= y;
    if (a.t.k === "prim" && b.t.k === "prim" && isNum(a.t) && isNum(b.t)) res = op === "==" ? x == y : op === "!=" ? x != y : res;
    return { t: P("bool"), v: res };
  }
  return this.arith(a, b, op, line);
};
IP.evalUn = function (e) {
  var line = e.line, op = e.op;
  if (op === "&") { var lv = this.eval(e.e); if (!lv.lv) this.fail(MSG.parse + ": &rvalue", line); return { t: PTR(lv.t), v: lv.a }; }
  if (op === "*") { var p = this.rv(this.eval(e.e), line); if (p.t.k !== "ptr") this.fail(MSG.parse + ": * " + this.tname(p.t), line); if (p.v === 0) this.fail(MSG.segNull, line); var c = this.cell(p.v, line); if (!c.live) this.warn(MSG.dangling, line); return { t: p.t.to, a: p.v, lv: true }; }
  if (op === "++" || op === "--") { var l2 = this.eval(e.e); this.store(l2.a, l2.t, this.arith(this.rv(l2, line), { t: P("int"), v: 1 }, op === "++" ? "+" : "-", line), line); return l2; }
  var v = this.rv(this.eval(e.e), line);
  if (op === "-") return { t: isFloat(v.t) ? v.t : P("int"), v: isFloat(v.t) ? -v.v : this.conv({ t: P("int"), v: -v.v }, P("int")) };
  if (op === "+") return { t: isFloat(v.t) ? v.t : P("int"), v: +v.v };
  if (op === "!") return { t: P("bool"), v: !this.truthy(v) };
  if (op === "~") return { t: P("int"), v: ~v.v };
};

/* ---- calls ---- */
var BUILTIN = { move: 1, max: 1, min: 1, abs: 1, fabs: 1, sqrt: 1, pow: 1, swap: 1, printf: 1, puts: 1, getline: 1, to_string: 1, strlen: 1, rand: 1, srand: 1, exit: 1, floor: 1, ceil: 1, round: 1, stoi: 1, toupper: 1, tolower: 1, isdigit: 1, isalpha: 1, time: 1, sin: 1, cos: 1 };
IP.evalCall = function (e) {
  var line = e.line, self = this, f = e.f;
  if (f.k === "id" && !this.lookup(f.name)) {
    var fr = this.frames[this.frames.length - 1];
    if (fr && fr.thisCls && this.findMethod(fr.thisCls, f.name)) return this.callMethod({ t: { k: "cls", n: fr.thisCls }, a: fr.thisA, lv: true }, f.name, e.args, line, false);
    if (this.prog.funcs[f.name]) { var args = this.evalArgs(e.args, this.prog.funcs[f.name]); var fn = this.pickFn(this.prog.funcs[f.name], args, line); var r = this.callFn(fn, args, null, line); return this.retVal(r, fn, line); }
    if (BUILTIN[f.name]) return this.builtin(f.name, e.args, line);
    this.fail(MSG.undef + f.name, line);
  }
  if (f.k === "qual") { var fr2 = this.frames[this.frames.length - 1]; return this.callMethod({ t: { k: "cls", n: f.cls }, a: fr2.thisA, lv: true }, f.name, e.args, line, true); }
  var callee = this.eval(f);
  if (callee.t.k === "method") return this.callMethod(callee.obj, callee.name, e.args, line, false);
  if (callee.t.k === "bmethod") { var ba = e.args.map(function (x) { return self.eval(x); }); return callee.obj.t.k === "vec" ? this.vecMethod(callee.obj, callee.name, ba, line) : this.strMethod(callee.obj, callee.name, ba, line); }
  this.fail(MSG.unsupported + "call" + MSG.tryReal, line);
};
IP.evalArgs = function (argExprs, list) {
  var self = this, f0 = list && list.length === 1 ? list[0] : null;
  return argExprs.map(function (x, i) { var pt = f0 && f0.params[i] ? f0.params[i].t : null; var v = x.k === "list" ? self.evalList(x, pt && pt.k === "ref" ? pt.to : pt) : self.eval(x, pt); if (pt && pt.k === "ref") return v; if (pt && (pt.k === "cls" || pt.k === "vec")) return v; return v.lv && !(v.t.k === "cls" || v.t.k === "vec") ? (v.t.k === "arr" ? self.rv(v) : self.rv(v)) : v; });
};
IP.retVal = function (r, fn, line) { if (fn.rt && fn.rt.k === "ref" && r) return { t: fn.rt.to, a: r.a, lv: true }; return r || { t: P("void"), v: undefined }; };
IP.callMethod = function (o, name, argExprs, line, qualified) {
  var found = this.findMethod(o.t.n, name); if (!found) this.fail(MSG.noMethod + name + MSG.inCls + o.t.n, line);
  var cn = found.cls;
  if (!qualified && this.isVirtual(o.t.n, name)) { var dyn = this.dynClass(o.a, o.t.n); var f2 = this.findMethod(dyn, name); if (f2) { found = f2; cn = f2.cls; } }
  var args = this.evalArgs(argExprs, found.list), fn = this.pickFn(found.list, args, line);
  if (!fn.body) this.fail(MSG.unsupported + cn + "::" + name + " (pure virtual)", line);
  var r = this.callFn(fn, args, o.a, line, cn); return this.retVal(r, fn, line);
};
IP.strMethod = function (o, name, args, line) {
  var s = this.rv(o).v, self = this, A = function (i) { return self.rv(args[i], line).v; };
  switch (name) {
    case "length": case "size": return { t: P("size_t"), v: s.length };
    case "empty": return { t: P("bool"), v: !s.length };
    case "substr": return { t: P("string"), v: s.substr(A(0), args[1] ? A(1) : undefined) };
    case "find": { var x = self.conv(this.rv(args[0]), P("string"), line); var i = s.indexOf(x); return { t: P("long"), v: i }; }
    case "at": { var ix = A(0); if (ix < 0 || ix >= s.length) this.fail(MSG.outOfRange, line); return { t: P("char"), a: o.a, lv: true, strIdx: true, i: ix }; }
    case "push_back": this.cells.get(o.a).v = s + String.fromCharCode(A(0)); return null;
    case "append": this.cells.get(o.a).v = s + this.conv(this.rv(args[0]), P("string"), line); return null;
    case "c_str": return { t: P("string"), v: s };
    case "back": return { t: P("char"), v: s.charCodeAt(s.length - 1) };
    case "clear": this.cells.get(o.a).v = ""; return null;
  }
  this.fail(MSG.unsupported + "string::" + name + MSG.tryReal, line);
};
IP.builtin = function (n, argExprs, line) {
  var self = this, a = argExprs.map(function (x) { return self.eval(x); }), R = function (i) { return self.rv(a[i], line); };
  switch (n) {
    case "max": case "min": { var x = R(0), y = R(1); return (n === "max" ? x.v >= y.v : x.v <= y.v) ? x : y; }
    case "abs": case "fabs": { var v = R(0); return { t: v.t, v: Math.abs(v.v) }; }
    case "sqrt": case "floor": case "ceil": case "round": case "sin": case "cos": return { t: P("double"), v: Math[n](R(0).v) };
    case "pow": return { t: P("double"), v: Math.pow(R(0).v, R(1).v) };
    case "move": { var m0 = a[0]; if (!m0.lv) return m0; return { t: m0.t, a: m0.a, lv: true, xv: true }; }
    case "swap": { var p = R(0), q = R(1); this.store(a[0].a, a[0].t, q, line); this.store(a[1].a, a[1].t, p, line); return null; }
    case "to_string": { var tv = R(0); return { t: P("string"), v: isFloat(tv.t) ? tv.v.toFixed(6) : String(tv.v) }; }
    case "stoi": return { t: P("int"), v: parseInt(R(0).v, 10) | 0 };
    case "strlen": return { t: P("size_t"), v: this.cstr(R(0).t.k === "strlit" ? this.litAddr(R(0).v) : R(0).v, line).length };
    case "rand": this._seed = ((this._seed || 12345) * 1103515245 + 12345) & 0x7fffffff; return { t: P("int"), v: this._seed % 32768 };
    case "srand": case "time": return { t: P("int"), v: 0 };
    case "toupper": case "tolower": { var c = R(0).v; return { t: P("int"), v: String.fromCharCode(c)[n === "toupper" ? "toUpperCase" : "toLowerCase"]().charCodeAt(0) }; }
    case "isdigit": return { t: P("bool"), v: /\d/.test(String.fromCharCode(R(0).v)) };
    case "isalpha": return { t: P("bool"), v: /[A-Za-z]/.test(String.fromCharCode(R(0).v)) };
    case "exit": { var ex = new Error("exit"); ex.exitCode = R(0).v; throw ex; }
    case "getline": { var rest = this.stdin.slice(this.inPos), nl = rest.indexOf("\n"); var ln = nl < 0 ? rest : rest.slice(0, nl); this.inPos += nl < 0 ? rest.length : nl + 1; if (!rest.length) this.ev(MSG.noInput, "warn"); this.store(a[1].a, a[1].t, { t: P("string"), v: ln }, line); return a[0]; }
    case "puts": this.out += this.conv(R(0), P("string"), line) + "\n"; return null;
    case "printf": {
      var fmt = R(0).t.k === "strlit" ? R(0).v : this.cstr(R(0).v, line), k = 1;
      var s = fmt.replace(/%([-+0 #]*)(\d*)(?:\.(\d+))?(l{0,2}|z)?([diufFeEgGxXcsp%])/g, function (m, fl, w, pr, len, c) {
        if (c === "%") return "%"; var v = R(k++), str;
        switch (c) { case "d": case "i": case "u": str = String(Math.trunc(v.v)); break; case "f": case "F": str = Number(v.v).toFixed(pr ? +pr : 6); break; case "e": case "E": str = Number(v.v).toExponential(pr ? +pr : 6); break; case "g": case "G": str = fmtG(v.v, pr ? +pr : 6); break; case "x": case "X": str = (v.v >>> 0).toString(16); if (c === "X") str = str.toUpperCase(); break; case "c": str = String.fromCharCode(v.v); break; case "s": str = v.t.k === "strlit" ? v.v : (isStr(v.t) ? v.v : self.cstr(v.v, line)); break; case "p": str = hex(v.v); break; }
        if (w && str.length < +w) str = fl.indexOf("-") >= 0 ? str + " ".repeat(+w - str.length) : (fl.indexOf("0") >= 0 ? "0" : " ").repeat(+w - str.length) + str;
        return str;
      });
      this.out += s; return { t: P("int"), v: s.length };
    }
  }
};
IP.print = function (r, line) {
  var t = r.t, st = this.stream, s;
  if (t.k === "endl") { this.out += "\n"; return; }
  if (t.k === "fixed") { st.fixed = true; return; }
  if (t.k === "manip") { if (r.name === "setprecision") st.prec = r.v; else st.w = r.v; return; }
  if (t.k === "strlit") s = r.v;
  else {
    var v = this.rv(r, line); t = v.t;
    if (t.k === "ptr" && isCharT(t.to)) s = this.cstr(v.v, line);
    else if (t.k === "ptr" || t.k === "nul") s = v.v ? hex(v.v) : "0";
    else if (t.k === "cls" || t.k === "vec") this.fail(MSG.unsupported + "cout << " + this.tname(t) + MSG.tryReal, line);
    else if (isStr(t)) s = v.v;
    else if (t.n === "char" || t.n === "unsigned char") s = String.fromCharCode(v.v & 255);
    else if (t.n === "bool") s = v.v ? "1" : "0";
    else if (isFloat(t)) s = st.fixed ? Number(v.v).toFixed(st.prec) : fmtG(v.v, st.prec);
    else s = String(v.v);
  }
  if (st.w && s.length < st.w) s = " ".repeat(st.w - s.length) + s; st.w = 0;
  this.out += s;
};
IP.read = function (lv, line) {
  var rest = this.stdin.slice(this.inPos), m = /^\s*(\S+)/.exec(rest);
  if (!m) { this.ev(MSG.noInput, "warn"); return; }
  this.inPos += m[0].length; var tok = m[1], t = lv.t, v;
  if (isStr(t)) v = tok; else if (t.n === "char") { v = tok.charCodeAt(0); this.inPos -= tok.length - 1; } else if (isFloat(t)) v = parseFloat(tok); else v = parseInt(tok, 10);
  if (typeof v === "number" && isNaN(v)) v = 0;
  this.store(lv.a, t, { t: isStr(t) ? P("string") : t, v: v }, line);
};

/* ---------------------------------------------------------------- snapshot */
IP.tname = function (t) {
  if (!t) return "?";
  switch (t.k) { case "prim": return t.n === "string" ? "string" : t.n; case "ptr": return this.tname(t.to) + "*"; case "ref": return this.tname(t.to) + "&"; case "arr": var d = "", x = t; while (x.k === "arr") { d += "[" + x.n + "]"; x = x.to; } return this.tname(x) + d; case "cls": return t.n; case "vec": return "vector<" + this.tname(t.to) + ">"; case "nul": return "nullptr_t"; case "strlit": return "const char*"; }
  return t.k;
};
IP.fmtVal = function (v) {
  var t = v.t; if (v.v === undefined) return "?";
  if (t.k === "ptr" || t.k === "nul") return v.v ? hex(v.v) : "nullptr";
  if (isStr(t)) return JSON.stringify(v.v);
  if (t.n === "char") return v.v >= 32 && v.v < 127 ? "'" + String.fromCharCode(v.v) + "'" : (v.v === 0 ? "'\\0'" : String(v.v));
  if (t.n === "bool") return v.v ? "true" : "false";
  if (isFloat(t)) return fmtG(v.v, 6);
  if (t.k === "strlit") return JSON.stringify(v.v);
  return String(v.v);
};
IP.node = function (name, t, a, extra) {
  var self = this, n = { name: name, type: this.tname(t), addr: a, size: this.sizeOf(t) };
  if (extra) for (var k in extra) n[k] = extra[k];
  if (t.k === "arr") { n.kind = "arr"; n.children = []; var es = this.sizeOf(t.to); for (var i = 0; i < t.n && i < 64; i++) n.children.push(this.node("[" + i + "]", t.to, a + i * es)); if (t.n > 64) n.more = t.n - 64; return n; }
  if (t.k === "cls") { n.kind = "obj"; n.children = this.layout(t.n).fields.map(function (f) { return self.node(f.isBase ? "(" + f.name + ")" : f.name, f.t, a + f.off, f.isBase ? { base: true } : (f.vptr ? { vptr: true } : null)); }); var dn = this.dynClass(a, t.n); if (dn !== t.n) n.dyn = dn; return n; }
  if (t.k === "vec") { n.kind = "obj"; n.vec = true; n.children = [this.node("data", PTR(t.to), a), this.node("size", P("size_t"), a + 8), this.node("capacity", P("size_t"), a + 16)]; return n; }
  var c = this.cells.get(a); n.kind = t.k === "ptr" ? "ptr" : "val";
  if (!c) { n.val = "?"; n.state = "bad"; return n; }
  if (!c.init) { n.val = "?"; n.state = "uninit"; }
  else { n.val = this.fmtVal({ t: t, v: c.v }); if (t.k === "ptr" && c.v) { n.target = c.v; var tc = this.cells.get(c.v); n.tstate = !tc ? "bad" : (tc.live ? "ok" : "dead"); if (this.vtables[c.v]) n.tstate = "vt"; } }
  if (!c.live) n.state = "dead";
  var key = String(a), sv = n.val + (n.state || ""); if (this._prevVals && this._prevVals.has(key) && this._prevVals.get(key) !== sv) n.changed = true; this._curVals.set(key, sv);
  return n;
};
IP.snap = function (line, final, kind) {
  var self = this; this._curVals = new Map(); this._prevVals = this._lastVals;
  var frames = this.frames.filter(function (f) { return !f.glob; }).map(function (f) {
    var seen = {}, vars = [];
    f.scopes.forEach(function (sc) { sc.forEach(function (v) { vars.push(v.ref ? { name: v.name, type: self.tname(v.t) + "&", ref: true, target: v.a, kind: "ref", val: "→ " + hex(v.a) } : self.node(v.name, v.t, v.a)); }); });
    if (f.thisA != null) vars.unshift({ name: "this", type: f.thisCls + "*", kind: "ptr", val: hex(f.thisA), target: f.thisA, tstate: "ok", isThis: true });
    return { name: f.name, vars: vars };
  });
  var heap = this.heap.map(function (h) { var t = h.arr || h.vec ? { k: "arr", to: h.t, n: h.n } : h.t; var nd = self.node(h.vec ? "vector buffer" : (h.arr ? "new " + self.tname(h.t) + "[" + h.n + "]" : "new " + self.tname(h.t)), t, h.a, { live: h.live }); return nd; });
  var stat = this.globals.map(function (v) { return v.ref ? { name: v.name, type: self.tname(v.t) + "&", kind: "ref", target: v.a, val: "→ " + hex(v.a) } : self.node(v.name, v.t, v.a); })
    .concat(this.statics.map(function (s) { return s.vt ? { name: s.name, type: "vtable", addr: s.a, kind: "vt", entries: s.vt.entries } : self.node(s.name, s.t, s.a, { lit: true }); }));
  this._lastVals = this._curVals;
  this.snaps.push({ line: line, frames: frames, heap: heap, stat: stat, out: this.out, ev: this.events, final: !!final, kind: kind });
  this.events = [];
};

function run(src, opts) { return new Interp(src, opts).run(); }
var API = { run: run, lex: lex, MSG: MSG, hex: hex };
if (typeof module !== "undefined" && module.exports) module.exports = API; else root.CPPI = API;
})(typeof window !== "undefined" ? window : this);
