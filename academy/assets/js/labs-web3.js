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
L.breakerlab=function(host){U.lab(host,"محاكي المرونة: مهلة + إعادة محاولة + قاطع دارة");
 var S={fastFail:0,recovered:0,runs:0};
 var sc=U.seg(host,[["ok","✅ سليم"],["flaky","😵 يفشل 30%"],["slow","🐢 بطيء 2 ث"],["down","💀 معطل"],["outage","💀→✅ عطل ثم تعافٍ"]],"outage",run,"brk");
 var ctl=U.controls(host,[{id:"timeout",label:"المهلة (ms)",min:100,max:3000,step:100,value:500},{id:"retries",label:"إعادات المحاولة",min:0,max:3,value:2},
  {id:"thr",label:"عتبة القاطع (0 = بلا قاطع)",min:0,max:10,value:3},{id:"cool",label:"التهدئة (ms)",min:500,max:5000,step:250,value:1500}],run);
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
  stats.innerHTML='<b>'+okN+'/50</b> نجح · <b>'+fast+'</b> رُفض فوراً ⚡ · p95 = <b dir="ltr">'+pct(lat,0.95)+' ms</b> · استدعاءات المزود: <b>'+calls+'</b> <span class="cap">(ضغط على خدمة متعثرة)</span>';
  note.innerHTML=mode==="slow"&&TO>=2000?"⚠ المهلة أطول من زمن المزود: كل طلب ينتظر ثانيتين ويحجز اتصالاً وذاكرة. قصّر المهلة.":
   mode==="down"&&TH===0?"⚠ بلا قاطع: كل طلب يضرب المزود المعطل "+(RT+1)+" مرات. هذه «عاصفة إعادة المحاولة» التي تمنع تعافيه.":
   mode==="outage"&&closedAfterOpen?"✓ لاحظ: انفتح القاطع وقت العطل فرفض فوراً، ثم جرّب طلباً (half-open) بعد التهدئة، وعاد مغلقاً بعد التعافي.":
   "مرّر الفأرة فوق أي مربع لترى تفاصيله. ⚡ رفض فوري من القاطع · ↻ نجح بعد إعادة · ⏱ انتهت المهلة · ✗ فشل.";
  S.runs++;if(fast>=5)S.fastFail=Math.max(S.fastFail,fast);if(closedAfterOpen)S.recovered=1;U.emit("breakerlab",S);}
 run();};

/* ================= 2. Queue / workers simulator ================= */
L.queuelab=function(host){U.lab(host,"محاكي الطوابير: منتج، عمّال، إعادة محاولة، وطابور الرسائل الميتة");
 var S={stable:0,dlq:0,runs:0};
 var ctl=U.controls(host,[{id:"rate",label:"وصول المهام (مهمة/ث)",min:1,max:60,value:20},{id:"workers",label:"عدد العمّال",min:1,max:20,value:2},
  {id:"job",label:"زمن المهمة (ms)",min:20,max:1000,step:10,value:200},{id:"fail",label:"نسبة الفشل %",min:0,max:60,value:10},{id:"att",label:"أقصى محاولات",min:1,max:6,value:3}],run);
 var cv=el("div",null,null,host),stats=el("div","w3stats",null,host),note=el("p","note",null,host);
 function run(){var rate=ctl.v("rate"),Wn=ctl.v("workers"),job=ctl.v("job"),F=ctl.v("fail")/100,A=ctl.v("att"),r=rng(3),T=30000,dt=50;
  var q=[],busy=new Array(Wn).fill(0),done=0,dlq=0,retried=0,waits=[],depth=[],acc=0,id=0;
  for(var t=0;t<=T;t+=dt){acc+=rate*dt/1000;while(acc>=1){acc-=1;q.push({id:id++,at:t,att:0,ready:t});}
   for(var w=0;w<Wn;w++){if(busy[w]>t)continue;var k=-1;for(var j=0;j<q.length;j++)if(q[j].ready<=t){k=j;break;}if(k<0)continue;var m=q.splice(k,1)[0];m.att++;busy[w]=t+job*(0.6+r()*0.8);
    if(r()<F){if(m.att>=A)dlq++;else{retried++;m.ready=busy[w]+200*Math.pow(2,m.att-1);q.push(m);}}else{done++;waits.push(busy[w]-m.at);}}
   if(t%500===0)depth.push(q.length);}
  cv.innerHTML="";var o=canvas(cv,170),g=o.g,mx=Math.max(10,Math.max.apply(null,depth));g.fillStyle=css("--card","#111827");g.fillRect(0,0,o.W,o.H);
  g.strokeStyle="#64748b";g.font="11px system-ui";g.fillStyle="#94a3b8";g.fillText("طول الطابور خلال 30 ثانية (الأقصى "+mx+")",10,14);
  g.beginPath();depth.forEach(function(v,i){var x=10+i/(depth.length-1)*(o.W-20),y=o.H-12-v/mx*(o.H-34);i?g.lineTo(x,y):g.moveTo(x,y);});g.strokeStyle=depth[depth.length-1]>depth[5]*2+10?"#ef4444":"#22c55e";g.lineWidth=2;g.stroke();
  var cap=Wn*1000/job,eff=rate/(1-F*0.5);
  stats.innerHTML='السعة ≈ <b>'+cap.toFixed(1)+'</b> مهمة/ث مقابل وصول <b>'+rate+'</b> · منجز <b>'+done+'</b> · أعيدت <b>'+retried+'</b> · ميتة DLQ <b>'+dlq+'</b> · انتظار p95 <b dir="ltr">'+Math.round(pct(waits,0.95))+' ms</b> · في الطابور الآن <b>'+q.length+'</b>';
  var stable=q.length<30;note.innerHTML=!stable?"⚠ الطابور ينمو بلا حد: السعة ("+cap.toFixed(1)+"/ث) أقل من الوصول مع الإعادات. زد العمّال أو سرّع المهمة. قانون: الطابور مستقر فقط إذا كانت الخدمة أسرع من الوصول.":
   dlq?"✓ مستقر. "+dlq+" مهمة فشلت "+A+" مرات فذهبت إلى DLQ: لا تضيع ولا تعيق البقية، ويراجعها إنسان أو تُعاد يدوياً.":"✓ مستقر: السعة تغطي الوصول.";
  S.runs++;if(stable&&rate>=20)S.stable=1;if(dlq)S.dlq=1;U.emit("queuelab",S);}
 run();};

/* ================= 3. Distributed trace detective ================= */
var TR=[
 {name:"N+1",req:"GET /api/dashboard → 1240 ms",spans:[["gateway",0,1240],["auth.verify",5,12],["devices.list",20,40,"db"]].concat(Array.from({length:12},function(_,i){return ["SELECT tickets WHERE device_id=?",65+i*95,85,"db"];})),
  opts:["قاعدة البيانات بطيئة: نحتاج خادماً أقوى","استعلام لكل جهاز (N+1): اجمعها في استعلام واحد بـ JOIN","المصادقة بطيئة","الشبكة"],ans:1,fix:[["gateway",0,120],["auth.verify",5,12],["devices + counts (JOIN)",20,90,"db"]]},
 {name:"تسلسل",req:"GET /api/device/7/overview → 950 ms",spans:[["gateway",0,950],["inventory.get",10,300,"http"],["tickets.list",315,310,"http"],["readings.latest",630,310,"http"]],
  opts:["الخدمات الثلاث بطيئة ويجب إعادة كتابتها","ثلاث استدعاءات مستقلة تُنفّذ واحداً تلو الآخر: Promise.all","نحتاج تخزيناً مؤقتاً للبوابة","زد عدد الخوادم"],ans:1,fix:[["gateway",0,330],["inventory.get",10,300,"http"],["tickets.list",12,310,"http"],["readings.latest",14,310,"http"]]},
 {name:"خارجي",req:"POST /api/tickets → 3100 ms",spans:[["gateway",0,3100],["validate",3,4],["INSERT ticket",10,15,"db"],["sms.send (provider)",30,3060,"ext"]],
  opts:["الإدراج في القاعدة بطيء","إرسال SMS داخل الطلب: انقله لطابور/صادر وأرجع 201 فوراً","التحقق بطيء","نحتاج فهرساً"],ans:1,fix:[["gateway",0,40],["validate",3,4],["INSERT ticket + outbox",10,18,"db"],["(بعد الرد) relay → sms.send",60,3000,"ext"]]},
 {name:"بلا تخزين",req:"GET /api/stats → 700 ms (×300 طلب/دقيقة بنفس النتيجة)",spans:[["gateway",0,700],["auth.verify",4,10],["aggregate 1.2M readings",20,670,"db"]],
  opts:["أضف فهرساً على كل الأعمدة","نتيجة تتغير كل دقيقة وتُحسب لكل طلب: خزّنها مؤقتاً (cache-aside, TTL 60s)","استعمل NoSQL","زد الذاكرة"],ans:1,fix:[["gateway",0,8],["auth.verify",4,3],["redis GET stats (hit)",8,2,"cache"]]}];
L.tracelab=function(host){U.lab(host,"محقق التتبع الموزع: أين ذهب الوقت؟");
 var i=0,S={solved:0},done={};var head=el("div","w3trhead",null,host),wf=el("div","w3wf",null,host),opts=el("div","w3opts",null,host),fb=el("p","note",null,host),nav=el("div","seg",null,host),nx=btn(nav,"الحالة التالية ▶");
 function draw(spans,box){box.innerHTML="";var end=Math.max.apply(null,spans.map(function(s){return s[1]+s[2];}));
  spans.forEach(function(s){var row=el("div","w3sp",null,box);el("span","n",s[0],row);var bar=el("div","b",null,row),i2=el("i",s[3]||"svc",null,bar);i2.style.marginInlineStart=(s[1]/end*100)+"%";i2.style.width=Math.max(0.6,s[2]/end*100)+"%";el("small",null,s[2]+" ms",row);});}
 function show(){var c=TR[i];head.innerHTML="<b>الحالة "+(i+1)+"/"+TR.length+":</b> <code dir=\"ltr\">"+c.req+"</code>";draw(c.spans,wf);fb.innerHTML="";opts.innerHTML="";
  c.opts.forEach(function(o,k){var b=btn(opts,o);b.onclick=function(){if(k===c.ans){fb.innerHTML="✓ صحيح. بعد الإصلاح:";var box=el("div","w3wf fixed",null,fb);draw(c.fix,box);if(!done[i]){done[i]=1;S.solved++;U.emit("tracelab",S);}}else fb.innerHTML="✗ انظر للأشرطة: أين الوقت؟ وهل هو متتالٍ أم متوازٍ؟ وهل يتكرر؟";};});}
 nx.onclick=function(){i=(i+1)%TR.length;show();};show();};

/* ================= 4. Load / capacity model ================= */
L.loadlab=function(host){U.lab(host,"اختبار الحمل: أين عنق الزجاجة؟");
 var S={goal:0};
 var ctl=U.controls(host,[{id:"rps",label:"الطلبات/ث",min:50,max:3000,step:50,value:800},{id:"cpu",label:"زمن المعالج لكل طلب (ms)",min:0.5,max:20,step:0.5,value:4},
  {id:"db",label:"زمن قاعدة البيانات (ms)",min:2,max:100,value:20},{id:"pool",label:"حجم مجمّع الاتصالات (لكل نسخة)",min:2,max:50,value:10},{id:"inst",label:"عدد نسخ Node",min:1,max:8,value:2},{id:"dbmax",label:"أقصى اتصالات للقاعدة",min:20,max:300,step:10,value:100}],draw);
 var cv=el("div",null,null,host),stats=el("div","w3stats",null,host),note=el("p","note",null,host);
 function model(rps,p){var cpuCap=p.inst*1000/p.cpu,conns=Math.min(p.pool*p.inst,p.dbmax),dbCap=conns*1000/p.db,cap=Math.min(cpuCap,dbCap);
  var rho=rps/cap,base=p.cpu+p.db,lat;if(rho<0.98)lat=base/(1-rho*0.9);else lat=base*40;var p95=lat*2.2+(rho>0.98?2000:0);
  return {cpuCap:cpuCap,dbCap:dbCap,cap:cap,rho:rho,lat:lat,p95:Math.min(p95,10000),err:rho>1?(1-1/rho)*100:0,bott:cpuCap<dbCap?"cpu":"db",conns:conns};}
 function draw(){var p={cpu:ctl.v("cpu"),db:ctl.v("db"),pool:ctl.v("pool"),inst:ctl.v("inst"),dbmax:ctl.v("dbmax")},rps=ctl.v("rps"),m=model(rps,p);
  cv.innerHTML="";var o=canvas(cv,180),g=o.g;g.fillStyle=css("--card","#111827");g.fillRect(0,0,o.W,o.H);g.font="11px system-ui";g.fillStyle="#94a3b8";g.fillText("p95 (ms) مقابل الحمل",10,14);
  var X=function(v){return 30+v/3000*(o.W-40);},Y=function(v){return o.H-16-Math.min(v,1000)/1000*(o.H-36);};
  g.strokeStyle="#334155";g.beginPath();g.moveTo(30,Y(200));g.lineTo(o.W-10,Y(200));g.stroke();g.fillText("200 ms",o.W-50,Y(200)-3);
  g.beginPath();for(var x=50;x<=3000;x+=25){var mm=model(x,p);x===50?g.moveTo(X(x),Y(mm.p95)):g.lineTo(X(x),Y(mm.p95));}g.strokeStyle="#60a5fa";g.lineWidth=2;g.stroke();
  g.fillStyle=m.p95<200?"#22c55e":"#ef4444";g.beginPath();g.arc(X(rps),Y(m.p95),5,0,7);g.fill();g.strokeStyle="#f59e0b";g.setLineDash([4,4]);g.beginPath();g.moveTo(X(m.cap),20);g.lineTo(X(m.cap),o.H-16);g.stroke();g.setLineDash([]);g.fillStyle="#f59e0b";g.fillText("السعة "+Math.round(m.cap),Math.min(X(m.cap)+4,o.W-70),30);
  stats.innerHTML='السعة: المعالج <b>'+Math.round(m.cpuCap)+'</b>/ث · القاعدة <b>'+Math.round(m.dbCap)+'</b>/ث ('+m.conns+' اتصال) · الإشغال <b>'+Math.round(m.rho*100)+'%</b> · p95 <b dir="ltr">'+Math.round(m.p95)+' ms</b> · أخطاء/مهلات <b>'+m.err.toFixed(0)+'%</b>';
  note.innerHTML=(m.rho>1?"🔥 الحمل أكبر من السعة: الطلبات تتراكم وتنتهي مهلتها. ":"")+(m.bott==="cpu"?"عنق الزجاجة: <b>المعالج</b> (حلقة أحداث واحدة لكل نسخة). زد النسخ (cluster/PM2) أو خفّض العمل المتزامن (JSON ضخم، تشفير، ضغط).":
   "عنق الزجاجة: <b>قاعدة البيانات</b>. زد المجمّع إن كانت القاعدة تتحمل، أو قلل زمن الاستعلام (فهارس، أقل بيانات)، أو خزّن مؤقتاً."+(p.pool*p.inst>p.dbmax?" ⚠ مجموع المجمّعات ("+p.pool*p.inst+") تجاوز حد القاعدة ("+p.dbmax+"): اتصالات زائدة لن تُفتح.":""))+
   " لاحظ أن التأخير ينفجر قرب 100% إشغالاً: لا تخطط للعمل فوق 70%.";
  if(rps>=1000&&m.p95<200){S.goal=1;}U.emit("loadlab",S);}
 draw();};

/* ================= 5. Expand / contract ordering ================= */
var EC=[["add","ترحيل: أضف عمود severity يقبل NULL","آمن: الكود القديم يتجاهله."],["dual","انشر كوداً يكتب في priority و severity معاً","كل كتابة جديدة تملأ العمودين."],
 ["backfill","ترحيل: املأ severity للصفوف القديمة (على دفعات)","الآن كل الصفوف لها قيمة."],["read","انشر كوداً يقرأ من severity","القراءة من الجديد آمنة لأن كل الصفوف ممتلئة."],
 ["stopold","انشر كوداً يتوقف عن الكتابة في priority","لا أحد يقرأ القديم الآن (بعد انتهاء عمر v1)."],["drop","ترحيل: احذف عمود priority","التنظيف الأخير: آمن الآن فقط."]];
var ECERR={dual:"الكود يكتب في عمود غير موجود بعد ← 500 في كل إنشاء.",backfill:"الصفوف الجديدة التي تُكتب أثناء الملء لن تحمل severity لأن الكود لا يكتبه بعد.",read:"صفوف قديمة بلا severity ← الواجهة تعرض فراغاً أو تتعطل.",stopold:"نسخ قديمة ما زالت تعمل وتقرأ priority (النشر التدريجي) ← بيانات ناقصة.",drop:"نسخة قديمة ما زالت تقرأ priority ← 500. الحذف دائماً آخر خطوة، بعد أن لا يبقى أي قارئ."};
L.migrationlab=function(host){U.lab(host,"ترحيل بلا توقف: رتّب خطوات expand/contract");
 var S={done:0,mistakes:0},order=[],pool=EC.map(function(x){return x[0];}),r=rng(11);for(var i=pool.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=pool[i];pool[i]=pool[j];pool[j]=t;}
 el("p","note","الخادم يعمل بنسختين أثناء كل نشر (القديمة والجديدة معاً). اختر الخطوة التالية الصحيحة في كل مرة.",host);
 var box=el("div","w3opts",null,host),seq=el("ol","w3seq",null,host),fb=el("p","note",null,host),rs=btn(host,"↺ من جديد");
 function draw(){box.innerHTML="";pool.forEach(function(k){if(order.indexOf(k)>=0)return;var x=EC.filter(function(e){return e[0]===k;})[0];var b=btn(box,x[1]);b.onclick=function(){pick(k);};});
  seq.innerHTML=order.map(function(k){var x=EC.filter(function(e){return e[0]===k;})[0];return "<li>✓ "+x[1]+" <span class=\"cap\">— "+x[2]+"</span></li>";}).join("");}
 function pick(k){var want=EC[order.length][0];if(k===want){order.push(k);fb.innerHTML=order.length===EC.length?"🎉 ترحيل كامل بلا ثانية توقف. هذه نفس الخطوات لإعادة تسمية عمود أو تغيير نوعه أو تقسيم جدول.":"";if(order.length===EC.length){S.done=1;U.emit("migrationlab",S);}}
  else{S.mistakes++;fb.innerHTML="✗ لو نفّذت هذا الآن: "+(ECERR[k]||"ليس بعد.");}draw();}
 rs.onclick=function(){order=[];fb.innerHTML="";draw();};draw();};

/* ================= 6. System design board ================= */
var SD=[
 {q:"استقبال القراءات (2000 جهاز × قراءة كل 10 ث = 200 كتابة/ث)",o:[["طلب HTTP لكل قراءة إلى Express مباشرة",10,"يعمل، لكن 200 طلب/ث مع مصافحة TLS لكل قراءة هدر، وأي توقف للخادم يضيع القراءات."],["وسيط MQTT/طابور يستقبل، وعامل يكتب دفعات",30,"ممتاز: الأجهزة تبقى متصلة بخفة، والوسيط يمتص الذروات، والكتابة بدفعات أرخص بكثير."],["الجهاز يكتب في القاعدة مباشرة",0,"لا: بيانات اعتماد القاعدة على 2000 جهاز، ولا تحقق، ولا تحكم بالحمل."]]},
 {q:"التخزين (17 مليون قراءة/يوم، الاحتفاظ سنة)",o:[["SQLite على نفس الخادم",5,"ممتاز للصغير، لكن الكتابة المتزامنة والحجم (6 مليارات صف/سنة) يتجاوزانه."],["PostgreSQL + TimescaleDB (تقسيم زمني وضغط وتجميع مستمر)",30,"الأنسب: جداول مقسّمة بالزمن، ضغط 90%+، واستعلامات «متوسط كل ساعة» جاهزة."],["MongoDB بمستند لكل قراءة",12,"يعمل، لكن التجميع الزمني والضغط والاحتفاظ تحتاج عملاً يدوياً أكثر."]]},
 {q:"اللوحة الحية (50 مستخدماً، تحديث خلال ثانية)",o:[["استطلاع كل ثانية (polling)",8,"50 طلب/ث بلا داعٍ، وأغلبها بلا جديد."],["WebSocket / SSE يدفع التغييرات من الخادم",20,"الأنسب: دفع فقط حين يتغير شيء. SSE يكفي إن كان الاتجاه واحداً."],["تحديث الصفحة يدوياً",0,"ليست لوحة حية."]]},
 {q:"التنبيه خلال 5 ثوانٍ (حرارة > 70)",o:[["مهمة cron كل دقيقة تفحص القاعدة",5,"تأخير حتى دقيقة، واستعلام ثقيل متكرر."],["مستهلك للتدفق يقيّم القاعدة لحظة وصول القراءة + Outbox للإشعار",20,"فوري، ولا يضيع التنبيه إن تعطل مزود SMS (الصادر يعيد المحاولة)."],["الواجهة تحسب وتنبّه",0,"إن لم يكن أحد يفتح الصفحة لا تنبيه."]]}];
L.designlab=function(host){U.lab(host,"لوحة تصميم الأنظمة: منصة مراقبة 2000 جهاز");
 var S={score:0},pick={};el("p","note","المتطلبات: 2000 جهاز يرسل كل منها قراءة كل 10 ثوانٍ · لوحة حية لـ 50 مستخدماً · تاريخ سنة كاملة · تنبيه خلال 5 ثوانٍ · فريق من 3 مطورين. اختر لكل طبقة.",host);
 var calc=el("div","w3stats",'الحساب أولاً: 2000 ÷ 10 = <b>200 كتابة/ث</b> · × 86400 = <b>17.3 مليون صف/يوم</b> · × 365 ≈ <b>6.3 مليار صف/سنة</b> · بحجم ~40 بايت ≈ <b>250 GB/سنة</b> قبل الضغط.',host);
 var wrap=el("div",null,null,host),out=el("div","w3stats",null,host);
 SD.forEach(function(s,i){var b=el("div","w3sd",null,wrap);el("b",null,(i+1)+") "+s.q,b);var opts=el("div","w3opts",null,b),fb=el("p","cap",null,b);
  s.o.forEach(function(o,k){var x=btn(opts,o[0]);x.onclick=function(){pick[i]=k;[].forEach.call(opts.children,function(c,j){c.classList.toggle("primary",j===k);});fb.innerHTML=(o[1]>=20?"✓ ":o[1]>=8?"◐ ":"✗ ")+o[2];score();};});});
 function score(){var sc=0,n=0;SD.forEach(function(s,i){if(pick[i]!=null){sc+=s.o[pick[i]][1];n++;}});S.score=sc;
  out.innerHTML="النتيجة: <b>"+sc+"/100</b>"+(n<SD.length?" · بقي "+(SD.length-n)+" قرار":sc>=90?" 🎉 تصميم متين ومتناسب مع الفريق. اكتبه الآن كسجل قرار معماري ADR لكل اختيار.":" · راجع القرارات المعلّمة بـ ◐ و ✗.");U.emit("designlab",S);}
 score();};
})();
