(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function code(parent,txt){var c=U.el("div","code",null,parent);c.textContent=txt;return c;}

/* ===== board picker ===== */
L.boardpick=function(el){U.lab(el,"مختبر: اختر اللوحة حسب حاجتك");
 var REQ=[["wifi","واي فاي أو بلوتوث"],["linux","نظام لينكس كامل (ملفات، قواعد بيانات، بايثون)"],["sdr","تشغيل جهاز SDR عبر USB"],["ai","ذكاء اصطناعي أو معالجة فيديو"],["adc","قراءة حساسات تماثلية"],["rt","استجابة لحظية دقيقة بالمايكروثانية"],["batt","يعمل شهوراً على بطارية"],["ind","بيئة صناعية: 24 V وضجيج ومحركات"],["cheap","أقل تكلفة"]];
 var B=[["أردوينو أونو / نانو",{adc:2,rt:2,batt:1,cheap:2},"بسيط جداً، 5 V، مثالي للتعلم وقراءة الحساسات والتحكم المباشر."],["ESP32",{wifi:2,adc:1,rt:1,batt:2,cheap:2},"معالج أقوى مع واي فاي وبلوتوث ونوم عميق بتيار ميكرو أمبير. ممتاز لإنترنت الأشياء."],["راسبيري باي بيكو",{adc:1,rt:2,batt:1,cheap:2},"متحكم RP2040 رخيص وسريع، بلا لينكس، مع وحدات PIO لبروتوكولات دقيقة التوقيت."],["راسبيري باي 5",{wifi:2,linux:2,sdr:2,ai:1,cheap:0},"حاسوب لينكس كامل: يشغّل SDR وبايثون وقواعد البيانات. لا يملك مدخلاً تماثلياً، وليس لحظياً."],["راديكسا Rock 5B",{wifi:1,linux:2,sdr:2,ai:2},"أقوى: ثمانية أنوية ووحدة ذكاء اصطناعي NPU ومنفذ PCIe. للمعالجة الثقيلة والفيديو."],["متحكم صناعي PLC",{rt:2,ind:2,adc:1},"مصمم للمصانع: مداخل ومخارج 24 V، مقاوم للضجيج، يُبرمج بالسلّم المنطقي، يعمل سنوات بلا توقف."]];
 var ck=U.checks(el,REQ.map(function(r){return {id:r[0],label:r[1],value:r[0]==="wifi"};}),draw),out=U.el("div",null,null,el);
 function draw(){var sel=REQ.filter(function(r){return ck.v(r[0]);}).map(function(r){return r[0];});
  var sc=B.map(function(b){var s=0,miss=[];sel.forEach(function(k){var v=b[1][k]||0;s+=v;if(!v)miss.push(REQ.filter(function(r){return r[0]===k;})[0][1]);});return [b,s,miss];}).sort(function(a,b){return b[1]-a[1]||a[2].length-b[2].length;});
  out.innerHTML=sc.map(function(x,i){var full=!x[2].length&&sel.length;return '<div class="box '+(i===0&&sel.length?"learn":"")+'" style="margin:8px 0"><h4>'+(i===0&&sel.length?"⭐ ":"")+x[0][0]+(full?' <span class="chip" style="color:var(--ok);border-color:var(--ok)">يغطي كل الطلبات</span>':'')+'</h4><p>'+x[0][2]+'</p>'+(x[2].length?'<p class="cap">لا يناسب: '+x[2].join("، ")+'</p>':'')+'</div>';}).join("");
  U.emit("boardpick",{best:sel.length?sc[0][0][0]:"",n:sel.length,sel:sel.join(",")});}
 draw();};

/* ===== LED & Ohm ===== */
L.ohm=function(el){U.lab(el,"مختبر: قانون أوم — احمِ الليد بمقاومة");
 var LED={red:["أحمر",2.0,"#ff3b30"],green:["أخضر",2.2,"#30d158"],blue:["أزرق",3.0,"#0a84ff"],white:["أبيض",3.1,"#ffffff"]},col="red";
 U.seg(el,[["red","أحمر"],["green","أخضر"],["blue","أزرق"],["white","أبيض"]],col,function(v){col=v;draw();},"led");
 var ct=U.controls(el,[{id:"vs",label:"جهد المصدر",min:3.3,max:12,step:0.1,value:5,fmt:function(v){return v.toFixed(1)+" V";}},{id:"r",label:"المقاومة",min:1,max:4,step:0.01,value:2.35,fmt:function(v){var r=Math.pow(10,v);return r>=1000?(r/1000).toFixed(2)+" kΩ":r.toFixed(0)+" Ω";}}],draw);
 var svg=U.svg(el,640,170),cards=U.cards(el,[["i","التيار"],["rec","المقاومة المقترحة لـ 15 mA"],["p","حرارة المقاومة"],["st","حالة الليد"]]);
 function draw(){var d=LED[col],vs=ct.v("vs"),r=Math.pow(10,ct.v("r")),i=Math.max(0,(vs-d[1])/r*1000),burnt=i>30,rec=(vs-d[1])/0.015,p=i*i*r/1e6;
  cards.set("i",i.toFixed(1)+" mA",burnt?"var(--bad)":i<2?"var(--warn)":"var(--ok)");cards.set("rec",rec>0?rec.toFixed(0)+" Ω":"الجهد لا يكفي");cards.set("p",(p*1000).toFixed(0)+" mW",p>0.25?"var(--bad)":"");cards.set("st",burnt?"احترق 💥":i<0.5?"مطفأ":i<5?"خافت":"مضاء ✓",burnt?"var(--bad)":"");
  var glow=burnt?0:Math.min(1,i/20),g='';
  g+='<rect x="40" y="40" width="70" height="90" rx="8" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".4"/>'+U.txt(75,90,vs.toFixed(1)+" V",{size:14,anchor:"middle",weight:700});
  g+='<path d="M110 60 H230 M330 60 H440 M440 60 V110 M110 110 H440" stroke="currentColor" stroke-opacity=".6" fill="none" stroke-width="2"/>';
  g+='<path d="M230 60 l8 -10 l16 20 l16 -20 l16 20 l16 -20 l16 20 l8 -10" fill="none" stroke="'+U.C.amber+'" stroke-width="3"/>'+U.txt(280,35,"المقاومة",{size:12,anchor:"middle"});
  g+='<circle cx="440" cy="85" r="'+(22+glow*18)+'" fill="'+d[2]+'" fill-opacity="'+(glow*0.35)+'"/><circle cx="440" cy="85" r="16" fill="'+(burnt?"#333":d[2])+'" fill-opacity="'+(burnt?1:0.25+glow*0.75)+'" stroke="currentColor" stroke-opacity=".4"/>'+(burnt?U.txt(440,90,"✕",{size:16,anchor:"middle",fill:"#fff"}):"");
  g+=U.txt(520,70,"I = (V − Vf) ÷ R",{size:13,anchor:"middle"})+U.txt(520,95,"Vf = "+d[1]+" V",{size:12,anchor:"middle",fill:"var(--muted)"});
  svg.innerHTML=g;U.emit("ohm",{i:i,r:r,vs:vs,burnt:burnt,col:col});}
 draw();};

/* ===== voltage divider ===== */
L.divider=function(el){U.lab(el,"مختبر: مقسّم الجهد لقياس بطارية بمدخل 3.3 V");
 var ct=U.controls(el,[{id:"vin",label:"جهد البطارية",min:3,max:25,step:0.1,value:12.6,fmt:function(v){return v.toFixed(1)+" V";}},{id:"r1",label:"R1 (العلوية)",min:1,max:100,value:30,fmt:function(v){return v+" kΩ";}},{id:"r2",label:"R2 (السفلية)",min:1,max:100,value:10,fmt:function(v){return v+" kΩ";}}],draw);
 var svg=U.svg(el,640,180),cards=U.cards(el,[["vo","الجهد عند المدخل"],["ok","آمن للمتحكم؟"],["adc","قراءة ADC بدقة 12 بت"],["i","التيار المسحوب من البطارية"]]);
 function draw(){var vin=ct.v("vin"),r1=ct.v("r1"),r2=ct.v("r2"),vo=vin*r2/(r1+r2),ok=vo<=3.3,adc=Math.min(4095,Math.round(vo/3.3*4095)),i=vin/(r1+r2);
  cards.set("vo",vo.toFixed(2)+" V",ok?"var(--ok)":"var(--bad)");cards.set("ok",ok?(vo>2.6?"نعم، ويستغل المدى ✓":"نعم لكن الدقة تضيع"):"لا! سيتلف ✗",ok?(vo>2.6?"var(--ok)":"var(--warn)"):"var(--bad)");cards.set("adc",adc+(adc>=4095?" (مشبع)":""));cards.set("i",(i*1000).toFixed(0)+" µA");
  var g='<path d="M80 20 V160" stroke="currentColor" stroke-opacity=".5"/>'+U.txt(80,14,"+ "+vin.toFixed(1)+" V",{size:12,anchor:"middle"})+U.txt(80,176,"GND",{size:12,anchor:"middle"});
  g+='<rect x="68" y="35" width="24" height="45" rx="4" fill="'+U.C.amber+'" fill-opacity=".5"/>'+U.txt(100,62,"R1 = "+r1+"k",{size:12})+'<rect x="68" y="100" width="24" height="45" rx="4" fill="'+U.C.amber+'" fill-opacity=".5"/>'+U.txt(100,127,"R2 = "+r2+"k",{size:12});
  g+='<path d="M80 90 H300" stroke="'+(ok?U.C.green:U.C.red)+'" stroke-width="2.5"/><circle cx="80" cy="90" r="4" fill="currentColor"/>'+U.txt(190,82,"Vout = "+vo.toFixed(2)+" V",{size:13,anchor:"middle",weight:700,fill:ok?U.C.green:U.C.red});
  g+='<rect x="300" y="60" width="150" height="60" rx="8" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".4"/>'+U.txt(375,88,"مدخل ADC",{size:13,anchor:"middle"})+U.txt(375,106,"حد 3.3 V",{size:11,anchor:"middle",fill:"var(--muted)"});
  g+=U.txt(560,80,"Vout = Vin × R2 ÷ (R1 + R2)",{size:12,anchor:"middle"});svg.innerHTML=g;
  U.emit("divider",{vin:vin,vo:vo,ok:ok,adc:adc,i:i});}
 draw();};

/* ===== GPIO: button, pull-up, debounce ===== */
L.gpio=function(el){U.lab(el,"مختبر: زر وليد — المقاومة السحبية وارتداد الزر");var mode="pullup";
 U.seg(el,[["none","بدون مقاومة (عائم)"],["pullup","مقاومة سحب للأعلى"],["pulldown","مقاومة سحب للأسفل"]],mode,function(v){mode=v;draw();},"mode");
 var ck=U.checks(el,[{id:"deb",label:"إزالة الارتداد بالبرمجة (20 ms)",value:false}],function(){reset();});
 var row=U.el("div","seg",null,el),btn=U.el("button","btn primary","اضغط مطولاً: الزر",row);btn.type="button";btn.style.minWidth="160px";
 var cards=U.cards(el,[["real","ضغطات حقيقية"],["cnt","ضغطات عدّها المتحكم"],["lvl","مستوى المدخل"]]);
 var cv=U.canvas(el,640,140);cv.style.width="100%";cv.style.background="#0b0f14";cv.style.borderRadius="10px";var cx=cv.getContext("2d");
 var cd=code(el,""),pressed=false,real=0,cnt=0,lvl=1,hist=[],bounce=0,stable=1,stableT=0,last=1,noise=0;
 function reset(){real=0;cnt=0;hist=[];draw();}
 function down(e){if(e)e.preventDefault();if(pressed)return;pressed=true;real++;bounce=4+Math.floor(Math.random()*5);}
 function up(){if(!pressed)return;pressed=false;bounce=3+Math.floor(Math.random()*4);}
 btn.addEventListener("mousedown",down);btn.addEventListener("touchstart",down,{passive:false});addEventListener("mouseup",up);addEventListener("touchend",up);
 btn.addEventListener("keydown",function(e){if(e.key===" "||e.key==="Enter")down(e);});btn.addEventListener("keyup",function(e){if(e.key===" "||e.key==="Enter")up();});
 function step(){/* 1 ms ticks x 20 per frame */for(var k=0;k<20;k++){var target;if(mode==="none"){noise+=(Math.random()-.5)*0.6;noise*=0.97;target=pressed?0:(noise>0?1:0);if(!pressed&&Math.random()<0.004)noise=-noise;}else if(mode==="pullup")target=pressed?0:1;else target=pressed?1:0;
  if(bounce>0&&Math.random()<0.5){target=1-target;bounce--;}
  lvl=target;var active=mode==="pulldown"?1:0;
  if(ck.v("deb")){if(lvl!==stable){stableT++;if(stableT>=20){stable=lvl;stableT=0;if(stable===active)cnt++;}}else stableT=0;}else{if(lvl===active&&last!==active)cnt++;}
  last=lvl;}
  hist.push(lvl);if(hist.length>640)hist.shift();
  cx.fillStyle="#0b0f14";cx.fillRect(0,0,640,140);cx.strokeStyle="#243041";cx.beginPath();cx.moveTo(0,30);cx.lineTo(640,30);cx.moveTo(0,110);cx.lineTo(640,110);cx.stroke();
  cx.fillStyle="#6b7a90";cx.font="12px monospace";cx.fillText("HIGH 3.3V",4,24);cx.fillText("LOW 0V",4,126);
  cx.strokeStyle=mode==="none"?"#ff8a80":"#4ee39b";cx.lineWidth=2;cx.beginPath();hist.forEach(function(v,i){var x=640-hist.length+i,y=v?30:110;if(!i)cx.moveTo(x,y);else cx.lineTo(x,y);});cx.stroke();
  cards.set("real",String(real));cards.set("cnt",String(cnt),cnt!==real?"var(--bad)":"var(--ok)");cards.set("lvl",lvl?"HIGH":"LOW");
  U.emit("gpio",{mode:mode,real:real,cnt:cnt,deb:ck.v("deb"),match:real>=3&&cnt===real});}
 function draw(){cd.textContent=(mode==="pullup"?"pinMode(BTN, INPUT_PULLUP);   // الزر يصل الطرف بالأرض\n// غير مضغوط = HIGH ، مضغوط = LOW\nif (digitalRead(BTN) == LOW) digitalWrite(LED, HIGH);":mode==="pulldown"?"pinMode(BTN, INPUT);   // مقاومة خارجية 10k إلى الأرض\n// غير مضغوط = LOW ، مضغوط = HIGH\nif (digitalRead(BTN) == HIGH) digitalWrite(LED, HIGH);":"pinMode(BTN, INPUT);   // ⚠ لا مقاومة: الطرف عائم يلتقط الضجيج\nif (digitalRead(BTN) == LOW) ... // قراءات عشوائية!")+(ck.v("deb")?"\n// إزالة الارتداد: لا نقبل التغيير إلا إذا ثبت 20 ms\nif (millis() - lastChange > 20) state = reading;":"");}
 draw();U.anim(cv,step);};

/* ===== PWM ===== */
L.pwm=function(el){U.lab(el,"مختبر: التعديل النبضي PWM");
 var ct=U.controls(el,[{id:"d",label:"دورة العمل",min:0,max:100,value:30,fmt:function(v){return v+" %";}},{id:"f",label:"التردد",min:1,max:4,step:0.01,value:2.7,fmt:function(v){return U.fmtHz(Math.pow(10,v));}}],draw);
 var svg=U.svg(el,640,200),cards=U.cards(el,[["avg","الجهد المتوسط"],["on","زمن التشغيل في الدورة"],["see","ما تراه العين"]]),cd=code(el,"");
 function draw(){var d=ct.v("d")/100,f=Math.pow(10,ct.v("f")),T=1/f,avg=3.3*d,flick=f<60;
  cards.set("avg",avg.toFixed(2)+" V");cards.set("on",(T*d*1000>=1?(T*d*1000).toFixed(2)+" ms":(T*d*1e6).toFixed(0)+" µs"));cards.set("see",flick?"وميض مزعج":"إضاءة ثابتة بسطوع "+Math.round(d*100)+"%",flick?"var(--warn)":"var(--ok)");
  var x0=20,x1=440,y0=40,y1=150,n=4,g='',pts=[];for(var k=0;k<n;k++){var a=x0+(x1-x0)*k/n,b=a+(x1-x0)/n*d,c=x0+(x1-x0)*(k+1)/n;pts.push([a,y1],[a,d>0?y0:y1],[b,d>0?y0:y1],[b,y1],[c,y1]);}
  g+='<path d="'+U.path(pts)+'" fill="none" stroke="'+U.C.amber+'" stroke-width="2.5"/>';var ya=y1-(y1-y0)*d;g+='<line x1="'+x0+'" x2="'+x1+'" y1="'+ya+'" y2="'+ya+'" stroke="'+U.C.blue+'" stroke-dasharray="6 4" stroke-width="2"/>'+U.txt(x1-4,ya-6,"المتوسط "+avg.toFixed(2)+" V",{size:12,anchor:"end",fill:U.C.blue});
  g+=U.txt(x0,y0-12,"3.3 V",{size:11,fill:"var(--faint)"})+U.txt(x0,y1+16,"0 V",{size:11,fill:"var(--faint)"});
  g+='<circle cx="540" cy="95" r="'+(30+d*30)+'" fill="#ffd27a" fill-opacity="'+(d*0.35)+'"/><circle cx="540" cy="95" r="26" fill="#ffd27a" fill-opacity="'+(0.15+d*0.85)+'" stroke="currentColor" stroke-opacity=".3">'+(flick&&d>0&&d<1?'<animate attributeName="fill-opacity" values="0.1;1;0.1" dur="'+Math.max(0.05,T).toFixed(3)+'s" repeatCount="indefinite"/>':'')+'</circle>';
  svg.innerHTML=g;cd.textContent="analogWrite(LED, "+Math.round(d*255)+");      // أردوينو: 0..255\nledcWrite(CH, "+Math.round(d*255)+");        // ESP32 بدقة 8 بت\npwm.value = "+d.toFixed(2)+"             # راسبيري باي: gpiozero PWMLED";
  U.emit("pwm",{d:d,f:f,flick:flick,avg:avg});}
 draw();};

/* ===== ADC ===== */
L.adc=function(el){U.lab(el,"مختبر: المحوّل التماثلي الرقمي ADC");
 var ct=U.controls(el,[{id:"b",label:"الدقة",min:2,max:16,value:10,fmt:function(v){return v+" بت";}},{id:"vr",label:"الجهد المرجعي",min:1,max:5,step:0.1,value:3.3,fmt:function(v){return v.toFixed(1)+" V";}},{id:"vin",label:"الجهد المقاس",min:0,max:5,step:0.001,value:1.234,fmt:function(v){return v.toFixed(3)+" V";}}],draw);
 var svg=U.svg(el,640,200),cards=U.cards(el,[["n","القراءة الرقمية"],["step","أصغر تغيّر يُرى"],["back","الجهد المحسوب"],["err","الخطأ"]]);
 function draw(){var b=ct.v("b"),vr=ct.v("vr"),vin=ct.v("vin"),N=Math.pow(2,b),st=vr/N,n=Math.min(N-1,Math.floor(vin/st)),back=n*st,clip=vin>=vr;
  cards.set("n",n+" / "+(N-1),clip?"var(--bad)":"");cards.set("step",st*1000>=1?(st*1000).toFixed(2)+" mV":(st*1e6).toFixed(0)+" µV");cards.set("back",back.toFixed(4)+" V");cards.set("err",clip?"تجاوز المرجع!":((vin-back)*1000).toFixed(2)+" mV",clip?"var(--bad)":"");
  var x0=40,x1=620,y0=14,y1=180,pts=[],M=Math.min(N,64);for(var k=0;k<=M;k++){var v=k/M*vr,q=Math.floor(v/st)*st;pts.push([x0+(v/5)*(x1-x0),y1-q/5*(y1-y0)]);if(k<M)pts.push([x0+((k+1)/M*vr/5)*(x1-x0),y1-q/5*(y1-y0)]);}
  var g=U.frame(640,200,x0,x1,y0,y1)+'<line x1="'+x0+'" y1="'+y1+'" x2="'+x1+'" y2="'+y0+'" stroke="var(--faint)" stroke-dasharray="4 4"/>'+'<path d="'+U.path(pts)+'" fill="none" stroke="'+U.C.amber+'" stroke-width="2"/>';
  var xv=x0+vin/5*(x1-x0);g+='<line x1="'+xv+'" x2="'+xv+'" y1="'+y0+'" y2="'+y1+'" stroke="'+U.C.green+'"/>'+U.txt(xv+4,y0+12,"المدخل",{size:11,fill:U.C.green});var xr=x0+vr/5*(x1-x0);g+='<line x1="'+xr+'" x2="'+xr+'" y1="'+y0+'" y2="'+y1+'" stroke="'+U.C.red+'" stroke-dasharray="3 3"/>'+U.txt(xr-4,y1-6,"المرجع",{size:11,anchor:"end",fill:U.C.red});
  g+=U.txt((x0+x1)/2,196,(N>64?"(الدرجات مكبّرة للعرض) ":"")+"الجهد من 0 إلى 5 V",{size:11,anchor:"middle",fill:"var(--faint)"});svg.innerHTML=g;
  U.emit("adc",{b:b,vr:vr,vin:vin,n:n,step:st,clip:clip});}
 draw();};

/* ===== UART ===== */
L.uart=function(el){U.lab(el,"مختبر: كيف يسافر حرف على سلك UART");
 var row=U.el("div","ctl",null,el);U.el("label",null,"اكتب حرفاً أو حرفين (إنجليزي):",row);var inp=document.createElement("input");inp.type="text";inp.maxLength=3;inp.value="A";inp.style.cssText="font-family:var(--mono);direction:ltr;width:90px;padding:4px 8px;border-radius:8px;border:1px solid var(--border2);background:var(--surface2);color:var(--text)";row.appendChild(inp);U.el("output",null,"",row);
 var baud=9600;U.seg(el,[["9600","9600"],["115200","115200"],["1000000","1M"]],"9600",function(v){baud=+v;draw();},"baud");
 var svg=U.svg(el,640,170),cards=U.cards(el,[["bin","البتات (من الأعلى للأدنى)"],["bt","زمن البت"],["tot","زمن الرسالة"],["rate","بايت/ثانية تقريباً"]]);
 inp.oninput=draw;
 function draw(){var s=inp.value||" ",bits=[],lab=[];s.split("").forEach(function(ch){var c=ch.charCodeAt(0)&255;bits.push(0);lab.push("S");for(var i=0;i<8;i++){bits.push((c>>i)&1);lab.push("b"+i);}bits.push(1);lab.push("P");});
  var W=640,x0=20,w=(W-40)/(bits.length+2),y0=40,y1=110,pts=[[x0,y0],[x0+w,y0]],g='';bits.forEach(function(b,i){var x=x0+w*(i+1);pts.push([x,b?y0:y1],[x+w,b?y0:y1]);var colr=lab[i]==="S"?U.C.coral:lab[i]==="P"?U.C.green:U.C.blue;g+='<rect x="'+x+'" y="'+(y0-8)+'" width="'+w+'" height="'+(y1-y0+16)+'" fill="'+colr+'" fill-opacity=".08"/>'+U.txt(x+w/2,y1+22,lab[i],{size:10,anchor:"middle",fill:colr})+U.txt(x+w/2,y0-14,String(b),{size:11,anchor:"middle"});});pts.push([x0+w*(bits.length+1),y0],[x0+w*(bits.length+2),y0]);
  g+='<path d="'+U.path(pts)+'" fill="none" stroke="'+U.C.amber+'" stroke-width="2.5"/>'+U.txt(x0,y1+42,"S = بت البداية (دائماً 0) · b0..b7 = البيانات من الأدنى أولاً · P = بت التوقف (دائماً 1) · الخط في الراحة = 1",{size:11,fill:"var(--muted)"});
  svg.innerHTML=g;var bt=1/baud,tot=bits.length*bt;cards.set("bin",s.split("").map(function(c){return (c.charCodeAt(0)&255).toString(2).padStart(8,"0");}).join(" "));cards.set("bt",bt>=1e-3?(bt*1000).toFixed(3)+" ms":(bt*1e6).toFixed(2)+" µs");cards.set("tot",tot>=1e-3?(tot*1000).toFixed(2)+" ms":(tot*1e6).toFixed(1)+" µs");cards.set("rate",Math.round(baud/10).toLocaleString("en"));
  U.emit("uart",{txt:s,baud:baud,n:bits.length});}
 draw();};

/* ===== I2C scanner ===== */
L.i2c=function(el){U.lab(el,"مختبر: ناقل I2C — صِل الوحدات وافحص العناوين");
 var DEV=[["ads","محوّل ADS1015 (قياس جهد البطارية)",0x48],["bme","حساس حرارة ورطوبة BME280",0x76],["oled","شاشة OLED صغيرة",0x3C],["rtc","ساعة حقيقية DS3231",0x68],["imu","حساس حركة MPU6050",0x68]];
 var ck=U.checks(el,DEV.map(function(d){return {id:d[0],label:d[1]+"  (0x"+d[2].toString(16).toUpperCase()+")",value:d[0]==="ads"};}),draw);
var out=code(el,""),note=U.el("div","note","",el);
 function draw(){var on=DEV.filter(function(d){return ck.v(d[0]);}),map={},clash=false;on.forEach(function(d){if(map[d[2]])clash=true;map[d[2]]=(map[d[2]]||0)+1;});
  var t="$ i2cdetect -y 1\n     0  1  2  3  4  5  6  7  8  9  a  b  c  d  e  f\n";for(var r=0;r<8;r++){t+=(r*16).toString(16).padStart(2,"0")+":";for(var c=0;c<16;c++){var a=r*16+c;t+=(a<3||a>0x77)?"   ":map[a]?" "+(map[a]>1?"!!":a.toString(16).padStart(2,"0")):" --";}t+="\n";}
  out.textContent=t;note.innerHTML=clash?"✗ جهازان بنفس العنوان على نفس الناقل: سيتعارضان. الحل: غيّر عنوان أحدهما بطرف العنوان (AD0 أو ADDR)، أو استعمل ناقلاً ثانياً أو مُبدّلاً.":"كل وحدة لها عنوان من 7 بتات. السلكان SDA و SCL مشتركان بين الجميع.";
  U.emit("i2c",{n:on.length,clash:clash,ads:!!map[0x48]});}
 draw();};

/* ===== servo ===== */
L.servo=function(el){U.lab(el,"مختبر: محرك السيرفو وعرض النبضة");
 var ct=U.controls(el,[{id:"pw",label:"عرض النبضة",min:0.5,max:2.5,step:0.01,value:1.5,fmt:function(v){return v.toFixed(2)+" ms";}}],draw);
 var svg=U.svg(el,640,200),cards=U.cards(el,[["ang","الزاوية"],["duty","دورة العمل عند 50 Hz"]]),cd=code(el,"");
 function draw(){var pw=ct.v("pw"),ang=(pw-0.5)/2*180,g='';
  var x0=20,x1=330,y0=60,y1=150,per=20;g+=U.txt(x0,40,"دورة كاملة = 20 ms (50 Hz)",{size:11,fill:"var(--muted)"});var pts=[[x0,y1]],w=(x1-x0),pwx=pw/per*w*4;pts.push([x0,y1],[x0,y0],[x0+pwx,y0],[x0+pwx,y1],[x1,y1]);g+='<path d="'+U.path(pts)+'" fill="none" stroke="'+U.C.amber+'" stroke-width="2.5"/>'+U.txt(x0+pwx/2,y0-6,pw.toFixed(2)+" ms",{size:11,anchor:"middle"})+U.txt(x1,y1+16,"(النبضة مكبّرة ×4 للعرض)",{size:10,anchor:"end",fill:"var(--faint)"});
  var cx=500,cy=150,R=90,a=Math.PI-(ang/180*Math.PI);g+='<path d="M'+(cx-R)+' '+cy+' A'+R+' '+R+' 0 0 1 '+(cx+R)+' '+cy+'" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="8"/>';
  [0,45,90,135,180].forEach(function(d){var aa=Math.PI-d/180*Math.PI;g+=U.txt(cx+Math.cos(aa)*(R+14),cy-Math.sin(aa)*(R+14)+4,d+"°",{size:10,anchor:"middle",fill:"var(--faint)"});});
  g+='<rect x="'+(cx-30)+'" y="'+(cy-6)+'" width="60" height="40" rx="6" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".4"/><line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+Math.cos(a)*R*0.85)+'" y2="'+(cy-Math.sin(a)*R*0.85)+'" stroke="'+U.C.blue+'" stroke-width="10" stroke-linecap="round"/><circle cx="'+cx+'" cy="'+cy+'" r="8" fill="'+U.C.amber+'"/>';
  svg.innerHTML=g;cards.set("ang",ang.toFixed(0)+"°");cards.set("duty",(pw/20*100).toFixed(1)+" %");cd.textContent="#include <ESP32Servo.h>\nServo s; s.attach(13);\ns.write("+Math.round(ang)+");   // المكتبة تحول الزاوية إلى نبضة "+pw.toFixed(2)+" ms";
  U.emit("servo",{pw:pw,ang:ang});}
 draw();};

/* ===== relay & flyback diode ===== */
L.relay=function(el){U.lab(el,"مختبر: تشغيل مرحّل من طرف المتحكم");
 var ck=U.checks(el,[{id:"tr",label:"ترانزستور بين الطرف والمرحّل",value:true},{id:"dio",label:"صمام حماية (Flyback) على الملف",value:false}],draw);
 var row=U.el("div","seg",null,el),bOn=U.el("button","btn primary","تشغيل",row),bOff=U.el("button","btn","إطفاء",row);bOn.type=bOff.type="button";
 var svg=U.svg(el,640,210),msg=U.el("div","note","",el),on=false,dead=false,spike=0;
 bOn.onclick=function(){if(dead)return;on=true;if(!ck.v("tr")){dead=true;msg.innerHTML="✗ طرف المتحكم يعطي ~20 mA فقط، والملف يحتاج ~70 mA عند 5 V. الطرف احترق أو لم يتحرك المرحّل.";}draw();emit();};
 bOff.onclick=function(){if(dead||!on)return;on=false;spike=ck.v("dio")?0.7:-180;if(spike<-50&&ck.v("tr")){dead=true;msg.innerHTML="✗ عند الإطفاء ولّد الملف قفزة جهد عكسية بمئات الفولتات لجزء من الثانية فأتلفت الترانزستور. الصمام العكسي يصرف هذه الطاقة بأمان.";}else msg.innerHTML="✓ إطفاء آمن: الصمام صرف طاقة الملف.";draw();emit();};
 var rs=U.el("button","btn","استبدال القطع التالفة",row);rs.type="button";rs.onclick=function(){dead=false;on=false;spike=0;msg.textContent="";draw();emit();};
 function emit(){U.emit("relay",{on:on,dead:dead,tr:ck.v("tr"),dio:ck.v("dio"),safeOff:!dead&&!on&&ck.v("dio")&&ck.v("tr")&&spike!==0});}
 function draw(){var g='',act=on&&!dead&&ck.v("tr");
  g+='<rect x="20" y="70" width="100" height="70" rx="8" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".4"/>'+U.txt(70,100,"المتحكم",{size:12,anchor:"middle"})+U.txt(70,120,"GPIO 3.3 V",{size:11,anchor:"middle",fill:"var(--muted)"});
  g+='<path d="M120 105 H190" stroke="'+(on?U.C.green:"currentColor")+'" stroke-opacity=".7" stroke-width="2"/>';
  if(ck.v("tr"))g+='<circle cx="215" cy="105" r="24" fill="none" stroke="'+(dead?U.C.red:"currentColor")+'" stroke-opacity=".6"/>'+U.txt(215,110,dead?"✕":"NPN",{size:11,anchor:"middle",fill:dead?U.C.red:"currentColor"});
  g+='<path d="M215 81 V40 H330 M215 129 V180" stroke="currentColor" stroke-opacity=".5" fill="none"/>'+U.txt(215,196,"GND",{size:11,anchor:"middle"});
  g+='<rect x="330" y="20" width="90" height="40" rx="6" fill="'+(act?U.C.amber:"var(--surface2)")+'" fill-opacity="'+(act?.5:1)+'" stroke="currentColor" stroke-opacity=".5"/>'+U.txt(375,45,"ملف المرحّل",{size:12,anchor:"middle"});
  if(ck.v("dio"))g+='<path d="M330 70 H420" stroke="'+U.C.blue+'" stroke-width="2"/><polygon points="365,62 365,78 380,70" fill="'+U.C.blue+'"/>'+U.txt(375,92,"صمام عكسي",{size:11,anchor:"middle",fill:U.C.blue});
  g+='<path d="M420 40 H470 V25" stroke="currentColor" stroke-opacity=".5" fill="none"/>'+U.txt(470,18,"+5 V",{size:11,anchor:"middle"});
  g+='<path d="M470 120 L'+(act?"530 120":"525 100")+'" stroke="currentColor" stroke-width="3"/><path d="M530 120 H600" stroke="currentColor" stroke-opacity=".5"/>'+U.txt(565,150,"الحمل: محرك أو مكبح",{size:11,anchor:"middle"})+'<circle cx="600" cy="120" r="12" fill="'+(act?"#ffd27a":"none")+'" stroke="currentColor" stroke-opacity=".5"/>';
  if(spike<-50)g+=U.txt(375,140,"⚡ قفزة "+spike+" V",{size:14,anchor:"middle",fill:U.C.red,weight:700});
  svg.innerHTML=g;}
 draw();emit();};

/* ===== battery life ===== */
L.battery=function(el){U.lab(el,"مختبر: كم تعيش البطارية مع النوم العميق؟");
 var ct=U.controls(el,[{id:"cap",label:"سعة البطارية",min:500,max:10000,step:100,value:3000,fmt:function(v){return v+" mAh";}},{id:"act",label:"تيار الاستيقاظ (واي فاي)",min:20,max:250,value:120,fmt:function(v){return v+" mA";}},{id:"on",label:"مدة الاستيقاظ",min:0.5,max:30,step:0.5,value:3,fmt:function(v){return v+" s";}},{id:"every",label:"يستيقظ كل",min:1,max:120,value:15,fmt:function(v){return v+" دقيقة";}},{id:"sl",label:"تيار النوم",min:5,max:2000,value:10,fmt:function(v){return v>=1000?(v/1000).toFixed(1)+" mA":v+" µA";}}],draw);
 var cards=U.cards(el,[["avg","التيار المتوسط"],["life","عمر البطارية"],["share","نصيب النوم من الاستهلاك"]]),cd=code(el,"esp_sleep_enable_timer_wakeup(15 * 60 * 1000000ULL);\nesp_deep_sleep_start();   // ينام ويستيقظ وكأنه أعيد تشغيله");
 function draw(){var per=ct.v("every")*60,on=Math.min(ct.v("on"),per),a=ct.v("act"),sl=ct.v("sl")/1000,avg=(a*on+sl*(per-on))/per,h=ct.v("cap")*0.85/avg,days=h/24,share=sl*(per-on)/(a*on+sl*(per-on))*100;
  cards.set("avg",avg>=1?avg.toFixed(2)+" mA":(avg*1000).toFixed(0)+" µA");cards.set("life",days>=365?(days/365).toFixed(1)+" سنة":days>=1?days.toFixed(0)+" يوم":h.toFixed(1)+" ساعة",days>90?"var(--ok)":days<7?"var(--bad)":"");cards.set("share",share.toFixed(0)+" %");
  cd.textContent="esp_sleep_enable_timer_wakeup("+ct.v("every")+" * 60 * 1000000ULL);\nesp_deep_sleep_start();   // ينام ويستيقظ وكأنه أعيد تشغيله";U.emit("battery",{days:days,avg:avg,sl:ct.v("sl")});}
 draw();};

/* ===== PLC ladder simulator ===== */
L.ladder=function(el){U.lab(el,"محاكي المتحكم الصناعي: السلّم المنطقي");el.classList.add("ladder");
 function c(n,l){return {n:n,l:l};}function nc(n,l){return {n:n,l:l,nc:1};}function par(){return {par:[].slice.call(arguments)};}
 var P={
  seal:{n:"تشغيل وإيقاف مع تثبيت",in:[["I0.0","زر تشغيل","push"],["I0.1","زر إيقاف","push"]],rungs:[{out:"Q0.0",ol:"المحرك",s:[par([c("I0.0","تشغيل")],[c("Q0.0","تثبيت")]),nc("I0.1","إيقاف")]}],why:"اضغط تشغيل ثم اتركه: المحرك يبقى يعمل لأن تلامس المحرك نفسه «يمسك» الدارة. زر الإيقاف تلامس مغلق عادة، فضغطه يقطع الدارة."},
  rev:{n:"أمام وخلف مع منع التعارض وحساسات النهاية",in:[["I0.0","أمام","push"],["I0.1","خلف","push"],["I0.2","إيقاف","push"],["I0.3","نهاية الأمام","toggle"],["I0.4","نهاية الخلف","toggle"]],rungs:[{out:"Q0.0",ol:"محرك أمام",s:[par([c("I0.0","أمام")],[c("Q0.0","تثبيت")]),nc("I0.2","إيقاف"),nc("Q0.1","ليس خلف"),nc("I0.3","نهاية")]},{out:"Q0.1",ol:"محرك خلف",s:[par([c("I0.1","خلف")],[c("Q0.1","تثبيت")]),nc("I0.2","إيقاف"),nc("Q0.0","ليس أمام"),nc("I0.4","نهاية")]}],why:"كل اتجاه يحوي تلامساً مغلقاً عادة من الاتجاه الآخر: لا يمكن تشغيلهما معاً فيحترق المحرك. وحساس النهاية يوقف الحركة تلقائياً. هذا بالضبط منطق تحريك صحن أو رادار."},
  timer:{n:"تأخير: تحرير المكبح ثم تشغيل المحرك",in:[["I0.0","تشغيل","push"],["I0.1","إيقاف","push"]],rungs:[{out:"M0.0",ol:"أمر الحركة",s:[par([c("I0.0","تشغيل")],[c("M0.0","تثبيت")]),nc("I0.1","إيقاف")]},{out:"Q0.1",ol:"تحرير المكبح",s:[c("M0.0","أمر")]},{ton:"T1",pre:2000,ol:"مؤقت 2 s",s:[c("M0.0","أمر")]},{out:"Q0.0",ol:"المحرك",s:[c("T1","انتهى المؤقت")]}],why:"المكبح يتحرر فوراً، والمحرك لا يبدأ إلا بعد ثانيتين، حتى لا يدير المحرك ضد مكبح مقفل. المؤقت TON يعدّ ما دام مدخله مفعّلاً."}};
 var key="seal",st={},tm={},pressedAt={},flags={};
 U.seg(el,Object.keys(P).map(function(k){return [k,P[k].n];}),key,function(v){key=v;st={};tm={};flags={};build();},"preset");
 var ins=U.el("div","seg",null,el),svg=U.svg(el,760,300),why=U.el("div","box idea",null,el),outs=U.el("div","cards",null,el);
 function build(){var p=P[key];ins.innerHTML="";p.in.forEach(function(i){var b=U.el("button","btn",i[1]+" <bdi>"+i[0]+"</bdi>",ins);b.type="button";if(i[2]==="push"){var dn=function(e){if(e)e.preventDefault();st[i[0]]=1;b.classList.add("on");},up=function(){st[i[0]]=0;b.classList.remove("on");};b.addEventListener("mousedown",dn);b.addEventListener("touchstart",dn,{passive:false});b.addEventListener("mouseup",up);b.addEventListener("mouseleave",up);b.addEventListener("touchend",up);}else b.onclick=function(){st[i[0]]=st[i[0]]?0:1;b.classList.toggle("on",!!st[i[0]]);};});
  why.innerHTML="<h4>الفكرة</h4><p>"+p.why+"</p>";}
 var last=performance.now();
 function scan(){var now=performance.now(),dt=now-last;last=now;var p=P[key],flow=[];
  p.rungs.forEach(function(r){var pw=series(r.s,true);if(r.ton){tm[r.ton]=pw?Math.min(r.pre,(tm[r.ton]||0)+dt):0;st[r.ton]=tm[r.ton]>=r.pre?1:0;}else st[r.out]=pw?1:0;flow.push(pw);});
  render(p);var motor=st["Q0.0"]?1:0;
  if(key==="seal"){if(motor&&!st["I0.0"])flags.sealed=1;if(flags.sealed&&!motor)flags.stopped=1;}
  if(key==="rev"){if(st["I0.0"]&&st["I0.1"]&&!(st["Q0.0"]&&st["Q0.1"]))flags.inter=1;if(flags.wasF&&!st["Q0.0"]&&st["I0.3"])flags.limit=1;flags.wasF=st["Q0.0"];}
  if(key==="timer"){if(st["Q0.0"]&&st["Q0.1"])flags.timer=1;}
  U.emit("ladder",{preset:key,sealed:!!flags.sealed,stopped:!!flags.stopped,inter:!!flags.inter,limit:!!flags.limit,timer:!!flags.timer});}
 function val(e){var v=st[e.n]?1:0;return e.nc?!v:!!v;}
 function series(s,pw){s.forEach(function(e){if(e.par){var o=false;e.par.forEach(function(b){if(series(b,pw))o=true;});pw=o;}else pw=pw&&val(e);});return pw;}
 function render(p){var W=760,g='',y=40,CW=100;g+='<line x1="20" y1="10" x2="20" y2="290" stroke="'+U.C.green+'" stroke-width="4"/><line x1="'+(W-20)+'" y1="10" x2="'+(W-20)+'" y2="290" stroke="currentColor" stroke-opacity=".5" stroke-width="4"/>';
  var rowH=p.rungs.length>3?62:80;
  p.rungs.forEach(function(r){var x=20,pw=true,rows=1;
   function contact(e,x,y,pw){var cl=val(e),out=pw&&cl,col=out?U.C.green:"var(--faint)";var s='<line x1="'+x+'" y1="'+y+'" x2="'+(x+35)+'" y2="'+y+'" stroke="'+(pw?U.C.green:"var(--faint)")+'" stroke-width="2"/>'+'<line x1="'+(x+35)+'" y1="'+(y-12)+'" x2="'+(x+35)+'" y2="'+(y+12)+'" stroke="'+col+'" stroke-width="3"/><line x1="'+(x+55)+'" y1="'+(y-12)+'" x2="'+(x+55)+'" y2="'+(y+12)+'" stroke="'+col+'" stroke-width="3"/>'+(e.nc?'<line x1="'+(x+31)+'" y1="'+(y+12)+'" x2="'+(x+59)+'" y2="'+(y-12)+'" stroke="'+col+'" stroke-width="2"/>':'')+'<line x1="'+(x+55)+'" y1="'+y+'" x2="'+(x+CW)+'" y2="'+y+'" stroke="'+(out?U.C.green:"var(--faint)")+'" stroke-width="2"/>'+U.txt(x+45,y-18,e.n,{size:10,anchor:"middle",fill:"var(--muted)"})+U.txt(x+45,y+26,e.l,{size:10,anchor:"middle"});return [s,out];}
   r.s.forEach(function(e){if(e.par){var o=false,res=[];e.par.forEach(function(b,bi){var xx=x,pp=pw;b.forEach(function(ce){var q=contact(ce,xx,y+bi*42,pp);g+=q[0];pp=q[1];xx+=CW;});if(pp)o=true;res.push(pp);});var by=y+(e.par.length-1)*42;g+='<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+by+'" stroke="'+(pw?U.C.green:"var(--faint)")+'" stroke-width="2"/><line x1="'+(x+CW)+'" y1="'+y+'" x2="'+(x+CW)+'" y2="'+by+'" stroke="'+(o?U.C.green:"var(--faint)")+'" stroke-width="2"/>';rows=Math.max(rows,e.par.length);pw=o;x+=CW;}else{var q=contact(e,x,y,pw);g+=q[0];pw=q[1];x+=CW;}});
   g+='<line x1="'+x+'" y1="'+y+'" x2="'+(W-110)+'" y2="'+y+'" stroke="'+(pw?U.C.green:"var(--faint)")+'" stroke-width="2"/>';
   var on=r.ton?st[r.ton]:st[r.out],cx=W-80;g+='<circle cx="'+cx+'" cy="'+y+'" r="17" fill="'+(on?U.C.amber:"none")+'" fill-opacity="'+(on?.6:0)+'" stroke="'+(pw?U.C.green:"currentColor")+'" stroke-opacity=".8" stroke-width="2"/>'+U.txt(cx,y+4,r.ton?"TON":"( )",{size:10,anchor:"middle"})+'<line x1="'+(cx+17)+'" y1="'+y+'" x2="'+(W-20)+'" y2="'+y+'" stroke="currentColor" stroke-opacity=".4" stroke-width="2"/>';
   g+=U.txt(cx,y-24,(r.ton||r.out)+" "+r.ol,{size:10,anchor:"middle",fill:"var(--muted)"});if(r.ton)g+='<rect x="'+(cx-40)+'" y="'+(y+22)+'" width="80" height="6" rx="3" fill="var(--surface2)"/><rect x="'+(cx-40)+'" y="'+(y+22)+'" width="'+(80*(tm[r.ton]||0)/r.pre)+'" height="6" rx="3" fill="'+U.C.amber+'"/>';
   y+=rowH+(rows-1)*42;});
  svg.setAttribute("viewBox","0 0 "+W+" "+Math.max(140,y-10));svg.innerHTML=g;
  outs.innerHTML=p.rungs.filter(function(r){return r.out&&r.out[0]==="Q";}).map(function(r){return '<div class="card"><div class="cl">'+r.ol+' <bdi>'+r.out+'</bdi></div><div class="cv" style="color:'+(st[r.out]?"var(--ok)":"var(--muted)")+'">'+(st[r.out]?"يعمل ●":"متوقف ○")+'</div></div>';}).join("");}
 build();U.every(svg,60,scan);scan();};
})();
