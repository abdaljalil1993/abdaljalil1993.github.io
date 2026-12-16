/* The Academy: AWS track lab tasks (checks run against the simulated account) and architecture-builder scenarios. */
(function () {
"use strict";
var G = typeof window !== "undefined" ? window : global, AWS = G.AWS = G.AWS || {};
function ran(st, k) { return !!(st.ran && st.ran[k]); }
function ranAny(st, re) { return Object.keys(st.ran || {}).some(function (k) { return re.test(k); }); }
function bk(st, f) { return Object.keys(st.s3).some(function (b) { return f(st.s3[b], b); }); }
function insts(st) { return Object.keys(st.ec2.instances).map(function (k) { return st.ec2.instances[k]; }); }
function cur(B, k) { return AWS.curVersion(B, k); }
var INDEX = '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head><meta charset="utf-8"><title>موقعي على S3</title></head>\n<body style="font-family:sans-serif;text-align:center;margin-top:15vh">\n  <h1>☁ أهلاً من Amazon S3</h1>\n  <p>هذا موقع ثابت بلا أي خادم.</p>\n</body>\n</html>';
var ERR = '<!DOCTYPE html>\n<html><body style="font-family:sans-serif;text-align:center"><h1>404</h1><p>الصفحة غير موجودة</p></body></html>';
var LAMBDA = "// Lambda handler: receives an event, returns a result\nexports.handler = async (event) => {\n  console.log('received', JSON.stringify(event));\n  const name = event.name || 'world';\n  return { statusCode: 200, body: `Hello, ${name}!` };\n};\n";
var TRUST = JSON.stringify({ Version: "2012-10-17", Statement: [{ Effect: "Allow", Principal: { Service: "lambda.amazonaws.com" }, Action: "sts:AssumeRole" }] }, null, 2);
var BIG = { size: 2400000 };

AWS.TASKS = {
  hello: {
    title: "أول دخول: الكونسول و CloudShell على نفس الحساب",
    intro: "هذا حساب AWS وهمي داخل متصفحك. كل ما تفعله في الكونسول تراه في الطرفية والعكس، ويظهر تحته الأمر المكافئ.",
    svcs: ["s3", "iam", "billing"], start: "shell",
    cmds: ["aws sts get-caller-identity", "aws configure list", "aws s3 ls", "aws s3 mb s3://fadi-first-bucket-2026", "aws iam list-users"],
    checks: [["اعرف من أنت: <code>aws sts get-caller-identity</code>", function (st) { return ran(st, "sts get-caller-identity"); }],
      ["اعرض إعدادات الطرفية: <code>aws configure list</code>", function (st) { return st.ran && st.ran["configure list"] || ranAny(st, /^configure/); }],
      ["أنشئ أول bucket باسم فريد (من الكونسول أو الطرفية)", function (st) { return Object.keys(st.s3).length > 0; }],
      ["افتح تبويب 🖥 Console وشاهد الـ bucket نفسه في صفحة S3", function (st) { return Object.keys(st.s3).length > 0 && ranAny(st, /^s3api create-bucket|^s3 ls|^s3 mb/); }]]
  },
  global: {
    title: "المناطق ومناطق التوفر",
    intro: "كل منطقة Region مدينة فيها عدة مناطق توفر Availability Zones، وكل منطقة توفر مركز بيانات مستقل أو أكثر.",
    svcs: [], start: "shell",
    cmds: ["aws ec2 describe-regions --query Regions[].RegionName --output text", "aws ec2 describe-availability-zones --query AvailabilityZones[].ZoneName", "aws configure set region eu-central-1", "aws configure get region"],
    checks: [["اعرض كل المناطق المتاحة", function (st) { return ran(st, "ec2 describe-regions"); }],
      ["اعرض مناطق التوفر في منطقتك الحالية", function (st) { return ran(st, "ec2 describe-availability-zones"); }],
      ["غيّر منطقتك الافتراضية إلى فرانكفورت <code>eu-central-1</code>", function (st) { return st.region === "eu-central-1"; }]]
  },
  account: {
    title: "تأمين حساب جديد في أول 10 دقائق",
    intro: "أول ما يفعله المحترف بعد فتح حساب: يحمي المستخدم الجذر، ينشئ مستخدماً إدارياً للعمل اليومي، ويضع ميزانية تنبهه قبل أي فاتورة مفاجئة.",
    svcs: ["iam", "billing"],
    checks: [["فعّل MFA للمستخدم الجذر root", function (st) { return st.root.mfa; }],
      ["أنشئ مجموعة <code>admins</code> عليها <code>AdministratorAccess</code>", function (st) { var g = st.iam.groups.admins; return g && g.policies.indexOf("AdministratorAccess") >= 0; }],
      ["أنشئ مستخدماً <code>fadi</code> داخل مجموعة admins (لا تعمل بالجذر أبداً)", function (st) { var u = st.iam.users.fadi; return u && u.groups.indexOf("admins") >= 0; }],
      ["أنشئ ميزانية شهرية 10$ تنبّهك بالبريد عند 80%", function (st) { return Object.keys(st.budgets).some(function (k) { var B = st.budgets[k]; return B.limit <= 20 && (B.alerts || []).length; }); }]]
  },
  iam1: {
    title: "المستخدمون والمجموعات ومبدأ أقل صلاحية",
    intro: "أعطِ الصلاحيات للمجموعات لا للأفراد. ثم جرّب بنفسك: نفّذ أمراً بهوية مستخدم آخر بإضافة <code>--profile</code> وشاهد AccessDenied.",
    svcs: ["iam", "s3", "trail"],
    setup: function (st, c) { c.run("aws s3 mb s3://company-reports-2026"); st.fs["q1.txt"] = "Q1 revenue: 120k"; c.run("aws s3 cp q1.txt s3://company-reports-2026/"); },
    cmds: ["aws iam create-group --group-name developers", "aws iam attach-group-policy --group-name developers --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess", "aws iam create-user --user-name dev", "aws iam add-user-to-group --user-name dev --group-name developers", "aws iam create-access-key --user-name dev", "aws s3 ls s3://company-reports-2026 --profile dev", "aws s3 rm s3://company-reports-2026/q1.txt --profile dev"],
    checks: [["مجموعة <code>developers</code> عليها <code>AmazonS3ReadOnlyAccess</code>", function (st) { var g = st.iam.groups.developers; return g && g.policies.indexOf("AmazonS3ReadOnlyAccess") >= 0; }],
      ["مستخدم <code>dev</code> عضو فيها، بلا أي سياسة مباشرة عليه", function (st) { var u = st.iam.users.dev; return u && u.groups.indexOf("developers") >= 0 && !u.policies.length; }],
      ["أنشئ مفتاح وصول لـ dev، ثم اقرأ الـ bucket بهويته (<code>--profile dev</code>)", function (st) { return ran(st, "s3 ls@dev"); }],
      ["حاول الحذف بهوية dev وشاهد AccessDenied في CloudTrail", function (st) { return st.trail.some(function (e) { return e.who === "dev" && !e.ok && /Delete/.test(e.a); }); }]],
    hint: "إن قال CLI إن الـ profile غير موجود: يجب أن يملك المستخدم مفتاح وصول فعّالاً أولاً."
  },
  iam2: {
    title: "سياسة مخصّصة على bucket واحد، ودور لخدمة",
    intro: "السياسات المُدارة من AWS واسعة. المحترف يكتب سياسة دقيقة: هذه الإجراءات فقط، على هذا المورد فقط.",
    svcs: ["iam", "s3"],
    setup: function (st, c) { c.run("aws s3 mb s3://team-alpha-data"); c.run("aws s3 mb s3://team-beta-data"); },
    files: { "alpha-read.json": JSON.stringify({ Version: "2012-10-17", Statement: [{ Sid: "ListBucket", Effect: "Allow", Action: "s3:ListBucket", Resource: "arn:aws:s3:::team-alpha-data" }, { Sid: "ReadObjects", Effect: "Allow", Action: "s3:GetObject", Resource: "arn:aws:s3:::team-alpha-data/*" }] }, null, 2), "lambda-trust.json": TRUST },
    cmds: ["cat alpha-read.json", "aws iam create-policy --policy-name AlphaRead --policy-document file://alpha-read.json", "aws iam create-user --user-name analyst", "aws iam attach-user-policy --user-name analyst --policy-arn arn:aws:iam::123456789012:policy/AlphaRead", "aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::123456789012:user/analyst --action-names s3:ListBucket --resource-arns arn:aws:s3:::team-beta-data", "aws iam create-role --role-name lambda-basic --assume-role-policy-document file://lambda-trust.json", "aws iam attach-role-policy --role-name lambda-basic --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"],
    checks: [["أنشئ سياسة مخصّصة <code>AlphaRead</code> من الملف", function (st) { return !!st.iam.policies.AlphaRead; }],
      ["مستخدم <code>analyst</code> عليه AlphaRead فقط", function (st) { var u = st.iam.users.analyst; return u && u.policies.join() === "AlphaRead"; }],
      ["أثبت بـ simulate-principal-policy أن analyst لا يستطيع قراءة team-beta-data", function (st) { return ran(st, "iam simulate-principal-policy"); }],
      ["أنشئ دوراً <code>lambda-basic</code> يثق بـ lambda.amazonaws.com", function (st) { var r = st.iam.roles["lambda-basic"]; return r && JSON.stringify(r.trust).indexOf("lambda.amazonaws.com") >= 0; }]]
  },
  s3basic: {
    title: "Buckets و Objects و Keys",
    intro: "S3 ليس نظام ملفات: كل كائن له مفتاح Key كامل مثل <code>images/2026/logo.png</code>، و«المجلدات» مجرد بادئات في المفتاح.",
    svcs: ["s3"], files: { "index.html": INDEX, "logo.png": { size: 18432 }, "report.csv": "month,revenue\njan,1200\nfeb,1500\n" },
    cmds: ["ls", "aws s3 mb s3://fadi-files-2026", "aws s3 cp report.csv s3://fadi-files-2026/reports/2026/", "aws s3 cp logo.png s3://fadi-files-2026/images/", "aws s3 ls s3://fadi-files-2026", "aws s3 ls s3://fadi-files-2026 --recursive", "rm report.csv", "aws s3 cp s3://fadi-files-2026/reports/2026/report.csv .", "aws s3api head-object --bucket fadi-files-2026 --key images/logo.png"],
    checks: [["أنشئ bucket (لاحظ قواعد الاسم: أحرف صغيرة، بلا _)", function (st) { return Object.keys(st.s3).length > 0; }],
      ["ارفع ملفاً تحت البادئة <code>reports/</code>", function (st) { return bk(st, function (B) { return AWS.listObjects(B, "reports/").length > 0; }); }],
      ["ارفع ملفاً تحت <code>images/</code>", function (st) { return bk(st, function (B) { return AWS.listObjects(B, "images/").length > 0; }); }],
      ["احذف الملف المحلي ثم نزّله من S3 من جديد", function (st) { return ran(st, "s3 download"); }]]
  },
  s3sec: {
    title: "تأمين S3: خاص افتراضياً، عام بقصد، ورابط مؤقت",
    intro: "كل bucket جديد خاص ومحمي بـ Block Public Access. اجعل البادئة <code>public/</code> فقط عامة، وأبقِ الباقي خاصاً، وشارك ملفاً خاصاً برابط موقّع مؤقت.",
    svcs: ["s3"], setup: function (st, c) { c.run("aws s3 mb s3://fadi-share-2026"); st.fs["logo.txt"] = "LOGO"; st.fs["salary.pdf"] = "confidential"; c.run("aws s3 cp logo.txt s3://fadi-share-2026/public/"); c.run("aws s3 cp salary.pdf s3://fadi-share-2026/private/"); },
    files: { "public-policy.json": JSON.stringify({ Version: "2012-10-17", Statement: [{ Sid: "PublicReadForPublicPrefix", Effect: "Allow", Principal: "*", Action: "s3:GetObject", Resource: "arn:aws:s3:::fadi-share-2026/public/*" }] }, null, 2) },
    cmds: ["curl https://fadi-share-2026.s3.amazonaws.com/public/logo.txt", "aws s3api get-public-access-block --bucket fadi-share-2026", "aws s3api put-bucket-policy --bucket fadi-share-2026 --policy file://public-policy.json", "aws s3api put-public-access-block --bucket fadi-share-2026 --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=false,RestrictPublicBuckets=false", "aws s3 presign s3://fadi-share-2026/private/salary.pdf --expires-in 300"],
    checks: [["اجعل <code>public/logo.txt</code> قابلاً للقراءة من أي أحد", function (st) { return AWS.isPublicRead(st, "fadi-share-2026", "public/logo.txt").ok; }],
      ["وأبقِ <code>private/salary.pdf</code> خاصاً", function (st) { return st.s3["fadi-share-2026"] && !AWS.isPublicRead(st, "fadi-share-2026", "private/salary.pdf").ok; }],
      ["أنشئ رابطاً موقّعاً presigned URL لـ salary.pdf صالحاً 5 دقائق", function (st) { return ran(st, "s3 presign"); }],
      ["افتح الرابط بـ curl، ثم قدّم الساعة 10 دقائق وجرّبه ثانية", function (st) { return ranAny(st, /presign/) && st.now - st.start > 5 * 60000; }]],
    hint: "BlockPublicPolicy يمنع حفظ أي سياسة عامة: عطّله وحده وأبقِ BlockPublicAcls مفعّلاً."
  },
  s3ver: {
    title: "الإصدارات ودورة الحياة وأصناف التخزين",
    intro: "مع Versioning لا يضيع شيء: الحذف يضع «علامة حذف» فقط. ومع Lifecycle تنتقل الملفات القديمة تلقائياً إلى أصناف أرخص.",
    svcs: ["s3"], setup: function (st, c) { c.run("aws s3 mb s3://fadi-logs-2026"); },
    files: { "config.txt": "version=1", "app.log": BIG, "lifecycle.json": JSON.stringify({ Rules: [{ ID: "archive-logs", Status: "Enabled", Filter: { Prefix: "logs/" }, Transitions: [{ Days: 30, StorageClass: "STANDARD_IA" }, { Days: 90, StorageClass: "GLACIER" }], Expiration: { Days: 365 } }] }, null, 2) },
    cmds: ["aws s3api put-bucket-versioning --bucket fadi-logs-2026 --versioning-configuration Status=Enabled", "aws s3 cp config.txt s3://fadi-logs-2026/", "echo version=2 > config.txt", "aws s3 cp config.txt s3://fadi-logs-2026/", "aws s3 rm s3://fadi-logs-2026/config.txt", "aws s3api list-object-versions --bucket fadi-logs-2026 --prefix config.txt", "aws s3 cp app.log s3://fadi-logs-2026/logs/", "aws s3api put-bucket-lifecycle-configuration --bucket fadi-logs-2026 --lifecycle-configuration file://lifecycle.json", "sleep 100d", "aws s3api head-object --bucket fadi-logs-2026 --key logs/app.log"],
    checks: [["فعّل Versioning على fadi-logs-2026", function (st) { var B = st.s3["fadi-logs-2026"]; return B && B.versioning === "Enabled"; }],
      ["ارفع config.txt مرتين بمحتوى مختلف (إصداران)", function (st) { var B = st.s3["fadi-logs-2026"]; return B && (B.objects["config.txt"] || []).filter(function (v) { return !v.marker; }).length >= 2; }],
      ["احذفه، ثم أعده بحذف «علامة الحذف» Delete marker", function (st) { var B = st.s3["fadi-logs-2026"]; return B && ranAny(st, /delete-object/) && cur(B, "config.txt"); }],
      ["قاعدة Lifecycle تنقل <code>logs/</code> إلى Glacier، وبعد 100 يوم صار app.log في GLACIER", function (st) { var B = st.s3["fadi-logs-2026"], v = B && cur(B, "logs/app.log"); return v && v.cls === "GLACIER"; }]],
    hint: "في الكونسول: الكائنات ← «إظهار الإصدارات» ← احذف السطر Delete marker."
  },
  s3site: {
    title: "موقع ثابت كامل على S3",
    intro: "S3 يستضيف مواقع HTML و CSS و JS بلا خوادم. في الواقع تضع أمامه CloudFront لـ HTTPS والسرعة، وهنا نبدأ بالأساس.",
    svcs: ["s3"], files: { "index.html": INDEX, "error.html": ERR, "style.css": "body{background:#0b1220;color:#e2e8f0}" },
    cmds: ["aws s3 mb s3://fadi-site-2026", "aws s3 sync . s3://fadi-site-2026", "aws s3 website s3://fadi-site-2026 --index-document index.html --error-document error.html", "aws s3api put-public-access-block --bucket fadi-site-2026 --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=false,RestrictPublicBuckets=false", "edit policy.json", "curl http://fadi-site-2026.s3-website-us-east-1.amazonaws.com/", "curl http://fadi-site-2026.s3-website-us-east-1.amazonaws.com/missing"],
    checks: [["ارفع index.html و error.html إلى bucket", function (st) { return bk(st, function (B) { return cur(B, "index.html") && cur(B, "error.html"); }); }],
      ["فعّل Static website hosting", function (st) { return bk(st, function (B) { return B.website; }); }],
      ["اجعل الموقع عاماً بسياسة bucket (القراءة فقط)", function (st) { return bk(st, function (B, b) { return B.website && AWS.isPublicRead(st, b, "index.html").ok; }); }],
      ["افتح رابط الموقع وصفحة غير موجودة لترى error.html", function (st) { return Object.keys(st.ran || {}).length > 4 && bk(st, function (B, b) { return B.website && AWS.isPublicRead(st, b, "error.html").ok; }); }]],
    hint: "السياسة: Principal \"*\"، Action s3:GetObject، Resource arn:aws:s3:::اسم-الـbucket/*. واجهة Permissions في الكونسول فيها قالب جاهز."
  },
  ebs: {
    title: "أقراص EBS واللقطات Snapshots",
    intro: "قرص EBS يعيش في منطقة توفر واحدة ويُربط بخادم في نفس المنطقة فقط. اللقطة Snapshot نسخة في S3 تستطيع إنشاء قرص منها في أي منطقة توفر.",
    svcs: ["ec2"], setup: function (st) { AWS.runInstance(st, { name: "db-1", az: "us-east-1b" }); AWS.tick(st, 60000); },
    cmds: ["aws ec2 describe-instances --query Reservations[].Instances[].[InstanceId,Placement.AvailabilityZone]", "aws ec2 create-volume --size 20 --volume-type gp3 --availability-zone us-east-1a", "aws ec2 describe-volumes", "aws ec2 attach-volume --volume-id vol-XXXX --instance-id i-XXXX --device /dev/sdf", "aws ec2 create-snapshot --volume-id vol-XXXX --description nightly"],
    checks: [["أنشئ قرصاً gp3 بحجم 20 GiB", function (st) { return Object.keys(st.ec2.volumes).some(function (k) { var V = st.ec2.volumes[k]; return !V.root && V.size === 20 && V.type === "gp3"; }); }],
      ["جرّب ربطه بخادم في منطقة توفر مختلفة وشاهد الخطأ", function (st) { return ran(st, "ec2 attach-volume!"); }],
      ["اربطه بالخادم db-1 في نفس منطقة التوفر", function (st) { return Object.keys(st.ec2.volumes).some(function (k) { var V = st.ec2.volumes[k]; return !V.root && V.attached; }); }],
      ["خذ لقطة Snapshot من القرص", function (st) { return Object.keys(st.ec2.snapshots).length > 0; }]]
  },
  ec2: {
    title: "أطلق أول خادم EC2 بشكل صحيح",
    intro: "مفتاح SSH، ومجموعة أمان تفتح المنافذ اللازمة فقط، وصورة AMI، ونوع خادم مناسب. ثم انتظر حتى يصبح running.",
    svcs: ["ec2", "billing"],
    cmds: ["aws ec2 create-key-pair --key-name fadi-key --query KeyMaterial --output text > fadi-key.pem", "aws ec2 create-security-group --group-name web-sg --description 'web server'", "aws ec2 authorize-security-group-ingress --group-name web-sg --protocol tcp --port 80 --cidr 0.0.0.0/0", "aws ec2 authorize-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 203.0.113.25/32", "aws ec2 describe-images --query Images[].[ImageId,Name]", "aws ec2 run-instances --image-id ami-0a3c3a20c09d6f377 --instance-type t3.micro --key-name fadi-key --security-group-ids sg-XXXX", "sleep 1m", "aws ec2 describe-instances --query Reservations[].Instances[].[InstanceId,State.Name,PublicIpAddress]"],
    checks: [["أنشئ زوج مفاتيح Key pair", function (st) { return Object.keys(st.ec2.keys).length > 0; }],
      ["مجموعة أمان تسمح بـ HTTP 80 من الجميع", function (st) { return Object.keys(st.ec2.sgs).some(function (k) { return st.ec2.sgs[k].ingress.some(function (r) { return r.port === "80" && r.cidr === "0.0.0.0/0"; }); }); }],
      ["و SSH 22 من عنوانك فقط (/32)، لا من 0.0.0.0/0", function (st) { var all = []; Object.keys(st.ec2.sgs).forEach(function (k) { all = all.concat(st.ec2.sgs[k].ingress); }); return all.some(function (r) { return r.port === "22" && /\/32$/.test(r.cidr || ""); }) && !all.some(function (r) { return r.port === "22" && r.cidr === "0.0.0.0/0"; }); }],
      ["خادم t3.micro يعمل running بهذه المجموعة والمفتاح وله IP عام", function (st) { return insts(st).some(function (I) { return I.state === "running" && I.key && I.publicIp && I.sgs.some(function (s) { return s !== "sg-0default"; }); }); }]]
  },
  ec2cost: {
    title: "كم يكلّف الخادم؟ تشغيل وإيقاف وإنهاء",
    intro: "تدفع ثمن ساعات التشغيل للخادم، وثمن القرص طوال وجوده حتى لو كان الخادم متوقفاً. راقب صفحة Billing وأنت تقدّم الساعة.",
    svcs: ["ec2", "billing"],
    checks: [["شغّل خادمين: t3.micro و m5.large", function (st) { var t = insts(st).map(function (I) { return I.type; }); return t.indexOf("t3.micro") >= 0 && t.indexOf("m5.large") >= 0; }],
      ["قدّم الساعة يوماً كاملاً وراقب التكلفة", function (st) { return st.now - st.start >= 864e5 && AWS.costs(st).total > 1; }],
      ["أوقف m5.large (Stop): يتوقف حساب المعالج ويبقى القرص", function (st) { return insts(st).some(function (I) { return I.type === "m5.large" && I.state === "stopped"; }); }],
      ["أنهِ t3.micro (Terminate): يُحذف الخادم وقرصه الجذري", function (st) { return insts(st).some(function (I) { return I.type === "t3.micro" && I.state === "terminated"; }); }]]
  },
  asg: {
    title: "تطبيق يصمد ويتوسع: ALB + Auto Scaling على منطقتي توفر",
    intro: "موازن الحمل يوزع الطلبات على الخوادم السليمة فقط، و Auto Scaling يحافظ على العدد المطلوب ويضيف خوادم عند ارتفاع الحمل.",
    svcs: ["asg", "ec2"], setup: function (st, c) { c.run("aws ec2 create-security-group --group-name web-sg --description web"); c.run("aws ec2 authorize-security-group-ingress --group-name web-sg --protocol tcp --port 80 --cidr 0.0.0.0/0"); },
    checks: [["أنشئ التطبيق بالمعالج على منطقتي توفر (min 2)", function (st) { return Object.keys(st.asg).some(function (k) { var G = st.asg[k]; return G.azs.length >= 2 && G.min >= 2 && G.tg; }) && Object.keys(st.elb.lbs).length; }],
      ["كل الأهداف healthy في الـ target group (قدّم الساعة)", function (st) { return Object.keys(st.elb.tgs).some(function (k) { var T = st.elb.tgs[k]; return T.targets.length >= 2 && T.targets.every(function (id) { return AWS.targetHealth(st, st.ec2.instances[id]) === "healthy"; }); }); }],
      ["فعّل Target tracking على CPU 50%، ارفع الحمل وشاهد التوسع إلى 4 خوادم أو أكثر", function (st) { return Object.keys(st.asg).some(function (k) { return st.asg[k].policy && st.asg[k].desired >= 4; }); }],
      ["عطّل خادماً 💥 وشاهد Auto Scaling يستبدله", function (st) { return Object.keys(st.asg).some(function (k) { return st.asg[k].activity.some(function (a) { return /unhealthy/.test(a[1]); }); }); }]]
  },
  lambda: {
    title: "أول دالة Lambda: من الكود إلى السجلات",
    intro: "Lambda يشغّل كودك عند حدوث حدث ويتوقف، وتدفع لكل استدعاء. الدالة تحتاج دور تنفيذ يثق بخدمة Lambda. الكود هنا JavaScript حقيقي يعمل في متصفحك.",
    svcs: ["lambda", "iam"], files: { "index.js": LAMBDA, "trust.json": TRUST, "event.json": '{ "name": "Fadi" }' },
    cmds: ["cat index.js", "aws iam create-role --role-name lambda-exec --assume-role-policy-document file://trust.json", "aws iam attach-role-policy --role-name lambda-exec --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole", "zip function.zip index.js", "aws lambda create-function --function-name hello --runtime nodejs20.x --role arn:aws:iam::123456789012:role/lambda-exec --handler index.handler --zip-file fileb://function.zip", "aws lambda invoke --function-name hello --payload file://event.json --cli-binary-format raw-in-base64-out out.json", "cat out.json", "aws logs tail /aws/lambda/hello"],
    checks: [["دور تنفيذ يثق بـ lambda.amazonaws.com", function (st) { return Object.keys(st.iam.roles).some(function (k) { return JSON.stringify(st.iam.roles[k].trust).indexOf("lambda.amazonaws.com") >= 0; }); }],
      ["أنشئ دالة Node.js", function (st) { return Object.keys(st.lambda).length > 0; }],
      ["استدعها بحدث فيه name واقرأ النتيجة", function (st) { return ran(st, "lambda invoke") && Object.keys(st.lambda).some(function (k) { return st.lambda[k].invocations > 0; }); }],
      ["عدّل الكود ليعيد التحية بالعربية وانشره Deploy واستدعِ من جديد", function (st) { return ran(st, "lambda update-function-code") && Object.keys(st.lambda).some(function (k) { return /[؀-ۿ]/.test(st.lambda[k].code) && st.lambda[k].invocations > 1; }); }]]
  },
  sns: {
    title: "إشعارات SNS: بريد و SMS وتصفية",
    intro: "SNS ينشر رسالة واحدة لكل المشتركين: بريد، رسائل قصيرة، طوابير SQS، دوال Lambda. اشتراك البريد يحتاج تأكيداً من صندوق البريد 📬.",
    svcs: ["sns", "sqs"],
    cmds: ["aws sns create-topic --name server-alerts", "aws sns subscribe --topic-arn arn:aws:sns:us-east-1:123456789012:server-alerts --protocol email --notification-endpoint fadi@example.com", "aws sns subscribe --topic-arn arn:aws:sns:us-east-1:123456789012:server-alerts --protocol sms --notification-endpoint +963900000000", "aws sns publish --topic-arn arn:aws:sns:us-east-1:123456789012:server-alerts --subject 'CPU high' --message 'web-1 CPU at 95%'", "aws sns list-subscriptions"],
    checks: [["أنشئ موضوعاً <code>server-alerts</code>", function (st) { return !!st.sns["server-alerts"]; }],
      ["اشترك ببريدك وأكّد الاشتراك من تبويب البريد 📬", function (st) { var T = st.sns["server-alerts"]; return T && T.subs.some(function (s) { return s.proto === "email" && s.status === "Confirmed"; }); }],
      ["أضف اشتراك SMS ثم انشر رسالة تصل للاثنين", function (st) { return st.inbox.some(function (m) { return m.kind === "sms"; }) && st.inbox.some(function (m) { return m.kind === "email" && !m.confirm; }); }],
      ["اشتراك SQS عليه Filter policy يستقبل الرسائل الحرجة <code>severity=critical</code> فقط", function (st) { var T = st.sns["server-alerts"]; return T && T.subs.some(function (s) { return s.proto === "sqs" && s.filter && JSON.stringify(s.filter).indexOf("critical") >= 0; }) && Object.keys(st.sqs).some(function (q) { return st.sqs[q].sent > 0; }); }]],
    hint: "أنشئ طابوراً من صفحة SQS أولاً، ثم اشتراكاً sqs مع Filter policy: {\"severity\":[\"critical\"]}، وانشر رسالة بخاصية severity=critical."
  },
  sqs: {
    title: "طوابير SQS: إرسال واستلام وحذف، و Dead-letter queue",
    intro: "الرسالة المستلمة لا تُحذف: تختفي مؤقتاً (Visibility timeout). إن لم يحذفها المستهلك تعود للطابور. وإن فشلت معالجتها مرات كثيرة تنتقل إلى DLQ.",
    svcs: ["sqs"],
    cmds: ["aws sqs create-queue --queue-name orders-dlq", "aws sqs create-queue --queue-name orders --attributes '{\"VisibilityTimeout\":\"20\",\"RedrivePolicy\":\"{\\\"deadLetterTargetArn\\\":\\\"arn:aws:sqs:us-east-1:123456789012:orders-dlq\\\",\\\"maxReceiveCount\\\":\\\"2\\\"}\"}'", "aws sqs send-message --queue-url https://sqs.us-east-1.amazonaws.com/123456789012/orders --message-body '{\"orderId\":1}'", "aws sqs receive-message --queue-url https://sqs.us-east-1.amazonaws.com/123456789012/orders", "sleep 30", "aws sqs get-queue-attributes --queue-url https://sqs.us-east-1.amazonaws.com/123456789012/orders --attribute-names All"],
    checks: [["طابور <code>orders</code> مع DLQ و maxReceiveCount = 2", function (st) { var Q = st.sqs.orders; return Q && Q.redrive && +Q.redrive.maxReceiveCount === 2; }],
      ["أرسل رسالة واستلمها واحذفها (معالجة ناجحة)", function (st) { return st.sqs.orders && st.sqs.orders.deleted > 0; }],
      ["رسالة «مسمومة»: استلمها ولا تحذفها حتى تنتقل إلى DLQ (قدّم الساعة بين المرات)", function (st) { return Object.keys(st.sqs).some(function (k) { return /dlq/.test(k) && st.sqs[k].msgs.length > 0; }); }]],
    hint: "استلم، ثم ⏩ +1m لتنتهي مهلة الإخفاء، ثم استلم ثانية... في المرة الثالثة تنتقل الرسالة للـ DLQ."
  },
  fanout: {
    title: "Fan-out وأحداث: S3 ← SNS ← طابوران، و EventBridge",
    intro: "صورة تُرفع إلى S3 تطلق حدثاً إلى SNS، و SNS يوزّعه على طابورين مستقلين: واحد للمصغرات وواحد للأرشفة. ثم قاعدة EventBridge تراقب إيقاف الخوادم.",
    svcs: ["s3", "sns", "sqs", "events", "ec2"], files: { "photo.jpg": { size: 350000 } },
    setup: function (st, c) { c.run("aws s3 mb s3://fadi-uploads-2026"); c.run("aws ec2 run-instances --image-id ami-0a3c3a20c09d6f377 --instance-type t3.micro --tag-specifications ResourceType=instance,Tags=[{Key=Name,Value=worker}]"); AWS.tick(st, 60000); },
    checks: [["موضوع SNS واحد له اشتراكان من نوع SQS", function (st) { return Object.keys(st.sns).some(function (k) { return st.sns[k].subs.filter(function (s) { return s.proto === "sqs"; }).length >= 2; }); }],
      ["إشعار على fadi-uploads-2026: ObjectCreated لملفات .jpg ← SNS", function (st) { var B = st.s3["fadi-uploads-2026"]; return B && B.notif.some(function (n) { return /:sns:/.test(n.target) && n.suffix === ".jpg"; }); }],
      ["ارفع photo.jpg ووصلت رسالة إلى الطابورين", function (st) { var qs = Object.keys(st.sqs).filter(function (k) { return st.sqs[k].sent > 0; }); return qs.length >= 2; }],
      ["قاعدة EventBridge على «EC2 stopped» ترسل بريداً، ثم أوقف الخادم worker", function (st) { return Object.keys(st.events.rules).some(function (k) { return st.events.rules[k].fired > 0 && st.events.rules[k].pattern; }); }]],
    hint: "الترتيب: أنشئ الطابورين، ثم الموضوع واشتراكيه، ثم الإشعار من خصائص الـ bucket، ثم ارفع الملف."
  }
};

AWS.ARCH = {
  endpoint: {
    title: "صمّم: خوادم خاصة تصل إلى S3 بلا إنترنت",
    brief: "خوادم معالجة في شبكات خاصة تقرأ وتكتب تيرابايتات في S3 يومياً. الشركة تريد ألا تمر البيانات عبر الإنترنت، وألا تدفع رسوم معالجة NAT Gateway على كل جيجابايت.",
    palette: ["igw", "nat", "ec2", "vpce", "s3", "alb"],
    checks: [["الخوادم في الشبكات الخاصة", function (G) { return G.has("ec2", "priv") && !G.has("ec2", "pub"); }], ["Gateway endpoint لـ S3 داخل الـ VPC", function (G) { return G.has("vpce", "vpc") || G.has("vpce", "priv"); }], ["EC2 ← VPC endpoint ← S3", function (G) { return G.link("ec2", "vpce") && G.link("vpce", "s3"); }], ["لا مسار EC2 ← NAT إلى S3", function (G) { return !G.link("ec2", "nat") && !G.link("nat", "s3"); }]],
    done: "Gateway endpoint لـ S3 و DynamoDB مجاني، والحركة تبقى داخل شبكة AWS."
  },
  readscale: {
    title: "صمّم: قاعدة بيانات تتحمل قراءات كثيرة جداً",
    brief: "متجر إلكتروني: 95% من الطلبات قراءة للمنتجات، والقاعدة الأساسية وصلت 90% CPU. يجب أن تصمد القاعدة أمام تعطل منطقة توفر، وأن تُخفف القراءات عنها.",
    palette: ["alb", "ec2", "cache", "rds", "rdss", "rdsr", "ddb"],
    checks: [["ElastiCache أمام القاعدة للقراءات المتكررة", function (G) { return G.has("cache", "priv") && G.link("ec2", "cache"); }], ["Read replica واحدة على الأقل تستقبل قراءات EC2", function (G) { return G.has("rdsr", "priv") && G.link("ec2", "rdsr"); }], ["Multi-AZ: أساسية و standby في منطقتي توفر", function (G) { return (G.has("rds", "priv-a") && G.has("rdss", "priv-b")) || (G.has("rds", "priv-b") && G.has("rdss", "priv-a")); }], ["الكتابات إلى الأساسية", function (G) { return G.link("ec2", "rds"); }]],
    done: "Standby للتوفر (لا يستقبل قراءات)، و Read replicas للأداء، والكاش يمتص القراءات الساخنة."
  },
  hybrid: {
    title: "صمّم: ربط عدة VPC ومركز البيانات المحلي",
    brief: "الشركة لديها 3 VPC (إنتاج، تطوير، خدمات مشتركة) ومركز بيانات في دمشق. الكل يجب أن يتصل ببعضه بطريقة تتوسع لعشرات الـ VPC لاحقاً، مع اتصال خاص ثابت بالمركز.",
    palette: ["onprem", "vpn", "tgw", "ec2", "igw", "nat"],
    checks: [["مركز البيانات ← VPN أو Direct Connect", function (G) { return G.has("onprem") && G.link("onprem", "vpn"); }], ["Transit Gateway في المنتصف (Hub-and-spoke)", function (G) { return G.has("tgw") && G.link("vpn", "tgw"); }], ["Transit Gateway ← 3 شبكات (خوادم في 3 مواقع)", function (G) { return G.out("tgw", "ec2") >= 3; }]],
    done: "Transit Gateway يحل مشكلة peering الكامل (n² اتصال) ويربط الـ VPN مرة واحدة للجميع."
  },
  static: {
    title: "صمّم: موقع ثابت عالمي سريع وآمن",
    brief: "موقع شركة (HTML و CSS وصور) للزوار من كل العالم، بأقل تكلفة وبلا خوادم، عبر HTTPS ونطاق مخصّص.",
    palette: ["users", "r53", "cf", "waf", "s3", "ec2", "alb"],
    checks: [["الملفات في S3 (خدمة إقليمية)", function (G) { return G.has("s3", "reg"); }], ["CloudFront على الحافة أمام S3 (users ← CloudFront ← S3)", function (G) { return G.has("cf", "edge") && G.link("cf", "s3") && G.link("users", "cf") || (G.link("r53", "cf") && G.link("cf", "s3")); }], ["Route 53 لاسم النطاق يشير إلى CloudFront", function (G) { return G.link("r53", "cf"); }], ["لا خوادم EC2 ولا موازن حمل: لا حاجة لهما", function (G) { return !G.has("ec2") && !G.has("alb"); }]],
    done: "S3 للتخزين، و CloudFront للتوزيع العالمي و HTTPS، و Route 53 للنطاق. التكلفة قروش في الشهر."
  },
  haweb: {
    title: "صمّم: تطبيق ويب يصمد أمام سقوط مركز بيانات كامل",
    brief: "تطبيق ويب على خوادم EC2 مع قاعدة بيانات علائقية. يجب أن يستمر إذا تعطلت منطقة توفر كاملة، وألا تكون الخوادم وقاعدة البيانات مكشوفة للإنترنت مباشرة.",
    palette: ["users", "r53", "igw", "alb", "nat", "ec2", "asg", "rds", "rdss", "s3"],
    checks: [["Internet Gateway في الـ VPC", function (G) { return G.has("igw", "vpc"); }], ["ALB في الشبكات العامة Public", function (G) { return G.has("alb", "pub"); }], ["خوادم EC2 في شبكتين خاصتين Private (AZ a و AZ b)", function (G) { return G.has("ec2", "priv-a") && G.has("ec2", "priv-b"); }], ["ALB يوجّه إلى الخوادم في المنطقتين", function (G) { return G.out("alb", "ec2") >= 2; }], ["RDS أساسية في AZ و standby في الأخرى (Multi-AZ)", function (G) { return (G.has("rds", "priv-a") && G.has("rdss", "priv-b")) || (G.has("rds", "priv-b") && G.has("rdss", "priv-a")); }], ["NAT Gateway في شبكة عامة ليصل الخوادم الخاصة للإنترنت (للتحديثات)", function (G) { return G.has("nat", "pub"); }], ["لا EC2 في الشبكات العامة", function (G) { return !G.has("ec2", "pub"); }]],
    done: "هذه البنية الكلاسيكية ثلاثية الطبقات، وهي من أكثر ما يظهر في امتحان Solutions Architect."
  },
  serverless: {
    title: "صمّم: API بلا خوادم Serverless",
    brief: "واجهة REST لتطبيق جوال: تسجيل الطلبات وقراءتها. حمل غير متوقع (صفر ليلاً وآلاف ظهراً). لا تريد إدارة أي خادم.",
    palette: ["users", "r53", "cf", "apigw", "lambda", "ddb", "ec2", "rds", "s3", "cw"],
    checks: [["API Gateway يستقبل الطلبات", function (G) { return G.has("apigw", "reg") && (G.link("users", "apigw") || G.link("cf", "apigw") || G.link("r53", "apigw")); }], ["API Gateway ← Lambda", function (G) { return G.link("apigw", "lambda"); }], ["Lambda ← DynamoDB", function (G) { return G.link("lambda", "ddb"); }], ["لا EC2 ولا RDS (يحتاجان إدارة وسعة ثابتة)", function (G) { return !G.has("ec2") && !G.has("rds"); }]],
    done: "تدفع لكل طلب فقط، والتوسع تلقائي من صفر إلى آلاف."
  },
  fanout: {
    title: "صمّم: معالجة صور بنمط Fan-out",
    brief: "عند رفع صورة إلى S3 نريد ثلاث مهام مستقلة: مصغرات، كشف محتوى، وأرشفة. فشل أو بطء واحدة لا يجب أن يؤثر على الأخريات، ولا تضيع أي صورة.",
    palette: ["s3", "sns", "sqs", "lambda", "eb", "ec2", "ddb"],
    checks: [["S3 ← SNS (إشعار رفع)", function (G) { return G.link("s3", "sns") || (G.link("s3", "eb")); }], ["SNS يوزّع على 3 طوابير SQS", function (G) { return G.out("sns", "sqs") >= 3 || G.out("eb", "sqs") >= 3; }], ["كل طابور تستهلكه دالة Lambda", function (G) { return G.link("sqs", "lambda", 3); }], ["لا اتصال مباشر S3 ← Lambda (بلا طابور يحمي من الضياع)", function (G) { return !G.link("s3", "lambda"); }]],
    done: "الطوابير تفصل المستهلكين: كل واحد بسرعته، والرسائل الفاشلة تبقى أو تذهب لـ DLQ."
  }
};
})();
