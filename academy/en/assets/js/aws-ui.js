/* The Academy: AWS lab UI — a console look-alike, a CloudShell terminal and task checks on one simulated account; plus an IAM policy lab and an architecture builder. */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U, AWS = window.AWS;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c, title) { var b = el("button", c || "btn", t, p); b.type = "button"; if (title) b.title = title; return b; }
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
function q(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
function money(n) { return "$" + (n < 0.01 && n > 0 ? n.toFixed(4) : n.toFixed(2)); }
function ago(st, t) { var s = Math.round((st.now - t) / 1000); return s < 60 ? s + "s" : s < 3600 ? Math.round(s / 60) + "m" : s < 86400 ? Math.round(s / 3600) + "h" : Math.round(s / 86400) + "d"; }
function opts(list, sel) { return list.map(function (x) { var v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (v === sel ? " selected" : "") + ">" + esc(t) + "</option>"; }).join(""); }
var SVCN = { iam: ["🔑", "IAM"], s3: ["🪣", "S3"], ec2: ["🖥", "EC2"], asg: ["📈", "Auto Scaling & ELB"], lambda: ["λ", "Lambda"], sns: ["📣", "SNS"], sqs: ["📨", "SQS"], events: ["⚡", "EventBridge"], billing: ["💲", "Billing"], trail: ["🧾", "CloudTrail"] };

L.awslab = function (host) {
  var key = host.dataset.task, T = (AWS.TASKS || {})[key];
  if (!T) { host.textContent = "task? " + key; return; }
  U.lab(host, T.title); host.classList.add("awsl");
  if (T.intro) el("p", "note", T.intro, host);
  var SK = "awslab:" + key, st = ls(SK);
  function fresh() { st = AWS.newState(); AWS.ensureDefaults(st); var f = T.files || {}; Object.keys(f).forEach(function (k) { st.fs[k] = f[k]; }); if (T.setup) { var c0 = new AWS.CLI(st); T.setup(st, c0); } }
  if (!st || st.v !== 3) fresh();
  var cli = new AWS.CLI(st), S = { done: 0, all: 0, cli: 0, console: 0 };
  var top = el("div", "awsl-top", null, host);
  var tabs = el("div", "awsl-tabs", null, host), body = el("div", "awsl-body", null, host), tasks = el("div", "awsl-tasks", null, host);
  var TABS = [["console", "🖥 Console"], ["shell", "⌨ CloudShell"], ["inbox", "📬 Mail"]], tab = T.start || (T.svcs && T.svcs.length ? "console" : "shell"), svc = T.svcs ? T.svcs[0] : "s3", sub = null;
  if (!T.svcs || !T.svcs.length) TABS = TABS.filter(function (t) { return t[0] !== "console"; });
  function save() { ls(SK, st); }
  function changed() { save(); drawTop(); drawTasks(); if (tab === "inbox") drawInbox(); drawTabs(); }
  cli.onChange = function () { S.cli = 1; };
  function run(cmd, silent) { // console actions go through the same CLI
    var out; try { out = cli.run(cmd); } catch (e) { out = null; showErr(e); }
    if (out && typeof out.then === "function") return out.then(function (x) { hint(cmd); changed(); return x; }, function (e) { showErr(e); });
    if (out !== null) { S.console = 1; if (!silent) hint(cmd); changed(); }
    return out;
  }
  var flash = el("div", "awsl-flash", null, host);
  function hint(cmd) { flash.className = "awsl-flash ok"; flash.innerHTML = "✓ <small>CLI:</small> <code>" + esc(cmd) + "</code>"; }
  function showErr(e) { flash.className = "awsl-flash bad"; flash.innerHTML = "✗ " + esc(errText(e)); }
  function errText(e) { return e.op ? "An error occurred (" + e.code + ") when calling the " + e.op + " operation: " + e.message : (e.code === "Shell" ? e.message : (e.code ? e.code + ": " : "") + e.message); }
  function drawTop() {
    var c = AWS.costs(st).total, n = st.inbox.filter(function (m) { return !m.read; }).length;
    top.innerHTML = '<span class="awsl-acct">☁ <b>' + AWS.ACCT + '</b> · <code>' + st.region + '</code> · admin</span><span class="awsl-clock">🕒 ' + new Date(st.now).toUTCString().replace(/:\d\d GMT/, " UTC") + "</span>";
    var tb = el("span", "awsl-tbtn", null, top);
    [["+1m", 6e4], ["+1h", 36e5], ["+1d", 864e5], ["+30d", 30 * 864e5]].forEach(function (x) { var b = btn(tb, "⏩ " + x[0], "btn sm"); b.onclick = function () { AWS.tick(st, x[1]); changed(); if (tab === "console") drawBody(); }; });
    var r = btn(tb, "↺", "btn sm", "New account"); r.onclick = function () { if (!confirm("Delete all resources and start with a new account?")) return; fresh(); cli.st = st; changed(); drawBody(); };
    el("span", "awsl-cost", "💲 " + money(c) + (n ? ' · <b class="awsl-badge">📬 ' + n + "</b>" : ""), top);
  }
  function drawTabs() { tabs.innerHTML = ""; TABS.forEach(function (t) { var n = t[0] === "inbox" ? st.inbox.filter(function (m) { return !m.read; }).length : 0; var b = btn(tabs, t[1] + (n ? " (" + n + ")" : ""), "btn" + (tab === t[0] ? " primary" : "")); b.onclick = function () { tab = t[0]; drawTabs(); drawBody(); }; }); }
  function drawTasks() {
    if (!T.checks) return; var ok = 0;
    tasks.innerHTML = "<b>Tasks:</b><ol>" + T.checks.map(function (c, i) { var r = false; try { r = !!c[1](st); } catch (e) { } if (r) { ok++; S["t" + i] = 1; } return "<li" + (r ? ' class="ok"' : "") + ">" + (r ? "✓ " : "") + c[0] + "</li>"; }).join("") + "</ol>";
    S.done = ok; if (ok === T.checks.length) { S.all = 1; tasks.innerHTML += '<div class="ck ok"><b>🎉 Well done! All tasks pass</b></div>'; }
    if (T.hint) { var d = el("details", "awsl-hint", "<summary>💡 Hint</summary>" + T.hint, tasks); }
    U.emit("awslab", S);
  }
  /* ---------------- shell ---------------- */
  var term = null;
  function drawShell() {
    body.innerHTML = ""; var box = el("div", "awsl-term", null, body); box.dir = "ltr";
    var out = el("div", "awsl-out", null, box), line = el("div", "awsl-line", '<span class="ps">[cloudshell-user@cloudshell ~]$</span>', box), inp = el("input", null, null, line);
    inp.spellcheck = false; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "off");
    term = { out: out, hist: (term && term.hist) || [], hi: -1, log: (term && term.log) || [] };
    function print(t, c) { var d = el("pre", c || "", null, out); d.textContent = t; term.log.push([t, c || ""]); if (term.log.length > 200) term.log.shift(); box.scrollTop = box.scrollHeight; }
    if (!term.log.length) print("Welcome to AWS CloudShell (simulated)\nType help for the list of commands. Account " + AWS.ACCT + ", region " + st.region + ".", "dim");
    else term.log.forEach(function (x) { var d = el("pre", x[1], null, out); d.textContent = x[0]; });
    if (T.cmds) { var sg = el("div", "awsl-sugg", null, body); sg.dir = "ltr"; T.cmds.forEach(function (c) { var b = btn(sg, c, "btn sm"); b.onclick = function () { inp.value = c; inp.focus(); }; }); }
    function exec(cmd) {
      print("$ " + cmd, "cmd"); term.hist.push(cmd); term.hi = -1;
      var r; try { r = cli.run(cmd); } catch (e) { print(errText(e), "err"); changed(); return; }
      function show(x) { if (x && x.clear) { out.innerHTML = ""; term.log = []; return; } if (x && x.edit) { editFile(x.edit); return; } if (x != null && x !== "") print(String(x)); changed(); }
      if (r && typeof r.then === "function") r.then(show, function (e) { print(errText(e), "err"); }); else show(r);
    }
    inp.onkeydown = function (e) {
      if (e.key === "Enter") { var v = inp.value; inp.value = ""; if (v.trim()) exec(v); }
      else if (e.key === "ArrowUp") { if (term.hist.length) { term.hi = term.hi < 0 ? term.hist.length - 1 : Math.max(0, term.hi - 1); inp.value = term.hist[term.hi]; } e.preventDefault(); }
      else if (e.key === "ArrowDown") { if (term.hi >= 0) { term.hi = Math.min(term.hist.length, term.hi + 1); inp.value = term.hist[term.hi] || ""; } e.preventDefault(); }
    };
    box.onclick = function () { inp.focus(); };
    box.scrollTop = box.scrollHeight;
  }
  function editFile(name) {
    var m = el("div", "awsl-modal", null, host), b = el("div", "awsl-mbox", "<b>✎ " + esc(name) + "</b>", m), ta = el("textarea", "awsl-ta", null, b); ta.dir = "ltr"; ta.spellcheck = false;
    ta.value = typeof st.fs[name] === "string" ? st.fs[name] : ""; var r = el("div", "seg", null, b), sv = btn(r, "💾 Save", "btn primary"), cn = btn(r, "Cancel");
    sv.onclick = function () { st.fs[name] = ta.value; save(); m.remove(); if (term) { var d = el("pre", "dim", null, term.out); d.textContent = "saved " + name + " (" + ta.value.length + " bytes)"; } };
    cn.onclick = function () { m.remove(); }; ta.focus();
  }
  /* ---------------- inbox ---------------- */
  function drawInbox() {
    body.innerHTML = ""; var list = st.inbox.slice().reverse();
    if (!list.length) { el("p", "cap", "📭 No messages yet. Email and SMS messages from SNS and budgets arrive here.", body); return; }
    list.forEach(function (m) {
      m.read = true; var c = el("div", "awsl-mail " + m.kind, null, body);
      c.innerHTML = '<div class="mh"><b>' + (m.kind === "sms" ? "💬 SMS → " : m.kind === "http" ? "🌐 HTTP POST → " : "✉ ") + esc(m.to) + "</b><small>" + esc(AWS.iso(m.t)) + "</small></div>" + (m.subject ? '<div class="ms">' + esc(m.subject) + "</div>" : "") + '<pre dir="ltr">' + esc(m.body) + "</pre>";
      if (m.confirm) { var done = false; Object.keys(st.sns).forEach(function (k) { st.sns[k].subs.forEach(function (s) { if (s.arn === m.confirm && s.status === "Confirmed") done = true; }); }); var b = btn(c, done ? "✓ Confirmed" : "✅ Confirm subscription", done ? "btn" : "btn primary"); b.disabled = done; b.onclick = function () { Object.keys(st.sns).forEach(function (k) { st.sns[k].subs.forEach(function (s) { if (s.arn === m.confirm) s.status = "Confirmed"; }); }); changed(); drawInbox(); }; }
    });
    save(); drawTop(); drawTabs();
  }
  /* ---------------- console ---------------- */
  var nav, page;
  function drawConsole() {
    body.innerHTML = ""; var wrap = el("div", "awsl-con", null, body); nav = el("div", "awsl-nav", null, wrap); page = el("div", "awsl-page", null, wrap);
    T.svcs.forEach(function (s) { var b = btn(nav, SVCN[s][0] + " " + SVCN[s][1], "btn" + (s === svc ? " primary" : "")); b.onclick = function () { svc = s; sub = null; drawConsole(); }; });
    try { (P[svc] || function () { })(page); } catch (e) { page.textContent = "UI error: " + e.message; }
  }
  function drawBody() { if (tab === "shell") drawShell(); else if (tab === "inbox") drawInbox(); else drawConsole(); }
  function card(p, title) { var c = el("div", "awsl-card", null, p); if (title) el("h4", null, title, c); return c; }
  function table(p, head, rows) { var t = el("table", "awsl-tb", null, p); t.innerHTML = "<tr>" + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr>" + (rows.length ? rows.map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>"; }).join("") : '<tr><td colspan="' + head.length + '" class="cap">—</td></tr>'); return t; }
  function form(p, fields, label, onsub) { // fields: [name, label, type, options/default]
    var f = el("div", "awsl-form", null, p), get = {};
    fields.forEach(function (x) { var r = el("label", null, "<span>" + x[1] + "</span>", f), i;
      if (x[2] === "select") { i = el("select", null, opts(x[3] || [], x[4]), r); }
      else if (x[2] === "check") { i = el("input", null, null, r); i.type = "checkbox"; i.checked = !!x[3]; r.className = "chk"; }
      else if (x[2] === "area") { i = el("textarea", "awsl-ta sm", null, r); i.value = x[3] || ""; i.dir = "ltr"; i.spellcheck = false; }
      else { i = el("input", null, null, r); i.value = x[3] || ""; if (x[2] === "num") i.type = "number"; i.dir = "ltr"; if (x[4]) i.placeholder = x[4]; }
      get[x[0]] = i; });
    var b = btn(f, label, "btn primary"); b.onclick = function () { var v = {}; Object.keys(get).forEach(function (k) { v[k] = get[k].type === "checkbox" ? get[k].checked : get[k].value.trim(); }); onsub(v); };
    return f;
  }
  function link(p, txt, fn) { var a = el("a", "awsl-lk", txt, p); a.href = "javascript:void 0"; a.onclick = fn; return a; }
  function back(p, to) { link(p, "← Back", function () { sub = to || null; drawConsole(); }); }
  var P = {};
  /* ---- IAM ---- */
  P.iam = function (pg) {
    var I = st.iam, c = card(pg, "🔑 IAM · Identity and Access Management");
    var sec = el("div", "awsl-sec", null, c);
    sec.innerHTML = (st.root.mfa ? "✅" : "⚠️") + " MFA for the root user " + (st.root.mfa ? "enabled" : "<b>not enabled</b>") + " &nbsp; · &nbsp; 👤 " + Object.keys(I.users).length + " users · 👥 " + Object.keys(I.groups).length + " groups · 🎭 " + Object.keys(I.roles).length + " roles";
    if (!st.root.mfa) { var m = btn(sec, "📱 Enable MFA for root", "btn sm"); m.onclick = function () { st.root.mfa = true; changed(); drawConsole(); hint("(console only) root MFA enabled with a virtual authenticator app"); }; }
    var pol = Object.keys(AWS.MANAGED).concat(Object.keys(I.policies));
    var u = card(pg, "👤 Users");
    table(u, ["Name", "Groups", "Policies", "Keys", ""], Object.keys(I.users).map(function (n) { var x = I.users[n]; return [esc(n), esc(x.groups.join(", ")), esc(x.policies.join(", ")), x.keys.length + (x.keys.length ? " 🔑" : ""), n === "admin" ? "" : '<button type="button" class="btn sm" data-k="' + esc(n) + '">+ Access key</button>']; }));
    u.querySelectorAll("button[data-k]").forEach(function (b) { b.onclick = function () { run("aws iam create-access-key --user-name " + b.dataset.k); drawConsole(); }; });
    form(u, [["n", "Username", "text", "", "dev"], ["p", "Directly attached policy", "select", [""].concat(pol)], ["g", "Add to a group", "select", [""].concat(Object.keys(I.groups))]], "Create user", function (v) {
      if (!v.n) return; if (run("aws iam create-user --user-name " + v.n) == null) return; if (v.p) run("aws iam attach-user-policy --user-name " + v.n + " --policy-arn " + (AWS.MANAGED[v.p] ? "arn:aws:iam::aws:policy/" : "arn:aws:iam::" + AWS.ACCT + ":policy/") + v.p); if (v.g) run("aws iam add-user-to-group --user-name " + v.n + " --group-name " + v.g); drawConsole(); });
    var g = card(pg, "👥 Groups");
    table(g, ["The group", "Policies", "Members"], Object.keys(I.groups).map(function (n) { return [esc(n), esc(I.groups[n].policies.join(", ")), esc(Object.keys(I.users).filter(function (x) { return I.users[x].groups.indexOf(n) >= 0; }).join(", "))]; }));
    form(g, [["n", "Group name", "text", "", "developers"], ["p", "Policy", "select", [""].concat(pol)]], "Create group", function (v) { if (!v.n) return; if (run("aws iam create-group --group-name " + v.n) == null) return; if (v.p) run("aws iam attach-group-policy --group-name " + v.n + " --policy-arn " + (AWS.MANAGED[v.p] ? "arn:aws:iam::aws:policy/" : "arn:aws:iam::" + AWS.ACCT + ":policy/") + v.p); drawConsole(); });
    var r = card(pg, "🎭 Roles");
    table(r, ["Period", "Trusts", "Policies"], Object.keys(I.roles).map(function (n) { var R = I.roles[n]; return [esc(n), esc(AWS.arr(R.trust.Statement).map(function (s) { return JSON.stringify(s.Principal); }).join(" ")), esc(R.policies.join(", "))]; }));
    form(r, [["n", "Role name", "text", "lambda-exec"], ["s", "Trusted service", "select", [["lambda.amazonaws.com", "Lambda"], ["ec2.amazonaws.com", "EC2"]]], ["p", "Policy", "select", [""].concat(pol), "AWSLambdaBasicExecutionRole"]], "Create role", function (v) { if (!v.n) return; st.fs["trust-" + v.n + ".json"] = JSON.stringify({ Version: "2012-10-17", Statement: [{ Effect: "Allow", Principal: { Service: v.s }, Action: "sts:AssumeRole" }] }, null, 2); if (run("aws iam create-role --role-name " + v.n + " --assume-role-policy-document file://trust-" + v.n + ".json") == null) return; if (v.p) run("aws iam attach-role-policy --role-name " + v.n + " --policy-arn arn:aws:iam::aws:policy/" + v.p); drawConsole(); });
    var pc = card(pg, "📜 Customer managed policies");
    table(pc, ["Policy", "The text"], Object.keys(I.policies).map(function (n) { return [esc(n), '<code dir="ltr">' + esc(JSON.stringify(I.policies[n].doc.Statement)).slice(0, 160) + "</code>"]; }));
    form(pc, [["n", "Policy name", "text", "", "S3OneBucketRead"], ["d", "JSON", "area", '{\n  "Version": "2012-10-17",\n  "Statement": [{\n    "Effect": "Allow",\n    "Action": ["s3:GetObject", "s3:ListBucket"],\n    "Resource": ["arn:aws:s3:::my-bucket", "arn:aws:s3:::my-bucket/*"]\n  }]\n}']], "Create policy", function (v) { if (!v.n) return; st.fs[v.n + ".json"] = v.d; run("aws iam create-policy --policy-name " + v.n + " --policy-document file://" + v.n + ".json"); drawConsole(); });
  };
  /* ---- S3 ---- */
  P.s3 = function (pg) {
    if (sub && st.s3[sub]) return s3bucket(pg, sub);
    var c = card(pg, "🪣 Amazon S3 · Buckets");
    table(c, ["Name", "The Region", "Access", "Versioning", "Objects"], Object.keys(st.s3).map(function (b) { var B = st.s3[b], pub = B.policy && !B.bpa.RestrictPublicBuckets && AWS.arr(B.policy.Statement).some(function (s) { return s.Effect === "Allow" && s.Principal === "*"; }); return ['<a href="javascript:void 0" data-b="' + esc(b) + '">' + esc(b) + "</a>", B.region, pub ? '<span class="tag warn">🌐 Public</span>' : '<span class="tag">🔒 Private</span>', B.versioning, AWS.listObjects(B).length]; }));
    c.querySelectorAll("a[data-b]").forEach(function (a) { a.onclick = function () { sub = a.dataset.b; drawConsole(); }; });
    form(c, [["n", "Bucket name (globally unique)", "text", "", "fadi-photos-2026"], ["r", "The Region", "select", AWS.REGIONS.map(function (r) { return [r[0], r[0] + " · " + r[1]]; }), st.region], ["bpa", "Block all public access", "check", true], ["v", "Enable versioning", "check", false]], "Create bucket", function (v) {
      if (!v.n) return; if (run("aws s3api create-bucket --bucket " + v.n + (v.r !== "us-east-1" ? " --create-bucket-configuration LocationConstraint=" + v.r : "")) == null) return;
      if (!v.bpa) run("aws s3api put-public-access-block --bucket " + v.n + " --public-access-block-configuration BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false");
      if (v.v) run("aws s3api put-bucket-versioning --bucket " + v.n + " --versioning-configuration Status=Enabled"); drawConsole(); });
  };
  function s3bucket(pg, b) {
    var B = st.s3[b], c = card(pg); back(c); el("h4", null, "🪣 " + esc(b) + ' <small class="cap">' + B.region + "</small>", c);
    var tb = el("div", "seg", null, c), cur = host._s3t || "objects";
    [["objects", "Objects"], ["props", "Properties"], ["perm", "Permissions"], ["mgmt", "Management"]].forEach(function (t) { var x = btn(tb, t[1], "btn sm" + (cur === t[0] ? " primary" : "")); x.onclick = function () { host._s3t = t[0]; drawConsole(); }; });
    var p = el("div", null, null, c);
    if (cur === "objects") {
      var showV = !!host._s3v, tg = btn(p, showV ? "Hide versions" : "Show versions", "btn sm"); tg.onclick = function () { host._s3v = !showV; drawConsole(); };
      var rows = [];
      Object.keys(B.objects).sort().forEach(function (k) { var vs = B.objects[k], last = vs[vs.length - 1];
        if (!showV) { if (last.marker) return; rows.push([esc(k), last.size + " B", last.cls, esc(AWS.iso(last.t)), '<button type="button" class="btn sm" data-o="' + esc(k) + '">🌐 Open URL</button> <button type="button" class="btn sm" data-d="' + esc(k) + '">🗑</button>']); }
        else vs.slice().reverse().forEach(function (v, i) { rows.push([esc(k) + (i === 0 ? " <small>(current)</small>" : ""), v.marker ? '<span class="tag warn">Delete marker</span>' : v.size + " B", v.marker ? "" : v.cls, '<code dir="ltr">' + esc(v.id.slice(0, 12)) + "</code>", '<button type="button" class="btn sm" data-dv="' + esc(k) + "|" + esc(v.id) + '">🗑 Permanently delete this version</button>']); }); });
      table(p, ["Key", "Size", "Class", showV ? "Version ID" : "Last modified", ""], rows);
      p.querySelectorAll("button[data-o]").forEach(function (x) { x.onclick = function () { var r = cli.run("curl https://" + b + ".s3.amazonaws.com/" + x.dataset.o); flash.className = "awsl-flash"; flash.innerHTML = '🌐 <code dir="ltr">https://' + esc(b) + ".s3.amazonaws.com/" + esc(x.dataset.o) + '</code><pre dir="ltr">' + esc(r) + "</pre>"; }; });
      p.querySelectorAll("button[data-d]").forEach(function (x) { x.onclick = function () { run("aws s3 rm s3://" + b + "/" + x.dataset.d); drawConsole(); }; });
      p.querySelectorAll("button[data-dv]").forEach(function (x) { x.onclick = function () { var a = x.dataset.dv.split("|"); run("aws s3api delete-object --bucket " + b + " --key " + a[0] + " --version-id " + a[1]); drawConsole(); }; });
      var files = Object.keys(st.fs).filter(function (f) { return !st.fs[f].zip; });
      form(p, [["f", "A file from CloudShell", "select", files], ["k", "Path/key (optional)", "text", "", "images/"], ["c", "The storage class", "select", ["STANDARD", "INTELLIGENT_TIERING", "STANDARD_IA", "ONEZONE_IA", "GLACIER_IR", "GLACIER", "DEEP_ARCHIVE"]]], "⬆ Upload", function (v) { if (!v.f) return; run("aws s3 cp " + v.f + " s3://" + b + "/" + (v.k || "") + (v.c !== "STANDARD" ? " --storage-class " + v.c : "")); drawConsole(); });
    } else if (cur === "props") {
      form(p, [["v", "Bucket Versioning", "select", B.versioning === "Disabled" ? ["Disabled", "Enabled"] : ["Enabled", "Suspended"], B.versioning]], "Save", function (v) { if (v.v !== "Disabled") run("aws s3api put-bucket-versioning --bucket " + b + " --versioning-configuration Status=" + v.v); drawConsole(); });
      el("p", "cap", "🌍 Static website hosting: " + (B.website ? '<b>enabled</b> → <code dir="ltr">http://' + esc(b) + ".s3-website-" + B.region + ".amazonaws.com</code>" : "disabled"), p);
      form(p, [["i", "Index document", "text", (B.website || {}).index || "index.html"], ["e", "Error document", "text", (B.website || {}).error || "error.html"]], "Enable hosting", function (v) { run("aws s3 website s3://" + b + " --index-document " + v.i + (v.e ? " --error-document " + v.e : "")); drawConsole(); });
      if (B.website) { var t = btn(p, "🌐 Open the site", "btn"); t.onclick = function () { var r = cli.run("curl http://" + b + ".s3-website-" + B.region + ".amazonaws.com/"); flash.className = "awsl-flash"; flash.innerHTML = '<pre dir="ltr">' + esc(r) + "</pre>"; }; }
      el("p", "cap", "🔔 Event notifications: " + (B.notif.length ? B.notif.map(function (n) { return esc(AWS.arr(n.events).join(",")) + " → " + esc(AWS.arnName(n.target)); }).join(" · ") : "None"), p);
      var dests = Object.keys(st.sns).map(function (k) { return [st.sns[k].arn, "SNS: " + k]; }).concat(Object.keys(st.sqs).map(function (k) { return [st.sqs[k].arn, "SQS: " + k]; }), Object.keys(st.lambda).map(function (k) { return ["arn:aws:lambda:" + st.region + ":" + AWS.ACCT + ":function:" + k, "Lambda: " + k]; }));
      form(p, [["e", "Event", "select", ["s3:ObjectCreated:*", "s3:ObjectRemoved:*"]], ["px", "Prefix", "text", ""], ["sx", "Suffix", "text", "", ".jpg"], ["d", "Destination", "select", dests]], "Add notification", function (v) { if (!v.d) return; var kind = /:sns:/.test(v.d) ? "TopicConfigurations" : /:sqs:/.test(v.d) ? "QueueConfigurations" : "LambdaFunctionConfigurations", ak = /:sns:/.test(v.d) ? "TopicArn" : /:sqs:/.test(v.d) ? "QueueArn" : "LambdaFunctionArn"; var cfg = {}; cfg[kind] = []; B.notif.forEach(function (n) { var k2 = /:sns:/.test(n.target) ? "TopicConfigurations" : /:sqs:/.test(n.target) ? "QueueConfigurations" : "LambdaFunctionConfigurations", a2 = /:sns:/.test(n.target) ? "TopicArn" : /:sqs:/.test(n.target) ? "QueueArn" : "LambdaFunctionArn"; var o = { Events: n.events }; o[a2] = n.target; (cfg[k2] = cfg[k2] || []).push(o); }); var o2 = { Events: [v.e] }; o2[ak] = v.d; var rules = []; if (v.px) rules.push({ Name: "prefix", Value: v.px }); if (v.sx) rules.push({ Name: "suffix", Value: v.sx }); if (rules.length) o2.Filter = { Key: { FilterRules: rules } }; cfg[kind].push(o2); st.fs["notif.json"] = JSON.stringify(cfg, null, 2); run("aws s3api put-bucket-notification-configuration --bucket " + b + " --notification-configuration file://notif.json"); drawConsole(); });
    } else if (cur === "perm") {
      var bp = B.bpa;
      form(p, [["a", "BlockPublicAcls", "check", bp.BlockPublicAcls], ["b", "IgnorePublicAcls", "check", bp.IgnorePublicAcls], ["c", "BlockPublicPolicy", "check", bp.BlockPublicPolicy], ["d", "RestrictPublicBuckets", "check", bp.RestrictPublicBuckets]], "Save Block Public Access", function (v) { run("aws s3api put-public-access-block --bucket " + b + " --public-access-block-configuration BlockPublicAcls=" + v.a + ",IgnorePublicAcls=" + v.b + ",BlockPublicPolicy=" + v.c + ",RestrictPublicBuckets=" + v.d); drawConsole(); });
      var tpl = JSON.stringify({ Version: "2012-10-17", Statement: [{ Sid: "PublicReadGetObject", Effect: "Allow", Principal: "*", Action: "s3:GetObject", Resource: "arn:aws:s3:::" + b + "/*" }] }, null, 2);
      form(p, [["d", "Bucket policy", "area", B.policy ? JSON.stringify(B.policy, null, 2) : tpl]], "Save policy", function (v) { st.fs["policy.json"] = v.d; run("aws s3api put-bucket-policy --bucket " + b + " --policy file://policy.json"); drawConsole(); });
      if (B.policy) { var d = btn(p, "🗑 Delete policy", "btn sm"); d.onclick = function () { run("aws s3api delete-bucket-policy --bucket " + b); drawConsole(); }; }
    } else {
      table(p, ["Database", "Prefix", "Transitions", "Expiration"], B.lifecycle.map(function (r) { return [esc(r.id), esc(r.prefix || "(all)"), r.transitions.map(function (t) { return t.days + "d → " + t.cls; }).join(" · "), r.expire ? r.expire + "d" : "—"]; }));
      form(p, [["id", "Rule name", "text", "archive-logs"], ["px", "Prefix", "text", "logs/"], ["d1", "After (days)", "num", "30"], ["c1", "Move to", "select", ["STANDARD_IA", "ONEZONE_IA", "INTELLIGENT_TIERING", "GLACIER_IR"]], ["d2", "Then after (days)", "num", "90"], ["c2", "Move to", "select", ["GLACIER", "DEEP_ARCHIVE", "GLACIER_IR"]], ["ex", "Delete after (days; empty = never)", "num", "365"]], "Add rule", function (v) {
        var rules = B.lifecycle.map(function (r) { return { ID: r.id, Status: "Enabled", Filter: { Prefix: r.prefix }, Transitions: r.transitions.map(function (t) { return { Days: t.days, StorageClass: t.cls }; }), Expiration: r.expire ? { Days: r.expire } : undefined }; });
        var tr = []; if (v.d1) tr.push({ Days: +v.d1, StorageClass: v.c1 }); if (v.d2) tr.push({ Days: +v.d2, StorageClass: v.c2 });
        rules.push({ ID: v.id || "rule", Status: "Enabled", Filter: { Prefix: v.px }, Transitions: tr, Expiration: v.ex ? { Days: +v.ex } : undefined });
        st.fs["lifecycle.json"] = JSON.stringify({ Rules: rules }, null, 2); run("aws s3api put-bucket-lifecycle-configuration --bucket " + b + " --lifecycle-configuration file://lifecycle.json"); drawConsole(); });
      el("p", "cap", "⏩ Advance the clock with +30d at the top and watch the storage class change.", p);
    }
  }
  /* ---- EC2 ---- */
  P.ec2 = function (pg) {
    AWS.tick(st, 0);
    var c = card(pg, "🖥 EC2 · Instances");
    var ids = Object.keys(st.ec2.instances).filter(function (k) { return st.ec2.instances[k].state !== "terminated" || st.now - st.ec2.instances[k].changed < 36e5; });
    table(c, ["Name", "Identification", "Type", "Case", "AZ", "Public IP", ""], ids.map(function (k) { var I = st.ec2.instances[k]; return [esc(I.name || "—"), '<code dir="ltr">' + I.id + "</code>", I.type, '<span class="st st-' + I.state + '">' + I.state + "</span>", I.az, I.publicIp || "—", I.state === "running" ? '<button type="button" class="btn sm" data-a="stop" data-i="' + I.id + '">⏹ Stop</button> <button type="button" class="btn sm" data-a="terminate" data-i="' + I.id + '">🗑 Terminate</button>' : I.state === "stopped" ? '<button type="button" class="btn sm" data-a="start" data-i="' + I.id + '">▶ Start</button> <button type="button" class="btn sm" data-a="terminate" data-i="' + I.id + '">🗑</button>' : ""]; }));
    c.querySelectorAll("button[data-a]").forEach(function (b) { b.onclick = function () { run("aws ec2 " + b.dataset.a + "-instances --instance-ids " + b.dataset.i); drawConsole(); }; });
    el("p", "cap", "The pending and stopping states take about 15 seconds: advance the clock ⏩ +1m.", c);
    var l = card(pg, "🚀 Launch instance");
    var sgs = Object.keys(st.ec2.sgs).map(function (k) { return [k, st.ec2.sgs[k].name + " (" + k + ")"]; });
    form(l, [["n", "Name", "text", "web-1"], ["a", "AMI", "select", AWS.AMIS.map(function (a) { return [a.id, a.name]; })], ["t", "Instance type", "select", Object.keys(AWS.PRICE.ec2).map(function (t) { return [t, t + " · " + AWS.PRICE.spec[t][0] + " vCPU · " + AWS.PRICE.spec[t][1] + " GiB · $" + AWS.PRICE.ec2[t] + "/h"]; }), "t3.micro"], ["k", "Key pair", "select", [""].concat(Object.keys(st.ec2.keys))], ["g", "Security group", "select", sgs], ["c", "Count", "num", "1"]], "Launch", function (v) { run("aws ec2 run-instances --image-id " + v.a + " --instance-type " + v.t + (v.k ? " --key-name " + v.k : "") + " --security-group-ids " + v.g + " --count " + (v.c || 1) + (v.n ? " --tag-specifications ResourceType=instance,Tags=[{Key=Name,Value=" + v.n + "}]" : "")); drawConsole(); });
    var k = card(pg, "🗝 Key pairs");
    table(k, ["Name", "Type", "Identification"], Object.keys(st.ec2.keys).map(function (n) { return [esc(n), st.ec2.keys[n].type, st.ec2.keys[n].id]; }));
    form(k, [["n", "Key name", "text", "", "my-key"]], "Create key pair", function (v) { if (v.n) run("aws ec2 create-key-pair --key-name " + v.n + " --query KeyMaterial --output text > " + v.n + ".pem"); drawConsole(); });
    var s = card(pg, "🛡 Security groups");
    table(s, ["The group", "Inbound rules"], Object.keys(st.ec2.sgs).map(function (x) { var G = st.ec2.sgs[x]; return [esc(G.name) + ' <code dir="ltr">' + G.id + "</code>", G.ingress.map(function (r) { return r.proto + "/" + r.port + " ← " + (r.cidr || r.sg); }).join(" · ") || "(none: all inbound traffic is denied)"]; }));
    form(s, [["n", "New group name", "text", "", "web-sg"], ["d", "Description", "text", "web servers"]], "Create security group", function (v) { if (v.n) run("aws ec2 create-security-group --group-name " + v.n + " --description " + q(v.d || v.n)); drawConsole(); });
    form(s, [["g", "The group", "select", sgs], ["p", "Port", "select", [["22", "22 SSH"], ["80", "80 HTTP"], ["443", "443 HTTPS"], ["3389", "3389 RDP"], ["3306", "3306 MySQL"]]], ["c", "Source CIDR", "text", "0.0.0.0/0"]], "Add inbound rule", function (v) { run("aws ec2 authorize-security-group-ingress --group-id " + v.g + " --protocol tcp --port " + v.p + " --cidr " + v.c); drawConsole(); });
    var vv = card(pg, "💽 Volumes (EBS) & Snapshots");
    table(vv, ["Volume", "Size", "Type", "AZ", "Case", ""], Object.keys(st.ec2.volumes).filter(function (x) { return st.ec2.volumes[x].state !== "deleted"; }).map(function (x) { var V = st.ec2.volumes[x]; return ['<code dir="ltr">' + V.id + "</code>", V.size + " GiB", V.type, V.az, V.state + (V.attached ? " → " + V.attached : ""), '<button type="button" class="btn sm" data-s="' + V.id + '">📸 Snapshot</button>']; }));
    vv.querySelectorAll("button[data-s]").forEach(function (b) { b.onclick = function () { run("aws ec2 create-snapshot --volume-id " + b.dataset.s + " --description backup"); drawConsole(); }; });
    el("p", "cap", "📸 " + Object.keys(st.ec2.snapshots).length + " snapshots", vv);
  };
  /* ---- Auto Scaling & ELB ---- */
  P.asg = function (pg) {
    AWS.tick(st, 0);
    var c = card(pg, "📈 Auto Scaling groups");
    Object.keys(st.asg).forEach(function (n) {
      var G = st.asg[n], live = Object.keys(st.ec2.instances).map(function (k) { return st.ec2.instances[k]; }).filter(function (I) { return I.asg === n && I.state !== "terminated"; });
      var box = el("div", "awsl-asg", "<b>" + esc(n) + "</b> · min " + G.min + " · desired <b>" + G.desired + "</b> · max " + G.max + (G.policy ? " · 🎯 CPU " + G.policy.target + "%" : ""), c);
      var row = el("div", "awsl-asgi", null, box);
      live.forEach(function (I) { var h = AWS.targetHealth(st, I), d = el("div", "awsl-inst st-" + I.state + (I.unhealthy ? " bad" : ""), "<b>" + I.az.slice(-1).toUpperCase() + "</b><small>" + I.id.slice(-6) + "</small><small>" + I.state + "</small><i style=\"height:" + I.cpu + '%"></i><small>CPU ' + I.cpu + "%</small><small>" + h + "</small>", row); if (I.state === "running" && !I.unhealthy) { var k = btn(d, "💥", "btn sm", "Make it fail"); k.onclick = function () { I.unhealthy = true; save(); hint("(simulated) instance " + I.id + " failed its health checks"); drawConsole(); }; } });
      var lr = el("label", "awsl-load", "Total load (sum of %CPU): <b>" + G.load + "</b> ", box), sl = el("input", null, null, lr); sl.type = "range"; sl.min = 10; sl.max = 600; sl.value = G.load; sl.onchange = function () { G.load = +sl.value; G.lastScale = 0; save(); AWS.asgReconcile(st, n); changed(); drawConsole(); };
      el("div", "cap", (G.activity.slice(-4).reverse().map(function (a) { return "• " + new Date(a[0]).toISOString().slice(11, 16) + " " + esc(a[1]); }).join("<br>")) || "", box);
      var f = el("div", "seg", null, box); [-1, 1].forEach(function (d) { var b = btn(f, d > 0 ? "+1 desired" : "−1 desired", "btn sm"); b.onclick = function () { run("aws autoscaling set-desired-capacity --auto-scaling-group-name " + n + " --desired-capacity " + (G.desired + d)); drawConsole(); }; });
      if (!G.policy) { var tp = btn(f, "🎯 Target tracking CPU 50%", "btn sm"); tp.onclick = function () { run("aws autoscaling put-scaling-policy --auto-scaling-group-name " + n + " --policy-name cpu50 --policy-type TargetTrackingScaling --target-tracking-configuration '{\"PredefinedMetricSpecification\":{\"PredefinedMetricType\":\"ASGAverageCPUUtilization\"},\"TargetValue\":50}'"); drawConsole(); }; }
    });
    var w = card(pg, "🧙 Create a balanced application: launch template + target group + ALB + ASG");
    var sgs = Object.keys(st.ec2.sgs).map(function (k) { return [k, st.ec2.sgs[k].name]; });
    form(w, [["n", "Application name", "text", "web"], ["t", "Instance type", "select", Object.keys(AWS.PRICE.ec2), "t3.micro"], ["g", "Security group", "select", sgs], ["min", "min", "num", "2"], ["d", "desired", "num", "2"], ["max", "max", "num", "6"], ["az", "Availability Zones", "select", [["2", "AZ a + b"], ["3", "AZ a + b + c"], ["1", "AZ a only (not recommended)"]]]], "Create", function (v) {
      st.fs["lt.json"] = JSON.stringify({ ImageId: AWS.AMIS[0].id, InstanceType: v.t, SecurityGroupIds: [v.g] });
      if (run("aws ec2 create-launch-template --launch-template-name " + v.n + "-lt --launch-template-data file://lt.json", true) == null) return;
      run("aws elbv2 create-target-group --name " + v.n + "-tg --protocol HTTP --port 80 --vpc-id vpc-0default --health-check-path /", true);
      var azs = "abc".slice(0, +v.az).split("");
      if (azs.length >= 2) run("aws elbv2 create-load-balancer --name " + v.n + "-alb --subnets " + azs.map(function (a) { return "subnet-" + a; }).join(" "), true);
      var tg = st.elb.tgs[v.n + "-tg"];
      if (st.elb.lbs[v.n + "-alb"]) run("aws elbv2 create-listener --load-balancer-arn " + st.elb.lbs[v.n + "-alb"].arn + " --protocol HTTP --port 80 --default-actions Type=forward,TargetGroupArn=" + tg.arn, true);
      run("aws autoscaling create-auto-scaling-group --auto-scaling-group-name " + v.n + "-asg --launch-template LaunchTemplateName=" + v.n + "-lt --min-size " + v.min + " --max-size " + v.max + " --desired-capacity " + v.d + " --availability-zones " + azs.map(function (a) { return st.region + a; }).join(",") + " --target-group-arns " + tg.arn);
      drawConsole(); });
    var lb = card(pg, "⚖ Load balancers & target groups");
    table(lb, ["Load balancer", "DNS", "Case"], Object.keys(st.elb.lbs).map(function (k) { var L2 = st.elb.lbs[k]; return [esc(k), '<code dir="ltr">' + L2.dns + "</code>", st.now - L2.created > 60000 ? "active" : "provisioning"]; }));
    table(lb, ["Target group", "Targets and their health"], Object.keys(st.elb.tgs).map(function (k) { var TG = st.elb.tgs[k]; return [esc(k), TG.targets.map(function (id) { var h = AWS.targetHealth(st, st.ec2.instances[id]); return '<span class="tag ' + (h === "healthy" ? "ok" : h === "unhealthy" ? "warn" : "") + '">' + id.slice(-6) + " " + h + "</span>"; }).join(" ") || "—"]; }));
  };
  /* ---- Lambda ---- */
  var DEFCODE = "exports.handler = async (event) => {\n  console.log('event:', JSON.stringify(event));\n  return { statusCode: 200, body: 'Hello from Lambda!' };\n};";
  P.lambda = function (pg) {
    if (sub && st.lambda[sub]) return lambdaFn(pg, sub);
    var c = card(pg, "λ AWS Lambda · Functions");
    table(c, ["Function", "Runtime", "Memory", "Timeout", "Invocations"], Object.keys(st.lambda).map(function (k) { var F = st.lambda[k]; return ['<a href="javascript:void 0" data-f="' + esc(k) + '">' + esc(k) + "</a>", F.runtime, F.memory + " MB", F.timeout + " s", F.invocations]; }));
    c.querySelectorAll("a[data-f]").forEach(function (a) { a.onclick = function () { sub = a.dataset.f; drawConsole(); }; });
    var roles = Object.keys(st.iam.roles);
    form(c, [["n", "Function name", "text", "", "hello"], ["r", "The execution role", "select", roles.length ? roles : [["", "(create a role that trusts lambda.amazonaws.com in IAM)"]]], ["m", "Memory MB", "select", ["128", "256", "512", "1024"]], ["t", "Timeout (seconds)", "num", "3"], ["code", "index.js", "area", DEFCODE]], "Create function", function (v) { if (!v.n) return; st.fs["index.js"] = v.code; cli.run("zip function.zip index.js"); if (run("aws lambda create-function --function-name " + v.n + " --runtime nodejs20.x --role arn:aws:iam::" + AWS.ACCT + ":role/" + v.r + " --handler index.handler --memory-size " + v.m + " --timeout " + (v.t || 3) + " --zip-file fileb://function.zip") != null) sub = v.n; drawConsole(); });
  };
  function lambdaFn(pg, n) {
    var F = st.lambda[n], c = card(pg); back(c); el("h4", null, "λ " + esc(n) + ' <small class="cap">' + F.runtime + " · " + F.memory + " MB · role " + esc(F.role) + "</small>", c);
    var ta = el("textarea", "awsl-ta", null, c); ta.dir = "ltr"; ta.spellcheck = false; ta.value = F.code;
    var r = el("div", "seg", null, c), dep = btn(r, "🚀 Deploy", "btn primary");
    dep.onclick = function () { st.fs["index.js"] = ta.value; cli.run("zip function.zip index.js"); run("aws lambda update-function-code --function-name " + n + " --zip-file fileb://function.zip"); };
    var ev = el("textarea", "awsl-ta sm", null, c); ev.dir = "ltr"; ev.value = host._lev || '{\n  "name": "Fadi"\n}';
    var tb = btn(r, "🧪 Test", "btn"), out = el("pre", "awsl-res", null, c); out.dir = "ltr";
    tb.onclick = function () { host._lev = ev.value; st.fs["event.json"] = ev.value; var p = run("aws lambda invoke --function-name " + n + " --payload file://event.json --cli-binary-format raw-in-base64-out response.json", true); Promise.resolve(p).then(function () { var G = st.logs["/aws/lambda/" + n]; out.textContent = "Response:\n" + (st.fs["response.json"] || "") + "\n\nLogs:\n" + (G ? G.events.slice(-6).map(function (e) { return e.m; }).join("\n") : ""); }); };
    var trig = [];
    Object.keys(st.sns).forEach(function (k) { st.sns[k].subs.forEach(function (s) { if (s.proto === "lambda" && AWS.arnName(s.endpoint) === n) trig.push("📣 SNS " + k); }); });
    Object.keys(st.s3).forEach(function (k) { st.s3[k].notif.forEach(function (x) { if (AWS.arnName(x.target) === n) trig.push("🪣 S3 " + k); }); });
    Object.keys(st.events.rules).forEach(function (k) { st.events.rules[k].targets.forEach(function (t) { if (AWS.arnName(t.arn) === n) trig.push("⚡ EventBridge " + k); }); });
    el("p", "cap", "Triggers: " + (trig.join(" · ") || "None"), c);
  }
  /* ---- SNS ---- */
  P.sns = function (pg) {
    if (sub && st.sns[sub]) return snsTopic(pg, sub);
    var c = card(pg, "📣 Amazon SNS · Topics");
    table(c, ["Topic", "Type", "Subscriptions", "Messages published"], Object.keys(st.sns).map(function (k) { var T2 = st.sns[k]; return ['<a href="javascript:void 0" data-t="' + esc(k) + '">' + esc(k) + "</a>", T2.fifo ? "FIFO" : "Standard", T2.subs.length, T2.published || 0]; }));
    c.querySelectorAll("a[data-t]").forEach(function (a) { a.onclick = function () { sub = a.dataset.t; drawConsole(); }; });
    form(c, [["n", "Topic name", "text", "", "alerts"], ["f", "FIFO (strict ordering; the name ends in .fifo)", "check", false]], "Create topic", function (v) { if (!v.n) return; if (run("aws sns create-topic --name " + v.n + (v.f ? " --attributes FifoTopic=true" : "")) != null) sub = v.n; drawConsole(); });
  };
  function snsTopic(pg, n) {
    var T2 = st.sns[n], c = card(pg); back(c); el("h4", null, "📣 " + esc(n) + ' <code dir="ltr" class="cap">' + T2.arn + "</code>", c);
    table(c, ["Protocol", "Destination", "Case", "Filter policy"], T2.subs.map(function (s) { return [s.proto, esc(s.endpoint), s.status === "Confirmed" ? '<span class="tag ok">Confirmed</span>' : '<span class="tag warn">PendingConfirmation</span>', s.filter ? '<code dir="ltr">' + esc(JSON.stringify(s.filter)) + "</code>" : "—"]; }));
    var eps = Object.keys(st.sqs).map(function (k) { return ["sqs|" + st.sqs[k].arn, "SQS: " + k]; }).concat(Object.keys(st.lambda).map(function (k) { return ["lambda|arn:aws:lambda:" + st.region + ":" + AWS.ACCT + ":function:" + k, "Lambda: " + k]; }));
    form(c, [["p", "Protocol", "select", ["email", "sms", "sqs", "lambda", "https"]], ["e", "Endpoint (email / number / URL)", "text", "", "fadi@example.com"], ["t", "Or pick SQS / Lambda", "select", [["", "—"]].concat(eps)], ["f", "Filter policy (optional)", "text", "", '{"severity":["critical"]}']], "Create subscription", function (v) { var ep = v.e; if ((v.p === "sqs" || v.p === "lambda") && v.t) ep = v.t.split("|")[1]; if (!ep) return; if (v.f) st.fs["filter.json"] = v.f; run("aws sns subscribe --topic-arn " + T2.arn + " --protocol " + v.p + " --notification-endpoint " + ep + (v.f ? " --attributes '" + JSON.stringify({ FilterPolicy: v.f }) + "'" : "")); drawConsole(); });
    var pc = card(pg, "✉ Publish message");
    form(pc, [["s", "Subject", "text", "Alert"], ["m", "Message", "area", "Server web-1: CPU usage at 95%"], ["ak", "Message attribute (name)", "text", "", "severity"], ["av", "Its value", "text", "", "critical"]], "Publish", function (v) { var at = v.ak ? " --message-attributes '" + JSON.stringify((function () { var o = {}; o[v.ak] = { DataType: "String", StringValue: v.av }; return o; })()) + "'" : ""; run("aws sns publish --topic-arn " + T2.arn + " --subject " + q(v.s) + " --message " + q(v.m) + at + (T2.fifo ? " --message-group-id g1" : "")); drawConsole(); });
  }
  /* ---- SQS ---- */
  P.sqs = function (pg) {
    if (sub && st.sqs[sub]) return sqsQueue(pg, sub);
    var c = card(pg, "📨 Amazon SQS · Queues");
    table(c, ["Queue", "Type", "Available", "In flight", "Visibility", "DLQ"], Object.keys(st.sqs).map(function (k) { var Q = st.sqs[k], vis = Q.msgs.filter(function (m) { return m.visibleAt <= st.now; }).length; return ['<a href="javascript:void 0" data-q="' + esc(k) + '">' + esc(k) + "</a>", Q.fifo ? "FIFO" : "Standard", vis, Q.msgs.length - vis, Q.vis + "s", Q.redrive ? AWS.arnName(Q.redrive.deadLetterTargetArn) + " ×" + Q.redrive.maxReceiveCount : "—"]; }));
    c.querySelectorAll("a[data-q]").forEach(function (a) { a.onclick = function () { sub = a.dataset.q; drawConsole(); }; });
    form(c, [["n", "Queue name", "text", "", "orders"], ["f", "FIFO", "check", false], ["v", "Visibility timeout (s)", "num", "30"], ["d", "Dead-letter queue", "select", [""].concat(Object.keys(st.sqs))], ["m", "maxReceiveCount", "num", "3"]], "Create queue", function (v) { if (!v.n) return; var at = { VisibilityTimeout: String(v.v || 30) }; if (v.f) at.FifoQueue = "true"; if (v.d) at.RedrivePolicy = JSON.stringify({ deadLetterTargetArn: st.sqs[v.d].arn, maxReceiveCount: +(v.m || 3) }); st.fs["queue-attrs.json"] = JSON.stringify(at); if (run("aws sqs create-queue --queue-name " + v.n + (v.f && !/\.fifo$/.test(v.n) ? ".fifo" : "") + " --attributes file://queue-attrs.json") != null) sub = v.n + (v.f && !/\.fifo$/.test(v.n) ? ".fifo" : ""); drawConsole(); });
  };
  function sqsQueue(pg, n) {
    var Q = st.sqs[n], c = card(pg); back(c); el("h4", null, "📨 " + esc(n) + ' <code dir="ltr" class="cap">' + Q.url + "</code>", c);
    table(c, ["MessageId", "Body", "Receive count", "Case"], Q.msgs.map(function (m) { return ['<code dir="ltr">' + m.id.slice(0, 8) + "</code>", '<code dir="ltr">' + esc(String(m.body).slice(0, 80)) + "</code>", m.recv, m.visibleAt > st.now ? "🙈 hidden " + Math.ceil((m.visibleAt - st.now) / 1000) + "s" : "👁 available"]; }));
    form(c, [["b", "Message body", "area", '{"orderId": 1001, "total": 25}'], ["g", Q.fifo ? "MessageGroupId" : "Delay (s)", "text", Q.fifo ? "customer-1" : "0"]], "Send message", function (v) { st.fs["msg.json"] = v.b; run("aws sqs send-message --queue-url " + Q.url + " --message-body file://msg.json" + (Q.fifo ? " --message-group-id " + (v.g || "g1") : (+v.g ? " --delay-seconds " + v.g : ""))); drawConsole(); });
    var r = el("div", "seg", null, c), pl = btn(r, "📥 Poll for messages", "btn primary"), res = el("div", null, null, c);
    pl.onclick = function () { var o = run("aws sqs receive-message --queue-url " + Q.url + " --max-number-of-messages 10"); var got = o ? JSON.parse(o).Messages : []; drawConsole(); setTimeout(function () { var area = page.querySelector(".awsl-polled") || el("div", "awsl-polled", null, page); area.innerHTML = got.length ? "<b>Received " + got.length + " message(s) (now hidden from others for " + Q.vis + " s):</b>" : "No messages available"; got.forEach(function (m) { var d = el("div", "awsl-msg", '<code dir="ltr">' + esc(m.Body).slice(0, 200) + "</code> <small>receive #" + m.Attributes.ApproximateReceiveCount + "</small>", area), x = btn(d, "✓ Delete (processed)", "btn sm"); x.onclick = function () { run("aws sqs delete-message --queue-url " + Q.url + " --receipt-handle " + m.ReceiptHandle); d.remove(); drawConsole(); }; }); }, 0); };
    var pg2 = btn(r, "🧹 Purge", "btn sm"); pg2.onclick = function () { run("aws sqs purge-queue --queue-url " + Q.url); drawConsole(); };
  }
  /* ---- EventBridge ---- */
  var PATS = { "EC2 state change": '{\n  "source": ["aws.ec2"],\n  "detail-type": ["EC2 Instance State-change Notification"],\n  "detail": { "state": ["stopped", "terminated"] }\n}', "New S3 object": '{\n  "source": ["aws.s3"],\n  "detail-type": ["Object Created"]\n}', "Custom event": '{\n  "source": ["com.fadi.orders"],\n  "detail-type": ["OrderPlaced"],\n  "detail": { "total": [{ "numeric": [">", 100] }] }\n}' };
  P.events = function (pg) {
    var c = card(pg, "⚡ Amazon EventBridge · Rules (default bus)");
    table(c, ["Database", "Pattern / schedule", "Targets", "Times fired"], Object.keys(st.events.rules).map(function (k) { var R = st.events.rules[k]; return [esc(k) + (R.state === "DISABLED" ? " (disabled)" : ""), '<code dir="ltr">' + esc(R.schedule || JSON.stringify(R.pattern)).slice(0, 120) + "</code>", R.targets.map(function (t) { return esc(AWS.arnName(t.arn)); }).join(", "), R.fired || 0]; }));
    var tg = Object.keys(st.sns).map(function (k) { return [st.sns[k].arn, "SNS: " + k]; }).concat(Object.keys(st.sqs).map(function (k) { return [st.sqs[k].arn, "SQS: " + k]; }), Object.keys(st.lambda).map(function (k) { return ["arn:aws:lambda:" + st.region + ":" + AWS.ACCT + ":function:" + k, "Lambda: " + k]; }));
    form(c, [["n", "Rule name", "text", "", "ec2-stopped"], ["m", "Type", "select", [["p", "Event pattern"], ["s", "Schedule"]]], ["pp", "A template", "select", Object.keys(PATS)], ["pat", "Pattern JSON (empty = the template)", "area", ""], ["sch", "Schedule", "select", ["rate(5 minutes)", "rate(1 hour)", "rate(1 day)", "cron(0 6 * * ? *)"]], ["t", "Goal", "select", tg]], "Create rule", function (v) { if (!v.n || !v.t) return; if (v.m === "p") { st.fs["pattern.json"] = v.pat || PATS[v.pp]; if (run("aws events put-rule --name " + v.n + " --event-pattern file://pattern.json") == null) return; } else if (run("aws events put-rule --name " + v.n + " --schedule-expression " + q(v.sch)) == null) return; run("aws events put-targets --rule " + v.n + " --targets Id=1,Arn=" + v.t); drawConsole(); });
    var e = card(pg, "🧪 Send a custom event (PutEvents)");
    form(e, [["s", "Source", "text", "com.fadi.orders"], ["d", "Detail type", "text", "OrderPlaced"], ["j", "Detail JSON", "area", '{ "orderId": 77, "total": 140 }']], "Put event", function (v) { st.fs["entries.json"] = JSON.stringify([{ Source: v.s, DetailType: v.d, Detail: v.j }]); run("aws events put-events --entries file://entries.json"); drawConsole(); });
  };
  /* ---- Billing ---- */
  P.billing = function (pg) {
    var C = AWS.costs(st), c = card(pg, "💲 Billing and Cost Management");
    el("p", "cap", "Estimated cost since " + new Date(st.start).toISOString().slice(0, 10) + " (" + Math.round(C.hours) + " hours). Prices are approximate for us-east-1 and exclude the free tier.", c);
    table(c, ["Service", "Cost"], C.lines.map(function (l) { return [esc(l[0]), money(l[1])]; }).concat([["<b>Total</b>", "<b>" + money(C.total) + "</b>"]]));
    var month = C.hours ? C.total / C.hours * 730 : 0; el("p", null, "📈 Projected for a full month with the same resources: <b>" + money(month) + "</b>", c);
    var b = card(pg, "🎯 Budgets");
    table(b, ["Budget", "Limit", "Alerts"], Object.keys(st.budgets).map(function (k) { var B = st.budgets[k]; return [esc(k), money(B.limit), (B.alerts || []).map(function (a) { return a.pct + "% → " + esc(a.email) + (a.sent ? " ✉" : ""); }).join(" · ")]; }));
    form(b, [["n", "Budget name", "text", "monthly-limit"], ["l", "Monthly limit $", "num", "10"], ["p", "Alert me at %", "num", "80"], ["e", "The email", "text", "fadi@example.com"]], "Create budget", function (v) { st.fs["budget.json"] = JSON.stringify({ BudgetName: v.n, BudgetLimit: { Amount: v.l, Unit: "USD" }, TimeUnit: "MONTHLY", BudgetType: "COST" }); st.fs["notify.json"] = JSON.stringify([{ Notification: { NotificationType: "ACTUAL", ComparisonOperator: "GREATER_THAN", Threshold: +v.p }, Subscribers: [{ SubscriptionType: "EMAIL", Address: v.e }] }]); run("aws budgets create-budget --account-id " + AWS.ACCT + " --budget file://budget.json --notifications-with-subscribers file://notify.json"); drawConsole(); });
  };
  P.trail = function (pg) {
    var c = card(pg, "🧾 CloudTrail · Event history (last 40)");
    table(c, ["Time", "User", "Event", "Resource", "The result"], st.trail.slice(-40).reverse().map(function (e) { return [AWS.iso(e.t).slice(11, 19), esc(e.who), '<code dir="ltr">' + esc(e.a) + "</code>", '<code dir="ltr">' + esc(String(e.r).slice(0, 60)) + "</code>", e.ok ? "✓" : '<span class="tag warn">AccessDenied</span>']; }));
  };
  drawTop(); drawTabs(); drawBody(); drawTasks();
};

/* ===================================================================== IAM policy evaluation lab */
L.iamlab = function (host) {
  U.lab(host, "IAM policy evaluator: is the request allowed?");
  el("p", "note", "Write a policy (or pick a template), then set the request: the action, resource and context. The evaluator applies AWS's rule: <b>an explicit Deny always wins</b>, then <b>Allow</b>, otherwise an implicit deny.", host);
  var TPL = {
    "Read one bucket": { Version: "2012-10-17", Statement: [{ Sid: "ReadReports", Effect: "Allow", Action: ["s3:GetObject", "s3:ListBucket"], Resource: ["arn:aws:s3:::reports", "arn:aws:s3:::reports/*"] }] },
    "All of S3 except deletes": { Version: "2012-10-17", Statement: [{ Sid: "S3All", Effect: "Allow", Action: "s3:*", Resource: "*" }, { Sid: "NoDelete", Effect: "Deny", Action: ["s3:DeleteObject", "s3:DeleteBucket"], Resource: "*" }] },
    "From the office network only": { Version: "2012-10-17", Statement: [{ Sid: "OfficeOnly", Effect: "Allow", Action: "ec2:*", Resource: "*", Condition: { IpAddress: { "aws:SourceIp": "203.0.113.0/24" } } }] },
    "Requires MFA": { Version: "2012-10-17", Statement: [{ Sid: "AllowWithMFA", Effect: "Allow", Action: "ec2:TerminateInstances", Resource: "*", Condition: { Bool: { "aws:MultiFactorAuthPresent": "true" } } }] },
    "One Region": { Version: "2012-10-17", Statement: [{ Sid: "AllowAll", Effect: "Allow", Action: "*", Resource: "*" }, { Sid: "DenyOtherRegions", Effect: "Deny", NotAction: ["iam:*", "sts:*"], Resource: "*", Condition: { StringNotEquals: { "aws:RequestedRegion": ["eu-central-1"] } } }] }
  };
  var S = { allow: 0, edeny: 0, ideny: 0, cond: 0 };
  var top = el("div", "seg", null, host); Object.keys(TPL).forEach(function (k) { var b = btn(top, k, "btn sm"); b.onclick = function () { ta.value = JSON.stringify(TPL[k], null, 2); go(); }; });
  var grid = el("div", "iaml-grid", null, host), ta = el("textarea", "awsl-ta", null, grid); ta.dir = "ltr"; ta.spellcheck = false; ta.value = JSON.stringify(TPL["Read one bucket"], null, 2);
  var rq = el("div", "awsl-form", null, grid);
  function inp(lbl, v, list) { var r = el("label", null, "<span>" + lbl + "</span>", rq), i = el(list ? "select" : "input", null, list ? opts(list, v) : null, r); if (!list) i.value = v; i.dir = "ltr"; i.oninput = i.onchange = go; return i; }
  var A = inp("Action", "s3:GetObject"), R = inp("Resource", "arn:aws:s3:::reports/2026/q1.pdf"), IP = inp("aws:SourceIp", "203.0.113.25"), MFA = inp("aws:MultiFactorAuthPresent", "false", ["false", "true"]), REG = inp("aws:RequestedRegion", "us-east-1", ["us-east-1", "eu-central-1", "me-south-1"]);
  var quick = el("div", "seg", null, rq); [["s3:GetObject", "arn:aws:s3:::reports/2026/q1.pdf"], ["s3:DeleteObject", "arn:aws:s3:::reports/old.pdf"], ["s3:PutObject", "arn:aws:s3:::reports/new.pdf"], ["ec2:TerminateInstances", "arn:aws:ec2:us-east-1:123456789012:instance/i-0abc"], ["ec2:RunInstances", "*"], ["iam:CreateUser", "*"]].forEach(function (x) { var b = btn(quick, x[0], "btn sm"); b.onclick = function () { A.value = x[0]; R.value = x[1]; go(); }; });
  var out = el("div", "iaml-out", null, host);
  function go() {
    var doc; try { doc = JSON.parse(ta.value); } catch (e) { out.className = "iaml-out bad"; out.innerHTML = "⚠ Invalid JSON: " + esc(e.message); return; }
    var stm = AWS.arr(doc.Statement), ctx = { "aws:SourceIp": IP.value, "aws:MultiFactorAuthPresent": MFA.value === "true", "aws:RequestedRegion": REG.value };
    var r = AWS.evaluate([["policy", stm]], A.value.trim(), R.value.trim(), ctx);
    var trace = stm.map(function (s, i) { var m = AWS.evaluate([["x", [s]]], A.value.trim(), R.value.trim(), ctx).decision !== "ImplicitDeny", noCond = s.Condition ? AWS.evaluate([["x", [Object.assign({}, s, { Condition: undefined })]]], A.value.trim(), R.value.trim(), ctx).decision !== "ImplicitDeny" : m; return "<li class=\"" + (m ? (s.Effect === "Deny" ? "d" : "a") : "") + "\"><b>" + esc(s.Sid || "#" + (i + 1)) + "</b> " + s.Effect + " · " + (m ? "✓ matches" : (noCond && !m ? "✗ doesn't match: the Condition wasn't met" : "✗ doesn't match: different action or resource")) + "</li>"; }).join("");
    var cls = r.decision === "Allow" ? "ok" : "bad", msg = r.decision === "Allow" ? "✅ Allowed" : r.decision === "ExplicitDeny" ? "⛔ Explicit Deny: overrides any Allow" : "🚫 Implicit deny: no statement allows it";
    out.className = "iaml-out " + cls; out.innerHTML = "<b>" + msg + "</b><ol>" + trace + "</ol>";
    if (r.decision === "Allow") S.allow = 1; else if (r.decision === "ExplicitDeny") S.edeny = 1; else S.ideny = 1;
    if (stm.some(function (s) { return s.Condition; }) && r.decision !== "Allow" && stm.some(function (s) { return s.Condition && AWS.evaluate([["x", [Object.assign({}, s, { Condition: undefined })]]], A.value.trim(), R.value.trim(), ctx).decision !== "ImplicitDeny"; })) S.cond = 1;
    U.emit("iamlab", S);
  }
  ta.oninput = go; go();
};

/* ===================================================================== architecture builder */
var COMP = {
  users: ["👥", "The users", "edge"], r53: ["🧭", "Route 53", "edge"], cf: ["🌐", "CloudFront", "edge"], waf: ["🧱", "AWS WAF", "edge"],
  igw: ["🚪", "Internet Gateway", "vpc"], alb: ["⚖", "ALB", "pub"], nat: ["↗", "NAT Gateway", "pub"], ec2: ["🖥", "EC2", "any"], asg: ["📈", "Auto Scaling", "any"], rds: ["🗄", "RDS", "priv"], rdss: ["🗄", "RDS standby", "priv"], cache: ["⚡", "ElastiCache", "priv"],
  s3: ["🪣", "S3", "reg"], sns: ["📣", "SNS", "reg"], sqs: ["📨", "SQS", "reg"], lambda: ["λ", "Lambda", "reg"], apigw: ["🔌", "API Gateway", "reg"], ddb: ["🧮", "DynamoDB", "reg"], eb: ["⚡", "EventBridge", "reg"], cw: ["📊", "CloudWatch", "reg"], vpce: ["🔌", "VPC endpoint", "any"], rdsr: ["🗄", "RDS read replica", "priv"], aurora: ["🗄", "Aurora", "priv"], tgw: ["🔀", "Transit Gateway", "vpc"], vpn: ["🔐", "VPN / Direct Connect", "edge"], onprem: ["🏢", "On-premises data center", "edge"], kms: ["🗝", "KMS", "reg"], sm: ["🔒", "Secrets Manager", "reg"], ga: ["🛰", "Global Accelerator", "edge"], s3b: ["🪣", "S3 (second Region)", "reg"]
};
var ZONES = [["edge", "🌍 Internet and edge (global)"], ["reg", "☁ Regional services (outside the VPC)"], ["vpc", "🏠 VPC"], ["pub-a", "Public subnet · AZ a"], ["pub-b", "Public subnet · AZ b"], ["priv-a", "Private subnet · AZ a"], ["priv-b", "Private subnet · AZ b"]];
L.archlab = function (host) {
  var key = host.dataset.sc, X = (AWS.ARCH || {})[key]; if (!X) { host.textContent = "scenario? " + key; return; }
  U.lab(host, X.title); host.classList.add("arch");
  el("p", "note", X.brief, host);
  var SK = "archlab:" + key, M = ls(SK) || { items: [], edges: [] }, pick = null, linkFrom = null, S = { all: 0, n: 0 };
  var pal = el("div", "arch-pal", null, host); (X.palette || Object.keys(COMP)).forEach(function (k) { var b = btn(pal, COMP[k][0] + " " + COMP[k][1], "btn sm"); b.dataset.k = k; b.onclick = function () { pick = pick === k ? null : k; linkFrom = null; drawPal(); info.textContent = pick ? "Click the right zone to place " + COMP[k][1] : ""; }; });
  var tools = el("div", "seg", null, host), lk = btn(tools, "🔗 Connect two items", "btn sm"), rm = btn(tools, "🗑 Delete an item", "btn sm"), clr = btn(tools, "↺ Empty board", "btn sm"), mode = null;
  lk.onclick = function () { mode = mode === "link" ? null : "link"; pick = null; linkFrom = null; drawPal(); info.textContent = mode ? "Click the source, then the destination (the direction the request or message flows)" : ""; };
  rm.onclick = function () { mode = mode === "del" ? null : "del"; pick = null; drawPal(); info.textContent = mode ? "Click an item to delete it" : ""; };
  clr.onclick = function () { M = { items: [], edges: [] }; save(); draw(); };
  var info = el("div", "cap arch-info", "", host), board = el("div", "arch-board", null, host), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), res = el("div", "awsl-tasks", null, host);
  svg.setAttribute("class", "arch-svg"); board.appendChild(svg);
  var Z = {}; ZONES.forEach(function (z) { var d = el("div", "arch-z z-" + z[0], "<small>" + z[1] + "</small>", board); d.onclick = function (e) { if (e.target !== d && e.target.tagName !== "SMALL") return; if (pick) { M.items.push({ t: pick, z: z[0] }); pick = null; drawPal(); info.textContent = ""; save(); draw(); } }; Z[z[0]] = el("div", "arch-items", null, d); });
  function save() { ls(SK, M); }
  function drawPal() { pal.querySelectorAll("button").forEach(function (b) { b.classList.toggle("primary", b.dataset.k === pick); }); lk.classList.toggle("primary", mode === "link"); rm.classList.toggle("primary", mode === "del"); board.classList.toggle("placing", !!pick); }
  function draw() {
    Object.keys(Z).forEach(function (k) { Z[k].innerHTML = ""; });
    M.items.forEach(function (it, i) { var C = COMP[it.t], d = el("div", "arch-it" + (linkFrom === i ? " sel" : ""), "<b>" + C[0] + "</b><span>" + C[1] + "</span>", Z[it.z]); d.dataset.i = i; d.onclick = function (e) { e.stopPropagation(); if (mode === "del") { M.items.splice(i, 1); M.edges = M.edges.filter(function (x) { return x[0] !== i && x[1] !== i; }).map(function (x) { return [x[0] > i ? x[0] - 1 : x[0], x[1] > i ? x[1] - 1 : x[1]]; }); save(); draw(); return; } if (mode === "link") { if (linkFrom == null) { linkFrom = i; draw(); } else { if (linkFrom !== i && !M.edges.some(function (x) { return x[0] === linkFrom && x[1] === i; })) M.edges.push([linkFrom, i]); linkFrom = null; save(); draw(); } } }; });
    requestAnimationFrame(lines); check();
  }
  function lines() {
    var br = board.getBoundingClientRect(); svg.setAttribute("width", br.width); svg.setAttribute("height", br.height); svg.innerHTML = '<defs><marker id="ah-' + key + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#f59e0b"/></marker></defs>';
    M.edges.forEach(function (e) { var a = board.querySelector('.arch-it[data-i="' + e[0] + '"]'), b = board.querySelector('.arch-it[data-i="' + e[1] + '"]'); if (!a || !b) return; var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); var x1 = ra.left + ra.width / 2 - br.left, y1 = ra.top + ra.height / 2 - br.top, x2 = rb.left + rb.width / 2 - br.left, y2 = rb.top + rb.height / 2 - br.top, dx = x2 - x1, dy = y2 - y1, L2 = Math.sqrt(dx * dx + dy * dy) || 1, sh = Math.min(30, L2 / 2 - 5); var p = document.createElementNS("http://www.w3.org/2000/svg", "line"); p.setAttribute("x1", x1 + dx / L2 * sh); p.setAttribute("y1", y1 + dy / L2 * sh); p.setAttribute("x2", x2 - dx / L2 * sh); p.setAttribute("y2", y2 - dy / L2 * sh); p.setAttribute("marker-end", "url(#ah-" + key + ")"); svg.appendChild(p); });
  }
  function check() {
    var G = { items: M.items, edges: M.edges, has: function (t, z) { return M.items.some(function (x) { return x.t === t && (!z || x.z === z || x.z.indexOf(z + "-") === 0); }); }, count: function (t, z) { return M.items.filter(function (x) { return x.t === t && (!z || x.z === z || x.z.indexOf(z) === 0); }).length; }, link: function (a, b, n) { return M.edges.filter(function (e) { return M.items[e[0]] && M.items[e[1]] && M.items[e[0]].t === a && M.items[e[1]].t === b; }).length >= (n || 1); }, out: function (a, b) { var c = {}; M.edges.forEach(function (e) { if (M.items[e[0]].t === a && M.items[e[1]].t === b) c[e[0]] = (c[e[0]] || 0) + 1; }); return Math.max.apply(null, [0].concat(Object.keys(c).map(function (k) { return c[k]; }))); } };
    var ok = 0; res.innerHTML = "<b>Design conditions:</b><ol>" + X.checks.map(function (c) { var r = false; try { r = !!c[1](G); } catch (e) { } if (r) ok++; return "<li" + (r ? ' class="ok"' : "") + ">" + (r ? "✓ " : "") + c[0] + "</li>"; }).join("") + "</ol>";
    S.n = ok; if (ok === X.checks.length) { S.all = 1; res.innerHTML += '<div class="ck ok"><b>🎉 Correct design!</b>' + (X.done || "") + "</div>"; }
    U.emit("archlab", S);
  }
  addEventListener("resize", function () { requestAnimationFrame(lines); });
  draw();
};
})();
