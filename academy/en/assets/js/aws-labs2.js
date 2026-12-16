/* The Academy: AWS track labs, phase 2+: VPC reachability, Route 53 routing, DynamoDB access patterns. */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U, AWS = window.AWS = window.AWS || {};
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function chk(p, label, on, cb) { var l = el("label", "vl-chk", null, p), i = el("input", null, null, l); i.type = "checkbox"; i.checked = !!on; el("span", null, label, l); i.onchange = function () { cb(i.checked); }; return i; }
function sel(p, label, list, v, cb) { var l = el("label", "vl-sel", "<span>" + label + "</span>", p), s = el("select", null, list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? " selected" : "") + ">" + x[1] + "</option>"; }).join(""), l); s.onchange = function () { cb(s.value); }; return s; }

/* ============================================================ VPC reachability lab */
L.vpclab = function (host) {
  U.lab(host, "Network lab: who can reach whom inside the VPC?");
  el("p", "note", "Configure the VPC components, then test connections. Each test walks the path step by step: Internet Gateway, route tables, Network ACL (stateless), Security group (stateful), and NAT.", host);
  var C = { igw: false, rtPub: "local", rtPriv: "local", nat: false, webSub: "priv", webPub: false, sg80: false, sg22: "none", dbSg: "none", nacl: false, naclEph: false, endpoint: false };
  var S = { t0: 0, t1: 0, t2: 0, t3: 0, t4: 0, all: 0 };
  var g = el("div", "vl-grid", null, host), cfg = el("div", "vl-cfg", null, g), pic = el("div", "vl-pic", null, g);
  var b1 = el("div", "vl-box", "<b>🌐 VPC 10.0.0.0/16</b>", cfg);
  chk(b1, "Internet Gateway attached to the VPC", C.igw, function (v) { C.igw = v; draw(); });
  chk(b1, "NAT Gateway in the public subnet (with an Elastic IP)", C.nat, function (v) { C.nat = v; draw(); });
  chk(b1, "VPC Gateway endpoint for S3", C.endpoint, function (v) { C.endpoint = v; draw(); });
  var b2 = el("div", "vl-box", "<b>🗺 Route tables</b>", cfg);
  sel(b2, "Public RT · 0.0.0.0/0 ←", [["local", "(nothing: local only)"], ["igw", "igw-…"], ["nat", "nat-…"]], C.rtPub, function (v) { C.rtPub = v; draw(); });
  sel(b2, "Private RT · 0.0.0.0/0 ←", [["local", "(nothing: local only)"], ["igw", "igw-…"], ["nat", "nat-…"]], C.rtPriv, function (v) { C.rtPriv = v; draw(); });
  var b3 = el("div", "vl-box", "<b>🖥 The web server</b>", cfg);
  sel(b3, "The subnet", [["pub", "Public 10.0.1.0/24"], ["priv", "Private 10.0.2.0/24"]], C.webSub, function (v) { C.webSub = v; draw(); });
  chk(b3, "Public IP address", C.webPub, function (v) { C.webPub = v; draw(); });
  chk(b3, "web-sg: 80 from 0.0.0.0/0", C.sg80, function (v) { C.sg80 = v; draw(); });
  sel(b3, "web-sg: 22 from", [["none", "(nothing)"], ["me", "my address 203.0.113.25/32"], ["all", "0.0.0.0/0 ⚠"]], C.sg22, function (v) { C.sg22 = v; draw(); });
  var b4 = el("div", "vl-box", "<b>🗄 The db database (Private 10.0.2.0/24)</b>", cfg);
  sel(b4, "db-sg: 3306 from", [["none", "(nothing)"], ["websg", "web-sg (group reference)"], ["vpc", "10.0.0.0/16"], ["all", "0.0.0.0/0 ⚠"]], C.dbSg, function (v) { C.dbSg = v; draw(); });
  var b5 = el("div", "vl-box", "<b>🧱 Network ACL for the public subnet</b>", cfg);
  chk(b5, "Custom NACL (instead of the default that allows everything)", C.nacl, function (v) { C.nacl = v; draw(); });
  chk(b5, "↳ Allows outbound on ephemeral ports 1024-65535", C.naclEph, function (v) { C.naclEph = v; draw(); });
  var tests = el("div", "seg vl-tests", null, host), res = el("div", "vl-res", null, host), tasks = el("div", "awsl-tasks", null, host);
  var T = [["inet-web80", "🌍 Internet → web:80"], ["me-web22", "💻 Me → web:22"], ["inet-web22", "🕵 Anyone → web:22"], ["web-inet", "web → internet (updates)"], ["db-inet", "db → internet (updates)"], ["web-db", "web ← db:3306"], ["inet-db", "🌍 Internet → db:3306"], ["db-s3", "db ← S3"]];
  T.forEach(function (t) { var b = btn(tests, t[1], "btn sm"); b.onclick = function () { show(t[0], t[1]); }; });
  function pubSub(s) { return s === "pub" ? C.rtPub : C.rtPriv; }
  function path(id) {
    var h = [], ok = true;
    function step(good, txt, why) { h.push([good, txt, why]); if (!good) ok = false; return good; }
    var ws = C.webSub, wsName = ws === "pub" ? "Public subnet" : "Private subnet";
    function naclIn(port) { if (ws !== "pub" || !C.nacl) return step(true, "NACL (" + wsName + "): the default allows everything"); return step(port === 80 || port === 22, "NACL inbound " + port, "The custom NACL doesn't allow this inbound port"); }
    function naclOutEph() { if (ws !== "pub" || !C.nacl) return true; if (!C.naclEph) S.nacl = 1; return step(C.naclEph, "NACL outbound 1024-65535 (the reply)", "A NACL is Stateless: you must explicitly allow the reply out on ephemeral ports"); }
    function toInternetFrom(sub, hasPub) {
      var r = pubSub(sub);
      if (sub === "pub" && r === "igw") { step(true, "Route table: 0.0.0.0/0 → igw"); step(C.igw, "Internet Gateway", "No IGW attached to the VPC"); return step(hasPub, "Public IP on the server", "The server is in a public subnet but has no public IP: the IGW can't translate its address"); }
      if (r === "nat") { step(sub === "priv", "Route table: 0.0.0.0/0 → nat", "NAT is for private subnets; the public subnet goes out through the IGW"); step(C.nat, "NAT Gateway in the public subnet", "No NAT Gateway"); step(C.rtPub === "igw", "Public RT: 0.0.0.0/0 → igw (the NAT's way out)", "The NAT itself needs a public subnet with a route to the IGW"); return step(C.igw, "Internet Gateway", "No IGW"); }
      return step(false, "Route table: 0.0.0.0/0", "No internet route in this subnet's route table");
    }
    if (id === "inet-web80" || id === "me-web22" || id === "inet-web22") {
      var port = id === "inet-web80" ? 80 : 22;
      step(C.igw, "Internet Gateway", "No IGW: the VPC is isolated from the internet");
      if (ok) step(ws === "pub" && C.rtPub === "igw", wsName + " → igw in the route table", "The server is in a private subnet (or its table has no route to the IGW): it can't be reached from the internet directly");
      if (ok) step(C.webPub, "Public IP", "Without a public IP there's no address anyone can reach");
      if (ok) naclIn(port);
      if (ok) { if (port === 80) step(C.sg80, "web-sg inbound 80 from 0.0.0.0/0", "A Security group rejects all inbound that isn't allowed"); else step(id === "me-web22" ? C.sg22 !== "none" : C.sg22 === "all", "web-sg inbound 22", id === "me-web22" ? "No rule for 22" : "22 is allowed for your address only, which is correct"); }
      if (ok) naclOutEph();
      if (ok) step(true, "The reply goes out: a Stateful Security group allows the reply automatically");
    } else if (id === "web-inet") { toInternetFrom(ws, C.webPub); if (ok && ws === "pub") naclOutEph(); }
    else if (id === "db-inet") { toInternetFrom("priv", false); }
    else if (id === "web-db") { step(true, "Route: 10.0.0.0/16 → local (always inside the VPC)"); step(C.dbSg !== "none", "db-sg inbound 3306", "db-sg doesn't allow 3306"); }
    else if (id === "inet-db") { step(C.igw, "Internet Gateway", "No IGW"); if (ok) step(false, "Private subnet with no public IP", "The database is in a private subnet: there's no path to it from the internet, whatever the firewall rules"); }
    else if (id === "db-s3") { if (C.endpoint) { step(true, "Private RT: pl-s3 (prefix list) → vpce-… Gateway endpoint"); step(true, "Traffic stays inside the AWS network, with no NAT and no NAT data charges"); } else toInternetFrom("priv", false); }
    return { ok: ok, hops: h };
  }
  var last = null;
  function show(id, name) {
    last = [id, name]; var r = path(id);
    res.innerHTML = "<b>" + name + "</b>: " + (r.ok ? '<span class="tag ok">✓ Reaches</span>' : '<span class="tag warn">✗ Doesn\'t reach</span>') + "<ol>" + r.hops.map(function (h) { return "<li class=\"" + (h[0] ? "ok" : "bad") + "\">" + (h[0] ? "✓ " : "✗ ") + esc(h[1]) + (h[0] ? "" : " — " + esc(h[2])) + "</li>"; }).join("") + "</ol>";
  }
  function draw() {
    var pub = C.webSub === "pub";
    pic.innerHTML = '<div class="vl-vpc"><div class="vl-tag">VPC 10.0.0.0/16</div>' + (C.igw ? '<div class="vl-igw">🚪 IGW</div>' : '<div class="vl-igw off">🚪 (no IGW)</div>') +
      '<div class="vl-sub pub"><small>Public 10.0.1.0/24 · RT ' + (C.rtPub === "igw" ? "→ igw" : C.rtPub === "nat" ? "→ nat" : "local") + (C.nacl ? " · 🧱 NACL" : "") + "</small>" + (C.nat ? "<span>↗ NAT</span>" : "") + (pub ? "<span>🖥 web" + (C.webPub ? " 🌐" : "") + "</span>" : "") + "</div>" +
      '<div class="vl-sub priv"><small>Private 10.0.2.0/24 · RT ' + (C.rtPriv === "nat" ? "→ nat" : C.rtPriv === "igw" ? "→ igw" : "local") + (C.endpoint ? " · 🔌 S3 endpoint" : "") + "</small>" + (!pub ? "<span>🖥 web" + (C.webPub ? " 🌐" : "") + "</span>" : "") + "<span>🗄 db</span></div></div>";
    var want = [["inet-web80", true], ["web-db", true], ["inet-db", false], ["db-inet", true], ["inet-web22", false]];
    var lab = ["The internet reaches web on 80", "web reaches db on 3306", "The internet never reaches db", "db goes out to the internet for updates (through NAT) without being public", "SSH isn't open to the world (only your address, or closed)"];
    var n = 0; tasks.innerHTML = "<b>Tasks: a secure web architecture</b><ol>" + want.map(function (w, i) { var r = path(w[0]).ok === w[1]; if (r) { n++; S["t" + i] = 1; } return "<li" + (r ? ' class="ok"' : "") + ">" + (r ? "✓ " : "") + lab[i] + "</li>"; }).join("") + "</ol>";
    if (n === want.length) { S.all = 1; tasks.innerHTML += '<div class="ck ok"><b>🎉 A correct architecture!</b> Public where it should be, private where it should be.</div>'; }
    if (C.endpoint && path("db-s3").ok) S.ep = 1;
    if (last) show(last[0], last[1]);
    U.emit("vpclab", S);
  }
  draw(); show("inet-web80", T[0][1]);
};

/* ============================================================ Route 53 routing policies */
L.r53lab = function (host) {
  U.lab(host, "Route 53 lab: routing policies");
  el("p", "note", "One record <code>app.fadi.dev</code> and several copies of the app. Pick the routing policy and the users' location, then send 200 DNS queries and see where they go.", host);
  var EPS = [["us", "us-east-1 (Virginia)"], ["eu", "eu-central-1 (Frankfurt)"], ["me", "me-central-1 (UAE)"]];
  var LAT = { riyadh: { me: 25, eu: 90, us: 190 }, berlin: { me: 110, eu: 12, us: 95 }, newyork: { me: 200, eu: 85, us: 8 }, cairo: { me: 50, eu: 60, us: 140 } };
  var GEO = { riyadh: "SA", berlin: "DE", newyork: "US", cairo: "EG" };
  var C = { pol: "simple", w: { us: 70, eu: 20, me: 10 }, health: { us: true, eu: true, me: true }, from: "riyadh", geo: { SA: "me", DE: "eu", US: "us", def: "eu" }, primary: "me", secondary: "eu" }, S = { weighted: 0, failover: 0, latency: 0, geo: 0 };
  var f = el("div", "vl-cfg r53-cfg", null, host);
  var polS = sel(f, "Routing policy", [["simple", "Simple"], ["weighted", "Weighted"], ["latency", "Latency (lowest delay)"], ["failover", "Failover (primary/standby)"], ["geo", "Geolocation (by country)"]], C.pol, function (v) { C.pol = v; draw(); });
  sel(f, "Users from", [["riyadh", "Riyadh 🇸🇦"], ["cairo", "Cairo 🇪🇬"], ["berlin", "Berlin 🇩🇪"], ["newyork", "New York 🇺🇸"]], C.from, function (v) { C.from = v; draw(); });
  var eps = el("div", "r53-eps", null, host);
  var go = btn(host, "📡 Send 200 queries", "btn primary"), out = el("div", "r53-out", null, host), why = el("div", "w3stats", null, host);
  function healthy(e) { return C.health[e]; }
  function answer() {
    var live = EPS.map(function (e) { return e[0]; }).filter(healthy);
    if (C.pol === "simple") return EPS[0][0];
    if (C.pol === "weighted") { var tot = 0; live.forEach(function (e) { tot += +C.w[e]; }); var r = Math.random() * tot; for (var i = 0; i < live.length; i++) { r -= +C.w[live[i]]; if (r < 0) return live[i]; } return live[0] || null; }
    if (C.pol === "latency") { var best = null; live.forEach(function (e) { if (!best || LAT[C.from][e] < LAT[C.from][best]) best = e; }); return best; }
    if (C.pol === "failover") return healthy(C.primary) ? C.primary : (healthy(C.secondary) ? C.secondary : null);
    if (C.pol === "geo") { var e2 = C.geo[GEO[C.from]] || C.geo.def; return healthy(e2) ? e2 : null; }
  }
  function draw() {
    eps.innerHTML = "";
    EPS.forEach(function (e) {
      var d = el("div", "r53-ep" + (C.health[e[0]] ? "" : " down"), "<b>" + e[1] + "</b><small>Latency from your location: " + LAT[C.from][e[0]] + " ms</small>", eps);
      chk(d, "Healthy (health check)", C.health[e[0]], function (v) { C.health[e[0]] = v; draw(); });
      if (C.pol === "weighted") { var l = el("label", "vl-sel", "<span>Weight</span>", d), i = el("input", null, null, l); i.type = "number"; i.min = 0; i.max = 255; i.value = C.w[e[0]]; i.oninput = function () { C.w[e[0]] = +i.value || 0; }; }
      if (C.pol === "failover") el("small", "tag", e[0] === C.primary ? "PRIMARY" : e[0] === C.secondary ? "SECONDARY" : "—", d);
      if (C.pol === "geo") el("small", "tag", Object.keys(C.geo).filter(function (k) { return C.geo[k] === e[0]; }).map(function (k) { return k === "def" ? "Default" : k; }).join(" ") || "—", d);
    });
    out.innerHTML = ""; why.innerHTML = { simple: "Simple: one record with no health check and no logic (it may hold several addresses the client picks from at random).", weighted: "Weighted: ratios you choose: a gradual Canary rollout (90/10), or an A/B test.", latency: "Latency: answers with the Region of lowest latency for the user's location (based on AWS measurements).", failover: "Failover: always the primary while it's healthy, and the standby when the health check fails (Active-Passive).", geo: "Geolocation: by the user's country (for law, language and content), with a Default record for anyone who doesn't match." }[C.pol];
  }
  go.onclick = function () {
    var cnt = { us: 0, eu: 0, me: 0, none: 0 }; for (var i = 0; i < 200; i++) { var a = answer(); cnt[a || "none"]++; }
    out.innerHTML = EPS.concat([["none", "NXDOMAIN / no healthy answer"]]).map(function (e) { var p = cnt[e[0]] / 2; return '<div class="r53-bar"><span>' + e[1] + '</span><i style="width:' + p + '%"></i><b>' + cnt[e[0]] + "</b></div>"; }).join("");
    if (C.pol === "weighted" && cnt.eu + cnt.me + cnt.us && Math.abs(cnt.us - 180) <= 15 && cnt.eu + cnt.me >= 5) S.weighted = 1;
    if (C.pol === "failover" && !C.health[C.primary] && cnt[C.secondary] === 200) S.failover = 1;
    if (C.pol === "latency" && C.from === "riyadh" && cnt.me === 200) S.latency = 1;
    if (C.pol === "latency" && C.from === "riyadh" && !C.health.me && cnt.eu === 200) S.latency2 = 1;
    if (C.pol === "geo" && C.from === "cairo" && cnt.eu === 200) S.geo = 1;
    U.emit("r53lab", S);
  };
  draw();
};

/* ============================================================ DynamoDB access patterns */
L.ddblab = function (host) {
  U.lab(host, "DynamoDB lab: keys, queries and indexes");
  el("p", "note", "The <code>Readings</code> table holds 2,000 readings from 20 devices at 4 sites. Design in DynamoDB starts with a question: how will I read the data? Compare Query with Scan and watch the read units (RCU) and cost.", host);
  var SITES = ["latakia", "damascus", "aleppo", "homs"], items = [];
  for (var d = 0; d < 20; d++) for (var k = 0; k < 100; k++) items.push({ deviceId: "dev-" + (d < 10 ? "0" : "") + d, ts: 1767600000 + k * 60, temp: 30 + ((d * 7 + k * 3) % 45), site: SITES[d % 4] });
  var C = { pk: "deviceId", sk: "ts", gsi: false, op: "query", dev: "dev-07", from: 1767603000, to: 1767603600, site: "aleppo", consistent: false }, S = { query: 0, scan: 0, gsi: 0, cheap: 0 };
  var f = el("div", "vl-cfg", null, host);
  var b1 = el("div", "vl-box", "<b>🔑 Key schema</b>", f);
  sel(b1, "Partition key", [["deviceId", "deviceId"], ["site", "site"]], C.pk, function (v) { C.pk = v; draw(); });
  sel(b1, "Sort key", [["ts", "ts (time)"], ["none", "(nothing)"]], C.sk, function (v) { C.sk = v; draw(); });
  chk(b1, "GSI: by-site (PK site, SK ts)", C.gsi, function (v) { C.gsi = v; draw(); });
  var b2 = el("div", "vl-box", "<b>🔎 The request</b>", f);
  sel(b2, "Operation", [["get", "GetItem"], ["query", "Query (table)"], ["qgsi", "Query (GSI by-site)"], ["scan", "Scan + Filter"]], C.op, function (v) { C.op = v; draw(); });
  sel(b2, "Device", ["dev-03", "dev-07", "dev-12"].map(function (x) { return [x, x]; }), C.dev, function (v) { C.dev = v; draw(); });
  sel(b2, "Position", SITES.map(function (x) { return [x, x]; }), C.site, function (v) { C.site = v; draw(); });
  chk(b2, "Strongly consistent read (double the cost)", C.consistent, function (v) { C.consistent = v; draw(); });
  var code = el("div", "code", null, host), out = el("div", "vl-res", null, host); code.dir = "ltr";
  var ITEM = 0.25; // KB per item
  function draw() {
    var expr = "", read = [], res = [], err = null;
    if (C.op === "get") {
      expr = "aws dynamodb get-item --table-name Readings --key '{\"" + C.pk + "\":{\"S\":\"" + (C.pk === "deviceId" ? C.dev : C.site) + "\"}" + (C.sk === "ts" ? ",\"ts\":{\"N\":\"1767603000\"}" : "") + "}'";
      if (C.pk !== "deviceId" || C.sk !== "ts") err = C.pk === "site" ? "GetItem needs the full unique key: site + ts aren't unique (several devices at the same site and time), so the schema itself is wrong for this table." : "Without a sort key, deviceId must be unique, but each device has 100 readings: every write would overwrite the previous one!";
      else { res = items.filter(function (x) { return x.deviceId === C.dev && x.ts === 1767603000; }); read = res; }
    } else if (C.op === "query") {
      expr = "aws dynamodb query --table-name Readings \\\n  --key-condition-expression \"" + C.pk + " = :v" + (C.sk === "ts" ? " AND ts BETWEEN :a AND :b" : "") + "\"";
      var v = C.pk === "deviceId" ? C.dev : C.site;
      read = items.filter(function (x) { return x[C.pk] === v && (C.sk !== "ts" || (x.ts >= C.from && x.ts <= C.to)); }); res = read;
      if (C.pk === "site") expr += "\n# partition = site: all devices of the site in one partition (a hot partition)";
    } else if (C.op === "qgsi") {
      expr = "aws dynamodb query --table-name Readings --index-name by-site \\\n  --key-condition-expression \"site = :s AND ts BETWEEN :a AND :b\"";
      if (!C.gsi) err = "There's no by-site index: enable the GSI first.";
      else { read = items.filter(function (x) { return x.site === C.site && x.ts >= C.from && x.ts <= C.to; }); res = read; }
    } else {
      expr = "aws dynamodb scan --table-name Readings \\\n  --filter-expression \"site = :s AND ts BETWEEN :a AND :b\"";
      read = items; res = items.filter(function (x) { return x.site === C.site && x.ts >= C.from && x.ts <= C.to; });
    }
    code.innerHTML = esc(expr);
    if (err) { out.innerHTML = '<span class="tag warn">✗</span> ' + err; return; }
    var kb = read.length * ITEM, rcu = Math.max(0.5, Math.ceil(kb / 4) * (C.consistent ? 1 : 0.5)), cost = rcu * 0.25 / 1e6;
    out.innerHTML = "📄 Read: <b>" + read.length + "</b> items (" + kb.toFixed(1) + " KB) · returned: <b>" + res.length + "</b> · read units: <b>" + rcu + " RCU</b> · On-demand request cost ≈ <b>$" + cost.toFixed(8) + "</b>" + (C.op === "scan" ? '<br><span class="tag warn">Scan reads the whole table, then filters: you pay for ' + read.length + " items to get " + res.length + "</span>" : "") + '<div class="ddb-items" dir="ltr">' + res.slice(0, 6).map(function (x) { return "<code>" + esc(JSON.stringify(x)) + "</code>"; }).join("") + (res.length > 6 ? "<small>… +" + (res.length - 6) + "</small>" : "") + "</div>";
    if (C.op === "query" && C.pk === "deviceId" && C.sk === "ts") S.query = 1;
    if (C.op === "scan") S.scan = 1;
    if (C.op === "qgsi" && C.gsi) S.gsi = 1;
    if (C.op !== "scan" && rcu <= 2) S.cheap = 1;
    U.emit("ddblab", S);
  }
  draw();
};
})();
(function () {
"use strict";
var L = window.LABS, U = window.U, AWS = window.AWS;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function num(p, label, v, min, max, cb) { var l = el("label", "vl-sel", "<span>" + label + "</span>", p), i = el("input", null, null, l); i.type = "number"; i.min = min; i.max = max; i.value = v; i.oninput = function () { cb(+i.value); }; return i; }

/* ============================================================ CloudWatch alarm */
L.cwlab = function (host) {
  U.lab(host, "CloudWatch lab: when does the alarm fire?");
  el("p", "note", "A server's CPUUtilization metric every 5 minutes. The alarm goes to ALARM if <b>M</b> points out of the last <b>N</b> periods exceed the threshold. The goal: alarm only on a sustained rise, not on every passing spike.", host);
  var C = { th: 80, n: 1, m: 1 }, S = { spikeQuiet: 0, sustained: 0, all: 0 };
  var data = [22, 25, 30, 95, 28, 26, 31, 35, 88, 91, 93, 96, 94, 40, 33, 29];
  var f = el("div", "vl-cfg r53-cfg", null, host);
  num(f, "Threshold %", C.th, 1, 100, function (v) { C.th = v; draw(); });
  num(f, "Evaluation periods N", C.n, 1, 10, function (v) { C.n = v; draw(); });
  num(f, "Datapoints to alarm M", C.m, 1, 10, function (v) { C.m = v; draw(); });
  var cv = el("canvas", "amd-cv", null, host), out = el("div", "vl-res", null, host); cv.width = 680; cv.height = 220;
  function states() { var st = [], cur = "INSUFFICIENT_DATA"; for (var i = 0; i < data.length; i++) { if (i + 1 >= C.n) { var win = data.slice(i + 1 - C.n, i + 1), br = win.filter(function (x) { return x > C.th; }).length; cur = br >= Math.min(C.m, C.n) ? "ALARM" : "OK"; } st.push(cur); } return st; }
  function draw() {
    var g = cv.getContext("2d"), W = cv.width, H = cv.height, st = states(); g.clearRect(0, 0, W, H);
    var x = function (i) { return 30 + (W - 40) * i / (data.length - 1); }, y = function (v) { return H - 24 - (H - 40) * v / 100; };
    st.forEach(function (s, i) { if (s === "ALARM") { g.fillStyle = "rgba(239,68,68,.18)"; g.fillRect(x(i) - (W - 40) / (data.length - 1) / 2, 8, (W - 40) / (data.length - 1), H - 32); } });
    g.strokeStyle = "#ef4444"; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(30, y(C.th)); g.lineTo(W - 10, y(C.th)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath(); data.forEach(function (v, i) { if (i) g.lineTo(x(i), y(v)); else g.moveTo(x(i), y(v)); }); g.stroke();
    g.fillStyle = "#94a3b8"; g.font = "11px sans-serif"; data.forEach(function (v, i) { if (i % 3 === 0) g.fillText("t" + i * 5 + "m", x(i) - 10, H - 6); });
    var alarms = 0; st.forEach(function (s, i) { if (s === "ALARM" && (i === 0 || st[i - 1] !== "ALARM")) alarms++; });
    var spikeAlarm = st[3] === "ALARM" || st[4] === "ALARM", sustained = st.slice(10, 13).indexOf("ALARM") >= 0;
    out.innerHTML = "The alarm went to ALARM <b>" + alarms + "</b> time(s) → each time an SNS message to the team.<br>" + (spikeAlarm ? "⚠ The passing spike at t15m fired a false alarm (noise for the team)." : "✓ The passing spike at t15m didn't fire an alarm.") + "<br>" + (sustained ? "✓ The sustained rise from t40m was caught." : "⚠ The sustained rise from t40m was missed!");
    if (!spikeAlarm) S.spikeQuiet = 1; if (sustained) S.sustained = 1; if (!spikeAlarm && sustained) S.all = 1;
    U.emit("cwlab", S);
  }
  draw();
};

/* ============================================================ KMS envelope encryption */
L.kmslab = function (host) {
  U.lab(host, "Envelope encryption with KMS");
  el("p", "note", "The KMS key never leaves KMS. To encrypt a large file you request a Data key: a plaintext copy you encrypt with locally and then wipe, and an encrypted copy you store next to the file.", host);
  var steps = [
    ["aws kms generate-data-key --key-id alias/app --key-spec AES_256", "KMS returns: Plaintext (32 bytes) + CiphertextBlob (the same key encrypted under the KMS key)", function (M) { M.pk = true; M.ek = true; }],
    ["encrypt(file, Plaintext)  # locally, AES-256-GCM", "Encrypt the file locally and quickly, without sending it to KMS (its limit is 4 KB)", function (M) { M.enc = true; }],
    ["store(encrypted_file + CiphertextBlob)  ;  wipe(Plaintext)", "Store the encrypted file with the encrypted key, and wipe the plaintext key from memory", function (M) { M.pk = false; M.stored = true; }],
    ["aws kms decrypt --ciphertext-blob fileb://key.enc", "To read: KMS decrypts only the encrypted key (if the key policy and IAM allow it) and logs it in CloudTrail", function (M) { M.pk = true; M.audit = (M.audit || 0) + 1; }],
    ["decrypt(encrypted_file, Plaintext)", "Decrypt the file locally, then wipe the plaintext key again", function (M) { M.plain = true; M.pk = false; }]
  ];
  var S = { done: 0, denied: 0 }, i, M, deny = false;
  var bar = el("div", "seg", null, host), nx = btn(bar, "▶ Next step", "btn primary"), rs = btn(bar, "↺"), dn = btn(bar, "🚫 Revoke kms:Decrypt");
  var code = el("div", "code", null, host), view = el("div", "kms-view", null, host), msg = el("div", "w3stats", null, host); code.dir = "ltr";
  function reset() { i = 0; M = {}; draw(); }
  function draw() {
    code.innerHTML = steps.map(function (s, k) { return '<div class="' + (k < i ? "past" : k === i ? "cur" : "") + '" style="padding:1px 6px;opacity:' + (k === i ? 1 : 0.55) + '">' + s[0].replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</div>"; }).join("");
    view.innerHTML = '<div class="kms-box kms">🔐 <b>KMS</b><div>KMS key (alias/app)</div><small>never leaves · audit log: ' + (M.audit || 0) + "</small></div>" +
      '<div class="kms-box app">💻 <b>Your app</b><div>' + (M.pk ? "🔑 Data key (plaintext) in memory" : "—") + "</div><div>" + (M.plain ? "📄 File readable" : "") + "</div></div>" +
      '<div class="kms-box s3">🪣 <b>Storage</b><div>' + (M.stored ? "🔒 file.enc + 🔑🔒 key.enc" : "—") + "</div></div>";
    msg.innerHTML = i ? "💡 " + steps[i - 1][1] : "";
    nx.disabled = i >= steps.length; if (i >= steps.length) { S.done = 1; msg.innerHTML += '<div class="ck ok">✓ This is how SSE-KMS encryption works behind the scenes for S3, EBS and RDS.</div>'; }
    U.emit("kmslab", S);
  }
  nx.onclick = function () { if (i === 3 && deny) { msg.innerHTML = '<div class="ck bad">⛔ AccessDeniedException: the user has no kms:Decrypt on this key. A stolen encrypted file is worthless without permission on the key.</div>'; S.denied = 1; U.emit("kmslab", S); return; } steps[i][2](M); i++; draw(); };
  rs.onclick = reset; dn.onclick = function () { deny = !deny; dn.textContent = deny ? "✅ Restore kms:Decrypt" : "🚫 Revoke kms:Decrypt"; };
  reset();
};

/* ============================================================ deployment strategies */
L.deploylab = function (host) {
  U.lab(host, "Deployment strategies: how do you move 6 servers from v1 to v2?");
  el("p", "note", "Pick the strategy, decide whether v2 has a bug, then step through. Watch the share of affected users, the capacity during the deployment, and how fast you can roll back.", host);
  var C = { s: "rolling", bug: true }, S = { strat: {}, rollback: 0 };
  var PLAN = {
    allatonce: ["All servers stop and update together", [[0, 0, 6]], "Full downtime for a while, and if the bug is there, 100% are affected."],
    rolling: ["Batches of two servers", [[4, 2, 0], [2, 4, 0], [0, 6, 0]], "Capacity drops during the deployment, and the bug spreads gradually until it's caught."],
    bluegreen: ["A complete green environment beside the blue one, then switch the load balancer", [[6, 0, 0, 6], [6, 0, 0, 6, true]], "An instant full switch; rollback = point the load balancer back to blue immediately. The cost: double the servers for a while."],
    canary: ["10% first, watch, then the rest", [[6, 0, 0, 1, "c"], [0, 6, 0, 0]], "A v2 bug hits only 10% for a few minutes and is caught by alarms before the full rollout."]
  };
  var f = el("div", "vl-cfg r53-cfg", null, host), i = 0, frames;
  var sl = el("label", "vl-sel", "<span>Strategy</span>", f), ss = el("select", null, '<option value="allatonce">All at once</option><option value="rolling" selected>Rolling</option><option value="bluegreen">Blue/Green</option><option value="canary">Canary</option>', sl);
  ss.onchange = function () { C.s = ss.value; reset(); };
  var bl = el("label", "vl-chk", null, f), bi = el("input", null, null, bl); bi.type = "checkbox"; bi.checked = true; el("span", null, "v2 has a bug (500 errors)", bl); bi.onchange = function () { C.bug = bi.checked; reset(); };
  var bar = el("div", "seg", null, host), nx = btn(bar, "▶ Next step", "btn primary"), rb = btn(bar, "⏪ Rollback"), view = el("div", "dep-view", null, host), msg = el("div", "vl-res", null, host);
  function reset() { i = 0; frames = PLAN[C.s][1]; draw([6, 0, 0]); }
  function draw(fr) {
    var v1 = fr[0], v2 = fr[1], down = fr[2] || 0, green = fr[3] || 0, cut = fr[4], h = "";
    var traffic2 = C.s === "bluegreen" ? (cut === true ? 1 : 0) : C.s === "canary" && cut === "c" ? 0.1 : (v1 + v2 ? v2 / (v1 + v2) : 0);
    for (var k = 0; k < v1; k++) h += '<span class="dep v1">v1</span>'; for (k = 0; k < v2; k++) h += '<span class="dep v2' + (C.bug ? " bad" : "") + '">v2</span>'; for (k = 0; k < down; k++) h += '<span class="dep down">⏳</span>';
    if (green) { h += '<span class="dep-sep">|</span>'; for (k = 0; k < green; k++) h += '<span class="dep v2' + (C.bug ? " bad" : "") + (C.s === "canary" ? " can" : "") + '">v2</span>'; }
    var cap = (v1 + v2) / 6 * 100, hurt = down === 6 ? 100 : Math.round((C.bug ? traffic2 : 0) * 100);
    view.innerHTML = h; view.dir = "ltr";
    msg.innerHTML = "📶 Capacity: <b>" + Math.round(cap) + "%</b> · 🎯 Traffic to v2: <b>" + Math.round(traffic2 * 100) + "%</b> · 😡 Affected users: <b>" + hurt + "%</b><br><small>" + PLAN[C.s][0] + " — " + PLAN[C.s][2] + "</small>";
    nx.disabled = i >= frames.length;
    if (i >= frames.length) { S.strat[C.s] = 1; S.n = Object.keys(S.strat).length; }
    U.emit("deploylab", S);
  }
  nx.onclick = function () {
    if (C.bug && C.s === "canary" && i === 1) { i = frames.length; draw([6, 0, 0]); msg.innerHTML += "<br>🚨 A CloudWatch alarm fired (5xx errors in the 10%) → CodeDeploy rolled back automatically. Only 10% saw the bug, for a few minutes."; S.rollback = 1; U.emit("deploylab", S); return; }
    var fr = frames[i++]; draw(fr);
  };
  rb.onclick = function () { var t = { allatonce: "Rollback = redeploy v1 to everything: another outage.", rolling: "Rollback = a reverse rolling deployment: minutes.", bluegreen: "Rollback = point the load balancer back to blue: seconds.", canary: "Rollback = stop the 10%: seconds, and the rest was never affected." }[C.s]; i = frames.length; draw([6, 0, 0]); msg.innerHTML += "<br>⏪ " + t; S.rollback = 1; U.emit("deploylab", S); };
  reset();
};

/* ============================================================ disaster recovery planner */
L.drlab = function (host) {
  U.lab(host, "Disaster recovery planner: RTO, RPO and cost");
  el("p", "note", "Set what the business can tolerate: <b>RPO</b> is the most data you can lose, and <b>RTO</b> the longest downtime. Then pick the cheapest strategy that meets both.", host);
  var STR = [["backup", "Backup & Restore", 24 * 60, 12 * 60, 1, "Backups to another Region, and everything rebuilt at disaster time (infrastructure as code speeds it up)."], ["pilot", "Pilot Light", 10, 60, 2, "The database replicates continuously, and servers are switched off, ready to start and scale."], ["warm", "Warm Standby", 1, 10, 3.5, "A complete scaled-down copy always running, scaled up at disaster time."], ["multisite", "Multi-site Active/Active", 0.1, 0.5, 6, "Two Regions serving users together (Aurora Global / DynamoDB Global Tables + Route 53)."]];
  var C = { rpo: 60, rto: 240 }, S = { ok: 0, cheap: 0 };
  var f = el("div", "vl-cfg r53-cfg", null, host);
  [["RPO (minutes)", "rpo"], ["RTO (minutes)", "rto"]].forEach(function (x) { var l = el("label", "vl-sel", "<span>" + x[0] + "</span>", f), i = el("input", null, null, l); i.type = "number"; i.min = 0; i.value = C[x[1]]; i.oninput = function () { C[x[1]] = +i.value; draw(); }; });
  var grid = el("div", "dr-grid", null, host), out = el("div", "w3stats", null, host), pick = null;
  function draw() {
    grid.innerHTML = "";
    var best = null; STR.forEach(function (s) { if (s[2] <= C.rpo && s[3] <= C.rto && !best) best = s[0]; });
    STR.forEach(function (s) {
      var ok = s[2] <= C.rpo && s[3] <= C.rto, d = el("div", "dr-card" + (ok ? " ok" : "") + (pick === s[0] ? " pick" : ""), "<b>" + s[1] + "</b><small>RPO ≈ " + fmt(s[2]) + " · RTO ≈ " + fmt(s[3]) + "</small><div class=\"dr-cost\">" + "💲".repeat(Math.round(s[4])) + "</div><small>" + s[5] + "</small>", grid);
      d.onclick = function () { pick = s[0]; S.ok = ok ? 1 : S.ok; if (ok && s[0] === best) S.cheap = 1; out.innerHTML = ok ? (s[0] === best ? "✅ Meets the requirements at the lowest cost." : "✓ Meets the requirements, but a cheaper option is enough.") : "✗ Doesn't meet the required RPO/RTO."; draw2(); U.emit("drlab", S); };
    });
  }
  function draw2() { grid.querySelectorAll(".dr-card").forEach(function (c, k) { c.classList.toggle("pick", STR[k][0] === pick); }); }
  function fmt(m) { return m >= 60 ? (m / 60).toFixed(m % 60 ? 1 : 0) + " hours" : (m < 1 ? "Seconds" : m + " minutes"); }
  draw();
};
})();
