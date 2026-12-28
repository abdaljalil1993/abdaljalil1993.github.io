(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function esc(s){return String(s==null?"NULL":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

/* ---------- SQLite engine (sql.js, asm build: works offline from file://) ---------- */
var SQLP=null;
function sqlReady(){if(SQLP)return SQLP;
 SQLP=new Promise(function(res,rej){
  if(window.initSqlJs){window.initSqlJs({}).then(res,rej);return;}
  var root=document.body.dataset.root||"";var s=document.createElement("script");s.src=root+"assets/vendor/sql-asm.js";
  s.onload=function(){window.initSqlJs({}).then(res,rej);};s.onerror=function(){rej(new Error("load"));};document.head.appendChild(s);});
 return SQLP;}
U.sqlReady=sqlReady;

var SEED=[
"CREATE TABLE departments(id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);",
"INSERT INTO departments VALUES(1,'تقنية المعلومات','اللاذقية'),(2,'الصيانة','اللاذقية'),(3,'المبيعات','دمشق'),(4,'الإدارة','دمشق'),(5,'المخازن','حلب');",
"CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept_id INTEGER REFERENCES departments(id), role TEXT, salary INTEGER, hired TEXT);",
"INSERT INTO employees VALUES(1,'سامر',1,'مدير',1500,'2019-03-01'),(2,'ريم',1,'مطورة',1200,'2021-06-15'),(3,'خالد',1,'مطور',1100,'2022-01-10'),(4,'لينا',2,'فنية',900,'2020-09-01'),(5,'مازن',2,'فني',850,'2023-02-20'),(6,'هبة',3,'مندوبة',800,'2022-11-05'),(7,'طارق',3,'مدير',1300,'2018-04-12'),(8,'نور',4,'محاسبة',950,'2021-01-03'),(9,'وسيم',2,'فني',870,'2024-05-01'),(10,'دانا',NULL,'متدربة',300,'2025-07-01');",
"CREATE TABLE devices(id INTEGER PRIMARY KEY, name TEXT NOT NULL, type TEXT, dept_id INTEGER REFERENCES departments(id), ip TEXT UNIQUE, status TEXT DEFAULT 'online', installed TEXT);",
"INSERT INTO devices VALUES(1,'SRV-01','server',1,'192.168.1.10','online','2020-01-15'),(2,'SRV-02','server',1,'192.168.1.11','offline','2021-03-02'),(3,'SW-CORE','switch',1,'192.168.1.2','online','2019-11-20'),(4,'PRN-01','printer',4,'192.168.1.50','online','2022-02-10'),(5,'CAM-01','camera',2,'192.168.20.5','online','2023-05-05'),(6,'CAM-02','camera',2,'192.168.20.6','offline','2023-05-05'),(7,'PC-SALES-1','pc',3,'192.168.1.101','online','2022-08-01'),(8,'PC-SALES-2','pc',3,'192.168.1.102','maintenance','2022-08-01'),(9,'RPI-SENSOR','raspberry',2,'192.168.1.80','online','2024-01-20'),(10,'NAS-01','storage',1,'192.168.1.20','online','2021-09-09'),(11,'AP-HALL','accesspoint',4,'192.168.1.3','online','2023-10-10'),(12,'UPS-01','ups',NULL,'192.168.1.60','online','2020-06-30');",
"CREATE TABLE tickets(id INTEGER PRIMARY KEY, device_id INTEGER REFERENCES devices(id), employee_id INTEGER REFERENCES employees(id), opened TEXT, priority TEXT, status TEXT, title TEXT);",
"INSERT INTO tickets VALUES(1,2,3,'2026-11-01','high','open','السيرفر لا يقلع'),(2,6,4,'2026-11-03','medium','closed','الكاميرا بلا صورة'),(3,8,5,'2026-11-05','low','open','لوحة المفاتيح معطلة'),(4,2,2,'2026-11-10','high','open','قرص ممتلئ'),(5,4,8,'2026-11-11','low','closed','الحبر منته'),(6,5,4,'2026-11-15','medium','open','الرؤية الليلية ضعيفة'),(7,10,3,'2026-11-20','high','closed','تحديث النظام'),(8,9,9,'2026-11-22','medium','open','الحساس يعطي قراءات غريبة'),(9,1,2,'2026-12-01','low','open','بطء في الاستجابة'),(10,3,1,'2026-12-02','high','closed','منفذ معطل');",
"CREATE TABLE readings(id INTEGER PRIMARY KEY, device_id INTEGER REFERENCES devices(id), ts TEXT, temp REAL, cpu INTEGER);",
"WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<60) INSERT INTO readings(device_id,ts,temp,cpu) SELECT (CASE i%4 WHEN 0 THEN 1 WHEN 1 THEN 2 WHEN 2 THEN 9 ELSE 10 END), datetime('2026-12-01 00:00', '+'||(i*30)||' minutes'), round(35+ (i*37%23) + (CASE WHEN i%4=1 THEN 12 ELSE 0 END),1), (i*53)%100 FROM n;",
"CREATE TABLE accounts(id INTEGER PRIMARY KEY, owner TEXT NOT NULL, balance INTEGER NOT NULL CHECK(balance >= 0));",
"INSERT INTO accounts VALUES(1,'سامر',500),(2,'ريم',300),(3,'خالد',0);",
"CREATE TABLE transfers(id INTEGER PRIMARY KEY, from_id INTEGER REFERENCES accounts(id), to_id INTEGER REFERENCES accounts(id), amount INTEGER NOT NULL CHECK(amount > 0), created TEXT DEFAULT CURRENT_TIMESTAMP);",
"CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT UNIQUE, password_hash TEXT, is_admin INTEGER);",
"INSERT INTO users VALUES(1,'admin','8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',1),(2,'reem','5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',0);"
].join("\n");
U.sqlSeed=SEED;

function newDb(SQL){var db=new SQL.Database();db.run(SEED);return db;}
U.newDb=newDb;
function renderRes(res){if(!res.length)return '<p class="note">✓ نُفّذ الأمر. (لا نتائج لعرضها)</p>';
 return res.map(function(r){var h='<div class="tablewrap sqlres"><table class="t" dir="ltr"><thead><tr>'+r.columns.map(function(c){return '<th>'+esc(c)+'</th>';}).join("")+'</tr></thead><tbody>';
  r.values.slice(0,200).forEach(function(v){h+='<tr>'+v.map(function(x){return '<td'+(x===null?' class="null"':'')+'>'+esc(x)+'</td>';}).join("")+'</tr>';});
  return h+'</tbody></table></div><p class="cap">'+r.values.length+' صف'+(r.values.length>200?' (يُعرض أول 200)':'')+'</p>';}).join("");}
function errAr(m){var tips=[[/no such table/i,"اسم الجدول غير موجود. راجع قائمة الجداول على اليمين."],[/no such column/i,"اسم عمود غير موجود. تأكد من التهجئة، أو من الجدول الذي يحويه."],[/syntax error/i,"خطأ في كتابة الأمر: كلمة ناقصة أو فاصلة زائدة أو علامة اقتباس غير مغلقة."],[/ambiguous column/i,"العمود موجود في جدولين: اكتب اسم الجدول قبله، مثل employees.name"],[/UNIQUE constraint/i,"القيمة مكررة في عمود يجب أن تكون قيمه فريدة."],[/NOT NULL constraint/i,"عمود إجباري تُرك فارغاً."],[/FOREIGN KEY/i,"المفتاح الأجنبي يشير إلى صف غير موجود."],[/incomplete input/i,"الأمر غير مكتمل: ربما قوس أو علامة اقتباس لم تُغلق."],[/misuse of aggregate/i,"دالة تجميع (COUNT أو SUM...) في مكان غير مسموح، استخدم HAVING بدل WHERE."]];
 for(var i=0;i<tips.length;i++)if(tips[i][0].test(m))return tips[i][1];return "";}
function norm(res){if(!res.length)return [];var r=res[res.length-1];return r.values.map(function(v){return v.map(function(x){return typeof x==="number"?Math.round(x*100)/100:x;});});}
function same(a,b,ordered){if(a.length!==b.length)return false;var A=a.map(function(x){return JSON.stringify(x);}),B=b.map(function(x){return JSON.stringify(x);});if(!ordered){A.sort();B.sort();}for(var i=0;i<A.length;i++)if(A[i]!==B[i])return false;return true;}

/* task sets: [text, expected SQL, mode]  mode: r=rows(unordered) o=ordered s=state-check SQL */
var TASKS={
 basics:[["اعرض كل الأجهزة.","SELECT * FROM devices","r"],["اعرض اسم وعنوان IP كل جهاز فقط.","SELECT name, ip FROM devices","r"],["اعرض أسماء الموظفين وأدوارهم.","SELECT name, role FROM employees","r"],["اعرض الأقسام الموجودة في دمشق.","SELECT * FROM departments WHERE city='دمشق'","r"]],
 where:[["الأجهزة المطفأة (status = 'offline').","SELECT * FROM devices WHERE status='offline'","r"],["الموظفون براتب أكبر من 1000.","SELECT * FROM employees WHERE salary>1000","r"],["الكاميرات الشغالة: النوع camera والحالة online.","SELECT * FROM devices WHERE type='camera' AND status='online'","r"],["الأجهزة التي عنوانها يبدأ بـ 192.168.20 (استخدم LIKE).","SELECT * FROM devices WHERE ip LIKE '192.168.20.%'","r"],["الموظفون الذين لا ينتمون لأي قسم (IS NULL).","SELECT * FROM employees WHERE dept_id IS NULL","r"],["البطاقات ذات الأولوية high أو medium (استخدم IN).","SELECT * FROM tickets WHERE priority IN ('high','medium')","r"]],
 group:[["الموظفون مرتبون من الأعلى راتباً للأقل.","SELECT * FROM employees ORDER BY salary DESC","o"],["أحدث 3 موظفين تعييناً.","SELECT * FROM employees ORDER BY hired DESC LIMIT 3","o"],["كم جهازاً لدينا؟ (COUNT)","SELECT COUNT(*) FROM devices","r"],["عدد الأجهزة لكل نوع (type وعددها).","SELECT type, COUNT(*) FROM devices GROUP BY type","r"],["متوسط الرواتب لكل قسم dept_id.","SELECT dept_id, AVG(salary) FROM employees GROUP BY dept_id","r"],["الأنواع التي لديها أكثر من جهاز واحد (HAVING).","SELECT type, COUNT(*) FROM devices GROUP BY type HAVING COUNT(*)>1","r"],["أعلى حرارة سُجّلت لكل جهاز في readings.","SELECT device_id, MAX(temp) FROM readings GROUP BY device_id","r"]],
 join:[["اسم كل موظف واسم قسمه (الموظفون بلا قسم لا يظهرون).","SELECT e.name, d.name FROM employees e JOIN departments d ON e.dept_id=d.id","r"],["كل الموظفين مع اسم القسم، حتى من بلا قسم (LEFT JOIN).","SELECT e.name, d.name FROM employees e LEFT JOIN departments d ON e.dept_id=d.id","r"],["عنوان كل بطاقة مفتوحة واسم الجهاز الخاص بها.","SELECT t.title, v.name FROM tickets t JOIN devices v ON t.device_id=v.id WHERE t.status='open'","r"],["عدد البطاقات لكل جهاز باسمه.","SELECT v.name, COUNT(*) FROM tickets t JOIN devices v ON t.device_id=v.id GROUP BY v.name","r"],["الأجهزة التي ليس لها أي بطاقة (LEFT JOIN مع IS NULL).","SELECT v.name FROM devices v LEFT JOIN tickets t ON t.device_id=v.id WHERE t.id IS NULL","r"],["عنوان البطاقة، اسم الجهاز، واسم الموظف الذي فتحها (ربط ثلاثة جداول).","SELECT t.title, v.name, e.name FROM tickets t JOIN devices v ON t.device_id=v.id JOIN employees e ON t.employee_id=e.id","r"]],
 modify:[["أضف جهازاً جديداً: الاسم CAM-03، النوع camera، القسم 2، العنوان 192.168.20.7.","SELECT name,type,dept_id,ip FROM devices WHERE name='CAM-03'","s",[["CAM-03","camera",2,"192.168.20.7"]]],["غيّر حالة SRV-02 إلى online.","SELECT status FROM devices WHERE name='SRV-02'","s",[["online"]]],["ارفع راتب كل الفنيين (role = 'فني') بمقدار 50.","SELECT name,salary FROM employees WHERE role='فني' ORDER BY id","s",[["مازن",900],["وسيم",920]]],["احذف البطاقات المغلقة فقط.","SELECT COUNT(*) FROM tickets WHERE status='closed'","s",[[0]]],["تأكد أن البطاقات المفتوحة ما زالت موجودة (6 بطاقات).","SELECT COUNT(*) FROM tickets WHERE status='open'","s",[[6]]]],
 tx:[["انقل 100 من حساب سامر (1) إلى حساب ريم (2): أمران UPDATE داخل BEGIN … COMMIT.","SELECT balance FROM accounts ORDER BY id","s",[[400],[400],[0]]],["سجّل هذا التحويل في جدول transfers (from_id و to_id و amount).","SELECT from_id,to_id,amount FROM transfers","s",[[1,2,100]]],["جرّب سحب 50 من خالد (3): سيرفض القيد CHECK. ثم اعرض مجموع ما في كل الحسابات: يجب أن يبقى 800.","SELECT SUM(balance) FROM accounts","r"],["ابدأ معاملة، اخصم 30 من ريم، ثم SAVEPOINT s1، ثم اخصم 1000 (سيفشل)، ثم ROLLBACK TO s1، ثم أضف 30 إلى خالد و COMMIT.","SELECT balance FROM accounts ORDER BY id","s",[[400],[370],[30]]]],
 cte:[["الموظفون الذين راتبهم أعلى من متوسط الرواتب (استعلام فرعي): الاسم والراتب.","SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees)","r"],["أسماء الأجهزة التي لها بطاقة مفتوحة (IN مع استعلام فرعي).","SELECT name FROM devices WHERE id IN (SELECT device_id FROM tickets WHERE status='open')","r"],["الأقسام التي ليس فيها أي جهاز (NOT EXISTS).","SELECT name FROM departments d WHERE NOT EXISTS (SELECT 1 FROM devices v WHERE v.dept_id = d.id)","r"],["باستخدام WITH: احسب عدد البطاقات لكل جهاز، ثم اعرض اسم الجهاز وعدده لمن لديه أكثر من بطاقة.","WITH c AS (SELECT device_id, COUNT(*) AS n FROM tickets GROUP BY device_id) SELECT v.name, c.n FROM c JOIN devices v ON v.id = c.device_id WHERE c.n > 1","r"],["ولّد الأرقام من 1 إلى 10 بـ WITH RECURSIVE.","WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 10) SELECT i FROM n","r"]],
 win:[["رتّب الموظفين داخل كل قسم حسب الراتب: الاسم والقسم والراتب و RANK().","SELECT name, dept_id, salary, RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) FROM employees","r"],["أعلى موظف راتباً في كل قسم (ROW_NUMBER داخل WITH، والموظفون بلا قسم مستبعدون): الاسم والقسم والراتب.","WITH r AS (SELECT name, dept_id, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn FROM employees WHERE dept_id IS NOT NULL) SELECT name, dept_id, salary FROM r WHERE rn = 1","r"],["مجموع الرواتب التراكمي حسب تاريخ التعيين: الاسم والتاريخ والمجموع التراكمي.","SELECT name, hired, SUM(salary) OVER (ORDER BY hired) FROM employees","r"],["لقراءات الجهاز 2: الوقت والحرارة والفرق عن القراءة السابقة (LAG).","SELECT ts, temp, temp - LAG(temp) OVER (ORDER BY ts) FROM readings WHERE device_id = 2","r"],["لقراءات الجهاز 1: الوقت والحرارة ومتوسط آخر 3 قراءات (متوسط متحرك).","SELECT ts, temp, AVG(temp) OVER (ORDER BY ts ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) FROM readings WHERE device_id = 1","r"]],
 vtc:[["أنشئ عرضاً اسمه open_tickets يعرض عنوان كل بطاقة مفتوحة واسم جهازها.","SELECT COUNT(*) FROM sqlite_master WHERE type='view' AND name='open_tickets'","s",[[1]]],["أنشئ جدول spare_parts فيه id و name و qty، مع قيد CHECK(qty >= 0).","SELECT COUNT(*) FROM sqlite_master WHERE name='spare_parts' AND sql LIKE '%CHECK%'","s",[[1]]],["أنشئ جدول device_log(device_id, old_status, new_status, at)، ثم مشغلاً AFTER UPDATE OF status ON devices يسجل فيه، ثم غيّر حالة أي جهاز.","SELECT (SELECT COUNT(*) FROM sqlite_master WHERE type='trigger') > 0 AND (SELECT COUNT(*) FROM device_log) > 0","s",[[1]]],["فعّل المفاتيح الأجنبية في هذا الاتصال: PRAGMA foreign_keys = ON.","PRAGMA foreign_keys","s",[[1]]]],
 plan:[["اقرأ خطة استعلام عن قراءات جهاز واحد قبل أي فهرس: EXPLAIN QUERY PLAN ثم الاستعلام.","EXPLAIN QUERY PLAN SELECT * FROM readings WHERE device_id = 2 AND ts > '2026-12-01 10:00'","r"],["أنشئ فهرساً مركّباً على readings(device_id, ts).","SELECT COUNT(*) FROM sqlite_master WHERE type='index' AND tbl_name='readings' AND sql LIKE '%device_id%ts%'","s",[[1]]],["أعد قراءة الخطة نفسها: يجب أن ترى SEARCH بدل SCAN.","EXPLAIN QUERY PLAN SELECT * FROM readings WHERE device_id = 2 AND ts > '2026-12-01 10:00'","r"]],
 mig:[["الترحيل 003: أضف العمود serial إلى devices (ALTER TABLE … ADD COLUMN).","SELECT COUNT(*) FROM pragma_table_info('devices') WHERE name='serial'","s",[[1]]],["املأ القيم القديمة: serial = 'SN-' || id لكل الأجهزة.","SELECT COUNT(*) FROM devices WHERE serial IS NULL","s",[[0]]],["أنشئ جدول schema_migrations(version TEXT PRIMARY KEY, applied TEXT) وسجّل فيه '003_add_serial'.","SELECT version FROM schema_migrations","s",[["003_add_serial"]]]],
 ts:[["متوسط حرارة كل جهاز في كل يوم: device_id، واليوم date(ts)، والمتوسط مقرباً لمنزلة واحدة.","SELECT device_id, date(ts) AS d, ROUND(AVG(temp),1) FROM readings GROUP BY device_id, d","r"],["آخر وقت قراءة لكل جهاز.","SELECT device_id, MAX(ts) FROM readings GROUP BY device_id","r"],["اعرض كل جهاز كمستند JSON: json_object('name', name, 'ip', ip).","SELECT json_object('name', name, 'ip', ip) FROM devices","r"]],
 api:[]
};
U.sqlTasks=TASKS;

/* ================= SQL console ================= */
L.sql=function(el){var set=el.dataset.tasks||"basics",tasks=TASKS[set]||[];U.lab(el,"محرر SQL حي: قاعدة بيانات حقيقية (SQLite) داخل المتصفح");
 var wrap=U.el("div","sqlwrap",null,el),side=U.el("div","sqlside",'<b>الجداول</b>',wrap),main=U.el("div","sqlmain",null,wrap);
 var ta=document.createElement("textarea");ta.className="sqled";ta.dir="ltr";ta.spellcheck=false;ta.rows=5;ta.value=el.dataset.start||"SELECT * FROM devices;";main.appendChild(ta);
 var row=U.el("div","seg",null,main),run=U.el("button","btn primary","▶ نفّذ (Ctrl+Enter)",row),rst=U.el("button","btn","↺ أعد القاعدة لأصلها",row);run.type=rst.type="button";
 var out=U.el("div","sqlout",'<p class="note">⏳ جارِ تحميل محرك قاعدة البيانات…</p>',main);
 var tbox=null,done={},cnt=0,db=null,SQL=null;
 if(tasks.length){tbox=U.el("div","sqltasks",'<h4>المهام</h4>',el);tasks.forEach(function(t,i){var r=U.el("div","sqltask",'<i>'+(i+1)+'</i><span>'+t[0]+'</span><button type="button" class="btn">تلميح</button>',tbox);r.querySelector("button").onclick=function(){var c=r.querySelector("code");if(c){c.remove();return;}U.el("code",null,esc(t[1]),r).dir="ltr";};t.row=r;});}
 function check(){if(!tasks.length)return;tasks.forEach(function(t,i){if(done[i])return;var ok=false;try{
   if(t[2]==="s"){ok=same(norm(db.exec(t[1])),t[3],true);}
   else{var exp=norm(db.exec(t[1]));ok=last&&same(last,exp,t[2]==="o");}
  }catch(e){}
  if(ok){done[i]=1;cnt++;t.row.classList.add("ok");t.row.querySelector("i").textContent="✓";}});
  var st={done:cnt,total:tasks.length};for(var k in done)st["t"+k]=true;U.emit("sql",st);}
 var last=null;
 function exec(){if(!db)return;var q=ta.value.trim();if(!q)return;var t0=performance.now();
  try{var res=db.exec(q);var ms=(performance.now()-t0).toFixed(1);last=res.length?norm(res):null;out.innerHTML=renderRes(res)+'<p class="cap" dir="ltr">'+ms+' ms</p>';U.event("sql",1);}
  catch(e){last=null;var tip=errAr(e.message);out.innerHTML='<div class="sqlerr"><b>خطأ:</b> <code dir="ltr">'+esc(e.message)+'</code>'+(tip?'<p>💡 '+tip+'</p>':'')+'</div>';}
  check();}
 run.onclick=exec;ta.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();exec();}});
 rst.onclick=function(){if(!SQL)return;db=newDb(SQL);out.innerHTML='<p class="note">✓ عادت القاعدة لحالتها الأصلية.</p>';drawSide();};
 function drawSide(){var r=db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");side.innerHTML='<b>الجداول</b>';(r[0]?r[0].values:[]).forEach(function(v){var n=v[0];var cols=db.exec("PRAGMA table_info("+n+")")[0].values.map(function(c){return c[1];});var c=db.exec("SELECT COUNT(*) FROM "+n)[0].values[0][0];
   var a=U.el("button","sqltbl",'<b dir="ltr">'+n+'</b> <small>'+c+' صف</small><small dir="ltr">'+cols.join(", ")+'</small>',side);a.type="button";a.onclick=function(){ta.value="SELECT * FROM "+n+" LIMIT 20;";exec();};});}
 sqlReady().then(function(S){SQL=S;db=newDb(S);el._db=function(){return db;};drawSide();exec();}).catch(function(){out.innerHTML='<p class="sqlerr">تعذر تحميل المحرك.</p>';});
 el._run=function(q){ta.value=q;exec();};
 U.emit("sql",{done:0,total:tasks.length});};

/* ================= table anatomy ================= */
L.dbanatomy=function(el){U.lab(el,"تشريح الجدول: اضغط أي جزء");
 var rows=[[1,"SRV-01","server",1,"192.168.1.10"],[2,"SRV-02","server",1,"192.168.1.11"],[3,"SW-CORE","switch",1,"192.168.1.2"],[4,"PRN-01","printer",4,"192.168.1.50"]],cols=["id","name","type","dept_id","ip"];
 var info={id:"🔑 <b>المفتاح الأساسي PRIMARY KEY:</b> رقم فريد لكل صف لا يتكرر ولا يكون فارغاً. به نشير إلى الصف من أي مكان.",name:"عمود نصي TEXT: اسم الجهاز. القيد NOT NULL يمنع تركه فارغاً.",type:"عمود نصي يصنّف الجهاز. التصنيفات المتكررة مثل هذه يمكن نقلها لجدول مستقل.",dept_id:"🔗 <b>مفتاح أجنبي FOREIGN KEY:</b> رقم يشير إلى صف في جدول departments. هكذا تُربط الجداول بدل تكرار اسم القسم.",ip:"عمود بقيد UNIQUE: لا يمكن أن يأخذ جهازان نفس العنوان.",row:"📄 <b>الصف (سجل):</b> جهاز واحد بكل معلوماته.",col:"📊 <b>العمود (حقل):</b> نوع واحد من المعلومات لكل الأجهزة، وله نوع بيانات ثابت."};
 var seen={},t='<div class="tablewrap"><table class="t anat" dir="ltr"><thead><tr>'+cols.map(function(c){return '<th data-k="'+c+'">'+c+'</th>';}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return '<tr data-k="row">'+r.map(function(x,i){return '<td data-k="'+(i===0?"id":i===3?"dept_id":"col")+'">'+x+'</td>';}).join("")+'</tr>';}).join("")+'</tbody></table></div>';
 U.el("div",null,t,el);var fb=U.el("div","box idea",'<p>اضغط عنوان عمود أو خلية أو صفاً.</p>',el);
 el.querySelectorAll("th,td").forEach(function(c){c.style.cursor="pointer";c.onclick=function(e){var k=c.dataset.k;if(c.tagName==="TD"&&k==="col")k=e.altKey?"col":"row";fb.innerHTML="<p>"+info[k]+"</p>";seen[k]=1;el.querySelectorAll(".hl").forEach(function(x){x.classList.remove("hl");});if(k==="row")c.parentNode.classList.add("hl");else c.classList.add("hl");U.emit("dbanatomy",{seen:Object.keys(seen).length});};});
 U.emit("dbanatomy",{seen:0});};

/* ================= JOIN visualizer ================= */
L.joinviz=function(el){U.lab(el,"كيف يعمل الربط JOIN؟");
 var E=[[1,"سامر",1],[2,"ريم",1],[3,"لينا",2],[4,"دانا",null]],D=[[1,"تقنية المعلومات"],[2,"الصيانة"],[3,"المبيعات"]],tried={};
 var seg=U.seg(el,[["inner","INNER JOIN"],["left","LEFT JOIN"],["right","RIGHT JOIN"],["full","FULL JOIN"]],"inner",draw,"kind");
 var g=U.el("div","joingrid",null,el),txt=U.el("div","note",null,el);
 function draw(k){k=k||seg.value;tried[k]=1;var res=[],usedD={};
  E.forEach(function(e){var m=D.filter(function(d){return d[0]===e[2];});if(m.length){m.forEach(function(d){res.push([e[1],d[1],"m"]);usedD[d[0]]=1;});}else if(k==="left"||k==="full")res.push([e[1],"NULL","l"]);});
  if(k==="right"||k==="full")D.forEach(function(d){if(!usedD[d[0]])res.push(["NULL",d[1],"r"]);});
  if(k==="right")res=res.filter(function(r){return r[2]!=="l";});
  var t1='<div><b>employees</b><table class="t" dir="ltr"><tr><th>name</th><th>dept_id</th></tr>'+E.map(function(e){var m=D.some(function(d){return d[0]===e[2];});return '<tr class="'+(m?"jm":"jl")+'"><td>'+e[1]+'</td><td>'+(e[2]==null?"NULL":e[2])+'</td></tr>';}).join("")+'</table></div>';
  var t2='<div><b>departments</b><table class="t" dir="ltr"><tr><th>id</th><th>name</th></tr>'+D.map(function(d){var m=E.some(function(e){return e[2]===d[0];});return '<tr class="'+(m?"jm":"jr")+'"><td>'+d[0]+'</td><td>'+d[1]+'</td></tr>';}).join("")+'</table></div>';
  var t3='<div><b>النتيجة ('+res.length+' صفوف)</b><table class="t" dir="ltr"><tr><th>e.name</th><th>d.name</th></tr>'+res.map(function(r){return '<tr class="j'+r[2]+'"><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>';}).join("")+'</table></div>';
  g.innerHTML=t1+t2+t3;
  txt.innerHTML={inner:"يُبقي فقط الصفوف التي لها تطابق في الجدولين. دانا (بلا قسم) والمبيعات (بلا موظفين) يختفيان.",left:"كل صفوف الجدول الأيسر (employees)، ومن لا تطابق له يأخذ NULL. دانا ظهرت.",right:"كل صفوف الجدول الأيمن (departments). المبيعات ظهرت بلا موظف. (SQLite الحديث يدعمه، وكثيرون يكتبونه LEFT JOIN بعد قلب الجدولين.)",full:"كل شيء من الطرفين: المتطابق، ومن لا مقابل له من أي جهة."}[k];
  U.emit("joinviz",{n:Object.keys(tried).length});}
 draw();};

/* ================= index / performance ================= */
L.idx=function(el){U.lab(el,"مختبر الفهارس: مليون صف… أو قريب منها");
 var n=U.controls(el,[{id:"n",label:"عدد الصفوف",min:1,max:4,value:2,fmt:function(v){return ["","10 آلاف","50 ألفاً","100 ألف","200 ألف"][v];}}]);
 var row=U.el("div","seg",null,el),mk=U.el("button","btn primary","1) أنشئ الجدول",row),q=U.el("button","btn","2) ابحث عن جهاز 777",row),ix=U.el("button","btn","3) أنشئ فهرساً",row),dr=U.el("button","btn","احذف الفهرس",row);[mk,q,ix,dr].forEach(function(b){b.type="button";});
 var cards=U.cards(el,[["rows","الصفوف"],["ms","زمن البحث"],["plan","خطة التنفيذ"],["cmp","مقارنات تقريبية"]]);var log=U.el("div","code",null,el);log.textContent="-- اضغط 1 لإنشاء جدول القراءات الكبير";
 var db=null,N=0,st={};
 function sizes(){return [0,1e4,5e4,1e5,2e5][n.v("n")];}
 mk.onclick=function(){sqlReady().then(function(S){if(db)db.close();db=new S.Database();N=sizes();var t0=performance.now();db.run("CREATE TABLE big(id INTEGER PRIMARY KEY, device_id INTEGER, ts INTEGER, temp REAL); WITH RECURSIVE c(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM c WHERE i<"+N+") INSERT INTO big(device_id,ts,temp) SELECT abs(random())%5000, i, 30+abs(random())%40 FROM c;");cards.set("rows",N.toLocaleString("en"));log.textContent="CREATE TABLE big(...) -- "+N+" rows in "+(performance.now()-t0).toFixed(0)+" ms";st.made=1;U.emit("idx",st);});};
 q.onclick=function(){if(!db)return;var sql="SELECT COUNT(*), AVG(temp) FROM big WHERE device_id = 777";var plan=db.exec("EXPLAIN QUERY PLAN "+sql)[0].values.map(function(v){return v[3];}).join(" | ");var best=1e9,r;for(var k=0;k<3;k++){var t0=performance.now();r=db.exec(sql);best=Math.min(best,performance.now()-t0);}
  var useIdx=/INDEX/i.test(plan);cards.set("ms",best.toFixed(2)+" ms",useIdx?"var(--ok)":"var(--warn)");cards.set("plan",useIdx?"بحث بالفهرس SEARCH":"مسح كامل SCAN",useIdx?"var(--ok)":"var(--warn)");cards.set("cmp",useIdx?"~"+Math.ceil(Math.log2(N))+" (شجرة)":"~"+N.toLocaleString("en")+" (كل صف)");
  log.textContent=sql+";\n-- result: "+JSON.stringify(r[0].values[0])+"\nEXPLAIN QUERY PLAN → "+plan;if(useIdx){st.fast=best;}else st.slow=best;st.q=(st.q||0)+1;U.emit("idx",st);};
 ix.onclick=function(){if(!db)return;var t0=performance.now();db.run("CREATE INDEX IF NOT EXISTS ix_dev ON big(device_id)");log.textContent="CREATE INDEX ix_dev ON big(device_id);  -- "+(performance.now()-t0).toFixed(0)+" ms (يُبنى مرة، ويُحدَّث مع كل إدخال)";st.idx=1;U.emit("idx",st);};
 dr.onclick=function(){if(!db)return;db.run("DROP INDEX IF EXISTS ix_dev");log.textContent="DROP INDEX ix_dev;";};
 U.emit("idx",{});};

/* ================= normalization ================= */
L.norm=function(el){U.lab(el,"التطبيع: فكّك الجدول المكرر");
 var flat=[["1001","سامر","0933111222","اللاذقية","SRV-01","server","2026-11-01"],["1002","سامر","0933111222","اللاذقية","SW-CORE","switch","2026-11-03"],["1003","ريم","0944555666","دمشق","SRV-01","server","2026-11-05"],["1004","سامر","0933111222","جبلة","PRN-01","printer","2026-11-09"]];
 var cols=[["order_id","رقم الطلب","o"],["customer","اسم الزبون","c"],["phone","هاتف الزبون","c"],["city","مدينة الزبون","c"],["device","الجهاز","p"],["dtype","نوع الجهاز","p"],["date","تاريخ الطلب","o"]];
 U.el("p","cap","جدول طلبات صيانة «مسطّح». لاحظ السطر الأخير: سامر نفسه ولكن مدينته مختلفة! أيهما الصحيح؟ هذه «شذوذات» التكرار.",el);
 U.el("div",null,'<div class="tablewrap"><table class="t" dir="ltr"><tr>'+cols.map(function(c){return '<th>'+c[0]+'</th>';}).join("")+'</tr>'+flat.map(function(r,i){return '<tr'+(i===3?' class="jl"':'')+'>'+r.map(function(x){return '<td>'+x+'</td>';}).join("")+'</tr>';}).join("")+'</table></div>',el);
 U.el("h4",null,"وزّع كل عمود على الجدول الصحيح:",el);var segs={};
 cols.forEach(function(c){var r=U.el("div","normrow",'<code dir="ltr">'+c[0]+'</code> <span>'+c[1]+'</span>',el);segs[c[0]]=U.seg(r,[["c","customers"],["p","devices"],["o","orders"]],"",function(){},"m");});
 var b=U.el("button","btn primary","تحقق",el);b.type="button";var fb=U.el("div","note",null,el),res=U.el("div",null,null,el);
 b.onclick=function(){var bad=cols.filter(function(c){return segs[c[0]].value!==c[2];});
  if(bad.length){fb.innerHTML="✗ "+bad.length+" أعمدة في مكان غير مناسب. فكّر: هل المعلومة تخص الزبون نفسه، أم الجهاز نفسه، أم هذا الطلب بالذات؟";fb.style.color="var(--warn)";U.emit("norm",{ok:false});return;}
  fb.innerHTML="✓ ممتاز! وأضف لجدول orders مفتاحين أجنبيين: customer_id و device_id. الآن رقم سامر ومدينته يُكتبان مرة واحدة فقط.";fb.style.color="var(--ok)";
  res.innerHTML='<div class="joingrid"><div><b>customers</b><table class="t" dir="ltr"><tr><th>id</th><th>name</th><th>phone</th><th>city</th></tr><tr><td>1</td><td>سامر</td><td>0933111222</td><td>اللاذقية</td></tr><tr><td>2</td><td>ريم</td><td>0944555666</td><td>دمشق</td></tr></table></div><div><b>devices</b><table class="t" dir="ltr"><tr><th>id</th><th>name</th><th>type</th></tr><tr><td>1</td><td>SRV-01</td><td>server</td></tr><tr><td>2</td><td>SW-CORE</td><td>switch</td></tr><tr><td>3</td><td>PRN-01</td><td>printer</td></tr></table></div><div><b>orders</b><table class="t" dir="ltr"><tr><th>id</th><th>customer_id</th><th>device_id</th><th>date</th></tr><tr><td>1001</td><td>1</td><td>1</td><td>2026-11-01</td></tr><tr><td>1002</td><td>1</td><td>2</td><td>2026-11-03</td></tr><tr><td>1003</td><td>2</td><td>1</td><td>2026-11-05</td></tr><tr><td>1004</td><td>1</td><td>3</td><td>2026-11-09</td></tr></table></div></div>';
  U.emit("norm",{ok:true});};
 U.emit("norm",{ok:false});};

/* ================= REST API client (mock server backed by SQLite) ================= */
var STATUS={200:"OK",201:"Created",204:"No Content",400:"Bad Request",401:"Unauthorized",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",409:"Conflict",422:"Unprocessable Entity"};
var TOKEN="eyJhbGciOiJIUzI1NiJ9.dGVjaA.s3cr3t";
function server(db,method,path,headers,body){var sql=[],q=function(s,p){sql.push(s.replace(/\?/g,function(){var v=p.shift();return typeof v==="string"?"'"+v.replace(/'/g,"''")+"'":v;}));};
 var pp=path.split("?"),parts=pp[0].replace(/\/+$/,"").split("/").filter(Boolean),qs={};(pp[1]||"").split("&").forEach(function(kv){if(!kv)return;var a=kv.split("=");qs[decodeURIComponent(a[0])]=decodeURIComponent(a[1]||"");});
 function rows(sqlS,params){var st=db.prepare(sqlS);st.bind(params||[]);var out=[];while(st.step())out.push(st.getAsObject());st.free();q(sqlS,(params||[]).slice());return out;}
 function R(code,obj){return {code:code,body:obj,sql:sql};}
 var auth=(headers.authorization||"").trim();var authed=auth==="Bearer "+TOKEN;
 if(parts[0]!=="api")return R(404,{error:"المسار غير موجود"});
 if(parts[1]==="login"){if(method!=="POST")return R(405,{error:"استخدم POST"});if(body===undefined)return R(400,{error:"JSON غير صالح"});if(!body||!body.username||!body.password)return R(422,{error:"username و password مطلوبان"});
  if(body.username==="admin"&&body.password==="admin123"){return R(200,{token:TOKEN,expires_in:3600});}return R(401,{error:"بيانات الدخول خاطئة"});}
 if(parts[1]!=="devices"&&parts[1]!=="tickets")return R(404,{error:"المورد غير موجود"});
 var tbl=parts[1],id=parts[2];
 if(tbl==="tickets"){if(method!=="GET")return R(405,{error:"للقراءة فقط"});if(id)return R(404,{error:"غير متاح"});return R(200,rows("SELECT * FROM tickets"+(qs.status?" WHERE status = ?":"")+" ORDER BY id",qs.status?[qs.status]:[]));}
 if(id&&parts[3]==="tickets"&&method==="GET"){return R(200,rows("SELECT id,title,status,priority FROM tickets WHERE device_id = ?",[+id]));}
 if(method==="GET"&&!id){var w=[],p=[];if(qs.status){w.push("status = ?");p.push(qs.status);}if(qs.type){w.push("type = ?");p.push(qs.type);}var lim=Math.min(+qs.limit||50,50);return R(200,rows("SELECT * FROM devices"+(w.length?" WHERE "+w.join(" AND "):"")+" ORDER BY id LIMIT "+lim,p));}
 if(method==="GET"&&id){var r=rows("SELECT * FROM devices WHERE id = ?",[+id]);return r.length?R(200,r[0]):R(404,{error:"لا يوجد جهاز بالرقم "+id});}
 if(method==="POST"||method==="PUT"||method==="PATCH"||method==="DELETE"){if(!auth)return R(401,{error:"مطلوب ترويسة Authorization: Bearer <token>"});if(!authed)return R(403,{error:"الرمز غير صالح أو منتهٍ"});}
 if(method==="POST"){if(id)return R(405,{error:"POST على المجموعة /api/devices وليس على عنصر"});if(body===undefined)return R(400,{error:"JSON غير صالح"});if(!body||!body.name||!body.type)return R(422,{error:"الحقلان name و type مطلوبان"});
  if(body.ip&&rows("SELECT id FROM devices WHERE ip = ?",[body.ip]).length)return R(409,{error:"العنوان مستخدم"});
  db.run("INSERT INTO devices(name,type,dept_id,ip,status) VALUES(?,?,?,?,?)",[body.name,body.type,body.dept_id||null,body.ip||null,body.status||"online"]);q("INSERT INTO devices(name,type,dept_id,ip,status) VALUES(?,?,?,?,?)",[body.name,body.type,body.dept_id||null,body.ip||null,body.status||"online"]);
  var nid=db.exec("SELECT last_insert_rowid()")[0].values[0][0];return R(201,rows("SELECT * FROM devices WHERE id = ?",[nid])[0]);}
 if(!id)return R(405,{error:"حدد رقم العنصر في المسار"});
 var ex=rows("SELECT * FROM devices WHERE id = ?",[+id]);if(!ex.length)return R(404,{error:"لا يوجد جهاز بالرقم "+id});
 if(method==="DELETE"){db.run("DELETE FROM tickets WHERE device_id = ?",[+id]);db.run("DELETE FROM devices WHERE id = ?",[+id]);q("DELETE FROM devices WHERE id = ?",[+id]);return R(204,null);}
 if(body===undefined)return R(400,{error:"JSON غير صالح"});if(!body||typeof body!=="object")return R(422,{error:"أرسل كائن JSON"});
 var allowed=["name","type","dept_id","ip","status"],keys=Object.keys(body).filter(function(k){return allowed.indexOf(k)>=0;});
 if(method==="PUT"&&(!body.name||!body.type))return R(422,{error:"PUT يستبدل العنصر كاملاً: name و type مطلوبان (استخدم PATCH للتعديل الجزئي)"});
 if(!keys.length)return R(422,{error:"لا حقول صالحة للتعديل"});
 var sets=keys.map(function(k){return k+" = ?";}).join(", "),vals=keys.map(function(k){return body[k];});db.run("UPDATE devices SET "+sets+" WHERE id = ?",vals.concat([+id]));q("UPDATE devices SET "+sets+" WHERE id = ?",vals.concat([+id]));
 return R(200,rows("SELECT * FROM devices WHERE id = ?",[+id])[0]);}

var API_TASKS={
 basic:[["اجلب كل الأجهزة: <code dir=\"ltr\">GET /api/devices</code>","s.g200list"],["اجلب الجهاز رقم 3","s.gone"],["اطلب جهازاً لا وجود له واحصل على 404","s.g404"],["فلتر الأجهزة المطفأة: <code dir=\"ltr\">?status=offline</code>","s.gfilter"],["حاول إضافة جهاز بلا تسجيل دخول: لاحظ 401","s.g401"],["سجّل الدخول <code dir=\"ltr\">POST /api/login</code> بالحساب <code dir=\"ltr\">admin / admin123</code>","s.login"],["أضف جهازاً بالرمز واحصل على 201","s.created"]],
 full:[["سجّل الدخول، ثم عدّل حالة جهاز بـ PATCH","s.patched"],["استبدل جهازاً كاملاً بـ PUT","s.put"],["احذف جهازاً واحصل على 204","s.deleted"],["أرسل JSON مكسوراً واحصل على 400","s.g400"],["أرسل طلباً ناقص الحقول واحصل على 422","s.g422"],["اجلب بطاقات جهاز: <code dir=\"ltr\">/api/devices/2/tickets</code>","s.sub"]]};
L.api=function(el){var set=el.dataset.tasks||"basic";U.lab(el,"عميل API: أرسل طلبات HTTP حقيقية الشكل إلى خادم تجريبي فوق قاعدة بيانات");
 var bar=U.el("div","apibar",null,el);var m=document.createElement("select");m.className="dbin";["GET","POST","PUT","PATCH","DELETE"].forEach(function(x){var o=document.createElement("option");o.textContent=x;m.appendChild(o);});m.style.minWidth="90px";bar.appendChild(m);
 var url=document.createElement("input");url.className="dbin";url.dir="ltr";url.value="/api/devices";url.style.flex="1";bar.appendChild(url);var send=U.el("button","btn primary","أرسل",bar);send.type="button";
 var ex=U.el("div","seg",null,el);[["كل الأجهزة","GET","/api/devices",""],["جهاز 3","GET","/api/devices/3",""],["المطفأة","GET","/api/devices?status=offline",""],["تسجيل الدخول","POST","/api/login",'{\n  "username": "admin",\n  "password": "admin123"\n}'],["إضافة جهاز","POST","/api/devices",'{\n  "name": "CAM-09",\n  "type": "camera",\n  "ip": "192.168.20.9"\n}'],["تعديل جزئي","PATCH","/api/devices/2",'{\n  "status": "online"\n}'],["حذف","DELETE","/api/devices/12",""]].forEach(function(e){var b=U.el("button",null,e[0],ex);b.type="button";b.onclick=function(){m.value=e[1];url.value=e[2];bd.value=e[3];};});
 var cols=U.el("div","apicols",null,el),left=U.el("div",null,null,cols),right=U.el("div",null,null,cols);
 U.el("b",null,"الترويسات Headers",left);var hd=document.createElement("textarea");hd.className="sqled";hd.dir="ltr";hd.rows=2;hd.value="Content-Type: application/json";left.appendChild(hd);
 var tok=U.el("button","btn","➕ أضف رمز الدخول",left);tok.type="button";tok.disabled=true;
 U.el("b",null,"جسم الطلب Body (JSON)",left);var bd=document.createElement("textarea");bd.className="sqled";bd.dir="ltr";bd.rows=6;left.appendChild(bd);
 U.el("b",null,"الاستجابة",right);var resp=U.el("div","code",'— أرسل طلباً —',right);U.el("b",null,"ما نفّذه الخادم على قاعدة البيانات",right);var sqlv=U.el("div","code","",right);
 U.el("b",null,"نفس الطلب من سطر الأوامر",el);var curl=U.el("div","code","",el);
 var st={},token=null,db=null,tb=null,tasks=API_TASKS[set]||[];
 if(tasks.length){tb=U.el("div","sqltasks",'<h4>المهام</h4>',el);tasks.forEach(function(t,i){t.row=U.el("div","sqltask",'<i>'+(i+1)+'</i><span>'+t[0]+'</span>',tb);t.fn=new Function("s","return "+t[1]);});}
 tok.onclick=function(){if(!token)return;var lines=hd.value.split("\n").filter(function(l){return !/^authorization/i.test(l);});lines.push("Authorization: Bearer "+token);hd.value=lines.join("\n");};
 function go(){if(!db)return;var method=m.value,path=url.value.trim(),headers={};hd.value.split("\n").forEach(function(l){var i=l.indexOf(":");if(i>0)headers[l.slice(0,i).trim().toLowerCase()]=l.slice(i+1).trim();});
  var body=null,raw=bd.value.trim();if(method!=="GET"&&method!=="DELETE"&&raw){try{body=JSON.parse(raw);}catch(e){body=undefined;}}
  var r;try{r=server(db,method,path,headers,body);}catch(e){r={code:500,body:{error:String(e.message)},sql:[]};}
  var txt="HTTP/1.1 "+r.code+" "+(STATUS[r.code]||"")+"\nContent-Type: application/json\n\n"+(r.body===null?"":JSON.stringify(r.body,null,2));
  resp.textContent=txt;resp.className="code "+(r.code<300?"okc":r.code<500?"warnc":"badc");sqlv.textContent=r.sql.length?r.sql.join(";\n")+";":"-- no SQL executed: the request was rejected before reaching the database";
  curl.textContent="curl -X "+method+" 'http://localhost:3000"+path+"'"+Object.keys(headers).map(function(k){return " \\\n  -H '"+k+": "+headers[k]+"'";}).join("")+(raw&&method!=="GET"&&method!=="DELETE"?" \\\n  -d '"+raw.replace(/\n\s*/g," ")+"'":"");
  var p=path.split("?")[0].replace(/\/+$/,"");
  if(r.code===200&&method==="GET"&&p==="/api/devices"&&path.indexOf("?")<0)st.g200list=1;
  if(r.code===200&&method==="GET"&&/^\/api\/devices\/\d+$/.test(p))st.gone=1;
  if(r.code===404)st.g404=1;if(r.code===200&&/status=offline/.test(path))st.gfilter=1;if(r.code===401)st.g401=1;if(r.code===400)st.g400=1;if(r.code===422)st.g422=1;
  if(r.code===200&&p==="/api/login"){st.login=1;token=r.body.token;tok.disabled=false;}
  if(r.code===201)st.created=1;if(r.code===200&&method==="PATCH")st.patched=1;if(r.code===200&&method==="PUT")st.put=1;if(r.code===204)st.deleted=1;if(r.code===200&&/\/tickets$/.test(p)&&/devices/.test(p))st.sub=1;
  st.n=(st.n||0)+1;tasks.forEach(function(t){if(!t.ok&&t.fn(st)){t.ok=1;t.row.classList.add("ok");t.row.querySelector("i").textContent="✓";}});U.emit("api",st);}
 send.onclick=go;url.addEventListener("keydown",function(e){if(e.key==="Enter")go();});
 sqlReady().then(function(S){db=newDb(S);});U.emit("api",{});};

/* ================= JSON doctor ================= */
var BROKEN=[['{\n  "name": "SRV-01",\n  "type": "server",\n}',"فاصلة زائدة بعد آخر عنصر: JSON لا يسمح بها."],["{\n  'name': 'SRV-01'\n}","JSON يقبل علامات الاقتباس المزدوجة \" فقط."],['{\n  name: "SRV-01"\n}',"أسماء المفاتيح يجب أن تكون بين علامتي اقتباس."],['{\n  "ports": [22, 80 443]\n}',"فاصلة ناقصة بين عناصر المصفوفة."],['{\n  "online": True,\n  "ip": null\n}',"القيم المنطقية بأحرف صغيرة: true و false."],['{\n  "device": {\n    "id": 7,\n    "tags": ["cam", "hall"]\n  \n}',"قوس معقوف } ناقص في الآخر."]];
L.json=function(el){U.lab(el,"طبيب JSON: أصلح البيانات المكسورة");var i=0,fixed=0,ok={};
 var info=U.el("div","note",null,el),ta=document.createElement("textarea");ta.className="sqled";ta.dir="ltr";ta.rows=8;el.appendChild(ta);var st=U.el("div","note",null,el),tree=U.el("div","code",null,el);
 var row=U.el("div","seg",null,el),pv=U.el("button","btn","السابق",row),nx=U.el("button","btn","التالي",row),hint=U.el("button","btn","تلميح",row);[pv,nx,hint].forEach(function(b){b.type="button";});
 function load(){ta.value=BROKEN[i][0];info.innerHTML="<b>الحالة "+(i+1)+" من "+BROKEN.length+"</b> · أصلحت "+fixed;chk();}
 function chk(){try{var o=JSON.parse(ta.value);st.textContent="✓ JSON صالح";st.style.color="var(--ok)";tree.textContent=JSON.stringify(o,null,2);if(!ok[i]){ok[i]=1;fixed++;info.innerHTML="<b>الحالة "+(i+1)+" من "+BROKEN.length+"</b> · أصلحت "+fixed;U.emit("json",{fixed:fixed});}}
  catch(e){var mm=/position (\d+)/.exec(e.message),pos=mm?+mm[1]:-1,line=pos>=0?ta.value.slice(0,pos).split("\n").length:"?";st.textContent="✗ غير صالح — قرب السطر "+line+" ("+e.message+")";st.style.color="var(--bad)";tree.textContent="";}}
 ta.oninput=chk;pv.onclick=function(){i=(i+BROKEN.length-1)%BROKEN.length;load();};nx.onclick=function(){i=(i+1)%BROKEN.length;load();};hint.onclick=function(){st.textContent="💡 "+BROKEN[i][1];st.style.color="var(--warn)";};
 load();U.emit("json",{fixed:0});};

/* ================= REST design game ================= */
var REST=[["اعرض قائمة كل الموظفين","GET","/employees"],["اعرض الموظف رقم 7","GET","/employees/7"],["أضف موظفاً جديداً","POST","/employees"],["غيّر رقم هاتف الموظف 7 فقط","PATCH","/employees/7"],["احذف الموظف 7","DELETE","/employees/7"],["اعرض البطاقات الخاصة بالجهاز 3","GET","/devices/3/tickets"],["استبدل بيانات الجهاز 3 كاملة","PUT","/devices/3"],["ابحث عن الأجهزة من نوع camera","GET","/devices?type=camera"]];
L.restgame=function(el){U.lab(el,"صمّم الطلب: أي طريقة وأي مسار؟");var i=0,right=0;
 var q=U.el("div","box idea",null,el),ms=U.seg(el,[["GET","GET"],["POST","POST"],["PUT","PUT"],["PATCH","PATCH"],["DELETE","DELETE"]],"",function(){test();},"m");
 var paths=U.el("div","seg",null,el),fb=U.el("div","note",null,el),pick=null;
 function load(){var r=REST[i];q.innerHTML="<p><b>"+(i+1)+"/"+REST.length+":</b> "+r[0]+"</p>";ms.set("");pick=null;paths.innerHTML="";
  var opts=[r[2]];REST.forEach(function(x){if(opts.indexOf(x[2])<0&&opts.length<4&&Math.random()<0.6)opts.push(x[2]);});["/getEmployees","/employees/delete/7","/deleteEmployee?id=7"].forEach(function(x){if(opts.length<5)opts.push(x);});opts.sort(function(){return Math.random()-.5;});
  opts.forEach(function(p){var b=U.el("button",null,'<code dir="ltr">'+p+'</code>',paths);b.type="button";b.onclick=function(){pick=p;[].forEach.call(paths.children,function(c){c.classList.toggle("on",c===b);});test();};});fb.textContent="";}
 function test(){if(!pick||!ms.value)return;var r=REST[i],ok=ms.value===r[1]&&pick===r[2];if(ok){right++;fb.innerHTML="✓ صحيح: <code dir=\"ltr\">"+r[1]+" "+r[2]+"</code>";fb.style.color="var(--ok)";U.emit("restgame",{right:right});setTimeout(function(){i=(i+1)%REST.length;load();},1300);}
  else{fb.innerHTML="✗ ليس تماماً. تذكّر: المسار اسم (موارد بصيغة الجمع)، والفعل هو الطريقة.";fb.style.color="var(--warn)";}}
 load();U.emit("restgame",{right:0});};

/* ================= SQL injection (defensive) ================= */
L.sqli=function(el){U.lab(el,"لماذا نستخدم الاستعلامات المعاملة؟ (حماية من حقن SQL)");
 var mode=U.seg(el,[["bad","❌ كود يلصق النص في الاستعلام"],["good","✅ كود يستخدم المعاملات ?"]],"bad",show,"mode");
 var f=U.el("div","apicols",null,el),a=U.el("div",null,null,f),b=U.el("div",null,null,f);
 U.el("label",null,"اسم المستخدم",a);var u=document.createElement("input");u.className="dbin";u.dir="ltr";u.value="reem";a.appendChild(u);
 U.el("label",null,"كلمة السر",a);var p=document.createElement("input");p.className="dbin";p.dir="ltr";p.value="password";a.appendChild(p);
 var go=U.el("button","btn primary","دخول",a);go.type="button";var res=U.el("div","note",null,a);
 U.el("b",null,"الكود في الخادم",b);var code=U.el("div","code",null,b);U.el("b",null,"الاستعلام الذي وصل لقاعدة البيانات",b);var qv=U.el("div","code",null,b);
 var tries=U.el("div","seg",null,el);[["مستخدم عادي","reem","password"],["كلمة سر خاطئة","reem","123"],["اقتباس يكسر الاستعلام","admin' --","x"]].forEach(function(t){var bb=U.el("button",null,t[0],tries);bb.type="button";bb.onclick=function(){u.value=t[1];p.value=t[2];run();};});
 var st={},db=null;
 function show(){code.textContent=mode.value==="bad"?'// ❌ خطير\nconst q = "SELECT * FROM users WHERE username = \'" + user\n        + "\' AND password_hash = \'" + sha256(pass) + "\'";\ndb.all(q);':'// ✅ آمن\nconst q = "SELECT * FROM users WHERE username = ? AND password_hash = ?";\ndb.all(q, [user, sha256(pass)]);   // القيم تُرسل منفصلة: لا تُفسَّر كأوامر أبداً';}
 function run(){if(!db)return;var h=U.sha256?U.sha256(p.value):"";var r,sql;
  try{if(mode.value==="bad"){sql="SELECT * FROM users WHERE username = '"+u.value+"' AND password_hash = '"+h+"'";r=db.exec(sql);r=r.length?r[0].values:[];}
   else{sql="SELECT * FROM users WHERE username = ? AND password_hash = ?   -- params: ["+JSON.stringify(u.value)+", \""+h.slice(0,12)+"…\"]";var s=db.prepare("SELECT * FROM users WHERE username = ? AND password_hash = ?");s.bind([u.value,h]);r=[];while(s.step())r.push(s.get());s.free();}
   qv.textContent=sql;
   if(r.length){var adm=r[0][3]===1;res.innerHTML="✓ دخلت باسم <b dir=\"ltr\">"+r[0][1]+"</b>"+(adm?" (مدير!)":"");res.style.color=adm&&u.value.indexOf("'")>=0?"var(--bad)":"var(--ok)";if(u.value.indexOf("'")>=0&&mode.value==="bad"){st.broke=1;res.innerHTML+=" — الاقتباس غيّر معنى الاستعلام وتجاوز فحص كلمة السر. لهذا لا نلصق النصوص أبداً.";}}
   else{res.textContent="✗ رُفض الدخول";res.style.color="var(--warn)";if(u.value.indexOf("'")>=0&&mode.value==="good")st.safe=1;}}
  catch(e){qv.textContent=sql;res.textContent="خطأ في الاستعلام: "+e.message+" — مجرد خطأ كهذا يكشف للمهاجم أن الكود هش.";res.style.color="var(--bad)";}
  U.emit("sqli",st);}
 go.onclick=run;show();sqlReady().then(function(S){db=newDb(S);});U.emit("sqli",{});};
})();
