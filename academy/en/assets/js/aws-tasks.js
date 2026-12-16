/* The Academy: AWS track lab tasks (checks run against the simulated account) and architecture-builder scenarios. */
(function () {
"use strict";
var G = typeof window !== "undefined" ? window : global, AWS = G.AWS = G.AWS || {};
function ran(st, k) { return !!(st.ran && st.ran[k]); }
function ranAny(st, re) { return Object.keys(st.ran || {}).some(function (k) { return re.test(k); }); }
function bk(st, f) { return Object.keys(st.s3).some(function (b) { return f(st.s3[b], b); }); }
function insts(st) { return Object.keys(st.ec2.instances).map(function (k) { return st.ec2.instances[k]; }); }
function cur(B, k) { return AWS.curVersion(B, k); }
var INDEX = '<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="utf-8"><title>My site on S3</title></head>\n<body style="font-family:sans-serif;text-align:center;margin-top:15vh">\n  <h1>☁ Hello from Amazon S3</h1>\n  <p>This is a static website with no server at all.</p>\n</body>\n</html>';
var ERR = '<!DOCTYPE html>\n<html><body style="font-family:sans-serif;text-align:center"><h1>404</h1><p>Page not found</p></body></html>';
var LAMBDA = "// Lambda handler: receives an event, returns a result\nexports.handler = async (event) => {\n  console.log('received', JSON.stringify(event));\n  const name = event.name || 'world';\n  return { statusCode: 200, body: `Hello, ${name}!` };\n};\n";
var TRUST = JSON.stringify({ Version: "2012-10-17", Statement: [{ Effect: "Allow", Principal: { Service: "lambda.amazonaws.com" }, Action: "sts:AssumeRole" }] }, null, 2);
var BIG = { size: 2400000 };

AWS.TASKS = {
  hello: {
    title: "First login: the console and CloudShell on the same account",
    intro: "This is a simulated AWS account inside your browser. Everything you do in the console shows up in the terminal and vice versa, with the equivalent command shown below it.",
    svcs: ["s3", "iam", "billing"], start: "shell",
    cmds: ["aws sts get-caller-identity", "aws configure list", "aws s3 ls", "aws s3 mb s3://fadi-first-bucket-2026", "aws iam list-users"],
    checks: [["Find out who you are: <code>aws sts get-caller-identity</code>", function (st) { return ran(st, "sts get-caller-identity"); }],
      ["Show the terminal's configuration: <code>aws configure list</code>", function (st) { return st.ran && st.ran["configure list"] || ranAny(st, /^configure/); }],
      ["Create your first bucket with a unique name (from the console or the terminal)", function (st) { return Object.keys(st.s3).length > 0; }],
      ["Open the 🖥 Console tab and see the same bucket on the S3 page", function (st) { return Object.keys(st.s3).length > 0 && ranAny(st, /^s3api create-bucket|^s3 ls|^s3 mb/); }]]
  },
  global: {
    title: "Regions and Availability Zones",
    intro: "Each Region is a city with several Availability Zones, and each AZ is one or more independent data centers.",
    svcs: [], start: "shell",
    cmds: ["aws ec2 describe-regions --query Regions[].RegionName --output text", "aws ec2 describe-availability-zones --query AvailabilityZones[].ZoneName", "aws configure set region eu-central-1", "aws configure get region"],
    checks: [["List all available Regions", function (st) { return ran(st, "ec2 describe-regions"); }],
      ["List the Availability Zones in your current Region", function (st) { return ran(st, "ec2 describe-availability-zones"); }],
      ["Change your default Region to Frankfurt, <code>eu-central-1</code>", function (st) { return st.region === "eu-central-1"; }]]
  },
  account: {
    title: "Securing a new account in the first 10 minutes",
    intro: "The first thing a professional does after opening an account: protect the root user, create an admin user for daily work, and set a budget that warns before any surprise bill.",
    svcs: ["iam", "billing"],
    checks: [["Enable MFA for the root user", function (st) { return st.root.mfa; }],
      ["Create a group <code>admins</code> with <code>AdministratorAccess</code>", function (st) { var g = st.iam.groups.admins; return g && g.policies.indexOf("AdministratorAccess") >= 0; }],
      ["Create a user <code>fadi</code> in the admins group (never work as root)", function (st) { var u = st.iam.users.fadi; return u && u.groups.indexOf("admins") >= 0; }],
      ["Create a $10 monthly budget that emails you at 80%", function (st) { return Object.keys(st.budgets).some(function (k) { var B = st.budgets[k]; return B.limit <= 20 && (B.alerts || []).length; }); }]]
  },
  iam1: {
    title: "Users, groups and the principle of least privilege",
    intro: "Give permissions to groups, not individuals. Then try it yourself: run a command as another user by adding <code>--profile</code> and watch AccessDenied.",
    svcs: ["iam", "s3", "trail"],
    setup: function (st, c) { c.run("aws s3 mb s3://company-reports-2026"); st.fs["q1.txt"] = "Q1 revenue: 120k"; c.run("aws s3 cp q1.txt s3://company-reports-2026/"); },
    cmds: ["aws iam create-group --group-name developers", "aws iam attach-group-policy --group-name developers --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess", "aws iam create-user --user-name dev", "aws iam add-user-to-group --user-name dev --group-name developers", "aws iam create-access-key --user-name dev", "aws s3 ls s3://company-reports-2026 --profile dev", "aws s3 rm s3://company-reports-2026/q1.txt --profile dev"],
    checks: [["A group <code>developers</code> with <code>AmazonS3ReadOnlyAccess</code>", function (st) { var g = st.iam.groups.developers; return g && g.policies.indexOf("AmazonS3ReadOnlyAccess") >= 0; }],
      ["A user <code>dev</code> in it, with no policy attached directly", function (st) { var u = st.iam.users.dev; return u && u.groups.indexOf("developers") >= 0 && !u.policies.length; }],
      ["Create an access key for dev, then read the bucket as dev (<code>--profile dev</code>)", function (st) { return ran(st, "s3 ls@dev"); }],
      ["Try deleting as dev and see AccessDenied in CloudTrail", function (st) { return st.trail.some(function (e) { return e.who === "dev" && !e.ok && /Delete/.test(e.a); }); }]],
    hint: "If the CLI says the profile doesn't exist: the user must have an active access key first."
  },
  iam2: {
    title: "A custom policy on one bucket, and a service role",
    intro: "AWS managed policies are broad. A professional writes a precise policy: these actions only, on this resource only.",
    svcs: ["iam", "s3"],
    setup: function (st, c) { c.run("aws s3 mb s3://team-alpha-data"); c.run("aws s3 mb s3://team-beta-data"); },
    files: { "alpha-read.json": JSON.stringify({ Version: "2012-10-17", Statement: [{ Sid: "ListBucket", Effect: "Allow", Action: "s3:ListBucket", Resource: "arn:aws:s3:::team-alpha-data" }, { Sid: "ReadObjects", Effect: "Allow", Action: "s3:GetObject", Resource: "arn:aws:s3:::team-alpha-data/*" }] }, null, 2), "lambda-trust.json": TRUST },
    cmds: ["cat alpha-read.json", "aws iam create-policy --policy-name AlphaRead --policy-document file://alpha-read.json", "aws iam create-user --user-name analyst", "aws iam attach-user-policy --user-name analyst --policy-arn arn:aws:iam::123456789012:policy/AlphaRead", "aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::123456789012:user/analyst --action-names s3:ListBucket --resource-arns arn:aws:s3:::team-beta-data", "aws iam create-role --role-name lambda-basic --assume-role-policy-document file://lambda-trust.json", "aws iam attach-role-policy --role-name lambda-basic --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"],
    checks: [["Create a custom policy <code>AlphaRead</code> from the file", function (st) { return !!st.iam.policies.AlphaRead; }],
      ["A user <code>analyst</code> with only AlphaRead", function (st) { var u = st.iam.users.analyst; return u && u.policies.join() === "AlphaRead"; }],
      ["Prove with simulate-principal-policy that analyst can't read team-beta-data", function (st) { return ran(st, "iam simulate-principal-policy"); }],
      ["Create a role <code>lambda-basic</code> that trusts lambda.amazonaws.com", function (st) { var r = st.iam.roles["lambda-basic"]; return r && JSON.stringify(r.trust).indexOf("lambda.amazonaws.com") >= 0; }]]
  },
  s3basic: {
    title: "Buckets, objects and keys",
    intro: "S3 isn't a file system: every object has a full key like <code>images/2026/logo.png</code>, and \"folders\" are just prefixes in the key.",
    svcs: ["s3"], files: { "index.html": INDEX, "logo.png": { size: 18432 }, "report.csv": "month,revenue\njan,1200\nfeb,1500\n" },
    cmds: ["ls", "aws s3 mb s3://fadi-files-2026", "aws s3 cp report.csv s3://fadi-files-2026/reports/2026/", "aws s3 cp logo.png s3://fadi-files-2026/images/", "aws s3 ls s3://fadi-files-2026", "aws s3 ls s3://fadi-files-2026 --recursive", "rm report.csv", "aws s3 cp s3://fadi-files-2026/reports/2026/report.csv .", "aws s3api head-object --bucket fadi-files-2026 --key images/logo.png"],
    checks: [["Create a bucket (note the naming rules: lowercase letters, no _)", function (st) { return Object.keys(st.s3).length > 0; }],
      ["Upload a file under the prefix <code>reports/</code>", function (st) { return bk(st, function (B) { return AWS.listObjects(B, "reports/").length > 0; }); }],
      ["Upload a file under <code>images/</code>", function (st) { return bk(st, function (B) { return AWS.listObjects(B, "images/").length > 0; }); }],
      ["Delete the local file, then download it from S3 again", function (st) { return ran(st, "s3 download"); }]]
  },
  s3sec: {
    title: "Securing S3: private by default, public on purpose, and a temporary link",
    intro: "Every new bucket is private and protected by Block Public Access. Make only the <code>public/</code> prefix public, keep the rest private, and share a private file with a temporary presigned link.",
    svcs: ["s3"], setup: function (st, c) { c.run("aws s3 mb s3://fadi-share-2026"); st.fs["logo.txt"] = "LOGO"; st.fs["salary.pdf"] = "confidential"; c.run("aws s3 cp logo.txt s3://fadi-share-2026/public/"); c.run("aws s3 cp salary.pdf s3://fadi-share-2026/private/"); },
    files: { "public-policy.json": JSON.stringify({ Version: "2012-10-17", Statement: [{ Sid: "PublicReadForPublicPrefix", Effect: "Allow", Principal: "*", Action: "s3:GetObject", Resource: "arn:aws:s3:::fadi-share-2026/public/*" }] }, null, 2) },
    cmds: ["curl https://fadi-share-2026.s3.amazonaws.com/public/logo.txt", "aws s3api get-public-access-block --bucket fadi-share-2026", "aws s3api put-bucket-policy --bucket fadi-share-2026 --policy file://public-policy.json", "aws s3api put-public-access-block --bucket fadi-share-2026 --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=false,RestrictPublicBuckets=false", "aws s3 presign s3://fadi-share-2026/private/salary.pdf --expires-in 300"],
    checks: [["Make <code>public/logo.txt</code> readable by anyone", function (st) { return AWS.isPublicRead(st, "fadi-share-2026", "public/logo.txt").ok; }],
      ["And keep <code>private/salary.pdf</code> private", function (st) { return st.s3["fadi-share-2026"] && !AWS.isPublicRead(st, "fadi-share-2026", "private/salary.pdf").ok; }],
      ["Create a presigned URL for salary.pdf valid for 5 minutes", function (st) { return ran(st, "s3 presign"); }],
      ["Open the link with curl, then advance the clock 10 minutes and try again", function (st) { return ranAny(st, /presign/) && st.now - st.start > 5 * 60000; }]],
    hint: "BlockPublicPolicy prevents saving any public policy: turn off just that one and keep BlockPublicAcls on."
  },
  s3ver: {
    title: "Versioning, lifecycle and storage classes",
    intro: "With versioning nothing gets lost: a delete only adds a \"delete marker\". And with lifecycle, old files move automatically to cheaper classes.",
    svcs: ["s3"], setup: function (st, c) { c.run("aws s3 mb s3://fadi-logs-2026"); },
    files: { "config.txt": "version=1", "app.log": BIG, "lifecycle.json": JSON.stringify({ Rules: [{ ID: "archive-logs", Status: "Enabled", Filter: { Prefix: "logs/" }, Transitions: [{ Days: 30, StorageClass: "STANDARD_IA" }, { Days: 90, StorageClass: "GLACIER" }], Expiration: { Days: 365 } }] }, null, 2) },
    cmds: ["aws s3api put-bucket-versioning --bucket fadi-logs-2026 --versioning-configuration Status=Enabled", "aws s3 cp config.txt s3://fadi-logs-2026/", "echo version=2 > config.txt", "aws s3 cp config.txt s3://fadi-logs-2026/", "aws s3 rm s3://fadi-logs-2026/config.txt", "aws s3api list-object-versions --bucket fadi-logs-2026 --prefix config.txt", "aws s3 cp app.log s3://fadi-logs-2026/logs/", "aws s3api put-bucket-lifecycle-configuration --bucket fadi-logs-2026 --lifecycle-configuration file://lifecycle.json", "sleep 100d", "aws s3api head-object --bucket fadi-logs-2026 --key logs/app.log"],
    checks: [["Enable versioning on fadi-logs-2026", function (st) { var B = st.s3["fadi-logs-2026"]; return B && B.versioning === "Enabled"; }],
      ["Upload config.txt twice with different content (two versions)", function (st) { var B = st.s3["fadi-logs-2026"]; return B && (B.objects["config.txt"] || []).filter(function (v) { return !v.marker; }).length >= 2; }],
      ["Delete it, then restore it by deleting the delete marker", function (st) { var B = st.s3["fadi-logs-2026"]; return B && ranAny(st, /delete-object/) && cur(B, "config.txt"); }],
      ["A lifecycle rule moves <code>logs/</code> to Glacier, and after 100 days app.log is in GLACIER", function (st) { var B = st.s3["fadi-logs-2026"], v = B && cur(B, "logs/app.log"); return v && v.cls === "GLACIER"; }]],
    hint: "In the console: Objects ← \"Show versions\" ← delete the delete marker row."
  },
  s3site: {
    title: "A complete static website on S3",
    intro: "S3 hosts HTML, CSS and JS websites without servers. In reality you put CloudFront in front of it for HTTPS and speed; here we start with the basics.",
    svcs: ["s3"], files: { "index.html": INDEX, "error.html": ERR, "style.css": "body{background:#0b1220;color:#e2e8f0}" },
    cmds: ["aws s3 mb s3://fadi-site-2026", "aws s3 sync . s3://fadi-site-2026", "aws s3 website s3://fadi-site-2026 --index-document index.html --error-document error.html", "aws s3api put-public-access-block --bucket fadi-site-2026 --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=false,RestrictPublicBuckets=false", "edit policy.json", "curl http://fadi-site-2026.s3-website-us-east-1.amazonaws.com/", "curl http://fadi-site-2026.s3-website-us-east-1.amazonaws.com/missing"],
    checks: [["Upload index.html and error.html to a bucket", function (st) { return bk(st, function (B) { return cur(B, "index.html") && cur(B, "error.html"); }); }],
      ["Enable static website hosting", function (st) { return bk(st, function (B) { return B.website; }); }],
      ["Make the site public with a bucket policy (read only)", function (st) { return bk(st, function (B, b) { return B.website && AWS.isPublicRead(st, b, "index.html").ok; }); }],
      ["Open the site's URL and a missing page to see error.html", function (st) { return Object.keys(st.ran || {}).length > 4 && bk(st, function (B, b) { return B.website && AWS.isPublicRead(st, b, "error.html").ok; }); }]],
    hint: "The policy: Principal \"*\", Action s3:GetObject, Resource arn:aws:s3:::bucket-name/*. The Permissions screen in the console has a ready template."
  },
  ebs: {
    title: "EBS volumes and snapshots",
    intro: "An EBS volume lives in one AZ and attaches only to a server in the same AZ. A snapshot is a copy in S3 that you can create a volume from in any AZ.",
    svcs: ["ec2"], setup: function (st) { AWS.runInstance(st, { name: "db-1", az: "us-east-1b" }); AWS.tick(st, 60000); },
    cmds: ["aws ec2 describe-instances --query Reservations[].Instances[].[InstanceId,Placement.AvailabilityZone]", "aws ec2 create-volume --size 20 --volume-type gp3 --availability-zone us-east-1a", "aws ec2 describe-volumes", "aws ec2 attach-volume --volume-id vol-XXXX --instance-id i-XXXX --device /dev/sdf", "aws ec2 create-snapshot --volume-id vol-XXXX --description nightly"],
    checks: [["Create a 20 GiB gp3 volume", function (st) { return Object.keys(st.ec2.volumes).some(function (k) { var V = st.ec2.volumes[k]; return !V.root && V.size === 20 && V.type === "gp3"; }); }],
      ["Try attaching it to a server in a different AZ and see the error", function (st) { return ran(st, "ec2 attach-volume!"); }],
      ["Attach it to the server db-1 in the same AZ", function (st) { return Object.keys(st.ec2.volumes).some(function (k) { var V = st.ec2.volumes[k]; return !V.root && V.attached; }); }],
      ["Take a snapshot of the volume", function (st) { return Object.keys(st.ec2.snapshots).length > 0; }]]
  },
  ec2: {
    title: "Launch your first EC2 server, done right",
    intro: "An SSH key, a security group that opens only the needed ports, an AMI, and a suitable instance type. Then wait until it's running.",
    svcs: ["ec2", "billing"],
    cmds: ["aws ec2 create-key-pair --key-name fadi-key --query KeyMaterial --output text > fadi-key.pem", "aws ec2 create-security-group --group-name web-sg --description 'web server'", "aws ec2 authorize-security-group-ingress --group-name web-sg --protocol tcp --port 80 --cidr 0.0.0.0/0", "aws ec2 authorize-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 203.0.113.25/32", "aws ec2 describe-images --query Images[].[ImageId,Name]", "aws ec2 run-instances --image-id ami-0a3c3a20c09d6f377 --instance-type t3.micro --key-name fadi-key --security-group-ids sg-XXXX", "sleep 1m", "aws ec2 describe-instances --query Reservations[].Instances[].[InstanceId,State.Name,PublicIpAddress]"],
    checks: [["Create a key pair", function (st) { return Object.keys(st.ec2.keys).length > 0; }],
      ["A security group allowing HTTP 80 from everyone", function (st) { return Object.keys(st.ec2.sgs).some(function (k) { return st.ec2.sgs[k].ingress.some(function (r) { return r.port === "80" && r.cidr === "0.0.0.0/0"; }); }); }],
      ["And SSH 22 from your address only (/32), not from 0.0.0.0/0", function (st) { var all = []; Object.keys(st.ec2.sgs).forEach(function (k) { all = all.concat(st.ec2.sgs[k].ingress); }); return all.some(function (r) { return r.port === "22" && /\/32$/.test(r.cidr || ""); }) && !all.some(function (r) { return r.port === "22" && r.cidr === "0.0.0.0/0"; }); }],
      ["A t3.micro server running with this group and key, with a public IP", function (st) { return insts(st).some(function (I) { return I.state === "running" && I.key && I.publicIp && I.sgs.some(function (s) { return s !== "sg-0default"; }); }); }]]
  },
  ec2cost: {
    title: "What does a server cost? Run, stop and terminate",
    intro: "You pay for the server's running hours, and for the disk for as long as it exists, even while the server is stopped. Watch the Billing page as you advance the clock.",
    svcs: ["ec2", "billing"],
    checks: [["Run two servers: t3.micro and m5.large", function (st) { var t = insts(st).map(function (I) { return I.type; }); return t.indexOf("t3.micro") >= 0 && t.indexOf("m5.large") >= 0; }],
      ["Advance the clock a full day and watch the cost", function (st) { return st.now - st.start >= 864e5 && AWS.costs(st).total > 1; }],
      ["Stop the m5.large: compute billing stops and the disk remains", function (st) { return insts(st).some(function (I) { return I.type === "m5.large" && I.state === "stopped"; }); }],
      ["Terminate the t3.micro: the server and its root disk are deleted", function (st) { return insts(st).some(function (I) { return I.type === "t3.micro" && I.state === "terminated"; }); }]]
  },
  asg: {
    title: "An application that survives and scales: ALB + Auto Scaling across two AZs",
    intro: "The load balancer spreads requests across healthy servers only, and Auto Scaling keeps the required count and adds servers as load rises.",
    svcs: ["asg", "ec2"], setup: function (st, c) { c.run("aws ec2 create-security-group --group-name web-sg --description web"); c.run("aws ec2 authorize-security-group-ingress --group-name web-sg --protocol tcp --port 80 --cidr 0.0.0.0/0"); },
    checks: [["Create the application with the wizard across two AZs (min 2)", function (st) { return Object.keys(st.asg).some(function (k) { var G = st.asg[k]; return G.azs.length >= 2 && G.min >= 2 && G.tg; }) && Object.keys(st.elb.lbs).length; }],
      ["All targets healthy in the target group (advance the clock)", function (st) { return Object.keys(st.elb.tgs).some(function (k) { var T = st.elb.tgs[k]; return T.targets.length >= 2 && T.targets.every(function (id) { return AWS.targetHealth(st, st.ec2.instances[id]) === "healthy"; }); }); }],
      ["Enable target tracking on CPU 50%, raise the load and watch it scale to 4 or more servers", function (st) { return Object.keys(st.asg).some(function (k) { return st.asg[k].policy && st.asg[k].desired >= 4; }); }],
      ["Break a server 💥 and watch Auto Scaling replace it", function (st) { return Object.keys(st.asg).some(function (k) { return st.asg[k].activity.some(function (a) { return /unhealthy/.test(a[1]); }); }); }]]
  },
  lambda: {
    title: "Your first Lambda function: from code to logs",
    intro: "Lambda runs your code when an event happens and then stops, and you pay per invocation. The function needs an execution role that trusts the Lambda service. The code here is real JavaScript running in your browser.",
    svcs: ["lambda", "iam"], files: { "index.js": LAMBDA, "trust.json": TRUST, "event.json": '{ "name": "Fadi" }' },
    cmds: ["cat index.js", "aws iam create-role --role-name lambda-exec --assume-role-policy-document file://trust.json", "aws iam attach-role-policy --role-name lambda-exec --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole", "zip function.zip index.js", "aws lambda create-function --function-name hello --runtime nodejs20.x --role arn:aws:iam::123456789012:role/lambda-exec --handler index.handler --zip-file fileb://function.zip", "aws lambda invoke --function-name hello --payload file://event.json --cli-binary-format raw-in-base64-out out.json", "cat out.json", "aws logs tail /aws/lambda/hello"],
    checks: [["An execution role that trusts lambda.amazonaws.com", function (st) { return Object.keys(st.iam.roles).some(function (k) { return JSON.stringify(st.iam.roles[k].trust).indexOf("lambda.amazonaws.com") >= 0; }); }],
      ["Create a Node.js function", function (st) { return Object.keys(st.lambda).length > 0; }],
      ["Invoke it with an event containing name and read the result", function (st) { return ran(st, "lambda invoke") && Object.keys(st.lambda).some(function (k) { return st.lambda[k].invocations > 0; }); }],
      ["Edit the code to return the greeting in Arabic, deploy it and invoke again", function (st) { return ran(st, "lambda update-function-code") && Object.keys(st.lambda).some(function (k) { return /[؀-ۿ]/.test(st.lambda[k].code) && st.lambda[k].invocations > 1; }); }]]
  },
  sns: {
    title: "SNS notifications: email, SMS and filtering",
    intro: "SNS publishes one message to every subscriber: email, text messages, SQS queues, Lambda functions. An email subscription needs confirmation from the mailbox 📬.",
    svcs: ["sns", "sqs"],
    cmds: ["aws sns create-topic --name server-alerts", "aws sns subscribe --topic-arn arn:aws:sns:us-east-1:123456789012:server-alerts --protocol email --notification-endpoint fadi@example.com", "aws sns subscribe --topic-arn arn:aws:sns:us-east-1:123456789012:server-alerts --protocol sms --notification-endpoint +963900000000", "aws sns publish --topic-arn arn:aws:sns:us-east-1:123456789012:server-alerts --subject 'CPU high' --message 'web-1 CPU at 95%'", "aws sns list-subscriptions"],
    checks: [["Create a topic <code>server-alerts</code>", function (st) { return !!st.sns["server-alerts"]; }],
      ["Subscribe your email and confirm it from the mail tab 📬", function (st) { var T = st.sns["server-alerts"]; return T && T.subs.some(function (s) { return s.proto === "email" && s.status === "Confirmed"; }); }],
      ["Add an SMS subscription, then publish a message that reaches both", function (st) { return st.inbox.some(function (m) { return m.kind === "sms"; }) && st.inbox.some(function (m) { return m.kind === "email" && !m.confirm; }); }],
      ["An SQS subscription with a filter policy that receives only critical messages <code>severity=critical</code>", function (st) { var T = st.sns["server-alerts"]; return T && T.subs.some(function (s) { return s.proto === "sqs" && s.filter && JSON.stringify(s.filter).indexOf("critical") >= 0; }) && Object.keys(st.sqs).some(function (q) { return st.sqs[q].sent > 0; }); }]],
    hint: "Create a queue on the SQS page first, then an sqs subscription with the filter policy {\"severity\":[\"critical\"]}, and publish a message with the attribute severity=critical."
  },
  sqs: {
    title: "SQS queues: send, receive and delete, and a dead-letter queue",
    intro: "A received message isn't deleted: it's hidden temporarily (visibility timeout). If the consumer doesn't delete it, it returns to the queue. And if processing fails many times, it moves to the DLQ.",
    svcs: ["sqs"],
    cmds: ["aws sqs create-queue --queue-name orders-dlq", "aws sqs create-queue --queue-name orders --attributes '{\"VisibilityTimeout\":\"20\",\"RedrivePolicy\":\"{\\\"deadLetterTargetArn\\\":\\\"arn:aws:sqs:us-east-1:123456789012:orders-dlq\\\",\\\"maxReceiveCount\\\":\\\"2\\\"}\"}'", "aws sqs send-message --queue-url https://sqs.us-east-1.amazonaws.com/123456789012/orders --message-body '{\"orderId\":1}'", "aws sqs receive-message --queue-url https://sqs.us-east-1.amazonaws.com/123456789012/orders", "sleep 30", "aws sqs get-queue-attributes --queue-url https://sqs.us-east-1.amazonaws.com/123456789012/orders --attribute-names All"],
    checks: [["A queue <code>orders</code> with a DLQ and maxReceiveCount = 2", function (st) { var Q = st.sqs.orders; return Q && Q.redrive && +Q.redrive.maxReceiveCount === 2; }],
      ["Send a message, receive it and delete it (successful processing)", function (st) { return st.sqs.orders && st.sqs.orders.deleted > 0; }],
      ["A \"poison\" message: receive it without deleting until it moves to the DLQ (advance the clock between attempts)", function (st) { return Object.keys(st.sqs).some(function (k) { return /dlq/.test(k) && st.sqs[k].msgs.length > 0; }); }]],
    hint: "Receive, then ⏩ +1m so the visibility timeout ends, then receive again... on the third time the message moves to the DLQ."
  },
  fanout: {
    title: "Fan-out and events: S3 ← SNS ← two queues, and EventBridge",
    intro: "An image uploaded to S3 triggers an event to SNS, and SNS distributes it to two independent queues: one for thumbnails and one for archiving. Then an EventBridge rule watches for stopped servers.",
    svcs: ["s3", "sns", "sqs", "events", "ec2"], files: { "photo.jpg": { size: 350000 } },
    setup: function (st, c) { c.run("aws s3 mb s3://fadi-uploads-2026"); c.run("aws ec2 run-instances --image-id ami-0a3c3a20c09d6f377 --instance-type t3.micro --tag-specifications ResourceType=instance,Tags=[{Key=Name,Value=worker}]"); AWS.tick(st, 60000); },
    checks: [["One SNS topic with two SQS subscriptions", function (st) { return Object.keys(st.sns).some(function (k) { return st.sns[k].subs.filter(function (s) { return s.proto === "sqs"; }).length >= 2; }); }],
      ["A notification on fadi-uploads-2026: ObjectCreated for .jpg files ← SNS", function (st) { var B = st.s3["fadi-uploads-2026"]; return B && B.notif.some(function (n) { return /:sns:/.test(n.target) && n.suffix === ".jpg"; }); }],
      ["Upload photo.jpg, and a message reached both queues", function (st) { var qs = Object.keys(st.sqs).filter(function (k) { return st.sqs[k].sent > 0; }); return qs.length >= 2; }],
      ["An EventBridge rule on \"EC2 stopped\" sends an email; then stop the worker server", function (st) { return Object.keys(st.events.rules).some(function (k) { return st.events.rules[k].fired > 0 && st.events.rules[k].pattern; }); }]],
    hint: "The order: create the two queues, then the topic and its two subscriptions, then the notification from the bucket's properties, then upload the file."
  }
};

AWS.ARCH = {
  endpoint: {
    title: "Design: private servers reach S3 without the internet",
    brief: "Processing servers in private subnets read and write terabytes to S3 every day. The company wants the data never to cross the internet, and not to pay NAT Gateway processing charges on every gigabyte.",
    palette: ["igw", "nat", "ec2", "vpce", "s3", "alb"],
    checks: [["Servers in the private subnets", function (G) { return G.has("ec2", "priv") && !G.has("ec2", "pub"); }], ["A Gateway endpoint for S3 inside the VPC", function (G) { return G.has("vpce", "vpc") || G.has("vpce", "priv"); }], ["EC2 ← VPC endpoint ← S3", function (G) { return G.link("ec2", "vpce") && G.link("vpce", "s3"); }], ["No EC2 → NAT path to S3", function (G) { return !G.link("ec2", "nat") && !G.link("nat", "s3"); }]],
    done: "Gateway endpoints for S3 and DynamoDB are free, and traffic stays inside the AWS network."
  },
  readscale: {
    title: "Design: a database that withstands very heavy reads",
    brief: "An online shop: 95% of requests are product reads, and the primary database is at 90% CPU. The database must survive an Availability Zone failure, and reads must be taken off it.",
    palette: ["alb", "ec2", "cache", "rds", "rdss", "rdsr", "ddb"],
    checks: [["ElastiCache in front of the database for repeated reads", function (G) { return G.has("cache", "priv") && G.link("ec2", "cache"); }], ["At least one Read replica serving EC2 reads", function (G) { return G.has("rdsr", "priv") && G.link("ec2", "rdsr"); }], ["Multi-AZ: a primary and a standby in two Availability Zones", function (G) { return (G.has("rds", "priv-a") && G.has("rdss", "priv-b")) || (G.has("rds", "priv-b") && G.has("rdss", "priv-a")); }], ["Writes go to the primary", function (G) { return G.link("ec2", "rds"); }]],
    done: "The Standby is for availability (it serves no reads), Read replicas for performance, and the cache absorbs hot reads."
  },
  hybrid: {
    title: "Design: connect several VPCs and the on-premises data center",
    brief: "The company has 3 VPCs (production, development, shared services) and a data center in Damascus. Everything must connect to everything in a way that scales to dozens of VPCs later, with a consistent private connection to the data center.",
    palette: ["onprem", "vpn", "tgw", "ec2", "igw", "nat"],
    checks: [["Data center → VPN or Direct Connect", function (G) { return G.has("onprem") && G.link("onprem", "vpn"); }], ["A Transit Gateway in the middle (Hub-and-spoke)", function (G) { return G.has("tgw") && G.link("vpn", "tgw"); }], ["Transit Gateway → 3 networks (servers in 3 places)", function (G) { return G.out("tgw", "ec2") >= 3; }]],
    done: "Transit Gateway solves the full-peering problem (n² connections) and attaches the VPN once for everyone."
  },
  static: {
    title: "Design: a fast, secure global static website",
    brief: "A company website (HTML, CSS and images) for visitors from all over the world, at the lowest cost and with no servers, over HTTPS and a custom domain.",
    palette: ["users", "r53", "cf", "waf", "s3", "ec2", "alb"],
    checks: [["The files in S3 (a regional service)", function (G) { return G.has("s3", "reg"); }], ["CloudFront at the edge in front of S3 (users ← CloudFront ← S3)", function (G) { return G.has("cf", "edge") && G.link("cf", "s3") && G.link("users", "cf") || (G.link("r53", "cf") && G.link("cf", "s3")); }], ["Route 53 for the domain name, pointing to CloudFront", function (G) { return G.link("r53", "cf"); }], ["No EC2 servers and no load balancer: they aren't needed", function (G) { return !G.has("ec2") && !G.has("alb"); }]],
    done: "S3 for storage, CloudFront for global distribution and HTTPS, and Route 53 for the domain. The cost is pennies a month."
  },
  haweb: {
    title: "Design: a web application that survives a whole data center going down",
    brief: "A web application on EC2 servers with a relational database. It must keep running if a whole AZ fails, and neither the servers nor the database may be directly exposed to the internet.",
    palette: ["users", "r53", "igw", "alb", "nat", "ec2", "asg", "rds", "rdss", "s3"],
    checks: [["An internet gateway in the VPC", function (G) { return G.has("igw", "vpc"); }], ["ALB in the public subnets", function (G) { return G.has("alb", "pub"); }], ["EC2 servers in two private subnets (AZ a and AZ b)", function (G) { return G.has("ec2", "priv-a") && G.has("ec2", "priv-b"); }], ["The ALB routes to the servers in both AZs", function (G) { return G.out("alb", "ec2") >= 2; }], ["A primary RDS in one AZ and a standby in the other (Multi-AZ)", function (G) { return (G.has("rds", "priv-a") && G.has("rdss", "priv-b")) || (G.has("rds", "priv-b") && G.has("rdss", "priv-a")); }], ["A NAT gateway in a public subnet so the private servers can reach the internet (for updates)", function (G) { return G.has("nat", "pub"); }], ["No EC2 in the public subnets", function (G) { return !G.has("ec2", "pub"); }]],
    done: "This is the classic three-tier architecture, one of the most common topics in the Solutions Architect exam."
  },
  serverless: {
    title: "Design: a serverless API",
    brief: "A REST API for a mobile app: placing and reading orders. Unpredictable load (zero at night, thousands at noon). You don't want to manage any server.",
    palette: ["users", "r53", "cf", "apigw", "lambda", "ddb", "ec2", "rds", "s3", "cw"],
    checks: [["API Gateway receives the requests", function (G) { return G.has("apigw", "reg") && (G.link("users", "apigw") || G.link("cf", "apigw") || G.link("r53", "apigw")); }], ["API Gateway ← Lambda", function (G) { return G.link("apigw", "lambda"); }], ["Lambda ← DynamoDB", function (G) { return G.link("lambda", "ddb"); }], ["No EC2 and no RDS (they need management and fixed capacity)", function (G) { return !G.has("ec2") && !G.has("rds"); }]],
    done: "You pay only per request, and scaling is automatic from zero to thousands."
  },
  fanout: {
    title: "Design: image processing with fan-out",
    brief: "When an image is uploaded to S3, we want three independent tasks: thumbnails, content detection and archiving. Failure or slowness in one must not affect the others, and no image may be lost.",
    palette: ["s3", "sns", "sqs", "lambda", "eb", "ec2", "ddb"],
    checks: [["S3 ← SNS (an upload notification)", function (G) { return G.link("s3", "sns") || (G.link("s3", "eb")); }], ["SNS distributes to 3 SQS queues", function (G) { return G.out("sns", "sqs") >= 3 || G.out("eb", "sqs") >= 3; }], ["Each queue is consumed by a Lambda function", function (G) { return G.link("sqs", "lambda", 3); }], ["No direct S3 ← Lambda link (with no queue protecting against loss)", function (G) { return !G.link("s3", "lambda"); }]],
    done: "Queues decouple the consumers: each at its own speed, and failed messages stay or go to a DLQ."
  }
};
})();
