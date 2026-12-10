(function(){
"use strict";
var L=window.LABS,C=U.C;
function logMap(v,a,b){return Math.pow(10,U.log10(a)+v/100*(U.log10(b)-U.log10(a)));}

/* 10. radiation: antenna length vs wavelength */
L.radiate=function(el){U.lab(el,"مختبر: متى يبثّ السلك فعلاً؟");
 var k=U.controls(el,[{id:"f",label:"التردد",min:0,max:100,value:62,fmt:function(v){return U.fmtHz(logMap(v,1e3,1e10));}},{id:"L",label:"طول السلك",min:0,max:100,value:50,fmt:function(v){return U.fmtLen(logMap(v,0.01,100));}}],draw);
 var sg=U.el("div","seg",null,el);[["1 kHz / 1 m",0,50],["100 MHz / 1.5 m",(U.log10(1e8)-3)/7*100,(U.log10(1.5)+2)/4*100],["1691 MHz / 9 cm",(U.log10(1.691e9)-3)/7*100,(U.log10(0.0887)+2)/4*100],["2.4 GHz / 1 m",(U.log10(2.4e9)-3)/7*100,50]].forEach(function(p){var b=U.el("button",null,p[0],sg);b.onclick=function(){k.set("f",p[1]);k.set("L",p[2]);draw();};});
 var c=U.cards(el,[["lam","طول الموجة λ"],["half","الطول المثالي λ/2"],["ratio","طول السلك / λ"],["eff","الكفاءة التقريبية للبث"]]);
 var cv=U.canvas(el,680,220),x=cv.getContext("2d"),ph=0,vis=1,sp=80;
 function draw(){var f=logMap(k.v("f"),1e3,1e10),Lm=logMap(k.v("L"),0.01,100),lam=3e8/f,r=Lm/lam,Rr=r>=0.5?73:73*Math.pow(r/0.5,2),eff=Rr/(Rr+2),edb=10*U.log10(eff);
  c.set("lam",U.fmtLen(lam));c.set("half",U.fmtLen(lam/2));c.set("ratio",r<0.001?r.toExponential(1):r.toFixed(3));c.set("eff",eff>0.01?(eff*100).toFixed(1)+" %":edb.toFixed(0)+" dB",eff>0.5?"var(--ok)":(eff>0.05?"var(--warn)":"var(--bad)"));
  vis=U.clamp(1+edb/60,0.03,1);U.emit("radiate",{eff:eff,r:r,f:f});sp=U.clamp(80/Math.min(r,1)*0.5,8,5000);}
 U.anim(el,function(dt){ph=(ph+dt*1.2)%1;var dark=document.documentElement.dataset.theme==="dark";x.fillStyle=dark?"#1d1d1d":"#fafaf7";x.fillRect(0,0,680,220);
  for(var kk=0;kk<40;kk++){var rr=(kk+ph)*sp;if(rr>650)break;x.beginPath();x.arc(120,110,rr,-1.2,1.2);x.strokeStyle="rgba(239,159,39,"+(vis*(1-rr/650)).toFixed(3)+")";x.lineWidth=2;x.stroke();}
  x.fillStyle=dark?"#ececea":"#1f1f1d";x.fillRect(117,70,6,80);x.font="12px Segoe UI,Tahoma,sans-serif";x.fillText("antenna",96,165);});
 draw();};

/* 11. propagation scene */
L.propagation=function(el){U.lab(el,"مختبر: الانتشار حسب التردد");
 var k=U.controls(el,[{id:"f",label:"التردد",min:0,max:100,value:45,fmt:function(v){return U.fmtHz(logMap(v,1e6,3e10));}}],draw);
 var c=U.cards(el,[["l","طول الموجة"],["a","هوائي نصف موجة"],["e","طاقة يلتقطها الهوائي مقارنة بـ 100 MHz"],["m","يعكسها كل جسم أكبر من"]]);
 var note=U.el("div","note","",el);var sv=U.svg(el,680,290);
 function draw(){var f=logMap(k.v("f"),1e6,3e10)/1e6,lam=300/f;U.emit("propagation",{fm:f});c.set("l",U.fmtLen(lam));c.set("a",U.fmtLen(lam/2));var g=20*U.log10(100/f);c.set("e",(g>=0?"+":"")+g.toFixed(0)+" dB");c.set("m",U.fmtLen(lam));
  note.textContent=f<3?"موجة أرضية: تلتصق بسطح الأرض وتتبع انحناءه لمئات الكيلومترات.":f<30?"موجة سماوية: ترتد عن طبقة الأيونوسفير ويمكن أن تعبر القارات.":f<300?"خط نظر، لكنها ما زالت تلتف قليلاً فوق التلال.":f<3000?"خط نظر: التلال تصنع ظلالاً والمباني تعمل كمرايا.":"خط نظر صارم: الجدران والأوراق والمطر تمتصها.";
  var r=U.clamp((U.log10(lam)+2)/(U.log10(300)+2),0,1),sp=4+r*66,diff=U.clamp(r*1.3,0.03,1),tx=60,ty=230,arcs="";for(var i=1;i*sp<700;i++)arcs+='<circle cx="'+tx+'" cy="'+ty+'" r="'+(i*sp).toFixed(1)+'" fill="none" stroke="'+C.blue+'"/>';
  var uid="p"+Math.random().toString(36).slice(2,7),s='<defs><clipPath id="'+uid+'l"><path clip-rule="evenodd" d="M0 0 H680 V260 H0 Z M330 150 L680 46 L680 260 L400 260 Z"/></clipPath><clipPath id="'+uid+'s"><path d="M330 150 L680 46 L680 260 L400 260 Z"/></clipPath></defs>';
  s+='<g clip-path="url(#'+uid+'l)" opacity=".55">'+arcs+'</g><g clip-path="url(#'+uid+'s)" opacity="'+(0.55*diff).toFixed(2)+'">'+arcs+'</g>';
  s+='<rect x="0" y="14" width="680" height="14" fill="'+C.purple+'" opacity="'+(f>=3&&f<30?.3:.1)+'"/>'+U.txt(8,25,"Ionosphere",{size:11});
  if(f>=3&&f<30)s+='<polyline points="'+tx+','+ty+' 340,28 620,250" fill="none" stroke="'+C.amber+'" stroke-width="2" stroke-dasharray="6 4"/>';
  s+='<rect x="0" y="260" width="680" height="30" fill="'+C.gray+'" opacity=".35"/><polygon points="260,260 330,150 400,260" fill="'+C.green+'" opacity=".8"/><rect x="470" y="170" width="40" height="90" fill="'+C.gray+'" opacity=".8"/>';
  s+='<line x1="'+tx+'" y1="'+ty+'" x2="'+tx+'" y2="260" stroke="currentColor" stroke-width="2"/><circle cx="'+tx+'" cy="'+ty+'" r="5" fill="'+C.red+'"/><line x1="600" y1="235" x2="600" y2="260" stroke="currentColor" stroke-width="2"/><circle cx="600" cy="235" r="5" fill="'+C.teal+'"/>';
  s+=U.txt(tx,282,"Transmitter",{anchor:"middle"})+U.txt(330,282,"Hill",{anchor:"middle"})+U.txt(490,282,"Building",{anchor:"middle"})+U.txt(600,282,"Receiver",{anchor:"middle"});sv.innerHTML=s;}
 draw();};

/* 11b. link budget */
L.linkbudget=function(el){U.lab(el,"مختبر: ميزانية الوصلة");
 var defs=[{id:"pt",label:"قدرة المرسل",min:-10,max:60,value:37,fmt:function(v){return v+" dBm ("+U.fmtW(Math.pow(10,v/10))+")";}},{id:"gt",label:"ربح هوائي المرسل",min:-5,max:45,value:2,fmt:function(v){return v+" dBi";}},
  {id:"f",label:"التردد",min:0,max:100,value:56,fmt:function(v){return U.fmtHz(logMap(v,1e6,3e10));}},{id:"d",label:"المسافة",min:0,max:100,value:40,fmt:function(v){return U.fmtLen(logMap(v,10,4e7));}},
  {id:"lx",label:"خسائر إضافية (عوائق، كابلات)",min:0,max:60,value:10,fmt:function(v){return v+" dB";}},{id:"gr",label:"ربح هوائي المستقبل",min:-5,max:50,value:2,fmt:function(v){return v+" dBi";}},
  {id:"bw",label:"عرض الحزمة",min:0,max:100,value:30,fmt:function(v){return U.fmtHz(logMap(v,1e3,1e8));}},{id:"nf",label:"رقم ضجيج المستقبل",min:0.5,max:15,step:0.5,value:6,fmt:function(v){return v+" dB";}}];
 var sg=U.el("div","seg",null,el);
 [["قبضة 5 W على 10 km",{pt:37,gt:2,f:(U.log10(446e6)-6)/(U.log10(3e10)-6)*100,d:(U.log10(1e4)-1)/(U.log10(4e7)-1)*100,lx:20,gr:2,bw:(U.log10(12.5e3)-3)/5*100,nf:6}],["راوتر واي فاي عبر جدارين",{pt:20,gt:3,f:(U.log10(2.44e9)-6)/(U.log10(3e10)-6)*100,d:(U.log10(30)-1)/(U.log10(4e7)-1)*100,lx:20,gr:0,bw:(U.log10(20e6)-3)/5*100,nf:7}],["موبايل إلى برج على 5 km",{pt:23,gt:0,f:(U.log10(1.8e9)-6)/(U.log10(3e10)-6)*100,d:(U.log10(5e3)-1)/(U.log10(4e7)-1)*100,lx:15,gr:17,bw:(U.log10(200e3)-3)/5*100,nf:4}]].forEach(function(p){var b=U.el("button",null,p[0],sg);b.onclick=function(){for(var id in p[1])k.set(id,p[1][id]);draw();};});
 var k=U.controls(el,defs,draw);var c=U.cards(el,[["fs","خسارة الفضاء الحر"],["pr","القدرة المستقبَلة"],["n","قدرة الضجيج"],["snr","نسبة الإشارة للضجيج"]]);var sv=U.svg(el,680,260);
 function draw(){var pt=k.v("pt"),gt=k.v("gt"),f=logMap(k.v("f"),1e6,3e10)/1e6,d=logMap(k.v("d"),10,4e7)/1000,lx=k.v("lx"),gr=k.v("gr"),bw=logMap(k.v("bw"),1e3,1e8),nf=k.v("nf");
  var fspl=20*U.log10(d)+20*U.log10(f)+32.44,pr=pt+gt-fspl-lx+gr,n=-174+10*U.log10(bw)+nf,snr=pr-n;U.emit("linkbudget",{snr:snr,dkm:d,fm:f});
  c.set("fs","−"+fspl.toFixed(1)+" dB");c.set("pr",pr.toFixed(1)+" dBm");c.set("n",n.toFixed(1)+" dBm");c.set("snr",snr.toFixed(1)+" dB",snr>10?"var(--ok)":(snr>0?"var(--warn)":"var(--bad)"));
  var steps=[["Tx",pt],["+Gt",pt+gt],["−path",pt+gt-fspl],["−losses",pt+gt-fspl-lx],["+Gr",pr]],lo=Math.min(n-10,pr-10),hi=Math.max(pt+gt+5,0),Y=function(v){return 20+(hi-v)/(hi-lo)*200;};
  var s='<line x1="40" y1="'+Y(n)+'" x2="660" y2="'+Y(n)+'" stroke="'+C.red+'" stroke-dasharray="5 4"/>'+U.txt(660,Y(n)-5,"noise floor "+n.toFixed(0)+" dBm",{anchor:"end",fill:C.red,size:11});
  steps.forEach(function(st,i){var x=80+i*120;s+='<rect x="'+(x-30)+'" y="'+Y(st[1])+'" width="60" height="4" fill="'+C.amber+'"/>'+U.txt(x,245,st[0],{anchor:"middle"})+U.txt(x,Y(st[1])-6,st[1].toFixed(0),{anchor:"middle",size:11});if(i)s+='<line x1="'+(x-90)+'" y1="'+(Y(steps[i-1][1])+2)+'" x2="'+(x-30)+'" y2="'+(Y(st[1])+2)+'" stroke="'+C.amber+'" stroke-dasharray="3 3"/>';});
  s+='<line x1="620" y1="'+(Y(pr)+2)+'" x2="620" y2="'+Y(n)+'" stroke="'+C.teal+'" stroke-width="2"/>'+U.txt(614,(Y(pr)+Y(n))/2,"SNR",{anchor:"end",fill:C.teal});sv.innerHTML=s;}
 draw();};

/* 12. antennas */
var ANT={
 dipole:{n:"ثنائي القطب نصف موجة",g:"2.15 dBi",bw:"78° (رأسي)",pol:"خطي",band:"ضيق نسبياً (~5-10%)",use:"مرجع القياس، هوائيات الأسقف، رأس الصحن",az:function(){return 1;},el:function(a){var t=Math.PI/2-a,s=Math.sin(t);return Math.abs(s)<1e-3?0:Math.abs(Math.cos(Math.PI/2*Math.cos(t))/s);}},
 mono:{n:"العمودي ربع موجة (سوط)",g:"~2-5 dBi",bw:"~45° فوق الأفق",pol:"خطي رأسي",band:"ضيق",use:"القبضات، السيارات، الموبايلات القديمة",az:function(){return 1;},el:function(a){if(a<0)return 0.02;var t=Math.PI/2-a,s=Math.sin(t);return Math.abs(s)<1e-3?0:Math.abs(Math.cos(Math.PI/2*Math.cos(t))/s);}},
 yagi:{n:"ياغي (هوائي التلفزيون)",g:"7-15 dBi",bw:"30-60°",pol:"خطي",band:"ضيق",use:"وصلات بعيدة باتجاه محدد، التلفزيون، الاستقبال",az:function(a){return Math.max(0.08,Math.pow((1+Math.cos(a))/2,6));},el:function(a){return Math.max(0.08,Math.pow((1+Math.cos(a))/2,5));}},
 lpda:{n:"اللوغاريتمي الدوري",g:"5-8 dBi",bw:"60-80°",pol:"خطي",band:"عريض جداً (عشرات الأضعاف)",use:"المسح والاستقبال على مدى ترددي واسع",az:function(a){return Math.max(0.1,Math.pow((1+Math.cos(a))/2,3));},el:function(a){return Math.max(0.1,Math.pow((1+Math.cos(a))/2,2.5));}},
 patch:{n:"الرقعة (Patch)",g:"6-9 dBi",bw:"~70-90°",pol:"خطي أو دائري",band:"ضيق",use:"GPS، الراوترات، رؤوس الهوائيات المسطحة",az:function(a){var c=Math.cos(a);return c>0?Math.max(0.05,Math.pow(c,1.2)):0.05;},el:function(a){var c=Math.cos(a);return c>0?Math.max(0.05,Math.pow(c,1.4)):0.05;}},
 helix:{n:"الحلزوني (محوري)",g:"10-15 dBi",bw:"~40-50°",pol:"دائري",band:"متوسط (~1.7:1)",use:"الأقمار الصناعية، رؤوس الصحون، تتبع الدرونات",az:function(a){var c=Math.cos(a);return c>0?Math.max(0.04,Math.pow(c,6)):0.04;},el:function(a){var c=Math.cos(a);return c>0?Math.max(0.04,Math.pow(c,6)):0.04;}},
 dish:{n:"الصحن (القطع المكافئ)",g:"η(πD/λ)² — 20-60 dBi",bw:"≈ 70λ/D",pol:"حسب الرأس",band:"حسب الرأس",use:"الأقمار الصناعية، الوصلات البعيدة جداً، الرادار",az:function(a){var c=Math.cos(a);return c>0?Math.max(0.01,Math.pow(c,120)):0.01;},el:function(a){var c=Math.cos(a);return c>0?Math.max(0.01,Math.pow(c,120)):0.01;}},
 discone:{n:"المخروطي (Discone)",g:"~0-2 dBi",bw:"عريض حول الأفق",pol:"خطي رأسي",band:"عريض جداً",use:"المسح العام بجهاز SDR",az:function(){return 1;},el:function(a){return Math.max(0.05,Math.pow(Math.cos(a),1.2));}},
 loop:{n:"الحلقة الصغيرة",g:"منخفض (كفاءة ضعيفة)",bw:"صفران حادّان",pol:"خطي",band:"ضيق",use:"الاستقبال على الموجات الطويلة والمتوسطة، تحديد الاتجاه",az:function(a){return Math.max(0.01,Math.abs(Math.cos(a)));},el:function(){return 1;}},
 horn:{n:"البوق (Horn)",g:"10-25 dBi",bw:"15-50°",pol:"خطي",band:"عريض",use:"القياسات، رؤوس الصحون على الترددات العالية",az:function(a){var c=Math.cos(a);return c>0?Math.max(0.02,Math.pow(c,14)):0.02;},el:function(a){var c=Math.cos(a);return c>0?Math.max(0.02,Math.pow(c,14)):0.02;}}
};
function polar(fn,cx,cy,R,title,half){var s='';[0,-3,-10,-20].forEach(function(db){var r=R*(1+db/30);s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="currentColor" stroke-opacity="'+(db===0?.35:.15)+'"/>';});
 s+='<line x1="'+(cx-R)+'" y1="'+cy+'" x2="'+(cx+R)+'" y2="'+cy+'" stroke="currentColor" stroke-opacity=".15"/><line x1="'+cx+'" y1="'+(cy-R)+'" x2="'+cx+'" y2="'+(cy+R)+'" stroke="currentColor" stroke-opacity=".15"/>';
 var pts=[],mx=0,i,a,v;for(i=0;i<=360;i++){a=i*Math.PI/180;v=fn(a>Math.PI?a-2*Math.PI:a);mx=Math.max(mx,v);}
 for(i=0;i<=360;i++){a=i*Math.PI/180;v=fn(a>Math.PI?a-2*Math.PI:a)/mx;var db=20*U.log10(Math.max(v,1e-4)),r=R*Math.max(0,1+db/30);pts.push([cx+r*Math.cos(a),cy-r*Math.sin(a)]);}
 s+='<path d="'+U.path(pts)+'Z" fill="'+C.amber+'" fill-opacity=".25" stroke="'+C.amber+'" stroke-width="2"/>'+U.txt(cx,cy+R+20,title,{anchor:"middle"});
 if(half)s+='<rect x="'+(cx-R-4)+'" y="'+cy+'" width="'+(2*R+8)+'" height="'+(R+4)+'" fill="'+C.gray+'" opacity=".15"/>'+U.txt(cx,cy+R-6,"ground",{anchor:"middle",size:11});
 return s;}
L.antennas=function(el){U.lab(el,"مختبر: أشكال إشعاع الهوائيات");
 var opts=Object.keys(ANT).map(function(k){return [k,ANT[k].n];});var sg=U.seg(el,opts,"dipole",draw);
 var c=U.cards(el,[["g","الربح النموذجي"],["bw","عرض الشعاع"],["p","الاستقطاب"],["b","عرض الحزمة الترددية"]]);var u=U.el("div","note","",el);var sv=U.svg(el,680,320);
 U.el("div","legend","rings: 0, −3, −10, −20 dB · left: top view (azimuth) · right: side view (elevation, horizon = horizontal line)",el);
 function draw(){var a=ANT[sg.value];U.emit("antennas",{type:sg.value});c.set("g",a.g);c.set("bw",a.bw);c.set("p",a.pol);c.set("b",a.band);u.textContent="الاستخدام: "+a.use;
  sv.innerHTML=polar(a.az,170,150,120,"Top view")+polar(a.el,510,150,120,"Side view",sg.value==="mono");}
 draw();};

/* 12b. dish gain */
L.dish=function(el){U.lab(el,"مختبر: ربح الصحن");
 var k=U.controls(el,[{id:"D",label:"قطر الصحن",min:20,max:400,step:5,value:65,fmt:function(v){return v+" cm";}},{id:"f",label:"التردد",min:0,max:100,value:44,fmt:function(v){return U.fmtHz(logMap(v,4e8,2e10));}},{id:"e",label:"الكفاءة",min:40,max:80,value:55,fmt:function(v){return v+" %";}}],draw);
 var c=U.cards(el,[["g","الربح"],["bw","عرض الشعاع"],["l","طول الموجة"],["x","يجمع طاقة أكثر من ثنائي القطب بـ"]]);var sv=U.svg(el,680,200);
 function draw(){var D=k.v("D")/100,f=logMap(k.v("f"),4e8,2e10),e=k.v("e")/100,lam=3e8/f,G=e*Math.pow(Math.PI*D/lam,2),gdb=10*U.log10(G),bw=70*lam/D;
  c.set("g",gdb.toFixed(1)+" dBi");U.emit("dish",{g:gdb,bw:bw});c.set("bw",bw.toFixed(1)+"°");c.set("l",U.fmtLen(lam));c.set("x","× "+Math.round(Math.pow(10,(gdb-2.15)/10)).toLocaleString("en"));
  var h=Math.min(bw,170)/2*Math.PI/180,L2=520,s='<path d="M120 100 L'+(120+L2*Math.cos(h))+' '+(100-L2*Math.sin(h))+' L'+(120+L2*Math.cos(h))+' '+(100+L2*Math.sin(h))+' Z" fill="'+C.amber+'" opacity=".2"/>';
  s+='<path d="M120 20 Q60 100 120 180" fill="none" stroke="currentColor" stroke-width="4"/>'+U.txt(640,190,"beam (half-power)",{anchor:"end",size:11});sv.innerHTML=s;}
 draw();};

/* 12c. polarization */
L.polarization=function(el){U.lab(el,"مختبر: الاستقطاب");
 var tx=U.seg(el,[["v","المرسل: رأسي"],["h","المرسل: أفقي"],["r","المرسل: دائري يميني"],["l","المرسل: دائري يساري"]],"r",draw);
 var rx=U.seg(el,[["lin","المستقبل: خطي"],["r","المستقبل: دائري يميني"],["l","المستقبل: دائري يساري"]],"lin",draw);
 var k=U.controls(el,[{id:"a",label:"زاوية الهوائي الخطي",min:0,max:90,step:5,value:0,fmt:function(v){return v+"°";}}],draw);
 var c=U.cards(el,[["loss","خسارة عدم التطابق"],["why","السبب"]]);var cv=U.canvas(el,680,180),x=cv.getContext("2d"),t=0,loss=0;
 function calc(){var T=tx.value,R=rx.value,a=k.v("a");if(R==="lin"){if(T==="v"||T==="h"){var d=(T==="v"?0:90)-a,cc=Math.abs(Math.cos(d*Math.PI/180));return [Math.max(-30,20*U.log10(Math.max(cc,1e-6))),"خطي مع خطي: الخسارة = cos² للزاوية بينهما"];}return [-3,"دائري مع خطي: يلتقط نصف الطاقة دائماً، مهما كانت الزاوية"];}
  if(T==="v"||T==="h")return [-3,"خطي مع دائري: نصف الطاقة"];if(T===R)return [0,"نفس الاتجاه الدائري: تطابق كامل"];return [-25,"اتجاهان دائريان متعاكسان: شبه إلغاء (20-30 dB عملياً)"];}
 function draw(){var r=calc();loss=r[0];U.emit("polarization",{loss:loss,tx:tx.value,rx:rx.value});c.set("loss",loss.toFixed(1)+" dB",loss>-1?"var(--ok)":(loss>-4?"var(--warn)":"var(--bad)"));c.set("why",r[1]);}
 U.anim(el,function(dt){t+=dt*1.5;var dark=document.documentElement.dataset.theme==="dark";x.fillStyle=dark?"#1d1d1d":"#fafaf7";x.fillRect(0,0,680,180);var T=tx.value,ang;
  if(T==="v")ang=Math.PI/2;else if(T==="h")ang=0;else ang=(T==="r"?1:-1)*t*2;var amp=(T==="v"||T==="h")?Math.sin(t*4)*60:60;
  x.strokeStyle="#EF9F27";x.lineWidth=4;x.beginPath();x.moveTo(170,90);x.lineTo(170+amp*Math.cos(ang),90-amp*Math.sin(ang));x.stroke();x.strokeStyle=dark?"#555":"#ccc";x.lineWidth=1;x.beginPath();x.arc(170,90,62,0,7);x.stroke();
  x.fillStyle=dark?"#ececea":"#1f1f1d";x.font="13px Segoe UI,Tahoma,sans-serif";x.fillText("transmitted E-field",110,170);
  var R=rx.value,a=k.v("a")*Math.PI/180;x.strokeStyle="#7F77DD";x.lineWidth=6;x.beginPath();if(R==="lin"){x.moveTo(510-60*Math.sin(a),90-60*Math.cos(a));x.lineTo(510+60*Math.sin(a),90+60*Math.cos(a));}else{x.arc(510,90,40,0,5.5);}x.stroke();
  x.fillText(R==="lin"?"receive antenna (linear)":(R==="r"?"receive: RHCP":"receive: LHCP"),445,170);});
 draw();};

/* 12d. SWR */
L.swr=function(el){U.lab(el,"مختبر: المواءمة ونسبة الموجة الواقفة");
 var k=U.controls(el,[{id:"R",label:"ممانعة الهوائي",min:5,max:300,value:75,fmt:function(v){return v+" Ω";}}],draw);
 var c=U.cards(el,[["swr","SWR"],["g","معامل الانعكاس Γ"],["ref","القدرة المنعكسة"],["ml","خسارة عدم المواءمة"]]);var sv=U.svg(el,680,190);
 function draw(){var R=k.v("R"),G=Math.abs((R-50)/(R+50)),swr=(1+G)/(1-G),ref=G*G,ml=-10*U.log10(1-ref);U.emit("swr",{swr:swr,R:R});
  c.set("swr",swr.toFixed(2)+" : 1",swr<1.5?"var(--ok)":(swr<3?"var(--warn)":"var(--bad)"));c.set("g",G.toFixed(3));c.set("ref",(ref*100).toFixed(1)+" %");c.set("ml",ml.toFixed(2)+" dB");
  var p=[],q=[];for(var i=0;i<=600;i++){var xx=i/600*3*Math.PI;p.push([40+i,95-60*(1+G*Math.cos(2*xx))/2]);q.push([40+i,95+60*(1-G)/2*0]);}
  var s='<rect x="40" y="135" width="'+(600*(1-ref))+'" height="18" fill="'+C.teal+'"/><rect x="'+(40+600*(1-ref))+'" y="135" width="'+(600*ref)+'" height="18" fill="'+C.red+'"/>'+U.txt(40,172,"green: power into antenna · red: power reflected back",{size:11});
  s+='<line x1="40" y1="95" x2="640" y2="95" stroke="currentColor" stroke-opacity=".3"/><path d="'+U.path(p)+'" fill="none" stroke="'+C.amber+'" stroke-width="2.2"/>'+U.txt(40,24,"voltage along the cable (standing wave)",{size:11});sv.innerHTML=s;}
 draw();};
})();
