(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function hsl(h,s,l){return "hsl("+Math.round((h%360+360)%360)+" "+s+"% "+l+"%)";}
function hex2rgb(h){h=h.replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c;}).join("");var n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255];}
function lum(rgb){var a=rgb.map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2];}
function ratio(a,b){var l1=lum(hex2rgb(a)),l2=lum(hex2rgb(b));if(l1<l2){var t=l1;l1=l2;l2=t;}return (l1+0.05)/(l2+0.05);}
function hslHex(h,s,l){s/=100;l/=100;var k=function(n){return (n+h/30)%12;},a=s*Math.min(l,1-l),f=function(n){return l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));};return "#"+[f(0),f(8),f(4)].map(function(x){return Math.round(x*255).toString(16).padStart(2,"0");}).join("");}

/* ===== principles (contrast/hierarchy, alignment, proximity, repetition) ===== */
L.crap=function(el){U.lab(el,"مختبر: أصلح البطاقة بمبدأ بعد مبدأ");
 var ck=U.checks(el,[{id:"h",label:"التدرّج: عنوان واضح ونص أهدأ"},{id:"a",label:"المحاذاة: كل شيء على خط واحد"},{id:"p",label:"التقارب: جمّع المرتبط وباعد غير المرتبط"},{id:"r",label:"التكرار: نفس الأسلوب للعناصر المتشابهة"}],draw);
 var m=U.el("div","mock",null,el);m.style.background="var(--surface)";m.style.maxWidth="460px";var note=U.el("div","note","",el);
 function draw(){var h=ck.v("h"),a=ck.v("a"),p=ck.v("p"),r=ck.v("r");
  var t='<div style="text-align:'+(a?"start":"center")+'">';
  t+='<div style="font-size:'+(h?"24px":"16px")+';font-weight:'+(h?800:400)+';font-family:var(--head);margin:'+(p?"0 0 4px":"0 0 14px")+'">محطة الاستقبال 3</div>';
  t+='<div style="color:'+(h?"var(--muted)":"var(--text)")+';font-size:'+(h?"14px":"16px")+';margin:'+(p?"0 0 22px":"0 0 14px")+(a?"":";padding-inline-start:30px")+'">آخر اتصال: قبل دقيقتين · الحرارة 52°</div>';
  var bt=function(lbl,i){var st=r?"background:var(--sig);color:#111;border:0;border-radius:10px;padding:8px 16px;font-weight:700":["background:#3a7;color:#fff;border-radius:2px;padding:4px 9px","background:none;color:var(--sig);border:2px dashed var(--sig);border-radius:20px;padding:10px 20px","background:#844;color:#fff;border-radius:0;padding:6px 12px;font-style:italic"][i];return '<button type="button" style="font:inherit;font-size:14px;margin-inline-end:'+(p?"8px":(i*14+4)+"px")+';'+st+'">'+lbl+'</button>';};
  t+='<div style="'+(a?"":"text-align:end")+'">'+bt("فتح",0)+bt("السجل",1)+bt("إعادة تشغيل",2)+'</div></div>';
  m.innerHTML=t;var n=[h,a,p,r].filter(Boolean).length;note.textContent=n===4?"✓ قارن الآن مع البداية: نفس المحتوى، لكنه يُقرأ في ثانية.":"فعّل المبادئ واحداً واحداً ولاحظ ماذا يتغير في عينك.";
  U.emit("crap",{n:n,h:h,a:a,p:p,r:r});}
 draw();};

/* ===== color schemes ===== */
L.color=function(el){U.lab(el,"مختبر: بناء لوحة ألوان متناسقة");var sch="comp";
 U.seg(el,[["mono","لون واحد بدرجات"],["anal","متجاورة"],["comp","متكاملة"],["triad","ثلاثية"]],sch,function(v){sch=v;draw();},"scheme");
 var ct=U.controls(el,[{id:"h",label:"اللون الأساسي",min:0,max:359,value:210,fmt:function(v){return v+"°";}},{id:"s",label:"التشبّع",min:10,max:100,value:70,fmt:function(v){return v+"%";}}],draw);
 var wheel=U.svg(el,640,170),sw=U.el("div","swatches",null,el),prev=U.el("div","mock",null,el),note=U.el("div","note","",el);
 function draw(){var h=ct.v("h"),s=ct.v("s"),hs=sch==="mono"?[h,h,h]:sch==="anal"?[h,h+30,h-30]:sch==="comp"?[h,h+180,h+180]:[h,h+120,h+240];
  var cols=sch==="mono"?[hslHex(h,s,48),hslHex(h,s*0.5,75),hslHex(h,s,30)]:sch==="anal"?[hslHex(hs[0],s,48),hslHex(hs[1],s*0.8,55),hslHex(hs[2],s,42)]:sch==="comp"?[hslHex(h,s,48),hslHex(h,s*0.45,72),hslHex(h+180,Math.max(s,70),52)]:[hslHex(hs[0],s,48),hslHex(hs[1],s*0.7,50),hslHex(hs[2],s,52)];
  var g='',cx=320,cy=85,R=70;for(var a=0;a<360;a+=6){var r1=a*Math.PI/180,r2=(a+6)*Math.PI/180;g+='<path d="M'+cx+' '+cy+' L'+(cx+R*Math.cos(r1))+' '+(cy+R*Math.sin(r1))+' A'+R+' '+R+' 0 0 1 '+(cx+R*Math.cos(r2))+' '+(cy+R*Math.sin(r2))+'Z" fill="'+hsl(a,s,50)+'"/>';}
  g+='<circle cx="'+cx+'" cy="'+cy+'" r="30" fill="var(--surface)"/>';hs.forEach(function(hh,i){var rr=hh*Math.PI/180;g+='<circle cx="'+(cx+(R-12)*Math.cos(rr))+'" cy="'+(cy+(R-12)*Math.sin(rr))+'" r="'+(i?7:10)+'" fill="#fff" stroke="#000" stroke-width="2"/>';});wheel.innerHTML=g;
  sw.innerHTML=cols.map(function(c,i){return '<span style="background:'+c+';color:'+(lum(hex2rgb(c))>0.4?"#111":"#fff")+'">'+["60%","30%","10%"][i]+'<br>'+c+'</span>';}).join("");
  var bg=hslHex(hs[0],Math.min(s,25),96),dark=hslHex(hs[0],s*0.5,18);
  prev.style.background=bg;prev.innerHTML='<div style="background:'+cols[0]+';color:#fff;padding:10px 14px;border-radius:10px;font-weight:700">لوحة المحطة</div><div style="display:flex;gap:10px;margin-top:10px"><div style="flex:1;background:#fff;border-radius:10px;padding:10px;color:'+dark+'"><b style="color:'+cols[1]+'">12</b> إشارة جديدة</div><div style="flex:1;background:#fff;border-radius:10px;padding:10px;color:'+dark+'"><b style="color:'+cols[1]+'">3</b> أجهزة متصلة</div></div><button type="button" style="margin-top:10px;font:inherit;background:'+cols[2]+';color:'+(lum(hex2rgb(cols[2]))>0.4?"#111":"#fff")+';border:0;border-radius:10px;padding:8px 16px;font-weight:700">بدء المسح</button>';
  note.textContent={mono:"هادئ وآمن وأنيق، لكنه قد يكون مملاً بلا لون تمييز.",anal:"متناغم ومريح، مناسب للخلفيات والرسوم.",comp:"تباين قوي: اللون المكمل ممتاز لزر الإجراء الأهم فقط.",triad:"حيوي ومتوازن، يحتاج انضباطاً كي لا يصبح صاخباً."}[sch]+" قاعدة 60-30-10: لون مسيطر، لون ثانوي، ولون تمييز قليل.";
  U.emit("color",{scheme:sch,h:h,s:s});}
 draw();};

/* ===== contrast checker ===== */
L.contrast=function(el){U.lab(el,"مختبر: فاحص التباين");
 var row=U.el("div","seg pick",null,el),f=document.createElement("input"),b=document.createElement("input");f.type=b.type="color";f.value="#8a8a8a";b.value="#ffffff";
 U.el("span",null,"لون النص",row);row.appendChild(f);U.el("span",null,"لون الخلفية",row);row.appendChild(b);
 var pre=U.el("div","seg",null,el);[["رمادي على أبيض","#9e9e9e","#ffffff"],["أصفر على أبيض","#f5c518","#ffffff"],["أحمر على أخضر","#d32f2f","#2e7d32"],["كهرماني على كحلي","#ffb02e","#0b1220"],["أسود على أبيض","#111111","#ffffff"]].forEach(function(p){var x=U.el("button",null,p[0],pre);x.type="button";x.onclick=function(){f.value=p[1];b.value=p[2];draw();};});
 var m=U.el("div","mock",null,el),cards=U.cards(el,[["r","نسبة التباين"],["n","نص عادي (AA ≥ 4.5)"],["l","نص كبير (AA ≥ 3)"],["aaa","المستوى الأعلى AAA ≥ 7"]]);
 f.oninput=b.oninput=draw;
 function draw(){var r=ratio(f.value,b.value);m.style.background=b.value;m.style.color=f.value;m.innerHTML='<div style="font-size:26px;font-weight:800;font-family:var(--head)">عنوان كبير</div><p style="margin:6px 0 0;font-size:15px">هذا نص عادي في لوحة المراقبة. هل تقرؤه بسهولة من مسافة متر؟ وماذا عن زميلك الذي يرى الألوان بشكل مختلف؟</p>';
  var ok=function(v){return v?"ناجح ✓":"راسب ✗";},c=function(v){return v?"var(--ok)":"var(--bad)";};
  cards.set("r",r.toFixed(2)+" : 1");cards.set("n",ok(r>=4.5),c(r>=4.5));cards.set("l",ok(r>=3),c(r>=3));cards.set("aaa",ok(r>=7),c(r>=7));
  U.emit("contrast",{r:r,fg:f.value,bg:b.value});}
 draw();};

/* ===== type scale ===== */
L.type=function(el){U.lab(el,"مختبر: مقياس الخطوط وارتفاع السطر وطوله");var rt=1.25;
 U.seg(el,[["1.125","1.125 هادئ"],["1.25","1.25 متوازن"],["1.333","1.333 واضح"],["1.5","1.5 درامي"]],"1.25",function(v){rt=+v;draw();},"ratio");
 var ct=U.controls(el,[{id:"b",label:"حجم النص الأساسي",min:12,max:22,value:16,fmt:function(v){return v+" px";}},{id:"lh",label:"ارتفاع السطر",min:1,max:2.4,step:0.05,value:1.3,fmt:function(v){return v.toFixed(2);}},{id:"w",label:"طول السطر الأقصى",min:25,max:120,value:110,fmt:function(v){return v+" حرفاً";}}],draw);
 var m=U.el("div","mock",null,el),note=U.el("div","note","",el);m.style.background="var(--surface)";
 function draw(){var b=ct.v("b"),lh=ct.v("lh"),w=ct.v("w"),sz=[b*Math.pow(rt,3),b*Math.pow(rt,2),b*rt,b];
  m.innerHTML='<div style="max-width:'+w+'ch"><div style="font-family:var(--head);font-weight:800;font-size:'+sz[0].toFixed(1)+'px;line-height:1.3">دليل تشغيل المحطة</div><div style="font-family:var(--head);font-weight:700;font-size:'+sz[1].toFixed(1)+'px;margin-top:8px;line-height:1.35">الفصل الأول: التشغيل اليومي</div><div style="font-weight:700;font-size:'+sz[2].toFixed(1)+'px;margin-top:6px">قبل البدء</div><p style="font-size:'+b+'px;line-height:'+lh+';margin:6px 0 0">تأكد من اتصال الهوائيات وسلامة الكبلات، ثم شغّل جهاز الاستقبال وانتظر حتى تستقر حرارته. افتح برنامج المراقبة وتحقق من أن أرضية الضجيج في مستواها المعتاد، فإن ارتفعت فجأة فابحث عن مصدر تداخل قريب قبل تسجيل أي إشارة. الحروف العربية لها نقاط وحركات فوق الحروف وتحتها، فهي تحتاج ارتفاع سطر أكبر قليلاً من اللاتينية.</p></div><p class="cap" style="font-family:var(--mono);direction:ltr;text-align:left;margin-top:10px">'+sz.map(function(s){return s.toFixed(1)+"px";}).join(" / ")+'</p>';
  var issues=[];if(lh<1.5)issues.push("الأسطر متلاصقة: النقاط العربية تتصادم. جرّب 1.6–1.9.");if(lh>2.1)issues.push("الأسطر متباعدة جداً: العين تضيع بين السطر والذي يليه.");if(w>85)issues.push("السطر طويل: العين تتعب في العودة لبدايته. الأفضل 45–75 حرفاً.");if(w<35)issues.push("السطر قصير جداً: كثرة الانتقال تقطع القراءة.");if(b<14)issues.push("النص صغير على الشاشة.");
  note.textContent=issues.length?issues.join(" "):"✓ مريح للقراءة.";U.emit("type",{b:b,lh:lh,w:w,ratio:rt,good:!issues.length});}
 draw();};

/* ===== grid ===== */
L.grid=function(el){U.lab(el,"مختبر: الشبكة والأعمدة والمسافات");
 var ct=U.controls(el,[{id:"c",label:"عدد الأعمدة",min:1,max:12,value:12},{id:"g",label:"الفاصل بين الأعمدة",min:0,max:48,step:4,value:24,fmt:function(v){return v+" px";}},{id:"m",label:"الهامش",min:0,max:64,step:8,value:32,fmt:function(v){return v+" px";}}],draw);
 var ck=U.checks(el,[{id:"show",label:"أظهر الشبكة",value:true},{id:"snap",label:"ثبّت المسافات على مضاعفات 8",value:true}],draw);
 var box=U.el("div",null,null,el);box.style.cssText="position:relative;border:1px solid var(--border);border-radius:12px;overflow:hidden;background:var(--surface);margin:10px 0";var note=U.el("div","note","",el);
 function draw(){var c=ct.v("c"),g=ct.v("g"),m=ct.v("m"),snap=ck.v("snap"),sp=snap?16:13;
  var cols="";for(var i=0;i<c;i++)cols+='<div style="background:rgba(255,80,80,.12);border-inline:1px solid rgba(255,80,80,.3)"></div>';
  var span=function(n){return "grid-column:span "+Math.min(n,c);};
  box.innerHTML=(ck.v("show")?'<div style="position:absolute;inset:0 '+m+'px;display:grid;grid-template-columns:repeat('+c+',1fr);gap:'+g+'px;pointer-events:none">'+cols+'</div>':'')+
   '<div style="position:relative;padding:'+sp+'px '+m+'px;display:grid;grid-template-columns:repeat('+c+',1fr);gap:'+g+'px">'+
   '<div style="'+span(12)+';background:var(--accent-bg);border-radius:10px;padding:'+sp+'px;font-weight:700">الشريط العلوي</div>'+
   '<div style="'+span(c>=12?8:c)+';background:var(--surface2);border-radius:10px;padding:'+sp+'px;min-height:110px">الشلال الرئيسي</div>'+
   '<div style="'+span(c>=12?4:c)+';background:var(--surface2);border-radius:10px;padding:'+sp+'px">قائمة الإشارات</div>'+
   [1,2,3].map(function(k){return '<div style="'+span(c>=12?4:c>=6?2:c)+';background:var(--surface2);border-radius:10px;padding:'+sp+'px">بطاقة '+k+'</div>';}).join("")+'</div>';
  note.textContent=c===12?"12 عموداً تقبل القسمة على 2 و 3 و 4 و 6: مرونة كبيرة في التقسيم.":c===1?"عمود واحد: مثالي للهاتف.":"جرّب 12 عموداً للحاسوب، 4 أو 6 للوح، وعموداً واحداً للهاتف.";
  U.emit("grid",{c:c,g:g,m:m,snap:snap});}
 draw();};

/* ===== UI problem finder ===== */
L.uifix=function(el){U.lab(el,"لعبة: ما المشكلة في هذه الواجهة؟");
 var R=[
  ['<div style="background:#fff;padding:14px;border-radius:10px;color:#bbb">تنبيه: درجة حرارة الجهاز 3 مرتفعة</div>',["النص باهت جداً على الأبيض","الخط كبير","لا يوجد أيقونة","الزوايا دائرية"],0,"تباين ضعيف: التنبيه الأهم صار الأصعب قراءة."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px">حذف كل التسجيلات؟<div style="margin-top:10px"><button type="button" style="font:inherit;padding:6px 14px">نعم</button> <button type="button" style="font:inherit;padding:6px 14px">لا</button></div></div>',["الأزرار متقاربة","«نعم» و«لا» لا يوضحان الفعل، والخطير غير مميز","السؤال طويل","لا يوجد عنوان"],1,"اكتب الفعل على الزر: «احذف 248 تسجيلاً» بلون تحذيري، و«إلغاء» بجانبه."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#2e7d32"></span> جهاز 1 &nbsp; <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#c62828"></span> جهاز 2 &nbsp; <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#2e7d32"></span> جهاز 3</div>',["النقاط صغيرة فقط","الحالة باللون وحده: من لا يميّز الأحمر من الأخضر لن يعرف","ترتيب الأجهزة","الخط"],1,"أضف نصاً أو شكلاً: «✓ متصل» و«✕ منقطع». حوالي 8% من الرجال لديهم صعوبة في تمييز الألوان."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px"><input placeholder="التردد بالميغاهرتز" style="font:inherit;padding:6px;width:60%"><br><br><input placeholder="العرض" style="font:inherit;padding:6px;width:60%"></div>',["الحقول عريضة","النص الإرشادي داخل الحقل بدل عنوان ثابت: يختفي عند الكتابة","لا يوجد زر","الخلفية رمادية"],1,"ضع عنواناً ثابتاً فوق كل حقل؛ النص الإرشادي يختفي فيضيع المستخدم."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px;font-size:11px">المحطة <span style="font-size:22px">3</span> <b style="font-size:17px">تعمل</b> <i style="font-size:13px">منذ</i> <span style="font-size:19px;font-family:serif">4 ساعات</span></div>',["فوضى أحجام وأنواع خطوط بلا تدرّج منطقي","لا يوجد لون","النص قصير","الرقم 3"],0,"حدد 3–4 أحجام فقط من مقياس ثابت، وخطاً واحداً أو اثنين."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px">الإعدادات <span style="float:left"><button type="button" style="font-size:9px;padding:0 3px">✎</button><button type="button" style="font-size:9px;padding:0 3px">✕</button></span></div>',["العنوان قصير","أهداف اللمس صغيرة جداً ومتلاصقة","الأيقونات واضحة","الخلفية"],1,"اجعل مساحة اللمس 44 px على الأقل، وباعد بين «تعديل» و«حذف»."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px"><div>الاسم <input style="font:inherit;width:40%"></div><div style="margin-top:8px">المنفذ <input value="99999" style="font:inherit;width:40%"></div><div style="margin-top:30px;color:#e53935;font-size:12px">خطأ في الإدخال</div></div>',["الحقول كثيرة","رسالة الخطأ بعيدة وغامضة: أي حقل؟ ولماذا؟","اللون الأحمر","لا يوجد عنوان"],1,"ضع الخطأ تحت الحقل مباشرة واشرح الحل: «المنفذ بين 1 و 65535»."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px"><button type="button" style="font:inherit;background:#1976d2;color:#fff;border:0;padding:8px 14px;border-radius:8px">حفظ</button> <button type="button" style="font:inherit;background:#1976d2;color:#fff;border:0;padding:8px 14px;border-radius:8px">إلغاء</button> <button type="button" style="font:inherit;background:#1976d2;color:#fff;border:0;padding:8px 14px;border-radius:8px">حذف الجهاز</button></div>',["كل الأزرار متساوية: لا إجراء رئيسي ولا تمييز للخطير","الأزرار ملونة","النص عربي","الزوايا"],0,"زر رئيسي واحد بارز، والبقية ثانوية، والحذف بلون تحذيري ومنفصل."]];
 var order=R.map(function(x,i){return i;}).sort(function(){return Math.random()-.5;}),k=0,right=0,rounds=0;
 var m=U.el("div","mock",null,el),ops=U.el("div","seg",null,el),st=U.el("div","note","",el),nx=U.el("button","btn","التالي",null);nx.type="button";
 function show(){var r=R[order[k%R.length]],done=false;m.innerHTML=r[0];ops.innerHTML="";st.textContent="";r[1].forEach(function(o,i){var b=U.el("button",null,o,ops);b.type="button";b.onclick=function(){if(done)return;done=true;rounds++;if(i===r[2]){right++;b.classList.add("on");}st.innerHTML=(i===r[2]?"✓ صحيح. ":"✗ المشكلة: <b>"+r[1][r[2]]+"</b>. ")+r[3]+" — "+right+"/"+rounds+" ";st.appendChild(nx);U.emit("uifix",{right:right,rounds:rounds});};});}
 nx.onclick=function(){k++;show();};show();};
})();
