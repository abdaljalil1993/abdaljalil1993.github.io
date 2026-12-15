/* The Academy: a simulated AWS account (IAM, S3, EC2, ELB, Auto Scaling, Lambda, SNS, SQS, EventBridge, Billing) and a CloudShell-style aws CLI.
   Everything runs in the browser on fake data: no real AWS account is touched. */
(function () {
"use strict";
var G = typeof window !== "undefined" ? window : global; var AWS = G.AWS = G.AWS || {};
var ACCT = "123456789012";
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function pad(n, w) { n = String(n); while (n.length < w) n = "0" + n; return n; }
function hexid(st, n) { st.seq = (st.seq || 1000) + 1; var h = (st.seq * 2654435761 >>> 0).toString(16) + (st.seq * 40503 >>> 0).toString(16); while (h.length < n) h += h; return h.slice(0, n); }
function uid(st, p, n) { return p + hexid(st, n || 17); }
function iso(t) { return new Date(t).toISOString().replace(/\.\d+Z$/, "Z"); }
function err(code, msg, op) { var e = new Error(msg); e.code = code; e.op = op; return e; }
AWS.err = err;

/* ------------------------------------------------------------------ pricing (approximate, us-east-1, USD) */
var PRICE = {
  ec2: { "t2.micro": 0.0116, "t3.micro": 0.0104, "t3.small": 0.0208, "t3.medium": 0.0416, "t3.large": 0.0832, "m5.large": 0.096, "c5.large": 0.085, "r5.large": 0.126, "g4dn.xlarge": 0.526 },
  spec: { "t2.micro": [1, 1], "t3.micro": [2, 1], "t3.small": [2, 2], "t3.medium": [2, 4], "t3.large": [2, 8], "m5.large": [2, 8], "c5.large": [2, 4], "r5.large": [2, 16], "g4dn.xlarge": [4, 16] },
  s3: { STANDARD: 0.023, INTELLIGENT_TIERING: 0.023, STANDARD_IA: 0.0125, ONEZONE_IA: 0.01, GLACIER_IR: 0.004, GLACIER: 0.0036, DEEP_ARCHIVE: 0.00099 },
  ebs: { gp3: 0.08, gp2: 0.10, io2: 0.125, st1: 0.045, sc1: 0.015 }, snap: 0.05, alb: 0.0225, lambdaReq: 0.2 / 1e6, sns: 0.5 / 1e6, sqs: 0.4 / 1e6
};
AWS.PRICE = PRICE;
var AMIS = [
  { id: "ami-0a3c3a20c09d6f377", name: "Amazon Linux 2023", os: "linux", user: "ec2-user" },
  { id: "ami-0e86e20dae9224db8", name: "Ubuntu Server 24.04 LTS", os: "linux", user: "ubuntu" },
  { id: "ami-0b72821e2f351e396", name: "Windows Server 2022 Base", os: "windows", user: "Administrator" }
];
AWS.AMIS = AMIS;
var REGIONS = [["us-east-1", "N. Virginia", 6], ["us-east-2", "Ohio", 3], ["us-west-2", "Oregon", 4], ["eu-west-1", "Ireland", 3], ["eu-central-1", "Frankfurt", 3], ["me-south-1", "Bahrain", 3], ["me-central-1", "UAE", 3], ["il-central-1", "Tel Aviv", 3], ["ap-south-1", "Mumbai", 3], ["ap-northeast-1", "Tokyo", 4], ["ap-southeast-1", "Singapore", 3], ["sa-east-1", "São Paulo", 3]];
AWS.REGIONS = REGIONS;
var TAKEN = { "test": 1, "bucket": 1, "my-bucket": 1, "data": 1, "backup": 1, "images": 1, "photos": 1, "logs": 1, "website": 1, "files": 1, "aws": 1, "assets": 1 };

/* ------------------------------------------------------------------ managed IAM policies */
var MANAGED = {
  AdministratorAccess: [{ Effect: "Allow", Action: "*", Resource: "*" }],
  ReadOnlyAccess: [{ Effect: "Allow", Action: ["*:Get*", "*:List*", "*:Describe*", "s3:HeadObject"], Resource: "*" }],
  PowerUserAccess: [{ Effect: "Allow", NotAction: ["iam:*", "organizations:*"], Resource: "*" }],
  IAMFullAccess: [{ Effect: "Allow", Action: "iam:*", Resource: "*" }],
  AmazonS3FullAccess: [{ Effect: "Allow", Action: "s3:*", Resource: "*" }],
  AmazonS3ReadOnlyAccess: [{ Effect: "Allow", Action: ["s3:Get*", "s3:List*", "s3:HeadObject"], Resource: "*" }],
  AmazonEC2FullAccess: [{ Effect: "Allow", Action: ["ec2:*", "elasticloadbalancing:*", "autoscaling:*", "cloudwatch:*"], Resource: "*" }],
  AmazonEC2ReadOnlyAccess: [{ Effect: "Allow", Action: ["ec2:Describe*", "elasticloadbalancing:Describe*", "autoscaling:Describe*"], Resource: "*" }],
  AmazonSNSFullAccess: [{ Effect: "Allow", Action: "sns:*", Resource: "*" }],
  AmazonSQSFullAccess: [{ Effect: "Allow", Action: "sqs:*", Resource: "*" }],
  AWSLambda_FullAccess: [{ Effect: "Allow", Action: ["lambda:*", "logs:*", "iam:PassRole"], Resource: "*" }],
  AWSLambdaBasicExecutionRole: [{ Effect: "Allow", Action: ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"], Resource: "*" }],
  AWSBillingReadOnlyAccess: [{ Effect: "Allow", Action: ["ce:Get*", "budgets:View*", "aws-portal:View*"], Resource: "*" }]
};
AWS.MANAGED = MANAGED;
function polArn(n) { return MANAGED[n] ? "arn:aws:iam::aws:policy/" + n : "arn:aws:iam::" + ACCT + ":policy/" + n; }
function polName(arn) { return String(arn).split("/").pop(); }

/* ------------------------------------------------------------------ state */
function newState() {
  var t0 = Date.UTC(2026, 0, 5, 9, 0, 0);
  return {
    v: 3, acct: ACCT, region: "us-east-1", seq: 1000, now: t0, start: t0,
    iam: { users: { admin: { name: "admin", groups: [], policies: ["AdministratorAccess"], inline: {}, keys: [{ id: "AKIAIOSFODNN7EXAMPLE", status: "Active" }], mfa: true, console: true, created: t0 } }, groups: {}, roles: {}, policies: {} },
    root: { mfa: false }, s3: {}, ec2: { instances: {}, sgs: {}, keys: {}, volumes: {}, snapshots: {}, templates: {} },
    elb: { lbs: {}, tgs: {} }, asg: {}, lambda: {}, logs: {}, sns: {}, sqs: {}, events: { rules: {} }, budgets: {}, cw: { alarms: {} },
    inbox: [], trail: [], fs: {}
  };
}
AWS.newState = newState;
function ensureDefaults(st) {
  if (!st.ec2.sgs["sg-0default"]) st.ec2.sgs["sg-0default"] = { id: "sg-0default", name: "default", desc: "default VPC security group", vpc: "vpc-0default", ingress: [], egress: [{ proto: "-1", port: "all", cidr: "0.0.0.0/0" }] };
}
AWS.ensureDefaults = ensureDefaults;
function trail(st, who, action, res, ok) { st.trail.push({ t: st.now, who: who, a: action, r: res, ok: ok !== false }); if (st.trail.length > 300) st.trail.shift(); }

/* ------------------------------------------------------------------ IAM policy evaluation */
function wild(p, s) { p = String(p); s = String(s); if (p === "*") return true; var re = new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "i"); return re.test(s); }
function arr(x) { return x == null ? [] : (Array.isArray(x) ? x : [x]); }
function ipIn(ip, cidr) { var p = cidr.split("/"), b = +(p[1] || 32), a = ip.split(".").reduce(function (s, x) { return s * 256 + (+x); }, 0), c = p[0].split(".").reduce(function (s, x) { return s * 256 + (+x); }, 0); if (!b) return true; var m = Math.pow(2, 32) - Math.pow(2, 32 - b); return Math.floor(a / Math.pow(2, 32 - b)) === Math.floor(c / Math.pow(2, 32 - b)) && m >= 0; }
function condOk(cond, ctx) {
  if (!cond) return true;
  for (var op in cond) for (var key in cond[op]) {
    var want = arr(cond[op][key]), have = ctx[key], neg = /^(StringNotEquals|NotIpAddress|StringNotLike)$/.test(op), ok;
    if (/^IpAddress|NotIpAddress$/.test(op)) ok = have ? want.some(function (c) { return ipIn(have, c); }) : false;
    else if (op === "Bool") ok = want.some(function (w) { return String(w) === String(!!have); });
    else if (/Like$/.test(op)) ok = want.some(function (w) { return wild(w, have); });
    else if (/^Numeric/.test(op)) { var hv = +have; ok = want.some(function (w) { w = +w; return op === "NumericLessThan" ? hv < w : op === "NumericGreaterThan" ? hv > w : op === "NumericLessThanEquals" ? hv <= w : op === "NumericGreaterThanEquals" ? hv >= w : hv === w; }); }
    else ok = want.some(function (w) { return String(w) === String(have); });
    if (neg) ok = !ok;
    if (!ok) return false;
  }
  return true;
}
function stmtMatches(s, action, resource, ctx, principal) {
  var am = s.NotAction ? !arr(s.NotAction).some(function (a) { return wild(a, action); }) : arr(s.Action).some(function (a) { return wild(a, action); });
  if (!am) return false;
  var rm = s.NotResource ? !arr(s.NotResource).some(function (r) { return wild(r, resource); }) : (s.Resource == null ? true : arr(s.Resource).some(function (r) { return wild(r, resource); }));
  if (!rm) return false;
  if (principal !== undefined && s.Principal !== undefined) {
    var P = s.Principal, pm = P === "*" || (P && (arr(P.AWS).some(function (x) { return x === "*" || x === principal || principal.indexOf(String(x).replace(/:root$/, "")) === 0; }) || arr(P.Service).some(function (x) { return x === principal; })));
    if (!pm) return false;
  }
  return condOk(s.Condition, ctx || {});
}
/* returns {decision:"Allow"|"ExplicitDeny"|"ImplicitDeny", by:[...]} for a list of [label, statements] */
function evaluate(sets, action, resource, ctx, principal) {
  var allow = [], deny = [];
  sets.forEach(function (set) { arr(set[1]).forEach(function (s, i) { if (stmtMatches(s, action, resource, ctx, principal)) (s.Effect === "Deny" ? deny : allow).push(set[0] + (s.Sid ? " · " + s.Sid : " #" + (i + 1))); }); });
  if (deny.length) return { decision: "ExplicitDeny", by: deny };
  if (allow.length) return { decision: "Allow", by: allow };
  return { decision: "ImplicitDeny", by: [] };
}
AWS.evaluate = evaluate; AWS.wild = wild;
function policyDoc(st, name) { if (MANAGED[name]) return MANAGED[name]; var p = st.iam.policies[name]; return p ? arr(p.doc.Statement) : []; }
function identitySets(st, who) {
  var u = st.iam.users[who], sets = [];
  if (!u) { var r = st.iam.roles[who]; if (r) { r.policies.forEach(function (p) { sets.push(["role/" + who + " ← " + p, policyDoc(st, p)]); }); Object.keys(r.inline || {}).forEach(function (k) { sets.push(["role/" + who + " inline " + k, arr(r.inline[k].Statement)]); }); } return sets; }
  u.policies.forEach(function (p) { sets.push(["user/" + who + " ← " + p, policyDoc(st, p)]); });
  Object.keys(u.inline || {}).forEach(function (k) { sets.push(["user/" + who + " inline " + k, arr(u.inline[k].Statement)]); });
  u.groups.forEach(function (g) { var G = st.iam.groups[g]; if (G) G.policies.forEach(function (p) { sets.push(["group/" + g + " ← " + p, policyDoc(st, p)]); }); });
  return sets;
}
AWS.identitySets = identitySets;
function authorize(st, who, action, resource, ctx) {
  if (who === "root") return { decision: "Allow", by: ["root user"] };
  var sets = identitySets(st, who), r = evaluate(sets, action, resource, ctx || {});
  // resource-based policy (S3 bucket policy) can also allow, or deny
  var m = /^arn:aws:s3:::([^/]+)/.exec(resource);
  if (m && st.s3[m[1]] && st.s3[m[1]].policy) {
    var rp = evaluate([["bucket policy " + m[1], arr(st.s3[m[1]].policy.Statement)]], action, resource, ctx || {}, "arn:aws:iam::" + ACCT + ":user/" + who);
    if (rp.decision === "ExplicitDeny") return rp;
    if (r.decision === "ImplicitDeny" && rp.decision === "Allow") return rp;
  }
  return r;
}
AWS.authorize = authorize;

/* ------------------------------------------------------------------ helpers per service */
function bucket(st, b, op) { var B = st.s3[b]; if (!B) throw err("NoSuchBucket", "The specified bucket does not exist", op); return B; }
function bucketNameError(n) {
  if (n.length < 3 || n.length > 63) return "Bucket name must be between 3 and 63 characters long";
  if (!/^[a-z0-9][a-z0-9.-]*[a-z0-9]$/.test(n)) return "Bucket name can contain only lowercase letters, numbers, dots (.), and hyphens (-), and must begin and end with a letter or number";
  if (/\.\./.test(n) || /^\d+\.\d+\.\d+\.\d+$/.test(n)) return "Bucket name must not contain two adjacent periods or be formatted as an IP address";
  if (/^xn--|-s3alias$/.test(n)) return "Bucket name uses a reserved prefix or suffix";
  return null;
}
AWS.bucketNameError = bucketNameError;
function curVersion(B, k) { var vs = B.objects[k]; if (!vs || !vs.length) return null; var v = vs[vs.length - 1]; return v.marker ? null : v; }
function listObjects(B, prefix) { return Object.keys(B.objects).sort().filter(function (k) { return k.indexOf(prefix || "") === 0 && curVersion(B, k); }).map(function (k) { return { k: k, v: curVersion(B, k) }; }); }
AWS.curVersion = curVersion; AWS.listObjects = listObjects;
function isPublicRead(st, b, k) {
  var B = st.s3[b]; if (!B) return { ok: false, why: "NoSuchBucket" };
  var v = curVersion(B, k); if (!v) return { ok: false, code: 404, why: "NoSuchKey" };
  var bpa = B.bpa;
  var r = B.policy ? evaluate([["bucket policy", arr(B.policy.Statement)]], "s3:GetObject", "arn:aws:s3:::" + b + "/" + k, {}, "*") : { decision: "ImplicitDeny" };
  if (r.decision === "Allow" && bpa.RestrictPublicBuckets) return { ok: false, code: 403, why: "Block Public Access (RestrictPublicBuckets) is on" };
  if (r.decision === "Allow") return { ok: true, why: r.by.join(", ") };
  if (r.decision === "ExplicitDeny") return { ok: false, code: 403, why: "Explicit Deny in bucket policy" };
  return { ok: false, code: 403, why: "No policy allows anonymous s3:GetObject (private by default)" };
}
AWS.isPublicRead = isPublicRead;
function putObject(st, b, k, body, opts) {
  var B = st.s3[b]; opts = opts || {};
  var v = { id: B.versioning === "Enabled" ? hexid(st, 32) : "null", size: opts.size != null ? opts.size : (body || "").length, body: body, type: opts.type || guessType(k), cls: opts.cls || "STANDARD", t: st.now, etag: '"' + hexid(st, 32) + '"' };
  B.objects[k] = B.objects[k] || [];
  if (B.versioning !== "Enabled") B.objects[k] = B.objects[k].filter(function (x) { return x.id !== "null"; });
  B.objects[k].push(v);
  fireS3(st, b, "ObjectCreated:Put", k, v);
  return v;
}
AWS.putObject = putObject;
function deleteObject(st, b, k, vid) {
  var B = st.s3[b], vs = B.objects[k] || [];
  if (vid) { B.objects[k] = vs.filter(function (x) { return x.id !== vid; }); if (!B.objects[k].length) delete B.objects[k]; return { VersionId: vid }; }
  if (B.versioning === "Enabled" || B.versioning === "Suspended") { var m = { id: B.versioning === "Enabled" ? hexid(st, 32) : "null", marker: true, t: st.now }; if (B.versioning === "Suspended") B.objects[k] = vs.filter(function (x) { return x.id !== "null"; }); (B.objects[k] = B.objects[k] || []).push(m); fireS3(st, b, "ObjectRemoved:DeleteMarkerCreated", k, m); return { DeleteMarker: true, VersionId: m.id }; }
  delete B.objects[k]; fireS3(st, b, "ObjectRemoved:Delete", k, {}); return {};
}
AWS.deleteObject = deleteObject;
function guessType(k) { var e = (k.split(".").pop() || "").toLowerCase(); return { html: "text/html", htm: "text/html", css: "text/css", js: "application/javascript", json: "application/json", txt: "text/plain", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", csv: "text/csv", pdf: "application/pdf", log: "text/plain", zip: "application/zip" }[e] || "binary/octet-stream"; }
function createBucket(st, name, region, who) {
  var e = bucketNameError(name); if (e) throw err("InvalidBucketName", e, "CreateBucket");
  if (st.s3[name]) throw err("BucketAlreadyOwnedByYou", "Your previous request to create the named bucket succeeded and you already own it.", "CreateBucket");
  if (TAKEN[name]) throw err("BucketAlreadyExists", "The requested bucket name is not available. The bucket namespace is shared by all users of the system. Please select a different name and try again.", "CreateBucket");
  st.s3[name] = { name: name, region: region || st.region, created: st.now, objects: {}, versioning: "Disabled", policy: null, bpa: { BlockPublicAcls: true, IgnorePublicAcls: true, BlockPublicPolicy: true, RestrictPublicBuckets: true }, website: null, lifecycle: [], notif: [], enc: "SSE-S3", eventbridge: false };
  return st.s3[name];
}
AWS.createBucket = createBucket;

/* ---- event delivery: SNS / SQS / Lambda / EventBridge ---- */
function arnName(arn) { return String(arn).split(":").pop(); }
function sqsSend(st, qname, body, attrs, extra) {
  var Q = st.sqs[qname]; if (!Q) return null;
  var m = { id: uid(st, "", 8) + "-" + hexid(st, 4) + "-" + hexid(st, 4) + "-" + hexid(st, 12), body: body, attrs: attrs || {}, sent: st.now, recv: 0, visibleAt: st.now + (Q.delay || 0) * 1000, group: extra && extra.group, handle: null };
  if (Q.fifo && extra && extra.dedup) { if (Q.msgs.some(function (x) { return x.dedup === extra.dedup; })) return { id: m.id, dup: true }; m.dedup = extra.dedup; }
  Q.msgs.push(m); Q.sent = (Q.sent || 0) + 1; return m;
}
AWS.sqsSend = sqsSend;
function filterOk(fp, attrs) {
  if (!fp) return true;
  for (var k in fp) { var a = attrs[k]; if (a == null) return false; var val = typeof a === "object" ? (a.StringValue != null ? a.StringValue : a.Value) : a; var ok = arr(fp[k]).some(function (c) { return typeof c === "object" ? (c.prefix != null ? String(val).indexOf(c.prefix) === 0 : (c["anything-but"] != null ? arr(c["anything-but"]).indexOf(val) < 0 : (c.numeric ? numCmp(+val, c.numeric) : false))) : String(c) === String(val); }); if (!ok) return false; }
  return true;
}
function numCmp(v, spec) { for (var i = 0; i < spec.length; i += 2) { var op = spec[i], n = +spec[i + 1]; if (!(op === ">" ? v > n : op === ">=" ? v >= n : op === "<" ? v < n : op === "<=" ? v <= n : v === n)) return false; } return true; }
function snsPublish(st, topic, msg, subject, attrs) {
  var T = st.sns[topic]; if (!T) throw err("NotFound", "Topic does not exist", "Publish");
  var id = hexid(st, 8) + "-" + hexid(st, 4) + "-" + hexid(st, 4) + "-" + hexid(st, 12), out = [];
  T.published = (T.published || 0) + 1;
  T.subs.forEach(function (s) {
    if (s.status !== "Confirmed") { out.push([s, "skipped (PendingConfirmation)"]); return; }
    if (!filterOk(s.filter, attrs || {})) { out.push([s, "filtered out"]); return; }
    if (s.proto === "email" || s.proto === "email-json") st.inbox.push({ t: st.now, kind: "email", to: s.endpoint, from: "AWS Notifications <no-reply@sns.amazonaws.com>", subject: subject || "AWS Notification Message", body: msg, topic: topic });
    else if (s.proto === "sms") st.inbox.push({ t: st.now, kind: "sms", to: s.endpoint, body: msg, topic: topic });
    else if (s.proto === "sqs") sqsSend(st, arnName(s.endpoint), s.raw ? msg : JSON.stringify({ Type: "Notification", MessageId: id, TopicArn: T.arn, Subject: subject || null, Message: msg, Timestamp: iso(st.now), MessageAttributes: attrs || {} }, null, 1));
    else if (s.proto === "lambda") lambdaInvokeAsync(st, arnName(s.endpoint), { Records: [{ EventSource: "aws:sns", Sns: { TopicArn: T.arn, Subject: subject || null, Message: msg, MessageAttributes: attrs || {} } }] });
    else if (s.proto === "https" || s.proto === "http") st.inbox.push({ t: st.now, kind: "http", to: s.endpoint, body: msg, topic: topic });
    out.push([s, "delivered"]);
  });
  return { MessageId: id, deliveries: out };
}
AWS.snsPublish = snsPublish;
function deliverTo(st, arn, payload, src) {
  if (/:sns:/.test(arn)) { try { snsPublish(st, arnName(arn), typeof payload === "string" ? payload : JSON.stringify(payload), src || null); } catch (e) { } }
  else if (/:sqs:/.test(arn)) sqsSend(st, arnName(arn), typeof payload === "string" ? payload : JSON.stringify(payload));
  else if (/:lambda:/.test(arn)) lambdaInvokeAsync(st, arnName(arn), payload);
}
function fireS3(st, b, ev, k, v) {
  var B = st.s3[b]; if (!B) return;
  var rec = { Records: [{ eventVersion: "2.1", eventSource: "aws:s3", awsRegion: B.region, eventTime: iso(st.now), eventName: ev, s3: { bucket: { name: b, arn: "arn:aws:s3:::" + b }, object: { key: k, size: v.size || 0, eTag: v.etag, versionId: v.id } } }] };
  B.notif.forEach(function (n) { if (arr(n.events).some(function (e) { return wild(e.replace(/^s3:/, ""), ev); }) && (!n.prefix || k.indexOf(n.prefix) === 0) && (!n.suffix || k.slice(-n.suffix.length) === n.suffix)) deliverTo(st, n.target, rec, "Amazon S3 Notification"); });
  if (B.eventbridge) emitEvent(st, { source: "aws.s3", "detail-type": /Created/.test(ev) ? "Object Created" : "Object Deleted", detail: { bucket: { name: b }, object: { key: k, size: v.size || 0 } } });
}
function matchPattern(p, ev) {
  for (var k in p) {
    var want = p[k], have = ev[k];
    if (Array.isArray(want)) { if (!want.some(function (w) { return typeof w === "object" ? (w.prefix != null ? String(have || "").indexOf(w.prefix) === 0 : (w.numeric ? numCmp(+have, w.numeric) : (w["anything-but"] != null ? arr(w["anything-but"]).indexOf(have) < 0 : (w.exists != null ? (have !== undefined) === w.exists : false)))) : String(w) === String(have); })) return false; }
    else if (typeof want === "object") { if (!have || typeof have !== "object" || !matchPattern(want, have)) return false; }
    else if (String(want) !== String(have)) return false;
  }
  return true;
}
AWS.matchPattern = matchPattern;
function emitEvent(st, e) {
  var ev = { version: "0", id: hexid(st, 8) + "-" + hexid(st, 4), "detail-type": e["detail-type"], source: e.source, account: ACCT, time: iso(st.now), region: st.region, resources: e.resources || [], detail: e.detail || {} };
  var hits = [];
  Object.keys(st.events.rules).forEach(function (n) { var R = st.events.rules[n]; if (R.state === "ENABLED" && R.pattern && matchPattern(R.pattern, ev)) { R.fired = (R.fired || 0) + 1; hits.push(n); R.targets.forEach(function (t) { deliverTo(st, t.arn, ev, "EventBridge: " + n); }); } });
  return { ev: ev, rules: hits };
}
AWS.emitEvent = emitEvent;

/* ---- Lambda: real JavaScript, run synchronously in a sandbox ---- */
function logTo(st, group, lines) { var G = st.logs[group] = st.logs[group] || { name: group, events: [] }; lines.forEach(function (l) { G.events.push({ t: st.now, m: l }); }); if (G.events.length > 400) G.events.splice(0, G.events.length - 400); }
function lambdaRun(st, name, event) {
  var F = st.lambda[name]; if (!F) throw err("ResourceNotFoundException", "Function not found: arn:aws:lambda:" + st.region + ":" + ACCT + ":function:" + name, "Invoke");
  var out = [], req = hexid(st, 8) + "-" + hexid(st, 4) + "-" + hexid(st, 4) + "-" + hexid(st, 12), t0 = Date.now(), result, error = null;
  var con = { log: function () { out.push(iso(st.now) + "\t" + req + "\tINFO\t" + [].map.call(arguments, function (a) { return typeof a === "string" ? a : JSON.stringify(a); }).join(" ")); } };
  con.info = con.log; con.error = function () { out.push(iso(st.now) + "\t" + req + "\tERROR\t" + [].join.call(arguments, " ")); }; con.warn = con.log;
  try {
    var exp = {}, mod = { exports: exp };
    var fn = new Function("exports", "module", "console", "require", "process", '"use strict";\n' + F.code + "\n;return module.exports.handler||exports.handler||(typeof handler==='function'?handler:null);");
    var h = fn(exp, mod, con, function (m) { throw new Error("Cannot find module '" + m + "' (the simulator runs plain JavaScript only)"); }, { env: F.env || {} });
    if (!h) throw new Error("Handler 'handler' missing on module 'index'");
    result = h(event, { functionName: name, awsRequestId: req, getRemainingTimeInMillis: function () { return F.timeout * 1000; } });
    if (result && typeof result.then === "function") { var done = false, val, rej; result.then(function (v) { done = true; val = v; }, function (e) { done = true; rej = e; }); result = { __p: result, get: function () { return done ? (rej ? { error: rej } : { val: val }) : null; } }; }
  } catch (e) { error = e; }
  F.invocations = (F.invocations || 0) + 1;
  var dur = Math.max(1, Date.now() - t0 + 2);
  logTo(st, "/aws/lambda/" + name, ["START RequestId: " + req + " Version: $LATEST"].concat(out, error ? [iso(st.now) + "\t" + req + "\tERROR\tInvoke Error\t" + JSON.stringify({ errorType: error.name || "Error", errorMessage: error.message })] : [], ["END RequestId: " + req, "REPORT RequestId: " + req + "\tDuration: " + dur.toFixed(2) + " ms\tBilled Duration: " + dur + " ms\tMemory Size: " + F.memory + " MB\tMax Memory Used: " + (52 + (F.invocations % 7)) + " MB"]));
  return { req: req, result: result, error: error, logs: out };
}
AWS.lambdaRun = lambdaRun;
function lambdaInvokeAsync(st, name, event) { try { var r = lambdaRun(st, name, event); if (r.error) { var F = st.lambda[name]; if (F && F.dlq) deliverTo(st, F.dlq, event); } } catch (e) { } }

/* ---- time: advancing the clock runs schedules, lifecycle rules, EC2 transitions ---- */
function tick(st, ms) {
  var target = st.now + ms, step = Math.min(ms, 60000);
  while (st.now < target) {
    var nxt = Math.min(target, st.now + step), prev = st.now; st.now = nxt;
    Object.keys(st.events.rules).forEach(function (n) { var R = st.events.rules[n]; if (R.state !== "ENABLED" || !R.every) return; R.last = R.last || prev; while (R.last + R.every <= st.now) { R.last += R.every; R.fired = (R.fired || 0) + 1; R.targets.forEach(function (t) { deliverTo(st, t.arn, { version: "0", "detail-type": "Scheduled Event", source: "aws.events", time: iso(R.last), resources: ["arn:aws:events:" + st.region + ":" + ACCT + ":rule/" + n], detail: {} }, "EventBridge: " + n); }); } });
    if (ms >= 3600000) step = Math.min(ms, 3600000 * 6);
  }
  ec2Settle(st); lifecycle(st); billingAlerts(st);
}
AWS.tick = tick;
function lifecycle(st) {
  Object.keys(st.s3).forEach(function (b) {
    var B = st.s3[b]; B.lifecycle.forEach(function (r) {
      if (r.status !== "Enabled") return;
      Object.keys(B.objects).forEach(function (k) {
        if (r.prefix && k.indexOf(r.prefix) !== 0) return;
        var vs = B.objects[k], cur = vs[vs.length - 1]; if (!cur) return;
        var age = (st.now - cur.t) / 864e5;
        (r.transitions || []).forEach(function (t) { if (!cur.marker && age >= t.days && rank(cur.cls) < rank(t.cls)) cur.cls = t.cls; });
        if (r.expire && !cur.marker && age >= r.expire) deleteObject(st, b, k);
        if (r.ncExpire) { B.objects[k] = (B.objects[k] || []).filter(function (v, i, a) { return i === a.length - 1 || (st.now - (a[i + 1] ? a[i + 1].t : st.now)) / 864e5 < r.ncExpire; }); }
      });
    });
  });
}
function rank(c) { return ["STANDARD", "INTELLIGENT_TIERING", "STANDARD_IA", "ONEZONE_IA", "GLACIER_IR", "GLACIER", "DEEP_ARCHIVE"].indexOf(c); }
function ec2Settle(st) {
  Object.keys(st.ec2.instances).forEach(function (id) {
    var I = st.ec2.instances[id], dt = st.now - I.changed;
    if (I.state === "pending" && dt >= 15000) setState(st, I, "running");
    else if (I.state === "stopping" && dt >= 15000) setState(st, I, "stopped");
    else if (I.state === "shutting-down" && dt >= 15000) setState(st, I, "terminated");
    if (I.state === "running") I.uptime = (I.uptime || 0);
  });
  Object.keys(st.asg).forEach(function (n) { asgReconcile(st, n); });
}
function setState(st, I, s) {
  var old = I.state; if (old === s) return;
  if (old === "running") I.uptime = (I.uptime || 0) + (st.now - I.since);
  I.state = s; I.changed = st.now; if (s === "running") I.since = st.now;
  if (s === "running" && !I.publicIp && I.publicNet) I.publicIp = "54." + (80 + (st.seq % 150)) + "." + (st.seq * 7 % 250) + "." + (st.seq * 13 % 250);
  if (s === "stopped" || s === "terminated") I.publicIp = null;
  emitEvent(st, { source: "aws.ec2", "detail-type": "EC2 Instance State-change Notification", resources: ["arn:aws:ec2:" + st.region + ":" + ACCT + ":instance/" + I.id], detail: { "instance-id": I.id, state: s } });
}
AWS.setState = setState;
function runInstance(st, o) {
  var id = "i-0" + hexid(st, 16), az = o.az || st.region + "abc".charAt(st.seq % 3);
  var I = { id: id, ami: o.ami || AMIS[0].id, type: o.type || "t3.micro", key: o.key || null, sgs: o.sgs && o.sgs.length ? o.sgs : ["sg-0default"], az: az, state: "pending", changed: st.now, launched: st.now, since: 0, uptime: 0, privateIp: "172.31." + (st.seq % 64) + "." + (10 + st.seq % 200), publicNet: o.publicNet !== false, publicIp: null, name: o.name || "", userData: o.userData || "", asg: o.asg || null, vol: null, cpu: 3 };
  st.ec2.instances[id] = I;
  var vid = "vol-0" + hexid(st, 16); st.ec2.volumes[vid] = { id: vid, size: 8, type: "gp3", az: az, state: "in-use", attached: id, device: "/dev/xvda", root: true, created: st.now };
  I.vol = vid;
  emitEvent(st, { source: "aws.ec2", "detail-type": "EC2 Instance State-change Notification", detail: { "instance-id": id, state: "pending" } });
  return I;
}
AWS.runInstance = runInstance;
function asgReconcile(st, n) {
  var G = st.asg[n]; if (!G) return;
  var live = Object.keys(st.ec2.instances).map(function (k) { return st.ec2.instances[k]; }).filter(function (I) { return I.asg === n && /pending|running/.test(I.state); });
  // health: replace instances marked unhealthy
  live.forEach(function (I) { if (I.unhealthy) { setState(st, I, "shutting-down"); G.activity.push([st.now, "Terminating " + I.id + " (unhealthy)"]); } });
  live = live.filter(function (I) { return !I.unhealthy; });
  // target tracking on average CPU
  if (G.policy && live.length) { var want = Math.ceil(live.length * G.load / G.policy.target); want = Math.max(G.min, Math.min(G.max, want)); if (want !== G.desired && st.now - (G.lastScale || 0) >= 60000) { G.activity.push([st.now, (want > G.desired ? "Scale out " : "Scale in ") + G.desired + " → " + want + " (avg CPU " + Math.round(G.load / Math.max(1, live.length) * live.length / live.length) + "% vs target " + G.policy.target + "%)"]); G.desired = want; G.lastScale = st.now; } }
  var azs = G.azs.length ? G.azs : [st.region + "a"];
  while (live.length < G.desired) { var cnt = {}; azs.forEach(function (a) { cnt[a] = 0; }); live.forEach(function (I) { cnt[I.az] = (cnt[I.az] || 0) + 1; }); var az = azs.slice().sort(function (a, b) { return cnt[a] - cnt[b]; })[0]; var T = st.ec2.templates[G.template] || {}; var I = runInstance(st, { ami: T.ami, type: T.type, sgs: T.sgs, key: T.key, az: az, asg: n, name: n }); live.push(I); G.activity.push([st.now, "Launching " + I.id + " in " + az]); }
  while (live.length > G.desired) { var I2 = live.pop(); setState(st, I2, "shutting-down"); G.activity.push([st.now, "Terminating " + I2.id]); }
  live.forEach(function (I) { I.cpu = Math.min(100, Math.round(G.load / live.length)); });
  if (G.tg && st.elb.tgs[G.tg]) { var TG = st.elb.tgs[G.tg]; live.forEach(function (I) { if (TG.targets.indexOf(I.id) < 0) TG.targets.push(I.id); }); TG.targets = TG.targets.filter(function (t) { var I = st.ec2.instances[t]; return I && I.state !== "terminated"; }); }
}
AWS.asgReconcile = asgReconcile;
function targetHealth(st, I) { if (!I) return "unused"; if (I.state === "running") return st.now - I.since > 20000 && !I.unhealthy ? "healthy" : (I.unhealthy ? "unhealthy" : "initial"); if (I.state === "pending") return "initial"; return "unused"; }
AWS.targetHealth = targetHealth;

/* ---- billing ---- */
function costs(st) {
  var hours = (st.now - st.start) / 36e5, lines = [];
  var ec2 = 0; Object.keys(st.ec2.instances).forEach(function (k) { var I = st.ec2.instances[k], up = (I.uptime || 0) + (I.state === "running" ? st.now - I.since : 0); ec2 += up / 36e5 * (PRICE.ec2[I.type] || 0.05); });
  var month = function (perGBmo, gb) { return perGBmo * gb * hours / 730; };
  var s3 = 0, s3gb = 0; Object.keys(st.s3).forEach(function (b) { Object.keys(st.s3[b].objects).forEach(function (k) { st.s3[b].objects[k].forEach(function (v) { if (v.marker) return; var gb = (v.size || 0) / 1073741824; s3gb += gb; s3 += month(PRICE.s3[v.cls] || 0.023, gb); }); }); });
  var ebs = 0; Object.keys(st.ec2.volumes).forEach(function (k) { var V = st.ec2.volumes[k]; if (V.state !== "deleted") ebs += month(PRICE.ebs[V.type] || 0.08, V.size); });
  var snap = 0; Object.keys(st.ec2.snapshots).forEach(function (k) { snap += month(PRICE.snap, st.ec2.snapshots[k].size * 0.4); });
  var alb = 0; Object.keys(st.elb.lbs).forEach(function (k) { alb += (st.now - st.elb.lbs[k].created) / 36e5 * PRICE.alb; });
  var lam = 0; Object.keys(st.lambda).forEach(function (k) { lam += (st.lambda[k].invocations || 0) * PRICE.lambdaReq; });
  lines.push(["Amazon EC2 (compute)", ec2], ["Amazon EBS (volumes)", ebs], ["EBS snapshots", snap], ["Amazon S3 (" + s3gb.toFixed(2) + " GB)", s3], ["Elastic Load Balancing", alb], ["AWS Lambda", lam]);
  var total = lines.reduce(function (s, l) { return s + l[1]; }, 0);
  return { lines: lines, total: total, hours: hours };
}
AWS.costs = costs;
function billingAlerts(st) {
  var c = costs(st).total;
  Object.keys(st.budgets).forEach(function (n) { var B = st.budgets[n]; (B.alerts || []).forEach(function (a) { if (!a.sent && c >= B.limit * a.pct / 100) { a.sent = st.now; st.inbox.push({ t: st.now, kind: "email", to: a.email, from: "AWS Budgets <budgets@costalerts.amazonaws.com>", subject: "AWS Budgets: " + n + " has exceeded your alert threshold", body: "You requested that we alert you when the ACTUAL Cost associated with your " + n + " budget is greater than " + a.pct + "% ($" + (B.limit * a.pct / 100).toFixed(2) + ") for the current month. The ACTUAL Cost associated with this budget is $" + c.toFixed(2) + "." }); } }); });
}
AWS.billingAlerts = billingAlerts;

/* ================================================================== CLI ================================================================== */
function shellSplit(line) {
  var out = [], cur = "", q = null, has = false;
  for (var i = 0; i < line.length; i++) {
    var c = line[i];
    if (q) { if (c === q) q = null; else if (c === "\\" && q === '"' && i + 1 < line.length) cur += line[++i]; else cur += c; continue; }
    if (c === "'" || c === '"') { q = c; has = true; continue; }
    if (c === "\\" && i + 1 < line.length) { cur += line[++i]; has = true; continue; }
    if (/\s/.test(c)) { if (cur || has) out.push(cur); cur = ""; has = false; continue; }
    if (c === ">" ) { if (cur || has) out.push(cur); cur = ""; has = false; if (line[i + 1] === ">") { out.push(">>"); i++; } else out.push(">"); continue; }
    cur += c;
  }
  if (q) throw err("ParseError", "unterminated quote");
  if (cur || has) out.push(cur);
  return out;
}
AWS.shellSplit = shellSplit;
var MULTI = { "instance-ids": 1, "security-group-ids": 1, "action-names": 1, "resource-arns": 1, "targets": 1, "subnets": 1, "availability-zones": 1, "filters": 1, "alarm-actions": 1, "target-group-arns": 1, "attribute-names": 1, "tag-specifications": 1 };
function parseArgs(toks) {
  var pos = [], o = {};
  for (var i = 0; i < toks.length; i++) {
    var t = toks[i];
    if (/^--/.test(t)) { var k = t.slice(2), eq = k.indexOf("="); if (eq > 0) { o[k.slice(0, eq)] = k.slice(eq + 1); continue; } var vals = []; while (i + 1 < toks.length && !/^--[a-z]/.test(toks[i + 1]) && (MULTI[k] || !vals.length)) vals.push(toks[++i]); o[k] = vals.length === 0 ? true : (vals.length === 1 ? vals[0] : vals); }
    else pos.push(t);
  }
  return { pos: pos, o: o };
}
function shorthand(s) { // a=b,c=d  or JSON
  if (typeof s !== "string") return s;
  var t = s.trim(); if (/^[\[{]/.test(t)) { try { return JSON.parse(t); } catch (e) { throw err("ParamValidation", "Invalid JSON: " + e.message); } }
  var o = {}; t.split(",").forEach(function (p) { var i = p.indexOf("="); if (i > 0) { var v = p.slice(i + 1); o[p.slice(0, i)] = v === "true" ? true : v === "false" ? false : (/^\d+$/.test(v) ? +v : v); } });
  return o;
}
function CLI(st, opts) { this.st = st; this.opts = opts || {}; this.profile = "default"; }
var CP = CLI.prototype;
CP.who = function (o) { var p = o.profile || "default"; if (p === "default") return "admin"; var u = this.st.iam.users[p]; if (!u) throw err("ProfileNotFound", "The config profile (" + p + ") could not be found"); if (!u.keys.some(function (k) { return k.status === "Active"; })) throw err("InvalidClientTokenId", "The security token included in the request is invalid (user " + p + " has no active access key: run aws iam create-access-key --user-name " + p + ")"); return p; };
CP.need = function (who, action, res, op) {
  var r = authorize(this.st, who, action, res, { "aws:SourceIp": "203.0.113.25", "aws:MultiFactorAuthPresent": false, "aws:RequestedRegion": this.st.region });
  trail(this.st, who, action, res, r.decision === "Allow");
  if (r.decision !== "Allow") throw err("AccessDenied", "User: arn:aws:iam::" + ACCT + ":user/" + who + " is not authorized to perform: " + action + " on resource: " + res + " because " + (r.decision === "ExplicitDeny" ? "an explicit deny in " + r.by[0] : "no identity-based policy allows the " + action + " action"), op);
};
CP.file = function (ref) { // file://x  fileb://x  or literal
  if (typeof ref !== "string") return ref;
  var m = /^fileb?:\/\/(.+)$/.exec(ref); if (!m) return ref;
  var f = this.st.fs[m[1]]; if (f == null) throw err("ParamValidation", "Error parsing parameter: Unable to load paramfile " + ref + ", text contents could not be decoded: No such file or directory");
  return f;
};
CP.json = function (ref, what) { var t = this.file(ref); if (typeof t === "object") return t; try { return JSON.parse(t); } catch (e) { var s = shorthand(t); if (s && Object.keys(s).length) return s; throw err("MalformedPolicyDocument", (what || "Document") + " is not valid JSON: " + e.message); } };
CP.req = function (o, k) { if (o[k] == null || o[k] === true) throw err("ParamValidation", "the following arguments are required: --" + k); return o[k]; };

CP.run = function (line) {
  var st = this.st, self = this;
  line = line.trim(); if (!line) return "";
  var redir = null, toks = shellSplit(line), ri = toks.indexOf(">") >= 0 ? toks.indexOf(">") : toks.indexOf(">>");
  if (ri >= 0) { redir = { file: toks[ri + 1], app: toks[ri] === ">>" }; toks = toks.slice(0, ri); }
  var cmd = toks[0], out;
  if (cmd === "aws") out = this.aws(toks.slice(1));
  else out = this.builtin(cmd, toks.slice(1));
  if (out && typeof out.then === "function") return out.then(function (x) { if (redir && redir.file) { st.fs[redir.file] = (redir.app && st.fs[redir.file] ? st.fs[redir.file] : "") + (x || "") + "\n"; return ""; } return x; });
  if (redir && redir.file) { st.fs[redir.file] = (redir.app && st.fs[redir.file] ? st.fs[redir.file] : "") + (out == null ? "" : out) + (out ? "\n" : ""); return ""; }
  return out;
};
CP.builtin = function (cmd, a) {
  var st = this.st;
  switch (cmd) {
    case "help": return HELP;
    case "clear": return { clear: true };
    case "ls": return Object.keys(st.fs).sort().map(function (f) { var v = st.fs[f]; return (typeof v === "object" && v.zip ? "📦 " : "") + f + "  (" + (typeof v === "string" ? v.length : (v.size || 0)) + " bytes)"; }).join("\n") || "(empty)";
    case "cat": var f = st.fs[a[0]]; if (f == null) throw err("Shell", "cat: " + a[0] + ": No such file or directory"); return typeof f === "string" ? f : "(binary file, " + (f.size || 0) + " bytes)";
    case "echo": return a.join(" ");
    case "rm": a.forEach(function (x) { delete st.fs[x]; }); return "";
    case "zip": var name = a[0], files = a.slice(1).filter(function (x) { return x !== "-r"; }); if (!name || !files.length) throw err("Shell", "usage: zip function.zip index.js"); var z = { zip: true, files: {}, size: 0 }; files.forEach(function (x) { if (st.fs[x] == null) throw err("Shell", "zip warning: name not matched: " + x); z.files[x] = st.fs[x]; z.size += String(st.fs[x]).length; }); st.fs[name] = z; return "  adding: " + files.join("\n  adding: ") + " (deflated 42%)";
    case "sleep": var s = parseFloat(a[0] || "1"); var mult = /m$/.test(a[0] || "") ? 60 : (/h$/.test(a[0] || "") ? 3600 : (/d$/.test(a[0] || "") ? 86400 : 1)); tick(st, s * mult * 1000); return "⏩ +" + a[0] + "  (" + iso(st.now) + ")";
    case "date": return new Date(st.now).toUTCString();
    case "whoami": return "cloudshell-user";
    case "edit": case "nano": case "vi": case "vim": return { edit: a[0] };
    case "curl": return this.curl(a);
    case "history": return "(use ↑ / ↓)";
    case "pwd": return "/home/cloudshell-user";
  }
  throw err("Shell", "bash: " + cmd + ": command not found  (try: help)");
};
CP.curl = function (a) {
  var st = this.st, url = a.filter(function (x) { return !/^-/.test(x); })[0] || "";
  var m = /^https?:\/\/([a-z0-9.-]+)\.s3(?:[.-]website)?[.-]([a-z0-9-]+)?\.?amazonaws\.com\/?(.*)$/.exec(url) || /^https?:\/\/([a-z0-9.-]+)\.s3\.amazonaws\.com\/?(.*)$/.exec(url);
  if (!m) { var w = /^https?:\/\/([a-z0-9.-]+)\.s3-website-[a-z0-9-]+\.amazonaws\.com\/?(.*)$/.exec(url); if (w) m = [0, w[1], "", w[2]]; }
  if (!m) return "curl: (6) Could not resolve host (the simulator only knows S3 URLs and the ALB DNS names)";
  var b = m[1], rest = m[3] != null ? m[3] : m[2], parts = rest.split("?"), key = decodeURIComponent(parts[0] || ""), qs = parts[1] || "", B = st.s3[b];
  if (!B) return '<?xml version="1.0" encoding="UTF-8"?>\n<Error><Code>NoSuchBucket</Code><Message>The specified bucket does not exist</Message></Error>';
  var site = /s3-website/.test(url);
  if (site) { if (!B.website) return "404 Not Found\nCode: NoSuchWebsiteConfiguration"; if (!key || /\/$/.test(key)) key += B.website.index; }
  if (/X-Amz-Signature/.test(qs)) { var exp = +((/X-Amz-Expires=(\d+)/.exec(qs) || [])[1] || 0), at = +((/X-Amz-Date=(\d+)/.exec(qs) || [])[1] || 0); var v0 = curVersion(B, key); if (st.now > at + exp * 1000) return "<Error><Code>AccessDenied</Code><Message>Request has expired</Message></Error>"; return v0 ? String(v0.body || "(binary " + v0.size + " bytes)") : "<Error><Code>NoSuchKey</Code></Error>"; }
  var r = isPublicRead(st, b, key);
  if (!r.ok) { if (site && r.code === 404 && B.website.error) { var e = curVersion(B, B.website.error); if (e && isPublicRead(st, b, B.website.error).ok) return "HTTP/1.1 404 Not Found\n\n" + e.body; } return "HTTP/1.1 " + (r.code || 403) + " " + (r.code === 404 ? "Not Found" : "Forbidden") + "\n<Error><Code>" + (r.code === 404 ? "NoSuchKey" : "AccessDenied") + "</Code><Message>" + (r.code === 404 ? "The specified key does not exist." : "Access Denied") + "</Message></Error>\n# why: " + r.why; }
  var v = curVersion(B, key); return "HTTP/1.1 200 OK\nContent-Type: " + v.type + "\n\n" + (v.body != null ? v.body : "(binary " + v.size + " bytes)");
};
var HELP = "CloudShell (simulated) — commands:\n  aws <service> <command> [--options]     e.g. aws s3 ls, aws ec2 describe-instances\n  aws <service> help                       list supported commands for a service\n  ls | cat FILE | edit FILE | echo TEXT > FILE | zip OUT.zip FILES | rm FILE\n  curl URL        fetch an S3 object or website URL anonymously\n  sleep 30 | 5m | 2h | 30d   advance the simulated clock\n  clear\nServices: sts iam s3 s3api ec2 elbv2 autoscaling lambda logs sns sqs events ce budgets cloudwatch\nTip: add --profile USER to run a command as another IAM user (after aws iam create-access-key).";

CP.aws = function (t) {
  if (!t.length || t[0] === "help") return HELP;
  var svc = t[0], op = t[1], A = parseArgs(t.slice(2)), o = A.o;
  if (o.region && o.region !== true) this.region = o.region;
  if (svc === "--version") return "aws-cli/2.22.0 Python/3.12.6 Linux/6.1 exec-env/CloudShell (simulated)";
  if (svc === "configure") { this.st.ran = this.st.ran || {}; this.st.ran["configure " + op] = 1; return this.configure(op, A); }
  var S = SVC[svc]; if (!S) throw err("CLI", "aws: error: argument command: Invalid choice: '" + svc + "'\nValid choices are: " + Object.keys(SVC).join(", "));
  if (!op || op === "help") return svc + " commands (simulated):\n  " + Object.keys(S).join("\n  ");
  var f = S[op]; if (!f) throw err("CLI", "aws: error: argument operation: Invalid choice: '" + op + "'. Valid choices: " + Object.keys(S).join(", "));
  var who = this.who(o), self = this;
  this.st.ran = this.st.ran || {}; var rk = svc + " " + op + (who !== "admin" ? "@" + who : "");
  var res; try { res = f.call(this, o, A.pos, who); } catch (e) { this.st.ran[rk + "!"] = 1; if (this.onChange) this.onChange(); throw e; }
  this.st.ran[rk] = 1;
  this.st.lastCmd = svc + " " + op;
  if (res && typeof res.then === "function") return res.then(function (x) { if (self.onChange) self.onChange(); return self.format(x, o); });
  if (this.onChange) this.onChange();
  return this.format(res, o);
};
CP.format = function (res, o) {
  if (res == null || res === "") return "";
  if (typeof res === "string") return res;
  if (o.query && o.query !== true) res = query(res, o.query);
  if (o.output === "text") return textOut(res);
  if (o.output === "table") return textOut(res);
  return JSON.stringify(res, null, 4);
};
function textOut(v) { if (v == null) return ""; if (typeof v !== "object") return String(v); if (Array.isArray(v)) return v.map(textOut).join(v.every(function (x) { return typeof x !== "object"; }) ? "\t" : "\n"); return Object.keys(v).map(function (k) { return typeof v[k] === "object" ? textOut(v[k]) : v[k]; }).join("\t"); }
function query(v, q) { // tiny JMESPath subset: a.b[].c, a[0].b, [].x, length(x)
  q = String(q).trim(); var parts = q.match(/[A-Za-z0-9_]+|\[\d*\]|\[\*\]/g) || [], cur = [v], flat = false;
  parts.forEach(function (p) {
    if (p === "[]" || p === "[*]") { flat = true; cur = [].concat.apply([], cur.map(function (x) { return Array.isArray(x) ? x : []; })); return; }
    var m = /^\[(\d+)\]$/.exec(p); if (m) { cur = cur.map(function (x) { return Array.isArray(x) ? x[+m[1]] : undefined; }).filter(function (x) { return x !== undefined; }); return; }
    cur = cur.map(function (x) { return x && typeof x === "object" ? x[p] : undefined; }).filter(function (x) { return x !== undefined; });
  });
  return flat ? cur : cur[0];
}
CP.configure = function (op, A) {
  var st = this.st;
  if (op === "list") return "      Name                    Value             Type    Location\n      ----                    -----             ----    --------\n   profile                <not set>             None    None\n access_key     ****************MPLE shared-credentials-file\n secret_key     ****************EKEY shared-credentials-file\n    region                " + st.region + "      env    ['AWS_REGION', 'AWS_DEFAULT_REGION']";
  if (op === "get") return A.pos[0] === "region" ? st.region : "";
  if (op === "set") { if (A.pos[0] === "region") { st.region = A.pos[1]; return ""; } return ""; }
  return "AWS Access Key ID [****************MPLE]: \nAWS Secret Access Key [****************EKEY]: \nDefault region name [" + st.region + "]: \nDefault output format [json]: ";
};

/* ------------------------------------------------------------------ services */
var SVC = {};
var arnUser = function (n) { return "arn:aws:iam::" + ACCT + ":user/" + n; };
SVC.sts = {
  "get-caller-identity": function (o, p, who) { return { UserId: "AIDA" + hexid(this.st, 16).toUpperCase(), Account: ACCT, Arn: arnUser(who) }; }
};
SVC.iam = {
  "list-users": function (o, p, who) { this.need(who, "iam:ListUsers", "arn:aws:iam::" + ACCT + ":user/*", "ListUsers"); var st = this.st; return { Users: Object.keys(st.iam.users).map(function (n) { return { Path: "/", UserName: n, UserId: "AIDA" + n.toUpperCase().replace(/[^A-Z]/g, "X").slice(0, 6) + "EXAMPLE", Arn: arnUser(n), CreateDate: iso(st.iam.users[n].created) }; }) }; },
  "create-user": function (o, p, who) { var n = this.req(o, "user-name"); this.need(who, "iam:CreateUser", arnUser(n), "CreateUser"); if (this.st.iam.users[n]) throw err("EntityAlreadyExists", "User with name " + n + " already exists.", "CreateUser"); this.st.iam.users[n] = { name: n, groups: [], policies: [], inline: {}, keys: [], mfa: false, console: false, created: this.st.now }; return { User: { Path: "/", UserName: n, Arn: arnUser(n), CreateDate: iso(this.st.now) } }; },
  "delete-user": function (o, p, who) { var n = this.req(o, "user-name"); this.need(who, "iam:DeleteUser", arnUser(n), "DeleteUser"); var u = this.st.iam.users[n]; if (!u) throw err("NoSuchEntity", "The user with name " + n + " cannot be found.", "DeleteUser"); if (u.policies.length || u.groups.length || u.keys.length) throw err("DeleteConflict", "Cannot delete entity, must detach all policies, remove from groups and delete access keys first.", "DeleteUser"); delete this.st.iam.users[n]; return ""; },
  "create-group": function (o, p, who) { var n = this.req(o, "group-name"); this.need(who, "iam:CreateGroup", "arn:aws:iam::" + ACCT + ":group/" + n, "CreateGroup"); if (this.st.iam.groups[n]) throw err("EntityAlreadyExists", "Group with name " + n + " already exists.", "CreateGroup"); this.st.iam.groups[n] = { name: n, policies: [] }; return { Group: { GroupName: n, Arn: "arn:aws:iam::" + ACCT + ":group/" + n } }; },
  "list-groups": function (o, p, who) { this.need(who, "iam:ListGroups", "*", "ListGroups"); var st = this.st; return { Groups: Object.keys(st.iam.groups).map(function (g) { return { GroupName: g, Arn: "arn:aws:iam::" + ACCT + ":group/" + g }; }) }; },
  "add-user-to-group": function (o, p, who) { var g = this.req(o, "group-name"), n = this.req(o, "user-name"); this.need(who, "iam:AddUserToGroup", "arn:aws:iam::" + ACCT + ":group/" + g, "AddUserToGroup"); var u = this.st.iam.users[n], G = this.st.iam.groups[g]; if (!u || !G) throw err("NoSuchEntity", "The " + (!u ? "user " + n : "group " + g) + " cannot be found.", "AddUserToGroup"); if (u.groups.indexOf(g) < 0) u.groups.push(g); return ""; },
  "remove-user-from-group": function (o, p, who) { var g = this.req(o, "group-name"), n = this.req(o, "user-name"); this.need(who, "iam:RemoveUserFromGroup", "*", "RemoveUserFromGroup"); var u = this.st.iam.users[n]; if (u) u.groups = u.groups.filter(function (x) { return x !== g; }); return ""; },
  "get-group": function (o, p, who) { var g = this.req(o, "group-name"), st = this.st; return { Group: { GroupName: g }, Users: Object.keys(st.iam.users).filter(function (n) { return st.iam.users[n].groups.indexOf(g) >= 0; }).map(function (n) { return { UserName: n, Arn: arnUser(n) }; }) }; },
  "attach-user-policy": function (o, p, who) { return attach.call(this, "user", o, who); },
  "attach-group-policy": function (o, p, who) { return attach.call(this, "group", o, who); },
  "attach-role-policy": function (o, p, who) { return attach.call(this, "role", o, who); },
  "detach-user-policy": function (o, p, who) { return detach.call(this, "user", o, who); },
  "detach-group-policy": function (o, p, who) { return detach.call(this, "group", o, who); },
  "detach-role-policy": function (o, p, who) { return detach.call(this, "role", o, who); },
  "list-attached-user-policies": function (o) { var u = this.st.iam.users[this.req(o, "user-name")]; if (!u) throw err("NoSuchEntity", "user not found"); return { AttachedPolicies: u.policies.map(function (n) { return { PolicyName: n, PolicyArn: polArn(n) }; }) }; },
  "list-attached-group-policies": function (o) { var g = this.st.iam.groups[this.req(o, "group-name")]; if (!g) throw err("NoSuchEntity", "group not found"); return { AttachedPolicies: g.policies.map(function (n) { return { PolicyName: n, PolicyArn: polArn(n) }; }) }; },
  "list-groups-for-user": function (o) { var u = this.st.iam.users[this.req(o, "user-name")]; return { Groups: (u ? u.groups : []).map(function (g) { return { GroupName: g }; }) }; },
  "put-user-policy": function (o, p, who) { var n = this.req(o, "user-name"), pn = this.req(o, "policy-name"), d = this.json(this.req(o, "policy-document"), "Policy"); this.need(who, "iam:PutUserPolicy", arnUser(n), "PutUserPolicy"); validatePolicy(d); this.st.iam.users[n].inline[pn] = d; return ""; },
  "list-policies": function (o) { var st = this.st, sc = o.scope || "All", out = []; if (sc !== "Local") Object.keys(MANAGED).forEach(function (n) { out.push({ PolicyName: n, Arn: polArn(n), AttachmentCount: 0 }); }); if (sc !== "AWS") Object.keys(st.iam.policies).forEach(function (n) { out.push({ PolicyName: n, Arn: polArn(n), DefaultVersionId: "v1" }); }); return { Policies: out }; },
  "create-policy": function (o, p, who) { var n = this.req(o, "policy-name"), d = this.json(this.req(o, "policy-document"), "Policy"); this.need(who, "iam:CreatePolicy", polArn(n), "CreatePolicy"); validatePolicy(d); if (this.st.iam.policies[n] || MANAGED[n]) throw err("EntityAlreadyExists", "A policy called " + n + " already exists. Duplicate names are not allowed.", "CreatePolicy"); this.st.iam.policies[n] = { name: n, doc: d, created: this.st.now }; return { Policy: { PolicyName: n, Arn: polArn(n), DefaultVersionId: "v1", AttachmentCount: 0 } }; },
  "get-policy-version": function (o) { var n = polName(this.req(o, "policy-arn")); return { PolicyVersion: { Document: MANAGED[n] ? { Version: "2012-10-17", Statement: MANAGED[n] } : (this.st.iam.policies[n] || {}).doc, VersionId: "v1", IsDefaultVersion: true } }; },
  "create-access-key": function (o, p, who) { var n = o["user-name"] || who; this.need(who, "iam:CreateAccessKey", arnUser(n), "CreateAccessKey"); var u = this.st.iam.users[n]; if (!u) throw err("NoSuchEntity", "The user with name " + n + " cannot be found.", "CreateAccessKey"); if (u.keys.length >= 2) throw err("LimitExceeded", "Cannot exceed quota for AccessKeysPerUser: 2", "CreateAccessKey"); var k = { id: "AKIA" + hexid(this.st, 16).toUpperCase(), status: "Active", created: this.st.now }; u.keys.push(k); return { AccessKey: { UserName: n, AccessKeyId: k.id, Status: "Active", SecretAccessKey: hexid(this.st, 40).replace(/[0-9]/g, function (d) { return "aBcDeFgHiJ"[d]; }), CreateDate: iso(this.st.now) } }; },
  "list-access-keys": function (o, p, who) { var u = this.st.iam.users[o["user-name"] || who]; return { AccessKeyMetadata: (u ? u.keys : []).map(function (k) { return { AccessKeyId: k.id, Status: k.status }; }) }; },
  "update-access-key": function (o) { var u = this.st.iam.users[this.req(o, "user-name")], id = this.req(o, "access-key-id"); u.keys.forEach(function (k) { if (k.id === id) k.status = o.status; }); return ""; },
  "delete-access-key": function (o) { var u = this.st.iam.users[this.req(o, "user-name")], id = this.req(o, "access-key-id"); u.keys = u.keys.filter(function (k) { return k.id !== id; }); return ""; },
  "create-login-profile": function (o, p, who) { var n = this.req(o, "user-name"); this.need(who, "iam:CreateLoginProfile", arnUser(n), "CreateLoginProfile"); this.st.iam.users[n].console = true; return { LoginProfile: { UserName: n, PasswordResetRequired: !!o["password-reset-required"] } }; },
  "create-role": function (o, p, who) { var n = this.req(o, "role-name"), d = this.json(this.req(o, "assume-role-policy-document"), "Trust policy"); this.need(who, "iam:CreateRole", "arn:aws:iam::" + ACCT + ":role/" + n, "CreateRole"); if (this.st.iam.roles[n]) throw err("EntityAlreadyExists", "Role with name " + n + " already exists.", "CreateRole"); this.st.iam.roles[n] = { name: n, trust: d, policies: [], inline: {}, created: this.st.now }; return { Role: { RoleName: n, Arn: "arn:aws:iam::" + ACCT + ":role/" + n, AssumeRolePolicyDocument: d } }; },
  "list-roles": function () { var st = this.st; return { Roles: Object.keys(st.iam.roles).map(function (n) { return { RoleName: n, Arn: "arn:aws:iam::" + ACCT + ":role/" + n }; }) }; },
  "simulate-principal-policy": function (o) {
    var src = this.req(o, "policy-source-arn"), n = src.split("/").pop(), acts = arr(this.req(o, "action-names")), ress = o["resource-arns"] ? arr(o["resource-arns"]) : ["*"], st = this.st, out = [];
    acts.forEach(function (a) { ress.forEach(function (r) { var e = authorize(st, n, a, r, {}); out.push({ EvalActionName: a, EvalResourceName: r, EvalDecision: e.decision === "Allow" ? "allowed" : (e.decision === "ExplicitDeny" ? "explicitDeny" : "implicitDeny"), MatchedStatements: e.by.map(function (b) { return { SourcePolicyId: b }; }) }); }); });
    return { EvaluationResults: out };
  },
  "get-account-summary": function () { var st = this.st; return { SummaryMap: { Users: Object.keys(st.iam.users).length, Groups: Object.keys(st.iam.groups).length, Roles: Object.keys(st.iam.roles).length, Policies: Object.keys(st.iam.policies).length, AccountMFAEnabled: st.root.mfa ? 1 : 0, AccessKeysPerUserQuota: 2 } }; }
};
function validatePolicy(d) {
  if (!d || !d.Statement) throw err("MalformedPolicyDocument", "Syntax errors in policy: missing Statement");
  arr(d.Statement).forEach(function (s) { if (s.Effect !== "Allow" && s.Effect !== "Deny") throw err("MalformedPolicyDocument", "Effect must be Allow or Deny"); if (!s.Action && !s.NotAction) throw err("MalformedPolicyDocument", "Statement is missing Action"); });
}
function attach(kind, o, who) {
  var nm = this.req(o, kind + "-name"), pn = polName(this.req(o, "policy-arn")), st = this.st;
  this.need(who, "iam:Attach" + kind.charAt(0).toUpperCase() + kind.slice(1) + "Policy", "arn:aws:iam::" + ACCT + ":" + kind + "/" + nm, "Attach" + kind + "Policy");
  if (!MANAGED[pn] && !st.iam.policies[pn]) throw err("NoSuchEntity", "Policy " + o["policy-arn"] + " does not exist or is not attachable.", "AttachPolicy");
  var E = (kind === "user" ? st.iam.users : kind === "group" ? st.iam.groups : st.iam.roles)[nm]; if (!E) throw err("NoSuchEntity", "The " + kind + " with name " + nm + " cannot be found.", "AttachPolicy");
  if (E.policies.indexOf(pn) < 0) E.policies.push(pn); return "";
}
function detach(kind, o, who) { var nm = this.req(o, kind + "-name"), pn = polName(this.req(o, "policy-arn")), st = this.st; var E = (kind === "user" ? st.iam.users : kind === "group" ? st.iam.groups : st.iam.roles)[nm]; if (E) E.policies = E.policies.filter(function (x) { return x !== pn; }); return ""; }

function s3url(u) { var m = /^s3:\/\/([^/]+)\/?(.*)$/.exec(u || ""); return m ? { b: m[1], k: m[2] } : null; }
function hsize(n) { return n; }
SVC.s3 = {
  "ls": function (o, p, who) {
    var st = this.st, u = s3url(p[0]);
    if (!u) { this.need(who, "s3:ListAllMyBuckets", "*", "ListBuckets"); return Object.keys(st.s3).sort().map(function (b) { return iso(st.s3[b].created).replace("T", " ").replace("Z", "") + " " + b; }).join("\n"); }
    this.need(who, "s3:ListBucket", "arn:aws:s3:::" + u.b, "ListObjectsV2"); var B = bucket(st, u.b, "ListObjectsV2"), seen = {}, out = [];
    listObjects(B, u.k).forEach(function (x) { var rest = x.k.slice(u.k.length), sl = rest.indexOf("/"); if (sl >= 0 && !o.recursive) { var d = rest.slice(0, sl + 1); if (!seen[d]) { seen[d] = 1; out.push("                           PRE " + d); } } else out.push(iso(x.v.t).replace("T", " ").replace("Z", "") + " " + pad(x.v.size, 10).replace(/^0+(?=\d)/, function (z) { return z.replace(/0/g, " "); }) + " " + (o.recursive ? x.k : rest)); });
    return out.join("\n");
  },
  "mb": function (o, p, who) { var u = s3url(p[0]); if (!u) throw err("ParamValidation", "usage: aws s3 mb s3://bucket-name"); this.need(who, "s3:CreateBucket", "arn:aws:s3:::" + u.b, "CreateBucket"); createBucket(this.st, u.b, this.region || this.st.region); return "make_bucket: " + u.b; },
  "rb": function (o, p, who) { var u = s3url(p[0]), st = this.st; this.need(who, "s3:DeleteBucket", "arn:aws:s3:::" + u.b, "DeleteBucket"); var B = bucket(st, u.b, "DeleteBucket"); if (Object.keys(B.objects).length) { if (!o.force) throw err("BucketNotEmpty", "The bucket you tried to delete is not empty" + (B.versioning !== "Disabled" ? ". You must delete all versions in the bucket." : ""), "DeleteBucket"); B.objects = {}; } delete st.s3[u.b]; return "remove_bucket: " + u.b; },
  "cp": function (o, p, who) {
    var st = this.st, src = p[0], dst = p[1], us = s3url(src), ud = s3url(dst);
    if (!us && ud) { var f = st.fs[src]; if (f == null) throw err("Shell", "The user-provided path " + src + " does not exist."); var key = !ud.k || /\/$/.test(ud.k) ? ud.k + src : ud.k; this.need(who, "s3:PutObject", "arn:aws:s3:::" + ud.b + "/" + key, "PutObject"); bucket(st, ud.b, "PutObject"); putObject(st, ud.b, key, typeof f === "string" ? f : null, { size: typeof f === "string" ? f.length : f.size, cls: o["storage-class"], type: o["content-type"] }); return "upload: ./" + src + " to s3://" + ud.b + "/" + key; }
    if (us && !ud) { this.need(who, "s3:GetObject", "arn:aws:s3:::" + us.b + "/" + us.k, "GetObject"); var v = curVersion(bucket(st, us.b, "GetObject"), us.k); if (!v) throw err("404", "An error occurred (404) when calling the HeadObject operation: Not Found"); if (/GLACIER$|DEEP_ARCHIVE/.test(v.cls)) throw err("InvalidObjectState", "Object is of storage class " + v.cls + ". Unable to perform download operations on GLACIER objects. You must restore the object to be able to perform the operation.", "GetObject"); var name = dst === "." || dst === "./" ? us.k.split("/").pop() : dst; st.ran = st.ran || {}; st.ran["s3 download"] = 1; st.fs[name] = v.body != null ? v.body : { size: v.size }; return "download: s3://" + us.b + "/" + us.k + " to ./" + name; }
    if (us && ud) { this.need(who, "s3:GetObject", "arn:aws:s3:::" + us.b + "/" + us.k, "CopyObject"); var v2 = curVersion(bucket(st, us.b), us.k); if (!v2) throw err("NoSuchKey", "The specified key does not exist.", "CopyObject"); this.need(who, "s3:PutObject", "arn:aws:s3:::" + ud.b + "/" + (ud.k || us.k), "CopyObject"); bucket(st, ud.b); putObject(st, ud.b, ud.k || us.k, v2.body, { size: v2.size, cls: o["storage-class"] || "STANDARD" }); return "copy: s3://" + us.b + "/" + us.k + " to s3://" + ud.b + "/" + (ud.k || us.k); }
    throw err("ParamValidation", "usage: aws s3 cp <LocalPath> <S3Uri> or <S3Uri> <LocalPath>");
  },
  "mv": function (o, p, who) { var r = SVC.s3.cp.call(this, o, p, who), us = s3url(p[0]); if (us) deleteObject(this.st, us.b, us.k); else delete this.st.fs[p[0]]; return r.replace(/^(upload|download|copy)/, "move"); },
  "rm": function (o, p, who) { var u = s3url(p[0]), st = this.st, B = bucket(st, u.b, "DeleteObject"), keys = o.recursive ? listObjects(B, u.k).map(function (x) { return x.k; }) : [u.k], self = this; return keys.map(function (k) { self.need(who, "s3:DeleteObject", "arn:aws:s3:::" + u.b + "/" + k, "DeleteObject"); deleteObject(st, u.b, k); return "delete: s3://" + u.b + "/" + k; }).join("\n"); },
  "sync": function (o, p, who) { var u = s3url(p[1]), st = this.st, self = this; if (!u) throw err("ParamValidation", "usage: aws s3 sync . s3://bucket"); bucket(st, u.b); return Object.keys(st.fs).filter(function (f) { return typeof st.fs[f] === "string" || st.fs[f].size; }).filter(function (f) { var v = curVersion(st.s3[u.b], (u.k ? u.k.replace(/\/?$/, "/") : "") + f); return !v || v.body !== st.fs[f]; }).map(function (f) { var k = (u.k ? u.k.replace(/\/?$/, "/") : "") + f; self.need(who, "s3:PutObject", "arn:aws:s3:::" + u.b + "/" + k, "PutObject"); putObject(st, u.b, k, typeof st.fs[f] === "string" ? st.fs[f] : null, { size: typeof st.fs[f] === "string" ? st.fs[f].length : st.fs[f].size }); return "upload: ./" + f + " to s3://" + u.b + "/" + k; }).join("\n") || "(nothing to sync)"; },
  "presign": function (o, p, who) { var u = s3url(p[0]), exp = +(o["expires-in"] || 3600); this.need(who, "s3:GetObject", "arn:aws:s3:::" + u.b + "/" + u.k, "GetObject"); if (exp > 604800) throw err("ParamValidation", "Expiration must be less than or equal to 604800 seconds (7 days)"); return "https://" + u.b + ".s3." + this.st.region + ".amazonaws.com/" + u.k + "?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAIOSFODNN7EXAMPLE%2F" + iso(this.st.now).slice(0, 10).replace(/-/g, "") + "%2F" + this.st.region + "%2Fs3%2Faws4_request&X-Amz-Date=" + this.st.now + "&X-Amz-Expires=" + exp + "&X-Amz-SignedHeaders=host&X-Amz-Signature=" + hexid(this.st, 64); },
  "website": function (o, p, who) { var u = s3url(p[0]); this.need(who, "s3:PutBucketWebsite", "arn:aws:s3:::" + u.b, "PutBucketWebsite"); var B = bucket(this.st, u.b); B.website = { index: o["index-document"] || "index.html", error: o["error-document"] || null }; return ""; }
};
SVC.s3api = {
  "list-buckets": function (o, p, who) { this.need(who, "s3:ListAllMyBuckets", "*", "ListBuckets"); var st = this.st; return { Buckets: Object.keys(st.s3).map(function (b) { return { Name: b, CreationDate: iso(st.s3[b].created) }; }), Owner: { ID: "79a59df900b949e55d96a1e698fbaced" } }; },
  "create-bucket": function (o, p, who) { var b = this.req(o, "bucket"), reg = o["create-bucket-configuration"] ? shorthand(o["create-bucket-configuration"]).LocationConstraint : this.st.region; this.need(who, "s3:CreateBucket", "arn:aws:s3:::" + b, "CreateBucket"); createBucket(this.st, b, reg); return { Location: "/" + b }; },
  "head-bucket": function (o, p, who) { var b = this.req(o, "bucket"); bucket(this.st, b, "HeadBucket"); return { BucketRegion: this.st.s3[b].region }; },
  "put-object": function (o, p, who) { var b = this.req(o, "bucket"), k = this.req(o, "key"), st = this.st; this.need(who, "s3:PutObject", "arn:aws:s3:::" + b + "/" + k, "PutObject"); bucket(st, b, "PutObject"); var f = o.body ? st.fs[o.body] : ""; if (o.body && f == null) throw err("ParamValidation", "Error parsing parameter '--body': Blob values must be a path to a file."); var v = putObject(st, b, k, typeof f === "string" ? f : null, { size: f && f.size, cls: o["storage-class"], type: o["content-type"] }); return { ETag: v.etag, ServerSideEncryption: "AES256", VersionId: v.id !== "null" ? v.id : undefined }; },
  "get-object": function (o, p, who) { var b = this.req(o, "bucket"), k = this.req(o, "key"), st = this.st; this.need(who, "s3:GetObject", "arn:aws:s3:::" + b + "/" + k, "GetObject"); var B = bucket(st, b, "GetObject"), v = o["version-id"] ? (B.objects[k] || []).filter(function (x) { return x.id === o["version-id"]; })[0] : curVersion(B, k); if (!v || v.marker) throw err("NoSuchKey", "The specified key does not exist.", "GetObject"); if (p[0]) st.fs[p[0]] = v.body != null ? v.body : { size: v.size }; return { ContentLength: v.size, ContentType: v.type, ETag: v.etag, VersionId: v.id, StorageClass: v.cls !== "STANDARD" ? v.cls : undefined, ServerSideEncryption: "AES256" }; },
  "head-object": function (o, p, who) { var b = this.req(o, "bucket"), k = this.req(o, "key"); this.need(who, "s3:GetObject", "arn:aws:s3:::" + b + "/" + k, "HeadObject"); var v = curVersion(bucket(this.st, b), k); if (!v) throw err("404", "An error occurred (404) when calling the HeadObject operation: Not Found"); return { LastModified: new Date(v.t).toUTCString(), ContentLength: v.size, ETag: v.etag, ContentType: v.type, StorageClass: v.cls, VersionId: v.id }; },
  "delete-object": function (o, p, who) { var b = this.req(o, "bucket"), k = this.req(o, "key"); this.need(who, o["version-id"] ? "s3:DeleteObjectVersion" : "s3:DeleteObject", "arn:aws:s3:::" + b + "/" + k, "DeleteObject"); bucket(this.st, b); return deleteObject(this.st, b, k, o["version-id"]); },
  "list-objects-v2": function (o, p, who) { var b = this.req(o, "bucket"); this.need(who, "s3:ListBucket", "arn:aws:s3:::" + b, "ListObjectsV2"); var l = listObjects(bucket(this.st, b), o.prefix); return { Contents: l.map(function (x) { return { Key: x.k, LastModified: iso(x.v.t), ETag: x.v.etag, Size: x.v.size, StorageClass: x.v.cls }; }), KeyCount: l.length }; },
  "put-bucket-versioning": function (o, p, who) { var b = this.req(o, "bucket"), c = shorthand(this.req(o, "versioning-configuration")); this.need(who, "s3:PutBucketVersioning", "arn:aws:s3:::" + b, "PutBucketVersioning"); var B = bucket(this.st, b); if (c.Status !== "Enabled" && c.Status !== "Suspended") throw err("MalformedXML", "Status must be Enabled or Suspended"); if (c.Status === "Suspended" && B.versioning === "Disabled") return ""; B.versioning = c.Status; return ""; },
  "get-bucket-versioning": function (o) { var B = bucket(this.st, this.req(o, "bucket")); return B.versioning === "Disabled" ? {} : { Status: B.versioning }; },
  "list-object-versions": function (o, p, who) { var b = this.req(o, "bucket"); this.need(who, "s3:ListBucketVersions", "arn:aws:s3:::" + b, "ListObjectVersions"); var B = bucket(this.st, b), V = [], D = []; Object.keys(B.objects).sort().forEach(function (k) { if (o.prefix && k.indexOf(o.prefix) !== 0) return; var vs = B.objects[k]; vs.forEach(function (v, i) { var e = { Key: k, VersionId: v.id, IsLatest: i === vs.length - 1, LastModified: iso(v.t) }; if (v.marker) D.push(e); else { e.Size = v.size; e.StorageClass = v.cls; e.ETag = v.etag; V.push(e); } }); }); return { Versions: V, DeleteMarkers: D }; },
  "put-bucket-policy": function (o, p, who) { var b = this.req(o, "bucket"), d = this.json(this.req(o, "policy"), "Policy"); this.need(who, "s3:PutBucketPolicy", "arn:aws:s3:::" + b, "PutBucketPolicy"); var B = bucket(this.st, b); validatePolicy(d); var pub = arr(d.Statement).some(function (s) { return s.Effect === "Allow" && (s.Principal === "*" || (s.Principal && arr(s.Principal.AWS).indexOf("*") >= 0)); }); if (pub && B.bpa.BlockPublicPolicy) throw err("AccessDenied", "User: " + arnUser(who) + " is not authorized to perform: s3:PutBucketPolicy on resource: \"arn:aws:s3:::" + b + "\" because public policies are blocked by the BlockPublicPolicy block public access setting.", "PutBucketPolicy"); arr(d.Statement).forEach(function (s) { arr(s.Resource).forEach(function (r) { if (r.indexOf("arn:aws:s3:::" + b) !== 0) throw err("MalformedPolicy", "Policy has invalid resource: " + r, "PutBucketPolicy"); }); }); B.policy = d; return ""; },
  "get-bucket-policy": function (o) { var B = bucket(this.st, this.req(o, "bucket")); if (!B.policy) throw err("NoSuchBucketPolicy", "The bucket policy does not exist", "GetBucketPolicy"); return { Policy: JSON.stringify(B.policy) }; },
  "delete-bucket-policy": function (o, p, who) { var b = this.req(o, "bucket"); this.need(who, "s3:DeleteBucketPolicy", "arn:aws:s3:::" + b, "DeleteBucketPolicy"); bucket(this.st, b).policy = null; return ""; },
  "put-public-access-block": function (o, p, who) { var b = this.req(o, "bucket"), c = shorthand(this.req(o, "public-access-block-configuration")); this.need(who, "s3:PutBucketPublicAccessBlock", "arn:aws:s3:::" + b, "PutPublicAccessBlock"); var B = bucket(this.st, b); ["BlockPublicAcls", "IgnorePublicAcls", "BlockPublicPolicy", "RestrictPublicBuckets"].forEach(function (k) { if (c[k] != null) B.bpa[k] = c[k] === true || c[k] === "true"; }); return ""; },
  "get-public-access-block": function (o) { return { PublicAccessBlockConfiguration: bucket(this.st, this.req(o, "bucket")).bpa }; },
  "delete-public-access-block": function (o, p, who) { var B = bucket(this.st, this.req(o, "bucket")); this.need(who, "s3:PutBucketPublicAccessBlock", "arn:aws:s3:::" + B.name, "DeletePublicAccessBlock"); B.bpa = { BlockPublicAcls: false, IgnorePublicAcls: false, BlockPublicPolicy: false, RestrictPublicBuckets: false }; return ""; },
  "put-bucket-website": function (o, p, who) { var b = this.req(o, "bucket"), c = this.json(this.req(o, "website-configuration")); bucket(this.st, b).website = { index: (c.IndexDocument || {}).Suffix || "index.html", error: (c.ErrorDocument || {}).Key || null }; return ""; },
  "get-bucket-website": function (o) { var B = bucket(this.st, this.req(o, "bucket")); if (!B.website) throw err("NoSuchWebsiteConfiguration", "The specified bucket does not have a website configuration"); return { IndexDocument: { Suffix: B.website.index }, ErrorDocument: B.website.error ? { Key: B.website.error } : undefined }; },
  "put-bucket-lifecycle-configuration": function (o, p, who) {
    var b = this.req(o, "bucket"), c = this.json(this.req(o, "lifecycle-configuration"), "Lifecycle"); this.need(who, "s3:PutLifecycleConfiguration", "arn:aws:s3:::" + b, "PutBucketLifecycleConfiguration"); var B = bucket(this.st, b);
    B.lifecycle = arr(c.Rules).map(function (r) { var tr = arr(r.Transitions).map(function (t) { return { days: +t.Days, cls: t.StorageClass }; }); tr.forEach(function (t) { if ((t.cls === "STANDARD_IA" || t.cls === "ONEZONE_IA") && t.days < 30) throw err("InvalidArgument", "'Days' in Transition action must be greater than or equal to 30 for storageClass '" + t.cls + "'", "PutBucketLifecycleConfiguration"); }); return { id: r.ID || "rule", status: r.Status || "Enabled", prefix: (r.Filter && r.Filter.Prefix) || r.Prefix || "", transitions: tr, expire: r.Expiration ? +r.Expiration.Days : null, ncExpire: r.NoncurrentVersionExpiration ? +r.NoncurrentVersionExpiration.NoncurrentDays : null }; });
    return "";
  },
  "get-bucket-lifecycle-configuration": function (o) { var B = bucket(this.st, this.req(o, "bucket")); if (!B.lifecycle.length) throw err("NoSuchLifecycleConfiguration", "The lifecycle configuration does not exist"); return { Rules: B.lifecycle.map(function (r) { return { ID: r.id, Status: r.status, Filter: { Prefix: r.prefix }, Transitions: r.transitions.map(function (t) { return { Days: t.days, StorageClass: t.cls }; }), Expiration: r.expire ? { Days: r.expire } : undefined }; }) }; },
  "put-bucket-notification-configuration": function (o, p, who) {
    var b = this.req(o, "bucket"), c = this.json(this.req(o, "notification-configuration"), "Notification"), st = this.st; this.need(who, "s3:PutBucketNotification", "arn:aws:s3:::" + b, "PutBucketNotificationConfiguration"); var B = bucket(st, b), list = [];
    function fl(n) { var r = ((n.Filter || {}).Key || {}).FilterRules || [], o2 = {}; r.forEach(function (x) { o2[String(x.Name).toLowerCase()] = x.Value; }); return o2; }
    arr(c.TopicConfigurations).forEach(function (n) { if (!st.sns[arnName(n.TopicArn)]) throw err("InvalidArgument", "Unable to validate the following destination configurations", "PutBucketNotificationConfiguration"); var f = fl(n); list.push({ target: n.TopicArn, events: n.Events, prefix: f.prefix, suffix: f.suffix }); });
    arr(c.QueueConfigurations).forEach(function (n) { if (!st.sqs[arnName(n.QueueArn)]) throw err("InvalidArgument", "Unable to validate the following destination configurations", "PutBucketNotificationConfiguration"); var f = fl(n); list.push({ target: n.QueueArn, events: n.Events, prefix: f.prefix, suffix: f.suffix }); });
    arr(c.LambdaFunctionConfigurations).forEach(function (n) { if (!st.lambda[arnName(n.LambdaFunctionArn)]) throw err("InvalidArgument", "Unable to validate the following destination configurations", "PutBucketNotificationConfiguration"); var f = fl(n); list.push({ target: n.LambdaFunctionArn, events: n.Events, prefix: f.prefix, suffix: f.suffix }); });
    if (c.EventBridgeConfiguration) B.eventbridge = true;
    B.notif = list; return "";
  },
  "get-bucket-encryption": function (o) { bucket(this.st, this.req(o, "bucket")); return { ServerSideEncryptionConfiguration: { Rules: [{ ApplyServerSideEncryptionByDefault: { SSEAlgorithm: "AES256" }, BucketKeyEnabled: false }] } }; },
  "restore-object": function (o, p, who) { var b = this.req(o, "bucket"), k = this.req(o, "key"), v = curVersion(bucket(this.st, b), k); if (!v) throw err("NoSuchKey", "The specified key does not exist."); v.restoreAt = this.st.now + (v.cls === "DEEP_ARCHIVE" ? 12 : 3) * 36e5; return ""; }
};
function inst(st, id, op) { var I = st.ec2.instances[id]; if (!I) throw err("InvalidInstanceID.NotFound", "The instance ID '" + id + "' does not exist", op); return I; }
function descI(st, I) { return { InstanceId: I.id, ImageId: I.ami, InstanceType: I.type, KeyName: I.key || undefined, LaunchTime: iso(I.launched), Placement: { AvailabilityZone: I.az }, PrivateIpAddress: I.privateIp, PublicIpAddress: I.publicIp || undefined, State: { Code: { pending: 0, running: 16, "shutting-down": 32, terminated: 48, stopping: 64, stopped: 80 }[I.state], Name: I.state }, SecurityGroups: I.sgs.map(function (s) { var G = st.ec2.sgs[s]; return { GroupId: s, GroupName: G ? G.name : s }; }), Tags: I.name ? [{ Key: "Name", Value: I.name }] : undefined }; }
SVC.ec2 = {
  "describe-regions": function () { return { Regions: REGIONS.map(function (r) { return { RegionName: r[0], Endpoint: "ec2." + r[0] + ".amazonaws.com", OptInStatus: /^me-|^il-/.test(r[0]) ? "opted-in" : "opt-in-not-required" }; }) }; },
  "describe-availability-zones": function () { var reg = this.region || this.st.region, r = REGIONS.filter(function (x) { return x[0] === reg; })[0] || REGIONS[0]; return { AvailabilityZones: "abcdef".slice(0, r[2]).split("").map(function (c, i) { return { ZoneName: reg + c, ZoneId: reg.split("-").map(function (s) { return s[0]; }).join("") + "1-az" + (i + 1), State: "available", RegionName: reg }; }) }; },
  "describe-images": function () { return { Images: AMIS.map(function (a) { return { ImageId: a.id, Name: a.name, Architecture: "x86_64", PlatformDetails: a.os === "windows" ? "Windows" : "Linux/UNIX" }; }) }; },
  "describe-instance-types": function () { return { InstanceTypes: Object.keys(PRICE.spec).map(function (t) { return { InstanceType: t, VCpuInfo: { DefaultVCpus: PRICE.spec[t][0] }, MemoryInfo: { SizeInMiB: PRICE.spec[t][1] * 1024 }, OnDemandUSDPerHour_simulated: PRICE.ec2[t] }; }) }; },
  "run-instances": function (o, p, who) {
    var st = this.st; this.need(who, "ec2:RunInstances", "arn:aws:ec2:" + st.region + ":" + ACCT + ":instance/*", "RunInstances");
    var ami = o["image-id"] || AMIS[0].id; if (!AMIS.some(function (a) { return a.id === ami; })) throw err("InvalidAMIID.NotFound", "The image id '[" + ami + "]' does not exist", "RunInstances");
    var type = o["instance-type"] || "t2.micro"; if (!PRICE.ec2[type]) throw err("InvalidParameterValue", "Invalid value '" + type + "' for InstanceType.", "RunInstances");
    if (o["key-name"] && !st.ec2.keys[o["key-name"]]) throw err("InvalidKeyPair.NotFound", "The key pair '" + o["key-name"] + "' does not exist", "RunInstances");
    var sgs = arr(o["security-group-ids"]); sgs.forEach(function (s) { if (!st.ec2.sgs[s]) throw err("InvalidGroup.NotFound", "The security group '" + s + "' does not exist", "RunInstances"); });
    var n = +(o.count || 1), tag = o["tag-specifications"] ? (/Value=([^}\]]+)/.exec(String(o["tag-specifications"])) || [])[1] : "", out = [];
    for (var i = 0; i < n; i++) out.push(descI(st, runInstance(st, { ami: ami, type: type, key: o["key-name"], sgs: sgs, name: tag, userData: o["user-data"] ? this.file(o["user-data"]) : "" })));
    return { Groups: [], Instances: out, OwnerId: ACCT, ReservationId: "r-0" + hexid(st, 16) };
  },
  "describe-instances": function (o, p, who) { var st = this.st; this.need(who, "ec2:DescribeInstances", "*", "DescribeInstances"); ec2Settle(st); var ids = o["instance-ids"] ? arr(o["instance-ids"]) : null, f = o.filters ? String(arr(o.filters).join(" ")) : ""; var list = Object.keys(st.ec2.instances).filter(function (id) { return !ids || ids.indexOf(id) >= 0; }).map(function (id) { return st.ec2.instances[id]; }).filter(function (I) { var m = /Name=instance-state-name,Values=([a-z,-]+)/.exec(f); return !m || m[1].split(",").indexOf(I.state) >= 0; }); return { Reservations: list.map(function (I) { return { Instances: [descI(st, I)] }; }) }; },
  "stop-instances": function (o, p, who) { return chState.call(this, o, who, "StopInstances", "stopping", "running"); },
  "start-instances": function (o, p, who) { return chState.call(this, o, who, "StartInstances", "pending", "stopped"); },
  "terminate-instances": function (o, p, who) { return chState.call(this, o, who, "TerminateInstances", "shutting-down", null); },
  "reboot-instances": function (o, p, who) { arr(this.req(o, "instance-ids")).forEach(function (id) { inst(this.st, id); }, this); return ""; },
  "create-security-group": function (o, p, who) { var st = this.st, n = this.req(o, "group-name"); this.need(who, "ec2:CreateSecurityGroup", "*", "CreateSecurityGroup"); if (Object.keys(st.ec2.sgs).some(function (k) { return st.ec2.sgs[k].name === n; })) throw err("InvalidGroup.Duplicate", "The security group '" + n + "' already exists for VPC 'vpc-0default'", "CreateSecurityGroup"); var id = "sg-0" + hexid(st, 16); st.ec2.sgs[id] = { id: id, name: n, desc: o.description || "", vpc: "vpc-0default", ingress: [], egress: [{ proto: "-1", port: "all", cidr: "0.0.0.0/0" }] }; return { GroupId: id }; },
  "authorize-security-group-ingress": function (o, p, who) { var st = this.st, G = sgFind(st, o["group-id"] || o["group-name"]); this.need(who, "ec2:AuthorizeSecurityGroupIngress", "*", "AuthorizeSecurityGroupIngress"); var src = o["source-group"] ? { sg: o["source-group"] } : { cidr: o.cidr || "0.0.0.0/0" }; var rule = { proto: o.protocol || "tcp", port: String(o.port || "all") }; for (var k in src) rule[k] = src[k]; if (G.ingress.some(function (r) { return r.proto === rule.proto && r.port === rule.port && r.cidr === rule.cidr && r.sg === rule.sg; })) throw err("InvalidPermission.Duplicate", "the specified rule \"peer: " + (rule.cidr || rule.sg) + ", TCP, from port: " + rule.port + ", to port: " + rule.port + ", ALLOW\" already exists", "AuthorizeSecurityGroupIngress"); G.ingress.push(rule); return { Return: true, SecurityGroupRules: [{ SecurityGroupRuleId: "sgr-0" + hexid(st, 16), GroupId: G.id, IpProtocol: rule.proto, FromPort: +rule.port || -1, ToPort: +rule.port || -1, CidrIpv4: rule.cidr, ReferencedGroupInfo: rule.sg ? { GroupId: rule.sg } : undefined }] }; },
  "revoke-security-group-ingress": function (o, p, who) { var G = sgFind(this.st, o["group-id"] || o["group-name"]); var port = String(o.port), cidr = o.cidr; G.ingress = G.ingress.filter(function (r) { return !(r.port === port && (!cidr || r.cidr === cidr)); }); return { Return: true }; },
  "describe-security-groups": function (o) { var st = this.st; ensureDefaults(st); return { SecurityGroups: Object.keys(st.ec2.sgs).map(function (k) { var G = st.ec2.sgs[k]; return { GroupId: G.id, GroupName: G.name, Description: G.desc, VpcId: G.vpc, IpPermissions: G.ingress.map(function (r) { return { IpProtocol: r.proto, FromPort: +r.port || -1, ToPort: +r.port || -1, IpRanges: r.cidr ? [{ CidrIp: r.cidr }] : [], UserIdGroupPairs: r.sg ? [{ GroupId: r.sg }] : [] }; }), IpPermissionsEgress: [{ IpProtocol: "-1", IpRanges: [{ CidrIp: "0.0.0.0/0" }] }] }; }) }; },
  "delete-security-group": function (o) { var st = this.st, G = sgFind(st, o["group-id"] || o["group-name"]); if (G.name === "default") throw err("CannotDelete", "the specified group: \"" + G.id + "\" name: \"default\" cannot be deleted by a user"); if (Object.keys(st.ec2.instances).some(function (k) { var I = st.ec2.instances[k]; return I.state !== "terminated" && I.sgs.indexOf(G.id) >= 0; })) throw err("DependencyViolation", "resource " + G.id + " has a dependent object"); delete st.ec2.sgs[G.id]; return ""; },
  "create-key-pair": function (o, p, who) { var st = this.st, n = this.req(o, "key-name"); if (st.ec2.keys[n]) throw err("InvalidKeyPair.Duplicate", "The keypair already exists", "CreateKeyPair"); st.ec2.keys[n] = { name: n, type: o["key-type"] || "rsa", id: "key-0" + hexid(st, 16), fp: hexid(st, 40).replace(/(..)(?=.)/g, "$1:") }; var mat = "-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA" + hexid(st, 60) + "\n" + hexid(st, 64) + "\n...(simulated)...\n-----END RSA PRIVATE KEY-----"; return { KeyFingerprint: st.ec2.keys[n].fp, KeyMaterial: mat, KeyName: n, KeyPairId: st.ec2.keys[n].id }; },
  "describe-key-pairs": function () { var st = this.st; return { KeyPairs: Object.keys(st.ec2.keys).map(function (k) { return { KeyName: k, KeyPairId: st.ec2.keys[k].id, KeyType: st.ec2.keys[k].type }; }) }; },
  "delete-key-pair": function (o) { delete this.st.ec2.keys[this.req(o, "key-name")]; return { Return: true }; },
  "create-volume": function (o, p, who) { var st = this.st, id = "vol-0" + hexid(st, 16), az = this.req(o, "availability-zone"); st.ec2.volumes[id] = { id: id, size: +(o.size || 8), type: o["volume-type"] || "gp3", az: az, state: "available", attached: null, created: st.now }; return { VolumeId: id, Size: st.ec2.volumes[id].size, AvailabilityZone: az, State: "creating", VolumeType: st.ec2.volumes[id].type }; },
  "attach-volume": function (o) { var st = this.st, V = st.ec2.volumes[this.req(o, "volume-id")], I = inst(st, this.req(o, "instance-id")); if (!V) throw err("InvalidVolume.NotFound", "volume not found"); if (V.az !== I.az) throw err("InvalidVolume.ZoneMismatch", "The volume '" + V.id + "' is not in the same availability zone as instance '" + I.id + "'", "AttachVolume"); if (V.attached) throw err("VolumeInUse", "vol is already attached to an instance", "AttachVolume"); V.attached = I.id; V.state = "in-use"; V.device = o.device || "/dev/sdf"; return { AttachTime: iso(st.now), Device: V.device, InstanceId: I.id, State: "attaching", VolumeId: V.id }; },
  "detach-volume": function (o) { var V = this.st.ec2.volumes[this.req(o, "volume-id")]; if (V.root) throw err("OperationNotPermitted", "The volume '" + V.id + "' is the root device for the instance and cannot be detached while the instance is running"); V.attached = null; V.state = "available"; return { State: "detaching", VolumeId: V.id }; },
  "describe-volumes": function () { var st = this.st; return { Volumes: Object.keys(st.ec2.volumes).filter(function (k) { return st.ec2.volumes[k].state !== "deleted"; }).map(function (k) { var V = st.ec2.volumes[k]; return { VolumeId: V.id, Size: V.size, VolumeType: V.type, AvailabilityZone: V.az, State: V.state, Attachments: V.attached ? [{ InstanceId: V.attached, Device: V.device, State: "attached" }] : [] }; }) }; },
  "delete-volume": function (o) { var V = this.st.ec2.volumes[this.req(o, "volume-id")]; if (V.attached) throw err("VolumeInUse", "Volume " + V.id + " is currently attached to " + V.attached); V.state = "deleted"; return ""; },
  "create-snapshot": function (o) { var st = this.st, V = st.ec2.volumes[this.req(o, "volume-id")]; if (!V) throw err("InvalidVolume.NotFound", "volume not found"); var id = "snap-0" + hexid(st, 16); st.ec2.snapshots[id] = { id: id, vol: V.id, size: V.size, desc: o.description || "", t: st.now, region: st.region }; return { SnapshotId: id, VolumeId: V.id, State: "pending", VolumeSize: V.size, StartTime: iso(st.now), Description: o.description || "" }; },
  "describe-snapshots": function () { var st = this.st; return { Snapshots: Object.keys(st.ec2.snapshots).map(function (k) { var S = st.ec2.snapshots[k]; return { SnapshotId: S.id, VolumeId: S.vol, VolumeSize: S.size, State: "completed", StartTime: iso(S.t), Description: S.desc }; }) }; },
  "copy-snapshot": function (o) { var st = this.st, S = st.ec2.snapshots[this.req(o, "source-snapshot-id")]; var id = "snap-0" + hexid(st, 16); st.ec2.snapshots[id] = { id: id, vol: S.vol, size: S.size, desc: "copy of " + S.id, t: st.now, region: this.region || st.region }; return { SnapshotId: id }; },
  "create-launch-template": function (o) { var st = this.st, n = this.req(o, "launch-template-name"), d = this.json(this.req(o, "launch-template-data"), "LaunchTemplateData"); st.ec2.templates[n] = { name: n, ami: d.ImageId || AMIS[0].id, type: d.InstanceType || "t3.micro", sgs: arr(d.SecurityGroupIds), key: d.KeyName }; return { LaunchTemplate: { LaunchTemplateName: n, LaunchTemplateId: "lt-0" + hexid(st, 16), LatestVersionNumber: 1 } }; }
};
function sgFind(st, x) { ensureDefaults(st); var G = st.ec2.sgs[x]; if (!G) Object.keys(st.ec2.sgs).forEach(function (k) { if (st.ec2.sgs[k].name === x) G = st.ec2.sgs[k]; }); if (!G) throw err("InvalidGroup.NotFound", "The security group '" + x + "' does not exist"); return G; }
function chState(o, who, op, to, from) {
  var st = this.st, self = this; ec2Settle(st);
  return { [op === "TerminateInstances" ? "TerminatingInstances" : op === "StopInstances" ? "StoppingInstances" : "StartingInstances"]: arr(this.req(o, "instance-ids")).map(function (id) {
    var I = inst(st, id, op); self.need(who, "ec2:" + op.replace(/s$/, "s"), "arn:aws:ec2:" + st.region + ":" + ACCT + ":instance/" + id, op);
    var prev = I.state;
    if (I.state === "terminated") throw err("IncorrectInstanceState", "The instance '" + id + "' is not in a state from which it can be " + (op === "StartInstances" ? "started" : "stopped") + ".", op);
    if (from && I.state !== from && !(op === "StopInstances" && I.state === "pending")) throw err("IncorrectInstanceState", "The instance '" + id + "' is not in a state from which it can be " + (op === "StartInstances" ? "started" : "stopped") + ".", op);
    setState(st, I, to);
    if (to === "shutting-down") Object.keys(st.ec2.volumes).forEach(function (k) { var V = st.ec2.volumes[k]; if (V.attached === id) { V.attached = null; V.state = V.root ? "deleted" : "available"; } });
    return { InstanceId: id, CurrentState: { Name: to }, PreviousState: { Name: prev } };
  }) };
}
SVC.elbv2 = {
  "create-target-group": function (o) { var st = this.st, n = this.req(o, "name"); st.elb.tgs[n] = { name: n, arn: "arn:aws:elasticloadbalancing:" + st.region + ":" + ACCT + ":targetgroup/" + n + "/" + hexid(st, 16), proto: o.protocol || "HTTP", port: +(o.port || 80), path: o["health-check-path"] || "/", targets: [] }; return { TargetGroups: [{ TargetGroupName: n, TargetGroupArn: st.elb.tgs[n].arn, Protocol: st.elb.tgs[n].proto, Port: st.elb.tgs[n].port, HealthCheckPath: st.elb.tgs[n].path }] }; },
  "register-targets": function (o) { var st = this.st, T = tgByArn(st, this.req(o, "target-group-arn")); arr(this.req(o, "targets")).forEach(function (t) { var id = (shorthand(t).Id) || t; inst(st, id); if (T.targets.indexOf(id) < 0) T.targets.push(id); }); return ""; },
  "deregister-targets": function (o) { var T = tgByArn(this.st, this.req(o, "target-group-arn")); arr(this.req(o, "targets")).forEach(function (t) { var id = shorthand(t).Id || t; T.targets = T.targets.filter(function (x) { return x !== id; }); }); return ""; },
  "describe-target-health": function (o) { var st = this.st, T = tgByArn(st, this.req(o, "target-group-arn")); ec2Settle(st); return { TargetHealthDescriptions: T.targets.map(function (id) { var h = targetHealth(st, st.ec2.instances[id]); return { Target: { Id: id, Port: T.port }, TargetHealth: { State: h, Reason: h === "initial" ? "Elb.RegistrationInProgress" : h === "unused" ? "Target.InvalidState" : h === "unhealthy" ? "Target.FailedHealthChecks" : undefined } }; }) }; },
  "create-load-balancer": function (o) { var st = this.st, n = this.req(o, "name"), subnets = arr(o.subnets || o["subnet-mappings"]); if (subnets.length < 2) throw err("ValidationError", "At least two subnets in two different Availability Zones must be specified", "CreateLoadBalancer"); var dns = n + "-" + (st.seq * 97 % 1e9) + "." + st.region + ".elb.amazonaws.com"; st.elb.lbs[n] = { name: n, arn: "arn:aws:elasticloadbalancing:" + st.region + ":" + ACCT + ":loadbalancer/app/" + n + "/" + hexid(st, 16), dns: dns, type: o.type || "application", subnets: subnets, listeners: [], created: st.now, scheme: o.scheme || "internet-facing" }; return { LoadBalancers: [{ LoadBalancerName: n, LoadBalancerArn: st.elb.lbs[n].arn, DNSName: dns, Type: st.elb.lbs[n].type, Scheme: st.elb.lbs[n].scheme, State: { Code: "provisioning" } }] }; },
  "create-listener": function (o) { var st = this.st, L = lbByArn(st, this.req(o, "load-balancer-arn")), act = shorthand(arr(this.req(o, "default-actions"))[0]); L.listeners.push({ proto: o.protocol || "HTTP", port: +(o.port || 80), tg: act.TargetGroupArn }); return { Listeners: [{ ListenerArn: L.arn.replace("loadbalancer", "listener") + "/" + hexid(st, 16), Port: +(o.port || 80), Protocol: o.protocol || "HTTP" }] }; },
  "describe-load-balancers": function () { var st = this.st; return { LoadBalancers: Object.keys(st.elb.lbs).map(function (k) { var L = st.elb.lbs[k]; return { LoadBalancerName: L.name, DNSName: L.dns, Type: L.type, State: { Code: st.now - L.created > 60000 ? "active" : "provisioning" }, AvailabilityZones: L.subnets.map(function (s) { return { SubnetId: s }; }) }; }) }; },
  "describe-target-groups": function () { var st = this.st; return { TargetGroups: Object.keys(st.elb.tgs).map(function (k) { var T = st.elb.tgs[k]; return { TargetGroupName: T.name, TargetGroupArn: T.arn, Port: T.port, Protocol: T.proto }; }) }; }
};
function tgByArn(st, a) { var T = null; Object.keys(st.elb.tgs).forEach(function (k) { if (st.elb.tgs[k].arn === a || k === a) T = st.elb.tgs[k]; }); if (!T) throw err("TargetGroupNotFound", "One or more target groups not found"); return T; }
function lbByArn(st, a) { var L = null; Object.keys(st.elb.lbs).forEach(function (k) { if (st.elb.lbs[k].arn === a || k === a) L = st.elb.lbs[k]; }); if (!L) throw err("LoadBalancerNotFound", "One or more load balancers not found"); return L; }
SVC.autoscaling = {
  "create-auto-scaling-group": function (o) {
    var st = this.st, n = this.req(o, "auto-scaling-group-name"), lt = o["launch-template"] ? shorthand(o["launch-template"]).LaunchTemplateName : null;
    if (!lt || !st.ec2.templates[lt]) throw err("ValidationError", "You must use a valid fully-formed launch template. Launch template " + lt + " not found", "CreateAutoScalingGroup");
    var azs = o["availability-zones"] ? arr(o["availability-zones"]).join(",").split(",") : (o["vpc-zone-identifier"] ? String(o["vpc-zone-identifier"]).split(",").map(function (s, i) { return st.region + "abc".charAt(i % 3); }) : [st.region + "a"]);
    var G = st.asg[n] = { name: n, template: lt, min: +(o["min-size"] || 1), max: +(o["max-size"] || 1), desired: +(o["desired-capacity"] || o["min-size"] || 1), azs: azs, tg: o["target-group-arns"] ? tgByArn(st, arr(o["target-group-arns"])[0]).name : null, load: 20, activity: [], policy: null, created: st.now };
    if (G.desired < G.min || G.desired > G.max) throw err("ValidationError", "Desired capacity:" + G.desired + " must be between the specified min size:" + G.min + " and max size:" + G.max, "CreateAutoScalingGroup");
    asgReconcile(st, n); return "";
  },
  "describe-auto-scaling-groups": function () { var st = this.st; ec2Settle(st); return { AutoScalingGroups: Object.keys(st.asg).map(function (k) { var G = st.asg[k]; return { AutoScalingGroupName: k, MinSize: G.min, MaxSize: G.max, DesiredCapacity: G.desired, AvailabilityZones: G.azs, Instances: Object.keys(st.ec2.instances).map(function (i) { return st.ec2.instances[i]; }).filter(function (I) { return I.asg === k && I.state !== "terminated"; }).map(function (I) { return { InstanceId: I.id, AvailabilityZone: I.az, LifecycleState: I.state === "running" ? "InService" : I.state === "pending" ? "Pending" : "Terminating", HealthStatus: I.unhealthy ? "Unhealthy" : "Healthy" }; }) }; }) }; },
  "set-desired-capacity": function (o) { var G = this.st.asg[this.req(o, "auto-scaling-group-name")]; var d = +this.req(o, "desired-capacity"); if (d < G.min || d > G.max) throw err("ValidationError", "New SetDesiredCapacity value " + d + " is below min value " + G.min + " or above max value " + G.max + " for the AutoScalingGroup.", "SetDesiredCapacity"); G.desired = d; G.activity.push([this.st.now, "Manual: desired → " + d]); asgReconcile(this.st, G.name); return ""; },
  "update-auto-scaling-group": function (o) { var G = this.st.asg[this.req(o, "auto-scaling-group-name")]; if (o["min-size"] != null) G.min = +o["min-size"]; if (o["max-size"] != null) G.max = +o["max-size"]; if (o["desired-capacity"] != null) G.desired = +o["desired-capacity"]; G.desired = Math.max(G.min, Math.min(G.max, G.desired)); asgReconcile(this.st, G.name); return ""; },
  "put-scaling-policy": function (o) { var G = this.st.asg[this.req(o, "auto-scaling-group-name")], c = this.json(o["target-tracking-configuration"] || '{"TargetValue":50}'); G.policy = { name: o["policy-name"] || "cpu50", target: +(c.TargetValue || 50) }; return { PolicyARN: "arn:aws:autoscaling:" + this.st.region + ":" + ACCT + ":scalingPolicy:" + hexid(this.st, 8) + ":autoScalingGroupName/" + G.name + ":policyName/" + G.policy.name }; },
  "describe-scaling-activities": function (o) { var G = this.st.asg[this.req(o, "auto-scaling-group-name")]; return { Activities: G.activity.slice().reverse().map(function (a) { return { StartTime: iso(a[0]), Description: a[1], StatusCode: "Successful" }; }) }; },
  "delete-auto-scaling-group": function (o) { var st = this.st, n = this.req(o, "auto-scaling-group-name"), G = st.asg[n]; if (!G) throw err("ValidationError", "AutoScalingGroup name not found"); var live = Object.keys(st.ec2.instances).filter(function (k) { var I = st.ec2.instances[k]; return I.asg === n && I.state !== "terminated"; }); if (live.length && !o["force-delete"]) throw err("ResourceInUse", "You cannot delete an AutoScalingGroup while there are instances or pending Spot instance request(s) still in the group."); live.forEach(function (k) { setState(st, st.ec2.instances[k], "shutting-down"); }); delete st.asg[n]; return ""; }
};
SVC.lambda = {
  "create-function": function (o, p, who) {
    var st = this.st, n = this.req(o, "function-name"), role = this.req(o, "role"), rn = String(role).split("/").pop(), R = st.iam.roles[rn];
    this.need(who, "lambda:CreateFunction", "arn:aws:lambda:" + st.region + ":" + ACCT + ":function:" + n, "CreateFunction");
    if (st.lambda[n]) throw err("ResourceConflictException", "Function already exist: " + n, "CreateFunction");
    if (!R) throw err("InvalidParameterValueException", "The role defined for the function cannot be assumed by Lambda.", "CreateFunction");
    if (!arr(R.trust && R.trust.Statement).some(function (s) { return s.Effect === "Allow" && s.Principal && arr(s.Principal.Service).indexOf("lambda.amazonaws.com") >= 0; })) throw err("InvalidParameterValueException", "The role defined for the function cannot be assumed by Lambda. (its trust policy must allow the service principal lambda.amazonaws.com)", "CreateFunction");
    var code = codeFrom.call(this, o);
    var rt = o.runtime || "nodejs20.x"; if (!/^nodejs/.test(rt)) throw err("InvalidParameterValueException", "The simulator can run only Node.js runtimes (nodejs20.x / nodejs22.x). Real Lambda also supports python3.x, java, .NET, ruby, provided.al2023.", "CreateFunction");
    st.lambda[n] = { name: n, runtime: rt, role: rn, handler: o.handler || "index.handler", code: code, memory: +(o["memory-size"] || 128), timeout: +(o.timeout || 3), env: o.environment ? (shorthand(String(o.environment).replace(/^Variables=\{(.*)\}$/, "$1")) || {}) : {}, created: st.now, invocations: 0 };
    return { FunctionName: n, FunctionArn: "arn:aws:lambda:" + st.region + ":" + ACCT + ":function:" + n, Runtime: rt, Role: "arn:aws:iam::" + ACCT + ":role/" + rn, Handler: st.lambda[n].handler, CodeSize: code.length, Timeout: st.lambda[n].timeout, MemorySize: st.lambda[n].memory, State: "Pending" };
  },
  "update-function-code": function (o) { var F = this.st.lambda[this.req(o, "function-name")]; if (!F) throw err("ResourceNotFoundException", "Function not found"); F.code = codeFrom.call(this, o); return { FunctionName: F.name, LastUpdateStatus: "InProgress", CodeSize: F.code.length }; },
  "update-function-configuration": function (o) { var F = this.st.lambda[this.req(o, "function-name")]; if (o.timeout) F.timeout = +o.timeout; if (o["memory-size"]) F.memory = +o["memory-size"]; return { FunctionName: F.name, Timeout: F.timeout, MemorySize: F.memory }; },
  "list-functions": function () { var st = this.st; return { Functions: Object.keys(st.lambda).map(function (k) { var F = st.lambda[k]; return { FunctionName: k, Runtime: F.runtime, Handler: F.handler, MemorySize: F.memory, Timeout: F.timeout }; }) }; },
  "get-function": function (o) { var F = this.st.lambda[this.req(o, "function-name")]; if (!F) throw err("ResourceNotFoundException", "Function not found"); return { Configuration: { FunctionName: F.name, Runtime: F.runtime, Role: F.role, Handler: F.handler, MemorySize: F.memory, Timeout: F.timeout } }; },
  "invoke": function (o, p, who) {
    var st = this.st, n = this.req(o, "function-name"), outFile = p[0], payload = o.payload ? this.file(o.payload) : "{}", ev;
    this.need(who, "lambda:InvokeFunction", "arn:aws:lambda:" + st.region + ":" + ACCT + ":function:" + n, "Invoke");
    if (o["invocation-type"] === "Event") { lambdaInvokeAsync(st, n, JSON.parse(payload)); return { StatusCode: 202 }; }
    if (payload && !/^[\s{\["]/.test(payload) && !o["cli-binary-format"]) throw err("InvalidRequestContentException", "Could not parse request body into json: Unrecognized token (the payload looks base64-encoded: add --cli-binary-format raw-in-base64-out)");
    try { ev = JSON.parse(payload); } catch (e) { throw err("InvalidRequestContentException", "Could not parse request body into json: " + e.message); }
    var r = lambdaRun(st, n, ev), self = this;
    function fin(res) {
    var body = r.error ? { errorType: r.error.name || "Error", errorMessage: r.error.message } : (res && res.error ? { errorType: "Error", errorMessage: String(res.error && res.error.message || res.error) } : (res ? res.val : null));
    if (outFile) st.fs[outFile] = JSON.stringify(body === undefined ? null : body);
    var o2 = { StatusCode: 200, ExecutedVersion: "$LATEST" }; if (r.error || (res && res.error)) o2.FunctionError = "Unhandled";
    if (o["log-type"] === "Tail") o2.LogResult = "(base64 of the last 4 KB of logs: use aws logs tail /aws/lambda/" + n + ")";
    return o2;
    }
    if (r.result && r.result.__p) return r.result.__p.then(function (v) { return fin({ val: v }); }, function (e) { var G = st.logs["/aws/lambda/" + n]; if (G) G.events.splice(G.events.length - 2, 0, { t: st.now, m: iso(st.now) + "\tERROR\tInvoke Error\t" + JSON.stringify({ errorType: e && e.name || "Error", errorMessage: String(e && e.message || e) }) }); return fin({ error: e }); });
    return fin(r.result !== undefined ? { val: r.result } : { val: null });
  },
  "add-permission": function (o) { var F = this.st.lambda[this.req(o, "function-name")]; (F.perms = F.perms || []).push({ principal: o.principal, src: o["source-arn"] }); return { Statement: JSON.stringify({ Sid: o["statement-id"], Effect: "Allow", Principal: { Service: o.principal }, Action: "lambda:InvokeFunction" }) }; },
  "delete-function": function (o) { delete this.st.lambda[this.req(o, "function-name")]; return ""; }
};
function codeFrom(o) { var z = o["zip-file"] ? this.file(o["zip-file"]) : null; if (!z) throw err("ParamValidation", "the following arguments are required: --zip-file fileb://function.zip"); if (typeof z === "string") return z; var files = z.files || {}, k = Object.keys(files).filter(function (f) { return /\.(m?js)$/.test(f); })[0]; if (!k) throw err("InvalidParameterValueException", "Could not find index.js in the zip"); return String(files[k]); }
SVC.logs = {
  "describe-log-groups": function () { var st = this.st; return { logGroups: Object.keys(st.logs).map(function (k) { return { logGroupName: k, storedBytes: st.logs[k].events.length * 120 }; }) }; },
  "tail": function (o, p) { var G = this.st.logs[p[0]]; if (!G) throw err("ResourceNotFoundException", "The specified log group does not exist."); return G.events.slice(-40).map(function (e) { return iso(e.t) + " " + e.m; }).join("\n"); },
  "filter-log-events": function (o) { var G = this.st.logs[this.req(o, "log-group-name")], pat = (o["filter-pattern"] || "").replace(/"/g, ""); return { events: (G ? G.events : []).filter(function (e) { return !pat || e.m.indexOf(pat) >= 0; }).map(function (e) { return { timestamp: e.t, message: e.m }; }) }; }
};
function topicArn(st, n) { return "arn:aws:sns:" + st.region + ":" + ACCT + ":" + n; }
SVC.sns = {
  "create-topic": function (o, p, who) { var st = this.st, n = this.req(o, "name"), at = o.attributes ? shorthand(o.attributes) : {}; this.need(who, "sns:CreateTopic", topicArn(st, n), "CreateTopic"); var fifo = /\.fifo$/.test(n); if ((at.FifoTopic === "true" || at.FifoTopic === true) !== fifo) throw err("InvalidParameter", "Invalid parameter: Topic Name (FIFO topic names must end with .fifo and need --attributes FifoTopic=true)", "CreateTopic"); if (!st.sns[n]) st.sns[n] = { name: n, arn: topicArn(st, n), fifo: fifo, subs: [], created: st.now }; return { TopicArn: st.sns[n].arn }; },
  "list-topics": function () { var st = this.st; return { Topics: Object.keys(st.sns).map(function (k) { return { TopicArn: st.sns[k].arn }; }) }; },
  "delete-topic": function (o) { delete this.st.sns[arnName(this.req(o, "topic-arn"))]; return ""; },
  "subscribe": function (o, p, who) {
    var st = this.st, ta = this.req(o, "topic-arn"), T = st.sns[arnName(ta)], proto = this.req(o, "protocol"), ep = this.req(o, "notification-endpoint");
    if (!T) throw err("NotFound", "Topic does not exist", "Subscribe");
    this.need(who, "sns:Subscribe", ta, "Subscribe");
    if (!/^(email|email-json|sms|sqs|lambda|http|https|firehose|application)$/.test(proto)) throw err("InvalidParameter", "Invalid parameter: Invalid protocol type: " + proto, "Subscribe");
    if (proto === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ep)) throw err("InvalidParameter", "Invalid parameter: Email address", "Subscribe");
    if (proto === "sqs" && !st.sqs[arnName(ep)]) throw err("InvalidParameter", "Invalid parameter: SQS endpoint ARN", "Subscribe");
    if (proto === "lambda" && !st.lambda[arnName(ep)]) throw err("InvalidParameter", "Invalid parameter: Lambda endpoint ARN", "Subscribe");
    var at = o.attributes ? shorthand(o.attributes) : {};
    var s = { arn: ta + ":" + hexid(st, 8) + "-" + hexid(st, 4) + "-" + hexid(st, 4) + "-" + hexid(st, 12), proto: proto, endpoint: ep, status: /^(email|email-json|http|https)$/.test(proto) ? "PendingConfirmation" : "Confirmed", filter: at.FilterPolicy ? (typeof at.FilterPolicy === "string" ? JSON.parse(at.FilterPolicy) : at.FilterPolicy) : null, raw: at.RawMessageDelivery === "true" || at.RawMessageDelivery === true };
    T.subs.push(s);
    if (s.status === "PendingConfirmation" && /^email/.test(proto)) st.inbox.push({ t: st.now, kind: "email", to: ep, from: "AWS Notifications <no-reply@sns.amazonaws.com>", subject: "AWS Notification - Subscription Confirmation", body: "You have chosen to subscribe to the topic:\n" + ta + "\n\nTo confirm this subscription, click or visit the link below (If this was in error no action is necessary):\nConfirm subscription", confirm: s.arn, topic: T.name });
    return { SubscriptionArn: s.status === "Confirmed" ? s.arn : "pending confirmation" };
  },
  "list-subscriptions": function () { var st = this.st, out = []; Object.keys(st.sns).forEach(function (k) { st.sns[k].subs.forEach(function (s) { out.push({ SubscriptionArn: s.status === "Confirmed" ? s.arn : "PendingConfirmation", Protocol: s.proto, Endpoint: s.endpoint, TopicArn: st.sns[k].arn }); }); }); return { Subscriptions: out }; },
  "list-subscriptions-by-topic": function (o) { var T = this.st.sns[arnName(this.req(o, "topic-arn"))]; return { Subscriptions: (T ? T.subs : []).map(function (s) { return { SubscriptionArn: s.status === "Confirmed" ? s.arn : "PendingConfirmation", Protocol: s.proto, Endpoint: s.endpoint }; }) }; },
  "set-subscription-attributes": function (o) { var st = this.st, a = this.req(o, "subscription-arn"), n = this.req(o, "attribute-name"), v = o["attribute-value"], S = null; Object.keys(st.sns).forEach(function (k) { st.sns[k].subs.forEach(function (s) { if (s.arn === a) S = s; }); }); if (!S) throw err("NotFound", "Subscription does not exist"); if (n === "FilterPolicy") S.filter = JSON.parse(this.file(v)); else if (n === "RawMessageDelivery") S.raw = v === "true"; return ""; },
  "unsubscribe": function (o) { var st = this.st, a = this.req(o, "subscription-arn"); Object.keys(st.sns).forEach(function (k) { st.sns[k].subs = st.sns[k].subs.filter(function (s) { return s.arn !== a; }); }); return ""; },
  "publish": function (o, p, who) {
    var st = this.st, ta = o["topic-arn"], msg = this.file(this.req(o, "message")), attrs = o["message-attributes"] ? this.json(o["message-attributes"], "MessageAttributes") : {};
    if (o["phone-number"]) { st.inbox.push({ t: st.now, kind: "sms", to: o["phone-number"], body: msg }); return { MessageId: hexid(st, 8) + "-" + hexid(st, 4) }; }
    this.need(who, "sns:Publish", ta, "Publish");
    var T = st.sns[arnName(ta || "")]; if (!T) throw err("NotFound", "Topic does not exist", "Publish");
    if (T.fifo && !o["message-group-id"]) throw err("InvalidParameter", "Invalid parameter: The MessageGroupId parameter is required for FIFO topics", "Publish");
    if (msg.length > 262144) throw err("InvalidParameter", "Invalid parameter: Message too long (max 256 KB)", "Publish");
    var r = snsPublish(st, T.name, msg, o.subject, attrs); return { MessageId: r.MessageId };
  }
};
function qurl(st, n) { return "https://sqs." + st.region + ".amazonaws.com/" + ACCT + "/" + n; }
function qFrom(st, url) { var n = String(url).split("/").pop(), Q = st.sqs[n]; if (!Q) throw err("AWS.SimpleQueueService.NonExistentQueue", "The specified queue does not exist."); return Q; }
SVC.sqs = {
  "create-queue": function (o, p, who) {
    var st = this.st, n = this.req(o, "queue-name"), at = o.attributes ? this.json(o.attributes, "Attributes") : {}; this.need(who, "sqs:CreateQueue", "arn:aws:sqs:" + st.region + ":" + ACCT + ":" + n, "CreateQueue");
    var fifo = /\.fifo$/.test(n); if (fifo && String(at.FifoQueue) !== "true") throw err("InvalidParameterValue", "The name of a FIFO queue can only include alphanumeric characters, hyphens, or underscores, must end with .fifo suffix (and needs Attributes FifoQueue=true)", "CreateQueue");
    if (!st.sqs[n]) st.sqs[n] = { name: n, arn: "arn:aws:sqs:" + st.region + ":" + ACCT + ":" + n, url: qurl(st, n), fifo: fifo, vis: +(at.VisibilityTimeout || 30), delay: +(at.DelaySeconds || 0), retention: +(at.MessageRetentionPeriod || 345600), redrive: at.RedrivePolicy ? (typeof at.RedrivePolicy === "string" ? JSON.parse(at.RedrivePolicy) : at.RedrivePolicy) : null, msgs: [], sent: 0, deleted: 0, created: st.now };
    return { QueueUrl: st.sqs[n].url };
  },
  "list-queues": function () { var st = this.st; return { QueueUrls: Object.keys(st.sqs).map(function (k) { return st.sqs[k].url; }) }; },
  "get-queue-url": function (o) { var st = this.st, n = this.req(o, "queue-name"); if (!st.sqs[n]) throw err("AWS.SimpleQueueService.NonExistentQueue", "The specified queue does not exist."); return { QueueUrl: st.sqs[n].url }; },
  "send-message": function (o, p, who) { var st = this.st, Q = qFrom(st, this.req(o, "queue-url")); this.need(who, "sqs:SendMessage", Q.arn, "SendMessage"); if (Q.fifo && !o["message-group-id"]) throw err("MissingParameter", "The request must contain the parameter MessageGroupId.", "SendMessage"); var body = this.file(this.req(o, "message-body")); var m = sqsSend(st, Q.name, body, o["message-attributes"] ? this.json(o["message-attributes"]) : {}, { group: o["message-group-id"], dedup: o["message-deduplication-id"] || (Q.fifo ? body : null) }); if (o["delay-seconds"]) m.visibleAt = st.now + (+o["delay-seconds"]) * 1000; return { MessageId: m.id, MD5OfMessageBody: hexid(st, 32) }; },
  "receive-message": function (o, p, who) {
    var st = this.st, Q = qFrom(st, this.req(o, "queue-url")); this.need(who, "sqs:ReceiveMessage", Q.arn, "ReceiveMessage");
    var max = Math.min(10, +(o["max-number-of-messages"] || 1)), vis = o["visibility-timeout"] != null ? +o["visibility-timeout"] : Q.vis, got = [], lockedGroups = {};
    if (Q.fifo) Q.msgs.forEach(function (m) { if (m.visibleAt > st.now && m.recv) lockedGroups[m.group] = 1; });
    for (var i = 0; i < Q.msgs.length && got.length < max; i++) { var m = Q.msgs[i]; if (m.visibleAt > st.now) continue; if (Q.fifo && lockedGroups[m.group]) continue;
      if (Q.redrive && m.recv >= +Q.redrive.maxReceiveCount) { Q.msgs.splice(i--, 1); var dlq = st.sqs[arnName(Q.redrive.deadLetterTargetArn)]; if (dlq) { m.visibleAt = st.now; dlq.msgs.push(m); } continue; }
      m.recv++; m.visibleAt = st.now + vis * 1000; m.handle = "AQEB" + hexid(st, 40); got.push(m); if (Q.fifo) lockedGroups[m.group] = 1; }
    if (!got.length) return o["wait-time-seconds"] ? "" : "";
    return { Messages: got.map(function (m) { return { MessageId: m.id, ReceiptHandle: m.handle, Body: m.body, Attributes: { ApproximateReceiveCount: String(m.recv), SentTimestamp: String(m.sent), MessageGroupId: m.group }, MessageAttributes: Object.keys(m.attrs).length ? m.attrs : undefined }; }) };
  },
  "delete-message": function (o, p, who) { var st = this.st, Q = qFrom(st, this.req(o, "queue-url")), h = this.req(o, "receipt-handle"), n = Q.msgs.length; this.need(who, "sqs:DeleteMessage", Q.arn, "DeleteMessage"); Q.msgs = Q.msgs.filter(function (m) { return m.handle !== h; }); if (Q.msgs.length === n) throw err("ReceiptHandleIsInvalid", "The input receipt handle is invalid (or the message was received again by someone else after its visibility timeout expired).", "DeleteMessage"); Q.deleted++; return ""; },
  "change-message-visibility": function (o) { var st = this.st, Q = qFrom(st, this.req(o, "queue-url")), h = this.req(o, "receipt-handle"); Q.msgs.forEach(function (m) { if (m.handle === h) m.visibleAt = st.now + (+o["visibility-timeout"] || 0) * 1000; }); return ""; },
  "purge-queue": function (o) { qFrom(this.st, this.req(o, "queue-url")).msgs = []; return ""; },
  "get-queue-attributes": function (o) { var st = this.st, Q = qFrom(st, this.req(o, "queue-url")); var vis = Q.msgs.filter(function (m) { return m.visibleAt <= st.now; }).length; return { Attributes: { QueueArn: Q.arn, ApproximateNumberOfMessages: String(vis), ApproximateNumberOfMessagesNotVisible: String(Q.msgs.length - vis), VisibilityTimeout: String(Q.vis), DelaySeconds: String(Q.delay), MessageRetentionPeriod: String(Q.retention), FifoQueue: Q.fifo ? "true" : undefined, RedrivePolicy: Q.redrive ? JSON.stringify(Q.redrive) : undefined } }; },
  "set-queue-attributes": function (o) { var Q = qFrom(this.st, this.req(o, "queue-url")), at = this.json(this.req(o, "attributes")); if (at.VisibilityTimeout) Q.vis = +at.VisibilityTimeout; if (at.RedrivePolicy) Q.redrive = typeof at.RedrivePolicy === "string" ? JSON.parse(at.RedrivePolicy) : at.RedrivePolicy; if (at.DelaySeconds) Q.delay = +at.DelaySeconds; return ""; },
  "delete-queue": function (o) { delete this.st.sqs[qFrom(this.st, this.req(o, "queue-url")).name]; return ""; }
};
function rate(s) { var m = /^rate\((\d+)\s+(minute|minutes|hour|hours|day|days)\)$/.exec(s || ""); if (!m) return null; return +m[1] * ({ minute: 6e4, minutes: 6e4, hour: 36e5, hours: 36e5, day: 864e5, days: 864e5 }[m[2]]); }
SVC.events = {
  "put-rule": function (o, p, who) { var st = this.st, n = this.req(o, "name"), pat = o["event-pattern"] ? this.json(o["event-pattern"], "EventPattern") : null, sch = o["schedule-expression"]; if (!pat && !sch) throw err("ValidationException", "Parameter(s) EventPattern or ScheduleExpression must be specified.", "PutRule"); var every = sch ? rate(sch) : null; if (sch && !every && !/^cron\(/.test(sch)) throw err("ValidationException", "Parameter ScheduleExpression is not valid.", "PutRule"); if (/^cron\(/.test(sch || "")) every = 864e5; var R = st.events.rules[n] || { name: n, targets: [] }; R.pattern = pat; R.schedule = sch || null; R.every = every; R.state = o.state === "DISABLED" ? "DISABLED" : "ENABLED"; R.last = st.now; st.events.rules[n] = R; return { RuleArn: "arn:aws:events:" + st.region + ":" + ACCT + ":rule/" + n }; },
  "put-targets": function (o) { var st = this.st, R = st.events.rules[this.req(o, "rule")]; if (!R) throw err("ResourceNotFoundException", "Rule does not exist."); var ts = o.targets; ts = typeof ts === "string" && /^\s*\[/.test(ts) ? JSON.parse(ts) : arr(ts).map(function (t) { return typeof t === "string" ? shorthand(t) : t; }); ts.forEach(function (t) { var a = t.Arn || t.arn; if (!(st.sns[arnName(a)] || st.sqs[arnName(a)] || st.lambda[arnName(a)])) throw err("ValidationException", "Target " + a + " does not exist (the simulator supports SNS topics, SQS queues and Lambda functions)", "PutTargets"); R.targets = R.targets.filter(function (x) { return x.id !== String(t.Id); }); R.targets.push({ id: String(t.Id), arn: a }); }); return { FailedEntryCount: 0, FailedEntries: [] }; },
  "list-rules": function () { var st = this.st; return { Rules: Object.keys(st.events.rules).map(function (k) { var R = st.events.rules[k]; return { Name: k, State: R.state, EventPattern: R.pattern ? JSON.stringify(R.pattern) : undefined, ScheduleExpression: R.schedule || undefined, EventBusName: "default" }; }) }; },
  "list-targets-by-rule": function (o) { var R = this.st.events.rules[this.req(o, "rule")]; return { Targets: (R ? R.targets : []).map(function (t) { return { Id: t.id, Arn: t.arn }; }) }; },
  "put-events": function (o) { var st = this.st, es = this.json(this.req(o, "entries"), "Entries"); es = arr(es); return { FailedEntryCount: 0, Entries: es.map(function (e) { var d = typeof e.Detail === "string" ? JSON.parse(e.Detail) : (e.Detail || {}); var r = emitEvent(st, { source: e.Source, "detail-type": e.DetailType, detail: d }); return { EventId: r.ev.id, MatchedRules_simulated: r.rules }; }) }; },
  "disable-rule": function (o) { this.st.events.rules[this.req(o, "name")].state = "DISABLED"; return ""; },
  "enable-rule": function (o) { this.st.events.rules[this.req(o, "name")].state = "ENABLED"; return ""; },
  "test-event-pattern": function (o) { var p2 = this.json(this.req(o, "event-pattern")), e = this.json(this.req(o, "event")); return { Result: matchPattern(p2, e) }; }
};
SVC.ce = {
  "get-cost-and-usage": function (o, p, who) { this.need(who, "ce:GetCostAndUsage", "*", "GetCostAndUsage"); var c = costs(this.st); return { ResultsByTime: [{ TimePeriod: { Start: iso(this.st.start).slice(0, 10), End: iso(this.st.now).slice(0, 10) }, Groups: c.lines.filter(function (l) { return l[1] > 0; }).map(function (l) { return { Keys: [l[0]], Metrics: { UnblendedCost: { Amount: l[1].toFixed(4), Unit: "USD" } } }; }), Total: { UnblendedCost: { Amount: c.total.toFixed(4), Unit: "USD" } } }], note: "simulated, approximate us-east-1 on-demand prices" }; }
};
SVC.budgets = {
  "describe-budgets": function () { var st = this.st; return { Budgets: Object.keys(st.budgets).map(function (k) { return { BudgetName: k, BudgetLimit: { Amount: String(st.budgets[k].limit), Unit: "USD" }, TimeUnit: "MONTHLY", BudgetType: "COST", CalculatedSpend: { ActualSpend: { Amount: costs(st).total.toFixed(2), Unit: "USD" } } }; }) }; },
  "create-budget": function (o) { var st = this.st, b = this.json(this.req(o, "budget"), "Budget"), n = b.BudgetName || "monthly", lim = +((b.BudgetLimit || {}).Amount || 10), subs = o["notifications-with-subscribers"] ? arr(this.json(o["notifications-with-subscribers"])) : []; st.budgets[n] = { name: n, limit: lim, alerts: subs.map(function (x) { return { pct: +((x.Notification || {}).Threshold || 80), email: (((x.Subscribers || [])[0]) || {}).Address || "me@example.com" }; }) }; billingAlerts(st); return ""; }
};
SVC.cloudwatch = {
  "describe-alarms": function () { var st = this.st; return { MetricAlarms: Object.keys(st.cw.alarms).map(function (k) { var A = st.cw.alarms[k]; return { AlarmName: k, MetricName: A.metric, Threshold: A.threshold, ComparisonOperator: A.op, StateValue: A.state || "INSUFFICIENT_DATA", AlarmActions: A.actions }; }) }; },
  "put-metric-alarm": function (o) { var st = this.st, n = this.req(o, "alarm-name"); st.cw.alarms[n] = { metric: o["metric-name"] || "EstimatedCharges", ns: o.namespace || "AWS/Billing", threshold: +(o.threshold || 10), op: o["comparison-operator"] || "GreaterThanThreshold", actions: arr(o["alarm-actions"]), state: "OK" }; return ""; },
  "set-alarm-state": function (o) { var st = this.st, A = st.cw.alarms[this.req(o, "alarm-name")]; A.state = this.req(o, "state-value"); if (A.state === "ALARM") A.actions.forEach(function (a) { deliverTo(st, a, '{"AlarmName":"' + o["alarm-name"] + '","NewStateValue":"ALARM","NewStateReason":"' + (o["state-reason"] || "manual") + '"}', "ALARM: \"" + o["alarm-name"] + "\" in " + st.region); }); return ""; }
};
AWS.SVC = SVC;
AWS.CLI = CLI;
AWS.iso = iso; AWS.hexid = hexid; AWS.arr = arr; AWS.ACCT = ACCT; AWS.arnName = arnName; AWS.qurl = qurl; AWS.topicArn = topicArn; AWS.shorthand = shorthand;
if (typeof module !== "undefined") module.exports = AWS;
})();
