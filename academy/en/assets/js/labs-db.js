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
"INSERT INTO departments VALUES(1,'IT','Latakia'),(2,'Maintenance','Latakia'),(3,'Sales','Damascus'),(4,'Administration','Damascus'),(5,'Warehouse','Aleppo');",
"CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept_id INTEGER REFERENCES departments(id), role TEXT, salary INTEGER, hired TEXT);",
"INSERT INTO employees VALUES(1,'Samer',1,'Manager',1500,'2019-03-01'),(2,'Reem',1,'Developer',1200,'2021-06-15'),(3,'Khaled',1,'Developer',1100,'2022-01-10'),(4,'Lina',2,'Senior technician',900,'2020-09-01'),(5,'Mazen',2,'Technician',850,'2023-02-20'),(6,'Hiba',3,'Sales rep',800,'2022-11-05'),(7,'Tarek',3,'Manager',1300,'2018-04-12'),(8,'Nour',4,'Accountant',950,'2021-01-03'),(9,'Wassim',2,'Technician',870,'2024-05-01'),(10,'Dana',NULL,'Intern',300,'2025-07-01');",
"CREATE TABLE devices(id INTEGER PRIMARY KEY, name TEXT NOT NULL, type TEXT, dept_id INTEGER REFERENCES departments(id), ip TEXT UNIQUE, status TEXT DEFAULT 'online', installed TEXT);",
"INSERT INTO devices VALUES(1,'SRV-01','server',1,'192.168.1.10','online','2020-01-15'),(2,'SRV-02','server',1,'192.168.1.11','offline','2021-03-02'),(3,'SW-CORE','switch',1,'192.168.1.2','online','2019-11-20'),(4,'PRN-01','printer',4,'192.168.1.50','online','2022-02-10'),(5,'CAM-01','camera',2,'192.168.20.5','online','2023-05-05'),(6,'CAM-02','camera',2,'192.168.20.6','offline','2023-05-05'),(7,'PC-SALES-1','pc',3,'192.168.1.101','online','2022-08-01'),(8,'PC-SALES-2','pc',3,'192.168.1.102','maintenance','2022-08-01'),(9,'RPI-SENSOR','raspberry',2,'192.168.1.80','online','2024-01-20'),(10,'NAS-01','storage',1,'192.168.1.20','online','2021-09-09'),(11,'AP-HALL','accesspoint',4,'192.168.1.3','online','2023-10-10'),(12,'UPS-01','ups',NULL,'192.168.1.60','online','2020-06-30');",
"CREATE TABLE tickets(id INTEGER PRIMARY KEY, device_id INTEGER REFERENCES devices(id), employee_id INTEGER REFERENCES employees(id), opened TEXT, priority TEXT, status TEXT, title TEXT);",
"INSERT INTO tickets VALUES(1,2,3,'2026-11-01','high','open','Server will not boot'),(2,6,4,'2026-11-03','medium','closed','Camera has no picture'),(3,8,5,'2026-11-05','low','open','Keyboard broken'),(4,2,2,'2026-11-10','high','open','Disk full'),(5,4,8,'2026-11-11','low','closed','Out of ink'),(6,5,4,'2026-11-15','medium','open','Weak night vision'),(7,10,3,'2026-11-20','high','closed','System update'),(8,9,9,'2026-11-22','medium','open','Sensor gives odd readings'),(9,1,2,'2026-12-01','low','open','Slow response'),(10,3,1,'2026-12-02','high','closed','Port broken');",
"CREATE TABLE readings(id INTEGER PRIMARY KEY, device_id INTEGER REFERENCES devices(id), ts TEXT, temp REAL, cpu INTEGER);",
"WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<60) INSERT INTO readings(device_id,ts,temp,cpu) SELECT (CASE i%4 WHEN 0 THEN 1 WHEN 1 THEN 2 WHEN 2 THEN 9 ELSE 10 END), datetime('2026-12-01 00:00', '+'||(i*30)||' minutes'), round(35+ (i*37%23) + (CASE WHEN i%4=1 THEN 12 ELSE 0 END),1), (i*53)%100 FROM n;",
"CREATE TABLE accounts(id INTEGER PRIMARY KEY, owner TEXT NOT NULL, balance INTEGER NOT NULL CHECK(balance >= 0));",
"INSERT INTO accounts VALUES(1,'Samer',500),(2,'Reem',300),(3,'Khaled',0);",
"CREATE TABLE transfers(id INTEGER PRIMARY KEY, from_id INTEGER REFERENCES accounts(id), to_id INTEGER REFERENCES accounts(id), amount INTEGER NOT NULL CHECK(amount > 0), created TEXT DEFAULT CURRENT_TIMESTAMP);",
"CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT UNIQUE, password_hash TEXT, is_admin INTEGER);",
"INSERT INTO users VALUES(1,'admin','8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',1),(2,'reem','5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',0);"
].join("\n");
U.sqlSeed=SEED;

function newDb(SQL){var db=new SQL.Database();db.run(SEED);return db;}
U.newDb=newDb;
function renderRes(res){if(!res.length)return '<p class="note">✓ Command executed. (No results to show)</p>';
 return res.map(function(r){var h='<div class="tablewrap sqlres"><table class="t" dir="ltr"><thead><tr>'+r.columns.map(function(c){return '<th>'+esc(c)+'</th>';}).join("")+'</tr></thead><tbody>';
  r.values.slice(0,200).forEach(function(v){h+='<tr>'+v.map(function(x){return '<td'+(x===null?' class="null"':'')+'>'+esc(x)+'</td>';}).join("")+'</tr>';});
  return h+'</tbody></table></div><p class="cap">'+r.values.length+' rows'+(r.values.length>200?' (showing the first 200)':'')+'</p>';}).join("");}
function errAr(m){var tips=[[/no such table/i,"That table name doesn't exist. Check the list of tables on the side."],[/no such column/i,"That column name doesn't exist. Check the spelling, or which table holds it."],[/syntax error/i,"A syntax error: a missing word, an extra comma, or an unclosed quote."],[/ambiguous column/i,"The column exists in two tables: put the table name before it, e.g. employees.name"],[/UNIQUE constraint/i,"A duplicate value in a column whose values must be unique."],[/NOT NULL constraint/i,"A required column was left empty."],[/FOREIGN KEY/i,"The foreign key points to a row that doesn't exist."],[/incomplete input/i,"The command is incomplete: maybe a parenthesis or a quote wasn't closed."],[/misuse of aggregate/i,"An aggregate function (COUNT, SUM...) in a place where it isn't allowed; use HAVING instead of WHERE."]];
 for(var i=0;i<tips.length;i++)if(tips[i][0].test(m))return tips[i][1];return "";}
function norm(res){if(!res.length)return [];var r=res[res.length-1];return r.values.map(function(v){return v.map(function(x){return typeof x==="number"?Math.round(x*100)/100:x;});});}
function same(a,b,ordered){if(a.length!==b.length)return false;var A=a.map(function(x){return JSON.stringify(x);}),B=b.map(function(x){return JSON.stringify(x);});if(!ordered){A.sort();B.sort();}for(var i=0;i<A.length;i++)if(A[i]!==B[i])return false;return true;}

/* task sets: [text, expected SQL, mode]  mode: r=rows(unordered) o=ordered s=state-check SQL */
var TASKS={
 basics:[["Show all devices.","SELECT * FROM devices","r"],["Show only the name and IP address of each device.","SELECT name, ip FROM devices","r"],["Show the employees' names and roles.","SELECT name, role FROM employees","r"],["Show the departments located in Damascus.","SELECT * FROM departments WHERE city='Damascus'","r"]],
 where:[["Devices that are off (status = 'offline').","SELECT * FROM devices WHERE status='offline'","r"],["Employees with a salary above 1000.","SELECT * FROM employees WHERE salary>1000","r"],["Working cameras: type camera and status online.","SELECT * FROM devices WHERE type='camera' AND status='online'","r"],["Devices whose address starts with 192.168.20 (use LIKE).","SELECT * FROM devices WHERE ip LIKE '192.168.20.%'","r"],["Employees who don't belong to any department (IS NULL).","SELECT * FROM employees WHERE dept_id IS NULL","r"],["Tickets with priority high or medium (use IN).","SELECT * FROM tickets WHERE priority IN ('high','medium')","r"]],
 group:[["Employees sorted from highest salary to lowest.","SELECT * FROM employees ORDER BY salary DESC","o"],["The 3 most recently hired employees.","SELECT * FROM employees ORDER BY hired DESC LIMIT 3","o"],["How many devices do we have? (COUNT)","SELECT COUNT(*) FROM devices","r"],["The number of devices per type (type and its count).","SELECT type, COUNT(*) FROM devices GROUP BY type","r"],["The average salary per department dept_id.","SELECT dept_id, AVG(salary) FROM employees GROUP BY dept_id","r"],["Types that have more than one device (HAVING).","SELECT type, COUNT(*) FROM devices GROUP BY type HAVING COUNT(*)>1","r"],["The highest temperature recorded for each device in readings.","SELECT device_id, MAX(temp) FROM readings GROUP BY device_id","r"]],
 join:[["Each employee's name and their department's name (employees with no department don't appear).","SELECT e.name, d.name FROM employees e JOIN departments d ON e.dept_id=d.id","r"],["All employees with their department name, even those with no department (LEFT JOIN).","SELECT e.name, d.name FROM employees e LEFT JOIN departments d ON e.dept_id=d.id","r"],["The title of every open ticket and the name of its device.","SELECT t.title, v.name FROM tickets t JOIN devices v ON t.device_id=v.id WHERE t.status='open'","r"],["The number of tickets per device, by name.","SELECT v.name, COUNT(*) FROM tickets t JOIN devices v ON t.device_id=v.id GROUP BY v.name","r"],["Devices that have no ticket at all (LEFT JOIN with IS NULL).","SELECT v.name FROM devices v LEFT JOIN tickets t ON t.device_id=v.id WHERE t.id IS NULL","r"],["The ticket title, the device name, and the name of the employee who opened it (joining three tables).","SELECT t.title, v.name, e.name FROM tickets t JOIN devices v ON t.device_id=v.id JOIN employees e ON t.employee_id=e.id","r"]],
 modify:[["Add a new device: name CAM-03, type camera, department 2, address 192.168.20.7.","SELECT name,type,dept_id,ip FROM devices WHERE name='CAM-03'","s",[["CAM-03","camera",2,"192.168.20.7"]]],["Change the status of SRV-02 to online.","SELECT status FROM devices WHERE name='SRV-02'","s",[["online"]]],["Raise the salary of every technician (role = 'Technician') by 50.","SELECT name,salary FROM employees WHERE role='Technician' ORDER BY id","s",[["Mazen",900],["Wassim",920]]],["Delete only the closed tickets.","SELECT COUNT(*) FROM tickets WHERE status='closed'","s",[[0]]],["Make sure the open tickets are still there (6 tickets).","SELECT COUNT(*) FROM tickets WHERE status='open'","s",[[6]]]],
 tx:[["Move 100 from Samer's account (1) to Reem's account (2): two UPDATE commands inside BEGIN … COMMIT.","SELECT balance FROM accounts ORDER BY id","s",[[400],[400],[0]]],["Record this transfer in the transfers table (from_id, to_id and amount).","SELECT from_id,to_id,amount FROM transfers","s",[[1,2,100]]],["Try withdrawing 50 from Khaled (3): the CHECK constraint will refuse it. Then show the total held in all accounts: it must stay 800.","SELECT SUM(balance) FROM accounts","r"],["Start a transaction, deduct 30 from Reem, then SAVEPOINT s1, then deduct 1000 (it will fail), then ROLLBACK TO s1, then add 30 to Khaled and COMMIT.","SELECT balance FROM accounts ORDER BY id","s",[[400],[370],[30]]]],
 cte:[["Employees whose salary is above the average salary (a subquery): name and salary.","SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees)","r"],["Names of devices that have an open ticket (IN with a subquery).","SELECT name FROM devices WHERE id IN (SELECT device_id FROM tickets WHERE status='open')","r"],["Departments with no devices at all (NOT EXISTS).","SELECT name FROM departments d WHERE NOT EXISTS (SELECT 1 FROM devices v WHERE v.dept_id = d.id)","r"],["Using WITH: count the tickets for each device, then show the device name and its count for those with more than one ticket.","WITH c AS (SELECT device_id, COUNT(*) AS n FROM tickets GROUP BY device_id) SELECT v.name, c.n FROM c JOIN devices v ON v.id = c.device_id WHERE c.n > 1","r"],["Generate the numbers 1 to 10 with WITH RECURSIVE.","WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 10) SELECT i FROM n","r"]],
 win:[["Rank employees within each department by salary: name, department, salary and RANK().","SELECT name, dept_id, salary, RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) FROM employees","r"],["The highest-paid employee in each department (ROW_NUMBER inside WITH, excluding employees with no department): name, department and salary.","WITH r AS (SELECT name, dept_id, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn FROM employees WHERE dept_id IS NOT NULL) SELECT name, dept_id, salary FROM r WHERE rn = 1","r"],["The running total of salaries by hire date: name, date and running total.","SELECT name, hired, SUM(salary) OVER (ORDER BY hired) FROM employees","r"],["For device 2's readings: time, temperature and the difference from the previous reading (LAG).","SELECT ts, temp, temp - LAG(temp) OVER (ORDER BY ts) FROM readings WHERE device_id = 2","r"],["For device 1's readings: time, temperature and the average of the last 3 readings (a moving average).","SELECT ts, temp, AVG(temp) OVER (ORDER BY ts ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) FROM readings WHERE device_id = 1","r"]],
 vtc:[["Create a view called open_tickets showing the title of each open ticket and its device's name.","SELECT COUNT(*) FROM sqlite_master WHERE type='view' AND name='open_tickets'","s",[[1]]],["Create a spare_parts table with id, name and qty, with a CHECK(qty >= 0) constraint.","SELECT COUNT(*) FROM sqlite_master WHERE name='spare_parts' AND sql LIKE '%CHECK%'","s",[[1]]],["Create a device_log(device_id, old_status, new_status, at) table, then an AFTER UPDATE OF status ON devices trigger that writes to it, then change any device's status.","SELECT (SELECT COUNT(*) FROM sqlite_master WHERE type='trigger') > 0 AND (SELECT COUNT(*) FROM device_log) > 0","s",[[1]]],["Turn on foreign keys for this connection: PRAGMA foreign_keys = ON.","PRAGMA foreign_keys","s",[[1]]]],
 plan:[["Read the plan for a query on one device's readings before any index: EXPLAIN QUERY PLAN followed by the query.","EXPLAIN QUERY PLAN SELECT * FROM readings WHERE device_id = 2 AND ts > '2026-12-01 10:00'","r"],["Create a composite index on readings(device_id, ts).","SELECT COUNT(*) FROM sqlite_master WHERE type='index' AND tbl_name='readings' AND sql LIKE '%device_id%ts%'","s",[[1]]],["Read the same plan again: you should see SEARCH instead of SCAN.","EXPLAIN QUERY PLAN SELECT * FROM readings WHERE device_id = 2 AND ts > '2026-12-01 10:00'","r"]],
 mig:[["Migration 003: add the serial column to devices (ALTER TABLE … ADD COLUMN).","SELECT COUNT(*) FROM pragma_table_info('devices') WHERE name='serial'","s",[[1]]],["Fill in the old values: serial = 'SN-' || id for all devices.","SELECT COUNT(*) FROM devices WHERE serial IS NULL","s",[[0]]],["Create the table schema_migrations(version TEXT PRIMARY KEY, applied TEXT) and record '003_add_serial' in it.","SELECT version FROM schema_migrations","s",[["003_add_serial"]]]],
 ts:[["Average temperature of each device per day: device_id, the day date(ts), and the average rounded to one decimal place.","SELECT device_id, date(ts) AS d, ROUND(AVG(temp),1) FROM readings GROUP BY device_id, d","r"],["The latest reading time for each device.","SELECT device_id, MAX(ts) FROM readings GROUP BY device_id","r"],["Show each device as a JSON document: json_object('name', name, 'ip', ip).","SELECT json_object('name', name, 'ip', ip) FROM devices","r"]],
 api:[]
};
U.sqlTasks=TASKS;

/* ================= SQL console ================= */
L.sql=function(el){var set=el.dataset.tasks||"basics",tasks=TASKS[set]||[];U.lab(el,"Live SQL editor: a real database (SQLite) inside the browser");
 var wrap=U.el("div","sqlwrap",null,el),side=U.el("div","sqlside",'<b>Tables</b>',wrap),main=U.el("div","sqlmain",null,wrap);
 var ta=document.createElement("textarea");ta.className="sqled";ta.dir="ltr";ta.spellcheck=false;ta.rows=5;ta.value=el.dataset.start||"SELECT * FROM devices;";main.appendChild(ta);
 var row=U.el("div","seg",null,main),run=U.el("button","btn primary","▶ Run (Ctrl+Enter)",row),rst=U.el("button","btn","↺ Reset the database",row);run.type=rst.type="button";
 var out=U.el("div","sqlout",'<p class="note">⏳ Loading the database engine…</p>',main);
 var tbox=null,done={},cnt=0,db=null,SQL=null;
 if(tasks.length){tbox=U.el("div","sqltasks",'<h4>Tasks</h4>',el);tasks.forEach(function(t,i){var r=U.el("div","sqltask",'<i>'+(i+1)+'</i><span>'+t[0]+'</span><button type="button" class="btn">Hint</button>',tbox);r.querySelector("button").onclick=function(){var c=r.querySelector("code");if(c){c.remove();return;}U.el("code",null,esc(t[1]),r).dir="ltr";};t.row=r;});}
 function check(){if(!tasks.length)return;tasks.forEach(function(t,i){if(done[i])return;var ok=false;try{
   if(t[2]==="s"){ok=same(norm(db.exec(t[1])),t[3],true);}
   else{var exp=norm(db.exec(t[1]));ok=last&&same(last,exp,t[2]==="o");}
  }catch(e){}
  if(ok){done[i]=1;cnt++;t.row.classList.add("ok");t.row.querySelector("i").textContent="✓";}});
  var st={done:cnt,total:tasks.length};for(var k in done)st["t"+k]=true;U.emit("sql",st);}
 var last=null;
 function exec(){if(!db)return;var q=ta.value.trim();if(!q)return;var t0=performance.now();
  try{var res=db.exec(q);var ms=(performance.now()-t0).toFixed(1);last=res.length?norm(res):null;out.innerHTML=renderRes(res)+'<p class="cap" dir="ltr">'+ms+' ms</p>';U.event("sql",1);}
  catch(e){last=null;var tip=errAr(e.message);out.innerHTML='<div class="sqlerr"><b>Error:</b> <code dir="ltr">'+esc(e.message)+'</code>'+(tip?'<p>💡 '+tip+'</p>':'')+'</div>';}
  check();}
 run.onclick=exec;ta.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();exec();}});
 rst.onclick=function(){if(!SQL)return;db=newDb(SQL);out.innerHTML='<p class="note">✓ The database is back to its original state.</p>';drawSide();};
 function drawSide(){var r=db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");side.innerHTML='<b>Tables</b>';(r[0]?r[0].values:[]).forEach(function(v){var n=v[0];var cols=db.exec("PRAGMA table_info("+n+")")[0].values.map(function(c){return c[1];});var c=db.exec("SELECT COUNT(*) FROM "+n)[0].values[0][0];
   var a=U.el("button","sqltbl",'<b dir="ltr">'+n+'</b> <small>'+c+' rows</small><small dir="ltr">'+cols.join(", ")+'</small>',side);a.type="button";a.onclick=function(){ta.value="SELECT * FROM "+n+" LIMIT 20;";exec();};});}
 sqlReady().then(function(S){SQL=S;db=newDb(S);el._db=function(){return db;};drawSide();exec();}).catch(function(){out.innerHTML='<p class="sqlerr">Could not load the engine.</p>';});
 el._run=function(q){ta.value=q;exec();};
 U.emit("sql",{done:0,total:tasks.length});};

/* ================= table anatomy ================= */
L.dbanatomy=function(el){U.lab(el,"Anatomy of a table: click any part");
 var rows=[[1,"SRV-01","server",1,"192.168.1.10"],[2,"SRV-02","server",1,"192.168.1.11"],[3,"SW-CORE","switch",1,"192.168.1.2"],[4,"PRN-01","printer",4,"192.168.1.50"]],cols=["id","name","type","dept_id","ip"];
 var info={id:"🔑 <b>PRIMARY KEY:</b> a unique number for each row that never repeats and is never empty. With it we point to the row from anywhere.",name:"A TEXT column: the device's name. The NOT NULL constraint prevents leaving it empty.",type:"A text column that categorizes the device. Repeated categories like these can be moved to their own table.",dept_id:"🔗 <b>FOREIGN KEY:</b> a number pointing to a row in the departments table. This is how tables are linked instead of repeating the department name.",ip:"A column with a UNIQUE constraint: two devices can't have the same address.",row:"📄 <b>A row (record):</b> one device with all its information.",col:"📊 <b>A column (field):</b> one kind of information for every device, with a fixed data type."};
 var seen={},t='<div class="tablewrap"><table class="t anat" dir="ltr"><thead><tr>'+cols.map(function(c){return '<th data-k="'+c+'">'+c+'</th>';}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return '<tr data-k="row">'+r.map(function(x,i){return '<td data-k="'+(i===0?"id":i===3?"dept_id":"col")+'">'+x+'</td>';}).join("")+'</tr>';}).join("")+'</tbody></table></div>';
 U.el("div",null,t,el);var fb=U.el("div","box idea",'<p>Click a column header, a cell, or a row.</p>',el);
 el.querySelectorAll("th,td").forEach(function(c){c.style.cursor="pointer";c.onclick=function(e){var k=c.dataset.k;if(c.tagName==="TD"&&k==="col")k=e.altKey?"col":"row";fb.innerHTML="<p>"+info[k]+"</p>";seen[k]=1;el.querySelectorAll(".hl").forEach(function(x){x.classList.remove("hl");});if(k==="row")c.parentNode.classList.add("hl");else c.classList.add("hl");U.emit("dbanatomy",{seen:Object.keys(seen).length});};});
 U.emit("dbanatomy",{seen:0});};

/* ================= JOIN visualizer ================= */
L.joinviz=function(el){U.lab(el,"How does a JOIN work?");
 var E=[[1,"Samer",1],[2,"Reem",1],[3,"Lina",2],[4,"Dana",null]],D=[[1,"IT"],[2,"Maintenance"],[3,"Sales"]],tried={};
 var seg=U.seg(el,[["inner","INNER JOIN"],["left","LEFT JOIN"],["right","RIGHT JOIN"],["full","FULL JOIN"]],"inner",draw,"kind");
 var g=U.el("div","joingrid",null,el),txt=U.el("div","note",null,el);
 function draw(k){k=k||seg.value;tried[k]=1;var res=[],usedD={};
  E.forEach(function(e){var m=D.filter(function(d){return d[0]===e[2];});if(m.length){m.forEach(function(d){res.push([e[1],d[1],"m"]);usedD[d[0]]=1;});}else if(k==="left"||k==="full")res.push([e[1],"NULL","l"]);});
  if(k==="right"||k==="full")D.forEach(function(d){if(!usedD[d[0]])res.push(["NULL",d[1],"r"]);});
  if(k==="right")res=res.filter(function(r){return r[2]!=="l";});
  var t1='<div><b>employees</b><table class="t" dir="ltr"><tr><th>name</th><th>dept_id</th></tr>'+E.map(function(e){var m=D.some(function(d){return d[0]===e[2];});return '<tr class="'+(m?"jm":"jl")+'"><td>'+e[1]+'</td><td>'+(e[2]==null?"NULL":e[2])+'</td></tr>';}).join("")+'</table></div>';
  var t2='<div><b>departments</b><table class="t" dir="ltr"><tr><th>id</th><th>name</th></tr>'+D.map(function(d){var m=E.some(function(e){return e[2]===d[0];});return '<tr class="'+(m?"jm":"jr")+'"><td>'+d[0]+'</td><td>'+d[1]+'</td></tr>';}).join("")+'</table></div>';
  var t3='<div><b>Result ('+res.length+' rows)</b><table class="t" dir="ltr"><tr><th>e.name</th><th>d.name</th></tr>'+res.map(function(r){return '<tr class="j'+r[2]+'"><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>';}).join("")+'</table></div>';
  g.innerHTML=t1+t2+t3;
  txt.innerHTML={inner:"Keeps only the rows that have a match in both tables. Dana (no department) and Sales (no employees) disappear.",left:"Every row of the left table (employees); anything without a match gets NULL. Dana appears.",right:"Every row of the right table (departments). Sales appears with no employee. (Modern SQLite supports it; many people write it as a LEFT JOIN with the tables swapped.)",full:"Everything from both sides: the matches, and whatever has no partner on either side."}[k];
  U.emit("joinviz",{n:Object.keys(tried).length});}
 draw();};

/* ================= index / performance ================= */
L.idx=function(el){U.lab(el,"Index lab: a million rows… or close to it");
 var n=U.controls(el,[{id:"n",label:"The number of rows",min:1,max:4,value:2,fmt:function(v){return ["","10 thousand","50 thousand","100 thousand","200 thousand"][v];}}]);
 var row=U.el("div","seg",null,el),mk=U.el("button","btn primary","1) Create the table",row),q=U.el("button","btn","2) Search for device 777",row),ix=U.el("button","btn","3) Create an index",row),dr=U.el("button","btn","Drop the index",row);[mk,q,ix,dr].forEach(function(b){b.type="button";});
 var cards=U.cards(el,[["rows","Rows"],["ms","Search time"],["plan","Query plan"],["cmp","Approx. comparisons"]]);var log=U.el("div","code",null,el);log.textContent="-- Press 1 to create the big readings table";
 var db=null,N=0,st={};
 function sizes(){return [0,1e4,5e4,1e5,2e5][n.v("n")];}
 mk.onclick=function(){sqlReady().then(function(S){if(db)db.close();db=new S.Database();N=sizes();var t0=performance.now();db.run("CREATE TABLE big(id INTEGER PRIMARY KEY, device_id INTEGER, ts INTEGER, temp REAL); WITH RECURSIVE c(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM c WHERE i<"+N+") INSERT INTO big(device_id,ts,temp) SELECT abs(random())%5000, i, 30+abs(random())%40 FROM c;");cards.set("rows",N.toLocaleString("en"));log.textContent="CREATE TABLE big(...) -- "+N+" rows in "+(performance.now()-t0).toFixed(0)+" ms";st.made=1;U.emit("idx",st);});};
 q.onclick=function(){if(!db)return;var sql="SELECT COUNT(*), AVG(temp) FROM big WHERE device_id = 777";var plan=db.exec("EXPLAIN QUERY PLAN "+sql)[0].values.map(function(v){return v[3];}).join(" | ");var best=1e9,r;for(var k=0;k<3;k++){var t0=performance.now();r=db.exec(sql);best=Math.min(best,performance.now()-t0);}
  var useIdx=/INDEX/i.test(plan);cards.set("ms",best.toFixed(2)+" ms",useIdx?"var(--ok)":"var(--warn)");cards.set("plan",useIdx?"Index search (SEARCH)":"Full scan (SCAN)",useIdx?"var(--ok)":"var(--warn)");cards.set("cmp",useIdx?"~"+Math.ceil(Math.log2(N))+" (tree)":"~"+N.toLocaleString("en")+" (every row)");
  log.textContent=sql+";\n-- result: "+JSON.stringify(r[0].values[0])+"\nEXPLAIN QUERY PLAN → "+plan;if(useIdx){st.fast=best;}else st.slow=best;st.q=(st.q||0)+1;U.emit("idx",st);};
 ix.onclick=function(){if(!db)return;var t0=performance.now();db.run("CREATE INDEX IF NOT EXISTS ix_dev ON big(device_id)");log.textContent="CREATE INDEX ix_dev ON big(device_id);  -- "+(performance.now()-t0).toFixed(0)+" ms (built once, updated on every insert)";st.idx=1;U.emit("idx",st);};
 dr.onclick=function(){if(!db)return;db.run("DROP INDEX IF EXISTS ix_dev");log.textContent="DROP INDEX ix_dev;";};
 U.emit("idx",{});};

/* ================= normalization ================= */
L.norm=function(el){U.lab(el,"Normalization: break up the repetitive table");
 var flat=[["1001","Samer","0933111222","Latakia","SRV-01","server","2026-11-01"],["1002","Samer","0933111222","Latakia","SW-CORE","switch","2026-11-03"],["1003","Reem","0944555666","Damascus","SRV-01","server","2026-11-05"],["1004","Samer","0933111222","Jableh","PRN-01","printer","2026-11-09"]];
 var cols=[["order_id","Order number","o"],["customer","Customer name","c"],["phone","Customer phone","c"],["city","Customer city","c"],["device","Device","p"],["dtype","Device type","p"],["date","Order date","o"]];
 U.el("p","cap","A \"flat\" table of maintenance orders. Notice the last line: the same Samer, but a different city! Which one is right? These are the \"anomalies\" of duplication.",el);
 U.el("div",null,'<div class="tablewrap"><table class="t" dir="ltr"><tr>'+cols.map(function(c){return '<th>'+c[0]+'</th>';}).join("")+'</tr>'+flat.map(function(r,i){return '<tr'+(i===3?' class="jl"':'')+'>'+r.map(function(x){return '<td>'+x+'</td>';}).join("")+'</tr>';}).join("")+'</table></div>',el);
 U.el("h4",null,"Assign each column to the right table:",el);var segs={};
 cols.forEach(function(c){var r=U.el("div","normrow",'<code dir="ltr">'+c[0]+'</code> <span>'+c[1]+'</span>',el);segs[c[0]]=U.seg(r,[["c","customers"],["p","devices"],["o","orders"]],"",function(){},"m");});
 var b=U.el("button","btn primary","Check",el);b.type="button";var fb=U.el("div","note",null,el),res=U.el("div",null,null,el);
 b.onclick=function(){var bad=cols.filter(function(c){return segs[c[0]].value!==c[2];});
  if(bad.length){fb.innerHTML="✗ "+bad.length+" columns in the wrong place. Think: does the information belong to the customer, to the device, or to this particular order?";fb.style.color="var(--warn)";U.emit("norm",{ok:false});return;}
  fb.innerHTML="✓ Excellent! And add two foreign keys to the orders table: customer_id and device_id. Now Samer's phone and city are written only once.";fb.style.color="var(--ok)";
  res.innerHTML='<div class="joingrid"><div><b>customers</b><table class="t" dir="ltr"><tr><th>id</th><th>name</th><th>phone</th><th>city</th></tr><tr><td>1</td><td>Samer</td><td>0933111222</td><td>Latakia</td></tr><tr><td>2</td><td>Reem</td><td>0944555666</td><td>Damascus</td></tr></table></div><div><b>devices</b><table class="t" dir="ltr"><tr><th>id</th><th>name</th><th>type</th></tr><tr><td>1</td><td>SRV-01</td><td>server</td></tr><tr><td>2</td><td>SW-CORE</td><td>switch</td></tr><tr><td>3</td><td>PRN-01</td><td>printer</td></tr></table></div><div><b>orders</b><table class="t" dir="ltr"><tr><th>id</th><th>customer_id</th><th>device_id</th><th>date</th></tr><tr><td>1001</td><td>1</td><td>1</td><td>2026-11-01</td></tr><tr><td>1002</td><td>1</td><td>2</td><td>2026-11-03</td></tr><tr><td>1003</td><td>2</td><td>1</td><td>2026-11-05</td></tr><tr><td>1004</td><td>1</td><td>3</td><td>2026-11-09</td></tr></table></div></div>';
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
 if(parts[0]!=="api")return R(404,{error:"Path not found"});
 if(parts[1]==="login"){if(method!=="POST")return R(405,{error:"Use POST"});if(body===undefined)return R(400,{error:"Invalid JSON"});if(!body||!body.username||!body.password)return R(422,{error:"username and password are required"});
  if(body.username==="admin"&&body.password==="admin123"){return R(200,{token:TOKEN,expires_in:3600});}return R(401,{error:"Wrong login details"});}
 if(parts[1]!=="devices"&&parts[1]!=="tickets")return R(404,{error:"Resource not found"});
 var tbl=parts[1],id=parts[2];
 if(tbl==="tickets"){if(method!=="GET")return R(405,{error:"Read-only"});if(id)return R(404,{error:"Not available"});return R(200,rows("SELECT * FROM tickets"+(qs.status?" WHERE status = ?":"")+" ORDER BY id",qs.status?[qs.status]:[]));}
 if(id&&parts[3]==="tickets"&&method==="GET"){return R(200,rows("SELECT id,title,status,priority FROM tickets WHERE device_id = ?",[+id]));}
 if(method==="GET"&&!id){var w=[],p=[];if(qs.status){w.push("status = ?");p.push(qs.status);}if(qs.type){w.push("type = ?");p.push(qs.type);}var lim=Math.min(+qs.limit||50,50);return R(200,rows("SELECT * FROM devices"+(w.length?" WHERE "+w.join(" AND "):"")+" ORDER BY id LIMIT "+lim,p));}
 if(method==="GET"&&id){var r=rows("SELECT * FROM devices WHERE id = ?",[+id]);return r.length?R(200,r[0]):R(404,{error:"No device with the number"+id});}
 if(method==="POST"||method==="PUT"||method==="PATCH"||method==="DELETE"){if(!auth)return R(401,{error:"The header Authorization: Bearer <token> is required"});if(!authed)return R(403,{error:"The token is invalid or expired"});}
 if(method==="POST"){if(id)return R(405,{error:"POST goes to the collection /api/devices, not to an item"});if(body===undefined)return R(400,{error:"Invalid JSON"});if(!body||!body.name||!body.type)return R(422,{error:"The fields name and type are required"});
  if(body.ip&&rows("SELECT id FROM devices WHERE ip = ?",[body.ip]).length)return R(409,{error:"Address already in use"});
  db.run("INSERT INTO devices(name,type,dept_id,ip,status) VALUES(?,?,?,?,?)",[body.name,body.type,body.dept_id||null,body.ip||null,body.status||"online"]);q("INSERT INTO devices(name,type,dept_id,ip,status) VALUES(?,?,?,?,?)",[body.name,body.type,body.dept_id||null,body.ip||null,body.status||"online"]);
  var nid=db.exec("SELECT last_insert_rowid()")[0].values[0][0];return R(201,rows("SELECT * FROM devices WHERE id = ?",[nid])[0]);}
 if(!id)return R(405,{error:"Specify the item number in the path"});
 var ex=rows("SELECT * FROM devices WHERE id = ?",[+id]);if(!ex.length)return R(404,{error:"No device with the number"+id});
 if(method==="DELETE"){db.run("DELETE FROM tickets WHERE device_id = ?",[+id]);db.run("DELETE FROM devices WHERE id = ?",[+id]);q("DELETE FROM devices WHERE id = ?",[+id]);return R(204,null);}
 if(body===undefined)return R(400,{error:"Invalid JSON"});if(!body||typeof body!=="object")return R(422,{error:"Send a JSON object"});
 var allowed=["name","type","dept_id","ip","status"],keys=Object.keys(body).filter(function(k){return allowed.indexOf(k)>=0;});
 if(method==="PUT"&&(!body.name||!body.type))return R(422,{error:"PUT replaces the whole item: name and type are required (use PATCH for a partial update)"});
 if(!keys.length)return R(422,{error:"No valid fields to update"});
 var sets=keys.map(function(k){return k+" = ?";}).join(", "),vals=keys.map(function(k){return body[k];});db.run("UPDATE devices SET "+sets+" WHERE id = ?",vals.concat([+id]));q("UPDATE devices SET "+sets+" WHERE id = ?",vals.concat([+id]));
 return R(200,rows("SELECT * FROM devices WHERE id = ?",[+id])[0]);}

var API_TASKS={
 basic:[["Fetch all devices: <code dir=\"ltr\">GET /api/devices</code>","s.g200list"],["Fetch device number 3","s.gone"],["Request a device that doesn't exist and get a 404","s.g404"],["Filter the devices that are off: <code dir=\"ltr\">?status=offline</code>","s.gfilter"],["Try adding a device without logging in: notice the 401","s.g401"],["Log in with <code dir=\"ltr\">POST /api/login</code> using the account <code dir=\"ltr\">admin / admin123</code>","s.login"],["Add a device with the token and get a 201","s.created"]],
 full:[["Log in, then change a device's status with PATCH","s.patched"],["Replace a whole device with PUT","s.put"],["Delete a device and get a 204","s.deleted"],["Send broken JSON and get a 400","s.g400"],["Send a request with missing fields and get a 422","s.g422"],["Fetch a device's tickets: <code dir=\"ltr\">/api/devices/2/tickets</code>","s.sub"]]};
L.api=function(el){var set=el.dataset.tasks||"basic";U.lab(el,"API client: send realistic HTTP requests to a demo server on top of a database");
 var bar=U.el("div","apibar",null,el);var m=document.createElement("select");m.className="dbin";["GET","POST","PUT","PATCH","DELETE"].forEach(function(x){var o=document.createElement("option");o.textContent=x;m.appendChild(o);});m.style.minWidth="90px";bar.appendChild(m);
 var url=document.createElement("input");url.className="dbin";url.dir="ltr";url.value="/api/devices";url.style.flex="1";bar.appendChild(url);var send=U.el("button","btn primary","Send",bar);send.type="button";
 var ex=U.el("div","seg",null,el);[["All devices","GET","/api/devices",""],["Device 3","GET","/api/devices/3",""],["Offline","GET","/api/devices?status=offline",""],["Log in","POST","/api/login",'{\n  "username": "admin",\n  "password": "admin123"\n}'],["Add a device","POST","/api/devices",'{\n  "name": "CAM-09",\n  "type": "camera",\n  "ip": "192.168.20.9"\n}'],["Partial update","PATCH","/api/devices/2",'{\n  "status": "online"\n}'],["Delete","DELETE","/api/devices/12",""]].forEach(function(e){var b=U.el("button",null,e[0],ex);b.type="button";b.onclick=function(){m.value=e[1];url.value=e[2];bd.value=e[3];};});
 var cols=U.el("div","apicols",null,el),left=U.el("div",null,null,cols),right=U.el("div",null,null,cols);
 U.el("b",null,"Headers",left);var hd=document.createElement("textarea");hd.className="sqled";hd.dir="ltr";hd.rows=2;hd.value="Content-Type: application/json";left.appendChild(hd);
 var tok=U.el("button","btn","➕ Add the login token",left);tok.type="button";tok.disabled=true;
 U.el("b",null,"Request body (JSON)",left);var bd=document.createElement("textarea");bd.className="sqled";bd.dir="ltr";bd.rows=6;left.appendChild(bd);
 U.el("b",null,"Response",right);var resp=U.el("div","code",'— send a request —',right);U.el("b",null,"What the server ran on the database",right);var sqlv=U.el("div","code","",right);
 U.el("b",null,"The same request from the command line",el);var curl=U.el("div","code","",el);
 var st={},token=null,db=null,tb=null,tasks=API_TASKS[set]||[];
 if(tasks.length){tb=U.el("div","sqltasks",'<h4>Tasks</h4>',el);tasks.forEach(function(t,i){t.row=U.el("div","sqltask",'<i>'+(i+1)+'</i><span>'+t[0]+'</span>',tb);t.fn=new Function("s","return "+t[1]);});}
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
var BROKEN=[['{\n  "name": "SRV-01",\n  "type": "server",\n}',"A trailing comma after the last item: JSON doesn't allow it."],["{\n  'name': 'SRV-01'\n}","JSON accepts double quotes \" only."],['{\n  name: "SRV-01"\n}',"Key names must be in quotes."],['{\n  "ports": [22, 80 443]\n}',"A missing comma between array items."],['{\n  "online": True,\n  "ip": null\n}',"Booleans are lowercase: true and false."],['{\n  "device": {\n    "id": 7,\n    "tags": ["cam", "hall"]\n  \n}',"A closing brace } is missing at the end."]];
L.json=function(el){U.lab(el,"JSON doctor: fix the broken data");var i=0,fixed=0,ok={};
 var info=U.el("div","note",null,el),ta=document.createElement("textarea");ta.className="sqled";ta.dir="ltr";ta.rows=8;el.appendChild(ta);var st=U.el("div","note",null,el),tree=U.el("div","code",null,el);
 var row=U.el("div","seg",null,el),pv=U.el("button","btn","Previous",row),nx=U.el("button","btn","Next",row),hint=U.el("button","btn","Hint",row);[pv,nx,hint].forEach(function(b){b.type="button";});
 function load(){ta.value=BROKEN[i][0];info.innerHTML="<b>Case"+(i+1)+" of"+BROKEN.length+"</b> · fixed"+fixed;chk();}
 function chk(){try{var o=JSON.parse(ta.value);st.textContent="✓ Valid JSON";st.style.color="var(--ok)";tree.textContent=JSON.stringify(o,null,2);if(!ok[i]){ok[i]=1;fixed++;info.innerHTML="<b>Case"+(i+1)+" of"+BROKEN.length+"</b> · fixed"+fixed;U.emit("json",{fixed:fixed});}}
  catch(e){var mm=/position (\d+)/.exec(e.message),pos=mm?+mm[1]:-1,line=pos>=0?ta.value.slice(0,pos).split("\n").length:"?";st.textContent="✗ Invalid — near line"+line+" ("+e.message+")";st.style.color="var(--bad)";tree.textContent="";}}
 ta.oninput=chk;pv.onclick=function(){i=(i+BROKEN.length-1)%BROKEN.length;load();};nx.onclick=function(){i=(i+1)%BROKEN.length;load();};hint.onclick=function(){st.textContent="💡 "+BROKEN[i][1];st.style.color="var(--warn)";};
 load();U.emit("json",{fixed:0});};

/* ================= REST design game ================= */
var REST=[["Show the list of all employees","GET","/employees"],["Show employee number 7","GET","/employees/7"],["Add a new employee","POST","/employees"],["Change only employee 7's phone number","PATCH","/employees/7"],["Delete employee 7","DELETE","/employees/7"],["Show the tickets for device 3","GET","/devices/3/tickets"],["Replace all of device 3's data","PUT","/devices/3"],["Search for devices of type camera","GET","/devices?type=camera"]];
L.restgame=function(el){U.lab(el,"Design the request: which method and which path?");var i=0,right=0;
 var q=U.el("div","box idea",null,el),ms=U.seg(el,[["GET","GET"],["POST","POST"],["PUT","PUT"],["PATCH","PATCH"],["DELETE","DELETE"]],"",function(){test();},"m");
 var paths=U.el("div","seg",null,el),fb=U.el("div","note",null,el),pick=null;
 function load(){var r=REST[i];q.innerHTML="<p><b>"+(i+1)+"/"+REST.length+":</b> "+r[0]+"</p>";ms.set("");pick=null;paths.innerHTML="";
  var opts=[r[2]];REST.forEach(function(x){if(opts.indexOf(x[2])<0&&opts.length<4&&Math.random()<0.6)opts.push(x[2]);});["/getEmployees","/employees/delete/7","/deleteEmployee?id=7"].forEach(function(x){if(opts.length<5)opts.push(x);});opts.sort(function(){return Math.random()-.5;});
  opts.forEach(function(p){var b=U.el("button",null,'<code dir="ltr">'+p+'</code>',paths);b.type="button";b.onclick=function(){pick=p;[].forEach.call(paths.children,function(c){c.classList.toggle("on",c===b);});test();};});fb.textContent="";}
 function test(){if(!pick||!ms.value)return;var r=REST[i],ok=ms.value===r[1]&&pick===r[2];if(ok){right++;fb.innerHTML="✓ Correct: <code dir=\"ltr\">"+r[1]+" "+r[2]+"</code>";fb.style.color="var(--ok)";U.emit("restgame",{right:right});setTimeout(function(){i=(i+1)%REST.length;load();},1300);}
  else{fb.innerHTML="✗ Not quite. Remember: the path is a noun (plural resources), and the verb is the method.";fb.style.color="var(--warn)";}}
 load();U.emit("restgame",{right:0});};

/* ================= SQL injection (defensive) ================= */
L.sqli=function(el){U.lab(el,"Why do we use parameterized queries? (Protection against SQL injection)");
 var mode=U.seg(el,[["bad","❌ Code that pastes text into the query"],["good","✅ Code that uses ? parameters"]],"bad",show,"mode");
 var f=U.el("div","apicols",null,el),a=U.el("div",null,null,f),b=U.el("div",null,null,f);
 U.el("label",null,"Username",a);var u=document.createElement("input");u.className="dbin";u.dir="ltr";u.value="reem";a.appendChild(u);
 U.el("label",null,"The password",a);var p=document.createElement("input");p.className="dbin";p.dir="ltr";p.value="password";a.appendChild(p);
 var go=U.el("button","btn primary","Log in",a);go.type="button";var res=U.el("div","note",null,a);
 U.el("b",null,"The code on the server",b);var code=U.el("div","code",null,b);U.el("b",null,"The query that reached the database",b);var qv=U.el("div","code",null,b);
 var tries=U.el("div","seg",null,el);[["A normal user","reem","password"],["A wrong password","reem","123"],["A quote that breaks the query","admin' --","x"]].forEach(function(t){var bb=U.el("button",null,t[0],tries);bb.type="button";bb.onclick=function(){u.value=t[1];p.value=t[2];run();};});
 var st={},db=null;
 function show(){code.textContent=mode.value==="bad"?'// ❌ Dangerous\nconst q = "SELECT * FROM users WHERE username = \'" + user\n        + "\' AND password_hash = \'" + sha256(pass) + "\'";\ndb.all(q);':'// ✅ Safe\nconst q = "SELECT * FROM users WHERE username = ? AND password_hash = ?";\ndb.all(q, [user, sha256(pass)]);   // values are sent separately: never interpreted as commands';}
 function run(){if(!db)return;var h=U.sha256?U.sha256(p.value):"";var r,sql;
  try{if(mode.value==="bad"){sql="SELECT * FROM users WHERE username = '"+u.value+"' AND password_hash = '"+h+"'";r=db.exec(sql);r=r.length?r[0].values:[];}
   else{sql="SELECT * FROM users WHERE username = ? AND password_hash = ?   -- params: ["+JSON.stringify(u.value)+", \""+h.slice(0,12)+"…\"]";var s=db.prepare("SELECT * FROM users WHERE username = ? AND password_hash = ?");s.bind([u.value,h]);r=[];while(s.step())r.push(s.get());s.free();}
   qv.textContent=sql;
   if(r.length){var adm=r[0][3]===1;res.innerHTML="✓ Logged in as <b dir=\"ltr\">"+r[0][1]+"</b>"+(adm?" (an admin!)":"");res.style.color=adm&&u.value.indexOf("'")>=0?"var(--bad)":"var(--ok)";if(u.value.indexOf("'")>=0&&mode.value==="bad"){st.broke=1;res.innerHTML+=" — the quote changed the meaning of the query and bypassed the password check. That's why we never paste text.";}}
   else{res.textContent="✗ Login rejected";res.style.color="var(--warn)";if(u.value.indexOf("'")>=0&&mode.value==="good")st.safe=1;}}
  catch(e){qv.textContent=sql;res.textContent="Query error:"+e.message+" — an error like this alone tells an attacker the code is fragile.";res.style.color="var(--bad)";}
  U.emit("sqli",st);}
 go.onclick=run;show();sqlReady().then(function(S){db=newDb(S);});U.emit("sqli",{});};
})();
