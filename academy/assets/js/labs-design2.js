(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function hsl(h,s,l){return "hsl("+Math.round(h)+","+Math.round(s)+"%,"+Math.round(l)+"%)";}
function hsl2rgb(h,s,l){s/=100;l/=100;var k=function(n){return (n+h/30)%12;},a=s*Math.min(l,1-l),f=function(n){return l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));};return [f(0)*255,f(8)*255,f(4)*255];}
function lum(rgb){var c=rgb.map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}
function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
function hex(rgb){return "#"+rgb.map(function(v){return ("0"+Math.round(v).toString(16)).slice(-2);}).join("");}

/* ================= mini widget art ================= */
function art(kind,col,dark){var fg=dark?"#e2e8f0":"#1e293b",mu=dark?"#475569":"#cbd5e1",c=col||"#3b82f6",g='';
 if(kind==="kpi")g='<text x="10" y="44" font-size="30" font-weight="700" fill="'+c+'">98%</text><text x="10" y="64" font-size="11" fill="'+mu+'">▲ 2% عن الأمس</text>';
 if(kind==="line")g='<polyline points="0,70 30,55 60,62 90,40 120,48 150,25 180,32 210,18 240,26 270,12 300,20" fill="none" stroke="'+c+'" stroke-width="3"/><line x1="0" y1="80" x2="300" y2="80" stroke="'+mu+'"/>';
 if(kind==="bar")g=[40,65,30,80,55,70].map(function(v,i){return '<rect x="'+(i*48+8)+'" y="'+(85-v)+'" width="30" height="'+v+'" rx="3" fill="'+c+'" fill-opacity="'+(0.5+i*0.08)+'"/>';}).join("");
 if(kind==="gauge")g='<path d="M30 80 A60 60 0 0 1 150 80" fill="none" stroke="'+mu+'" stroke-width="12"/><path d="M30 80 A60 60 0 0 1 128 38" fill="none" stroke="'+c+'" stroke-width="12"/><text x="90" y="78" font-size="18" font-weight="700" text-anchor="middle" fill="'+fg+'">72°</text>';
 if(kind==="map")g='<path d="M20 30 Q80 5 140 30 T260 25 L280 80 Q200 95 120 85 T20 80 z" fill="'+mu+'" fill-opacity=".5"/>'+[[60,45],[130,55],[200,40],[240,70]].map(function(p,i){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6" fill="'+(i===2?"#ef4444":"#22c55e")+'"/>';}).join("");
 if(kind==="table")g=[0,1,2,3].map(function(i){return '<rect x="0" y="'+(i*20+6)+'" width="300" height="18" fill="'+(i?"transparent":mu)+'" fill-opacity=".4"/><text x="290" y="'+(i*20+19)+'" font-size="10" text-anchor="end" fill="'+fg+'">'+["الصندوق","SDR-1","SDR-2","SDR-3"][i]+'</text><text x="150" y="'+(i*20+19)+'" font-size="10" fill="'+fg+'">'+["الحالة","يعمل","يعمل","متوقف"][i]+'</text>';}).join("");
 if(kind==="alerts")g=[["#ef4444","حرارة SDR-3 مرتفعة"],["#f59e0b","فقد اتصال مؤقت"],["#64748b","تحديث مكتمل"]].map(function(a,i){return '<circle cx="290" cy="'+(i*24+16)+'" r="5" fill="'+a[0]+'"/><text x="278" y="'+(i*24+20)+'" font-size="11" text-anchor="end" fill="'+fg+'">'+a[1]+'</text>';}).join("");
 if(kind==="pie")g='<circle cx="80" cy="48" r="36" fill="'+c+'"/><path d="M80 48 L80 12 A36 36 0 0 1 112 64 z" fill="'+mu+'"/>';
 if(kind==="wf"){for(var y=0;y<9;y++)for(var x=0;x<30;x++){var v=Math.random()*0.3+(Math.abs(x-9)<2?0.6:0)+(Math.abs(x-21)<1&&y%3?0.7:0);g+='<rect x="'+x*10+'" y="'+y*10+'" width="10" height="10" fill="'+hsl(240-Math.min(1,v)*200,90,Math.min(1,v)*50+5)+'"/>';}}
 return '<svg viewBox="0 0 300 90" preserveAspectRatio="none">'+g+'</svg>';}

/* ================= dashboard workshop ================= */
var WK={kpi:["🔢","رقم رئيسي",3,1],line:["📈","خط زمني",6,2],bar:["📊","أعمدة",4,2],gauge:["⏲","عدّاد",3,2],map:["🗺","خريطة المحطات",6,3],table:["📋","جدول",6,2],alerts:["🚨","التنبيهات",4,2],pie:["🥧","دائرة نسب",4,2],wf:["🌈","شلال الطيف",8,3]};
var DCOL={accent:"#3b82f6",teal:"#14b8a6",violet:"#8b5cf6",green:"#22c55e",amber:"#f59e0b",red:"#ef4444",gray:"#64748b"};
L.dashbuild=function(el){U.lab(el,"ورشة لوحة المراقبة: صمّم لوحة محطة استقبال");el.classList.add("dbw");
 var items=[],sel=null,dark=true,uid=0,ROWS=8;
 var intro=U.el("div","box idea","<p>المهمة: لوحة يفهمها الفني في 5 ثوانٍ: هل كل شيء بخير؟ وإن لا، أين المشكلة؟ أضف عناصر، رتّبها، سمّها، ثم اضغط «قيّم لوحتي».</p>",el);
 var pal=U.el("div","seg",null,el);Object.keys(WK).forEach(function(k){var b=U.el("button",null,WK[k][0]+" "+WK[k][1],pal);b.type="button";b.onclick=function(){addW(k);};});
 var bar=U.el("div","seg",null,el),tg=U.el("button","btn","🌙 / ☀ الوضع",bar),clr=U.el("button","btn","🗑 مسح",bar),ex=U.el("button","btn","✨ مثال جيد",bar),ev=U.el("button","btn primary","⭐ قيّم لوحتي",bar);[tg,clr,ex,ev].forEach(function(b){b.type="button";});
 var stage=U.el("div","dbstage",null,el),ed=U.el("div","dbedit",null,el),res=U.el("div",null,null,el);
 tg.onclick=function(){dark=!dark;draw();};clr.onclick=function(){items=[];sel=null;draw();};
 ex.onclick=function(){items=[];[["kpi",9,0,3,1,"الصناديق العاملة","green"],["kpi",6,0,3,1,"الإشارات اليوم","accent"],["kpi",3,0,3,1,"متوسط الحرارة","accent"],["kpi",0,0,3,1,"التنبيهات المفتوحة","red"],["alerts",8,1,4,3,"التنبيهات","red"],["wf",0,1,8,3,"الطيف الحي 430–440 MHz","accent"],["map",6,4,6,3,"حالة المحطات","gray"],["line",0,4,6,3,"الإشارات المكتشفة بالساعة","accent"]].forEach(function(a){items.push({id:++uid,k:a[0],x:a[1],y:a[2],w:a[3],h:a[4],t:a[5],c:a[6]});});sel=null;draw();};
 function free(x,y,w,h,ign){if(x<0||y<0||x+w>12||y+h>ROWS)return false;return !items.some(function(o){return o!==ign&&x<o.x+o.w&&x+w>o.x&&y<o.y+o.h&&y+h>o.y;});}
 function addW(k){var d=WK[k];for(var y=0;y<ROWS;y++)for(var x=12-d[2];x>=0;x--)if(free(x,y,d[2],d[3])){var it={id:++uid,k:k,x:x,y:y,w:d[2],h:d[3],t:d[1],c:k==="alerts"?"red":"accent"};items.push(it);sel=it;draw();return;}U.el("div","wn","لا مكان: صغّر عنصراً أو احذفه.",res);}
 function draw(){stage.className="dbstage"+(dark?" dark":"");stage.innerHTML="";stage.style.gridTemplateRows="repeat("+ROWS+",64px)";
  items.forEach(function(it){var d=U.el("div","dbw-it"+(sel===it?" sel":""),null,stage);d.style.gridColumn=(it.x+1)+" / span "+it.w;d.style.gridRow=(it.y+1)+" / span "+it.h;
   d.innerHTML='<div class="dbt"></div><div class="dba">'+(it.k==="kpi"?'<div class="dbkpi" style="color:'+DCOL[it.c]+'">'+(/حرار/.test(it.t)?"41°":/تنبيه|إنذار/.test(it.t)?"2":/صندوق|صناديق|جهاز|أجهزة/.test(it.t)?"4 / 5":/جهد|بطارية/.test(it.t)?"12.6 V":"1,284")+'</div>':art(it.k,DCOL[it.c],dark))+'</div>';d.querySelector(".dbt").textContent=it.t||"(بلا عنوان)";if(!it.t)d.querySelector(".dbt").style.opacity=".4";d.onclick=function(){sel=it;draw();};});
  if(!items.length)U.el("div","dbempty","اللوحة فارغة: أضف عناصر من الأعلى، أو جرّب «مثال جيد».",stage);
  ed.innerHTML="";if(!sel)return;var it=sel;
  var r=U.el("div","seg",null,ed);U.el("b",null,WK[it.k][0]+" "+WK[it.k][1]+":",r);
  [["→","x",-1],["←","x",1],["↑","y",-1],["↓","y",1]].forEach(function(m){var b=U.el("button","btn",m[0],r);b.type="button";b.onclick=function(){var nx=it.x+(m[1]==="x"?m[2]:0),ny=it.y+(m[1]==="y"?m[2]:0);if(free(nx,ny,it.w,it.h,it)){it.x=nx;it.y=ny;draw();}};});
  [["عرض −","w",-1],["عرض +","w",1],["ارتفاع −","h",-1],["ارتفاع +","h",1]].forEach(function(m){var b=U.el("button","btn",m[0],r);b.type="button";b.onclick=function(){var nw=it.w+(m[1]==="w"?m[2]:0),nh=it.h+(m[1]==="h"?m[2]:0);if(nw<2||nh<1)return;var nx=m[1]==="w"&&m[2]>0&&!free(it.x,it.y,nw,nh,it)?it.x-1:it.x;if(free(nx,it.y,nw,nh,it)){it.x=nx;it.w=nw;it.h=nh;draw();}};});
  var del=U.el("button","btn","🗑",r);del.type="button";del.onclick=function(){items=items.filter(function(o){return o!==it;});sel=null;draw();};
  var r2=U.el("div","seg",null,ed);U.el("span",null,"العنوان:",r2);var ti=document.createElement("input");ti.value=it.t;ti.className="dbin";ti.oninput=function(){it.t=ti.value;var t=stage.querySelector(".dbw-it.sel .dbt");if(t){t.textContent=it.t||"(بلا عنوان)";}};r2.appendChild(ti);
  U.el("span",null,"اللون:",r2);Object.keys(DCOL).forEach(function(k){var b=U.el("button","dbsw"+(it.c===k?" on":""),"",r2);b.type="button";b.style.background=DCOL[k];b.title=k;b.onclick=function(){it.c=k;draw();};});}
 ev.onclick=function(){res.innerHTML="";var F=[],score=100,n=items.length,pen=function(p,t){score-=p;F.push([false,t]);},ok=function(t){F.push([true,t]);};
  if(n<4)pen(20,"عناصر قليلة ("+n+"): الفني يحتاج على الأقل الحالة العامة، التنبيهات، والطيف.");else if(n>10)pen(15,"عناصر كثيرة ("+n+"): العين تتوه. احذف ما لا يغيّر قراراً.");else ok("عدد العناصر مناسب ("+n+").");
  var kpis=items.filter(function(i){return i.k==="kpi";});if(!kpis.length)pen(15,"لا توجد أرقام رئيسية: ابدأ بـ 3–4 أرقام تلخص الوضع.");else if(kpis.some(function(i){return i.y>0;}))pen(10,"الأرقام الرئيسية ليست كلها في الصف الأول: مكانها الأعلى، حيث تبدأ العين.");else ok("الأرقام الرئيسية في الأعلى.");
  var al=items.filter(function(i){return i.k==="alerts";})[0];if(!al)pen(15,"لا مكان للتنبيهات: أهم شيء للفني.");else if(al.y>2||al.x<6)pen(8,"التنبيهات بعيدة عن البداية: في الواجهة العربية العين تبدأ من أعلى اليمين.");else ok("التنبيهات في مكان بارز.");
  var badRed=items.filter(function(i){return i.c==="red"&&i.k!=="alerts"&&i.k!=="kpi";});if(badRed.length)pen(10,"الأحمر مستعمل لزينة ("+badRed.map(function(i){return i.t||WK[i.k][1];}).join("، ")+"): اجعله للخطر فقط وإلا فقد معناه.");else ok("الأحمر محجوز للخطر.");
  var cols={};items.forEach(function(i){if(i.c!=="red"&&i.c!=="gray")cols[i.c]=1;});if(Object.keys(cols).length>2)pen(8,"ألوان كثيرة ("+Object.keys(cols).length+"): لون رئيسي واحد ومحايد يكفيان.");else if(n)ok("ألوان قليلة ومتسقة.");
  if(items.filter(function(i){return i.k==="pie";}).length>1)pen(6,"أكثر من دائرة نسب: صعبة المقارنة، استعمل أعمدة.");if(items.filter(function(i){return i.k==="gauge";}).length>2)pen(6,"عدادات كثيرة تأخذ مساحة وتعطي رقماً واحداً.");
  var noT=items.filter(function(i){return !i.t||!i.t.trim();});if(noT.length)pen(8,noT.length+" عنصر بلا عنوان: كل رسم يحتاج عنواناً يقول ماذا يعرض.");else if(n)ok("كل عنصر له عنوان.");
  var wf=items.filter(function(i){return i.k==="wf";})[0];if(!wf)pen(6,"لوحة محطة استقبال بلا طيف حي؟ أضف شلال الطيف.");else if(wf.w<6)pen(6,"الشلال صغير جداً: يحتاج عرضاً لتمييز الإشارات.");else ok("الطيف الحي واضح.");
  var rows={};items.forEach(function(i){for(var y=i.y;y<i.y+i.h;y++)rows[y]=(rows[y]||0)+i.w;});var maxY=items.reduce(function(m,i){return Math.max(m,i.y+i.h);},0),gaps=0;for(var y=0;y<maxY;y++)if((rows[y]||0)<12)gaps++;if(gaps>1)pen(Math.min(10,gaps*3),"فراغات في "+gaps+" صفوف: املأ العرض أو وسّع العناصر لتصطف الحواف.");else if(n)ok("الحواف مصطفة والمساحة مستغلة.");
  score=Math.max(0,score);var h=U.el("div","dbscore",null,res);h.innerHTML='<b>'+score+'</b><span>/ 100</span><p></p>';h.querySelector("p").textContent=score>=90?"لوحة احترافية! 🎉":score>=70?"جيدة، بقي تحسينات قليلة.":"تحتاج عملاً: اقرأ الملاحظات.";h.style.borderColor=score>=90?"var(--ok)":score>=70?"var(--warn)":"var(--bad)";
  var lst=U.el("div","cprob",null,res);F.forEach(function(f){U.el("div",f[0]?"ok":"er",null,lst).textContent=(f[0]?"✓ ":"✗ ")+f[1];});U.emit("dashbuild",{score:score,n:n,dark:dark});};
 draw();U.emit("dashbuild",{score:0,n:0});};

/* ================= spot the flaw ================= */
var SCREENS=[
 {t:"شاشة تسجيل الدخول",draw:function(){return '<rect width="600" height="400" fill="#f8fafc"/><text x="300" y="50" font-size="22" text-anchor="middle" fill="#0f172a" font-weight="700">نظام الاستقبال</text>'+
  '<rect x="170" y="80" width="260" height="38" rx="6" fill="#fff" stroke="#e2e8f0"/><text x="420" y="104" font-size="13" text-anchor="end" fill="#e2e8f0">اسم المستخدم</text>'+
  '<rect x="185" y="130" width="260" height="38" rx="6" fill="#fff" stroke="#e2e8f0"/><text x="435" y="154" font-size="13" text-anchor="end" fill="#e2e8f0">كلمة السر</text>'+
  '<rect x="170" y="190" width="125" height="40" rx="6" fill="#dc2626"/><text x="232" y="215" font-size="14" text-anchor="middle" fill="#fff">دخول</text><rect x="305" y="190" width="125" height="40" rx="6" fill="#2563eb"/><text x="367" y="215" font-size="14" text-anchor="middle" fill="#fff">إنشاء حساب</text>'+
  '<text x="300" y="258" font-size="8" text-anchor="middle" fill="#94a3b8">نسيت كلمة السر؟ اضغط هنا لاستعادتها عبر البريد الإلكتروني المسجّل</text>'+
  '<text x="300" y="300" font-size="13" text-anchor="middle" fill="#16a34a">⚠ خطأ: كلمة السر غير صحيحة</text>';},
  flaws:[[170,80,260,90,"لا توجد تسميات فوق الحقول، والنص الإرشادي باهت جداً ويختفي عند الكتابة. ضع تسمية دائمة فوق كل حقل."],[180,125,270,50,"الحقل الثاني غير مصطف مع الأول (منزاح 15 بكسل). المحاذاة تعطي إحساس الإتقان."],[165,185,135,50,"زر «دخول» أحمر: الأحمر يعني خطراً أو حذفاً. الزر الأساسي بلون العلامة."],[160,182,280,55,"زران بنفس الوزن البصري: المستخدم لا يعرف الأساسي. اجعل «إنشاء حساب» رابطاً ثانوياً."],[120,248,360,16,"نص صغير جداً (8) وباهت: غير مقروء. الحد الأدنى 13–14."],[200,285,200,24,"رسالة الخطأ بالأخضر! الأخضر يعني نجاحاً. الخطأ بالأحمر مع أيقونة."]]},
 {t:"لوحة مراقبة الحرارة",draw:function(){var g='<rect width="600" height="400" fill="#0f172a"/><text x="580" y="34" font-size="18" text-anchor="end" fill="#e2e8f0" font-weight="700">لوحة الأجهزة</text>';
  g+='<rect x="380" y="55" width="200" height="80" rx="8" fill="#1e293b"/><text x="570" y="80" font-size="11" text-anchor="end" fill="#94a3b8">حرارة SDR-1</text><text x="570" y="118" font-size="26" text-anchor="end" fill="#e2e8f0">47.38261 °C</text>';
  g+='<rect x="170" y="55" width="200" height="80" rx="8" fill="#1e293b"/><text x="360" y="80" font-size="11" text-anchor="end" fill="#94a3b8">حالة SDR-2</text><circle cx="200" cy="105" r="12" fill="#22c55e"/><text x="360" y="112" font-size="16" text-anchor="end" fill="#e2e8f0">معطّل</text>';
  g+='<rect x="20" y="55" width="140" height="80" rx="8" fill="#1e293b"/><ellipse cx="90" cy="105" rx="48" ry="18" fill="#f59e0b"/><path d="M90 105 L138 105 A48 18 0 0 1 60 121 z" fill="#ec4899"/><ellipse cx="90" cy="98" rx="48" ry="18" fill="#a855f7"/><path d="M90 98 L42 98 A48 18 0 0 1 90 80 z" fill="#22d3ee"/>';
  g+='<rect x="20" y="150" width="560" height="230" rx="8" fill="#1e293b"/>';var cs=["#ef4444","#f97316","#eab308","#22c55e","#06b6d4","#3b82f6","#8b5cf6","#ec4899"];cs.forEach(function(c,i){var pts=[];for(var x=0;x<=10;x++)pts.push((50+x*50)+","+(330-Math.sin(x*0.7+i)*40-i*15));g+='<polyline points="'+pts.join(" ")+'" fill="none" stroke="'+c+'" stroke-width="2"/>';});
  return g;},
  flaws:[[380,95,200,35,"أرقام عشرية كثيرة: 47.38261 لا تفيد أحداً. يكفي 47.4 °C."],[180,88,40,35,"ضوء أخضر بجانب كلمة «معطّل»: تناقض يربك الفني. اللون يجب أن يطابق الحالة."],[20,55,140,80,"دائرة نسب ثلاثية الأبعاد بلا عنوان ولا تسميات: البعد الثالث يشوّه النسب."],[20,150,560,230,"ثمانية خطوط بألوان قوس قزح بلا مفتاح: مستحيل التتبع. ظلّل المهم، واجعل الباقي رمادياً، وضع التسمية على الخط."],[20,300,40,80,"المخطط بلا محاور ولا وحدات: ماذا يقيس؟ ومتى؟"]]},
 {t:"إعدادات تطبيق الموبايل",draw:function(){var g='<rect width="600" height="400" fill="#e2e8f0"/><rect x="180" y="10" width="240" height="380" rx="24" fill="#fff" stroke="#94a3b8"/>';
  g+='<text x="400" y="50" font-size="16" text-anchor="end" fill="#0f172a" font-weight="700">الإعدادات</text>';
  var rows=[["الإشعارات","🔔"],["Dark mode","☾"],["اللغة","🌐"],["الحساب","⚙"]];rows.forEach(function(r,i){var y=80+i*50;g+='<text x="'+(i===1?200:395)+'" y="'+(y+20)+'" font-size="14" text-anchor="'+(i===1?"start":"end")+'" fill="#0f172a">'+r[0]+'</text><text x="210" y="'+(y+20)+'" font-size="'+(i===2?20:12)+'" fill="#475569">'+r[1]+'</text><line x1="195" y1="'+(y+34)+'" x2="405" y2="'+(y+34)+'" stroke="#e2e8f0"/>';});
  g+='<rect x="372" y="85" width="12" height="8" rx="4" fill="#22c55e"/>';
  g+='<text x="300" y="320" font-size="12" text-anchor="middle" fill="#2563eb">حذف الحساب نهائياً</text><rect x="210" y="335" width="180" height="36" rx="8" fill="#2563eb"/><text x="300" y="358" font-size="13" text-anchor="middle" fill="#fff">حفظ</text>';return g;},
  flaws:[[365,78,30,22,"مفتاح التشغيل صغير جداً (12 بكسل): الإصبع يحتاج 44 بكسل على الأقل."],[190,128,200,30,"نص إنجليزي ومحاذاة لليسار وسط واجهة عربية: كسر للاتساق. ترجم، وحاذِ لليمين."],[200,175,30,30,"أيقونات بأحجام وأساليب مختلفة (إيموجي، رموز): اختر مجموعة أيقونات واحدة."],[230,305,140,22,"«حذف الحساب نهائياً» بنفس لون الروابط العادية وقرب زر الحفظ: فعل خطير يحتاج تمييزاً بالأحمر وتأكيداً."],[180,10,90,50,"لا زر رجوع: المستخدم عالق في الشاشة."]]}];
L.flaw=function(el){U.lab(el,"لعبة: اكتشف أخطاء التصميم");var si=0,found={},miss=0,total=0;
 var seg=U.seg(el,SCREENS.map(function(s,i){return [String(i),s.t];}),"0",function(v){si=+v;draw();},"scr");
 var info=U.el("div","note","",el),box=U.el("div","flawbox",null,el),out=U.el("div","cprob",null,el),row=U.el("div","seg",null,el),rv=U.el("button","btn","👁 أظهر الإجابات",row);rv.type="button";
 SCREENS.forEach(function(s){total+=s.flaws.length;});
 rv.onclick=function(){SCREENS[si].flaws.forEach(function(f,i){found[si+":"+i]=found[si+":"+i]||"shown";});draw();};
 function draw(){var s=SCREENS[si],g='<svg viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg">'+s.draw();
  s.flaws.forEach(function(f,i){var k=si+":"+i;if(found[k])g+='<rect x="'+f[0]+'" y="'+f[1]+'" width="'+f[2]+'" height="'+f[3]+'" rx="6" fill="none" stroke="'+(found[k]===true?"#22c55e":"#f59e0b")+'" stroke-width="3" stroke-dasharray="6 3"/><circle cx="'+(f[0]+f[2])+'" cy="'+f[1]+'" r="11" fill="'+(found[k]===true?"#22c55e":"#f59e0b")+'"/><text x="'+(f[0]+f[2])+'" y="'+(f[1]+4)+'" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">'+(i+1)+'</text>';});
  box.innerHTML=g+'</svg>';var svg=box.querySelector("svg");
  svg.onclick=function(e){var r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*600,y=(e.clientY-r.top)/r.height*400,hit=-1;
   s.flaws.forEach(function(f,i){if(hit<0&&!found[si+":"+i]&&x>=f[0]&&x<=f[0]+f[2]&&y>=f[1]&&y<=f[1]+f[3])hit=i;});
   if(hit>=0){found[si+":"+hit]=true;draw();}else{miss++;info.textContent="ليس خطأً واضحاً هنا. ابحث أكثر 🔍";info.style.color="var(--warn)";setTimeout(function(){upd();},1200);}};
  out.innerHTML="";s.flaws.forEach(function(f,i){var k=si+":"+i;if(found[k])U.el("div",found[k]===true?"ok":"wn",null,out).textContent=(i+1)+". "+f[4];});upd();}
 function upd(){var s=SCREENS[si],n=s.flaws.filter(function(f,i){return found[si+":"+i]===true;}).length,all=Object.keys(found).filter(function(k){return found[k]===true;}).length;info.style.color="";info.textContent="اضغط على أي مكان تراه خطأً. وجدت "+n+" من "+s.flaws.length+" في هذه الشاشة · المجموع "+all+" من "+total;U.emit("flaw",{found:all,total:total,miss:miss});}
 draw();};

/* ================= brand / design system generator ================= */
L.brand=function(el){U.lab(el,"مولّد الهوية البصرية");var st={h:212,mood:"calm",r:12,font:"sys",dark:false,name:"محطة الاستقبال"};
 var c=U.controls(el,[{id:"h",label:"اللون الأساسي (الدرجة)",min:0,max:359,value:st.h,fmt:function(v){return v+"°";}},{id:"r",label:"استدارة الزوايا",min:0,max:24,value:st.r,fmt:function(v){return v+" px";}}],function(){st.h=c.v("h");st.r=c.v("r");draw();});
 var r1=U.el("div","seg",null,el);U.el("span",null,"الطابع:",r1);U.seg(r1,[["calm","هادئ ومهني"],["vivid","حيوي"],["formal","رسمي وقور"],["tech","تقني"]],"calm",function(v){st.mood=v;draw();},"mood");
 var r2=U.el("div","seg",null,el);U.el("span",null,"الخط:",r2);U.seg(r2,[["sys","خط النظام"],["kufi","كوفي هندسي"],["naskh","نسخ كلاسيكي"]],"sys",function(v){st.font=v;draw();},"font");
 var r3=U.el("div","seg",null,el);U.seg(r3,[["l","☀ فاتح"],["d","🌙 داكن"]],"l",function(v){st.dark=v==="d";draw();},"theme");U.el("span",null,"الاسم:",r3);var ni=document.createElement("input");ni.className="dbin";ni.value=st.name;ni.oninput=function(){st.name=ni.value;draw();};r3.appendChild(ni);
 var sw=U.el("div","bswatch",null,el),prev=U.el("div","bprev",null,el),chk=U.el("div","cprob",null,el),code=U.el("div","code",null,el),cp=U.el("button","btn","📋 انسخ متغيرات CSS",el);cp.type="button";
 cp.onclick=function(){try{navigator.clipboard.writeText(code.textContent);cp.textContent="✓ نُسخت";}catch(e){cp.textContent="انسخها يدوياً من الصندوق";}setTimeout(function(){cp.textContent="📋 انسخ متغيرات CSS";},1500);};
 function draw(){var S={calm:58,vivid:88,formal:42,tech:72}[st.mood],h=st.h,acc=(h+{calm:30,vivid:160,formal:20,tech:180}[st.mood])%360,
  scale=[95,88,78,66,55,46,38,30,22].map(function(l,i){return hsl(h,S*(i<2?0.6:1),l);}),p=scale[5],bg=st.dark?hsl(h,18,9):hsl(h,25,98),sf=st.dark?hsl(h,16,14):"#ffffff",tx=st.dark?hsl(h,15,92):hsl(h,25,12),mu=st.dark?hsl(h,10,65):hsl(h,10,42),bd=st.dark?hsl(h,14,24):hsl(h,18,88),
  ff=st.font==="kufi"?"'Noto Kufi Arabic','Cairo','Tajawal',sans-serif":st.font==="naskh"?"'Noto Naskh Arabic','Amiri','Times New Roman',serif":"system-ui,'Segoe UI',Tahoma,sans-serif";
  sw.innerHTML=scale.map(function(c,i){return '<div style="background:'+c+'"><span style="color:'+(i<4?"#111":"#fff")+'">'+((i+1)*100)+'</span></div>';}).join("")+'<div style="background:'+hsl(acc,S,50)+'"><span style="color:#fff">مُكمّل</span></div>';
  var R=st.r+"px";prev.style.cssText="background:"+bg+";color:"+tx+";font-family:"+ff+";border-radius:"+(st.r+6)+"px;border:1px solid "+bd;
  prev.innerHTML='<div class="bph" style="background:'+p+'"><b></b><span>لوحة · تقارير · إعدادات</span></div><div class="bpb"><div class="bpc" style="background:'+sf+';border:1px solid '+bd+';border-radius:'+R+'"><small style="color:'+mu+'">الإشارات اليوم</small><div class="bpn" style="color:'+p+'">1,284</div><div class="bpbars">'+[50,80,40,95,60,75,30].map(function(v,i){return '<i style="height:'+v+'%;background:'+(i===3?hsl(acc,S,50):scale[st.dark?4:3])+';border-radius:'+Math.min(st.r,6)+'px '+Math.min(st.r,6)+'px 0 0"></i>';}).join("")+'</div></div>'+
   '<div class="bpc" style="background:'+sf+';border:1px solid '+bd+';border-radius:'+R+'"><b>تنبيه جديد</b><p style="color:'+mu+'">إشارة غير معروفة على 433.92 MHz منذ 3 دقائق.</p><div class="bpbtn"><button style="background:'+p+';border-radius:'+R+'">فتح التفاصيل</button><button style="background:transparent;color:'+p+';border:1.5px solid '+p+';border-radius:'+R+'">تجاهل</button></div><div class="bpchips"><span style="background:'+hsl(142,60,st.dark?20:90)+';color:'+hsl(142,60,st.dark?75:25)+';border-radius:99px">يعمل</span><span style="background:'+hsl(38,90,st.dark?20:90)+';color:'+hsl(38,80,st.dark?75:28)+';border-radius:99px">تحذير</span><span style="background:'+hsl(0,80,st.dark?20:93)+';color:'+hsl(0,70,st.dark?78:35)+';border-radius:99px">متوقف</span></div></div></div>';
  prev.querySelector(".bph b").textContent=st.name||"الاسم";
  var cw=ratio([255,255,255],hsl2rgb(h,S,46)),ct=ratio(hsl2rgb(h,st.dark?15:25,st.dark?92:12),hsl2rgb(h,st.dark?18:25,st.dark?9:98)),cm=ratio(hsl2rgb(h,10,st.dark?65:42),hsl2rgb(h,st.dark?18:25,st.dark?9:98));
  chk.innerHTML="";[[cw,"نص أبيض على اللون الأساسي (الأزرار)",4.5],[ct,"النص على الخلفية",7],[cm,"النص الثانوي على الخلفية",4.5]].forEach(function(x){U.el("div",x[0]>=x[2]?"ok":"er",null,chk).textContent=(x[0]>=x[2]?"✓ ":"✗ ")+x[1]+": "+x[0].toFixed(1)+":1 "+(x[0]>=x[2]?"":"(المطلوب "+x[2]+":1 على الأقل. غيّر الدرجة أو الطابع)");});
  code.textContent=":root {\n"+scale.map(function(c,i){var rgb=hsl2rgb(h,S*(i<2?0.6:1),[95,88,78,66,55,46,38,30,22][i]);return "  --primary-"+((i+1)*100)+": "+hex(rgb)+";";}).join("\n")+"\n  --accent: "+hex(hsl2rgb(acc,S,50))+";\n  --bg: "+hex(st.dark?hsl2rgb(h,18,9):hsl2rgb(h,25,98))+";\n  --text: "+hex(st.dark?hsl2rgb(h,15,92):hsl2rgb(h,25,12))+";\n  --radius: "+st.r+"px;\n  --font: "+ff+";\n}";
  U.emit("brand",{h:h,mood:st.mood,dark:st.dark,ok:cw>=4.5&&ct>=7&&cm>=4.5,r:st.r});}
 draw();};

/* ================= colour-vision simulator ================= */
var CVD={none:[1,0,0,0,1,0,0,0,1],prot:[0.567,0.433,0,0.558,0.442,0,0,0.242,0.758],deut:[0.625,0.375,0,0.7,0.3,0,0,0.3,0.7],trit:[0.95,0.05,0,0,0.433,0.567,0,0.475,0.525],achro:[0.299,0.587,0.114,0.299,0.587,0.114,0.299,0.587,0.114]};
L.cvd=function(el){U.lab(el,"محاكي عمى الألوان: كيف يرى زميلك لوحتك؟");var mode="none",fix=false,seen={};
 U.seg(el,[["none","رؤية عادية"],["deut","ضعف الأخضر (الأشيع)"],["prot","ضعف الأحمر"],["trit","ضعف الأزرق"],["achro","بلا ألوان"]],"none",function(v){mode=v;draw();},"m");
 var r=U.el("div","seg",null,el);U.seg(r,[["bad","التصميم الأصلي"],["good","التصميم المُحسَّن"]],"bad",function(v){fix=v==="good";draw();},"f");
 var box=U.el("div","cvdbox",null,el),note=U.el("div","box idea",null,el);
 function draw(){seen[mode+(fix?"+":"")]=1;var m=CVD[mode],mat=m.slice(0,3).join(" ")+" 0 0 "+m.slice(3,6).join(" ")+" 0 0 "+m.slice(6,9).join(" ")+" 0 0 0 0 0 1 0";
  var G=fix?"#2563eb":"#22c55e",R=fix?"#f97316":"#ef4444",g='<svg viewBox="0 0 600 300" xmlns="http://www.w3.org/2000/svg"><defs><filter id="cvdf"><feColorMatrix type="matrix" values="'+mat+'"/></filter></defs><g filter="url(#cvdf)"><rect width="600" height="300" fill="#0f172a"/>';
  ["SDR-1","SDR-2","SDR-3","SDR-4"].forEach(function(n,i){var bad=i===2,x=470-i*150;g+='<rect x="'+x+'" y="20" width="120" height="70" rx="10" fill="#1e293b"/><circle cx="'+(x+96)+'" cy="55" r="14" fill="'+(bad?R:G)+'"/>'+(fix?'<text x="'+(x+96)+'" y="60" font-size="14" text-anchor="middle" fill="#fff" font-weight="700">'+(bad?"✕":"✓")+'</text>':'')+'<text x="'+(x+74)+'" y="50" font-size="13" text-anchor="end" fill="#e2e8f0">'+n+'</text>'+(fix?'<text x="'+(x+74)+'" y="72" font-size="11" text-anchor="end" fill="#cbd5e1">'+(bad?"متوقف":"يعمل")+'</text>':'');});
  g+='<rect x="20" y="110" width="560" height="170" rx="10" fill="#1e293b"/>';var a=[],b=[];for(var x=0;x<=20;x++){a.push((40+x*26)+","+(230-Math.sin(x*0.5)*30-x*2));b.push((40+x*26)+","+(220-Math.cos(x*0.45)*30-x*1.5));}
  g+='<polyline points="'+a.join(" ")+'" fill="none" stroke="'+G+'" stroke-width="3"/><polyline points="'+b.join(" ")+'" fill="none" stroke="'+R+'" stroke-width="3"'+(fix?' stroke-dasharray="8 5"':'')+'/>';
  if(fix)g+='<text x="566" y="'+(230-Math.sin(10)*30-40+0)+'" font-size="12" fill="'+G+'" text-anchor="end">المستقبَل</text><text x="566" y="150" font-size="12" fill="'+R+'" text-anchor="end">- - المرسَل</text>';else g+='<circle cx="560" cy="135" r="5" fill="'+G+'"/><circle cx="540" cy="135" r="5" fill="'+R+'"/>';
  box.innerHTML=g+'</g></svg>';
  note.innerHTML="<p></p>";note.querySelector("p").textContent=(mode==="deut"||mode==="prot")?(fix?"✓ حتى مع ضعف الأحمر والأخضر: الأزرق والبرتقالي مختلفان، والرمز ✓✕ والكلمة والخط المنقط تحمل المعنى.":"✗ الأحمر والأخضر صارا متشابهين: أي صندوق متوقف؟ وأي خط هو أي؟ نحو 8% من الرجال يرون هكذا."):mode==="achro"?(fix?"✓ حتى بلا ألوان: الرموز والكلمات والخط المنقط تكفي.":"✗ بلا ألوان تضيع كل المعلومات."):"القاعدة: لا تجعل اللون وحده يحمل المعنى. أضف شكلاً أو رمزاً أو كلمة.";U.emit("cvd",{modes:Object.keys(seen).length,fix:fix,mode:mode});}
 draw();};

/* ================= chart chooser ================= */
var CQ=[["عدد الإشارات المكتشفة كل ساعة خلال أسبوع","line","التغير عبر الزمن = خط. العين تتبع الاتجاه والقمم."],["مقارنة عدد الأعطال في خمس محطات","bar","مقارنة فئات = أعمدة، ورتّبها من الأكبر للأصغر."],["نسبة الوقت الذي تعمل فيه المحطة (99.2%)","kpi","رقم واحد مهم = بطاقة رقم كبيرة، لا دائرة ولا عدّاد."],["العلاقة بين قوة الإشارة والمسافة لـ 200 قياس","scatter","علاقة بين متغيرين رقميين = نقاط مبعثرة."],["نشاط الطيف عبر الترددات والزمن","heat","ثلاثة أبعاد (تردد، زمن، قوة) = خريطة حرارية، وهي الشلال نفسه."],["حصة كل نوع إشارة من المجموع (3 أنواع فقط)","pie","جزء من كل، بفئات قليلة جداً: دائرة مقبولة. أكثر من 4 فئات؟ أعمدة."],["قائمة الصناديق مع رقمها التسلسلي وموقعها وآخر صيانة","table","قيم دقيقة يبحث عنها الشخص = جدول."],["توزع المحطات على المحافظات وحالة كل منها","map","الموقع هو المعلومة = خريطة."]];
var CT={line:"📈 خط",bar:"📊 أعمدة",kpi:"🔢 رقم كبير",scatter:"⁘ نقاط",heat:"🌈 خريطة حرارية",pie:"🥧 دائرة",table:"📋 جدول",map:"🗺 خريطة"};
L.chartpick=function(el){U.lab(el,"اختر الرسم الصحيح");var qi=0,right=0,ans={};
 var q=U.el("div","box",null,el),ops=U.el("div","seg",null,el),fb=U.el("div","note","",el),prev=U.el("div","cpprev",null,el),nx=U.el("button","btn","السؤال التالي ←",el);nx.type="button";
 nx.onclick=function(){qi=(qi+1)%CQ.length;show();};
 function pic(k){var c="#3b82f6",g='';if(k==="line")g='<polyline points="10,90 50,70 90,78 130,40 170,52 210,20 250,35 290,15" fill="none" stroke="'+c+'" stroke-width="3"/>';if(k==="bar")g=[90,70,55,40,20].map(function(v,i){return '<rect x="'+(i*55+15)+'" y="'+(100-v)+'" width="40" height="'+v+'" fill="'+c+'"/>';}).join("");
  if(k==="kpi")g='<text x="150" y="70" font-size="48" font-weight="700" text-anchor="middle" fill="'+c+'">99.2%</text>';if(k==="scatter")for(var i=0;i<60;i++){var x=10+Math.random()*280;g+='<circle cx="'+x+'" cy="'+(15+x*0.27+Math.random()*25)+'" r="3" fill="'+c+'" fill-opacity=".7"/>';}
  if(k==="heat")for(var y=0;y<10;y++)for(var xx=0;xx<30;xx++){var v=Math.random()*0.3+(Math.abs(xx-8)<2?0.6:0);g+='<rect x="'+xx*10+'" y="'+y*10+'" width="10" height="10" fill="'+hsl(240-v*200,90,v*50+8)+'"/>';}
  if(k==="pie")g='<circle cx="150" cy="52" r="45" fill="'+c+'"/><path d="M150 52 L150 7 A45 45 0 0 1 193 66 z" fill="#f59e0b"/><path d="M150 52 L193 66 A45 45 0 0 1 120 86 z" fill="#64748b"/>';
  if(k==="table")g=[0,1,2,3,4].map(function(i){return '<rect x="10" y="'+(i*20)+'" width="280" height="19" fill="'+(i?"#1e293b":"#334155")+'"/>';}).join("");if(k==="map")g='<path d="M30 20 Q120 0 200 20 T290 30 L270 95 Q150 105 30 90 z" fill="#334155"/>'+[[80,40],[150,60],[230,45]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="7" fill="'+c+'"/>';}).join("");
  return '<svg viewBox="0 0 300 105">'+g+'</svg>';}
 function show(){var Q=CQ[qi];q.innerHTML="<b>"+(qi+1)+" / "+CQ.length+"</b><p></p>";q.querySelector("p").textContent=Q[0];fb.textContent="";prev.innerHTML="";ops.innerHTML="";
  Object.keys(CT).forEach(function(k){var b=U.el("button",null,CT[k],ops);b.type="button";b.onclick=function(){var ok=k===Q[1];if(ans[qi]==null){ans[qi]=ok;if(ok)right++;}fb.textContent=(ok?"✓ صحيح. ":"✗ ليس الأنسب. ")+Q[2];fb.style.color=ok?"var(--ok)":"var(--warn)";prev.innerHTML='<div><small>اخترت</small>'+pic(k)+'</div>'+(ok?'':'<div><small>الأنسب</small>'+pic(Q[1])+'</div>');U.emit("chartpick",{right:right,answered:Object.keys(ans).length,total:CQ.length});};});}
 show();};

/* ================= motion ================= */
var EASE={linear:["خطي","linear"],in:["تسارع (ease-in)","cubic-bezier(.5,0,1,1)"],out:["تباطؤ (ease-out)","cubic-bezier(0,0,.2,1)"],inout:["تسارع ثم تباطؤ","cubic-bezier(.65,0,.35,1)"],back:["ارتداد خفيف","cubic-bezier(.34,1.56,.64,1)"]};
L.motion=function(el){U.lab(el,"مختبر الحركة: متى تكون الحركة جميلة؟");var e="out",d=250,on=false,tried={};
 U.seg(el,Object.keys(EASE).map(function(k){return [k,EASE[k][0]];}),"out",function(v){e=v;draw();},"ease");
 var c=U.controls(el,[{id:"d",label:"المدة",min:50,max:1500,step:50,value:250,fmt:function(v){return v+" ms";}}],function(){d=c.v("d");draw();});
 var wrap=U.el("div","mowrap",null,el),curve=U.el("div",null,null,wrap),demo=U.el("div","modemo",'<div class="mopanel"><b>⚠ تنبيه جديد</b><p>إشارة غير معروفة على 433.92 MHz</p></div><div class="motoast">✓ تم الحفظ</div><button class="btn primary mobtn" type="button">اضغطني</button>',wrap);
 var go=U.el("button","btn primary","▶ شغّل الحركة",el);go.type="button";var note=U.el("div","note","",el);
 var pan=demo.querySelector(".mopanel"),toast=demo.querySelector(".motoast");
 go.onclick=function(){on=!on;tried[e+"/"+(d<=400?"ok":"slow")]=1;[pan,toast].forEach(function(x){x.style.transition="transform "+d+"ms "+EASE[e][1]+", opacity "+d+"ms "+EASE[e][1];});pan.style.transform=on?"translateX(0)":"translateX(110%)";pan.style.opacity=on?1:0;toast.style.transform=on?"translateY(0)":"translateY(60px)";toast.style.opacity=on?1:0;U.emit("motion",{ease:e,d:d,n:Object.keys(tried).length});};
 function draw(){var m=EASE[e][1].match(/[\d.]+/g),p=e==="linear"?[0,0,1,1]:m.map(Number),W=200,H=200,X=function(v){return 20+v*160;},Y=function(v){return 180-v*160;};
  curve.innerHTML='<svg viewBox="0 0 200 200" width="200"><rect x="20" y="20" width="160" height="160" fill="none" stroke="var(--border2)"/><path d="M'+X(0)+' '+Y(0)+' C '+X(p[0])+' '+Y(p[1])+', '+X(p[2])+' '+Y(p[3])+', '+X(1)+' '+Y(1)+'" fill="none" stroke="#f59e0b" stroke-width="3"/><text x="100" y="198" font-size="10" text-anchor="middle" fill="var(--muted)">الزمن →</text></svg>';
  note.textContent=d>500?"⚠ "+d+" ms بطيئة: المستخدم ينتظر الحركة. الواجهات بين 150 و 300 ms.":d<100?"⚠ سريعة جداً: لا تُرى، كأنها قفزة.":e==="out"?"✓ التباطؤ عند الوصول هو الأنسب لما يدخل الشاشة: يبدأ سريعاً ويستقر بنعومة.":e==="in"?"التسارع يناسب ما يخرج من الشاشة، لا ما يدخل.":e==="linear"?"الحركة الخطية تبدو آلية، إلا في المؤشرات الدوّارة.":e==="back"?"الارتداد يضيف حيوية، استعمله بقلة (زر، إشعار).":"مناسب للحركة من مكان لمكان داخل الشاشة.";}
 draw();};

/* ================= responsive ================= */
L.respond=function(el){U.lab(el,"مختبر الواجهات المتجاوبة: الشاشة نفسها على كل الأجهزة");var w=1200,seen={};
 var c=U.controls(el,[{id:"w",label:"عرض الشاشة",min:320,max:1440,step:10,value:1200,fmt:function(v){return v+" px";}}],function(){w=c.v("w");draw();});
 var q=U.el("div","seg",null,el);[["📱 موبايل",375],["📟 تابلت",820],["💻 لابتوب",1280],["🖥 شاشة كبيرة",1440]].forEach(function(d){var b=U.el("button","btn",d[0],q);b.type="button";b.onclick=function(){c.set("w",d[1]);w=d[1];draw();};});
 var frame=U.el("div","rsframe",null,el),note=U.el("div","note","",el);
 function draw(){var bp=w<600?"m":w<1000?"t":"d";seen[bp]=1;var cols=bp==="m"?1:bp==="t"?2:4,sc=Math.min(1,(frame.clientWidth||860)/w);
  var cards=["الصناديق العاملة 4/5","الإشارات اليوم 1,284","الحرارة 41°","التنبيهات 2"].map(function(t){return '<div class="rscard">'+t+'</div>';}).join("");
  var tbl=bp==="m"?'<div class="rsrow"><b>SDR-1</b><span>يعمل · 39°</span></div><div class="rsrow"><b>SDR-3</b><span>متوقف · 57°</span></div>':'<table><tr><th>الصندوق</th><th>الحالة</th><th>الحرارة</th><th>آخر تحديث</th></tr><tr><td>SDR-1</td><td>يعمل</td><td>39°</td><td>قبل دقيقة</td></tr><tr><td>SDR-3</td><td>متوقف</td><td>57°</td><td>قبل ساعة</td></tr></table>';
  frame.innerHTML='<div style="width:'+Math.floor(w*sc)+'px;margin:0 auto;overflow:hidden"><div class="rsscreen" style="width:'+w+'px;transform:scale('+sc+');height:'+(bp==="m"?620:420)+'px"><div class="rshead">'+(bp==="d"?'<span>📡 محطة الاستقبال</span><span>لوحة · تقارير · إعدادات</span>':'<span>☰</span><span>📡 محطة الاستقبال</span>')+'</div><div class="rsbody">'+(bp==="d"?'<div class="rsside">لوحة<br>الصناديق<br>التنبيهات<br>التقارير</div>':'')+'<div class="rsmain"><div class="rscards" style="grid-template-columns:repeat('+cols+',1fr)">'+cards+'</div><div class="rswf"></div>'+tbl+'</div></div>'+(bp==="m"?'<div class="rsnav">🏠 📊 🔔 ⚙</div>':'')+'</div></div>';
  frame.style.height=((bp==="m"?620:420)*sc+10)+"px";
  note.textContent=bp==="m"?"موبايل: عمود واحد، القائمة صارت شريطاً سفلياً قريباً من الإبهام، والجدول تحوّل إلى بطاقات.":bp==="t"?"تابلت: عمودان للبطاقات، والقائمة الجانبية مخفية خلف ☰.":"شاشة كبيرة: قائمة جانبية دائمة، وأربع بطاقات في صف، وجدول كامل.";U.emit("respond",{bps:Object.keys(seen).length,w:w});}
 draw();window.addEventListener("resize",draw);};
})();
