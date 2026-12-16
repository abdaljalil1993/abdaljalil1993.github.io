/* AWS mock exams: timed, domain breakdown, review */
(function () {
"use strict";
var L = window.LABS, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
/* q: [domain, question, [options], correctIndex(or array for multi), explanation] */
var BANK = {
 clf: { name: "Cloud Practitioner (CLF-C02)", min: 18, pass: 70, q: [
  ["المفاهيم", "أي ميزة سحابية تعني دفع ثمن ما تستهلكه فقط بدل شراء خوادم مسبقاً؟", ["التوسع العمودي", "تحويل النفقات الرأسمالية إلى نفقات تشغيلية متغيرة", "التخزين المؤقت", "الحوسبة الطرفية"], 1, "Trade fixed expense for variable expense: من مزايا السحابة الست."],
  ["المفاهيم", "منطقة توفر Availability Zone هي:", ["بلد كامل", "مركز بيانات أو أكثر منفصل داخل المنطقة", "نقطة CloudFront", "حساب AWS"], 1, ""],
  ["الأمن", "حسب نموذج المسؤولية المشتركة، من يرقّع نظام تشغيل خادم EC2؟", ["AWS", "العميل", "الاثنان معاً بالتساوي", "مزوّد الإنترنت"], 1, "EC2 بنية تحتية IaaS: نظام التشغيل مسؤوليتك."],
  ["الأمن", "أفضل ممارسة لحساب الجذر root:", ["استعماله يومياً", "تفعيل MFA وعدم استعماله إلا للمهام النادرة", "مشاركته مع الفريق", "إنشاء مفاتيح وصول له"], 1, ""],
  ["الأمن", "خدمة تكتشف تهديدات بتحليل CloudTrail و VPC Flow Logs و DNS:", ["Inspector", "GuardDuty", "Macie", "Shield"], 1, ""],
  ["التقنية", "تخزين كائنات بمتانة 11 تسعة:", ["EBS", "S3", "EFS", "Instance store"], 1, ""],
  ["التقنية", "تشغيل كود دون إدارة خوادم والدفع لكل طلب:", ["EC2", "Lambda", "Lightsail", "Outposts"], 1, ""],
  ["التقنية", "قاعدة NoSQL مُدارة بزمن ميلي ثانية:", ["RDS", "DynamoDB", "Redshift", "Aurora"], 1, ""],
  ["التقنية", "خدمة DNS في AWS:", ["CloudFront", "Route 53", "Direct Connect", "API Gateway"], 1, ""],
  ["التقنية", "تسجيل كل استدعاءات API في الحساب للتدقيق:", ["CloudWatch", "CloudTrail", "Config", "X-Ray"], 1, ""],
  ["الفوترة", "أرخص خيار لحمل مرن يتحمل الانقطاع:", ["On-Demand", "Spot Instances", "Dedicated Hosts", "Reserved"], 1, "خصم حتى 90% مع احتمال الاسترداد بإشعار دقيقتين."],
  ["الفوترة", "تنبيه عند تجاوز الإنفاق المتوقع حداً معيناً:", ["Cost Explorer", "AWS Budgets", "Trusted Advisor", "Pricing Calculator"], 1, ""],
  ["الفوترة", "تقدير تكلفة بنية قبل إنشائها:", ["Pricing Calculator", "Budgets", "CUR", "Organizations"], 0, ""],
  ["الفوترة", "فاتورة واحدة وخصومات مجمّعة لعدة حسابات:", ["IAM", "Organizations (Consolidated billing)", "Control Tower فقط", "Support plan"], 1, ""],
  ["المفاهيم", "ركيزة Well-Architected التي تهتم بالتعافي من الأعطال:", ["Performance efficiency", "Reliability", "Cost optimization", "Sustainability"], 1, ""]]},
 saa: { name: "Solutions Architect – Associate (SAA-C03)", min: 30, pass: 72, q: [
  ["المرونة", "تطبيق ويب يجب أن يتحمل تعطل AZ كاملة:", ["خادم كبير واحد", "ASG عبر AZين خلف ALB", "خادمان في نفس الـ AZ", "Elastic IP"], 1, ""],
  ["المرونة", "قاعدة RDS يجب أن تتحول تلقائياً عند عطل AZ:", ["Read replica", "Multi-AZ", "Snapshot يومي", "Aurora Serverless فقط"], 1, ""],
  ["المرونة", "فصل خدمة الطلبات عن خدمة المعالجة البطيئة لتحمل الذروات:", ["SNS", "SQS بين الخدمتين", "Route 53", "Kinesis Firehose"], 1, ""],
  ["الأمن", "خوادم EC2 تحتاج قراءة S3 دون مفاتيح في الكود:", ["مستخدم IAM ومفاتيح", "IAM role على الخادم", "Bucket عام", "Presigned URL دائم"], 1, ""],
  ["الأمن", "خوادم في شبكة خاصة تصل إلى S3 دون NAT ودون إنترنت:", ["Interface endpoint", "Gateway endpoint لـ S3", "IGW", "Peering"], 1, ""],
  ["الأمن", "تدوير كلمات سر قاعدة البيانات تلقائياً:", ["Parameter Store", "Secrets Manager", "KMS", "IAM"], 1, ""],
  ["الأمن", "حماية تطبيق من SQL injection و XSS أمام ALB:", ["Shield Standard", "AWS WAF", "Security groups", "GuardDuty"], 1, ""],
  ["الأداء", "ملفات ثابتة لمستخدمين حول العالم بأقل تأخير:", ["S3 في منطقة واحدة", "CloudFront أمام S3", "Global Accelerator", "Transfer Acceleration"], 1, ""],
  ["الأداء", "قراءات متكررة كثيرة تبطئ RDS:", ["Multi-AZ", "ElastiCache أو Read replicas", "تكبير EBS", "Glacier"], 1, ""],
  ["الأداء", "نظام ملفات مشترك لعدة خوادم Linux في عدة AZ:", ["EBS", "EFS", "Instance store", "S3 Glacier"], 1, ""],
  ["التكلفة", "سجلات نادراً ما تُقرأ بعد 30 يوماً وتُحفظ 7 سنوات:", ["S3 Standard دائماً", "Lifecycle إلى IA ثم Glacier Deep Archive", "EBS snapshots", "EFS"], 1, ""],
  ["التكلفة", "حمل ثابت على EC2 لثلاث سنوات بمرونة تغيير نوع الخادم:", ["Spot", "Compute Savings Plans", "On-Demand", "Dedicated Hosts"], 1, ""],
  ["التكلفة", "Lambda داخل VPC تحتاج الإنترنت وتكلفة NAT مرتفعة بسبب S3:", ["احذف NAT", "Gateway endpoint لـ S3 لإخراج حركة S3 من NAT", "Global Accelerator", "Direct Connect"], 1, ""],
  ["المرونة", "تعافٍ من كارثة إقليمية بـ RPO ثوانٍ و RTO دقيقة لقاعدة MySQL:", ["Snapshots عبر المناطق", "Aurora Global Database", "Read replica بنفس المنطقة", "Backup & restore"], 1, ""],
  ["الأداء", "تحويل نسبة 10% من المستخدمين لإصدار جديد عبر DNS:", ["Latency routing", "Weighted routing", "Geolocation", "Failover"], 1, ""],
  ["المرونة", "معالجة رسائل بالترتيب الصارم دون تكرار:", ["SQS Standard", "SQS FIFO", "SNS", "EventBridge"], 1, ""],
  ["الأمن", "منع أي حساب في المؤسسة من تعطيل CloudTrail:", ["IAM policy في كل حساب", "SCP في Organizations", "Config rule", "Bucket policy"], 1, ""],
  ["التكلفة", "استعلامات SQL عرضية على ملفات في S3:", ["Redshift دائم", "Athena", "RDS", "EMR دائم"], 1, ""],
  ["الأداء", "تطبيق UDP عالمي يحتاج IP ثابتة:", ["CloudFront", "Global Accelerator", "ALB", "API Gateway"], 1, ""],
  ["المرونة", "تحميل ملفات كبيرة من المستخدمين مباشرة إلى S3 دون المرور بالخادم:", ["Presigned URL", "Bucket عام للكتابة", "EFS", "Snowball"], 0, ""]]},
 assoc: { name: "Developer (DVA-C03) و CloudOps Engineer (SOA-C03)", min: 24, pass: 72, q: [
  ["التطوير", "Lambda تعالج رسائل SQS، وبعض الرسائل تفشل دائماً:", ["زد المهلة", "Dead-letter queue مع maxReceiveCount", "احذف الطابور", "SNS"], 1, ""],
  ["التطوير", "تخزين إعدادات غير سرية بإصدارات وبلا تكلفة تقريباً:", ["Secrets Manager", "SSM Parameter Store", "DynamoDB", "S3 عام"], 1, ""],
  ["التطوير", "تتبع طلب عبر API Gateway و Lambda و DynamoDB لمعرفة البطء:", ["CloudTrail", "X-Ray", "Config", "Inspector"], 1, ""],
  ["التطوير", "زيادة تزامن Lambda تُغرق قاعدة RDS بالاتصالات:", ["زد ذاكرة Lambda", "RDS Proxy", "Multi-AZ", "Read replica"], 1, ""],
  ["التطوير", "تجنب الكتابة فوق تعديل مستخدم آخر في DynamoDB:", ["Scan", "Conditional writes (optimistic locking)", "TTL", "GSI"], 1, ""],
  ["النشر", "نشر Lambda بنسبة 10% ثم الباقي بعد 10 دقائق مع تراجع عند إنذار:", ["All-at-once", "CodeDeploy canary مع alias", "نسخ يدوي", "CloudFormation drift"], 1, ""],
  ["النشر", "تعريف بنية serverless مختصرة فوق CloudFormation:", ["SAM", "OpsWorks", "Beanstalk", "Config"], 0, ""],
  ["العمليات", "مقياس الذاكرة لا يظهر لخوادم EC2 في CloudWatch:", ["فعّل detailed monitoring", "ثبّت CloudWatch agent", "CloudTrail", "Trusted Advisor"], 1, "الذاكرة مقياس من داخل النظام يحتاج الوكيل."],
  ["العمليات", "ترقيع مئات الخوادم تلقائياً في نافذة صيانة:", ["SSM Patch Manager", "Inspector", "Lambda يدوي", "Config"], 0, ""],
  ["العمليات", "معرفة من غيّر Security group أمس:", ["CloudWatch metrics", "CloudTrail", "VPC Flow Logs", "Cost Explorer"], 1, ""],
  ["العمليات", "اكتشاف وإصلاح تلقائي لـ bucket أصبح عاماً:", ["Config rule + remediation", "Shield", "Route 53", "Budgets"], 0, ""],
  ["العمليات", "تغيّر الموارد يدوياً بعيداً عن قالب CloudFormation:", ["Change set", "Drift detection", "StackSets", "Rollback"], 1, ""],
  ["العمليات", "تشغيل أمر على 200 خادم دون SSH:", ["SSM Run Command", "Bastion", "EC2 Instance Connect لكل خادم", "CodeBuild"], 0, ""],
  ["التطوير", "API Gateway يعيد 429 Too Many Requests:", ["خطأ في الكود", "تجاوز حدود throttling أو usage plan", "IAM خاطئ", "انتهاء الشهادة"], 1, ""],
  ["العمليات", "نشر قالب واحد في 20 حساباً و 3 مناطق:", ["CloudFormation StackSets", "Nested stacks", "Change sets", "CDK diff"], 0, ""]]},
 pro: { name: "Professional (SAP-C03 / DOP-C02) — سيناريوهات", min: 30, pass: 75, q: [
  ["المؤسسة", "200 حساب تحتاج شبكة مشتركة مع مركز بيانات وفحص مركزي للحركة:", ["Peering كامل", "Transit Gateway + VPC فحص مركزية + Direct Connect", "VPN لكل حساب", "PrivateLink فقط"], 1, ""],
  ["المؤسسة", "إنشاء حسابات جديدة بضوابط أمان جاهزة وتسجيل مركزي:", ["IAM يدوي", "Control Tower (Account Factory + controls)", "Config فقط", "Service Catalog فقط"], 1, ""],
  ["المؤسسة", "مشاركة شبكات فرعية من حساب شبكات مركزي مع حسابات التطبيقات:", ["Peering", "AWS RAM (VPC sharing)", "SCP", "Transit Gateway فقط"], 1, ""],
  ["الترحيل", "ترحيل 500 خادم VMware بأقل تعديل وأسرع وقت:", ["Refactor إلى Lambda", "Rehost بـ Application Migration Service", "إعادة كتابة", "Snowball"], 1, ""],
  ["الترحيل", "نقل 400 TB بإنترنت 100 Mbps خلال أسبوعين:", ["DataSync عبر الإنترنت", "Snowball Edge", "S3 Transfer Acceleration", "VPN"], 1, "400 TB على 100 Mbps تحتاج أكثر من سنة."],
  ["الترحيل", "ترحيل Oracle إلى Aurora PostgreSQL بأقل توقف:", ["Export/import", "SCT للمخطط + DMS مع CDC", "Snapshot", "Glue"], 1, ""],
  ["الاستمرارية", "تطبيق حرج يحتاج RTO دقائق و RPO ثوانٍ بأقل تكلفة من active/active:", ["Backup & restore", "Warm standby مع Aurora Global", "Pilot light بنسخ يومية", "Multi-site"], 1, ""],
  ["الاستمرارية", "تحويل DNS تلقائي للمنطقة الاحتياطية:", ["Weighted 0/100", "Route 53 failover + health checks", "CloudFront geo", "Global Accelerator weight"], 1, "Global Accelerator أيضاً خيار جيد لـ TCP/UDP."],
  ["التكلفة", "خوادم تطوير تعمل 24/7 ويستعملها الفريق 50 ساعة أسبوعياً:", ["Reserved", "جدولة إطفاء وتشغيل (Instance Scheduler)", "Spot", "Dedicated"], 1, ""],
  ["DevOps", "نشر EC2 خلف ALB بلا توقف مع تراجع فوري:", ["In-place", "Blue/Green مع CodeDeploy", "Rolling بدون فحص", "إعادة إنشاء الكل"], 1, ""],
  ["DevOps", "اكتشاف تغييرات يدوية على الإنتاج وإنذار الفريق:", ["CloudFormation drift + Config + EventBridge → SNS", "CloudTrail فقط", "Budgets", "Trusted Advisor"], 0, ""],
  ["DevOps", "خط CI/CD يمتد على حسابات dev و prod منفصلة:", ["مستخدم IAM واحد مشترك", "CodePipeline بأدوار عابرة للحسابات وموافقة يدوية قبل prod", "نسخ يدوي", "SCP"], 1, ""],
  ["الأمن", "تشفير بيانات بمفتاح يتحكم العميل فيه بالكامل مع إمكانية إبطاله فوراً:", ["SSE-S3", "SSE-KMS بمفتاح يديره العميل", "بلا تشفير", "AWS owned key"], 1, ""],
  ["الأمن", "مركزية نتائج GuardDuty و Inspector و Macie لكل الحسابات:", ["Security Hub بحساب مدير مفوّض", "CloudWatch", "Athena يدوي", "Trusted Advisor"], 0, ""],
  ["الأداء", "تطبيق قراءة عالمي مع كتابة في منطقة واحدة، وزمن قراءة منخفض بكل القارات:", ["DynamoDB Global Tables أو Aurora Global مع قراءة محلية", "RDS في منطقة واحدة", "EFS", "ElastiCache واحد"], 0, ""]]}
};
window.AWS_EXAMS = BANK;

L.mockexam = function (host) {
  var key = host.dataset.exam || "clf", B = BANK[key];
  U.lab(host, "امتحان تجريبي: " + B.name);
  var S = { done: 0, pass: 0, best: 0 };
  var info = el("p", "note", "", host), box = el("div", "mx-box", null, host), bar = el("div", "seg", null, host);
  var go = el("button", "btn primary", "▶ ابدأ الامتحان", bar); go.type = "button";
  var timer = null, left = 0, ans = [], order = [];
  info.innerHTML = B.q.length + " سؤالاً · " + B.min + " دقيقة · النجاح من " + B.pass + "% · الأسئلة والخيارات تُخلط في كل محاولة. (الامتحان الحقيقي أطول: هذا تدريب على الأسلوب والسرعة.)";
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function start() {
    order = shuffle(B.q.map(function (q, i) { return { i: i, o: shuffle(q[2].map(function (_, k) { return k; })) }; }));
    ans = order.map(function () { return -1; }); left = B.min * 60; render();
    clearInterval(timer); timer = setInterval(function () { left--; tick(); if (left <= 0) finish(); }, 1000);
    go.textContent = "✔ سلّم الإجابات"; go.onclick = finish;
  }
  var clock;
  function tick() { if (clock) clock.textContent = "⏱ " + Math.floor(left / 60) + ":" + ("0" + left % 60).slice(-2) + " · أُجيب " + ans.filter(function (a) { return a >= 0; }).length + "/" + ans.length; }
  function render() {
    box.innerHTML = ""; clock = el("div", "mx-clock", "", box); tick();
    order.forEach(function (o, n) {
      var q = B.q[o.i], d = el("div", "mx-q", "<b>" + (n + 1) + ".</b> <span class=\"mx-dom\">" + q[0] + "</span> " + q[1], box);
      o.o.forEach(function (k) {
        var l = el("label", "mx-opt", null, d), r = el("input", null, null, l); r.type = "radio"; r.name = "mx" + key + n; r.onchange = function () { ans[n] = k; tick(); }; el("span", null, q[2][k], l);
      });
    });
  }
  function finish() {
    clearInterval(timer); var ok = 0, dom = {};
    box.querySelectorAll(".mx-q").forEach(function (d, n) {
      var q = B.q[order[n].i], right = ans[n] === q[3]; if (right) ok++;
      dom[q[0]] = dom[q[0]] || [0, 0]; dom[q[0]][1]++; if (right) dom[q[0]][0]++;
      d.classList.add(right ? "ok" : "bad");
      d.querySelectorAll("input").forEach(function (r) { r.disabled = true; });
      d.querySelectorAll(".mx-opt").forEach(function (l, j) { if (order[n].o[j] === q[3]) l.classList.add("right"); });
      el("div", "mx-exp", (right ? "✓ " : "✗ الصحيح: " + q[2][q[3]] + ". ") + (q[4] || ""), d);
    });
    var pct = Math.round(ok * 100 / B.q.length), pass = pct >= B.pass;
    var res = el("div", "mx-res " + (pass ? "ok" : "bad"), "<b>" + (pass ? "🎉 ناجح" : "✗ لم تنجح بعد") + ": " + ok + "/" + B.q.length + " (" + pct + "%)</b><br>" + Object.keys(dom).map(function (k) { var v = dom[k], p = Math.round(v[0] * 100 / v[1]); return '<span class="mx-d ' + (p >= B.pass ? "ok" : "bad") + '">' + k + ": " + v[0] + "/" + v[1] + "</span>"; }).join(" ") + "<br><small>راجع الفصول الخاصة بالمجالات الحمراء، ثم أعد المحاولة: الأسئلة تُخلط من جديد.</small>", null);
    box.insertBefore(res, box.firstChild); res.scrollIntoView({ block: "nearest" });
    S.done = 1; S.best = Math.max(S.best, pct); if (pass) S.pass = 1; U.emit("mockexam", S);
    var pr = {}; pr[key] = S.best; U.emit("mockexam_" + key, { done: 1, best: S.best, pass: S.pass });
    go.textContent = "↺ محاولة جديدة"; go.onclick = start;
  }
  go.onclick = start;
};
Object.keys(BANK).forEach(function (k) { L["mockexam_" + k] = function (h) { h.dataset.exam = k; L.mockexam(h); }; });
})();
