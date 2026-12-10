(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;

/* ===== FHS map ===== */
L.fhs=function(el){U.lab(el,"خريطة مجلدات لينكس — اضغط على أي مجلد");
 var M=[["/","الجذر: كل شيء يبدأ من هنا، حتى الأقراص الأخرى تظهر كمجلدات تحته."],["/home","بيوت المستخدمين: ملفاتك الشخصية في ‎/home/اسمك‎. الرمز ~ يعني بيتك."],["/etc","ملفات الإعدادات النصية للنظام والبرامج. تعديلها يحتاج sudo."],["/var","البيانات المتغيرة: السجلات في ‎/var/log‎، وقواعد البيانات، والطوابير."],["/opt","برامج إضافية تُثبَّت يدوياً، مثل برامج المسح الخاصة بالمحطة."],["/usr","البرامج المثبتة من الحزم ومكتباتها: ‎/usr/bin‎ و ‎/usr/lib‎."],["/bin","الأوامر الأساسية مثل ls و cp (في الأنظمة الحديثة رابط لـ ‎/usr/bin‎)."],["/dev","الأجهزة كملفات: الأقراص ‎/dev/sda‎ والمنافذ التسلسلية ‎/dev/ttyUSB0‎."],["/proc","ملفات افتراضية تعرض حالة النظام لحظياً: المعالج والذاكرة والعمليات."],["/tmp","ملفات مؤقتة تُمسح غالباً عند إعادة التشغيل. الكل يستطيع الكتابة فيه."],["/media","نقاط تركيب الأقراص الخارجية تلقائياً مثل الفلاشات."],["/mnt","مكان لتركيب الأقراص يدوياً."],["/root","بيت المدير root، ممنوع على غيره."],["/boot","النواة وملفات الإقلاع. لا تلمسه إلا إن كنت تعرف ما تفعل."]];
 var g=U.el("div","seg",null,el),out=U.el("div","box idea",null,el);out.style.minHeight="70px";
 M.forEach(function(m,i){var b=U.el("button",null,m[0],g);b.type="button";b.style.fontFamily="var(--mono)";b.onclick=function(){g.querySelectorAll("button").forEach(function(z){z.classList.remove("on");});b.classList.add("on");out.innerHTML="<h4><bdi>"+m[0]+"</bdi></h4><p></p>";out.querySelector("p").textContent=m[1];var seen=(el._seen=el._seen||{});seen[m[0]]=1;U.emit("fhs",{seen:Object.keys(seen).length,last:m[0]});};});
 out.innerHTML="<p>اختر مجلداً لتعرف ماذا يحوي.</p>";};

/* ===== permissions ===== */
L.perm=function(el){U.lab(el,"مختبر الصلاحيات: rwx ↔ الأرقام");
 var bits=[[1,1,1],[1,0,1],[1,0,1]],who=["المالك u","المجموعة g","الآخرون o"],per=[["r","قراءة",4],["w","كتابة",2],["x","تنفيذ",1]];
 var t=U.el("div","tablewrap",null,el),out=U.el("div","cards",null,el),note=U.el("div","note","",el);
 function draw(){var h='<table class="t"><thead><tr><th></th>'+per.map(function(p){return "<th>"+p[1]+" <bdi>("+p[0]+" = "+p[2]+")</bdi></th>";}).join("")+"<th>الرقم</th></tr></thead><tbody>";
  bits.forEach(function(r,i){h+="<tr><td>"+who[i]+"</td>"+r.map(function(b,j){return '<td><input type="checkbox" data-i="'+i+'" data-j="'+j+'"'+(b?" checked":"")+"></td>";}).join("")+'<td style="font-family:var(--mono);font-size:18px">'+(r[0]*4+r[1]*2+r[2])+"</td></tr>";});t.innerHTML=h+"</tbody></table>";
  t.querySelectorAll("input").forEach(function(c){c.onchange=function(){bits[+c.dataset.i][+c.dataset.j]=c.checked?1:0;draw();};});
  var num=bits.map(function(r){return r[0]*4+r[1]*2+r[2];}).join(""),sym=bits.map(function(r){return (r[0]?"r":"-")+(r[1]?"w":"-")+(r[2]?"x":"-");}).join("");
  out.innerHTML='<div class="card"><div class="cl">بالأرقام</div><div class="cv" style="font-family:var(--mono)">chmod '+num+' file</div></div><div class="card"><div class="cl">كما يعرضها ls -l</div><div class="cv" style="font-family:var(--mono)">-'+sym+'</div></div>';
  var tips={"755":"شائع للسكربتات والمجلدات: المالك يفعل كل شيء، والبقية يقرؤون وينفذون.","644":"شائع للملفات العادية: المالك يكتب، والبقية يقرؤون فقط.","600":"خاص جداً: مفاتيح SSH وكلمات السر. المالك فقط.","700":"مجلد خاص بالمالك وحده.","777":"⚠ الكل يفعل كل شيء! لا تستعمله إلا إذا كنت تعرف لماذا."};note.textContent=tips[num]||"";
  U.emit("perm",{num:num,sym:sym});}
 draw();};

/* ===== CIDR ===== */
L.cidr=function(el){U.lab(el,"مختبر: عنوان IP والقناع والشبكة");
 var ip=[192,168,1,50],ct=U.controls(el,[{id:"a",label:"الخانة 1",min:0,max:255,value:192},{id:"b",label:"الخانة 2",min:0,max:255,value:168},{id:"c",label:"الخانة 3",min:0,max:255,value:1},{id:"d",label:"الخانة 4",min:0,max:255,value:50},{id:"p",label:"طول البادئة /",min:8,max:30,value:24}],draw);
 var bits=U.el("div","code",null,el),cards=U.cards(el,[["net","عنوان الشبكة"],["bc","عنوان البث"],["rng","مجال الأجهزة"],["n","عدد الأجهزة"],["mask","القناع"]]);
 function toS(n){return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");}
 function draw(){var v=((ct.v("a")<<24)>>>0)+(ct.v("b")<<16)+(ct.v("c")<<8)+ct.v("d"),p=ct.v("p"),m=p?((0xffffffff<<(32-p))>>>0):0,net=(v&m)>>>0,bc=(net|(~m>>>0))>>>0,hosts=Math.pow(2,32-p)-2;
  var b=v.toString(2).padStart(32,"0"),html="";for(var i=0;i<32;i++){html+=(i<p?'<span class="k">':'<span class="s">')+b[i]+"</span>"+((i%8===7&&i<31)?" . ":"");}bits.innerHTML=html+'\n<span class="c">البنفسجي = جزء الشبكة (ثابت)، والأخضر = جزء الأجهزة</span>';
  cards.set("net",toS(net)+"/"+p);cards.set("bc",toS(bc));cards.set("rng",toS(net+1)+" – "+toS(bc-1));cards.set("n",hosts.toLocaleString("en"));cards.set("mask",toS(m));
  U.emit("cidr",{p:p,hosts:hosts,net:toS(net),ip:toS(v)});}
 draw();};

/* ===== cron ===== */
L.cron=function(el){U.lab(el,"مختبر: جدولة المهام بـ cron");
 var F=[["m","الدقيقة","0-59"],["h","الساعة","0-23"],["dom","يوم الشهر","1-31"],["mon","الشهر","1-12"],["dow","يوم الأسبوع","0-6 (0 = الأحد)"]],v={m:"0",h:"3",dom:"*",mon:"*",dow:"*"};
 var pre=U.el("div","seg",null,el);[["كل 5 دقائق","*/5 * * * *"],["كل يوم 3 فجراً","0 3 * * *"],["كل ساعة","0 * * * *"],["أيام العمل 8 صباحاً","0 8 * * 1-5"],["أول كل شهر","0 0 1 * *"]].forEach(function(p){var b=U.el("button",null,p[0],pre);b.type="button";b.onclick=function(){var s=p[1].split(" ");F.forEach(function(f,i){v[f[0]]=s[i];ins[f[0]].value=s[i];});draw();};});
 var g=U.el("div","ctl",null,el),ins={};F.forEach(function(f){U.el("label",null,f[1]+" <small>("+f[2]+")</small>",g);var i=document.createElement("input");i.type="text";i.value=v[f[0]];i.style.cssText="font-family:var(--mono);direction:ltr;width:90px;padding:4px 8px;border-radius:8px;border:1px solid var(--border2);background:var(--surface2);color:var(--text)";i.oninput=function(){v[f[0]]=i.value.trim()||"*";draw();};g.appendChild(i);U.el("output",null,"",g);ins[f[0]]=i;});
 var line=U.el("div","code",null,el),say=U.el("div","box idea",null,el);
 var DAYS=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
 function part(x,unit,names){if(x==="*")return "كل "+unit;var m=x.match(/^\*\/(\d+)$/);if(m)return "كل "+m[1]+" "+unit;if(/^\d+-\d+$/.test(x)){var r=x.split("-");return "من "+(names?names[+r[0]]:r[0])+" إلى "+(names?names[+r[1]]:r[1]);}if(/^[\d,]+$/.test(x))return x.split(",").map(function(z){return names?names[+z]:z;}).join(" و ");return null;}
 function draw(){var s=F.map(function(f){return v[f[0]];}).join(" ");line.textContent=s+"  /home/op/scripts/backup.sh";
  var bad=F.some(function(f){return !/^(\*|\*\/\d+|\d+(-\d+)?(,\d+)*)$/.test(v[f[0]]);});
  if(bad){say.innerHTML="<p>⚠ صيغة غير مفهومة في أحد الحقول.</p>";U.emit("cron",{ok:false,expr:s});return;}
  var t;if(/^\d+$/.test(v.m)&&/^\d+$/.test(v.h))t="الساعة "+v.h.padStart(2,"0")+":"+v.m.padStart(2,"0");else t="الدقيقة: "+part(v.m,"دقيقة")+"، الساعة: "+part(v.h,"ساعة");
  var d=[];if(v.dom!=="*")d.push("يوم الشهر: "+part(v.dom,"يوم"));if(v.mon!=="*")d.push("الشهر: "+part(v.mon,"شهر"));if(v.dow!=="*")d.push("أيام الأسبوع: "+part(v.dow,"يوم",DAYS));
  say.innerHTML="<p><b>المعنى:</b> "+t+(d.length?"، "+d.join("، "):"، كل يوم")+".</p>";
  U.emit("cron",{ok:true,expr:s,m:v.m,h:v.h,dom:v.dom,mon:v.mon,dow:v.dow});}
 draw();};
})();
