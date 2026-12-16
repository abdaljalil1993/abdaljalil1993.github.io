/* AWS mock exams: timed, domain breakdown, review */
(function () {
"use strict";
var L = window.LABS, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
/* q: [domain, question, [options], correctIndex(or array for multi), explanation] */
var BANK = {
 clf: { name: "Cloud Practitioner (CLF-C02)", min: 18, pass: 70, q: [
  ["Concepts", "Which cloud benefit means paying only for what you consume instead of buying servers upfront?", ["Vertical scaling", "Trading capital expense for variable operational expense", "Caching", "Edge computing"], 1, "Trade fixed expense for variable expense: one of the six benefits of the cloud."],
  ["Concepts", "An Availability Zone is:", ["A whole country", "One or more separate data centers inside a Region", "A CloudFront point of presence", "An AWS account"], 1, ""],
  ["Security", "Under the shared responsibility model, who patches the operating system of an EC2 server?", ["AWS", "The client", "Both, equally", "The internet provider"], 1, "EC2 is IaaS infrastructure: the operating system is your responsibility."],
  ["Security", "Best practice for the root account:", ["Use it daily", "Enable MFA and use it only for rare tasks", "Share it with the team", "Create access keys for it"], 1, ""],
  ["Security", "A service that detects threats by analyzing CloudTrail, VPC Flow Logs and DNS:", ["Inspector", "GuardDuty", "Macie", "Shield"], 1, ""],
  ["Technology", "Object storage with eleven nines of durability:", ["EBS", "S3", "EFS", "Instance store"], 1, ""],
  ["Technology", "Run code without managing servers and pay per request:", ["EC2", "Lambda", "Lightsail", "Outposts"], 1, ""],
  ["Technology", "A managed NoSQL database with millisecond latency:", ["RDS", "DynamoDB", "Redshift", "Aurora"], 1, ""],
  ["Technology", "The DNS service in AWS:", ["CloudFront", "Route 53", "Direct Connect", "API Gateway"], 1, ""],
  ["Technology", "Record every API call in the account for auditing:", ["CloudWatch", "CloudTrail", "Config", "X-Ray"], 1, ""],
  ["Billing", "The cheapest option for flexible, interruption-tolerant load:", ["On-Demand", "Spot Instances", "Dedicated Hosts", "Reserved"], 1, "Up to 90% off, with possible reclaim on a two-minute notice."],
  ["Billing", "An alert when spending exceeds a set threshold:", ["Cost Explorer", "AWS Budgets", "Trusted Advisor", "Pricing Calculator"], 1, ""],
  ["Billing", "Estimate an architecture's cost before building it:", ["Pricing Calculator", "Budgets", "CUR", "Organizations"], 0, ""],
  ["Billing", "One bill and pooled discounts for several accounts:", ["IAM", "Organizations (Consolidated billing)", "Control Tower only", "Support plan"], 1, ""],
  ["Concepts", "The Well-Architected pillar about recovering from failures:", ["Performance efficiency", "Reliability", "Cost optimization", "Sustainability"], 1, ""]]},
 saa: { name: "Solutions Architect – Associate (SAA-C03)", min: 30, pass: 72, q: [
  ["Resilience", "A web app must survive the failure of an entire AZ:", ["One big server", "An ASG across two AZs behind an ALB", "Two servers in the same AZ", "Elastic IP"], 1, ""],
  ["Resilience", "An RDS database must fail over automatically when an AZ fails:", ["Read replica", "Multi-AZ", "A daily snapshot", "Aurora Serverless only"], 1, ""],
  ["Resilience", "Decouple the order service from the slow processing service to absorb peaks:", ["SNS", "SQS between the two services", "Route 53", "Kinesis Firehose"], 1, ""],
  ["Security", "EC2 servers need to read S3 without keys in the code:", ["An IAM user and keys", "An IAM role on the server", "A public bucket", "A permanent presigned URL"], 1, ""],
  ["Security", "Servers in a private subnet reach S3 with no NAT and no internet:", ["Interface endpoint", "A Gateway endpoint for S3", "IGW", "Peering"], 1, ""],
  ["Security", "Rotate database passwords automatically:", ["Parameter Store", "Secrets Manager", "KMS", "IAM"], 1, ""],
  ["Security", "Protect an app from SQL injection and XSS in front of an ALB:", ["Shield Standard", "AWS WAF", "Security groups", "GuardDuty"], 1, ""],
  ["Performance", "Static files for users worldwide with the lowest latency:", ["S3 in one Region", "CloudFront in front of S3", "Global Accelerator", "Transfer Acceleration"], 1, ""],
  ["Performance", "Many repeated reads slow down RDS:", ["Multi-AZ", "ElastiCache or Read replicas", "Enlarging EBS", "Glacier"], 1, ""],
  ["Performance", "A file system shared by several Linux servers across several AZs:", ["EBS", "EFS", "Instance store", "S3 Glacier"], 1, ""],
  ["Cost", "Logs rarely read after 30 days and kept for 7 years:", ["S3 Standard forever", "Lifecycle to IA, then Glacier Deep Archive", "EBS snapshots", "EFS"], 1, ""],
  ["Cost", "Steady EC2 load for three years with flexibility to change server type:", ["Spot", "Compute Savings Plans", "On-Demand", "Dedicated Hosts"], 1, ""],
  ["Cost", "A Lambda inside a VPC needs the internet, and NAT costs are high because of S3:", ["Delete the NAT", "A Gateway endpoint for S3 to take S3 traffic off the NAT", "Global Accelerator", "Direct Connect"], 1, ""],
  ["Resilience", "Regional disaster recovery with an RPO of seconds and an RTO of a minute for a MySQL database:", ["Cross-Region snapshots", "Aurora Global Database", "A read replica in the same Region", "Backup & restore"], 1, ""],
  ["Performance", "Send 10% of users to a new version through DNS:", ["Latency routing", "Weighted routing", "Geolocation", "Failover"], 1, ""],
  ["Resilience", "Process messages in strict order with no duplicates:", ["SQS Standard", "SQS FIFO", "SNS", "EventBridge"], 1, ""],
  ["Security", "Stop every account in the organization from disabling CloudTrail:", ["An IAM policy in each account", "An SCP in Organizations", "Config rule", "Bucket policy"], 1, ""],
  ["Cost", "Occasional SQL queries on files in S3:", ["An always-on Redshift", "Athena", "RDS", "An always-on EMR"], 1, ""],
  ["Performance", "A global UDP app needs a static IP:", ["CloudFront", "Global Accelerator", "ALB", "API Gateway"], 1, ""],
  ["Resilience", "Upload large files from users straight to S3 without passing through the server:", ["Presigned URL", "A publicly writable bucket", "EFS", "Snowball"], 0, ""]]},
 assoc: { name: "Developer (DVA-C03) and CloudOps Engineer (SOA-C03)", min: 24, pass: 72, q: [
  ["Development", "A Lambda processes SQS messages, and some messages always fail:", ["Increase the timeout", "A Dead-letter queue with maxReceiveCount", "Delete the queue", "SNS"], 1, ""],
  ["Development", "Store non-secret settings with versions at almost no cost:", ["Secrets Manager", "SSM Parameter Store", "DynamoDB", "A public S3"], 1, ""],
  ["Development", "Trace a request through API Gateway, Lambda and DynamoDB to find the slowness:", ["CloudTrail", "X-Ray", "Config", "Inspector"], 1, ""],
  ["Development", "Higher Lambda concurrency floods RDS with connections:", ["Give Lambda more memory", "RDS Proxy", "Multi-AZ", "Read replica"], 1, ""],
  ["Development", "Avoid overwriting another user's edit in DynamoDB:", ["Scan", "Conditional writes (optimistic locking)", "TTL", "GSI"], 1, ""],
  ["Deployment", "Deploy Lambda to 10%, then the rest after 10 minutes, rolling back on an alarm:", ["All-at-once", "CodeDeploy canary with an alias", "Manual copying", "CloudFormation drift"], 1, ""],
  ["Deployment", "Define a compact serverless architecture on top of CloudFormation:", ["SAM", "OpsWorks", "Beanstalk", "Config"], 0, ""],
  ["Operations", "The memory metric doesn't show for EC2 servers in CloudWatch:", ["Enable detailed monitoring", "Install the CloudWatch agent", "CloudTrail", "Trusted Advisor"], 1, "Memory is an in-OS metric that needs the agent."],
  ["Operations", "Patch hundreds of servers automatically in a maintenance window:", ["SSM Patch Manager", "Inspector", "A manual Lambda", "Config"], 0, ""],
  ["Operations", "Find who changed a Security group yesterday:", ["CloudWatch metrics", "CloudTrail", "VPC Flow Logs", "Cost Explorer"], 1, ""],
  ["Operations", "Detect and automatically fix a bucket that became public:", ["Config rule + remediation", "Shield", "Route 53", "Budgets"], 0, ""],
  ["Operations", "Resources changed by hand, drifting from the CloudFormation template:", ["Change set", "Drift detection", "StackSets", "Rollback"], 1, ""],
  ["Operations", "Run a command on 200 servers without SSH:", ["SSM Run Command", "Bastion", "EC2 Instance Connect for each server", "CodeBuild"], 0, ""],
  ["Development", "API Gateway returns 429 Too Many Requests:", ["A bug in the code", "Exceeding throttling or usage plan limits", "Wrong IAM", "The certificate expiring"], 1, ""],
  ["Operations", "Deploy one template to 20 accounts and 3 Regions:", ["CloudFormation StackSets", "Nested stacks", "Change sets", "CDK diff"], 0, ""]]},
 pro: { name: "Professional (SAP-C03 / DOP-C02) — scenarios", min: 30, pass: 75, q: [
  ["Enterprise", "200 accounts need a shared network with a data center and central traffic inspection:", ["Full peering", "Transit Gateway + a central inspection VPC + Direct Connect", "A VPN per account", "PrivateLink only"], 1, ""],
  ["Enterprise", "Create new accounts with ready security controls and central logging:", ["Manual IAM", "Control Tower (Account Factory + controls)", "Config only", "Service Catalog only"], 1, ""],
  ["Enterprise", "Share subnets from a central networking account with application accounts:", ["Peering", "AWS RAM (VPC sharing)", "SCP", "Transit Gateway only"], 1, ""],
  ["Migration", "Migrate 500 VMware servers with the least change and in the shortest time:", ["Refactor to Lambda", "Rehost with Application Migration Service", "Rewrite", "Snowball"], 1, ""],
  ["Migration", "Move 400 TB over 100 Mbps internet within two weeks:", ["DataSync over the internet", "Snowball Edge", "S3 Transfer Acceleration", "VPN"], 1, "400 TB over 100 Mbps takes more than a year."],
  ["Migration", "Migrate Oracle to Aurora PostgreSQL with minimal downtime:", ["Export/import", "SCT for the schema + DMS with CDC", "Snapshot", "Glue"], 1, ""],
  ["Continuity", "A critical app needs an RTO of minutes and an RPO of seconds at lower cost than active/active:", ["Backup & restore", "Warm standby with Aurora Global", "Pilot light with daily backups", "Multi-site"], 1, ""],
  ["Continuity", "Automatic DNS failover to the standby Region:", ["Weighted 0/100", "Route 53 failover + health checks", "CloudFront geo", "Global Accelerator weight"], 1, "Global Accelerator is also a good option for TCP/UDP."],
  ["Cost", "Dev servers run 24/7 and the team uses them 50 hours a week:", ["Reserved", "Scheduled stop and start (Instance Scheduler)", "Spot", "Dedicated"], 1, ""],
  ["DevOps", "Deploy EC2 behind an ALB with no downtime and instant rollback:", ["In-place", "Blue/Green with CodeDeploy", "Rolling with no health checks", "Recreate everything"], 1, ""],
  ["DevOps", "Detect manual changes in production and alert the team:", ["CloudFormation drift + Config + EventBridge → SNS", "CloudTrail only", "Budgets", "Trusted Advisor"], 0, ""],
  ["DevOps", "A CI/CD pipeline spanning separate dev and prod accounts:", ["One shared IAM user", "CodePipeline with cross-account roles and a manual approval before prod", "Manual copying", "SCP"], 1, ""],
  ["Security", "Encrypt data with a key fully controlled by the customer that can be revoked instantly:", ["SSE-S3", "SSE-KMS with a customer managed key", "No encryption", "AWS owned key"], 1, ""],
  ["Security", "Centralize GuardDuty, Inspector and Macie findings for every account:", ["Security Hub with a delegated administrator account", "CloudWatch", "Manual Athena", "Trusted Advisor"], 0, ""],
  ["Performance", "A global read-heavy app with writes in one Region, needing low read latency on every continent:", ["DynamoDB Global Tables or Aurora Global with local reads", "RDS in one Region", "EFS", "One ElastiCache"], 0, ""]]}
};
window.AWS_EXAMS = BANK;

L.mockexam = function (host) {
  var key = host.dataset.exam || "clf", B = BANK[key];
  U.lab(host, "Mock exam: " + B.name);
  var S = { done: 0, pass: 0, best: 0 };
  var info = el("p", "note", "", host), box = el("div", "mx-box", null, host), bar = el("div", "seg", null, host);
  var go = el("button", "btn primary", "▶ Start the exam", bar); go.type = "button";
  var timer = null, left = 0, ans = [], order = [];
  info.innerHTML = B.q.length + " questions · " + B.min + " minutes · pass mark " + B.pass + "% · questions and options are shuffled on every attempt. (The real exam is longer: this trains the style and the pace.)";
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function start() {
    order = shuffle(B.q.map(function (q, i) { return { i: i, o: shuffle(q[2].map(function (_, k) { return k; })) }; }));
    ans = order.map(function () { return -1; }); left = B.min * 60; render();
    clearInterval(timer); timer = setInterval(function () { left--; tick(); if (left <= 0) finish(); }, 1000);
    go.textContent = "✔ Submit answers"; go.onclick = finish;
  }
  var clock;
  function tick() { if (clock) clock.textContent = "⏱ " + Math.floor(left / 60) + ":" + ("0" + left % 60).slice(-2) + " · answered " + ans.filter(function (a) { return a >= 0; }).length + "/" + ans.length; }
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
      el("div", "mx-exp", (right ? "✓ " : "✗ Correct:" + q[2][q[3]] + ". ") + (q[4] || ""), d);
    });
    var pct = Math.round(ok * 100 / B.q.length), pass = pct >= B.pass;
    var res = el("div", "mx-res " + (pass ? "ok" : "bad"), "<b>" + (pass ? "🎉 Passed" : "✗ Not passed yet") + ": " + ok + "/" + B.q.length + " (" + pct + "%)</b><br>" + Object.keys(dom).map(function (k) { var v = dom[k], p = Math.round(v[0] * 100 / v[1]); return '<span class="mx-d ' + (p >= B.pass ? "ok" : "bad") + '">' + k + ": " + v[0] + "/" + v[1] + "</span>"; }).join(" ") + "<br><small>Review the chapters for the red domains, then try again: the questions are reshuffled.</small>", null);
    box.insertBefore(res, box.firstChild); res.scrollIntoView({ block: "nearest" });
    S.done = 1; S.best = Math.max(S.best, pct); if (pass) S.pass = 1; U.emit("mockexam", S);
    var pr = {}; pr[key] = S.best; U.emit("mockexam_" + key, { done: 1, best: S.best, pass: S.pass });
    go.textContent = "↺ New attempt"; go.onclick = start;
  }
  go.onclick = start;
};
Object.keys(BANK).forEach(function (k) { L["mockexam_" + k] = function (h) { h.dataset.exam = k; L.mockexam(h); }; });
})();
