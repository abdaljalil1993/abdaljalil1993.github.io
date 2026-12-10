(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function lin(db){return Math.pow(10,db/10);}function dB(x){return 10*U.log10(x);}
function R(){return Math.random();}
/* shared: spectrum drawing (x in [0..1], y in dB) */
function specSvg(svg,W,H,ymin,ymax,curves,opts){opts=opts||{};var x0=44,x1=W-10,y0=12,y1=H-28,g='';
 g+=U.frame(W,H,x0,x1,y0,y1);
 for(var v=Math.ceil(ymin/10)*10;v<=ymax;v+=opts.ystep||20){var y=y1-(v-ymin)/(ymax-ymin)*(y1-y0);g+='<line x1="'+x0+'" x2="'+x1+'" y1="'+y+'" y2="'+y+'" stroke="currentColor" stroke-opacity=".08"/>'+U.txt(x0-6,y+4,v,{size:10,anchor:"end",fill:"var(--faint)"});}
 (opts.xl||[]).forEach(function(t){var x=x0+t[0]*(x1-x0);g+=U.txt(x,H-10,t[1],{size:10,anchor:t[0]>=0.97?"end":t[0]<=0.03?"start":"middle",fill:"var(--faint)"});});
 (opts.lines||[]).forEach(function(l){var y=y1-(l[0]-ymin)/(ymax-ymin)*(y1-y0);g+='<line x1="'+x0+'" x2="'+x1+'" y1="'+y+'" y2="'+y+'" stroke="'+l[1]+'" stroke-dasharray="5 4"/>'+U.txt(x1-4,y-5,l[2],{size:11,anchor:"end",fill:l[1]});});
 curves.forEach(function(c){var pts=c.d.map(function(v,i){return [x0+i/(c.d.length-1)*(x1-x0),U.clamp(y1-(v-ymin)/(ymax-ymin)*(y1-y0),y0,y1)];});
  if(c.fill)g+='<path d="'+U.path(pts)+'L'+x1+' '+y1+'L'+x0+' '+y1+'Z" fill="'+c.color+'" fill-opacity=".12"/>';g+='<path d="'+U.path(pts)+'" fill="none" stroke="'+c.color+'" stroke-width="'+(c.w||1.6)+'"/>';});
 (opts.marks||[]).forEach(function(m){var x=x0+m[0]*(x1-x0),y=y1-(m[1]-ymin)/(ymax-ymin)*(y1-y0);g+='<line x1="'+x+'" x2="'+x+'" y1="'+(y-26)+'" y2="'+(y-6)+'" stroke="'+m[3]+'" stroke-width="1.5"/>'+U.txt(x,y-30,m[2],{size:11,anchor:"middle",fill:m[3],weight:700});});
 svg.innerHTML=g;}
function peak(arr,x,w,lvl){for(var i=0;i<arr.length;i++){var d=(i/(arr.length-1)-x)/w;var v=lvl-12*d*d;if(v>arr[i])arr[i]=Math.max(arr[i],10*U.log10(lin(arr[i])+lin(lvl)*Math.exp(-d*d*1.6)));}}

/* cable data: dB per 100 m at 0.1,1,2.4,5.8 GHz (approximate) */
var CAB={"RG174":[31,110,180,290],"RG58":[16,55,92,150],"RG6":[6.6,21,34,55],"RG213":[7,26,45,80],"LMR-400":[3.9,12.8,21.7,35],"LMR-600":[2.5,8.3,14.1,23]};
var CF=[0.1,1,2.4,5.8];
function cableLoss(type,fGHz,len){var a=CAB[type],v;if(fGHz<=0.1)v=a[0]*Math.sqrt(fGHz/0.1);else{var i=0;while(i<2&&fGHz>CF[i+1])i++;var t=(Math.log(fGHz)-Math.log(CF[i]))/(Math.log(CF[i+1])-Math.log(CF[i]));v=Math.exp(Math.log(a[i])+t*(Math.log(a[i+1])-Math.log(a[i])));}return v*len/100;}
function friis(st){var F=0,G=1;st.forEach(function(s,i){var f=lin(s.nf);F+=i?(f-1)/G:f;G*=lin(s.g);});return dB(F);}

/* ===== 41: chain builder ===== */
var PAL={lna:{n:"مضخم LNA",g:20,nf:0.8,ip:-2},amp:{n:"مضخم عادي",g:15,nf:4.5,ip:5},cab:{n:"كبل 20 m",g:-6,nf:6,ip:60},flt:{n:"فلتر",g:-1.5,nf:1.5,ip:50},spl:{n:"موزّع ×2",g:-3.5,nf:3.5,ip:50},att:{n:"مخمّد 10 dB",g:-10,nf:10,ip:60}};
var SDR={n:"SDR",g:30,nf:6,ip:-12};
L.chain=function(el){U.lab(el,"مختبر: ابنِ سلسلة الاستقبال واحسب حساسيتها");
 var order=["cab"],pal=U.el("div","seg",null,el);
 U.el("div","note","اضغط على قطعة لإضافتها. الترتيب من اليسار: الهوائي أولاً ثم القطع ثم الجهاز.",el);
 Object.keys(PAL).forEach(function(k){var b=U.el("button",null,"+ "+PAL[k].n,pal);b.type="button";b.onclick=function(){if(order.length<6){order.push(k);draw();}};});
 var pre=U.el("div","seg",null,el);[["كبل ثم الجهاز",["cab"]],["المضخم عند الهوائي",["lna","cab"]],["المضخم عند الجهاز",["cab","lna"]],["مع موزّع",["lna","cab","spl"]]].forEach(function(p){var b=U.el("button",null,p[0],pre);b.type="button";b.onclick=function(){order=p[1].slice();draw();};});
 var row=U.el("div","chainrow",null,el),ct=U.controls(el,[{id:"bw",label:"عرض الإشارة",min:3,max:7.3,step:0.1,value:4.1,fmt:function(v){return U.fmtHz(Math.pow(10,v));}},{id:"snr",label:"SNR المطلوبة",min:0,max:20,value:10,fmt:function(v){return v+" dB";}}],draw);
 var cards=U.cards(el,[["nf","رقم ضجيج السلسلة"],["sens","أضعف إشارة تُستقبل"],["ip","تحمّل الإشارات القوية IIP3"],["dr","المدى الديناميكي"]]);
 var svg=U.svg(el,640,200),msg=U.el("div","note","",el);
 function draw(){var st=order.map(function(k){return PAL[k];}).concat([SDR]);
  row.innerHTML='<span class="blk ant">📡 هوائي</span>'+order.map(function(k,i){return '<span class="arr">→</span><span class="blk">'+(i>0?'<button data-m="'+i+'" data-d="-1" title="تحريك">◀</button>':'')+PAL[k].n+(i<order.length-1?'<button data-m="'+i+'" data-d="1" title="تحريك">▶</button>':'')+'<button data-x="'+i+'" title="حذف">✕</button></span>';}).join("")+'<span class="arr">→</span><span class="blk">🖥 SDR</span>';
  row.querySelectorAll("[data-x]").forEach(function(b){b.onclick=function(){order.splice(+b.dataset.x,1);draw();};});
  row.querySelectorAll("[data-m]").forEach(function(b){b.onclick=function(){var i=+b.dataset.m,j=i+(+b.dataset.d),t=order[i];order[i]=order[j];order[j]=t;draw();};});
  var nf=friis(st),G=0,inv=0,Gl=1,contrib=[],Ftot=lin(nf);
  st.forEach(function(s,i){var f=lin(s.nf),c=i?(f-1)/Gl:f;contrib.push([i<st.length-1?PAL[order[i]].n:"SDR",c]);inv+=Gl/(lin(s.ip));Gl*=lin(s.g);G+=s.g;});
  var iip3=dB(1/inv),bw=Math.pow(10,ct.v("bw")),floor=-174+dB(bw)+nf,sens=floor+ct.v("snr"),dr=2/3*(iip3-floor);
  cards.set("nf",nf.toFixed(1)+" dB",nf<2?"var(--ok)":nf>8?"var(--bad)":"");cards.set("sens",sens.toFixed(1)+" dBm");cards.set("ip",iip3.toFixed(1)+" dBm",iip3<-25?"var(--bad)":"");cards.set("dr",dr.toFixed(0)+" dB");
  var W=640,H=200,mx=Math.max.apply(null,contrib.map(function(c){return c[1];})),bh=Math.min(26,(H-30)/contrib.length-4),g=U.txt(W-6,14,"من أين يأتي الضجيج؟ (نصيب كل مرحلة)",{size:12,anchor:"end",fill:"var(--muted)"});
  contrib.forEach(function(c,i){var y=24+i*(bh+5),w=c[1]/Ftot*(W-220);g+='<rect x="'+(W-120-w)+'" y="'+y+'" width="'+Math.max(1,w)+'" height="'+bh+'" rx="4" fill="'+(i===0?U.C.amber:U.C.blue)+'"/>'+U.txt(W-112,y+bh/2+4,c[0],{size:12})+U.txt(W-126-w,y+bh/2+4,Math.round(c[1]/Ftot*100)+"%",{size:11,anchor:"end",fill:"var(--muted)"});});
  svg.innerHTML=g;
  var li=order.indexOf("lna"),ci=order.indexOf("cab");
  msg.innerHTML=li===0?"✓ المضخم أول قطعة: خسارة ما بعده لا تكاد تؤثر في الحساسية.":(ci>=0&&(li<0||ci<li)?"✗ الكبل قبل المضخم: كل ديسيبل خسارة فيه يُضاف مباشرة لرقم الضجيج.":"لاحظ نصيب المرحلة الأولى من الضجيج.");
  U.emit("chain",{nf:nf,sens:sens,iip3:iip3,dr:dr,lnaFirst:li===0,cabBefore:ci>=0&&(li<0||ci<li),n:order.length,amps:order.filter(function(k){return k==="lna"||k==="amp";}).length});}
 draw();};

/* ===== 42: LNB ===== */
L.lnb=function(el){U.lab(el,"مختبر: رأس الصحن — من تردد القمر إلى تردد الكبل");
 var B={C:{n:"C",lo:[5150],min:3400,max:4200,inv:true},Ku:{n:"Ku",lo:[9750,10600],min:10700,max:12750},Ka:{n:"Ka",lo:[18250],min:19700,max:20200}};
 var band="Ku",pol="V",typ="pll";
 var sb=U.seg(el,[["C","حزمة C"],["Ku","حزمة Ku"],["Ka","حزمة Ka"]],band,function(v){band=v;ct.set("f",Math.round((B[v].min+B[v].max)/2));draw();},"band");
 var ct=U.controls(el,[{id:"f",label:"تردد القمر",min:3400,max:20200,step:5,value:11500,fmt:function(v){return (v/1000).toFixed(3)+" GHz";}},{id:"t",label:"حرارة الرأس",min:-10,max:60,value:25,fmt:function(v){return v+" °C";}}],draw);
 U.el("div","cap","الجهد على الكبل يختار الاستقطاب، ونغمة 22 kHz تختار المذبذب في Ku:",el);
 var sp=U.seg(el,[["V","13 V — رأسي"],["H","18 V — أفقي"]],pol,function(v){pol=v;draw();},"pol");
 var ck=U.checks(el,[{id:"tone",label:"نغمة 22 kHz (الحزمة العليا)",value:false}],draw);
 var st=U.seg(el,[["pll","مذبذب PLL مستقر"],["dro","مذبذب DRO رخيص"]],typ,function(v){typ=v;draw();},"type");
 var cards=U.cards(el,[["lo","تردد المذبذب"],["if","التردد على الكبل"],["ok","هل يصل للجهاز؟"],["dr","انحراف المذبذب"]]);
 var svg=U.svg(el,640,230),msg=U.el("div","note","",el);
 function draw(){var b=B[band];ct.f.min=b.min;ct.f.max=b.max;var f=U.clamp(ct.v("f"),b.min,b.max);if(f!==ct.v("f"))ct.set("f",f);
  var lo=b.lo.length>1?(ck.v("tone")?b.lo[1]:b.lo[0]):b.lo[0],ifq=b.inv?lo-f:f-lo,ok=ifq>=950&&ifq<=2150;
  var dt=ct.v("t")-25,drift=(typ==="pll"?0.0009:0.09)*dt*lo/10000,lost=Math.abs(drift)>0.9;
  cards.set("lo",(lo/1000).toFixed(2)+" GHz");cards.set("if",ifq.toFixed(0)+" MHz",ok?"var(--ok)":"var(--bad)");cards.set("ok",ok?"نعم ✓":"خارج 950–2150 ✗",ok?"var(--ok)":"var(--bad)");cards.set("dr",(Math.abs(drift)<0.1?(drift*1000).toFixed(0)+" kHz":drift.toFixed(2)+" MHz"),lost?"var(--bad)":"");
  var W=640,g='',bx=function(x,y,w,h,t,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="none" stroke="'+(c||"currentColor")+'" stroke-opacity=".6"/>'+U.txt(x+w/2,y+h/2+4,t,{size:12,anchor:"middle"});};
  g+='<path d="M20 20 Q70 70 20 120" fill="none" stroke="'+U.C.gray+'" stroke-width="3"/>'+U.txt(30,140,"الصحن",{size:11,anchor:"middle"});
  g+='<rect x="80" y="30" width="330" height="90" rx="12" fill="none" stroke="'+U.C.amber+'" stroke-dasharray="5 4"/>'+U.txt(245,24,"رأس الصحن LNB",{size:12,anchor:"middle",fill:U.C.amber,weight:700});
  g+=bx(92,52,70,40,"LNA")+'<line x1="162" y1="72" x2="200" y2="72" stroke="currentColor"/>'+'<circle cx="215" cy="72" r="15" fill="none" stroke="currentColor"/>'+U.txt(215,77,"×",{size:16,anchor:"middle"});
  g+=bx(180,96,70,22,(lo/1000).toFixed(2)+" GHz",typ==="pll"?U.C.green:U.C.coral)+'<line x1="215" y1="96" x2="215" y2="87" stroke="currentColor"/>';
  g+='<line x1="230" y1="72" x2="290" y2="72" stroke="currentColor"/>'+bx(290,52,100,40,"مضخم IF");
  g+='<line x1="40" y1="72" x2="92" y2="72" stroke="currentColor"/>'+U.txt(66,62,(f/1000).toFixed(2)+" GHz",{size:10,anchor:"middle",fill:U.C.purple});
  g+='<line x1="390" y1="72" x2="520" y2="72" stroke="'+(ok?U.C.green:U.C.red)+'" stroke-width="3"/>'+U.txt(455,62,ifq.toFixed(0)+" MHz",{size:12,anchor:"middle",weight:700})+U.txt(455,92,"← "+(pol==="V"?"13":"18")+" V"+(ck.v("tone")?" + 22 kHz":""),{size:11,anchor:"middle",fill:U.C.blue});
  g+=bx(520,52,100,40,"جهاز الاستقبال");
  var cx=W/2,sw=420,y0=150,y1=215,sx=function(m){return cx+m/2.5*sw;};
  g+='<rect x="'+(cx-sw/2)+'" y="'+y0+'" width="'+sw+'" height="'+(y1-y0)+'" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".2"/>'+U.txt(cx,y0-6,"نافذة الجهاز حول التردد المتوقع",{size:11,anchor:"middle",fill:"var(--muted)"});
  var x=sx(drift),hw=0.1/2.5*sw;if(Math.abs(drift)<1.3)g+='<path d="M'+(x-hw)+' '+y1+' L'+(x-hw*0.7)+' '+(y0+14)+' L'+(x+hw*0.7)+' '+(y0+14)+' L'+(x+hw)+' '+y1+'Z" fill="'+U.C.purple+'" fill-opacity=".7"/>';
  g+='<line x1="'+cx+'" x2="'+cx+'" y1="'+y0+'" y2="'+y1+'" stroke="'+U.C.green+'" stroke-dasharray="3 3"/>';
  svg.innerHTML=g;
  msg.innerHTML=(b.inv?"في حزمة C التردد ينقلب: كلما ارتفع تردد القمر انخفض تردد الكبل. ":"")+(lost?"✗ المذبذب انحرف أكثر من نصف النافذة: الإشارة خرجت من الشاشة.":"")+(!ok&&band==="Ku"?" جرّب تشغيل أو إطفاء نغمة 22 kHz.":"");
  U.emit("lnb",{band:band,f:f,ifq:ifq,ok:ok,lo:lo,pol:pol,type:typ,temp:ct.v("t"),drift:drift,lost:lost});}
 draw();};

/* ===== 43: front-end filtering & overload ===== */
L.frontend=function(el){U.lab(el,"مختبر: إشارة قمر ضعيفة بجوار محطات FM قوية");
 var ck=U.checks(el,[{id:"lna",label:"مضخم LNA عريض",value:true},{id:"notch",label:"فلتر حجب FM (88–108)",value:false},{id:"saw",label:"فلتر تمرير ضيق 137 MHz",value:false}],draw);
 var ct=U.controls(el,[{id:"att",label:"مخمّد",min:0,max:20,step:10,value:0,fmt:function(v){return v+" dB";}},{id:"gain",label:"كسب الجهاز",min:0,max:50,value:40,fmt:function(v){return v+" dB";}}],draw);
 var cards=U.cards(el,[["adc","القدرة الكلية عند المحوّل"],["snr","SNR إشارة القمر"],["st","الحالة"]]);
 var svg=U.svg(el,640,260),msg=U.el("div","note","",el);
 var sigs=[[89.1,-22],[92.5,-25],[96.3,-20],[99.9,-28],[103.7,-24],[107.2,-30],[121.5,-70],[137.1,-108],[152,-40],[156.8,-45]];
 function filt(f){var g=0;if(ck.v("notch")){g+=(f>=87.5&&f<=108.5)?-35:-1;}if(ck.v("saw")){g+=Math.abs(f-137.5)<1.5?-2.5:-45;}return g;}
 function draw(){var att=ct.v("att"),gain=ct.v("gain"),lna=ck.v("lna");
  var st=[];if(att)st.push({g:-att,nf:att});if(ck.v("notch"))st.push({g:-1,nf:1});if(ck.v("saw"))st.push({g:-2.5,nf:2.5});if(lna)st.push({g:20,nf:1});st.push({g:gain,nf:6});
  var nf=friis(st),pre=-att+(lna?20:0),tot=0;sigs.forEach(function(s){tot+=lin(s[1]+filt(s[0])+pre+gain);});var adc=dB(tot)-(-10);/* dBFS: full scale = -10 dBm at ADC */
  var clip=adc>0,over=Math.max(0,adc);
  var target=-108+filt(137.1),floorIn=-174+dB(40e3)+nf,snr=target-floorIn-over*2.2;
  cards.set("adc",adc.toFixed(1)+" dBFS",clip?"var(--bad)":adc<-30?"var(--warn)":"var(--ok)");cards.set("snr",snr.toFixed(1)+" dB",snr>12?"var(--ok)":snr<3?"var(--bad)":"");cards.set("st",clip?"تشبّع ✗":adc<-35?"كسب ضعيف":"سليم ✓",clip?"var(--bad)":"");
  var N=320,d=[],i;
  var floorFS=floorIn+pre+gain+10+over*2.2;for(i=0;i<N;i++)d[i]=floorFS+(R()-.5)*3;
  sigs.forEach(function(s){var l=s[1]+filt(s[0])+pre+gain+10,x=(s[0]-80)/80;if(l>floorFS)peak(d,x,s[0]>120&&s[0]<140?0.006:0.004,l);});
  if(clip){for(var k=0;k<14;k++){var x=R();peak(d,x,0.003,floorFS+8+R()*over*1.5);}}
  specSvg(svg,640,260,-120,10,[{d:d,color:clip?U.C.red:U.C.blue,fill:true}],{ystep:20,xl:[[0,"80"],[0.25,"100"],[0.5,"120"],[0.71,"137"],[1,"160 MHz"]],lines:[[0,U.C.red,"حد المحوّل 0 dBFS"]],marks:[[(137.1-80)/80,target+pre+gain+10,"القمر",U.C.purple]]});
  msg.innerHTML=clip?"✗ القدرة الكلية تجاوزت حد المحوّل: ظهرت إشارات وهمية وارتفعت الأرضية في كل مكان، وضاعت إشارة القمر.":(!lna&&snr<8?"بدون مضخم في البداية الحساسية ضعيفة.":"");
  U.emit("frontend",{clip:clip,snr:snr,adc:adc,notch:ck.v("notch"),saw:ck.v("saw"),lna:lna,att:att,gain:gain});}
 draw();};

/* ===== 44: cables ===== */
L.cable=function(el){U.lab(el,"مختبر: كم تأكل الكبلات من إشارتك؟");var typ="RG58";
 var sg=U.seg(el,Object.keys(CAB).map(function(k){return [k,k];}),typ,function(v){typ=v;draw();},"type");
 var ct=U.controls(el,[{id:"len",label:"الطول",min:1,max:100,value:20,fmt:function(v){return v+" m";}},{id:"f",label:"التردد",min:Math.log10(30),max:Math.log10(6000),step:0.01,value:Math.log10(2400),fmt:function(v){return U.fmtHz(Math.pow(10,v)*1e6);}},{id:"con",label:"عدد الوصلات",min:0,max:6,value:2}],draw);
 var cards=U.cards(el,[["loss","خسارة الكبل"],["con","خسارة الوصلات"],["left","ما يبقى من الإشارة"]]);var svg=U.svg(el,640,230),msg=U.el("div","note","",el);
 function draw(){var f=Math.pow(10,ct.v("f"))/1000,len=ct.v("len"),lc=cableLoss(typ,f,len),cn=ct.v("con")*(0.05+0.1*Math.sqrt(f)),tot=lc+cn,left=100*Math.pow(10,-tot/10);
  cards.set("loss",lc.toFixed(1)+" dB");cards.set("con",cn.toFixed(2)+" dB");cards.set("left",(left>=10?left.toFixed(0):left.toPrecision(2))+" %",left<25?"var(--bad)":left>70?"var(--ok)":"");
  var W=640,ks=Object.keys(CAB),mx=Math.max.apply(null,ks.map(function(k){return cableLoss(k,f,len);})),g=U.txt(W-6,16,"مقارنة كل الأنواع بنفس الطول والتردد",{size:12,anchor:"end",fill:"var(--muted)"});
  ks.forEach(function(k,i){var v=cableLoss(k,f,len),w=v/mx*(W-200),y=28+i*32;g+='<rect x="'+(W-100-w)+'" y="'+y+'" width="'+Math.max(1,w)+'" height="22" rx="4" fill="'+(k===typ?U.C.amber:U.C.gray)+'" fill-opacity="'+(k===typ?1:.5)+'"/>'+U.txt(W-92,y+15,k,{size:12})+U.txt(W-106-w,y+15,v.toFixed(1)+" dB",{size:11,anchor:"end"});});
  svg.innerHTML=g;msg.innerHTML="كل 3 dB تعني نصف الإشارة. إذا كان الكبل قبل المضخم فخسارته تُضاف كاملة لرقم الضجيج.";
  U.emit("cable",{type:typ,len:len,f:f,loss:lc,tot:tot});}
 draw();};

/* ===== 45: intermodulation ===== */
L.imd=function(el){U.lab(el,"مختبر: إشارتان قويتان تصنعان إشارات وهمية");
 var ct=U.controls(el,[{id:"pin",label:"قوة كل إشارة عند المدخل",min:-80,max:0,value:-40,fmt:function(v){return v+" dBm";}},{id:"ip",label:"IIP3 للجهاز",min:-20,max:20,value:-5,fmt:function(v){return v+" dBm";}}],draw);
 var cards=U.cards(el,[["im","مستوى التشوّه IM3"],["w","الإشارة الضعيفة المطلوبة"],["dr","المدى الخالي من التشوّه"]]);
 var s1=U.svg(el,640,230),s2=U.svg(el,640,230),msg=U.el("div","note","",el),floor=-110,want=-100;
 function draw(){var p=ct.v("pin"),ip=ct.v("ip"),im3=3*p-2*ip,im5=5*p-4*ip,masked=im3>want-6,sf=2/3*(ip-floor);
  cards.set("im",(im3<floor?"تحت الأرضية":im3.toFixed(0)+" dBm"),im3>floor?"var(--bad)":"var(--ok)");cards.set("w",masked?"مغطاة ✗":"ظاهرة ✓",masked?"var(--bad)":"var(--ok)");cards.set("dr",sf.toFixed(0)+" dB");
  var N=400,d=[];for(var i=0;i<N;i++)d.push(floor+(R()-.5)*3);var X=function(m){return (m-99.4)/1.4;};
  peak(d,X(100.0),0.004,p);peak(d,X(100.2),0.004,p);peak(d,X(100.4),0.004,Math.max(im3,want));if(im3>floor)peak(d,X(99.8),0.004,im3);if(im5>floor){peak(d,X(99.6),0.004,im5);peak(d,X(100.6),0.004,im5);}
  specSvg(s1,640,230,-130,10,[{d:d,color:U.C.blue,fill:true}],{xl:[[X(99.6),"99.6"],[X(99.8),"99.8"],[X(100),"100.0"],[X(100.2),"100.2"],[X(100.4),"100.4"],[X(100.6),"100.6 MHz"]],marks:[[X(100.4),Math.max(im3,want),"المطلوبة",U.C.purple],[X(99.8),Math.max(im3,floor),im3>floor?"وهمية":"",U.C.red]]});
  var W=640,H=230,x0=50,x1=W-14,y0=12,y1=H-28,mn=-80,mxv=30,sx=function(v){return x0+(v-mn)/(mxv-mn)*(x1-x0);},sy=function(v){return y1-(v-(-140))/(mxv+140)*(y1-y0);};
  var g=U.frame(W,H,x0,x1,y0,y1);g+='<line x1="'+sx(mn)+'" y1="'+sy(mn)+'" x2="'+sx(mxv)+'" y2="'+sy(mxv)+'" stroke="'+U.C.blue+'" stroke-width="2"/>';
  g+='<line x1="'+sx(mn)+'" y1="'+sy(3*mn-2*ip)+'" x2="'+sx((mxv+2*ip)/3)+'" y2="'+sy(mxv)+'" stroke="'+U.C.red+'" stroke-width="2"/>';
  g+='<line x1="'+x0+'" x2="'+x1+'" y1="'+sy(floor)+'" y2="'+sy(floor)+'" stroke="var(--faint)" stroke-dasharray="4 4"/>'+U.txt(x1-4,sy(floor)-5,"أرضية الضجيج",{size:11,anchor:"end",fill:"var(--faint)"});
  g+='<circle cx="'+sx(ip)+'" cy="'+sy(ip)+'" r="5" fill="'+U.C.amber+'"/>'+U.txt(sx(ip)+8,sy(ip)+4,"IP3",{size:11,fill:U.C.amber});
  g+='<line x1="'+sx(p)+'" x2="'+sx(p)+'" y1="'+y0+'" y2="'+y1+'" stroke="'+U.C.green+'" stroke-dasharray="3 3"/>'+U.txt(sx(p)+4,y0+12,"أنت هنا",{size:11,fill:U.C.green});
  g+=U.txt(x0+6,sy(-70)-8,"الإشارة الأصلية: ميل 1",{size:11,fill:U.C.blue})+U.txt(x0+6,y1-8,"التشوّه: ميل 3",{size:11,fill:U.C.red})+U.txt((x0+x1)/2,H-8,"قوة المدخل dBm",{size:11,anchor:"middle",fill:"var(--faint)"});
  s2.innerHTML=g;
  msg.innerHTML=masked?"✗ التشوّه وقع فوق الإشارة الضعيفة: تراها كأنها موجودة لكنها مزيج وهمي، والإشارة الحقيقية ضاعت تحته.":"كل 1 dB تخفيض في الإشارتين القويتين يخفّض التشوّه 3 dB.";
  U.emit("imd",{pin:p,ip:ip,im3:im3,masked:masked,below:im3<floor});}
 draw();};

/* ===== 46: real or ghost ===== */
L.spurs=function(el){U.lab(el,"لعبة: حقيقية أم وهمية؟ استعمل الاختبارات الثلاثة");
 var TYPES=[["real","إشارة حقيقية"],["dc","نقطة التيار المستمر"],["image","صورة مرآة"],["imd","تشوّه بيني"],["clock","تسرّب من ساعة الجهاز"]];
 var tb=U.el("div","seg",null,el),bS=U.el("button",null,"⇆ حرّك التردد المركزي",tb),bG=U.el("button",null,"⬇ خفّض الكسب 10 dB",tb),bA=U.el("button",null,"🔌 افصل الهوائي",tb);
 var svg=U.svg(el,640,250),ans=U.el("div","seg",null,el),st=U.el("div","note","",el),nx=U.el("button","btn","جولة جديدة",null);
 var shift=0,gdn=false,aoff=false,cur,right=0,rounds=0,run=0,done=false;
 TYPES.forEach(function(t){var b=U.el("button",null,t[1],ans);b.type="button";b.onclick=function(){if(done)return;done=true;rounds++;var ok=t[0]===cur.t;if(ok){right++;run++;}else run=0;st.innerHTML=(ok?"✓ صحيح! ":"✗ الجواب: <b>"+TYPES.filter(function(x){return x[0]===cur.t;})[0][1]+"</b>. ")+cur.why+" — النتيجة "+right+"/"+rounds;st.appendChild(nx);U.event("spur",ok&&cur.t!=="real");U.emit("spurs",{right:right,rounds:rounds,run:run});};});
 bS.onclick=function(){shift=shift?0:0.2;draw();};bG.onclick=function(){gdn=!gdn;draw();};bA.onclick=function(){aoff=!aoff;draw();};
 var WHY={real:"تتحرك مع إشارات الهوائي، وتنخفض مع الكسب مثل غيرها، وتختفي بفصل الهوائي.",dc:"تبقى في المنتصف تماماً مهما حرّكت التردد، ولا تختفي بفصل الهوائي.",image:"تتحرك بعكس اتجاه بقية الإشارات لأنها انعكاس إشارة قوية على الجهة الأخرى من المنتصف.",imd:"تهبط 30 dB عندما تخفض الكسب 10 dB فقط، وتختفي بفصل الهوائي.",clock:"ثابتة على تردد مطلق، لا تتأثر بالكسب ولا تختفي بفصل الهوائي؛ مصدرها داخل الجهاز."};
 function newRound(){shift=0;gdn=false;aoff=false;done=false;var t=TYPES[Math.floor(R()*TYPES.length)][0],a=0.3+R()*0.3,dd=0.12+R()*0.08;cur={t:t,a:a,d:dd,b:-(0.15+R()*0.6),why:WHY[t],ck:-0.45+R()*0.3};st.textContent="أين العلامة «؟»: ما نوعها؟ جرّب الاختبارات قبل أن تجيب.";draw();}
 nx.onclick=newRound;
 function draw(){bS.classList.toggle("on",!!shift);bG.classList.toggle("on",gdn);bA.classList.toggle("on",aoff);
  var N=400,d=[],fl=-100;for(var i=0;i<N;i++)d.push(fl+(R()-.5)*3);var X=function(m){return 0.5+m/2;},g=gdn?-10:0,c=cur,uq=null,ul=0;
  if(!aoff){peak(d,X(c.a-shift),0.006,-40+g);peak(d,X(c.a+c.d-shift),0.006,-45+g);}
  if(c.t==="real"){uq=c.b-shift;ul=-78+g;if(!aoff)peak(d,X(uq),0.005,ul);}
  if(c.t==="dc"){uq=0;ul=-70;peak(d,X(0),0.002,ul);}
  if(c.t==="image"){uq=-(c.a-shift);ul=-80+g;if(!aoff)peak(d,X(uq),0.006,ul);}
  if(c.t==="imd"){uq=c.a-c.d-shift;ul=-75+3*g;if(!aoff&&ul>fl)peak(d,X(uq),0.005,ul);}
  if(c.t==="clock"){uq=c.ck-shift;ul=-74;peak(d,X(uq),0.0015,ul);}
  specSvg(svg,640,250,-110,-30,[{d:d,color:U.C.blue,fill:true}],{xl:[[0,"−1 MHz"],[0.5,"المنتصف"],[1,"+1 MHz"]],marks:uq!==null&&Math.abs(uq)<1?[[X(uq),Math.max(ul,fl+4),"؟",U.C.amber]]:[]});}
 newRound();};

/* ===== 47: clock accuracy & phase noise ===== */
L.ppm=function(el){U.lab(el,"مختبر: خطأ الساعة بالـ ppm وكيف يزيح الإشارة");var osc="xtal";
 var so=U.seg(el,[["xtal","بلّورة عادية ±30 ppm"],["tcxo","TCXO ±0.5 ppm"],["gps","GPSDO ±0.001 ppm"]],osc,function(v){osc=v;ct.set("ppm",{xtal:30,tcxo:0.5,gps:0.001}[v]);draw();},"osc");
 var ct=U.controls(el,[{id:"f",label:"التردد",min:Math.log10(30),max:Math.log10(6000),step:0.01,value:Math.log10(433),fmt:function(v){return U.fmtHz(Math.pow(10,v)*1e6);}},{id:"ppm",label:"خطأ الساعة",min:0.001,max:50,step:0.001,value:30,fmt:function(v){return v+" ppm";}},{id:"bw",label:"عرض القناة",min:1,max:3,step:1,value:1,fmt:function(v){return ["","12.5 kHz","200 kHz","1 MHz"][v];}}],draw);
 var ck=U.checks(el,[{id:"pn",label:"أظهر ضجيج الطور حول إشارة قوية",value:false}],draw);
 var cards=U.cards(el,[["off","إزاحة التردد"],["ch","هل بقيت في القناة؟"]]);var svg=U.svg(el,640,220),msg=U.el("div","note","",el);
 function draw(){var f=Math.pow(10,ct.v("f"))*1e6,ppm=ct.v("ppm"),off=f*ppm/1e6,bw=[0,12500,200000,1e6][ct.v("bw")],out=off>bw/2;
  cards.set("off",U.fmtHz(off),out?"var(--bad)":"var(--ok)");cards.set("ch",out?"خرجت ✗":"داخلها ✓",out?"var(--bad)":"var(--ok)");
  var N=400,d=[],X=function(hz){return 0.5+hz/(bw*2);};for(var i=0;i<N;i++)d.push(-100+(R()-.5)*3);
  var poor=ck.v("pn")&&osc==="xtal";
  if(ck.v("pn")){for(i=0;i<N;i++){var dx=Math.abs(i/(N-1)-0.15)*bw*2;var sk=-30-(poor?18:50)*U.log10(1+dx/(bw*0.02));d[i]=Math.max(d[i],sk);}peak(d,0.15,0.004,-20);}
  peak(d,X(Math.min(off,bw)),0.06,-62);
  if(ck.v("pn"))peak(d,0.3,0.004,-78);
  specSvg(svg,640,220,-110,-10,[{d:d,color:U.C.blue,fill:true}],{xl:[[X(-bw/2),"حد القناة"],[0.5,"المتوقع"],[X(bw/2),"حد القناة"]],marks:ck.v("pn")?[[0.15,-20,"محطة قوية",U.C.red],[0.3,-78,poor?"مدفونة":"ضعيفة",U.C.purple]]:[]});
  msg.innerHTML="الإزاحة = التردد × ppm ÷ مليون. نفس الساعة تخطئ أكثر كلما ارتفع التردد."+(ck.v("pn")?(poor?" المذبذب الرديء يصنع «تنورة» حول المحطة القوية تدفن الإشارة الضعيفة المجاورة.":" المذبذب النظيف يُبقي الإشارة الضعيفة المجاورة ظاهرة."):"");
  U.emit("ppm",{f:f,ppm:ppm,off:off,out:out,osc:osc,bw:bw,pn:ck.v("pn")});}
 draw();};

/* ===== 48: station designer ===== */
L.station=function(el){U.lab(el,"مختبر التخرّج: صمّم محطة استقبال لهدف محدد");
 var TG={drone:{n:"إشارات الدرونات",f:[2.4,5.8],bw:20e6,p:-80,snr:6,need:"wide"},voice:{n:"قبضات UHF",f:[0.44],bw:12.5e3,p:-120,snr:10,need:"any"},sat:{n:"قمر Elektro-L",f:[1.691],bw:200e3,p:-137,snr:6,need:"dish"},air:{n:"راديو الطيران",f:[0.118,0.137],bw:8.33e3,p:-100,snr:10,need:"omni"}};
 var AN={disc:{n:"ديسكون",r:[0.025,1.3],g:0,pat:"omni"},yagi:{n:"ياغي UHF",r:[0.4,0.47],g:12,pat:"dir"},patch:{n:"لوح 2.4/5.8",r:[2.3,6],g:8,pat:"sector"},omni:{n:"عمودي 2.4/5.8",r:[2.3,6],g:5,pat:"omni"},dish:{n:"صحن 1.5 m بتغذية L",r:[1.6,1.8],g:26,pat:"dish"},air:{n:"عمودي للطيران",r:[0.108,0.14],g:2,pat:"omni"}};
 var SD={rtl:{n:"RTL-SDR",r:[0.024,1.7],bw:2.4e6,nf:6},airspy:{n:"Airspy R2",r:[0.024,1.8],bw:10e6,nf:3.5},hack:{n:"HackRF",r:[0.001,6],bw:20e6,nf:10},usrp:{n:"USRP B210",r:[0.07,6],bw:56e6,nf:6}};
 var CB={s:{n:"2 m LMR-400",t:"LMR-400",l:2},l:{n:"30 m RG58",t:"RG58",l:30},m:{n:"30 m LMR-400",t:"LMR-400",l:30}};
 var c={tg:"drone",an:"disc",sd:"rtl",cb:"l",lna:"none"};
 function row(lbl,obj,key,keyName){U.el("div","cap",lbl,el);return U.seg(el,Object.keys(obj).map(function(k){return [k,obj[k].n];}),c[key],function(v){c[key]=v;draw();},keyName);}
 row("الهدف:",TG,"tg","target");row("الهوائي:",AN,"an","ant");row("الكبل:",CB,"cb","cable");
 U.el("div","cap","المضخم LNA:",el);U.seg(el,[["none","بدون"],["ant","عند الهوائي"],["rx","عند الجهاز"]],c.lna,function(v){c.lna=v;draw();},"lna");
 row("الجهاز:",SD,"sd","sdr");
 var res=U.el("div",null,null,el),sc=U.el("div","cards",null,el);
 function draw(){var t=TG[c.tg],a=AN[c.an],s=SD[c.sd],cb=CB[c.cb],ok=[],fmax=Math.max.apply(null,t.f),fmin=Math.min.apply(null,t.f);
  var inR=function(r){return t.f.every(function(f){return f>=r[0]&&f<=r[1];});};
  ok.push([inR(a.r),"الهوائي يغطي ترددات الهدف"]);ok.push([inR(s.r),"الجهاز يغطي ترددات الهدف"]);ok.push([s.bw>=t.bw,"عرض الجهاز اللحظي ("+U.fmtHz(s.bw)+") يكفي عرض الإشارة ("+U.fmtHz(t.bw)+")"]);
  var patOk=t.need==="dish"?a.pat==="dish":t.need==="omni"?a.pat==="omni":t.need==="wide"?(a.pat==="omni"||a.pat==="sector"):true;ok.push([patOk,t.need==="dish"?"القمر بعيد جداً: يحتاج صحناً عالي الربح":t.need==="omni"?"الطائرات من كل الاتجاهات: هوائي شامل":t.need==="wide"?"الدرون قد يأتي من أي جهة: هوائي شامل أو قطاعي":"أي نمط مقبول"]);
  var loss=cableLoss(cb.t,fmax,cb.l),st=[];if(c.lna==="ant")st.push({g:20,nf:0.8});st.push({g:-loss,nf:loss});if(c.lna==="rx")st.push({g:20,nf:0.8});st.push({g:20,nf:s.nf});
  var nf=friis(st),mds=-174+dB(t.bw)+nf+t.snr,pr=t.p+(inR(a.r)?a.g:-20),margin=pr-mds;ok.push([margin>=3,"هامش الاستقبال "+margin.toFixed(1)+" dB (رقم ضجيج السلسلة "+nf.toFixed(1)+" dB، خسارة الكبل "+loss.toFixed(1)+" dB)"]);
  var lnaOk=!(c.lna==="rx"&&loss>3);ok.push([lnaOk,c.lna==="rx"?"المضخم بعد كبل طويل لا يعوّض خسارة الكبل":"مكان المضخم منطقي"]);
  var score=Math.round(ok.filter(function(o){return o[0];}).length/ok.length*100);
  res.innerHTML='<ul style="list-style:none;padding:0">'+ok.map(function(o){return '<li style="color:'+(o[0]?"var(--ok)":"var(--bad)")+'">'+(o[0]?"✓ ":"✗ ")+'<span style="color:var(--text)">'+o[1]+'</span></li>';}).join("")+'</ul>';
  sc.innerHTML='<div class="card"><div class="cl">تقييم التصميم</div><div class="cv" style="color:'+(score===100?"var(--ok)":score<70?"var(--bad)":"var(--warn)")+'">'+score+'%</div></div>';
  U.emit("station",{score:score,target:c.tg,margin:margin,nf:nf});}
 draw();};
})();
