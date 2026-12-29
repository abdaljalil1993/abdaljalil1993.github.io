(function(){
"use strict";
var L=window.LABS,C=U.C,R=Math.random;
function logMap(v,a,b){return Math.pow(10,U.log10(a)+v/100*(U.log10(b)-U.log10(a)));}

/* 34. SDR chooser */
var SDRS=[["RTL-SDR Blog V4",0.5,1766,2.4,8,false,1,"~40$","الأرخص والأفضل للبداية؛ HF مدمج في V4"],["Airspy Mini",24,1700,6,12,false,1,"~120$","نظيف وحساس لـ VHF/UHF"],["Airspy R2",24,1700,10,12,false,1,"~200$","عرض 10 MHz ومدى ديناميكي أفضل"],["SDRplay RSPdx",0.001,2000,10,14,false,1,"~250$","ممتاز من HF حتى 2 GHz"],
 ["HackRF One",1,6000,20,8,true,1,"~350$","يغطي حتى 6 GHz ويرسل (نصف مزدوج)؛ مدى ديناميكي متواضع"],["ADALM-Pluto",325,3800,20,12,true,1,"~230$","يرسل ويستقبل معاً؛ المدى قابل للتوسيع برمجياً لـ 70–6000 MHz"],["bladeRF 2.0 micro",47,6000,56,12,true,2,"~500$+","عرض 56 MHz، قناتان، FPGA"],["USRP B210",70,6000,56,12,true,2,"~2000$+","احترافي، قناتان متزامنتان"],["KrakenSDR",24,1766,2.4,8,false,5,"~550$","5 قنوات متزامنة لتحديد الاتجاه"]];
L.sdrpick=function(el){U.lab(el,"مختبر: اختر جهاز SDR المناسب");
 var k=U.controls(el,[{id:"f",label:"أعلى تردد تحتاجه",min:0,max:100,value:60,fmt:function(v){return U.fmtHz(logMap(v,3e7,6e9));}},{id:"bw",label:"العرض اللحظي المطلوب",min:1,max:56,value:5,fmt:function(v){return v+" MHz";}}],draw);
 var ch=U.checks(el,[{id:"tx",label:"أحتاج إرسالاً (مختبر/اختبار فقط)",value:0},{id:"hf",label:"أحتاج HF (تحت 30 MHz)",value:0},{id:"df",label:"أحتاج تحديد اتجاه (عدة قنوات)",value:0}],draw);var out=U.el("div","tablewrap",null,el);
 function draw(){var f=logMap(k.v("f"),3e7,6e9)/1e6,bw=k.v("bw"),tx=ch.v("tx"),hf=ch.v("hf"),df=ch.v("df"),ok=SDRS.filter(function(s){return s[2]>=f&&s[3]>=bw&&(!tx||s[5])&&(!hf||s[1]<=3)&&(!df||s[6]>=2);});
  U.emit("sdrpick",{n:ok.length,f:f,bw:bw});out.innerHTML=ok.length?'<table class="t"><thead><tr><th>الجهاز</th><th>المدى</th><th>العرض</th><th>البتات</th><th>إرسال</th><th>تقريباً</th><th>ملاحظة</th></tr></thead><tbody>'+ok.map(function(s){return '<tr><td><bdi>'+s[0]+'</bdi></td><td><bdi>'+(s[1]<1?(s[1]*1000)+" kHz":s[1]+" MHz")+" – "+(s[2]>=1000?(s[2]/1000)+" GHz":s[2]+" MHz")+'</bdi></td><td><bdi>'+s[3]+' MHz</bdi></td><td>'+s[4]+'</td><td>'+(s[5]?"نعم":"لا")+'</td><td><bdi>'+s[7]+'</bdi></td><td>'+s[8]+'</td></tr>';}).join("")+'</tbody></table>':'<div class="note" style="color:var(--bad)">لا يوجد جهاز في القائمة يحقق كل الشروط معاً؛ خفّف أحدها.</div>';}
 draw();};

/* 35. measurement cursors */
var REC={dmr:{n:"تسجيل DMR",dt:2,span:50,unit:"kHz",gen:function(t,x){return (Math.floor(t/30)%2===0&&t>40&&t<330&&Math.abs(x-300)<75)?0.85:0;}},pocsag:{n:"تسجيل جهاز نداء",dt:10,span:50,unit:"kHz",gen:function(t,x){return (t>300&&t<2200&&(Math.abs(x-246)<8||Math.abs(x-354)<8))?0.85*(R()<0.7?1:0):0;}},
 pulse:{n:"نبضة مجهولة",dt:0.5,span:4,unit:"MHz",gen:function(t,x){return ((t%37)<2.5&&Math.abs(x-300)<130)?0.85:0;}}};
L.measure=function(el){U.lab(el,"مختبر: قِس بالمؤشرات كما في Inspectrum");var cur="dmr";
 var sg=U.seg(el,Object.keys(REC).map(function(k){return [k,REC[k].n];}),"dmr",function(v){cur=v;render();},"rec");
 var c=U.cards(el,[["dt","الفرق الزمني بين المؤشرين الأفقيين"],["df","الفرق الترددي بين المؤشرين العموديين"],["r","المعدل المقابل 1/Δt"]]);U.el("div","cap","اسحب الخطوط الملونة بالفأرة أو بالإصبع",el);
 var wrap=U.el("div",null,null,el);wrap.style.position="relative";var cv=U.canvas(wrap,600,300);var sv=U.svg(wrap,600,300);sv.parentNode.style.cssText="position:absolute;inset:0";sv.style.touchAction="none";
 var cur2={x1:225,x2:375,y1:60,y2:120},drag=null;
 function render(){var r=REC[cur],x=cv.getContext("2d"),img=x.createImageData(600,300);for(var row=0;row<300;row++){var t=row*r.dt;for(var col=0;col<600;col++){var v=r.gen(t,col)+0.08+R()*0.08,cc=U.wfColor(v),i=4*(row*600+col);img.data[i]=cc[0];img.data[i+1]=cc[1];img.data[i+2]=cc[2];img.data[i+3]=255;}}x.putImageData(img,0,0);draw();}
 function draw(){var r=REC[cur],dt=Math.abs(cur2.y2-cur2.y1)*r.dt,df=Math.abs(cur2.x2-cur2.x1)/600*r.span;c.set("dt",dt.toFixed(1)+" ms");c.set("df",(r.unit==="MHz"?df.toFixed(2):df.toFixed(1))+" "+r.unit);c.set("r",dt>0?(1000/dt).toFixed(1)+" Hz":"—");U.emit("measure",{rec:cur,dt:dt,df:df});
  sv.innerHTML='<line x1="'+cur2.x1+'" y1="0" x2="'+cur2.x1+'" y2="300" stroke="#5cc8ff" stroke-width="2"/><line x1="'+cur2.x2+'" y1="0" x2="'+cur2.x2+'" y2="300" stroke="#5cc8ff" stroke-width="2"/><line x1="0" y1="'+cur2.y1+'" x2="600" y2="'+cur2.y1+'" stroke="#4ee39b" stroke-width="2"/><line x1="0" y1="'+cur2.y2+'" x2="600" y2="'+cur2.y2+'" stroke="#4ee39b" stroke-width="2"/>'+U.txt(4,14,"time ↓ (oldest at bottom)",{size:11,fill:"#fff"});}
 function pos(e){var b=sv.getBoundingClientRect();return [(e.clientX-b.left)/b.width*600,(e.clientY-b.top)/b.height*300];}
 sv.addEventListener("pointerdown",function(e){var p=pos(e),c0=[["x1",Math.abs(p[0]-cur2.x1)],["x2",Math.abs(p[0]-cur2.x2)],["y1",Math.abs(p[1]-cur2.y1)],["y2",Math.abs(p[1]-cur2.y2)]].sort(function(a,b){return a[1]-b[1];})[0];if(c0[1]<30){drag=c0[0];sv.setPointerCapture(e.pointerId);}});
 sv.addEventListener("pointermove",function(e){if(!drag)return;var p=pos(e);cur2[drag]=U.clamp(drag[0]==="x"?p[0]:p[1],0,drag[0]==="x"?600:300);draw();});
 sv.addEventListener("pointerup",function(){drag=null;});render();};

/* 36. radar */
L.radar=function(el){U.lab(el,"مختبر: معادلات الرادار النبضي");
 var k=U.controls(el,[{id:"tau",label:"عرض النبضة",min:0.1,max:20,step:0.1,value:1,fmt:function(v){return v+" µs";}},{id:"prf",label:"تكرار النبضات PRF",min:0.3,max:20,step:0.1,value:1,fmt:function(v){return v+" kHz";}},{id:"pk",label:"القدرة القصوى",min:1,max:1000,value:100,fmt:function(v){return v+" kW";}}],draw);
 var c=U.cards(el,[["res","دقة المسافة c·τ/2"],["max","أقصى مسافة بلا غموض c/(2·PRF)"],["bw","عرض الطيف ≈ 1/τ"],["avg","القدرة المتوسطة"]]);var sv=U.svg(el,680,160);
 function draw(){var tau=k.v("tau"),prf=k.v("prf"),pk=k.v("pk"),res=150*tau,mx=150000/prf,duty=tau*1e-6*prf*1e3;c.set("res",res>=1000?(res/1000).toFixed(1)+" km":res.toFixed(0)+" m");c.set("max",(mx/1000).toFixed(0)+" km");c.set("bw",(1/tau).toFixed(2)+" MHz");c.set("avg",(pk*duty*1000).toFixed(0)+" W");U.emit("radar",{res:res,max:mx/1000,tau:tau,prf:prf});
  var win=3000,s='<line x1="40" y1="120" x2="660" y2="120" stroke="currentColor" stroke-opacity=".4"/>',T=1000/prf;for(var t=0;t<win;t+=T){var x=40+t/win*620,w=Math.max(1.5,tau/win*620);s+='<rect x="'+x+'" y="40" width="'+w+'" height="80" fill="'+C.amber+'"/>';if(t+T<win)s+='<path d="M'+(x+w)+' 112 L'+(40+(t+T)/win*620)+' 112" stroke="'+C.teal+'" stroke-dasharray="3 3"/>';}
  sv.innerHTML=s+U.txt(40,145,"0",{size:11})+U.txt(660,145,"3 ms → time",{anchor:"end",size:11})+U.txt(40,28,"orange: transmit pulses · green dashed: listening for echoes",{size:11});}
 draw();};

/* 37. orbits */
L.orbit=function(el){U.lab(el,"مختبر: المدارات");var MU=398600.4418,RE=6371,ang=0;
 var k=U.controls(el,[{id:"h",label:"الارتفاع",min:0,max:100,value:30,fmt:function(v){return Math.round(logMap(v,300,36000)).toLocaleString("en")+" km";}}],draw);
 var sg=U.el("div","seg",null,el);[["ISS ~420",420],["Meteor ~830",830],["Starlink ~550",550],["GPS ~20,200",20200],["Geostationary 35,786",35786]].forEach(function(p){var b=U.el("button",null,p[0],sg);b.onclick=function(){k.set("h",(U.log10(p[1])-U.log10(300))/(U.log10(36000)-U.log10(300))*100);draw();U.emit("orbit",{h:p[1]});};});
 var c=U.cards(el,[["T","زمن الدورة"],["v","السرعة"],["dop","دوبلر أقصى على 1.7 GHz"],["fs","خسارة الطريق عند السمت (1.7 GHz)"]]);var cv=U.canvas(el,680,300),x=cv.getContext("2d"),h=1000;
 function draw(){h=logMap(k.v("h"),300,36000);var a=RE+h,T=2*Math.PI*Math.sqrt(a*a*a/MU),v=Math.sqrt(MU/a);c.set("T",T>=3600?(T/3600).toFixed(2)+" h":(T/60).toFixed(0)+" min");c.set("v",v.toFixed(2)+" km/s");var vr=Math.max(0,v-0.465*Math.cos(0));c.set("dop",h>30000?"≈ 0":"± "+(v*0.9*1.7e9/3e5/1000).toFixed(0)+" kHz");c.set("fs",(20*U.log10(h)+20*U.log10(1700)+32.44).toFixed(1)+" dB");U.emit("orbit",{h:h,T:T});}
 U.anim(el,function(dt){var a=RE+h,T=2*Math.PI*Math.sqrt(a*a*a/MU);ang+=dt*2*Math.PI/(T/600);var dark=document.documentElement.dataset.theme==="dark";x.fillStyle=dark?"#0e1626":"#f6f8fc";x.fillRect(0,0,680,300);
  var sc=130/(RE+36000),cx=340,cy=150,re=Math.max(RE*sc,18),ro=re+h*sc*((RE*sc<18)?18/(RE*sc):1);x.fillStyle="#1f5fa8";x.beginPath();x.arc(cx,cy,re,0,7);x.fill();x.strokeStyle="rgba(255,176,46,.5)";x.setLineDash([4,4]);x.beginPath();x.arc(cx,cy,ro,0,7);x.stroke();x.setLineDash([]);
  x.fillStyle="#ffb02e";x.beginPath();x.arc(cx+ro*Math.cos(ang),cy-ro*Math.sin(ang),6,0,7);x.fill();x.fillStyle=dark?"#e8ecf5":"#141a2b";x.font="12px Plex Ar,Segoe UI,sans-serif";x.fillText("Earth (to scale with orbit)",10,290);});
 draw();};

/* 38. interference */
var INT={none:["لا تداخل","الأرضية مستقرة."],cw:["نغمة مستمرة CW","خط رفيع ثابت قوي: مذبذب متسرب، أو توافقية من جهاز قريب، أو تداخل بنغمة."],wide:["ضجيج عريض","ارتفاع الأرضية كلها: مصدر ضجيج صناعي قريب (محرك، شاحن رديء، إضاءة) أو تداخل ضجيجي."],sweep:["مسح ترددي","خط مائل يتكرر يمسح الحزمة: تداخل ماسح أو رادار FMCW قريب."],pulse:["نبضات","ومضات عريضة قصيرة متكررة: رادار، شرارة كهربائية، أو مفاتيح طاقة."],splatter:["تسرب من قناة مجاورة","إشارة قوية مجاورة بأكتاف عريضة: مرسل مشبع أو مكبر غير خطي."]};
L.interference=function(el){U.lab(el,"مختبر: تمييز التداخل");var type="none",t=0;
 var sg=U.seg(el,Object.keys(INT).map(function(k){return [k,INT[k][0]];}),"none",function(v){type=v;},"type");
 var c=U.cards(el,[["fl","ارتفاع الأرضية عن خط الأساس"],["h","التشخيص"]]);var wf=new U.Waterfall(U.canvas(el,680,180));
 U.every(el,50,function(){t+=1;var a=[],rise=0,i;for(i=0;i<300;i++){var v=0.12+R()*0.06;if(Math.abs(i-150)<12)v=Math.max(v,0.6);
   if(type==="cw"&&Math.abs(i-90)<1.5)v=0.95;if(type==="wide"){v+=0.22;rise=8;}if(type==="sweep"&&Math.abs(i-(t*6)%300)<3)v=0.95;if(type==="pulse"&&t%25<2)v=Math.max(v,0.75);if(type==="splatter"){var d=Math.abs(i-220);if(d<14)v=0.98;else if(d<60)v=Math.max(v,0.75-d/90);}a.push(v);}
  wf.push(a);c.set("fl","+"+rise+" dB",rise?"var(--bad)":"var(--ok)");c.set("h",INT[type][1]);});};

/* 39. classifier */
var CLS=[["DMR",[12.5e3,0.5],C.amber],["TETRA",[25e3,1],C.purple],["LTE",[10e6,1],C.blue],["Wi-Fi",[20e6,0.15],C.teal],["Bluetooth",[1e6,0.6],C.red],["LoRa",[125e3,0.05],C.green],["FPV analog",[18e6,1],C.coral],["433 sensor",[30e3,0.02],C.gray]];
L.classifier=function(el){U.lab(el,"مختبر: مصنّف أقرب الجيران");var pts=[];CLS.forEach(function(c){for(var i=0;i<14;i++)pts.push([U.log10(c[1][0])+U.randn()*0.12,U.clamp(c[1][1]+U.randn()*0.06,0,1),c]);});
 var k=U.controls(el,[{id:"bw",label:"العرض المقاس",min:0,max:100,value:40,fmt:function(v){return U.fmtHz(logMap(v,5e3,4e7));}},{id:"du",label:"نسبة زمن الإرسال",min:0,max:100,value:50,fmt:function(v){return v+" %";}}],draw);
 var c=U.cards(el,[["p","التصنيف"],["conf","الثقة (أصوات الجيران)"]]);var sv=U.svg(el,680,330);
 function draw(){var x=U.log10(logMap(k.v("bw"),5e3,4e7)),y=k.v("du")/100,X=function(v){return 50+(v-U.log10(5e3))/(U.log10(4e7)-U.log10(5e3))*600;},Y=function(v){return 290-v*270;};
  var d=pts.map(function(p){return [Math.hypot((p[0]-x)/1.0,(p[1]-y)*3),p];}).sort(function(a,b){return a[0]-b[0];}).slice(0,5),votes={};d.forEach(function(q){votes[q[1][2][0]]=(votes[q[1][2][0]]||0)+1;});var best=Object.keys(votes).sort(function(a,b){return votes[b]-votes[a];})[0];
  c.set("p",best);c.set("conf",votes[best]+" / 5",votes[best]>=4?"var(--ok)":"var(--warn)");U.emit("classifier",{p:best,v:votes[best]});
  var s='<rect x="50" y="20" width="600" height="270" fill="none" stroke="currentColor" stroke-opacity=".2"/>';pts.forEach(function(p){s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="4" fill="'+p[2][2]+'" opacity=".75"/>';});
  d.forEach(function(q){s+='<line x1="'+X(x)+'" y1="'+Y(y)+'" x2="'+X(q[1][0])+'" y2="'+Y(q[1][1])+'" stroke="currentColor" stroke-opacity=".5"/>';});s+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="9" fill="none" stroke="currentColor" stroke-width="3"/>';
  [1e4,1e5,1e6,1e7].forEach(function(f){s+=U.txt(X(U.log10(f)),308,U.fmtHz(f),{anchor:"middle",size:11});});s+=U.txt(46,26,"100% on",{anchor:"end",size:11})+U.txt(46,292,"0%",{anchor:"end",size:11})+U.txt(350,326,"bandwidth (log) →",{anchor:"middle",size:11});sv.innerHTML=s;}
 U.el("div","legend",CLS.map(function(c){return '<span style="color:'+c[2]+'">●</span> '+c[0];}).join(" · "),el);draw();};

/* 40. case studies */
var CASES={
 c1:{n:"إشارة غريبة على 2.4 GHz",steps:[
  ["ظهرت فجأة كتلة عريضة على 2.44 GHz لم تكن في خط الأساس. ما أول ما تفعله؟",[["أقيس عرضها وإيقاعها الزمني",1,"صحيح: الصفات أولاً قبل أي استنتاج."],["أعلن فوراً أنها درون",0,"متسرع: Wi-Fi يعيش على نفس الحزمة."],["أتجاهلها",0,"قد تكون مهمة؛ القياس لا يكلف شيئاً."]]],
  ["العرض ~20 MHz، الشكل مسطح، والدفعات منتظمة ومستمرة منذ 10 دقائق. ومعها نقاط ضيقة تقفز على عرض الحزمة. ماذا تشبه؟",[["Wi-Fi عادي",0,"Wi-Fi دفعاته عشوائية مع إعلان كل 102.4 ms، ولا يرافقه قفز منتظم."],["فيديو درون رقمي مع رابط تحكم",1,"صحيح: OFDM منتظم + FHSS ضيق = التركيبة النموذجية."],["بلوتوث",0,"البلوتوث نقاط فقط بلا كتلة عريضة."]]],
  ["كيف تتأكد أكثر؟",[["أبحث عن دفعات 10 MHz تتكرر كل ~600 ms (DroneID) وأحدد الاتجاه",1,"ممتاز: دليل إضافي + تحديد اتجاه من محطتين أو أكثر."],["أرفع الكسب للأقصى",0,"ستشبع الجهاز وتصنع إشارات وهمية."],["أنتظر حتى تختفي",0,"ستفوتك فرصة تحديد الموقع."]]]]},
 c2:{n:"تداخل على قناة القبضات",steps:[
  ["المستخدمون يشتكون من ضجيج على قناة 450 MHz. على الشلال الأرضية مرتفعة 10 dB على عرض كبير. ما الاحتمال الأول؟",[["مصدر ضجيج عريض قريب",1,"صحيح: ارتفاع الأرضية العريض علامة ضجيج صناعي أو تداخل ضجيجي."],["قبضة DMR أخرى",0,"DMR كتلة 12.5 kHz، لا ترفع أرضية واسعة."],["مشكلة في التطبيق",0,"الشلال يقول غير ذلك."]]],
  ["الضجيج يظهر يومياً من 8 صباحاً حتى 4 مساءً فقط. ماذا يخبرك؟",[["مرتبط بنشاط بشري: جهاز يعمل في ساعات الدوام",1,"بالضبط: النمط الزمني يكشف المصدر."],["ظاهرة جوية",0,"لا تتبع ساعات الدوام."],["قمر صناعي",0,"الأقمار لا تتبع الدوام."]]],
  ["كيف تصل للمصدر؟",[["هوائي اتجاهي ومخفّف، وأمشي نحو الأقوى، ثم أفحص الأجهزة بالقطع واحداً واحداً",1,"صحيح: الاقتراب الميداني ثم العزل."],["أغيّر تردد القناة فقط",0,"حل مؤقت لا يجد المصدر."],["أرفع قدرة القبضات",0,"لن تحل المشكلة لكل المستقبلات."]]]]},
 c3:{n:"نبضة متكررة على 433 MHz",steps:[
  ["نقاط على خط واحد على 433.92 MHz كل 48 ثانية بالضبط. ما هي غالباً؟",[["حساس لاسلكي (طقس/حرارة)",1,"صحيح: الدورية الدقيقة علامة جهاز آلي."],["ريموت باب",0,"الريموت لا يرسل بانتظام، فقط عند الضغط."],["DMR",0,"لا علاقة بالشكل أو الحزمة."]]],
  ["كيف تقرأ محتواها؟",[["أسجلها وأفك OOK بأداة مثل URH أو rtl_433",1,"صحيح: تشغيل/إطفاء بسيط يُفك بسهولة."],["أحتاج مفتاح تشفير",0,"معظم هذه الحساسات غير مشفرة."],["لا يمكن",0,"يمكن، وهي من أسهل الإشارات."]]],
  ["الحساس يرسل الحرارة 23.4 ورقماً تعريفياً. لماذا يهمك الرقم التعريفي؟",[["لأميّز بين عدة حساسات وأتتبع جهازاً بعينه",1,"صحيح: الهوية تربط الرسائل بمصدر واحد."],["لا يهم",0,"يهم لفصل الأجهزة."],["لأنه كلمة سر",0,"ليس كلمة سر، مجرد معرّف."]]]]}};
L.case=function(el){U.lab(el,"حالة دراسية تفاعلية");var id=el.dataset.case||"c1",cs=CASES[id],i=0,score=0;var box=U.el("div",null,null,el);
 function show(){if(i>=cs.steps.length){box.innerHTML='<div class="note" style="font-size:16px">🎉 أنهيت الحالة: <b>'+cs.n+'</b> — '+score+' / '+cs.steps.length+' قرارات صحيحة من أول مرة.</div>';U.event("case",id);U.emit("case",{done:id});return;}
  var st=cs.steps[i],first=true;box.innerHTML='<div class="cap">الخطوة '+(i+1)+' من '+cs.steps.length+'</div><p style="font-weight:600">'+st[0]+'</p>';var fb=U.el("div","note","",null);
  st[1].forEach(function(o){var b=U.el("button","qo",o[0],box);b.style.cssText="display:block;width:100%;text-align:right;margin:6px 0";b.onclick=function(){if(o[1]){b.classList.add("right");fb.innerHTML="✓ "+o[2];fb.style.color="var(--ok)";if(first)score++;var nx=U.el("button","btn primary","التالي ←",fb);nx.style.marginInlineStart="10px";nx.onclick=function(){i++;show();};}else{b.classList.add("wrong");fb.innerHTML="✗ "+o[2];fb.style.color="var(--bad)";first=false;}};});box.appendChild(fb);}
 U.el("div","labtitle",cs.n,null);el.querySelector(".labtitle").textContent="حالة دراسية: "+cs.n;show();};

/* journey page */
L.journey=function(el){var G=U.G,S=G.state(),root=document.body.dataset.root||"",li=G.level(S.xp),cur=G.levels[li][0],nx=G.levels[li+1]?G.levels[li+1]:null,pct=nx?Math.round((S.xp-cur)/(nx[0]-cur)*100):100;
 var done=G.chapters.filter(function(i){return S.done[i[0]];}).length;
 var h='<div class="hero" style="min-height:220px"><canvas></canvas><div class="in"><p style="margin:0;color:#ffd27a">مستواك الحالي</p><h1>'+G.levels[li][1]+'</h1><p>'+S.xp+' XP'+(nx?' — باقي '+(nx[0]-S.xp)+' XP للوصول إلى «'+nx[1]+'»':' — وصلت لأعلى مستوى!')+'</p><div class="xp" style="display:inline-flex;background:rgba(255,255,255,.08)"><span class="bar" style="width:220px"><i style="width:'+pct+'%"></i></span><span class="pts">'+pct+'%</span></div></div></div>';
 h+='<div class="stats"><div class="stat"><b>'+done+' / '+G.chapters.length+'</b><span>فصول منجزة في كل المسارات</span></div><div class="stat"><b>'+Object.keys(S.missions).length+'</b><span>مهمات منجزة</span></div><div class="stat"><b>'+Object.keys(S.badges).length+' / '+G.badges.length+'</b><span>شارات</span></div><div class="stat"><b>🔥 '+S.streak.count+'</b><span>أيام متتالية</span></div><div class="stat"><b>'+(S.cmds||0)+'</b><span>أوامر في الطرفية</span></div></div>';
 h+='<h2>خريطة الرحلة</h2>';G.trackIds.forEach(function(t){var T=G.tracks[t],c=G.chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length;h+='<h3>'+T.ic+' '+T.name+' <small class="cap">'+d+' / '+c.length+'</small></h3>';
  T.nav.forEach(function(p){var its=p.items.filter(function(i){return G.isCh(i[0]);});if(!its.length)return;h+='<div class="cap" style="font-size:13px">'+p.part+'</div><div class="path">'+its.map(function(i){return '<a class="node'+(S.done[i[0]]?" done":"")+'" href="'+root+i[1]+'" title="'+i[2]+'">'+i[0].replace(/^[LMDN]0?/,"")+'</a>';}).join("")+'</div>';});});
 h+='<h2>الشارات</h2><div class="badges">'+G.badges.map(function(b){return '<div class="badge'+(S.badges[b[0]]?" got":"")+'"><div class="ic">'+b[1]+'</div><b>'+b[2]+'</b><small>'+b[3]+'</small></div>';}).join("")+'</div>';
 h+='<h2>المستويات</h2><div class="path">'+G.levels.map(function(l,i){return '<span class="chip'+(i<=li?" sig":"")+'">'+l[1]+' · <bdi>'+l[0]+' XP</bdi></span>';}).join("")+'</div>';
 h+='<h2>نقل التقدم</h2><p>التقدم محفوظ على هذا المتصفح فقط. لنقله لجهاز آخر انسخ الرمز والصقه هناك.</p><textarea id="jcode" style="width:100%;height:70px;direction:ltr;font-family:var(--mono);font-size:12px;background:var(--surface2);color:var(--text);border:1px solid var(--border2);border-radius:10px;padding:8px"></textarea><div class="seg"><button class="btn" id="jexp">أظهر رمز تقدمي</button><button class="btn" id="jcopy">نسخ</button><button class="btn" id="jimp">استيراد من الرمز</button></div><div class="note" id="jmsg"></div>';
 var fin=G.trackIds.filter(function(t){return G.chOf(t).every(function(i){return S.done[i[0]];});});
 h+='<h2>شهادات الإتمام</h2>';if(fin.length){h+='<div class="seg noprint"><input id="jname" type="text" placeholder="اكتب اسمك" style="font:inherit;padding:6px 10px;border-radius:10px;border:1px solid var(--border2);background:var(--surface2);color:var(--text);min-height:40px"><select id="jtr" style="font:inherit;padding:6px 10px;border-radius:10px;border:1px solid var(--border2);background:var(--surface2);color:var(--text);min-height:40px">'+fin.map(function(t){return '<option value="'+t+'">'+G.tracks[t].name+'</option>';}).join("")+'</select><button class="btn primary" id="jprint">اطبع الشهادة</button></div><div class="cert"><p>الأكاديمية تشهد بأن</p><h2 id="cname" style="font-size:34px">—</h2><p id="ctr"></p><p>بمستوى «'+G.levels[li][1]+'» و '+S.xp+' نقطة خبرة</p><p class="cap">'+new Date().toLocaleDateString("ar")+'</p></div>';}
 else h+='<p>أنهِ كل فصول أي مسار لتحصل على شهادته. المسارات: '+G.trackIds.map(function(t){var c=G.chOf(t);return G.tracks[t].name+' ('+c.filter(function(i){return S.done[i[0]];}).length+'/'+c.length+')';}).join("، ")+'.</p>';
 el.innerHTML=h;heroWave(el.querySelector(".hero canvas"));
 var tc=el.querySelector("#jcode"),msg=el.querySelector("#jmsg");el.querySelector("#jexp").onclick=function(){tc.value=G.exportCode();};el.querySelector("#jcopy").onclick=function(){tc.value=tc.value||G.exportCode();try{navigator.clipboard.writeText(tc.value).then(function(){msg.textContent="نُسخ ✓";},function(){tc.select();msg.textContent="حدده وانسخه يدوياً";});}catch(e){tc.select();}};
 el.querySelector("#jimp").onclick=function(){if(G.importCode(tc.value)){msg.textContent="تم الاستيراد ✓ — أعد تحميل الصفحة";msg.style.color="var(--ok)";}else{msg.textContent="الرمز غير صالح";msg.style.color="var(--bad)";}};
 var nm=el.querySelector("#jname");if(nm){var sel=el.querySelector("#jtr"),upd=function(){el.querySelector("#cname").textContent=nm.value||"—";var t=sel.value,c=G.chOf(t);el.querySelector("#ctr").textContent="أتمّ جميع فصول مسار «"+G.tracks[t].name+"» ("+c.length+" فصلاً) ومختبراتها التفاعلية";};nm.oninput=upd;sel.onchange=upd;upd();el.querySelector("#jprint").onclick=function(){try{window.print();}catch(e){}};}};

/* portal & track homes */
L.portal=function(el){var G=U.G,S=G.state(),root=document.body.dataset.root||"",h="";
 if(S.last&&S.last.href)h+='<a class="continue" href="'+root+S.last.href+'"><span style="font-size:28px">▶</span><span><small class="cap">تابع من حيث توقفت</small><br><b></b></span></a>';
 h+='<h2>المسارات</h2><div class="tcards">'+G.trackIds.map(function(t){var T=G.tracks[t],c=G.chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length;return '<a class="tcard" href="'+root+T.home+'"><span class="ic">'+T.ic+'</span><h3>'+T.name+'</h3><p>'+T.desc+'</p><small>'+c.length+' فصلاً · أنجزت '+d+'</small><span class="pg"><i style="width:'+Math.round(d/c.length*100)+'%"></i></span></a>';}).join("")+'</div>';
 el.innerHTML=h;var b=el.querySelector(".continue b");if(b)b.textContent=S.last.t;};
L.trackhome=function(el){var G=U.G,S=G.state(),root=document.body.dataset.root||"",t=el.dataset.track,T=G.tracks[t],c=G.chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length,next=c.filter(function(i){return !S.done[i[0]];})[0];
 var h='<div class="stats"><div class="stat"><b>'+d+' / '+c.length+'</b><span>فصول منجزة</span></div><div class="stat"><b>'+Math.round(d/c.length*100)+'%</b><span>من المسار</span></div></div>';
 if(next&&d)h+='<a class="continue" href="'+root+next[1]+'"><span style="font-size:28px">▶</span><span><small class="cap">الفصل التالي</small><br><b>'+next[2]+'</b></span></a>';
 h+='<h2>الفصول</h2>';T.nav.forEach(function(p){var its=p.items.filter(function(i){return G.isCh(i[0]);});if(!its.length)return;h+='<div class="cap" style="font-size:14px;margin-top:10px">'+p.part+'</div><div class="path">'+its.map(function(i){return '<a class="node'+(S.done[i[0]]?" done":"")+'" href="'+root+i[1]+'" title="'+i[2]+'">'+i[0].replace(/^[LMDN]0?/,"")+'</a>';}).join("")+'</div><ul class="cap" style="margin-top:4px">'+its.map(function(i){return '<li><a href="'+root+i[1]+'">'+i[2]+'</a>'+(S.done[i[0]]?' ✓':'')+'</li>';}).join("")+'</ul>';});
 el.innerHTML=h;};

/* animated hero waterfall */
function heroWave(cv){if(!cv)return;var r=cv.getBoundingClientRect();cv.width=Math.max(300,Math.round(r.width/2));cv.height=Math.max(150,Math.round(r.height/2));var wf=new U.Waterfall(cv),t=0,W=cv.width;
 var tick=function(){t++;var a=[];for(var i=0;i<W;i++){var x=i/W,v=0.06+R()*0.06;v+=0.7*Math.exp(-Math.pow((x-0.25)/0.03,2));if(Math.floor(t/6)%2)v+=0.55*Math.exp(-Math.pow((x-0.55)/0.012,2));v+=0.4*Math.exp(-Math.pow((x-((t*0.004)%1))/0.004,2));if(x>0.72&&x<0.86)v+=0.32;if(R()<0.004)v+=0.6;a.push(Math.min(1,v));}wf.push(a);};
 for(var k=0;k<cv.height;k++)tick();if(!matchMedia("(prefers-reduced-motion: reduce)").matches)U.every(cv,60,tick);}
L.hero=function(el){heroWave(el.querySelector("canvas"));};

/* review flashcards */
L.review=function(el){U.lab(el,"بطاقات المراجعة");var G=U.G,deck=Object.keys(G.gloss).map(function(k){return [k,G.gloss[k]];}).concat([["+3 dB","ضعف القدرة"],["+10 dB","عشرة أضعاف القدرة"],["−174 dBm/Hz","الضجيج الحراري في كل هرتز عند حرارة الغرفة"],["λ = c / f","طول الموجة = سرعة الضوء ÷ التردد"],["B ≈ Rs × (1+α)","عرض الإشارة الرقمية من سرعة الرموز"],["C = B log2(1+SNR)","حد شانون لأقصى سعة"],["1090 MHz","ADS-B من الطائرات"],["2402 / 2426 / 2480","قنوات إعلان BLE"],["102.4 ms","فاصل إعلان Wi-Fi"],["30 ms","شريحة DMR الزمنية"],["25 kHz مستمرة","برج TETRA"],["R1 = 5658 MHz","أول قناة Raceband لـ FPV"],["PCI = 3·N1 + N2","رقم الخلية الفيزيائي في LTE"],["4.615 ms","إطار GSM: 8 فتحات زمنية"],["c ÷ 2B","دقة المسافة في رادار FMCW"],["λ/2","المسافة المعتادة بين عناصر مصفوفة الهوائيات"],["35786 km","ارتفاع المدار الثابت فوق خط الاستواء"],["G/T","رقم جودة محطة الاستقبال: الربح ÷ حرارة الضجيج"],["+228.6 dB","ثابت بولتزمان في ميزانية وصلة القمر"],["250–400 km","ارتفاع طبقة F2 التي تعكس HF"],["MUF","أقصى تردد ينعكس عن الأيونوسفير لمسافة معينة"],["f₀ = 1/(2π√LC)","تردد رنين فلتر LC"],["1 ns ≈ 30 cm","أثر خطأ التزامن في تحديد الموقع TDOA"],["4 أقمار","أقل عدد لموقع GNSS ثلاثي الأبعاد مع الوقت"],["1600 قفزة/ث","سرعة قفز بلوتوث الكلاسيكي"],["Rs = 1 ÷ مدة الرمز","سرعة الرموز من أقصر رمز"],["25 بايت","طول رسالة Remote ID"],["137.1 / 137.9 MHz","بث LRPT من أقمار Meteor-M"],["fD = v ÷ λ","انزياح دوبلر"],["2(Δf + fm)","عرض إشارة FM بقاعدة كارسون"],["−6 dB","أثر مضاعفة المسافة في الفضاء الحر"],["70λ ÷ D","عرض شعاع الصحن بالدرجات"]]);
 deck.sort(function(){return R()-.5;});var i=0,known=0,seen=0;var card=U.el("div","flip",'<div class="inn"><div class="f"></div><div class="b"></div></div>',el);var bar=U.el("div","seg",null,el);bar.style.justifyContent="center";
 var no=U.el("button","btn","لم أعرفها ↺",bar),yes=U.el("button","btn primary","عرفتها ✓",bar);var st=U.el("div","note","",el);st.style.textAlign="center";
 function show(){var c=deck[i%deck.length];card.classList.remove("on");card.querySelector(".f").innerHTML="<bdi>"+c[0]+"</bdi>";card.querySelector(".b").textContent=c[1];st.textContent="اضغط البطاقة لقلبها · عرفت "+known+" من "+seen;}
 card.onclick=function(){card.classList.toggle("on");};yes.onclick=function(){known++;seen++;U.event("cards",1);i++;show();};no.onclick=function(){seen++;deck.push(deck[i%deck.length]);i++;show();};show();};
})();
