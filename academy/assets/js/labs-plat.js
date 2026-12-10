(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function root(){return document.body.dataset.root||"";}
function nrm(s){return String(s).toLowerCase().replace(/[\u064B-\u065F\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");}
function load(src,cb){var s=document.createElement("script");s.src=root()+src;s.onload=cb;s.onerror=cb;document.head.appendChild(s);}

/* ================= global search ================= */
L.search=function(el){var G=U.G,inp=document.createElement("input");inp.className="dbin searchbox";inp.placeholder="ابحث في كل الدروس: مثلاً VLAN، كلمة السر، JOIN، الشبكة العصبية…";inp.type="search";el.appendChild(inp);
 var fil=U.seg(el,[["all","الكل"]].concat(G.trackIds.map(function(t){return [t,G.tracks[t].ic+" "+G.tracks[t].name.split(" ")[0]];})),"all",go,"track");var info=U.el("p","cap",null,el),out=U.el("div","sresults",null,el);
 var q0=(location.search.match(/[?&]q=([^&]*)/)||[])[1];if(q0)inp.value=decodeURIComponent(q0.replace(/\+/g," "));
 function go(){var IX=window.SEARCH||[],q=nrm(inp.value.trim());if(!q){info.textContent=IX.length+" صفحة مفهرسة. اكتب كلمة للبحث.";out.innerHTML="";return;}
  var terms=q.split(/\s+/).filter(Boolean),res=[];
  IX.forEach(function(p){if(fil.value!=="all"&&p.k!==fil.value)return;var T=nrm(p.t),B=p.n||(p.n=nrm(p.b)),s=0;
   for(var i=0;i<terms.length;i++){var w=terms[i],inT=T.indexOf(w)>=0,c=0,j=-1;while((j=B.indexOf(w,j+1))>=0&&c<30)c++;if(!inT&&!c)return;s+=(inT?20:0)+Math.min(c,10);}res.push([s,p]);});
  res.sort(function(a,b){return b[0]-a[0];});info.textContent=res.length+" نتيجة";
  out.innerHTML=res.slice(0,40).map(function(r){var p=r[1],B=p.n,i=B.indexOf(terms[0]),a=Math.max(0,i-70),snip=p.b.slice(a,a+200);
   terms.forEach(function(t){snip=snip.replace(new RegExp("("+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),"\u0001$1\u0002");});
   snip=esc(snip).replace(/\u0001/g,"<mark>").replace(/\u0002/g,"</mark>");
   return '<a class="sres" href="'+root()+p.h+'"><small>'+(G.tracks[p.k]?G.tracks[p.k].ic+" "+G.tracks[p.k].name:"")+'</small><b>'+esc(p.t)+'</b><span>'+(a?"… ":"")+snip+' …</span></a>';}).join("");
  try{history.replaceState(null,"","?q="+encodeURIComponent(inp.value.trim()));}catch(e){}}
 inp.oninput=function(){clearTimeout(inp._t);inp._t=setTimeout(go,160);};
 info.textContent="⏳ تحميل الفهرس…";load("assets/js/search-index.js",function(){go();inp.focus();});};

/* ================= exam mode ================= */
L.exam=function(el){var G=U.G,S=G.state();S.exams=S.exams||{};var box=U.el("div",null,null,el);
 function pickScreen(){box.innerHTML='<h2>اختر المسار</h2><p class="cap">20 سؤالاً عشوائياً من كل فصول المسار، خلال 20 دقيقة. النجاح من 70%، ويفتح لك شهادة المسار.</p>';var g=U.el("div","grid-parts",null,box);
  G.trackIds.forEach(function(t){var B=(window.BANK||{})[t]||[],best=S.exams[t];var a=U.el("button","box examcard",'<h4>'+G.tracks[t].ic+' '+G.tracks[t].name+'</h4><p class="cap">'+B.length+' سؤالاً في البنك'+(best!=null?' · أفضل نتيجة: <b>'+best+'%</b>'+(best>=70?' ✓':''):'')+'</p>',g);a.type="button";a.onclick=function(){start(t);};});}
 function start(t){var B=((window.BANK||{})[t]||[]).slice().sort(function(){return Math.random()-.5;}).slice(0,20);if(!B.length)return;var i=0,ans=[],end=Date.now()+20*60000,timer;
  box.innerHTML="";var top=U.el("div","examtop",null,box),bar=U.el("div","pmeter","<i></i>",box),qb=U.el("div","examq",null,box);
  function tick(){var s=Math.max(0,Math.round((end-Date.now())/1000));top.innerHTML='<b>'+G.tracks[t].ic+' '+G.tracks[t].name+'</b><span>السؤال '+(i+1)+' / '+B.length+'</span><span class="'+(s<120?"bad":"")+'">⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,"0")+'</span>';if(s<=0)finish();}
  function show(){var q=B[i];bar.firstChild.style.width=(i/B.length*100)+"%";bar.firstChild.style.background="var(--accent)";qb.innerHTML='<p class="cap">من فصل: '+esc(q.c)+'</p><h3>'+q.q+'</h3>';var os=U.el("div","examopts",null,qb);
   q.o.forEach(function(o,k){var b=U.el("button","examopt",o,os);b.type="button";b.onclick=function(){ans[i]=k;i++;if(i>=B.length)finish();else{show();tick();}};});
   var sk=U.el("button","btn","تخطَّ ←",qb);sk.type="button";sk.onclick=function(){ans[i]=-1;i++;if(i>=B.length)finish();else{show();tick();}};}
  function finish(){clearInterval(timer);var ok=0;B.forEach(function(q,k){if(ans[k]===q.a)ok++;});var pct=Math.round(ok/B.length*100),pass=pct>=70;var prev=S.exams[t];S.exams[t]=Math.max(prev||0,pct);G.save();U.event("exam",{t:t,pct:pct,pass:pass});
   box.innerHTML='<div class="box '+(pass?"learn":"warn")+'"><h4>'+(pass?"🎉 نجحت!":"لم تنجح هذه المرة")+'</h4><p style="font-size:28px;margin:6px 0"><b>'+pct+'%</b> ('+ok+' من '+B.length+')</p><p>'+(pass?'يمكنك الآن طباعة <a href="'+root()+'certificate.html">شهادة المسار</a> إذا أنهيت معظم فصوله.':'راجع الفصول التي أخطأت فيها، ثم أعد المحاولة. الأسئلة تتغير كل مرة.')+'</p></div><h3>المراجعة</h3>';
   B.forEach(function(q,k){var r=U.el("div","examrev "+(ans[k]===q.a?"ok":"bad"),'<b>'+(k+1)+'. </b>'+q.q+'<p>✓ '+q.o[q.a]+(ans[k]!==q.a?'<br><span>إجابتك: '+(ans[k]>=0?q.o[ans[k]]:"(تخطيت)")+'</span>':'')+'</p>'+(q.e?'<small>'+q.e+'</small>':'')+'<small>الفصل: <a href="'+root()+q.h+'">'+esc(q.c)+'</a></small>',box);});
   var again=U.el("button","btn primary","اختبار آخر",box);again.type="button";again.onclick=pickScreen;window.scrollTo(0,0);}
  show();tick();timer=setInterval(tick,1000);}
 load("assets/js/exam-bank.js",pickScreen);};

/* ================= certificate ================= */
L.certificate=function(el){var G=U.G,S=G.state();S.exams=S.exams||{};var box=U.el("div",null,null,el);
 function prog(t){var c=G.chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length;return [d,c.length];}
 function list(){box.innerHTML='<p>لكل مسار شهادة تُطبع أو تُحفظ PDF. الشروط: <b>إنجاز 80% من فصول المسار</b> و<b>النجاح في اختباره النهائي (70%+)</b>.</p>';var g=U.el("div","grid-parts",null,box);
  G.trackIds.forEach(function(t){var p=prog(t),pc=Math.round(p[0]/p[1]*100),ex=S.exams[t],ok=pc>=80&&ex>=70;var a=U.el("div","box certpick"+(ok?" ready":""),'<h4>'+G.tracks[t].ic+' '+G.tracks[t].name+'</h4><p class="cap">الفصول: '+p[0]+'/'+p[1]+' ('+pc+'%) '+(pc>=80?"✓":"✗")+'<br>الاختبار: '+(ex!=null?ex+'%':'لم يُجرَ')+' '+(ex>=70?"✓":"✗")+'</p>',g);
   var b=U.el(ok?"button":"a","btn"+(ok?" primary":""),ok?"🎓 أصدر الشهادة":(ex>=70?"أكمل الفصول":"اذهب للاختبار"),a);if(ok){b.type="button";b.onclick=function(){cert(t);};}else b.href=root()+(ex>=70?G.tracks[t].home:"exam.html");});}
 function cert(t){var nm=(function(){try{return localStorage.getItem("sa-name")||"";}catch(e){return "";}})();box.innerHTML="";U.el("label",null,"الاسم كما تريده على الشهادة",box);var inp=document.createElement("input");inp.className="dbin";inp.value=nm;box.appendChild(inp);
  var row=U.el("div","seg",null,box),pr=U.el("button","btn primary","🖨 اطبع أو احفظ PDF",row),bk=U.el("button","btn","رجوع",row);pr.type=bk.type="button";
  var c=U.el("div","certificate",null,box),d=new Date(),ds=d.getFullYear()+"/"+(d.getMonth()+1)+"/"+d.getDate(),id=("AC-"+t.toUpperCase()+"-"+(S.xp*7919+d.getTime()%100000).toString(36)).toUpperCase(),p=prog(t);
  function draw(){c.innerHTML='<div class="cin"><div class="cseal">'+G.tracks[t].ic+'</div><p class="ck">الأكاديمية · منصة تعلم تفاعلية</p><h2>شهادة إتمام مسار</h2><p>تشهد الأكاديمية بأن</p><h1>'+esc(inp.value||"……………")+'</h1><p>أتمّ بنجاح مسار</p><h3>'+G.tracks[t].name+'</h3><p class="cap">'+p[0]+' فصلاً منجزاً · نتيجة الاختبار النهائي '+S.exams[t]+'% · '+S.xp+' نقطة خبرة</p><div class="cfoot"><span>التاريخ: <bdi>'+ds+'</bdi></span><span>رقم الشهادة: <bdi>'+id+'</bdi></span></div></div>';}
  inp.oninput=function(){try{localStorage.setItem("sa-name",inp.value);}catch(e){}draw();};pr.onclick=function(){document.body.classList.add("printing-cert");window.print();setTimeout(function(){document.body.classList.remove("printing-cert");},500);};bk.onclick=list;draw();}
 list();};

/* ================= learning paths ================= */
L.paths=function(el){var S=U.G.state(),root=document.body.dataset.root||"";var h='<div class="grid-parts">';
 document.querySelectorAll(".lpath").forEach(function(sec){var ids=sec.dataset.ids.split(","),d=ids.filter(function(i){return S.done[i];}).length,pc=Math.round(d/ids.length*100),next=ids.filter(function(i){return !S.done[i];})[0];
  sec.querySelectorAll("li").forEach(function(li){if(S.done[li.dataset.id])li.classList.add("done");});
  var nl=next?sec.querySelector('li[data-id="'+next+'"] a'):null;
  h+='<a class="box" href="#'+sec.id+'" style="display:block;color:inherit"><h4>'+sec.querySelector("h2").textContent+'</h4><p class="cap">'+d+' / '+ids.length+' · '+pc+'%</p><span class="pg"><i style="width:'+pc+'%"></i></span></a>';
  if(nl){var c=document.createElement("p");c.innerHTML='<a class="btn primary" href="'+nl.getAttribute("href")+'">▶ تابع: '+nl.textContent+'</a>';sec.insertBefore(c,sec.querySelector("ol"));}});
 el.innerHTML=h+'</div>';};
})();
