/* Web track, senior part: circuit breaker, queues, traces, load, expand/contract, system design */
(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function el(t,c,h,p){return U.el(t,c,h,p);}
function btn(p,t,c){var b=el("button",c||"btn",t,p);b.type="button";return b;}
function rng(seed){var s=seed>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function pct(a,q){if(!a.length)return 0;var b=a.slice().sort(function(x,y){return x-y;});return b[Math.min(b.length-1,Math.floor(q*b.length))];}
function canvas(host,h){var c=el("canvas","w3c",null,host),W=Math.min(host.clientWidth||640,900),d=window.devicePixelRatio||1;c.width=W*d;c.height=h*d;c.style.width=W+"px";c.style.height=h+"px";var g=c.getContext("2d");g.scale(d,d);return {c:c,g:g,W:W,H:h};}
function css(v,f){var s=getComputedStyle(document.documentElement).getPropertyValue(v);return (s&&s.trim())||f;}

/* ================= 1. Circuit breaker simulator ================= */
L.breakerlab=function(host){U.lab(host,"Resilience simulator: timeout + retries + circuit breaker");
 var S={fastFail:0,recovered:0,runs:0};
 var sc=U.seg(host,[["ok","✅ Healthy"],["flaky","😵 Fails 30%"],["slow","🐢 Slow 2 s"],["down","💀 Down"],["outage","💀→✅ Outage, then recovery"]],"outage",run,"brk");
 var ctl=U.controls(host,[{id:"timeout",label:"Timeout (ms)",min:100,max:3000,step:100,value:500},{id:"retries",label:"Retries",min:0,max:3,value:2},
  {id:"thr",label:"Breaker threshold (0 = no breaker)",min:0,max:10,value:3},{id:"cool",label:"Cooldown (ms)",min:500,max:5000,step:250,value:1500}],run);
 var tl=el("div","w3tl",null,host),stats=el("div","w3stats",null,host),note=el("p","note",null,host);
 function provider(t,mode,r){var fail=0,lat=40+r()*40;
  if(mode==="flaky")fail=r()<0.3;else if(mode==="slow")lat=1800+r()*600;else if(mode==="down")fail=1;else if(mode==="outage")fail=t>1500&&t<6000;
  return {fail:fail,lat:fail?20:lat};}
 function run(){var mode=sc.value,TO=ctl.v("timeout"),RT=ctl.v("retries"),TH=ctl.v("thr"),CD=ctl.v("cool"),r=rng(7);
  var state="closed",fails=0,openedAt=0,calls=0,res=[],hist=[],sawOpen=false,closedAfterOpen=false;
  for(var i=0;i<50;i++){var t=i*200,o={t:t,ms:0,kind:"ok",tries:0};
   if(TH>0&&state==="open"){if(t-openedAt<CD){o.kind="fast";o.ms=1;res.push(o);hist.push(state);continue;}state="half";}
   var ok=false,elapsed=0;
   for(var a=0;a<=RT;a++){o.tries++;calls++;var p=provider(t+elapsed,mode,r);if(p.lat>TO){elapsed+=TO;}else{elapsed+=p.lat;if(!p.fail){ok=true;break;}}
    if(a<RT)elapsed+=50*Math.pow(2,a);if(TH>0&&state==="half")break;}
   o.ms=Math.round(elapsed);o.kind=ok?(o.tries>1?"retry":"ok"):(elapsed>=TO&&mode==="slow"?"timeout":"fail");
   if(TH>0){if(ok){if(state==="half"&&sawOpen)closedAfterOpen=true;state="closed";fails=0;}else{fails++;if(state==="half"||fails>=TH){state="open";openedAt=t+elapsed;sawOpen=true;}}}
   res.push(o);hist.push(state);}
  tl.innerHTML="";res.forEach(function(o,k){var s=el("span",o.kind,o.kind==="fast"?"⚡":o.kind==="ok"?"✓":o.kind==="retry"?"↻":o.kind==="timeout"?"⏱":"✗",tl);s.title="t="+o.t+"ms · "+o.ms+"ms · "+o.tries+" calls · breaker "+hist[k];});
  var okN=res.filter(function(o){return o.kind==="ok"||o.kind==="retry";}).length,fast=res.filter(function(o){return o.kind==="fast";}).length,lat=res.map(function(o){return o.ms;});
  stats.innerHTML='<b>'+okN+'/50</b> succeeded · <b>'+fast+'</b> rejected immediately ⚡ · p95 = <b dir="ltr">'+pct(lat,0.95)+' ms</b> · provider calls: <b>'+calls+'</b> <span class="cap">(pressure on a struggling service)</span>';
  note.innerHTML=mode==="slow"&&TO>=2000?"⚠ The timeout is longer than the provider's response time: every request waits two seconds while holding a connection and memory. Shorten the timeout.":
   mode==="down"&&TH===0?"⚠ No breaker: every request hits the dead provider "+(RT+1)+" times. This is the \"retry storm\" that keeps it from recovering.":
   mode==="outage"&&closedAfterOpen?"✓ Notice: the breaker opened during the outage and failed fast, then tried a request (half-open) after the cooldown, and closed again after recovery.":
   "Hover over any square to see its details. ⚡ immediate rejection by the breaker · ↻ succeeded after a retry · ⏱ timed out · ✗ failed.";
  S.runs++;if(fast>=5)S.fastFail=Math.max(S.fastFail,fast);if(closedAfterOpen)S.recovered=1;U.emit("breakerlab",S);}
 run();};

/* ================= 2. Queue / workers simulator ================= */
L.queuelab=function(host){U.lab(host,"Queue simulator: producer, workers, retries, and the dead-letter queue");
 var S={stable:0,dlq:0,runs:0};
 var ctl=U.controls(host,[{id:"rate",label:"Job arrivals (jobs/s)",min:1,max:60,value:20},{id:"workers",label:"Number of workers",min:1,max:20,value:2},
  {id:"job",label:"Job time (ms)",min:20,max:1000,step:10,value:200},{id:"fail",label:"Failure rate %",min:0,max:60,value:10},{id:"att",label:"Max attempts",min:1,max:6,value:3}],run);
 var cv=el("div",null,null,host),stats=el("div","w3stats",null,host),note=el("p","note",null,host);
 function run(){var rate=ctl.v("rate"),Wn=ctl.v("workers"),job=ctl.v("job"),F=ctl.v("fail")/100,A=ctl.v("att"),r=rng(3),T=30000,dt=50;
  var q=[],busy=new Array(Wn).fill(0),done=0,dlq=0,retried=0,waits=[],depth=[],acc=0,id=0;
  for(var t=0;t<=T;t+=dt){acc+=rate*dt/1000;while(acc>=1){acc-=1;q.push({id:id++,at:t,att:0,ready:t});}
   for(var w=0;w<Wn;w++){if(busy[w]>t)continue;var k=-1;for(var j=0;j<q.length;j++)if(q[j].ready<=t){k=j;break;}if(k<0)continue;var m=q.splice(k,1)[0];m.att++;busy[w]=t+job*(0.6+r()*0.8);
    if(r()<F){if(m.att>=A)dlq++;else{retried++;m.ready=busy[w]+200*Math.pow(2,m.att-1);q.push(m);}}else{done++;waits.push(busy[w]-m.at);}}
   if(t%500===0)depth.push(q.length);}
  cv.innerHTML="";var o=canvas(cv,170),g=o.g,mx=Math.max(10,Math.max.apply(null,depth));g.fillStyle=css("--card","#111827");g.fillRect(0,0,o.W,o.H);
  g.strokeStyle="#64748b";g.font="11px system-ui";g.fillStyle="#94a3b8";g.fillText("Queue length over 30 seconds (max "+mx+")",10,14);
  g.beginPath();depth.forEach(function(v,i){var x=10+i/(depth.length-1)*(o.W-20),y=o.H-12-v/mx*(o.H-34);i?g.lineTo(x,y):g.moveTo(x,y);});g.strokeStyle=depth[depth.length-1]>depth[5]*2+10?"#ef4444":"#22c55e";g.lineWidth=2;g.stroke();
  var cap=Wn*1000/job,eff=rate/(1-F*0.5);
  stats.innerHTML='Capacity ≈ <b>'+cap.toFixed(1)+'</b> jobs/s vs. arrivals <b>'+rate+'</b> · done <b>'+done+'</b> · retried <b>'+retried+'</b> · dead (DLQ) <b>'+dlq+'</b> · p95 wait <b dir="ltr">'+Math.round(pct(waits,0.95))+' ms</b> · in the queue now <b>'+q.length+'</b>';
  var stable=q.length<30;note.innerHTML=!stable?"⚠ The queue grows without limit: the capacity ("+cap.toFixed(1)+"/s) is below the arrivals including retries. Add workers or speed up the job. The rule: a queue is stable only if service is faster than arrival.":
   dlq?"✓ Stable. "+dlq+" jobs failed "+A+" times and went to the DLQ: they aren't lost and don't block the rest, and a human reviews them or they're retried manually.":"✓ Stable: the capacity covers the arrivals.";
  S.runs++;if(stable&&rate>=20)S.stable=1;if(dlq)S.dlq=1;U.emit("queuelab",S);}
 run();};

/* ================= 3. Distributed trace detective ================= */
var TR=[
 {name:"N+1",req:"GET /api/dashboard → 1240 ms",spans:[["gateway",0,1240],["auth.verify",5,12],["devices.list",20,40,"db"]].concat(Array.from({length:12},function(_,i){return ["SELECT tickets WHERE device_id=?",65+i*95,85,"db"];})),
  opts:["The database is slow: we need a stronger server","A query per device (N+1): combine them into one query with a JOIN","Authentication is slow","The network"],ans:1,fix:[["gateway",0,120],["auth.verify",5,12],["devices + counts (JOIN)",20,90,"db"]]},
 {name:"Sequential",req:"GET /api/device/7/overview → 950 ms",spans:[["gateway",0,950],["inventory.get",10,300,"http"],["tickets.list",315,310,"http"],["readings.latest",630,310,"http"]],
  opts:["The three services are slow and must be rewritten","Three independent calls run one after another: Promise.all","We need a cache for the gateway","Add more servers"],ans:1,fix:[["gateway",0,330],["inventory.get",10,300,"http"],["tickets.list",12,310,"http"],["readings.latest",14,310,"http"]]},
 {name:"External",req:"POST /api/tickets → 3100 ms",spans:[["gateway",0,3100],["validate",3,4],["INSERT ticket",10,15,"db"],["sms.send (provider)",30,3060,"ext"]],
  opts:["The database insert is slow","Sending SMS inside the request: move it to a queue/outbox and return 201 immediately","Validation is slow","We need an index"],ans:1,fix:[["gateway",0,40],["validate",3,4],["INSERT ticket + outbox",10,18,"db"],["(after the response) relay → sms.send",60,3000,"ext"]]},
 {name:"No cache",req:"GET /api/stats → 700 ms (×300 requests/minute with the same result)",spans:[["gateway",0,700],["auth.verify",4,10],["aggregate 1.2M readings",20,670,"db"]],
  opts:["Add an index on every column","A result that changes every minute is computed for every request: cache it (cache-aside, TTL 60s)","Use NoSQL","Add more memory"],ans:1,fix:[["gateway",0,8],["auth.verify",4,3],["redis GET stats (hit)",8,2,"cache"]]}];
L.tracelab=function(host){U.lab(host,"Distributed trace detective: where did the time go?");
 var i=0,S={solved:0},done={};var head=el("div","w3trhead",null,host),wf=el("div","w3wf",null,host),opts=el("div","w3opts",null,host),fb=el("p","note",null,host),nav=el("div","seg",null,host),nx=btn(nav,"Next case ▶");
 function draw(spans,box){box.innerHTML="";var end=Math.max.apply(null,spans.map(function(s){return s[1]+s[2];}));
  spans.forEach(function(s){var row=el("div","w3sp",null,box);el("span","n",s[0],row);var bar=el("div","b",null,row),i2=el("i",s[3]||"svc",null,bar);i2.style.marginInlineStart=(s[1]/end*100)+"%";i2.style.width=Math.max(0.6,s[2]/end*100)+"%";el("small",null,s[2]+" ms",row);});}
 function show(){var c=TR[i];head.innerHTML="<b>Case"+(i+1)+"/"+TR.length+":</b> <code dir=\"ltr\">"+c.req+"</code>";draw(c.spans,wf);fb.innerHTML="";opts.innerHTML="";
  c.opts.forEach(function(o,k){var b=btn(opts,o);b.onclick=function(){if(k===c.ans){fb.innerHTML="✓ Correct. After the fix:";var box=el("div","w3wf fixed",null,fb);draw(c.fix,box);if(!done[i]){done[i]=1;S.solved++;U.emit("tracelab",S);}}else fb.innerHTML="✗ Look at the bars: where is the time? Is it sequential or parallel? Does it repeat?";};});}
 nx.onclick=function(){i=(i+1)%TR.length;show();};show();};

/* ================= 4. Load / capacity model ================= */
L.loadlab=function(host){U.lab(host,"Load testing: where's the bottleneck?");
 var S={goal:0};
 var ctl=U.controls(host,[{id:"rps",label:"Requests/s",min:50,max:3000,step:50,value:800},{id:"cpu",label:"CPU time per request (ms)",min:0.5,max:20,step:0.5,value:4},
  {id:"db",label:"Database time (ms)",min:2,max:100,value:20},{id:"pool",label:"Connection pool size (per instance)",min:2,max:50,value:10},{id:"inst",label:"Number of Node instances",min:1,max:8,value:2},{id:"dbmax",label:"Max database connections",min:20,max:300,step:10,value:100}],draw);
 var cv=el("div",null,null,host),stats=el("div","w3stats",null,host),note=el("p","note",null,host);
 function model(rps,p){var cpuCap=p.inst*1000/p.cpu,conns=Math.min(p.pool*p.inst,p.dbmax),dbCap=conns*1000/p.db,cap=Math.min(cpuCap,dbCap);
  var rho=rps/cap,base=p.cpu+p.db,lat;if(rho<0.98)lat=base/(1-rho*0.9);else lat=base*40;var p95=lat*2.2+(rho>0.98?2000:0);
  return {cpuCap:cpuCap,dbCap:dbCap,cap:cap,rho:rho,lat:lat,p95:Math.min(p95,10000),err:rho>1?(1-1/rho)*100:0,bott:cpuCap<dbCap?"cpu":"db",conns:conns};}
 function draw(){var p={cpu:ctl.v("cpu"),db:ctl.v("db"),pool:ctl.v("pool"),inst:ctl.v("inst"),dbmax:ctl.v("dbmax")},rps=ctl.v("rps"),m=model(rps,p);
  cv.innerHTML="";var o=canvas(cv,180),g=o.g;g.fillStyle=css("--card","#111827");g.fillRect(0,0,o.W,o.H);g.font="11px system-ui";g.fillStyle="#94a3b8";g.fillText("p95 (ms) vs. load",10,14);
  var X=function(v){return 30+v/3000*(o.W-40);},Y=function(v){return o.H-16-Math.min(v,1000)/1000*(o.H-36);};
  g.strokeStyle="#334155";g.beginPath();g.moveTo(30,Y(200));g.lineTo(o.W-10,Y(200));g.stroke();g.fillText("200 ms",o.W-50,Y(200)-3);
  g.beginPath();for(var x=50;x<=3000;x+=25){var mm=model(x,p);x===50?g.moveTo(X(x),Y(mm.p95)):g.lineTo(X(x),Y(mm.p95));}g.strokeStyle="#60a5fa";g.lineWidth=2;g.stroke();
  g.fillStyle=m.p95<200?"#22c55e":"#ef4444";g.beginPath();g.arc(X(rps),Y(m.p95),5,0,7);g.fill();g.strokeStyle="#f59e0b";g.setLineDash([4,4]);g.beginPath();g.moveTo(X(m.cap),20);g.lineTo(X(m.cap),o.H-16);g.stroke();g.setLineDash([]);g.fillStyle="#f59e0b";g.fillText("Capacity "+Math.round(m.cap),Math.min(X(m.cap)+4,o.W-70),30);
  stats.innerHTML='Capacity: CPU <b>'+Math.round(m.cpuCap)+'</b>/s · database <b>'+Math.round(m.dbCap)+'</b>/s ('+m.conns+' connections) · utilization <b>'+Math.round(m.rho*100)+'%</b> · p95 <b dir="ltr">'+Math.round(m.p95)+' ms</b> · errors/timeouts <b>'+m.err.toFixed(0)+'%</b>';
  note.innerHTML=(m.rho>1?"🔥 The load exceeds the capacity: requests pile up and time out. ":"")+(m.bott==="cpu"?"The bottleneck: the <b>CPU</b> (one event loop per instance). Add instances (cluster/PM2) or reduce synchronous work (huge JSON, crypto, compression).":
   "The bottleneck: the <b>database</b>. Grow the pool if the database can take it, cut query time (indexes, less data), or cache."+(p.pool*p.inst>p.dbmax?" ⚠ The pools' total ("+p.pool*p.inst+") exceeded the database limit ("+p.dbmax+"): extra connections won't open.":""))+
   " Notice that latency explodes near 100% utilization: don't plan to run above 70%.";
  if(rps>=1000&&m.p95<200){S.goal=1;}U.emit("loadlab",S);}
 draw();};

/* ================= 5. Expand / contract ordering ================= */
var EC=[["add","Migration: add a nullable severity column","Safe: the old code ignores it."],["dual","Deploy code that writes priority and severity together","Every new write fills both columns."],
 ["backfill","Migration: backfill severity for the old rows (in batches)","Now every row has a value."],["read","Deploy code that reads from severity","Reading from the new column is safe because every row is filled."],
 ["stopold","Deploy code that stops writing priority","No one reads the old column now (after v1's end of life)."],["drop","Migration: drop the priority column","The final cleanup: safe only now."]];
var ECERR={dual:"The code writes to a column that doesn't exist yet ← a 500 on every create.",backfill:"New rows written during the backfill won't have severity, because the code doesn't write it yet.",read:"Old rows without severity ← the UI shows blanks or breaks.",stopold:"Old instances still running read priority (rolling deployment) ← missing data.",drop:"An old instance still reads priority ← a 500. Dropping is always the last step, once no reader remains."};
L.migrationlab=function(host){U.lab(host,"A zero-downtime migration: order the expand/contract steps");
 var S={done:0,mistakes:0},order=[],pool=EC.map(function(x){return x[0];}),r=rng(11);for(var i=pool.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=pool[i];pool[i]=pool[j];pool[j]=t;}
 el("p","note","During every deployment the server runs two versions at once (old and new). Choose the right next step each time.",host);
 var box=el("div","w3opts",null,host),seq=el("ol","w3seq",null,host),fb=el("p","note",null,host),rs=btn(host,"↺ Start over");
 function draw(){box.innerHTML="";pool.forEach(function(k){if(order.indexOf(k)>=0)return;var x=EC.filter(function(e){return e[0]===k;})[0];var b=btn(box,x[1]);b.onclick=function(){pick(k);};});
  seq.innerHTML=order.map(function(k){var x=EC.filter(function(e){return e[0]===k;})[0];return "<li>✓ "+x[1]+" <span class=\"cap\">— "+x[2]+"</span></li>";}).join("");}
 function pick(k){var want=EC[order.length][0];if(k===want){order.push(k);fb.innerHTML=order.length===EC.length?"🎉 A complete migration with not a second of downtime. These are the same steps for renaming a column, changing its type, or splitting a table.":"";if(order.length===EC.length){S.done=1;U.emit("migrationlab",S);}}
  else{S.mistakes++;fb.innerHTML="✗ If you ran this now: "+(ECERR[k]||"Not yet.");}draw();}
 rs.onclick=function(){order=[];fb.innerHTML="";draw();};draw();};

/* ================= 6. System design board ================= */
var SD=[
 {q:"Receiving readings (2000 devices × a reading every 10 s = 200 writes/s)",o:[["An HTTP request per reading, straight to Express",10,"It works, but 200 requests/s with a TLS handshake per reading is wasteful, and any server outage loses readings."],["An MQTT broker/queue receives them, and a worker writes in batches",30,"Excellent: devices stay connected cheaply, the broker absorbs peaks, and batched writes are far cheaper."],["The device writes to the database directly",0,"No: database credentials on 2000 devices, no validation, and no load control."]]},
 {q:"Storage (17 million readings/day, kept for a year)",o:[["SQLite on the same server",5,"Excellent for small setups, but concurrent writes and the volume (6 billion rows/year) exceed it."],["PostgreSQL + TimescaleDB (time partitioning, compression and continuous aggregation)",30,"The best fit: time-partitioned tables, 90%+ compression, and ready \"hourly average\" queries."],["MongoDB with a document per reading",12,"It works, but time aggregation, compression and retention need more manual work."]]},
 {q:"The live dashboard (50 users, updated within a second)",o:[["Polling every second",8,"50 requests/s for nothing, mostly with nothing new."],["WebSocket / SSE pushes changes from the server",20,"The best fit: push only when something changes. SSE is enough if it's one-directional."],["Refreshing the page manually",0,"That isn't a live dashboard."]]},
 {q:"Alerting within 5 seconds (temperature > 70)",o:[["A cron job every minute that checks the database",5,"A delay of up to a minute, and a heavy repeated query."],["A stream consumer that evaluates the rule as each reading arrives + an Outbox for the notification",20,"Immediate, and the alert isn't lost if the SMS provider fails (the outbox retries)."],["The frontend computes and alerts",0,"If no one has the page open, there's no alert."]]}];
L.designlab=function(host){U.lab(host,"System design board: a platform monitoring 2000 devices");
 var S={score:0},pick={};el("p","note","Requirements: 2000 devices each sending a reading every 10 seconds · a live dashboard for 50 users · a full year of history · alerts within 5 seconds · a team of 3 developers. Choose for each layer.",host);
 var calc=el("div","w3stats",'Do the math first: 2000 ÷ 10 = <b>200 writes/s</b> · × 86400 = <b>17.3 million rows/day</b> · × 365 ≈ <b>6.3 billion rows/year</b> · at ~40 bytes each ≈ <b>250 GB/year</b> before compression.',host);
 var wrap=el("div",null,null,host),out=el("div","w3stats",null,host);
 SD.forEach(function(s,i){var b=el("div","w3sd",null,wrap);el("b",null,(i+1)+") "+s.q,b);var opts=el("div","w3opts",null,b),fb=el("p","cap",null,b);
  s.o.forEach(function(o,k){var x=btn(opts,o[0]);x.onclick=function(){pick[i]=k;[].forEach.call(opts.children,function(c,j){c.classList.toggle("primary",j===k);});fb.innerHTML=(o[1]>=20?"✓ ":o[1]>=8?"◐ ":"✗ ")+o[2];score();};});});
 function score(){var sc=0,n=0;SD.forEach(function(s,i){if(pick[i]!=null){sc+=s.o[pick[i]][1];n++;}});S.score=sc;
  out.innerHTML="Score: <b>"+sc+"/100</b>"+(n<SD.length?" · remaining: "+(SD.length-n)+" decisions":sc>=90?" 🎉 A solid design that fits the team. Now write it up as an architecture decision record (ADR) for each choice.":" · review the decisions marked ◐ and ✗.");U.emit("designlab",S);}
 score();};
})();
