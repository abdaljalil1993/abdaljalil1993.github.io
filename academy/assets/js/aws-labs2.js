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
  U.lab(host, "مختبر الشبكة: من يصل إلى من داخل الـ VPC؟");
  el("p", "note", "اضبط مكونات الـ VPC ثم اختبر الاتصالات. كل اختبار يمشي على الطريق خطوة خطوة: Internet Gateway، جداول التوجيه، Network ACL (بلا حالة)، Security group (بحالة)، و NAT.", host);
  var C = { igw: false, rtPub: "local", rtPriv: "local", nat: false, webSub: "priv", webPub: false, sg80: false, sg22: "none", dbSg: "none", nacl: false, naclEph: false, endpoint: false };
  var S = { t0: 0, t1: 0, t2: 0, t3: 0, t4: 0, all: 0 };
  var g = el("div", "vl-grid", null, host), cfg = el("div", "vl-cfg", null, g), pic = el("div", "vl-pic", null, g);
  var b1 = el("div", "vl-box", "<b>🌐 VPC 10.0.0.0/16</b>", cfg);
  chk(b1, "Internet Gateway مربوط بالـ VPC", C.igw, function (v) { C.igw = v; draw(); });
  chk(b1, "NAT Gateway في الشبكة العامة (مع Elastic IP)", C.nat, function (v) { C.nat = v; draw(); });
  chk(b1, "VPC Gateway endpoint لـ S3", C.endpoint, function (v) { C.endpoint = v; draw(); });
  var b2 = el("div", "vl-box", "<b>🗺 جداول التوجيه</b>", cfg);
  sel(b2, "Public RT · 0.0.0.0/0 ←", [["local", "(لا شيء: local فقط)"], ["igw", "igw-…"], ["nat", "nat-…"]], C.rtPub, function (v) { C.rtPub = v; draw(); });
  sel(b2, "Private RT · 0.0.0.0/0 ←", [["local", "(لا شيء: local فقط)"], ["igw", "igw-…"], ["nat", "nat-…"]], C.rtPriv, function (v) { C.rtPriv = v; draw(); });
  var b3 = el("div", "vl-box", "<b>🖥 الخادم web</b>", cfg);
  sel(b3, "الشبكة الفرعية", [["pub", "Public 10.0.1.0/24"], ["priv", "Private 10.0.2.0/24"]], C.webSub, function (v) { C.webSub = v; draw(); });
  chk(b3, "عنوان IP عام Public IP", C.webPub, function (v) { C.webPub = v; draw(); });
  chk(b3, "web-sg: 80 من 0.0.0.0/0", C.sg80, function (v) { C.sg80 = v; draw(); });
  sel(b3, "web-sg: 22 من", [["none", "(لا شيء)"], ["me", "عنواني 203.0.113.25/32"], ["all", "0.0.0.0/0 ⚠"]], C.sg22, function (v) { C.sg22 = v; draw(); });
  var b4 = el("div", "vl-box", "<b>🗄 قاعدة البيانات db (Private 10.0.2.0/24)</b>", cfg);
  sel(b4, "db-sg: 3306 من", [["none", "(لا شيء)"], ["websg", "web-sg (مرجع مجموعة)"], ["vpc", "10.0.0.0/16"], ["all", "0.0.0.0/0 ⚠"]], C.dbSg, function (v) { C.dbSg = v; draw(); });
  var b5 = el("div", "vl-box", "<b>🧱 Network ACL للشبكة العامة</b>", cfg);
  chk(b5, "NACL مخصّص (بدل الافتراضي الذي يسمح بكل شيء)", C.nacl, function (v) { C.nacl = v; draw(); });
  chk(b5, "↳ يسمح بالخروج على المنافذ المؤقتة 1024-65535", C.naclEph, function (v) { C.naclEph = v; draw(); });
  var tests = el("div", "seg vl-tests", null, host), res = el("div", "vl-res", null, host), tasks = el("div", "awsl-tasks", null, host);
  var T = [["inet-web80", "🌍 الإنترنت ← web:80"], ["me-web22", "💻 أنا ← web:22"], ["inet-web22", "🕵 أي أحد ← web:22"], ["web-inet", "web ← الإنترنت (تحديثات)"], ["db-inet", "db ← الإنترنت (تحديثات)"], ["web-db", "web ← db:3306"], ["inet-db", "🌍 الإنترنت ← db:3306"], ["db-s3", "db ← S3"]];
  T.forEach(function (t) { var b = btn(tests, t[1], "btn sm"); b.onclick = function () { show(t[0], t[1]); }; });
  function pubSub(s) { return s === "pub" ? C.rtPub : C.rtPriv; }
  function path(id) {
    var h = [], ok = true;
    function step(good, txt, why) { h.push([good, txt, why]); if (!good) ok = false; return good; }
    var ws = C.webSub, wsName = ws === "pub" ? "Public subnet" : "Private subnet";
    function naclIn(port) { if (ws !== "pub" || !C.nacl) return step(true, "NACL (" + wsName + "): الافتراضي يسمح بكل شيء"); return step(port === 80 || port === 22, "NACL inbound " + port, "NACL المخصّص لا يسمح بهذا المنفذ للدخول"); }
    function naclOutEph() { if (ws !== "pub" || !C.nacl) return true; if (!C.naclEph) S.nacl = 1; return step(C.naclEph, "NACL outbound 1024-65535 (الرد)", "الـ NACL بلا حالة Stateless: يجب السماح بخروج الرد على المنافذ المؤقتة صراحةً"); }
    function toInternetFrom(sub, hasPub) {
      var r = pubSub(sub);
      if (sub === "pub" && r === "igw") { step(true, "Route table: 0.0.0.0/0 → igw"); step(C.igw, "Internet Gateway", "لا يوجد IGW مربوط بالـ VPC"); return step(hasPub, "Public IP على الخادم", "الخادم في شبكة عامة لكن بلا IP عام: لا يستطيع IGW ترجمة عنوانه"); }
      if (r === "nat") { step(sub === "priv", "Route table: 0.0.0.0/0 → nat", "الـ NAT للشبكات الخاصة؛ الشبكة العامة تخرج عبر IGW"); step(C.nat, "NAT Gateway في الشبكة العامة", "لا يوجد NAT Gateway"); step(C.rtPub === "igw", "Public RT: 0.0.0.0/0 → igw (طريق الـ NAT للخارج)", "الـ NAT نفسه يحتاج شبكة عامة لها طريق إلى IGW"); return step(C.igw, "Internet Gateway", "لا يوجد IGW"); }
      return step(false, "Route table: 0.0.0.0/0", "لا يوجد طريق للإنترنت في جدول توجيه هذه الشبكة الفرعية");
    }
    if (id === "inet-web80" || id === "me-web22" || id === "inet-web22") {
      var port = id === "inet-web80" ? 80 : 22;
      step(C.igw, "Internet Gateway", "لا يوجد IGW: الـ VPC معزول عن الإنترنت");
      if (ok) step(ws === "pub" && C.rtPub === "igw", wsName + " → igw في جدول التوجيه", "الخادم في شبكة خاصة (أو جدولها بلا طريق إلى IGW): لا يُصل إليه من الإنترنت مباشرة");
      if (ok) step(C.webPub, "Public IP", "بلا IP عام لا يوجد عنوان يصل إليه أحد");
      if (ok) naclIn(port);
      if (ok) { if (port === 80) step(C.sg80, "web-sg inbound 80 من 0.0.0.0/0", "Security group ترفض كل دخول لم يُسمح به"); else step(id === "me-web22" ? C.sg22 !== "none" : C.sg22 === "all", "web-sg inbound 22", id === "me-web22" ? "لا قاعدة 22" : "22 مسموح لعنوانك فقط، وهذا صحيح"); }
      if (ok) naclOutEph();
      if (ok) step(true, "الرد يخرج: Security group بحالة Stateful تسمح بالرد تلقائياً");
    } else if (id === "web-inet") { toInternetFrom(ws, C.webPub); if (ok && ws === "pub") naclOutEph(); }
    else if (id === "db-inet") { toInternetFrom("priv", false); }
    else if (id === "web-db") { step(true, "Route: 10.0.0.0/16 → local (داخل الـ VPC دائماً)"); step(C.dbSg !== "none", "db-sg inbound 3306", "db-sg لا تسمح بـ 3306"); }
    else if (id === "inet-db") { step(C.igw, "Internet Gateway", "لا IGW"); if (ok) step(false, "Private subnet بلا IP عام", "قاعدة البيانات في شبكة خاصة: لا طريق من الإنترنت إليها مهما كانت قواعد الجدار"); }
    else if (id === "db-s3") { if (C.endpoint) { step(true, "Private RT: pl-s3 (prefix list) → vpce-… Gateway endpoint"); step(true, "الحركة تبقى داخل شبكة AWS، بلا NAT وبلا رسوم نقل NAT"); } else toInternetFrom("priv", false); }
    return { ok: ok, hops: h };
  }
  var last = null;
  function show(id, name) {
    last = [id, name]; var r = path(id);
    res.innerHTML = "<b>" + name + "</b>: " + (r.ok ? '<span class="tag ok">✓ يصل</span>' : '<span class="tag warn">✗ لا يصل</span>') + "<ol>" + r.hops.map(function (h) { return "<li class=\"" + (h[0] ? "ok" : "bad") + "\">" + (h[0] ? "✓ " : "✗ ") + esc(h[1]) + (h[0] ? "" : " — " + esc(h[2])) + "</li>"; }).join("") + "</ol>";
  }
  function draw() {
    var pub = C.webSub === "pub";
    pic.innerHTML = '<div class="vl-vpc"><div class="vl-tag">VPC 10.0.0.0/16</div>' + (C.igw ? '<div class="vl-igw">🚪 IGW</div>' : '<div class="vl-igw off">🚪 (لا IGW)</div>') +
      '<div class="vl-sub pub"><small>Public 10.0.1.0/24 · RT ' + (C.rtPub === "igw" ? "→ igw" : C.rtPub === "nat" ? "→ nat" : "local") + (C.nacl ? " · 🧱 NACL" : "") + "</small>" + (C.nat ? "<span>↗ NAT</span>" : "") + (pub ? "<span>🖥 web" + (C.webPub ? " 🌐" : "") + "</span>" : "") + "</div>" +
      '<div class="vl-sub priv"><small>Private 10.0.2.0/24 · RT ' + (C.rtPriv === "nat" ? "→ nat" : C.rtPriv === "igw" ? "→ igw" : "local") + (C.endpoint ? " · 🔌 S3 endpoint" : "") + "</small>" + (!pub ? "<span>🖥 web" + (C.webPub ? " 🌐" : "") + "</span>" : "") + "<span>🗄 db</span></div></div>";
    var want = [["inet-web80", true], ["web-db", true], ["inet-db", false], ["db-inet", true], ["inet-web22", false]];
    var lab = ["الإنترنت يصل إلى web على 80", "web يصل إلى db على 3306", "الإنترنت لا يصل إلى db أبداً", "db تخرج للإنترنت للتحديثات (عبر NAT) دون أن تكون عامة", "SSH ليس مفتوحاً للعالم (لعنوانك فقط أو مغلق)"];
    var n = 0; tasks.innerHTML = "<b>المهام: بنية ويب آمنة</b><ol>" + want.map(function (w, i) { var r = path(w[0]).ok === w[1]; if (r) { n++; S["t" + i] = 1; } return "<li" + (r ? ' class="ok"' : "") + ">" + (r ? "✓ " : "") + lab[i] + "</li>"; }).join("") + "</ol>";
    if (n === want.length) { S.all = 1; tasks.innerHTML += '<div class="ck ok"><b>🎉 بنية صحيحة!</b> عامة حيث يجب، وخاصة حيث يجب.</div>'; }
    if (C.endpoint && path("db-s3").ok) S.ep = 1;
    if (last) show(last[0], last[1]);
    U.emit("vpclab", S);
  }
  draw(); show("inet-web80", T[0][1]);
};

/* ============================================================ Route 53 routing policies */
L.r53lab = function (host) {
  U.lab(host, "مختبر Route 53: سياسات التوجيه");
  el("p", "note", "سجل واحد <code>app.fadi.dev</code> وعدة نسخ من التطبيق. اختر سياسة التوجيه وموقع المستخدمين، ثم أرسل 200 استعلام DNS وانظر أين يذهبون.", host);
  var EPS = [["us", "us-east-1 (فرجينيا)"], ["eu", "eu-central-1 (فرانكفورت)"], ["me", "me-central-1 (الإمارات)"]];
  var LAT = { riyadh: { me: 25, eu: 90, us: 190 }, berlin: { me: 110, eu: 12, us: 95 }, newyork: { me: 200, eu: 85, us: 8 }, cairo: { me: 50, eu: 60, us: 140 } };
  var GEO = { riyadh: "SA", berlin: "DE", newyork: "US", cairo: "EG" };
  var C = { pol: "simple", w: { us: 70, eu: 20, me: 10 }, health: { us: true, eu: true, me: true }, from: "riyadh", geo: { SA: "me", DE: "eu", US: "us", def: "eu" }, primary: "me", secondary: "eu" }, S = { weighted: 0, failover: 0, latency: 0, geo: 0 };
  var f = el("div", "vl-cfg r53-cfg", null, host);
  var polS = sel(f, "سياسة التوجيه", [["simple", "Simple"], ["weighted", "Weighted (أوزان)"], ["latency", "Latency (أقل تأخير)"], ["failover", "Failover (أساسي/احتياطي)"], ["geo", "Geolocation (حسب البلد)"]], C.pol, function (v) { C.pol = v; draw(); });
  sel(f, "المستخدمون من", [["riyadh", "الرياض 🇸🇦"], ["cairo", "القاهرة 🇪🇬"], ["berlin", "برلين 🇩🇪"], ["newyork", "نيويورك 🇺🇸"]], C.from, function (v) { C.from = v; draw(); });
  var eps = el("div", "r53-eps", null, host);
  var go = btn(host, "📡 أرسل 200 استعلام", "btn primary"), out = el("div", "r53-out", null, host), why = el("div", "w3stats", null, host);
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
      var d = el("div", "r53-ep" + (C.health[e[0]] ? "" : " down"), "<b>" + e[1] + "</b><small>تأخير من موقعك: " + LAT[C.from][e[0]] + " ms</small>", eps);
      chk(d, "سليم (health check)", C.health[e[0]], function (v) { C.health[e[0]] = v; draw(); });
      if (C.pol === "weighted") { var l = el("label", "vl-sel", "<span>الوزن</span>", d), i = el("input", null, null, l); i.type = "number"; i.min = 0; i.max = 255; i.value = C.w[e[0]]; i.oninput = function () { C.w[e[0]] = +i.value || 0; }; }
      if (C.pol === "failover") el("small", "tag", e[0] === C.primary ? "PRIMARY" : e[0] === C.secondary ? "SECONDARY" : "—", d);
      if (C.pol === "geo") el("small", "tag", Object.keys(C.geo).filter(function (k) { return C.geo[k] === e[0]; }).map(function (k) { return k === "def" ? "Default" : k; }).join(" ") || "—", d);
    });
    out.innerHTML = ""; why.innerHTML = { simple: "Simple: سجل واحد بلا فحص صحة ولا منطق (قد يحمل عدة عناوين يختار العميل منها عشوائياً).", weighted: "Weighted: نسب تختارها أنت: إطلاق تدريجي Canary (90/10)، أو اختبار A/B.", latency: "Latency: يجيب بالمنطقة الأقل تأخيراً لموقع المستخدم (حسب قياسات AWS).", failover: "Failover: الأساسي دائماً ما دام سليماً، والاحتياطي عند فشل فحص الصحة (Active-Passive).", geo: "Geolocation: حسب بلد المستخدم (للقانون واللغة والمحتوى)، مع سجل Default لمن لا يطابق." }[C.pol];
  }
  go.onclick = function () {
    var cnt = { us: 0, eu: 0, me: 0, none: 0 }; for (var i = 0; i < 200; i++) { var a = answer(); cnt[a || "none"]++; }
    out.innerHTML = EPS.concat([["none", "NXDOMAIN / لا إجابة سليمة"]]).map(function (e) { var p = cnt[e[0]] / 2; return '<div class="r53-bar"><span>' + e[1] + '</span><i style="width:' + p + '%"></i><b>' + cnt[e[0]] + "</b></div>"; }).join("");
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
  U.lab(host, "مختبر DynamoDB: المفاتيح والاستعلام والفهارس");
  el("p", "note", "جدول <code>Readings</code> فيه 2,000 قراءة من 20 جهازاً في 4 مواقع. التصميم في DynamoDB يبدأ من سؤال: كيف سأقرأ البيانات؟ قارن Query بـ Scan وراقب وحدات القراءة RCU والتكلفة.", host);
  var SITES = ["latakia", "damascus", "aleppo", "homs"], items = [];
  for (var d = 0; d < 20; d++) for (var k = 0; k < 100; k++) items.push({ deviceId: "dev-" + (d < 10 ? "0" : "") + d, ts: 1767600000 + k * 60, temp: 30 + ((d * 7 + k * 3) % 45), site: SITES[d % 4] });
  var C = { pk: "deviceId", sk: "ts", gsi: false, op: "query", dev: "dev-07", from: 1767603000, to: 1767603600, site: "aleppo", consistent: false }, S = { query: 0, scan: 0, gsi: 0, cheap: 0 };
  var f = el("div", "vl-cfg", null, host);
  var b1 = el("div", "vl-box", "<b>🔑 مخطط المفتاح</b>", f);
  sel(b1, "Partition key", [["deviceId", "deviceId"], ["site", "site"]], C.pk, function (v) { C.pk = v; draw(); });
  sel(b1, "Sort key", [["ts", "ts (الوقت)"], ["none", "(لا شيء)"]], C.sk, function (v) { C.sk = v; draw(); });
  chk(b1, "GSI: by-site (PK site، SK ts)", C.gsi, function (v) { C.gsi = v; draw(); });
  var b2 = el("div", "vl-box", "<b>🔎 الطلب</b>", f);
  sel(b2, "العملية", [["get", "GetItem"], ["query", "Query (الجدول)"], ["qgsi", "Query (GSI by-site)"], ["scan", "Scan + Filter"]], C.op, function (v) { C.op = v; draw(); });
  sel(b2, "الجهاز", ["dev-03", "dev-07", "dev-12"].map(function (x) { return [x, x]; }), C.dev, function (v) { C.dev = v; draw(); });
  sel(b2, "الموقع", SITES.map(function (x) { return [x, x]; }), C.site, function (v) { C.site = v; draw(); });
  chk(b2, "قراءة متسقة بقوة Strongly consistent (ضعف التكلفة)", C.consistent, function (v) { C.consistent = v; draw(); });
  var code = el("div", "code", null, host), out = el("div", "vl-res", null, host); code.dir = "ltr";
  var ITEM = 0.25; // KB per item
  function draw() {
    var expr = "", read = [], res = [], err = null;
    if (C.op === "get") {
      expr = "aws dynamodb get-item --table-name Readings --key '{\"" + C.pk + "\":{\"S\":\"" + (C.pk === "deviceId" ? C.dev : C.site) + "\"}" + (C.sk === "ts" ? ",\"ts\":{\"N\":\"1767603000\"}" : "") + "}'";
      if (C.pk !== "deviceId" || C.sk !== "ts") err = C.pk === "site" ? "GetItem يحتاج المفتاح الكامل الفريد: site + ts ليسا فريدين (عدة أجهزة في نفس الموقع والوقت)، فالمخطط نفسه خاطئ لهذا الجدول." : "بلا sort key يجب أن يكون deviceId فريداً، لكن للجهاز 100 قراءة: كل كتابة ستمسح السابقة!";
      else { res = items.filter(function (x) { return x.deviceId === C.dev && x.ts === 1767603000; }); read = res; }
    } else if (C.op === "query") {
      expr = "aws dynamodb query --table-name Readings \\\n  --key-condition-expression \"" + C.pk + " = :v" + (C.sk === "ts" ? " AND ts BETWEEN :a AND :b" : "") + "\"";
      var v = C.pk === "deviceId" ? C.dev : C.site;
      read = items.filter(function (x) { return x[C.pk] === v && (C.sk !== "ts" || (x.ts >= C.from && x.ts <= C.to)); }); res = read;
      if (C.pk === "site") expr += "\n# partition = site: all devices of the site in one partition (a hot partition)";
    } else if (C.op === "qgsi") {
      expr = "aws dynamodb query --table-name Readings --index-name by-site \\\n  --key-condition-expression \"site = :s AND ts BETWEEN :a AND :b\"";
      if (!C.gsi) err = "لا يوجد فهرس by-site: فعّل GSI أولاً.";
      else { read = items.filter(function (x) { return x.site === C.site && x.ts >= C.from && x.ts <= C.to; }); res = read; }
    } else {
      expr = "aws dynamodb scan --table-name Readings \\\n  --filter-expression \"site = :s AND ts BETWEEN :a AND :b\"";
      read = items; res = items.filter(function (x) { return x.site === C.site && x.ts >= C.from && x.ts <= C.to; });
    }
    code.innerHTML = esc(expr);
    if (err) { out.innerHTML = '<span class="tag warn">✗</span> ' + err; return; }
    var kb = read.length * ITEM, rcu = Math.max(0.5, Math.ceil(kb / 4) * (C.consistent ? 1 : 0.5)), cost = rcu * 0.25 / 1e6;
    out.innerHTML = "📄 مقروء: <b>" + read.length + "</b> عنصر (" + kb.toFixed(1) + " KB) · مُعاد: <b>" + res.length + "</b> · وحدات القراءة: <b>" + rcu + " RCU</b> · تكلفة الطلب On-demand ≈ <b>$" + cost.toFixed(8) + "</b>" + (C.op === "scan" ? '<br><span class="tag warn">Scan يقرأ الجدول كله ثم يرشّح: تدفع ثمن ' + read.length + " عنصر لتحصل على " + res.length + "</span>" : "") + '<div class="ddb-items" dir="ltr">' + res.slice(0, 6).map(function (x) { return "<code>" + esc(JSON.stringify(x)) + "</code>"; }).join("") + (res.length > 6 ? "<small>… +" + (res.length - 6) + "</small>" : "") + "</div>";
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
  U.lab(host, "مختبر CloudWatch: متى يدق الإنذار؟");
  el("p", "note", "مقياس CPUUtilization لخادم كل 5 دقائق. الإنذار يتحول إلى ALARM إذا تجاوزت <b>M</b> نقاط من آخر <b>N</b> فترات العتبة. الهدف: إنذار للارتفاع المستمر فقط، لا لكل قفزة عابرة.", host);
  var C = { th: 80, n: 1, m: 1 }, S = { spikeQuiet: 0, sustained: 0, all: 0 };
  var data = [22, 25, 30, 95, 28, 26, 31, 35, 88, 91, 93, 96, 94, 40, 33, 29];
  var f = el("div", "vl-cfg r53-cfg", null, host);
  num(f, "العتبة %", C.th, 1, 100, function (v) { C.th = v; draw(); });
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
    out.innerHTML = "الإنذار انتقل إلى ALARM <b>" + alarms + "</b> مرة → كل مرة رسالة SNS للفريق.<br>" + (spikeAlarm ? "⚠ القفزة العابرة عند t15m أطلقت إنذاراً كاذباً (إزعاج للفريق)." : "✓ القفزة العابرة عند t15m لم تُطلق إنذاراً.") + "<br>" + (sustained ? "✓ الارتفاع المستمر من t40m التُقط." : "⚠ الارتفاع المستمر من t40m لم يُلتقط!");
    if (!spikeAlarm) S.spikeQuiet = 1; if (sustained) S.sustained = 1; if (!spikeAlarm && sustained) S.all = 1;
    U.emit("cwlab", S);
  }
  draw();
};

/* ============================================================ KMS envelope encryption */
L.kmslab = function (host) {
  U.lab(host, "التشفير بالمغلّف Envelope encryption مع KMS");
  el("p", "note", "المفتاح الرئيسي KMS key لا يغادر KMS أبداً. لتشفير ملف كبير تطلب «مفتاح بيانات» Data key: نسخة صريحة تشفّر بها محلياً ثم تمحوها، ونسخة مشفّرة تخزّنها بجانب الملف.", host);
  var steps = [
    ["aws kms generate-data-key --key-id alias/app --key-spec AES_256", "KMS يعيد: Plaintext (32 بايت) + CiphertextBlob (المفتاح نفسه مشفّراً بالمفتاح الرئيسي)", function (M) { M.pk = true; M.ek = true; }],
    ["encrypt(file, Plaintext)  # locally, AES-256-GCM", "تشفير الملف محلياً بسرعة، بلا إرسال الملف إلى KMS (حدّه 4 KB)", function (M) { M.enc = true; }],
    ["store(encrypted_file + CiphertextBlob)  ;  wipe(Plaintext)", "تخزين الملف المشفّر مع المفتاح المشفّر، ومحو المفتاح الصريح من الذاكرة", function (M) { M.pk = false; M.stored = true; }],
    ["aws kms decrypt --ciphertext-blob fileb://key.enc", "للقراءة: KMS يفك المفتاح المشفّر فقط (إن سمحت سياسة المفتاح و IAM) ويُسجّل ذلك في CloudTrail", function (M) { M.pk = true; M.audit = (M.audit || 0) + 1; }],
    ["decrypt(encrypted_file, Plaintext)", "فك الملف محلياً، ثم محو المفتاح الصريح من جديد", function (M) { M.plain = true; M.pk = false; }]
  ];
  var S = { done: 0, denied: 0 }, i, M, deny = false;
  var bar = el("div", "seg", null, host), nx = btn(bar, "▶ الخطوة التالية", "btn primary"), rs = btn(bar, "↺"), dn = btn(bar, "🚫 اسحب صلاحية kms:Decrypt");
  var code = el("div", "code", null, host), view = el("div", "kms-view", null, host), msg = el("div", "w3stats", null, host); code.dir = "ltr";
  function reset() { i = 0; M = {}; draw(); }
  function draw() {
    code.innerHTML = steps.map(function (s, k) { return '<div class="' + (k < i ? "past" : k === i ? "cur" : "") + '" style="padding:1px 6px;opacity:' + (k === i ? 1 : 0.55) + '">' + s[0].replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</div>"; }).join("");
    view.innerHTML = '<div class="kms-box kms">🔐 <b>KMS</b><div>KMS key (alias/app)</div><small>لا يغادر أبداً · سجل التدقيق: ' + (M.audit || 0) + "</small></div>" +
      '<div class="kms-box app">💻 <b>تطبيقك</b><div>' + (M.pk ? "🔑 Data key (صريح) في الذاكرة" : "—") + "</div><div>" + (M.plain ? "📄 الملف مقروء" : "") + "</div></div>" +
      '<div class="kms-box s3">🪣 <b>التخزين</b><div>' + (M.stored ? "🔒 file.enc + 🔑🔒 key.enc" : "—") + "</div></div>";
    msg.innerHTML = i ? "💡 " + steps[i - 1][1] : "";
    nx.disabled = i >= steps.length; if (i >= steps.length) { S.done = 1; msg.innerHTML += '<div class="ck ok">✓ هكذا يعمل تشفير S3 و EBS و RDS بـ SSE-KMS خلف الكواليس.</div>'; }
    U.emit("kmslab", S);
  }
  nx.onclick = function () { if (i === 3 && deny) { msg.innerHTML = '<div class="ck bad">⛔ AccessDeniedException: المستخدم لا يملك kms:Decrypt على هذا المفتاح. الملف المشفّر لا قيمة له لمن سرقه دون صلاحية المفتاح.</div>'; S.denied = 1; U.emit("kmslab", S); return; } steps[i][2](M); i++; draw(); };
  rs.onclick = reset; dn.onclick = function () { deny = !deny; dn.textContent = deny ? "✅ أعد صلاحية kms:Decrypt" : "🚫 اسحب صلاحية kms:Decrypt"; };
  reset();
};

/* ============================================================ deployment strategies */
L.deploylab = function (host) {
  U.lab(host, "استراتيجيات النشر: كيف تنقل 6 خوادم من v1 إلى v2؟");
  el("p", "note", "اختر الاستراتيجية، وقرّر هل في v2 خطأ، ثم تقدّم خطوة خطوة. راقب نسبة المستخدمين المتأثرين، والسعة أثناء النشر، وسرعة التراجع.", host);
  var C = { s: "rolling", bug: true }, S = { strat: {}, rollback: 0 };
  var PLAN = {
    allatonce: ["كل الخوادم تتوقف وتُحدّث معاً", [[0, 0, 6]], "توقف كامل لفترة، وإن كان الخطأ موجوداً يتأثر 100%."],
    rolling: ["دفعات من خادمين", [[4, 2, 0], [2, 4, 0], [0, 6, 0]], "السعة تنقص أثناء النشر، والخطأ ينتشر تدريجياً حتى يُكتشف."],
    bluegreen: ["بيئة خضراء كاملة بجانب الزرقاء ثم تحويل الموازن", [[6, 0, 0, 6], [6, 0, 0, 6, true]], "تحويل كامل لحظي، والتراجع = إعادة توجيه الموازن للزرقاء فوراً. التكلفة: ضعف الخوادم لفترة."],
    canary: ["10% أولاً، راقب، ثم البقية", [[6, 0, 0, 1, "c"], [0, 6, 0, 0]], "خطأ v2 يصيب 10% فقط لدقائق، ويُكتشف بالإنذارات قبل التعميم."]
  };
  var f = el("div", "vl-cfg r53-cfg", null, host), i = 0, frames;
  var sl = el("label", "vl-sel", "<span>الاستراتيجية</span>", f), ss = el("select", null, '<option value="allatonce">All at once</option><option value="rolling" selected>Rolling</option><option value="bluegreen">Blue/Green</option><option value="canary">Canary</option>', sl);
  ss.onchange = function () { C.s = ss.value; reset(); };
  var bl = el("label", "vl-chk", null, f), bi = el("input", null, null, bl); bi.type = "checkbox"; bi.checked = true; el("span", null, "v2 فيها خطأ (500 errors)", bl); bi.onchange = function () { C.bug = bi.checked; reset(); };
  var bar = el("div", "seg", null, host), nx = btn(bar, "▶ الخطوة التالية", "btn primary"), rb = btn(bar, "⏪ تراجع Rollback"), view = el("div", "dep-view", null, host), msg = el("div", "vl-res", null, host);
  function reset() { i = 0; frames = PLAN[C.s][1]; draw([6, 0, 0]); }
  function draw(fr) {
    var v1 = fr[0], v2 = fr[1], down = fr[2] || 0, green = fr[3] || 0, cut = fr[4], h = "";
    var traffic2 = C.s === "bluegreen" ? (cut === true ? 1 : 0) : C.s === "canary" && cut === "c" ? 0.1 : (v1 + v2 ? v2 / (v1 + v2) : 0);
    for (var k = 0; k < v1; k++) h += '<span class="dep v1">v1</span>'; for (k = 0; k < v2; k++) h += '<span class="dep v2' + (C.bug ? " bad" : "") + '">v2</span>'; for (k = 0; k < down; k++) h += '<span class="dep down">⏳</span>';
    if (green) { h += '<span class="dep-sep">|</span>'; for (k = 0; k < green; k++) h += '<span class="dep v2' + (C.bug ? " bad" : "") + (C.s === "canary" ? " can" : "") + '">v2</span>'; }
    var cap = (v1 + v2) / 6 * 100, hurt = down === 6 ? 100 : Math.round((C.bug ? traffic2 : 0) * 100);
    view.innerHTML = h; view.dir = "ltr";
    msg.innerHTML = "📶 السعة: <b>" + Math.round(cap) + "%</b> · 🎯 حركة إلى v2: <b>" + Math.round(traffic2 * 100) + "%</b> · 😡 مستخدمون متأثرون: <b>" + hurt + "%</b><br><small>" + PLAN[C.s][0] + " — " + PLAN[C.s][2] + "</small>";
    nx.disabled = i >= frames.length;
    if (i >= frames.length) { S.strat[C.s] = 1; S.n = Object.keys(S.strat).length; }
    U.emit("deploylab", S);
  }
  nx.onclick = function () {
    if (C.bug && C.s === "canary" && i === 1) { i = frames.length; draw([6, 0, 0]); msg.innerHTML += "<br>🚨 إنذار CloudWatch انطلق (أخطاء 5xx في الـ 10%) ← CodeDeploy تراجع تلقائياً. لم يرَ الخطأ إلا 10% لبضع دقائق."; S.rollback = 1; U.emit("deploylab", S); return; }
    var fr = frames[i++]; draw(fr);
  };
  rb.onclick = function () { var t = { allatonce: "تراجع = إعادة نشر v1 على الكل: توقف جديد.", rolling: "تراجع = نشر متدرج عكسي: دقائق.", bluegreen: "تراجع = إعادة الموازن للزرقاء: ثوانٍ.", canary: "تراجع = إيقاف الـ 10%: ثوانٍ، والباقي لم يتأثر أصلاً." }[C.s]; i = frames.length; draw([6, 0, 0]); msg.innerHTML += "<br>⏪ " + t; S.rollback = 1; U.emit("deploylab", S); };
  reset();
};

/* ============================================================ disaster recovery planner */
L.drlab = function (host) {
  U.lab(host, "مخطط التعافي من الكوارث: RTO و RPO والتكلفة");
  el("p", "note", "حدّد ما يحتمله العمل: <b>RPO</b> أقصى بيانات يمكن خسارتها، و <b>RTO</b> أقصى وقت توقف. ثم اختر الاستراتيجية الأرخص التي تحققهما.", host);
  var STR = [["backup", "Backup & Restore", 24 * 60, 12 * 60, 1, "نسخ احتياطية إلى منطقة أخرى، وبناء كل شيء عند الكارثة (البنية ككود تسرّع)."], ["pilot", "Pilot Light", 10, 60, 2, "القاعدة منسوخة باستمرار، والخوادم مُطفأة جاهزة للتشغيل والتوسيع."], ["warm", "Warm Standby", 1, 10, 3.5, "نسخة مصغّرة كاملة تعمل دائماً، تُكبّر عند الكارثة."], ["multisite", "Multi-site Active/Active", 0.1, 0.5, 6, "منطقتان تخدمان المستخدمين معاً (Aurora Global / DynamoDB Global Tables + Route 53)."]];
  var C = { rpo: 60, rto: 240 }, S = { ok: 0, cheap: 0 };
  var f = el("div", "vl-cfg r53-cfg", null, host);
  [["RPO (دقائق)", "rpo"], ["RTO (دقائق)", "rto"]].forEach(function (x) { var l = el("label", "vl-sel", "<span>" + x[0] + "</span>", f), i = el("input", null, null, l); i.type = "number"; i.min = 0; i.value = C[x[1]]; i.oninput = function () { C[x[1]] = +i.value; draw(); }; });
  var grid = el("div", "dr-grid", null, host), out = el("div", "w3stats", null, host), pick = null;
  function draw() {
    grid.innerHTML = "";
    var best = null; STR.forEach(function (s) { if (s[2] <= C.rpo && s[3] <= C.rto && !best) best = s[0]; });
    STR.forEach(function (s) {
      var ok = s[2] <= C.rpo && s[3] <= C.rto, d = el("div", "dr-card" + (ok ? " ok" : "") + (pick === s[0] ? " pick" : ""), "<b>" + s[1] + "</b><small>RPO ≈ " + fmt(s[2]) + " · RTO ≈ " + fmt(s[3]) + "</small><div class=\"dr-cost\">" + "💲".repeat(Math.round(s[4])) + "</div><small>" + s[5] + "</small>", grid);
      d.onclick = function () { pick = s[0]; S.ok = ok ? 1 : S.ok; if (ok && s[0] === best) S.cheap = 1; out.innerHTML = ok ? (s[0] === best ? "✅ تحقق المتطلبات بأقل تكلفة." : "✓ تحقق المتطلبات، لكن يوجد خيار أرخص يكفي.") : "✗ لا تحقق RPO/RTO المطلوبين."; draw2(); U.emit("drlab", S); };
    });
  }
  function draw2() { grid.querySelectorAll(".dr-card").forEach(function (c, k) { c.classList.toggle("pick", STR[k][0] === pick); }); }
  function fmt(m) { return m >= 60 ? (m / 60).toFixed(m % 60 ? 1 : 0) + " ساعة" : (m < 1 ? "ثوانٍ" : m + " دقيقة"); }
  draw();
};
})();
