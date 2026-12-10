(function(){
"use strict";
var L=window.LABS,W=600,R=Math.random;
function box(a,c,w,l,e){e=e||3;var h=w/2;for(var x=Math.max(0,Math.floor(c-h-3*e));x<Math.min(W,c+h+3*e);x++){var d=Math.abs(x-c)-h,g=d<=0?1:Math.exp(-0.5*(d/e)*(d/e));a[x]=Math.max(a[x],l*g);}}
function gs(a,c,sg,l){for(var x=Math.max(0,Math.floor(c-4*sg));x<Math.min(W,c+4*sg);x++)a[x]=Math.max(a[x],l*Math.exp(-0.5*Math.pow((x-c)/sg,2)));}
function line(a,x1,x2,l){if(x1>x2){var t=x1;x1=x2;x2=t;}for(var x=Math.max(0,Math.floor(x1));x<=Math.min(W-1,Math.ceil(x2));x++)a[x]=Math.max(a[x],l);}
function ptt(st,onMin,onMax,offMin,offMax,t){if(st.until===undefined){st.on=false;st.until=t+offMin;}if(t>=st.until){st.on=!st.on;st.until=t+(st.on?onMin+R()*(onMax-onMin):offMin+R()*(offMax-offMin));}return st.on;}
var MORSE={C:"-.-.",Q:"--.-",D:"-..",E:"."," ":" "};
function morseKey(msg){var k=[];msg.split("").forEach(function(ch){if(ch===" "){k.push(0,0,0,0);return;}MORSE[ch].split("").forEach(function(s){if(s===".")k.push(1);else k.push(1,1,1);k.push(0);});k.push(0,0);});return k;}
var S={
 fm:{g:"analog",n:"FM broadcast",f:["99.5","100","100.5 MHz"],dt:20,cap:"إذاعة FM: كتلة عريضة ~200 kHz، مستمرة 24 ساعة، يتنفس عرضها قليلاً مع الصوت.",row:function(a){[[60,0.55],[360,0.9],[540,0.5]].forEach(function(s){box(a,s[0],70+R()*25,s[1]-R()*0.05,8);});}},
 am:{g:"analog",n:"AM airband",f:["−25","0","+25 kHz"],dt:50,cap:"تعديل سعة (الطيران): حامل ثابت قوي وجانبان متناظران يرتجفان مع الصوت. ضغط للكلام.",row:function(a,t,st){if(ptt(st,2000,6000,1500,5000,t)){line(a,299,301,0.95);if(R()<0.8){var w=10+R()*40;box(a,300-w/2-4,w,0.5,4);box(a,300+w/2+4,w,0.5,4);}}}},
 nfm:{g:"analog",n:"NFM walkie-talkie",f:["−25","0","+25 kHz"],dt:50,cap:"تعديل تردد ضيق: كتلة ~12.5 kHz تتسع مع الكلام وتضيق لخط رفيع في السكوت. ضغط للكلام.",row:function(a,t,st){if(ptt(st,2000,7000,2000,6000,t)){if(R()<0.75)box(a,300,40+R()*90,0.8,6);else line(a,298,302,0.85);}}},
 ssb:{g:"analog",n:"SSB voice (USB)",f:["−5","0","+5 kHz"],dt:40,cap:"حزمة جانبية واحدة: لا حامل. شعلات غير منتظمة على جانب واحد فقط، وتختفي في السكوت.",row:function(a,t,st){if(ptt(st,3000,8000,1500,4000,t)&&R()<0.7){for(var i=0;i<3;i++){var c=320+R()*140;gs(a,c,6+R()*20,0.5+R()*0.4);}}}},
 cw:{g:"analog",n:"CW (Morse)",f:["−2.5","0","+2.5 kHz"],dt:60,cap:"مورس: خط رفيع واحد يظهر ويختفي بإيقاع نقاط وشحطات.",init:function(st){st.k=morseKey("CQ CQ DE ");},row:function(a,t,st){if(st.k[Math.floor(t/60)%st.k.length])gs(a,380,2,0.95);}},
 dmr:{g:"nb",n:"DMR",f:["−25","0","+25 kHz"],dt:10,cap:"DMR: كتلة مسطحة 12.5 kHz، ضغط للكلام، مقطّعة كل 30 ms (شريحتان زمنيتان). صوت كالرشاش.",row:function(a,t,st){if(ptt(st,2500,6000,2000,5000,t)&&Math.floor(t/30)%2===0)box(a,300,125,0.85,4);}},
 tetra:{g:"nb",n:"TETRA base",f:["−50","0","+50 kHz"],dt:10,cap:"برج TETRA: كتلة 25 kHz مسطحة، لا تنقطع أبداً حتى في غياب المكالمات.",row:function(a){box(a,300,140,0.78+R()*0.05,6);}},
 dpmr:{g:"nb",n:"dPMR / NXDN",f:["−25","0","+25 kHz"],dt:10,cap:"dPMR / NXDN: نصف عرض DMR (6.25 kHz)، صلبة بلا تقطيع أثناء الكلام.",row:function(a,t,st){if(ptt(st,2500,6000,2000,5000,t))box(a,300,60,0.85,3);}},
 pocsag:{g:"nb",n:"POCSAG pager",f:["−25","0","+25 kHz"],dt:20,cap:"جهاز النداء: خطان متوازيان (±4.5 kHz) بدفعات من ثانية إلى عدة ثوانٍ.",row:function(a,t,st){if(ptt(st,1000,4000,3000,9000,t)){gs(a,R()<0.5?246:354,4,0.9);if(R()<0.6)gs(a,R()<0.5?246:354,4,0.9);}}},
 ism:{g:"iot",n:"433 MHz sensor",f:["433.8","433.92","434.04 MHz"],dt:20,cap:"حساس 433 MHz: نقاط على خط واحد (تشغيل/إطفاء)، دفعة قصيرة تتكرر بانتظام (الزمن هنا مضغوط: كل 3 ثوانٍ).",row:function(a,t){var p=t%3000;if(p<500&&Math.floor(p/20)%3!==2)gs(a,300,5,0.9);}},
 lora:{g:"iot",n:"LoRa (SF12, 125 kHz)",f:["−125","0","+125 kHz"],dt:1,cap:"LoRa: خطوط مائلة كالمنشار. 8 صاعدة للتمهيد، ثم نازلة للمزامنة، ثم البيانات (كل رمز يبدأ من نقطة مختلفة).",init:function(st){st.t0=200;st.d=[];for(var i=0;i<30;i++)st.d.push(R());},
  row:function(a,t,st){var Ts=32.768,rel=t-st.t0;if(rel<0)return;var idx=Math.floor(rel/Ts),fr=(rel%Ts)/Ts,lo=150,hi=450,x;if(idx<8)x=lo+fr*(hi-lo);else if(idx<10)x=hi-fr*(hi-lo);else if(idx<30){var s0=st.d[idx];x=lo+((s0+fr)%1)*(hi-lo);}else{st.t0=t+1500+R()*2000;return;}gs(a,x,3,0.95);}},
 adsb:{g:"air",n:"ADS-B 1090 MHz",f:["1088","1090","1092 MHz"],dt:5,cap:"ADS-B: نبضات قصيرة جداً (120 µs) عريضة ~2 MHz كالنمش، عشوائية مع مرور الطائرات.",row:function(a){if(R()<0.22)box(a,300,260,0.6+R()*0.3,20);}},
 radar:{g:"radar",n:"Pulsed radar (rotating)",f:["2900","2950","3000 MHz"],dt:20,cap:"رادار نبضي دوّار: نبضات قصيرة عريضة تظهر فقط عندما يمر الشعاع عليك، فتراها دفعة كل دورة (هنا كل ~4 ثوانٍ) ثم تختفي.",
  row:function(a,t){var ph=t%4000;if(ph<300){var amp=Math.sin(Math.PI*ph/300);if(R()<0.85)box(a,300,220,0.35+0.6*amp,12);}}},
 fmcw:{g:"radar",n:"FMCW radar",f:["24.00","24.125","24.25 GHz"],dt:1,cap:"رادار FMCW (مثل حساسات السيارات والأبواب): تردد يمسح الحزمة صعوداً بشكل منشار متكرر ومستمر.",
  row:function(a,t){var u=(t%40)/40;gs(a,40+u*520,4,0.9);}},
 gsm:{g:"cell",n:"GSM",f:["935","936","937 MHz"],dt:0.577,cap:"GSM: حوامل 200 kHz. واحد منها (BCCH) لا ينقطع، والبقية تشتغل وتنطفئ بحسب الشريحة الزمنية (577 µs).",init:function(st){st.m=[[1,1,0,0,1,0,1,0],[0,1,1,1,0,0,0,0],null,[1,0,1,0,1,0,1,0],[0,0,0,1,1,1,0,1]];},
  row:function(a,t,st){var sl=Math.floor(t/0.577)%8;if(R()<0.003)st.m[0]=st.m[0].map(function(){return R()<.5?1:0;});[60,180,300,420,540].forEach(function(c,i){if(i===2||st.m[i][sl])gs(a,c,16,i===2?0.9:0.8);});}},
 umts:{g:"cell",n:"UMTS 3G",f:["2110","2115","2120 MHz"],dt:2,cap:"الجيل الثالث: كتلة 5 MHz ناعمة ومتجانسة، مستمرة، بلا أي نقش داخلي.",row:function(a){box(a,300,280,0.6+R()*0.04,9);}},
 lte:{g:"cell",n:"LTE FDD",f:["1805","1812.5","1820 MHz"],dt:1,cap:"LTE FDD: كتلة مسطحة بحواف حادة. مرجع خافت في كل مكان، شريط أوضح في المنتصف كل 5 ms، وبقع بيانات تتغير كل 1 ms.",
  row:function(a,t){var sf=Math.floor(t)%10;box(a,300,360,0.33,2);if(sf%5===0)box(a,300,43,0.7,2);var k=2+Math.floor(R()*3);while(k--){box(a,140+Math.floor(R()*44)*7.2,7.2*(2+Math.floor(R()*8)),0.75,1.5);}a[300]*=0.6;}},
 tdd:{g:"cell",n:"LTE TDD",f:["2300","2315","2330 MHz"],dt:0.5,cap:"LTE TDD: نفس الكتلة لكنها ترمش بإيقاع 10 ms: شرائح البرج (ساطعة) تتناوب مع شرائح الموبايلات (خافتة).",
  row:function(a,t){var p="DSUUDDSUUD",c=p[Math.floor(t)%10];if(c==="D"||(c==="S"&&t%1<0.5)){box(a,300,360,0.45,2);for(var k=0;k<3;k++)box(a,120+R()*360,20+R()*80,0.8,1.5);}else if(R()<0.6)box(a,120+R()*360,10+R()*30,0.28,1.5);}},
 nr:{g:"cell",n:"5G NR n78",f:["3400","3460","3520 MHz"],dt:0.5,cap:"الجيل الخامس: عريض جداً (حتى 100 MHz)، إيقاع D-D-D-S-U كل 2.5 ms، وكتلة تزامن ضيقة ساطعة كل 20 ms.",
  row:function(a,t){var s=Math.floor(t/0.5)%5;if(s<3||(s===3&&R()<.5)){box(a,300,490,0.35,2);for(var k=0;k<3;k++)box(a,55+R()*490,30+R()*120,0.75,1.5);}else if(R()<.5)box(a,55+R()*490,20,0.25,1.5);if(t%20<1)box(a,200,36,0.95,1.5);}},
 wifi:{g:"wl",n:"Wi-Fi 2.4 GHz",f:["2400","2440","2480 MHz"],dt:2,cap:"Wi-Fi: كتل 20 MHz على القنوات 1 و6 و11، دفعات قصيرة متفرقة، وخط إعلان منتظم كل 102.4 ms حتى بلا استخدام.",init:function(st){st.r=[0,0,0];st.o=[0,37,71];},
  row:function(a,t,st){[90,277,465].forEach(function(c,i){if((t+st.o[i])%102.4<2)box(a,c,125,0.72,2);if(st.r[i]>0){box(a,c,125,0.8,2);st.r[i]--;}else if(R()<(i===1?0.09:0.04))st.r[i]=1+Math.floor(R()*3);a[Math.round(c)]*=0.7;});}},
 bt:{g:"wl",n:"Bluetooth Classic",f:["2400","2440","2480 MHz"],dt:0.625,cap:"بلوتوث كلاسيكي: نقاط 1 MHz تقفز لقناة جديدة 1600 مرة في الثانية على 79 قناة.",row:function(a){if(R()<0.7)gs(a,(2+Math.floor(R()*79))*7.5,3.5,0.85);}},
 ble:{g:"wl",n:"Bluetooth LE",f:["2400","2441","2482 MHz"],dt:1,cap:"بلوتوث منخفض الطاقة: ثلاث نقاط متتالية على 2402 و2426 و2480 MHz كل ~100 ms، وقفزات متفرقة على قنوات البيانات.",init:function(st){st.nx=5;st.hc=0;},
  row:function(a,t,st){var px=function(f){return (f-2400)/82*600;};if(t>=st.nx&&t<st.nx+3)gs(a,px([2402,2426,2480][Math.floor(t-st.nx)]),5,0.9);if(t>=st.nx+3)st.nx=t+100+R()*10;if(Math.floor(t)%30===0){st.hc=(st.hc+7)%37;var f=2404+st.hc*2;if(f>=2426)f+=2;gs(a,px(f),5,0.7);}}},
 dji:{g:"drone",n:"DJI OcuSync (approx.)",f:["2400","2420","2440 MHz"],dt:2,cap:"درون DJI (تقريبي): كتلة فيديو عريضة (10-20 MHz) مسطحة تأتي بدفعات منتظمة، ومعها نبضات ضيقة تقفز على عرض الحزمة (التحكم).",
  row:function(a,t){if(Math.floor(t/2)%3!==2)box(a,330,300,0.75,2);if(R()<0.35)box(a,20+R()*560,22,0.85,1.5);}},
 fpv:{g:"drone",n:"Analog FPV 5.8 GHz",f:["5780","5800","5820 MHz"],dt:20,cap:"FPV تماثلي: كتلة عريضة ~18 MHz مستمرة، قمتها ليست مسطحة: ذروة قوية في المنتصف تخف نحو الأطراف، وخط صوت جانبي.",
  row:function(a){gs(a,300,70,0.5);gs(a,300,22,0.75);line(a,298,302,0.95);gs(a,300+97,3,0.7);for(var k=0;k<3;k++)gs(a,300+(R()-.5)*160,8,0.5+R()*0.2);}},
 elrs9:{g:"drone",n:"ELRS 868 MHz",f:["863","866.5","870 MHz"],dt:1,cap:"ELRS على 868: حزم LoRa ضيقة (~500 kHz) تقفز بين قنوات قليلة، حتى 200 حزمة في الثانية.",init:function(st){st.n=0;},
  row:function(a,t,st){if(t>=st.n){st.c=30+Math.floor(R()*13)*42;st.e=t+3;st.n=t+5;}if(t<st.e)box(a,st.c,34,0.9,3);}},
 crsf:{g:"drone",n:"Crossfire 868 (150 Hz)",f:["863","866.5","870 MHz"],dt:0.5,cap:"Crossfire بوضع 150 Hz: حزم FSK قصيرة وضيقة تقفز بين القنوات كل ~6.7 ms، ويتحول إلى LoRa بوضع 50 Hz لمدى أبعد.",init:function(st){st.n=0;},
  row:function(a,t,st){if(t>=st.n){st.c=30+Math.floor(R()*13)*42;st.e=t+2;st.n=t+6.67;}if(t<st.e)box(a,st.c,18,0.9,2);}},
 droneid:{g:"drone",n:"DJI DroneID burst",f:["2400","2420","2440 MHz"],dt:4,cap:"DroneID من DJI: دفعة OFDM قصيرة عرضها ~10 MHz تتكرر كل ~600 ms تقريباً على 2.4 GHz.",init:function(st){st.n=40;},
  row:function(a,t,st){if(t>=st.n&&t<st.n+4){box(a,300,150,0.85,2);}if(t>=st.n+4)st.n=t+596;}},
 elrs:{g:"drone",n:"ExpressLRS 2.4 GHz",f:["2400","2440","2480 MHz"],dt:1,cap:"رابط تحكم ELRS: حزم LoRa قصيرة وضيقة تقفز بين الترددات بسرعة عالية (عشرات إلى مئات المرات في الثانية).",init:function(st){st.n=0;},
  row:function(a,t,st){if(t>=st.n){gs(a,10+R()*580,4,0.9);st.n=t+4;}}}
};
var GROUPS=[["analog","تماثلي"],["nb","رقمي ضيق"],["iot","إنترنت الأشياء"],["air","الطيران"],["radar","رادار"],["cell","خلوي"],["wl","واي فاي وبلوتوث"],["drone","درونات"]];
L.atlas=function(el){var only=el.dataset.sigs?el.dataset.sigs.split(","):null;U.lab(el,only?"محاكي الشلال":"محاكي الشلال الحي");var cur=only?only[0]:"fm",st={},t=0,run=true,mystery=null;
 var bwrap=U.el("div",null,null,el),btn={};GROUPS.forEach(function(g){var row=U.el("div","seg",'<span style="font-size:13px;color:var(--muted);min-width:110px;align-self:center">'+g[1]+'</span>',bwrap);var any=false;Object.keys(S).forEach(function(id){if(S[id].g!==g[0]||(only&&only.indexOf(id)<0))return;any=true;var b=U.el("button",null,S[id].n,row);btn[id]=b;b.onclick=function(){mystery=null;qz.innerHTML="";pick(id);};});if(!any)row.style.display="none";});
 var bar=U.el("div","seg",null,el);var pb=U.el("button",null,"إيقاف",bar);pb.onclick=function(){run=!run;pb.textContent=run?"إيقاف":"تشغيل";};var mb=U.el("button",null,"🎯 إشارة مجهولة — خمّن!",bar);if(only)mb.style.display="none";
 var cap=U.el("div","note","",el);var cv=U.canvas(el,600,300);var wf=new U.Waterfall(cv);var ax=U.el("div","axis3","",el);var dl=U.el("div","cap","",el);var qz=U.el("div","seg",null,el);
 function pick(id){cur=id;t=0;st={};if(S[id].init)S[id].init(st);wf.clear();for(var k in btn)btn[k].classList.toggle("on",k===id&&!mystery);var s=S[id];
  cap.textContent=mystery?"ما هذه الإشارة؟ راقب العرض والشكل والإيقاع ثم اختر.":s.cap;ax.innerHTML="<span>"+s.f[0]+"</span><span>"+s.f[1]+"</span><span>"+s.f[2]+"</span>";if(mystery)ax.innerHTML="<span>?</span><span>?</span><span>?</span>";dl.textContent="كل سطر = "+s.dt+" ms · الأحدث في الأعلى";}
 mb.onclick=function(){var ids=Object.keys(S),ans=ids[Math.floor(R()*ids.length)];mystery=ans;delete qz.dataset.done;var opts=[ans];while(opts.length<4){var o=ids[Math.floor(R()*ids.length)];if(opts.indexOf(o)<0)opts.push(o);}opts.sort(function(){return R()-.5;});qz.innerHTML="";
  opts.forEach(function(o){var b=U.el("button",null,S[o].n,qz);b.onclick=function(){if(qz.dataset.done)return;qz.dataset.done=1;U.event("mystery",o===ans);if(o===ans){b.style.borderColor="var(--ok)";b.style.color="var(--ok)";cap.textContent="✓ صحيح! "+S[ans].cap;}else{b.style.borderColor="var(--bad)";b.style.color="var(--bad)";cap.textContent="✗ ليست هي. الجواب: "+S[ans].n+" — "+S[ans].cap;}var s=S[ans];ax.innerHTML="<span>"+s.f[0]+"</span><span>"+s.f[1]+"</span><span>"+s.f[2]+"</span>";mystery=null;};});pick(ans);};
 function step(){var a=new Float32Array(W);S[cur].row(a,t,st);var v=[];for(var i=0;i<W;i++)v.push(Math.min(1,a[i]+0.08+R()*0.07));wf.push(v);t+=S[cur].dt;}
 U.every(el,40,function(){if(run){step();step();}});pick(cur);};

L.daily=function(el){U.lab(el,"إشارة اليوم");var d=new Date(),ids=Object.keys(S),seed=d.getFullYear()*372+d.getMonth()*31+d.getDate(),ans=ids[seed%ids.length],st={},t=0;if(S[ans].init)S[ans].init(st);
 var cap=U.el("div","note",U.dailyDone()?"أجبت على إشارة اليوم. عد غداً لإشارة جديدة (يمكنك التخمين للتدريب).":"ما هذه الإشارة؟ أجب لتكسب 15 XP.",el);var cv=U.canvas(el,600,200),wf=new U.Waterfall(cv);U.el("div","cap","كل سطر = "+S[ans].dt+" ms · الترددات مخفية",el);
 var opts=[ans],r=seed;while(opts.length<4){r=(r*9301+49297)%233280;var o=ids[r%ids.length];if(opts.indexOf(o)<0)opts.push(o);}opts.sort();var row=U.el("div","seg",null,el),done=false;
 opts.forEach(function(o){var b=U.el("button",null,S[o].n,row);b.onclick=function(){if(done)return;done=true;var ok=o===ans;b.style.borderColor=ok?"var(--ok)":"var(--bad)";cap.innerHTML=(ok?"✓ صحيح! ":"✗ الجواب: <bdi>"+S[ans].n+"</bdi> — ")+S[ans].cap;U.event("daily",ok);};});
 U.every(el,40,function(){for(var k=0;k<2;k++){var a=new Float32Array(W);S[ans].row(a,t,st);var v=[];for(var i=0;i<W;i++)v.push(Math.min(1,a[i]+0.08+R()*0.07));wf.push(v);t+=S[ans].dt;}});};
})();
