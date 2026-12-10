(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function num(v,d){return (Math.round(v*Math.pow(10,d||0))/Math.pow(10,d||0)).toString();}
function ctx2(cv){var c=cv.getContext("2d");c.direction="ltr";return c;}

/* ===================== 5G NR resource grid ===================== */
L.nrgrid=function(el){U.lab(el,"شبكة موارد الجيل الخامس: كيف يبدو 5G على الشلال؟");var mu=1,bw=40,tdd="DDDSU";
 var r=U.el("div","seg",null,el);U.el("span",null,"تباعد الحوامل:",r);U.seg(r,[["0","15 kHz"],["1","30 kHz"],["2","60 kHz"],["3","120 kHz (mmWave)"]],"1",function(v){mu=+v;draw();},"mu");
 var r2=U.el("div","seg",null,el);U.el("span",null,"عرض الحزمة:",r2);U.seg(r2,[["10","10 MHz"],["20","20 MHz"],["40","40 MHz"],["100","100 MHz"]],"40",function(v){bw=+v;draw();},"bw");
 var r3=U.el("div","seg",null,el);U.el("span",null,"نمط TDD:",r3);U.seg(r3,[["DDDSU","DDDSU (تنزيل أكثر)"],["DDDDDDDSUU","DDDDDDDSUU"],["DSUUU","DSUUU (رفع أكثر)"]],"DDDSU",function(v){tdd=v;draw();},"tdd");
 var cards=U.cards(el,[["s","مدة الشق Slot"],["rb","كتل الموارد RB"],["sc","الحوامل الفرعية"]]),cv=U.canvas(el,860,300),note=U.el("div","box idea",null,el),t=0,seen={};
 var RBMAX={0:{10:52,20:106,40:216},1:{10:24,20:51,40:106,100:273},2:{10:11,20:24,40:51,100:135},3:{100:66}};
 function draw(){var scs=15*Math.pow(2,mu),slot=1/Math.pow(2,mu),rb=(RBMAX[mu]||{})[bw];seen[mu+"/"+bw]=1;
  cards.set("s",num(slot,3)+" ms");cards.set("rb",rb?String(rb):"غير مسموح",rb?"":"var(--bad)");cards.set("sc",rb?String(rb*12):"—");
  note.innerHTML="<p></p>";note.querySelector("p").textContent=rb?"كلما زاد التباعد قصر الرمز وقلّ التأخير (مهم للتحكم والسيارات)، لكن عدد الحوامل في نفس العرض يقل. في الشلال: 5G في وضع TDD يظهر كقطع متقطعة في الزمن (تنزيل ثم رفع)، مع كتلة SSB ضيقة ثابتة تتكرر كل 20 ms، وهي بصمته المميزة.":"هذا التركيب غير معرّف في المعيار: الحزم العالية تحتاج تباعداً أكبر.";U.emit("nrgrid",{seen:Object.keys(seen).length,mu:mu,bw:bw});}
 U.anim(el,function(dt){t+=dt;var c=ctx2(cv),W=860,H=300,slots=tdd.length*2,sw=(W-70)/slots;c.fillStyle="#0b1220";c.fillRect(0,0,W,H);
  for(var s=0;s<slots;s++){var k=tdd[s%tdd.length],x=60+s*sw;var col=k==="D"?"#1d4ed8":k==="U"?"#b45309":"#475569";
   for(var y=0;y<14;y++){c.fillStyle=col;c.globalAlpha=0.35+0.5*Math.abs(Math.sin((s*7+y*3+t*3)%6));c.fillRect(x+1,30+y*(200/14),sw-2,200/14-1);}c.globalAlpha=1;
   if(s%(tdd.length*2)===0){c.fillStyle="#facc15";c.fillRect(x+2,110,sw*0.5,36);}
   c.fillStyle="#cbd5e1";c.font="11px sans-serif";c.textAlign="center";c.fillText(k,x+sw/2,248);}
  c.textAlign="left";c.fillStyle="#94a3b8";c.font="12px sans-serif";c.fillText("التردد ↑",4,40);c.fillText("الزمن → (كل عمود = شق "+num(1/Math.pow(2,mu),3)+" ms)",60,272);
  [["#1d4ed8","D تنزيل"],["#b45309","U رفع"],["#475569","S خاص"],["#facc15","SSB إشارة التزامن"]].forEach(function(l,i){c.fillStyle=l[0];c.fillRect(60+i*170,282,12,12);c.fillStyle="#e2e8f0";c.fillText(l[1],78+i*170,293);});});
 draw();};

/* ===================== ADS-B decoder ===================== */
var CS="#ABCDEFGHIJKLMNOPQRSTUVWXYZ#####_###############0123456789######";
var MSGS=[{hex:"8D4840D6202CC371C32CE0576098",note:"تعريف الطائرة (TC=4): رمز الرحلة"},{hex:"8D40621D58C382D690C8AC2863A7",note:"الموقع الجوي (TC=11): الارتفاع والإحداثيات المشفّرة CPR"},{hex:"8D485020994409940838175B284F",note:"السرعة (TC=19): الاتجاه وسرعة الصعود"},{hex:"8D406B902015A678D4D220AA4BDA",note:"تعريف طائرة أخرى"}];
function bits(hex){return hex.split("").map(function(h){return parseInt(h,16).toString(2).padStart(4,"0");}).join("");}
L.adsb=function(el){U.lab(el,"فك رسائل الطائرات ADS-B على 1090 MHz");var mi=0,seen={};
 U.seg(el,MSGS.map(function(m,i){return [String(i),"رسالة "+(i+1)];}),"0",function(v){mi=+v;draw();},"m");
 var hx=U.el("div","code",null,el),bx=U.el("div","adsbits",null,el),tb=U.el("div","tablewrap",null,el),note=U.el("div","note","",el);
 function draw(){var m=MSGS[mi],b=bits(m.hex),df=parseInt(b.slice(0,5),2),ca=parseInt(b.slice(5,8),2),icao=m.hex.slice(2,8),me=b.slice(32,88),tc=parseInt(me.slice(0,5),2),rows=[["DF نوع الرسالة",b.slice(0,5),df+(df===17?" = ADS-B":"")],["CA القدرات",b.slice(5,8),String(ca)],["ICAO عنوان الطائرة",b.slice(8,32),icao+" (فريد لكل طائرة في العالم)"],["TC نوع المحتوى",me.slice(0,5),String(tc)]];seen[mi]=1;
  if(tc>=1&&tc<=4){var cs="";for(var i=0;i<8;i++)cs+=CS[parseInt(me.slice(8+i*6,14+i*6),2)];rows.push(["رمز الرحلة",me.slice(8,56),cs.replace(/[#_]/g,"")]);}
  if(tc>=9&&tc<=18){var ab=me.slice(8,20),q=ab[7],n=parseInt(ab.slice(0,7)+ab.slice(8),2),alt=q==="1"?n*25-1000:null;rows.push(["الارتفاع",ab,alt!=null?alt+" قدم ("+Math.round(alt*0.3048)+" م)":"ترميز آخر"]);rows.push(["CPR (خط العرض/الطول المشفّر)",me.slice(22,56),"يحتاج رسالتين (زوجية وفردية) لحساب الموقع"]);}
  if(tc===19){var sew=me[13]==="1"?-1:1,vew=parseInt(me.slice(14,24),2)-1,sns=me[24]==="1"?-1:1,vns=parseInt(me.slice(25,35),2)-1,vx=sew*vew,vy=sns*vns,gs=Math.sqrt(vx*vx+vy*vy),hd=(Math.atan2(vx,vy)*180/Math.PI+360)%360,vr=(me[36]==="1"?-1:1)*(parseInt(me.slice(37,46),2)-1)*64;rows.push(["السرعة الأرضية","—",Math.round(gs)+" عقدة ("+Math.round(gs*1.852)+" كم/س)"]);rows.push(["الاتجاه","—",Math.round(hd)+"°"]);rows.push(["معدل الصعود","—",vr+" قدم/دقيقة"]);}
  rows.push(["CRC فحص الأخطاء",b.slice(88),"24 بتاً في النهاية"]);
  hx.textContent=m.hex+"   ← "+m.note;var cols=["#60a5fa","#a78bfa","#34d399","#fbbf24","#f472b6","#94a3b8"];bx.innerHTML=[[0,5],[5,8],[8,32],[32,37],[37,88],[88,112]].map(function(r,i){return '<span style="background:'+cols[i]+'">'+b.slice(r[0],r[1])+'</span>';}).join("");
  tb.innerHTML='<table class="t"><thead><tr><th>الحقل</th><th>البتات</th><th>القيمة</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+r[0]+'</td><td dir="ltr" style="font-family:var(--mono);font-size:11px;word-break:break-all">'+r[1]+'</td><td>'+r[2]+'</td></tr>';}).join("")+'</tbody></table>';
  note.textContent="كل طائرة تبث هذه الرسائل مرتين في الثانية تقريباً على 1090 MHz بتعديل PPM. بجهاز RTL-SDR وهوائي صغير وبرنامج dump1090 ترى الطائرات حتى 300 كم.";U.emit("adsb",{seen:Object.keys(seen).length});}
 draw();};

/* ===================== POCSAG encoder ===================== */
function bch(cw21){var g=0x769,r=cw21<<10;for(var i=30;i>=10;i--)if(r&(1<<i))r^=g<<(i-10);var c=(cw21<<10)|r,p=0,x=c;while(x){p^=x&1;x>>>=1;}return ((c<<1)|p)>>>0;}
L.pocsag=function(el){U.lab(el,"مولّد رسائل البيجر POCSAG");var cap=1234567,msg="TEST 433",baud=1200;
 var f=U.el("div","ncfg",null,el);function fld(lbl,val,on){var r=U.el("div","cpin",null,f);U.el("span",null,lbl,r);var i=document.createElement("input");i.className="dbin";i.dir="ltr";i.value=val;i.oninput=function(){on(i.value);draw();};r.appendChild(i);}
 fld("رقم البيجر RIC",String(cap),function(v){cap=Math.max(0,Math.min(2097151,parseInt(v)||0));});fld("الرسالة (حروف لاتينية)",msg,function(v){msg=v.replace(/[^\x20-\x7e]/g,"").slice(0,40);});
 U.seg(el,[["512","512 bps"],["1200","1200 bps"],["2400","2400 bps"]],"1200",function(v){baud=+v;draw();},"b");
 var cards=U.cards(el,[["f","الإطار"],["n","كلمات الرسالة"],["t","مدة البث"]]),cw=U.el("div","pocw",null,el),cv=U.canvas(el,860,120),note=U.el("div","note","",el);
 function draw(){var addr=bch(((cap>>>3)<<2)|3),frame=cap&7,bitsArr=[];for(var i=0;i<msg.length;i++){var c=msg.charCodeAt(i);for(var k=0;k<7;k++)bitsArr.push((c>>k)&1);}while(bitsArr.length%20)bitsArr.push(0);
  var words=[];for(var j=0;j<bitsArr.length;j+=20){var v=1;for(var q=0;q<20;q++)v=(v<<1)|bitsArr[j+q];words.push(bch(v>>>0));}
  var all=[0x7CD215D8];for(var s=0;s<frame;s++)all.push(0x7A89C197,0x7A89C197);all.push(addr);words.forEach(function(w){all.push(w);});while((all.length-1)%16)all.push(0x7A89C197);
  cards.set("f",frame+" (من 0 إلى 7، حسب آخر 3 بتات من الرقم)");cards.set("n",String(words.length));cards.set("t",num((576+all.length*32)/baud,2)+" ثانية");
  cw.innerHTML="";var lab=function(w,i){return i===0?["مزامنة","sync"]:w===0x7A89C197?["خامل","idle"]:w===addr&&i===1+frame*2?["عنوان","addr"]:["رسالة","msg"];};
  all.forEach(function(w,i){var l=lab(w,i),d=U.el("div","pcw "+l[1],null,cw);d.innerHTML="<small>"+l[0]+"</small><code>"+(w>>>0).toString(16).toUpperCase().padStart(8,"0")+"</code>";});
  var c=ctx2(cv),W=860;c.fillStyle="#0b1220";c.fillRect(0,0,W,120);c.strokeStyle="#22d3ee";c.lineWidth=2;c.beginPath();var bs=(0x7CD215D8>>>0).toString(2).padStart(32,"0")+(addr>>>0).toString(2).padStart(32,"0"),pre="10".repeat(16),seq=pre+bs,sw=(W-20)/seq.length;
  for(var p=0;p<seq.length;p++){var y=seq[p]==="1"?30:80,x=10+p*sw;if(p===0)c.moveTo(x,y);else c.lineTo(x,y);c.lineTo(x+sw,y);}c.stroke();c.fillStyle="#94a3b8";c.font="11px sans-serif";c.fillText("تمهيد 1010…",12,105);c.fillText("كلمة المزامنة",10+32*sw,105);c.fillText("العنوان",10+64*sw,105);
  note.textContent="FSK بفارق ±4.5 kHz: البت 1 تردد منخفض، والبت 0 مرتفع. كل كلمة 32 بتاً: 21 بيانات + 10 تصحيح أخطاء BCH + بت تكافؤ. الرسائل غير مشفرة، لذلك يجب على المؤسسات عدم إرسال بيانات حساسة عبر البيجر.";U.emit("pocsag",{words:words.length,frame:frame,len:msg.length});}
 draw();};

/* ===================== GNSS interference detection ===================== */
L.gnss=function(el){U.lab(el,"مختبر كشف التداخل على أنظمة تحديد المواقع (للحماية)");var mode="clean",t=0,det={};
 U.seg(el,[["clean","طبيعي"],["jam","تداخل (ضجيج عريض)"],["spoof","تزييف (إشارات مزيفة)"],["multi","انعكاسات (بين المباني)"]],"clean",function(v){mode=v;det[v]=1;upd();},"m");
 var cv=U.canvas(el,860,300),cards=U.cards(el,[["n","الأقمار المستعملة"],["c","متوسط C/N0"],["p","دقة الموقع"]]),note=U.el("div","box idea",null,el);
 var SAT=[["G05",46],["G12",44],["G15",41],["G19",38],["G24",43],["E03",42],["E11",40],["R07",37],["C21",39],["G29",33]];
 U.anim(el,function(dt){t+=dt;var c=ctx2(cv),W=860,H=300;c.fillStyle="#0b1220";c.fillRect(0,0,W,H);var used=0,sum=0,cn=[];
  SAT.forEach(function(s,i){var v=s[1]+Math.sin(t*1.3+i)*1.2;if(mode==="jam")v=Math.max(8,v-26-Math.sin(t+i)*2);if(mode==="spoof")v=50+Math.sin(t*0.4)*0.3;if(mode==="multi")v=s[1]-6+Math.sin(t*6+i*2)*6;cn.push(v);if(v>30){used++;}sum+=v;});
  var bw=(W-80)/SAT.length;SAT.forEach(function(s,i){var v=cn[i],h=v/55*200;c.fillStyle=v>40?"#22c55e":v>30?"#f59e0b":"#ef4444";c.fillRect(50+i*bw+6,240-h,bw-12,h);c.fillStyle="#e2e8f0";c.font="12px monospace";c.textAlign="center";c.fillText(s[0],50+i*bw+bw/2,258);c.fillText(Math.round(v),50+i*bw+bw/2,234-h);});
  c.textAlign="left";c.strokeStyle="#64748b";c.setLineDash([4,4]);c.beginPath();c.moveTo(40,240-30/55*200);c.lineTo(W-20,240-30/55*200);c.stroke();c.setLineDash([]);c.fillStyle="#94a3b8";c.fillText("حد التتبع 30 dB-Hz",44,240-30/55*200-6);
  var avg=sum/SAT.length;cards.set("n",used+" / "+SAT.length,used<4?"var(--bad)":"");cards.set("c",num(avg,1)+" dB-Hz");cards.set("p",mode==="clean"?"± 2 م":mode==="jam"?"لا موقع":mode==="spoof"?"± 1 م (!) لكن الموقع قفز 12 كم":"± 15–40 م",mode==="clean"?"var(--ok)":"var(--bad)");
  if(Math.round(t*10)%15===0)U.emit("gnss",{seen:Object.keys(det).length,mode:mode});});
 function upd(){note.innerHTML="<p></p>";note.querySelector("p").textContent={clean:"قوة الإشارة C/N0 متفاوتة بين الأقمار (حسب الارتفاع والاتجاه)، وهذا طبيعي.",jam:"علامة التداخل: كل الأقمار تهبط معاً في نفس اللحظة، وأرضية الضجيج حول 1575 MHz ترتفع على شلال SDR. المستقبِل يفقد الموقع.",spoof:"علامة التزييف أخبث: كل الأقمار بنفس القوة تقريباً (غير طبيعي)، وقوية جداً، والموقع أو الوقت يقفز فجأة. لا تعتمد على C/N0 وحده: قارن مع ساعة مرجعية ومستقبل ثانٍ.",multi:"الانعكاسات: قوة متذبذبة بسرعة، ودقة سيئة، لكن ليست هجوماً. حرّك الهوائي لمكان مكشوف."}[mode];}
 upd();};

/* ===================== GNU Radio flowgraph builder ===================== */
var BLK={src:["📡 مصدر RTL-SDR","→ c",2.4],thr:["⏱ Throttle","c → c",0],xlat:["🎯 Frequency Xlating FIR","c → c (يختار القناة ويخفض المعدل)",0.24],lpf:["〰 Low Pass Filter","c → c",0],fm:["📻 Quadrature Demod (FM)","c → f",0],am:["📶 Complex to Mag (AM)","c → f",0],res:["🔁 Rational Resampler","f → f (إلى 48 kHz)",0.048],audio:["🔊 Audio Sink","f ←",0],wf:["🌈 Waterfall Sink","c ←",0],file:["💾 File Sink","c ←",0],dec:["🔢 Multimon / فك","f ←",0]};
var TASKS=[["fm","مستقبل إذاعة FM",["src","xlat","fm","res","audio"],"FM: مصدر ← اختيار القناة وتخفيض المعدل ← فك FM ← تحويل المعدل لـ 48 kHz ← الصوت."],["wf","شلال مباشر",["src","wf"],"أبسط مخطط: المصدر مباشرة إلى عارض الشلال."],["am","مستقبل الطيران AM",["src","xlat","am","res","audio"],"مثل FM لكن فك AM: سعة الإشارة المركبة."],["rec","مسجّل IQ",["src","file"],"سجّل العينات الخام لتحللها لاحقاً. انتبه لحجم الملف: 2.4 Msps ≈ 4.8 MB/ث."],["pager","فك البيجر",["src","xlat","fm","res","dec"],"البيجر FSK: يُفك بـ FM أولاً ثم برنامج multimon-ng."]];
L.flowgraph=function(el){U.lab(el,"باني المخططات (على طريقة GNU Radio)");var ti=0,chain=[],done={};
 var r=U.el("div","seg",null,el);U.seg(r,TASKS.map(function(t,i){return [String(i),t[1]];}),"0",function(v){ti=+v;chain=[];draw();},"t");
 var pal=U.el("div","seg",null,el);Object.keys(BLK).forEach(function(k){var b=U.el("button","btn",BLK[k][0],pal);b.type="button";b.onclick=function(){chain.push(k);draw();};});
 var row=U.el("div","seg",null,el),undo=U.el("button","btn","↶ تراجع",row),clr=U.el("button","btn","🗑 مسح",row);undo.type=clr.type="button";undo.onclick=function(){chain.pop();draw();};clr.onclick=function(){chain=[];draw();};
 var fg=U.el("div","fgrow",null,el),res=U.el("div","cprob",null,el),cv=U.canvas(el,860,140);
 function type(k,side){var s=BLK[k][1];if(side==="out"){var m=s.match(/→\s*([cf])/);return m?m[1]:null;}var m2=s.match(/^([cf])/);return m2?m2[1]:null;}
 function draw(){var T=TASKS[ti];fg.innerHTML="";chain.forEach(function(k,i){if(i){var ok=type(chain[i-1],"out")===type(k,"in");U.el("span","fgarr"+(ok?"":" bad"),ok?"→":"✗",fg);}var b=U.el("div","fgb",null,fg);b.innerHTML="<b></b><small></small>";b.querySelector("b").textContent=BLK[k][0];b.querySelector("small").textContent=BLK[k][1];});
  if(!chain.length)U.el("p","note","أضف الكتل بالترتيب من اليمين. المهمة: "+T[1],fg);
  res.innerHTML="";var errs=[];if(chain.length&&chain[0]!=="src")errs.push("كل مخطط يبدأ بمصدر.");for(var i=1;i<chain.length;i++){var o=type(chain[i-1],"out"),n=type(chain[i],"in");if(!o)errs.push("«"+BLK[chain[i-1]][0]+"» مستهلك (Sink): لا يخرج منه شيء.");else if(o!==n)errs.push("نوع غير متوافق: «"+BLK[chain[i-1]][0]+"» يخرج "+(o==="c"?"مركّباً complex":"حقيقياً float")+" و «"+BLK[chain[i]][0]+"» يريد "+(n==="c"?"complex":n==="f"?"float":"لا مدخل"));}
  if(chain.indexOf("audio")>=0&&chain.indexOf("res")<0)errs.push("بطاقة الصوت تريد 48 kHz: المعدل الحالي أعلى بكثير، ستسمع صوتاً مشوّهاً أو تتوقف. أضف Resampler.");
  var good=JSON.stringify(chain)===JSON.stringify(T[2]);errs.forEach(function(e){U.el("div","er",null,res).textContent="✗ "+e;});
  if(good){done[T[0]]=1;U.el("div","ok",null,res).textContent="🎉 المخطط يعمل! "+T[3];}else if(!errs.length&&chain.length)U.el("div","wn",null,res).textContent="الأنواع متوافقة، لكن المخطط ناقص أو فيه كتل زائدة للمهمة.";
  var c=ctx2(cv),W=860;c.fillStyle="#0b1220";c.fillRect(0,0,W,140);c.fillStyle="#94a3b8";c.font="12px sans-serif";var rate=2.4;var tx=10;chain.forEach(function(k,i){if(BLK[k][2])rate=BLK[k][2];c.fillStyle="#e2e8f0";c.fillText((i?"→ ":"")+num(rate*1000,0)+" kS/s",tx,30);tx+=110;});
  if(good){c.strokeStyle="#34d399";c.lineWidth=2;c.beginPath();for(var x=0;x<W;x++){var y=90+Math.sin(x/9)*20*Math.sin(x/70)+Math.sin(x/3.1)*3;if(x)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();c.fillStyle="#34d399";c.fillText(T[0]==="wf"||T[0]==="rec"?"✓ البيانات تتدفق":"🔊 الصوت يخرج",10,130);}
  U.emit("flowgraph",{done:Object.keys(done).length});}
 draw();};

/* ===================== radio horizon & Fresnel ===================== */
L.horizon=function(el){U.lab(el,"مخطط الوصلة: الأفق الراديوي ومنطقة فرينل");
 var c=U.controls(el,[{id:"h1",label:"ارتفاع الهوائي 1",min:2,max:100,value:20,fmt:function(v){return v+" م";}},{id:"h2",label:"ارتفاع الهوائي 2",min:2,max:100,value:15,fmt:function(v){return v+" م";}},{id:"d",label:"المسافة",min:1,max:80,value:25,fmt:function(v){return v+" كم";}},{id:"f",label:"التردد",min:100,max:6000,step:50,value:450,fmt:function(v){return v>=1000?(v/1000)+" GHz":v+" MHz";}},{id:"ob",label:"ارتفاع عائق (تلة أو مبنى) في المنتصف",min:0,max:80,value:10,fmt:function(v){return v+" م";}}],draw);
 var cards=U.cards(el,[["h","الأفق الراديوي"],["F","نصف قطر فرينل في المنتصف"],["cl","الخلوص"]]),svg=U.svg(el,860,260),note=U.el("div","note","",el);
 function draw(){var h1=c.v("h1"),h2=c.v("h2"),d=c.v("d"),f=c.v("f"),ob=c.v("ob"),hor=4.12*(Math.sqrt(h1)+Math.sqrt(h2)),F=17.32*Math.sqrt((d/2)*(d/2)/(d*f/1000)),bulge=(d/2)*(d/2)/(2*8.5)*1000/1000*1,los=(h1+h2)/2,clear=los-bulge-ob,ok=clear>=0.6*F&&d<hor;
  cards.set("h",num(hor,1)+" كم",d>hor?"var(--bad)":"var(--ok)");cards.set("F",num(F,1)+" م");cards.set("cl",num(clear,1)+" م = "+Math.round(clear/F*100)+"% من فرينل",clear>=0.6*F?"var(--ok)":clear>0?"var(--warn)":"var(--bad)");
  var W=860,H=260,X=function(km){return 40+km/d*(W-80);},mx=Math.max(h1,h2,ob+bulge,los+F)+10,Y=function(m){return H-30-m/mx*(H-60);},g='';
  var earth=[];for(var k=0;k<=40;k++){var km=k/40*d,b=km*(d-km)/(2*8.5);earth.push(X(km)+","+Y(b));}g+='<polygon points="'+X(0)+","+Y(0)+" "+earth.join(" ")+" "+X(d)+","+Y(0)+'" fill="#3f2d18"/>';
  g+='<polygon points="'+X(d/2-d*0.06)+","+Y(bulge)+" "+X(d/2)+","+Y(bulge+ob)+" "+X(d/2+d*0.06)+","+Y(bulge)+'" fill="#57534e"/>';
  var up=[],dn=[];for(var k2=0;k2<=40;k2++){var km2=k2/40*d,yl=h1+(h2-h1)*km2/d,r=k2===0||k2===40?0:17.32*Math.sqrt(km2*(d-km2)/(d*f/1000));up.push(X(km2)+","+Y(yl+r));dn.unshift(X(km2)+","+Y(yl-r));}
  g+='<polygon points="'+up.concat(dn).join(" ")+'" fill="'+(ok?"#22c55e":"#ef4444")+'" fill-opacity=".18" stroke="'+(ok?"#22c55e":"#ef4444")+'" stroke-dasharray="4 3"/>';
  g+='<line x1="'+X(0)+'" y1="'+Y(h1)+'" x2="'+X(d)+'" y2="'+Y(h2)+'" stroke="#facc15" stroke-width="2"/><line x1="'+X(0)+'" y1="'+Y(0)+'" x2="'+X(0)+'" y2="'+Y(h1)+'" stroke="#e2e8f0" stroke-width="4"/><line x1="'+X(d)+'" y1="'+Y(bulge*0)+'" x2="'+X(d)+'" y2="'+Y(h2)+'" stroke="#e2e8f0" stroke-width="4"/>';
  g+=U.txt(X(0),Y(h1)-8,"📡",{size:16,anchor:"middle"})+U.txt(X(d),Y(h2)-8,"📡",{size:16,anchor:"middle"});
  svg.innerHTML=g;note.textContent=d>hor?"✗ المسافة أبعد من الأفق الراديوي: ارفع الهوائيين.":clear<0?"✗ العائق يقطع خط النظر تماماً.":clear<0.6*F?"⚠ خط النظر موجود لكن منطقة فرينل مسدودة جزئياً: فقد إضافي وتذبذب. القاعدة: 60% من فرينل خالية على الأقل.":"✓ وصلة نظيفة: خط نظر ومنطقة فرينل خالية. لاحظ أن الترددات الأعلى تحتاج فرينل أضيق.";U.emit("horizon",{ok:ok,d:d,f:f});}
 draw();};
})();
