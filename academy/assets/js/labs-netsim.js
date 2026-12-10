(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
/* ================= IP helpers ================= */
function ipn(s){var p=String(s==null?"":s).trim().split(".");if(p.length!==4)return null;var n=0;for(var i=0;i<4;i++){if(!/^\d{1,3}$/.test(p[i])||+p[i]>255)return null;n=n*256+(+p[i]);}return n>>>0;}
function ips(n){return n==null?"":[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");}
function mask(p){return p<=0?0:(0xffffffff<<(32-p))>>>0;}
function net(n,p){return (n&mask(p))>>>0;}
function same(a,b,p){return net(a,p)===net(b,p);}
function bcast(n,p){return (net(n,p)|(~mask(p)>>>0))>>>0;}
function isPriv(n){return same(n,ipn("10.0.0.0"),8)||same(n,ipn("172.16.0.0"),12)||same(n,ipn("192.168.0.0"),16)||same(n,ipn("100.64.0.0"),10)||same(n,ipn("169.254.0.0"),16);}
var INET={"8.8.8.8":"dns.google","1.1.1.1":"one.one.one.one","142.250.185.78":"google.com","93.184.216.34":"example.com","151.101.1.69":"stackoverflow.com","104.16.132.229":"cloudflare.com"};
var INAMES={};Object.keys(INET).forEach(function(k){INAMES[INET[k]]=k;});INAMES["www.google.com"]="142.250.185.78";
/* ================= device types ================= */
var TYPES={
 pc:{n:"حاسوب",ic:"🖥",ports:1,host:true,pre:"PC"},laptop:{n:"لابتوب",ic:"💻",ports:1,host:true,pre:"LAP",wifi:true},server:{n:"خادم",ic:"🗄",ports:1,host:true,pre:"SRV"},
 phone:{n:"هاتف IP",ic:"☎",ports:1,host:true,pre:"TEL"},printer:{n:"طابعة",ic:"🖨",ports:1,host:true,pre:"PRN"},camera:{n:"كاميرا IP",ic:"📷",ports:1,host:true,pre:"CAM"},mobile:{n:"موبايل",ic:"📱",ports:1,host:true,pre:"MOB",wifi:true},
 switch:{n:"سويتش",ic:"🔀",ports:8,sw:true,pre:"SW"},ap:{n:"نقطة وصول Wi‑Fi",ic:"📶",ports:6,sw:true,pre:"AP"},router:{n:"راوتر",ic:"🛜",ports:4,rt:true,pre:"R"},internet:{n:"الإنترنت (مزوّد الخدمة)",ic:"☁",ports:4,cloud:true,pre:"ISP"}
};
var COLORS=["#64748b","#22d3ee","#a78bfa","#f472b6","#34d399","#fb923c","#facc15","#60a5fa","#f87171"];
function vcolor(v){return v==null||v===1?COLORS[0]:COLORS[(v%8)+1];}
/* ================= projects ================= */
function H(name,x,y,cfg,t){return {t:t||"pc",name:name,x:x,y:y,cfg:cfg||{}};}
var PROJ={
 first:{t:"شبكتك الأولى",brief:"اربط حاسوبين بسويتش واجعلهما يتحادثان. أعطِ كل حاسوب عنواناً من الشبكة 192.168.1.0/24.",need:[["pc",2],["switch",1]],tests:[["PC1","PC2",true,"PC1 يصل إلى PC2"],["PC2","PC1",true,"PC2 يصل إلى PC1"]],hint:"PC1 = 192.168.1.10/24 و PC2 = 192.168.1.11/24. البوابة غير مهمة داخل نفس الشبكة."},
 dhcp:{t:"العناوين التلقائية DHCP",brief:"ثلاثة أجهزة ولا أحد يريد كتابة العناوين يدوياً. فعّل خادم DHCP على الراوتر واجعل الأجهزة تأخذ عناوينها وحدها.",preset:{devs:[H("R1",450,70,{ifs:[{port:0,ip:"192.168.10.1",pfx:24}]},"router"),H("SW1",450,210,{},"switch"),H("PC1",250,380,{mode:"static"}),H("PC2",450,380,{mode:"static"}),H("PRN1",650,380,{mode:"static"},"printer")],links:[["R1",0,"SW1",0],["SW1",1,"PC1",0],["SW1",2,"PC2",0],["SW1",3,"PRN1",0]]},
  tests:[["PC1","@dhcp",true,"PC1 أخذ عنوانه تلقائياً"],["PC2","@dhcp",true,"PC2 أخذ عنوانه تلقائياً"],["PC1","192.168.10.1",true,"PC1 يصل للراوتر"],["PC2","PRN1",true,"PC2 يصل للطابعة"]],hint:"على الراوتر: فعّل DHCP في الواجهة 192.168.10.1 بمجال 100–150. على الحاسوبين: «تلقائي». الطابعة تبقى بعنوان ثابت خارج المجال مثل 192.168.10.20 (لماذا؟)."},
 twolans:{t:"ربط شبكتين براوتر",brief:"قسم الإدارة على 192.168.1.0/24 وقسم الاستقبال على 192.168.2.0/24. الراوتر في الوسط لكنه غير مضبوط، والحواسيب بلا بوابة.",preset:{devs:[H("PC1",120,330,{mode:"static",ip:"192.168.1.10",pfx:24}),H("SW1",230,190,{},"switch"),H("R1",450,90,{ifs:[]},"router"),H("SW2",670,190,{},"switch"),H("PC2",780,330,{mode:"static",ip:"192.168.2.10",pfx:24})],links:[["PC1",0,"SW1",1],["SW1",0,"R1",0],["R1",1,"SW2",0],["SW2",1,"PC2",0]]},
  tests:[["PC1","PC2",true,"الإدارة تصل للاستقبال"],["PC2","PC1",true,"الاستقبال يصل للإدارة"]],hint:"واجهة R1 على المنفذ 1: ‏192.168.1.1/24، وعلى المنفذ 2: ‏192.168.2.1/24. ثم بوابة كل حاسوب = واجهة الراوتر في شبكته."},
 internet:{t:"الخروج إلى الإنترنت",brief:"الشبكة المحلية تعمل. الآن اجعلها تصل إلى الإنترنت: الراوتر يأخذ عنواناً من المزوّد، ويترجم العناوين الخاصة (NAT)، والحاسوب يعرف خادم DNS.",preset:{devs:[H("ISP",450,60,{},"internet"),H("R1",450,190,{ifs:[{port:1,ip:"192.168.1.1",pfx:24,dhcp:{on:true,start:"192.168.1.100",end:"192.168.1.150",dns:""}}]},"router"),H("SW1",450,300,{},"switch"),H("PC1",300,410,{mode:"dhcp"}),H("LAP1",600,410,{mode:"dhcp"},"laptop")],links:[["ISP",0,"R1",0],["R1",1,"SW1",0],["SW1",1,"PC1",0],["SW1",2,"LAP1",0]]},
  tests:[["PC1","8.8.8.8",true,"PC1 يصل إلى 8.8.8.8"],["PC1","google.com",true,"PC1 يفتح google.com بالاسم"],["LAP1","example.com",true,"اللابتوب يصل إلى example.com"]],hint:"واجهة المنفذ 1 في R1 (نحو ISP): «يأخذ عنوانه من المزوّد» + NAT. وفي DHCP الواجهة الداخلية اكتب DNS = 8.8.8.8 ثم جدّد عناوين الأجهزة."},
 vlan:{t:"تقسيم سويتش بـ VLAN",brief:"سويتش واحد عليه قسمان: الموظفون (VLAN 10) والكاميرات (VLAN 20). كل قسم في شبكة منفصلة، والراوتر يوصل بينهما بكبل واحد (Router-on-a-stick).",preset:{devs:[H("R1",450,70,{ifs:[]},"router"),H("SW1",450,210,{},"switch"),H("PC1",150,380,{mode:"static",ip:"192.168.10.10",pfx:24,gw:"192.168.10.1"}),H("PC2",350,380,{mode:"static",ip:"192.168.10.11",pfx:24,gw:"192.168.10.1"}),H("CAM1",550,380,{mode:"static",ip:"192.168.20.10",pfx:24,gw:"192.168.20.1"},"camera"),H("CAM2",750,380,{mode:"static",ip:"192.168.20.11",pfx:24,gw:"192.168.20.1"},"camera")],links:[["R1",0,"SW1",0],["SW1",1,"PC1",0],["SW1",2,"PC2",0],["SW1",3,"CAM1",0],["SW1",4,"CAM2",0]]},
  tests:[["PC1","PC2",true,"موظف يصل لموظف"],["CAM1","CAM2",true,"كاميرا تصل لكاميرا"],["PC1","CAM1",true,"الموظف يصل للكاميرا عبر الراوتر"],["@vlan","SW1",true,"المنافذ مقسمة: 10 للموظفين و 20 للكاميرات"]],hint:"SW1: منافذ 2 و 3 على VLAN 10، ومنافذ 4 و 5 على VLAN 20، والمنفذ 1 (نحو الراوتر) Trunk. R1: واجهتان فرعيتان على المنفذ 1: VLAN 10 = ‏192.168.10.1/24 و VLAN 20 = ‏192.168.20.1/24."},
 wan:{t:"ربط فرعين بعيدين",brief:"المقر في دمشق (10.1.1.0/24) والمحطة في اللاذقية (10.2.2.0/24). بين الراوترين وصلة خاصة 172.16.0.0/30. كل راوتر يعرف شبكته فقط: علّمهما الطريق.",preset:{devs:[H("PC-HQ",110,330,{mode:"static",ip:"10.1.1.10",pfx:24,gw:"10.1.1.1"}),H("R-HQ",280,180,{ifs:[{port:0,ip:"10.1.1.1",pfx:24},{port:1,ip:"172.16.0.1",pfx:30}]},"router"),H("R-LAT",620,180,{ifs:[{port:0,ip:"10.2.2.1",pfx:24},{port:1,ip:"172.16.0.2",pfx:30}]},"router"),H("PC-LAT",790,330,{mode:"static",ip:"10.2.2.10",pfx:24,gw:"10.2.2.1"})],links:[["PC-HQ",0,"R-HQ",0],["R-HQ",1,"R-LAT",1],["R-LAT",0,"PC-LAT",0]]},
  tests:[["PC-HQ","PC-LAT",true,"المقر يصل للمحطة"],["PC-LAT","PC-HQ",true,"المحطة تصل للمقر"]],hint:"على R-HQ: مسار إلى 10.2.2.0/24 عبر 172.16.0.2. وعلى R-LAT: مسار إلى 10.1.1.0/24 عبر 172.16.0.1. جرّب أولاً مساراً واحداً فقط ولاحظ «الرد ضاع»."},
 wifi:{t:"شبكة لاسلكية آمنة",brief:"أضف نقطة وصول، سمِّ الشبكة، واحمها بـ WPA2 أو WPA3 وكلمة سر، ثم صِل اللابتوب والموبايل بها.",preset:{devs:[H("R1",450,70,{ifs:[{port:0,ip:"192.168.5.1",pfx:24,dhcp:{on:true,start:"192.168.5.100",end:"192.168.5.200",dns:""}}]},"router"),H("LAP1",250,390,{mode:"dhcp"},"laptop"),H("MOB1",650,390,{mode:"dhcp"},"mobile")],links:[]},
  tests:[["@wifisec","",true,"الشبكة محمية بـ WPA2 أو WPA3"],["LAP1","192.168.5.1",true,"اللابتوب متصل ويصل للراوتر"],["MOB1","LAP1",true,"الموبايل يصل للابتوب"]],hint:"أضف AP وصله بالراوتر بكبل. اضبط اسم الشبكة والحماية وكلمة السر. ثم صِل اللابتوب والموبايل بالـ AP (يصبح الوصل لاسلكياً) واكتب في كل منهما نفس الاسم وكلمة السر."},
 fix:{t:"تحدّي التشخيص: أصلح الشبكة",brief:"زميلك ركّب هذه الشبكة ولا شيء يعمل! فيها أربعة أخطاء: قناع خاطئ، بوابة خاطئة، منفذ سويتش على VLAN خطأ، ومسار ناقص. استعمل ping و ipconfig و tracert لتجدها.",preset:{devs:[H("PC1",110,360,{mode:"static",ip:"192.168.1.10",pfx:16,gw:"192.168.1.1"}),H("PC2",300,400,{mode:"static",ip:"192.168.1.11",pfx:24,gw:"192.168.1.254"}),H("SW1",220,220,{ports:[{vlan:1},{vlan:1},{vlan:5},{vlan:1},{vlan:1},{vlan:1},{vlan:1},{vlan:1}]},"switch"),H("R1",420,110,{ifs:[{port:0,ip:"192.168.1.1",pfx:24},{port:1,ip:"172.16.0.1",pfx:30}]},"router"),H("R2",650,110,{ifs:[{port:0,ip:"10.0.0.1",pfx:24},{port:1,ip:"172.16.0.2",pfx:30}],routes:[{net:"192.168.1.0",pfx:24,via:"172.16.0.1"}]},"router"),H("SRV1",790,300,{mode:"static",ip:"10.0.0.5",pfx:24,gw:"10.0.0.1"},"server")],links:[["PC1",0,"SW1",1],["PC2",0,"SW1",2],["SW1",0,"R1",0],["R1",1,"R2",1],["R2",0,"SRV1",0]]},
  tests:[["PC1","PC2",true,"PC1 يصل إلى PC2"],["PC1","SRV1",true,"PC1 يصل إلى الخادم"],["PC2","SRV1",true,"PC2 يصل إلى الخادم"]],hint:"ابدأ بـ ipconfig على كل جهاز وقارن القناع والبوابة مع الراوتر. ثم افحص VLAN المنافذ في السويتش. ثم جدول مسارات R1."},
 office:{t:"مشروع التخرج: شبكة مكتب كاملة",brief:"ابنِ شبكة مكتب من الصفر: موظفون في VLAN 10، وضيوف وكاميرات في VLAN 20، خادم داخلي باسم nas.local، DHCP لكل قسم، وإنترنت للجميع. والضيوف يصلون للإنترنت فقط.",
  need:[["internet",1],["router",1],["switch",1],["pc",2],["server",1],["camera",1]],
  tests:[["@vlan","",true,"السويتش يحوي VLAN 10 و VLAN 20"],["PC1","@dhcp",true,"PC1 أخذ عنوانه من DHCP"],["PC1","nas.local",true,"PC1 يصل للخادم بالاسم nas.local"],["PC1","google.com",true,"PC1 يصل للإنترنت بالاسم"],["CAM1","8.8.8.8",true,"الكاميرا تصل للإنترنت"]],hint:"خطط أولاً على ورق: VLAN 10 = 192.168.10.0/24 و VLAN 20 = 192.168.20.0/24. الخادم بعنوان ثابت 192.168.10.5 وفيه سجل DNS ‏nas.local. ‏DHCP في VLAN 10 يعطي DNS = عنوان الخادم، وفي VLAN 20 يعطي 8.8.8.8. والخادم يحوّل الأسماء الأخرى إلى 8.8.8.8."}
};
/* ================= main lab ================= */
var uid=0;
L.netsim=function(el){var proj=el.dataset.project?PROJ[el.dataset.project]:null,pkey=el.dataset.project||"free";
 U.lab(el,proj?"مشروع شبكة: "+proj.t:"محاكي الشبكات الحر");el.classList.add("nsim");
 var devs=[],links=[],sel=null,connectMode=false,connFrom=null,done=false,okPings=0,leases={},rifAddr={},consoleLog={},anim=null;
 /* ---- UI skeleton ---- */
 var brief=U.el("div","box idea",null,el);
 var tools=U.el("div","seg npal",null,el);
 var cbtn=U.el("button","btn","🔌 وضع التوصيل",null);cbtn.type="button";
 Object.keys(TYPES).forEach(function(k){var b=U.el("button",null,TYPES[k].ic+" "+TYPES[k].n,tools);b.type="button";b.onclick=function(){addDev(k);};});
 tools.appendChild(cbtn);var clr=U.el("button","btn","🗑 مسح الكل",tools);clr.type="button";clr.onclick=function(){if(proj&&proj.preset){load(proj.preset);}else{devs=[];links=[];sel=null;}render();};
 var hintEl=U.el("div","note","اسحب الأجهزة لترتيبها. فعّل «وضع التوصيل» ثم اضغط جهازين لتوصيلهما بكبل. اضغط جهازاً لضبطه.",el);
 var stage=U.el("div","nstage",null,el),svgWrap=U.el("div","nsvg",null,stage);
 var panel=U.el("div","npanel",null,el);
 var probs=U.el("div","cprob",null,el);
 var tb=U.el("div","seg",null,el),runT=U.el("button","btn primary","▶ شغّل اختبارات المشروع",tb);runT.type="button";if(!proj)runT.style.display="none";var testOut=U.el("div","cprob",null,el);
 if(proj){brief.innerHTML="<h4>المهمة</h4><p></p><p class=\"cap\"></p>";brief.querySelector("p").textContent=proj.brief;var ht=U.el("details",null,"<summary>تلميح</summary><p></p>",brief);ht.querySelector("p").textContent=proj.hint;}
 else brief.innerHTML="<h4>المحاكي الحر</h4><p>ابنِ أي شبكة تريدها: أجهزة، سويتشات، راوترات، نقاط وصول، والإنترنت. ثم اختبرها من موجّه أوامر أي جهاز.</p>";
 cbtn.onclick=function(){connectMode=!connectMode;connFrom=null;cbtn.classList.toggle("primary",connectMode);hintEl.textContent=connectMode?"وضع التوصيل: اضغط الجهاز الأول ثم الثاني. اضغط على كبل لحذفه.":"اسحب الأجهزة لترتيبها. فعّل «وضع التوصيل» ثم اضغط جهازين لتوصيلهما بكبل. اضغط جهازاً لضبطه.";render();};
 /* ---- model ops ---- */
 function defCfg(t){var T=TYPES[t];if(T.host)return {mode:"static",ip:"",pfx:24,gw:"",dns:"",ssid:"",pass:"",dnsrec:t==="server"?"":undefined,fwd:t==="server"?"8.8.8.8":undefined};if(T.sw){var p=[];for(var i=0;i<T.ports;i++)p.push({vlan:1,trunk:false});var c={ports:p};if(t==="ap"){c.ssid="";c.sec="wpa2";c.pass="";}return c;}if(T.rt)return {ifs:[],routes:[]};return {};}
 function nameFor(t){var pre=TYPES[t].pre,k=1;while(devs.some(function(d){return d.name===pre+k;}))k++;return t==="internet"?"ISP":pre+k;}
 function addDev(t,o){var d={id:++uid,t:t,name:(o&&o.name)||nameFor(t),x:(o&&o.x)||120+Math.random()*660,y:(o&&o.y)||80+Math.random()*320,cfg:defCfg(t)};
  if(o&&o.cfg){Object.keys(o.cfg).forEach(function(k){d.cfg[k]=JSON.parse(JSON.stringify(o.cfg[k]));});if(TYPES[t].sw&&o.cfg.ports){d.cfg.ports=o.cfg.ports.map(function(p){return {vlan:p.vlan||1,trunk:!!p.trunk};});}}
  if(TYPES[t].rt){d.cfg.ifs=(d.cfg.ifs||[]).map(function(f){return normIf(f);});d.cfg.routes=d.cfg.routes||[];}
  devs.push(d);if(!o){sel=d;render();}return d;}
 function normIf(f){return {port:f.port||0,vlan:f.vlan||null,ip:f.ip||"",pfx:f.pfx||24,dhcp:{on:!!(f.dhcp&&f.dhcp.on),start:(f.dhcp&&f.dhcp.start)||"",end:(f.dhcp&&f.dhcp.end)||"",dns:(f.dhcp&&f.dhcp.dns)||""},client:!!f.client,nat:!!f.nat};}
 function byName(n){return devs.filter(function(d){return d.name===n;})[0];}
 function load(p){devs=[];links=[];sel=null;uid=0;p.devs.forEach(function(d){addDev(d.t,d);});p.links.forEach(function(l){var a=byName(l[0]),b=byName(l[2]);if(a&&b)links.push({a:[a.id,l[1]],b:[b.id,l[3]]});});}
 function dev(id){return devs.filter(function(d){return d.id===id;})[0];}
 function linkAt(id,port){return links.filter(function(l){return (l.a[0]===id&&l.a[1]===port)||(l.b[0]===id&&l.b[1]===port);})[0];}
 function other(l,id,port){return l.a[0]===id&&l.a[1]===port?l.b:l.a;}
 function freePort(d){for(var i=0;i<TYPES[d.t].ports;i++)if(!linkAt(d.id,i))return i;return -1;}
 function isWifi(l){var A=dev(l.a[0]),B=dev(l.b[0]);return (A.t==="ap"&&TYPES[B.t].wifi)||(B.t==="ap"&&TYPES[A.t].wifi);}
 function linkUp(l){if(!isWifi(l))return true;var ap=dev(l.a[0]).t==="ap"?dev(l.a[0]):dev(l.b[0]),cl=ap===dev(l.a[0])?dev(l.b[0]):dev(l.a[0]);if(!ap.cfg.ssid||cl.cfg.ssid!==ap.cfg.ssid)return false;if(ap.cfg.sec!=="open"&&cl.cfg.pass!==ap.cfg.pass)return false;return true;}
 function connect(a,b){if(a===b)return;var pa=freePort(a),pb=freePort(b);if(pa<0||pb<0){flash("لا يوجد منفذ فارغ في "+(pa<0?a.name:b.name));return;}if(TYPES[a.t].host&&TYPES[b.t].host&&!(a.t==="ap"||b.t==="ap")){/* direct host-host allowed */}links.push({a:[a.id,pa],b:[b.id,pb]});render();}
 function flash(t){hintEl.textContent="⚠ "+t;hintEl.style.color="var(--warn)";setTimeout(function(){hintEl.style.color="";},2500);}
 /* ---- L2 domain ---- */
 function visit(id,port,tag,out,seen){var d=dev(id);if(!d)return;var T=TYPES[d.t];
  if(T.sw){var pc=d.cfg.ports[port]||{vlan:1};var v;if(pc.trunk)v=tag==null?1:tag;else{if(tag!=null&&tag!==pc.vlan)return;v=pc.vlan;}var key=id+"#"+v;if(seen[key])return;seen[key]=1;
   for(var p=0;p<T.ports;p++){if(p===port)continue;var l=linkAt(id,p);if(!l||!linkUp(l))continue;var q=d.cfg.ports[p];var ot;if(q.trunk)ot=v;else if(q.vlan===v)ot=null;else continue;var o=other(l,id,p);visit(o[0],o[1],ot,out,seen);}return;}
  var key2=id+":"+port+":"+tag;if(seen[key2])return;seen[key2]=1;
  if(T.rt){d.cfg.ifs.forEach(function(f,i){if(f.port===port&&(f.vlan||null)===(tag==null?null:tag))out.push({k:"rif",d:d,i:i});});return;}
  if(T.cloud){if(tag==null)out.push({k:"cloud",d:d});return;}
  if(T.host&&tag==null)out.push({k:"host",d:d});}
 function domainFrom(id,port,tag){var out=[],seen={},l=linkAt(id,port);if(!l||!linkUp(l))return out;var o=other(l,id,port);visit(o[0],o[1],tag,out,seen);return out;}
 function hostDomain(h){return domainFrom(h.id,0,null);}
 function rifDomain(r,i){var f=r.cfg.ifs[i];return domainFrom(r.id,f.port,f.vlan||null);}
 /* ---- addressing ---- */
 function rifIp(r,i){var f=r.cfg.ifs[i];if(f.client){var a=rifAddr[r.id+":"+i];return a||null;}var n=ipn(f.ip);return n==null?null:{ip:n,pfx:+f.pfx};}
 function hostAddr(h){if(h.cfg.mode==="dhcp")return leases[h.id]||null;var n=ipn(h.cfg.ip);if(n==null)return null;return {ip:n,pfx:+h.cfg.pfx||24,gw:ipn(h.cfg.gw),dns:ipn(h.cfg.dns),src:"static"};}
 function epIp(ep){if(ep.k==="host"){var a=hostAddr(ep.d);return a?a.ip:null;}if(ep.k==="rif"){var r=rifIp(ep.d,ep.i);return r?r.ip:null;}if(ep.k==="cloud")return ipn("203.0.113.1");return null;}
 function computeAddr(){leases={};rifAddr={};var used={};
  devs.filter(function(d){return TYPES[d.t].rt;}).forEach(function(r){r.cfg.ifs.forEach(function(f,i){if(f.client){var dom=rifDomain(r,i);if(dom.some(function(e){return e.k==="cloud";})){var n=Object.keys(rifAddr).length;rifAddr[r.id+":"+i]={ip:ipn("203.0.113.2")+n*4,pfx:30,gw:ipn("203.0.113.1")+n*4};}}});});
  devs.filter(function(d){return TYPES[d.t].host&&d.cfg.mode==="static";}).forEach(function(d){var n=ipn(d.cfg.ip);if(n!=null)used[n]=1;});
  devs.filter(function(d){return TYPES[d.t].host&&d.cfg.mode==="dhcp";}).forEach(function(h){var dom=hostDomain(h),srv=dom.filter(function(e){return e.k==="rif"&&e.d.cfg.ifs[e.i].dhcp.on;})[0];
   if(!srv){if(dom.length||linkAt(h.id,0))leases[h.id]={ip:ipn("169.254.0.0")+((h.id*97)%60000)+256,pfx:16,gw:null,dns:null,src:"apipa"};return;}
   var f=srv.d.cfg.ifs[srv.i],ri=rifIp(srv.d,srv.i),s=ipn(f.dhcp.start),e=ipn(f.dhcp.end);if(!ri||s==null||e==null||!same(s,ri.ip,ri.pfx)||!same(e,ri.ip,ri.pfx)||e<s){leases[h.id]={ip:ipn("169.254.0.0")+((h.id*97)%60000)+256,pfx:16,gw:null,dns:null,src:"apipa"};return;}
   for(var x=s;x<=e;x++){if(!used[x]&&x!==ri.ip){used[x]=1;leases[h.id]={ip:x,pfx:ri.pfx,gw:ri.ip,dns:ipn(f.dhcp.dns)||null,src:"dhcp",srv:srv.d.name};return;}}
   leases[h.id]={ip:ipn("169.254.0.0")+((h.id*97)%60000)+256,pfx:16,gw:null,dns:null,src:"apipa",full:true};});}
 function findIn(dom,ip){for(var i=0;i<dom.length;i++){if(epIp(dom[i])===ip)return dom[i];}return null;}
 /* ---- routing ---- */
 function routerLookup(r,dst){var best=null,bp=-1;r.cfg.routes.forEach(function(rt){var n=ipn(rt.net),v=ipn(rt.via),p=+rt.pfx;if(n==null||v==null||isNaN(p))return;if(same(dst,n,p)&&p>bp){best=v;bp=p;}});
  if(bp<0){Object.keys(rifAddr).forEach(function(k){if(+k.split(":")[0]===r.id){best=rifAddr[k].gw;bp=0;}});}return best;}
 function hop(path,d,ip){path.push({d:d,ip:ip});}
 function forward(start,dst,src){var path=[],cur=start,ttl=14;
  while(ttl-->0){
   if(cur.k==="host"){var h=cur.d,a=hostAddr(h);hop(path,h,a?a.ip:null);if(!a)return {ok:false,why:h.name+": لا يوجد عنوان IP",path:path};if(a.src==="apipa")return {ok:false,why:h.name+": لم يجد خادم DHCP فأعطى نفسه عنوان 169.254.x.x",path:path};
    if(src==null)src=a.ip;var dom=hostDomain(h);
    if(same(dst,a.ip,a.pfx)){var ep=findIn(dom,dst);if(!ep)return {ok:false,why:"لا أحد يرد على "+ips(dst)+" في الشبكة المحلية (ARP بلا جواب). تحقق من الكبل أو VLAN أو العنوان",path:path};return arrive(ep,path,src);}
    if(a.gw==null)return {ok:false,why:h.name+": الوجهة خارج شبكته ولا توجد بوابة",path:path};if(!same(a.gw,a.ip,a.pfx))return {ok:false,why:h.name+": البوابة "+ips(a.gw)+" ليست في شبكته (تحقق من القناع)",path:path};
    var g=findIn(dom,a.gw);if(!g)return {ok:false,why:"البوابة "+ips(a.gw)+" لا ترد على "+h.name,path:path};if(g.k==="host")return {ok:false,why:"البوابة "+ips(a.gw)+" جهاز عادي وليست راوتر",path:path};
    if(g.k==="cloud"){cur={k:"cloud"};continue;}cur={k:"router",d:g.d};continue;}
   if(cur.k==="router"){var r=cur.d;hop(path,r,null);var mine=r.cfg.ifs.map(function(f,i){return rifIp(r,i);});
    for(var i=0;i<mine.length;i++){if(mine[i]&&mine[i].ip===dst)return {ok:true,path:path,end:{k:"rif",d:r,i:i},src:src};}
    var outIf=-1;for(i=0;i<mine.length;i++){if(mine[i]&&same(dst,mine[i].ip,mine[i].pfx)){outIf=i;break;}}
    if(outIf>=0){var dom2=rifDomain(r,outIf),ep2=findIn(dom2,dst);if(!ep2)return {ok:false,why:r.name+": الشبكة "+ips(net(dst,mine[outIf].pfx))+" متصلة به لكن لا أحد يرد على "+ips(dst),path:path};if(r.cfg.ifs[outIf].nat&&isPriv(src))src=mine[outIf].ip;return arrive(ep2,path,src);}
    var via=routerLookup(r,dst);if(via==null)return {ok:false,why:r.name+": لا يعرف طريقاً إلى "+ips(dst)+" (أضف مساراً أو مساراً افتراضياً)",path:path};
    var vi=-1;for(i=0;i<mine.length;i++){if(mine[i]&&same(via,mine[i].ip,mine[i].pfx)){vi=i;break;}}if(vi<0)return {ok:false,why:r.name+": العنوان التالي "+ips(via)+" ليس في أي شبكة متصلة به",path:path};
    var nx=findIn(rifDomain(r,vi),via);if(!nx)return {ok:false,why:r.name+": العنوان التالي "+ips(via)+" لا يرد",path:path};if(r.cfg.ifs[vi].nat&&isPriv(src))src=mine[vi].ip;
    if(nx.k==="cloud"){cur={k:"cloud",d:nx.d};continue;}if(nx.k==="rif"){cur={k:"router",d:nx.d};continue;}return {ok:false,why:ips(via)+" جهاز عادي وليس راوتر",path:path};}
   if(cur.k==="cloud"){var cd=cur.d||devs.filter(function(d){return d.t==="internet";})[0];hop(path,cd,null);
    if(INET[ips(dst)]){if(isPriv(src))return {ok:false,why:"الطرد وصل للإنترنت بعنوان خاص "+ips(src)+" فلن يعود الرد. فعّل NAT على واجهة الراوتر نحو المزوّد",path:path};return {ok:true,path:path,end:{k:"inet",ip:dst},src:src};}
    if(isPriv(dst))return {ok:false,why:"العناوين الخاصة لا تُوجّه على الإنترنت",path:path};return {ok:false,why:"لا يوجد جهاز على الإنترنت بالعنوان "+ips(dst),path:path};}}
  return {ok:false,why:"حلقة توجيه: الطرد يدور بين الراوترات (TTL انتهى)",path:path};}
 function arrive(ep,path,src){if(ep.k==="host"){hop(path,ep.d,epIp(ep));return {ok:true,path:path,end:ep,src:src};}if(ep.k==="rif"){hop(path,ep.d,epIp(ep));return {ok:true,path:path,end:ep,src:src};}hop(path,ep.d,epIp(ep));return {ok:true,path:path,end:ep,src:src};}
 function ping(h,dst){var f=forward({k:"host",d:h},dst,null);if(!f.ok)return f;if(f.end&&f.end.k==="inet")return f;
  var back;if(f.end.k==="host")back=forward({k:"host",d:f.end.d},f.src,null);else if(f.end.k==="rif")back=forward({k:"router",d:f.end.d},f.src,f.end.d.cfg.ifs[f.end.i]?epIp(f.end):null);else back={ok:true,path:[]};
  if(!back.ok)return {ok:false,why:"الطلب وصل إلى "+ips(dst)+" لكن الرد ضاع: "+back.why,path:f.path.concat(back.path)};return {ok:true,path:f.path,back:back.path};}
 /* ---- DNS ---- */
 function resolve(h,name){name=name.toLowerCase();var a=hostAddr(h);if(!a)return {ok:false,why:"لا يوجد عنوان IP"};if(a.dns==null)return {ok:false,why:"لا يوجد خادم DNS مضبوط على "+h.name};
  var srv=devs.filter(function(d){var x=hostAddr(d);return TYPES[d.t].host&&x&&x.ip===a.dns;})[0];
  var p=ping(h,a.dns);if(!p.ok)return {ok:false,why:"خادم DNS "+ips(a.dns)+" لا يُوصل إليه: "+p.why};
  if(srv){var recs=parseRecs(srv.cfg.dnsrec||"");if(recs[name]!=null)return {ok:true,ip:recs[name],by:srv.name};if(srv.t!=="server")return {ok:false,why:ips(a.dns)+" ليس خادم DNS"};var fw=ipn(srv.cfg.fwd);if(fw==null)return {ok:false,why:srv.name+": لا يعرف "+name+" ولا يوجد خادم أعلى يحوّل إليه"};var p2=ping(srv,fw);if(!p2.ok)return {ok:false,why:srv.name+" لا يصل إلى خادم التحويل "+ips(fw)+": "+p2.why};if(INAMES[name])return {ok:true,ip:ipn(INAMES[name]),by:srv.name+" ← "+ips(fw)};return {ok:false,why:"NXDOMAIN: الاسم "+name+" غير موجود"};}
  if(INET[ips(a.dns)]){if(INAMES[name])return {ok:true,ip:ipn(INAMES[name]),by:ips(a.dns)};if(/\.local$/.test(name))return {ok:false,why:"الأسماء ‎.local‎ يعرفها خادمك الداخلي فقط، لا "+ips(a.dns)};return {ok:false,why:"NXDOMAIN: الاسم "+name+" غير موجود"};}
  var rt=devs.some(function(d){return TYPES[d.t].rt&&d.cfg.ifs.some(function(f,i){var x=rifIp(d,i);return x&&x.ip===a.dns;});});if(rt)return {ok:false,why:"الراوتر في هذا المحاكي لا يعمل خادم DNS. استعمل 8.8.8.8 أو خادمك الداخلي"};
  return {ok:false,why:ips(a.dns)+" ليس خادم DNS"};}
 function parseRecs(t){var r={};String(t).split(/\n/).forEach(function(l){var m=l.trim().split(/\s+/);if(m.length>=2){var n=ipn(m[1]);if(n!=null)r[m[0].toLowerCase()]=n;}});return r;}
 function target(h,s){var n=ipn(s);if(n!=null)return {ip:n};var d=byName(s);if(d&&TYPES[d.t].host){var a=hostAddr(d);return a?{ip:a.ip,label:d.name}:{err:d.name+" ليس له عنوان"};}if(/[a-z]/i.test(s)){var r=resolve(h,s);if(!r.ok)return {err:"Ping request could not find host "+s+". ("+r.why+")"};return {ip:r.ip,label:s,by:r.by};}return {err:"عنوان غير صالح: "+s};}
 /* ---- validation ---- */
 function validate(){var errs=[],warns=[],seen={};
  devs.forEach(function(d){var T=TYPES[d.t];
   if(!links.some(function(l){return l.a[0]===d.id||l.b[0]===d.id;})&&!T.cloud)warns.push(d.name+": غير موصول بأي شيء");
   if(T.host){var a=hostAddr(d);if(d.cfg.mode==="static"){if(d.cfg.ip&&ipn(d.cfg.ip)==null)errs.push(d.name+": العنوان «"+d.cfg.ip+"» غير صالح");if(d.cfg.gw&&ipn(d.cfg.gw)==null)errs.push(d.name+": البوابة غير صالحة");}
    if(a&&a.src!=="apipa"){var k=a.ip;if(seen[k])errs.push("تعارض عناوين: "+seen[k]+" و "+d.name+" على "+ips(k));seen[k]=d.name;if(a.pfx<31&&(a.ip===net(a.ip,a.pfx)||a.ip===bcast(a.ip,a.pfx)))errs.push(d.name+": "+ips(a.ip)+" عنوان "+(a.ip===net(a.ip,a.pfx)?"الشبكة":"البث")+" ولا يُعطى لجهاز");if(a.gw!=null&&!same(a.gw,a.ip,a.pfx))errs.push(d.name+": البوابة "+ips(a.gw)+" خارج شبكته /"+a.pfx);}
    if(a&&a.src==="apipa")warns.push(d.name+": يطلب عنواناً تلقائياً ولم يجد خادم DHCP");
    var wl=links.filter(function(l){return (l.a[0]===d.id||l.b[0]===d.id)&&isWifi(l);})[0];if(wl&&!linkUp(wl))errs.push(d.name+": لم يتصل بالشبكة اللاسلكية (اسم الشبكة أو كلمة السر)");}
   if(T.rt){var subs={};d.cfg.ifs.forEach(function(f,i){var r=rifIp(d,i);if(f.client&&!r)warns.push(d.name+": الواجهة على المنفذ "+(f.port+1)+" تنتظر عنواناً من المزوّد لكنها غير موصولة به");if(!f.client&&f.ip&&ipn(f.ip)==null)errs.push(d.name+": عنوان واجهة غير صالح");if(r){var nk=net(r.ip,r.pfx)+"/"+r.pfx;if(subs[nk])errs.push(d.name+": واجهتان في نفس الشبكة "+ips(net(r.ip,r.pfx))+"/"+r.pfx);subs[nk]=1;if(seen[r.ip])errs.push("تعارض عناوين: "+seen[r.ip]+" و "+d.name+" على "+ips(r.ip));seen[r.ip]=d.name;}
    if(f.vlan){var l=linkAt(d.id,f.port),o=l&&other(l,d.id,f.port),od=o&&dev(o[0]);if(od&&TYPES[od.t].sw&&!od.cfg.ports[o[1]].trunk)errs.push(d.name+": واجهة VLAN "+f.vlan+" موصولة بمنفذ "+(o[1]+1)+" في "+od.name+" وهو ليس Trunk");}
    if(f.dhcp.on){var s=ipn(f.dhcp.start),e=ipn(f.dhcp.end);if(!r||s==null||e==null||!same(s,r.ip,r.pfx)||!same(e,r.ip,r.pfx))errs.push(d.name+": مجال DHCP يجب أن يكون داخل شبكة الواجهة "+(r?ips(net(r.ip,r.pfx))+"/"+r.pfx:""));}});}
   if(d.t==="ap"){if(!d.cfg.ssid)warns.push(d.name+": بلا اسم شبكة SSID");if(d.cfg.sec==="open")warns.push(d.name+": شبكة مفتوحة بلا كلمة سر: أي شخص يدخل");else if(d.cfg.sec==="wep")errs.push(d.name+": WEP مكسور منذ سنوات، استعمل WPA2 أو WPA3");else if((d.cfg.pass||"").length<8)errs.push(d.name+": كلمة سر Wi‑Fi أقل من 8 أحرف");}});
  return {errs:errs,warns:warns};}
 /* ---- render ---- */
 var W=900,Hh=480;
 function render(){computeAddr();renderSvg();renderPanel();var v=validate();probs.innerHTML="";if(!devs.length){}else if(!v.errs.length&&!v.warns.length)U.el("div","ok","✓ لا مشاكل ظاهرة في الإعدادات",probs);v.errs.forEach(function(e){U.el("div","er",null,probs).textContent="✗ "+e;});v.warns.forEach(function(w){U.el("div","wn",null,probs).textContent="⚠ "+w;});emit();}
 function portPos(d,p){var n=TYPES[d.t].ports,ang=(p/(n))*Math.PI*2-Math.PI/2;return {x:d.x+Math.cos(ang)*34,y:d.y+Math.sin(ang)*30};}
 function renderSvg(){var g='<defs><filter id="nglow"><feGaussianBlur stdDeviation="3"/></filter></defs>';
  links.forEach(function(l,li){var A=dev(l.a[0]),B=dev(l.b[0]);if(!A||!B)return;var wifi=isWifi(l),up=linkUp(l),col=COLORS[0],trunk=false;
   [[A,l.a[1]],[B,l.b[1]]].forEach(function(e){if(TYPES[e[0].t].sw){var pc=e[0].cfg.ports[e[1]];if(pc.trunk)trunk=true;else col=vcolor(pc.vlan);}});
   if(trunk)col="#c084fc";
   g+='<line class="nlink" data-l="'+li+'" x1="'+A.x+'" y1="'+A.y+'" x2="'+B.x+'" y2="'+B.y+'" stroke="'+(up?col:"#ef4444")+'" stroke-width="'+(trunk?6:3)+'" stroke-dasharray="'+(wifi?"6 6":"")+'" stroke-opacity="'+(up?.9:.5)+'"/>';
   var mx=(A.x+B.x)/2,my=(A.y+B.y)/2;if(trunk)g+=U.txt(mx,my-6,"Trunk",{size:10,anchor:"middle",fill:"#c084fc"});else if(wifi)g+=U.txt(mx,my-6,up?"Wi‑Fi":"Wi‑Fi ✕",{size:10,anchor:"middle",fill:up?"var(--muted)":"#ef4444"});
   [[A,l.a[1],B],[B,l.b[1],A]].forEach(function(e){if(!TYPES[e[0].t].sw&&!TYPES[e[0].t].rt)return;var dx=e[2].x-e[0].x,dy=e[2].y-e[0].y,dd=Math.hypot(dx,dy)||1;var px=e[0].x+dx/dd*44,py=e[0].y+dy/dd*44;var lab=String(e[1]+1);if(TYPES[e[0].t].sw){var pc=e[0].cfg.ports[e[1]];lab+=pc.trunk?" T":(pc.vlan!==1?" v"+pc.vlan:"");}g+='<circle cx="'+px+'" cy="'+py+'" r="9" fill="var(--surface)" stroke="currentColor" stroke-opacity=".3"/>'+U.txt(px,py+3.5,lab,{size:8.5,anchor:"middle"});});});
  devs.forEach(function(d){var T=TYPES[d.t],a=T.host?hostAddr(d):null,isSel=sel===d,isFrom=connFrom===d;
   g+='<g class="ndev" data-id="'+d.id+'" transform="translate('+d.x+' '+d.y+')"><rect x="-32" y="-26" width="64" height="52" rx="12" fill="'+(T.cloud?"#1e3a5f":T.rt?"#3b2f12":T.sw?"#123b2b":"var(--surface2)")+'" stroke="'+(isFrom?"#facc15":isSel?"var(--accent)":"currentColor")+'" stroke-opacity="'+(isSel||isFrom?1:.25)+'" stroke-width="'+(isSel||isFrom?3:1.5)+'"/>'+U.txt(0,6,T.ic,{size:24,anchor:"middle"})+U.txt(0,40,d.name,{size:11.5,anchor:"middle",weight:700});
   if(a)g+=U.txt(0,54,ips(a.ip)+"/"+a.pfx,{size:10,anchor:"middle",fill:a.src==="apipa"?"#ef4444":a.src==="dhcp"?"#34d399":"var(--muted)"});
   if(T.rt){var lines=d.cfg.ifs.map(function(f,i){var r=rifIp(d,i);return r?(f.vlan?"v"+f.vlan+" ":"")+ips(r.ip):"";}).filter(Boolean);lines.slice(0,3).forEach(function(t,k){g+=U.txt(0,54+k*12,t,{size:9.5,anchor:"middle",fill:"var(--muted)"});});}
   if(d.t==="ap"&&d.cfg.ssid)g+=U.txt(0,54,"«"+d.cfg.ssid+"»",{size:10,anchor:"middle",fill:"var(--muted)"});
   g+='</g>';});
  g+='<g id="npkt"></g>';
  svgWrap.innerHTML='<svg viewBox="0 0 '+W+' '+Hh+'" xmlns="http://www.w3.org/2000/svg">'+g+'</svg>';var svg=svgWrap.firstChild;
  svg.querySelectorAll(".nlink").forEach(function(ln){ln.style.cursor="pointer";ln.addEventListener("click",function(ev){ev.stopPropagation();if(!connectMode){flash("فعّل «وضع التوصيل» لحذف الكبل");return;}links.splice(+ln.dataset.l,1);render();});});
  svg.querySelectorAll(".ndev").forEach(function(gg){var d=dev(+gg.dataset.id),drag=null;gg.style.cursor="grab";
   gg.addEventListener("pointerdown",function(ev){ev.preventDefault();var pt=toSvg(svg,ev);drag={dx:pt.x-d.x,dy:pt.y-d.y,moved:false};gg.setPointerCapture(ev.pointerId);});
   gg.addEventListener("pointermove",function(ev){if(!drag)return;var pt=toSvg(svg,ev);var nx=Math.max(40,Math.min(W-40,pt.x-drag.dx)),ny=Math.max(32,Math.min(Hh-64,pt.y-drag.dy));if(Math.abs(nx-d.x)+Math.abs(ny-d.y)>2)drag.moved=true;d.x=nx;d.y=ny;gg.setAttribute("transform","translate("+d.x+" "+d.y+")");redrawLinks(svg);});
   gg.addEventListener("pointerup",function(){if(!drag)return;var m=drag.moved;drag=null;if(m){renderSvg();return;}if(connectMode){if(!connFrom){connFrom=d;renderSvg();}else{var a=connFrom;connFrom=null;connect(a,d);}}else{sel=d;render();}});});}
 function redrawLinks(svg){svg.querySelectorAll(".nlink").forEach(function(ln){var l=links[+ln.dataset.l],A=dev(l.a[0]),B=dev(l.b[0]);ln.setAttribute("x1",A.x);ln.setAttribute("y1",A.y);ln.setAttribute("x2",B.x);ln.setAttribute("y2",B.y);});}
 function toSvg(svg,ev){var p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
 /* ---- packet animation ---- */
 function physPath(a,b){if(a===b)return [a];var prev={},q=[a],seen={};seen[a.id]=1;while(q.length){var c=q.shift();if(c===b)break;links.forEach(function(l){if(!linkUp(l))return;var o=null;if(l.a[0]===c.id)o=dev(l.b[0]);else if(l.b[0]===c.id)o=dev(l.a[0]);if(o&&!seen[o.id]){seen[o.id]=1;prev[o.id]=c;q.push(o);}});}if(!seen[b.id])return [a,b];var p=[b];while(p[0]!==a)p.unshift(prev[p[0].id]);return p;}
 function animate(path,ok){var svg=svgWrap.firstChild,g=svg&&svg.querySelector("#npkt");if(!g||!path.length)return;var pts=[];for(var i=0;i<path.length;i++){if(i===0){pts.push(path[0].d);continue;}var seg=physPath(path[i-1].d,path[i].d);seg.slice(1).forEach(function(d){pts.push(d);});}
  if(anim)cancelAnimationFrame(anim);var t0=performance.now(),dur=420*Math.max(1,pts.length-1),dot=document.createElementNS("http://www.w3.org/2000/svg","circle");dot.setAttribute("r","8");dot.setAttribute("fill",ok?"#34d399":"#ef4444");dot.setAttribute("filter","url(#nglow)");var core=document.createElementNS("http://www.w3.org/2000/svg","circle");core.setAttribute("r","5");core.setAttribute("fill","#fff");g.innerHTML="";g.appendChild(dot);g.appendChild(core);
  (function step(now){var t=Math.min(1,(now-t0)/dur),f=t*(pts.length-1),k=Math.min(pts.length-2,Math.floor(f)),u=f-k;if(pts.length===1){k=0;u=0;}var A=pts[k],B=pts[Math.min(pts.length-1,k+1)],x=A.x+(B.x-A.x)*u,y=A.y+(B.y-A.y)*u;[dot,core].forEach(function(c){c.setAttribute("cx",x);c.setAttribute("cy",y);});if(t<1)anim=requestAnimationFrame(step);else setTimeout(function(){g.innerHTML="";},700);})(t0);}
 /* ---- panel ---- */
 function field(parent,label,val,on,opt){var r=U.el("div","cpin",null,parent);U.el("span",null,label,r);var i;if(opt&&opt.sel){i=document.createElement("select");opt.sel.forEach(function(o){var e=document.createElement("option");e.value=o[0];e.textContent=o[1];if(String(o[0])===String(val))e.selected=true;i.appendChild(e);});i.onchange=function(){on(i.value);};}
  else if(opt&&opt.check){i=document.createElement("input");i.type="checkbox";i.checked=!!val;i.onchange=function(){on(i.checked);};}
  else if(opt&&opt.area){i=document.createElement("textarea");i.value=val||"";i.rows=3;i.placeholder=opt.ph||"";i.dir="ltr";i.onchange=function(){on(i.value);};}
  else{i=document.createElement("input");i.type=opt&&opt.num?"number":"text";i.value=val==null?"":val;i.dir="ltr";if(opt&&opt.ph)i.placeholder=opt.ph;i.onchange=function(){on(i.type==="number"?+i.value:i.value.trim());};}
  r.appendChild(i);return i;}
 function pfxSel(){var o=[];for(var p=8;p<=30;p++)o.push([p,"/"+p+"  ("+ips(mask(p))+")"]);return o;}
 function renderPanel(){panel.innerHTML="";if(!sel||devs.indexOf(sel)<0){panel.innerHTML='<p class="note">اضغط أي جهاز لضبطه. للحواسيب والخوادم يظهر هنا موجّه أوامر أيضاً.</p>';return;}var d=sel,T=TYPES[d.t];
  var cfgBox=U.el("div","ncfg",null,panel),h=U.el("div","cch",null,cfgBox);U.el("b",null,T.ic+" "+d.name+" — "+T.n,h);var x=U.el("button","cx","🗑 حذف",h);x.type="button";x.onclick=function(){links=links.filter(function(l){return l.a[0]!==d.id&&l.b[0]!==d.id;});devs.splice(devs.indexOf(d),1);sel=null;render();};
  field(cfgBox,"الاسم",d.name,function(v){if(v&&!byName(v))d.name=v;render();});
  if(T.host){field(cfgBox,"العنوان",d.cfg.mode,function(v){d.cfg.mode=v;render();},{sel:[["static","ثابت (يدوي)"],["dhcp","تلقائي (DHCP)"]]});
   if(d.cfg.mode==="static"){field(cfgBox,"IP",d.cfg.ip,function(v){d.cfg.ip=v;render();},{ph:"192.168.1.10"});field(cfgBox,"القناع",d.cfg.pfx,function(v){d.cfg.pfx=+v;render();},{sel:pfxSel()});field(cfgBox,"البوابة",d.cfg.gw,function(v){d.cfg.gw=v;render();},{ph:"192.168.1.1"});field(cfgBox,"DNS",d.cfg.dns,function(v){d.cfg.dns=v;render();},{ph:"8.8.8.8"});}
   else{var a=hostAddr(d);U.el("div","note",a?(a.src==="dhcp"?"أخذ من "+a.srv+": "+ips(a.ip)+"/"+a.pfx+" · البوابة "+ips(a.gw)+(a.dns!=null?" · DNS "+ips(a.dns):" · بلا DNS"):"لم يجد خادم DHCP: عنوان "+ips(a.ip)+" (APIPA)"):"غير موصول",cfgBox);}
   if(T.wifi){field(cfgBox,"اسم Wi‑Fi",d.cfg.ssid,function(v){d.cfg.ssid=v;render();},{ph:"Station-WiFi"});field(cfgBox,"كلمة السر",d.cfg.pass,function(v){d.cfg.pass=v;render();});}
   if(d.t==="server"){U.el("h4",null,"خادم DNS (سجلات: الاسم ثم العنوان في كل سطر)",cfgBox);field(cfgBox,"السجلات",d.cfg.dnsrec,function(v){d.cfg.dnsrec=v;render();},{area:true,ph:"nas.local 192.168.10.5"});field(cfgBox,"تحويل لـ",d.cfg.fwd,function(v){d.cfg.fwd=v;render();},{ph:"8.8.8.8"});}
   consoleUI(d);}
  if(T.sw){if(d.t==="ap"){field(cfgBox,"اسم الشبكة SSID",d.cfg.ssid,function(v){d.cfg.ssid=v;render();},{ph:"Station-WiFi"});field(cfgBox,"الحماية",d.cfg.sec,function(v){d.cfg.sec=v;render();},{sel:[["open","مفتوحة (بلا حماية)"],["wep","WEP (قديمة)"],["wpa2","WPA2"],["wpa3","WPA3"]]});if(d.cfg.sec!=="open")field(cfgBox,"كلمة السر",d.cfg.pass,function(v){d.cfg.pass=v;render();});}
   var tw=U.el("div","tablewrap",null,cfgBox),tbl='<table class="t"><thead><tr><th>المنفذ</th><th>موصول بـ</th><th>VLAN</th><th>Trunk</th></tr></thead><tbody>';for(var p=0;p<TYPES[d.t].ports;p++){var l=linkAt(d.id,p),o=l?dev(other(l,d.id,p)[0]):null;tbl+='<tr><td>'+(p+1)+'</td><td>'+(o?o.name:"—")+'</td><td><input type="number" min="1" max="4094" data-v="'+p+'" value="'+d.cfg.ports[p].vlan+'" style="width:70px"'+(d.cfg.ports[p].trunk?" disabled":"")+'></td><td><input type="checkbox" data-t="'+p+'"'+(d.cfg.ports[p].trunk?" checked":"")+'></td></tr>';}tw.innerHTML=tbl+"</tbody></table>";
   tw.querySelectorAll("[data-v]").forEach(function(i){i.onchange=function(){d.cfg.ports[+i.dataset.v].vlan=Math.max(1,+i.value||1);render();};});tw.querySelectorAll("[data-t]").forEach(function(i){i.onchange=function(){d.cfg.ports[+i.dataset.t].trunk=i.checked;render();};});}
  if(T.rt){U.el("h4",null,"الواجهات",cfgBox);d.cfg.ifs.forEach(function(f,i){var b=U.el("div","nif",null,cfgBox),hh=U.el("div","cch",null,b);U.el("b",null,"المنفذ "+(f.port+1)+(f.vlan?" · VLAN "+f.vlan:""),hh);var xx=U.el("button","cx","✕",hh);xx.type="button";xx.onclick=function(){d.cfg.ifs.splice(i,1);render();};
    field(b,"المنفذ",f.port,function(v){f.port=+v;render();},{sel:[0,1,2,3].map(function(q){var l=linkAt(d.id,q),o=l?dev(other(l,d.id,q)[0]):null;return [q,(q+1)+(o?" → "+o.name:"")];})});
    field(b,"VLAN (فرعية)",f.vlan||"",function(v){f.vlan=+v||null;render();},{num:true,ph:"بدون"});
    field(b,"من المزوّد",f.client,function(v){f.client=v;render();},{check:true});
    if(!f.client){field(b,"IP",f.ip,function(v){f.ip=v;render();},{ph:"192.168.1.1"});field(b,"القناع",f.pfx,function(v){f.pfx=+v;render();},{sel:pfxSel()});}else{var ra=rifIp(d,i);U.el("div","note",ra?"أخذ "+ips(ra.ip)+"/30 والبوابة "+ips(ra.gw):"تنتظر وصلة إلى الإنترنت",b);}
    field(b,"NAT للخارج",f.nat,function(v){f.nat=v;render();},{check:true});
    if(!f.client){field(b,"خادم DHCP",f.dhcp.on,function(v){f.dhcp.on=v;render();},{check:true});if(f.dhcp.on){field(b,"من",f.dhcp.start,function(v){f.dhcp.start=v;render();},{ph:"192.168.1.100"});field(b,"إلى",f.dhcp.end,function(v){f.dhcp.end=v;render();},{ph:"192.168.1.200"});field(b,"DNS يُعطى",f.dhcp.dns,function(v){f.dhcp.dns=v;render();},{ph:"8.8.8.8"});}}});
   var add=U.el("button","btn","+ واجهة",cfgBox);add.type="button";add.onclick=function(){var used=d.cfg.ifs.map(function(f){return f.port;}),p=[0,1,2,3].filter(function(q){return used.indexOf(q)<0;})[0];d.cfg.ifs.push(normIf({port:p==null?0:p}));render();};
   U.el("h4",null,"جدول التوجيه (المسارات الثابتة)",cfgBox);var rt=U.el("div",null,null,cfgBox);
   d.cfg.routes.forEach(function(r,i){var row=U.el("div","crule",null,rt);U.el("span",null,"إلى",row);var a=document.createElement("input");a.value=r.net;a.dir="ltr";a.placeholder="10.2.2.0";a.style.width="120px";a.onchange=function(){r.net=a.value.trim();render();};row.appendChild(a);var pp=document.createElement("select");pfxSel().concat([[0,"/0 (كل شيء: افتراضي)"]]).forEach(function(o){var e=document.createElement("option");e.value=o[0];e.textContent=o[1];if(+o[0]===+r.pfx)e.selected=true;pp.appendChild(e);});pp.onchange=function(){r.pfx=+pp.value;render();};row.appendChild(pp);U.el("span",null,"عبر",row);var v=document.createElement("input");v.value=r.via;v.dir="ltr";v.placeholder="172.16.0.2";v.style.width="120px";v.onchange=function(){r.via=v.value.trim();render();};row.appendChild(v);var xx=U.el("button","cx","✕",row);xx.type="button";xx.onclick=function(){d.cfg.routes.splice(i,1);render();};});
   var ar=U.el("button","btn","+ مسار",cfgBox);ar.type="button";ar.onclick=function(){d.cfg.routes.push({net:"",pfx:24,via:""});render();};
   var conn=d.cfg.ifs.map(function(f,i){var r=rifIp(d,i);return r?"C  "+ips(net(r.ip,r.pfx))+"/"+r.pfx+"  متصلة مباشرة (المنفذ "+(f.port+1)+(f.vlan?" v"+f.vlan:"")+")":null;}).filter(Boolean),st=d.cfg.routes.filter(function(r){return ipn(r.net)!=null&&ipn(r.via)!=null;}).map(function(r){return "S  "+r.net+"/"+r.pfx+"  عبر "+r.via;});Object.keys(rifAddr).forEach(function(k){if(+k.split(":")[0]===d.id)st.push("S* 0.0.0.0/0  عبر "+ips(rifAddr[k].gw)+" (من المزوّد)");});
   var rc=U.el("div","code",null,cfgBox);rc.textContent=(d.name+"# show ip route\n")+(conn.concat(st).join("\n")||"(فارغ)");}
  if(T.cloud){U.el("p","note","هذا يمثل مزوّد الإنترنت: يعطي واجهة الراوتر المتصلة به عنواناً عاماً تلقائياً (فعّل «من المزوّد» على الواجهة). خلفه: 8.8.8.8 و google.com و example.com وغيرها.",cfgBox);}}
 /* ---- console ---- */
 function consoleUI(d){var box=U.el("div","nconsole",null,panel);U.el("b",null,"موجّه الأوامر في "+d.name,box);var out=U.el("div","term",null,box);out.style.height="230px";var row=U.el("div","termbar",null,box);
  ["ipconfig","ping ","tracert ","nslookup ","arp -a","ipconfig /renew"].forEach(function(c){var b=U.el("button",null,"",row);b.textContent=c.trim();b.type="button";b.onclick=function(){inp.value=c;inp.focus();};});
  var line=U.el("div","ln",null,out);line.dir="ltr";var pr=U.el("span","pr","C:\\> ",line),inp=document.createElement("input");inp.autocomplete="off";inp.spellcheck=false;line.appendChild(inp);
  (consoleLog[d.id]||[]).forEach(function(l){add(l[0],l[1]);});
  function add(t,c){var e=document.createElement("div");e.className="ln"+(c?" "+c:"");e.dir="auto";e.textContent=t;out.insertBefore(e,line);}
  function say(t,c){(consoleLog[d.id]=consoleLog[d.id]||[]).push([t,c||""]);add(t,c);}
  inp.addEventListener("keydown",function(e){if(e.key!=="Enter")return;var cmd=inp.value.trim();inp.value="";say("C:\\> "+cmd);run(cmd);out.scrollTop=out.scrollHeight;});
  out.onclick=function(){inp.focus({preventScroll:true});};
  function run(cmd){var p=cmd.split(/\s+/),c=(p[0]||"").toLowerCase(),a=hostAddr(d);
   if(!c)return;
   if(c==="ipconfig"){if(p[1]==="/renew"){computeAddr();a=hostAddr(d);render();say(d.cfg.mode==="dhcp"?(a&&a.src==="dhcp"?"تم تجديد العنوان من "+a.srv:"لم يُعثر على خادم DHCP"):"العنوان ثابت: لا يوجد ما يُجدد");return;}
    var mac="00-1A-2B-"+("0"+(d.id*7%256).toString(16)).slice(-2).toUpperCase()+"-"+("0"+(d.id*13%256).toString(16)).slice(-2).toUpperCase()+"-"+("0"+(d.id*29%256).toString(16)).slice(-2).toUpperCase();
    say("Ethernet adapter:\n   Physical Address . . . : "+mac+"\n   DHCP Enabled . . . . . : "+(d.cfg.mode==="dhcp"?"Yes":"No")+"\n   IPv4 Address . . . . . : "+(a?ips(a.ip):"(none)")+(a&&a.src==="apipa"?"  (Autoconfiguration — APIPA)":"")+"\n   Subnet Mask  . . . . . : "+(a?ips(mask(a.pfx)):"")+"\n   Default Gateway  . . . : "+(a&&a.gw!=null?ips(a.gw):"")+"\n   DNS Servers  . . . . . : "+(a&&a.dns!=null?ips(a.dns):""));U.emit("netcmd",{c:"ipconfig"});return;}
   if(c==="ping"||c==="tracert"||c==="traceroute"){if(!p[1]){say("الاستعمال: "+c+" عنوان-أو-اسم","er");return;}var t=target(d,p[1]);if(t.err){say(t.err,"er");return;}if(t.by)say("الاسم "+p[1]+" = "+ips(t.ip)+" (أجاب: "+t.by+")");
    var r=ping(d,t.ip);if(c==="ping"){if(r.ok){say("Pinging "+ips(t.ip)+" with 32 bytes of data:");for(var i=0;i<4;i++)say("Reply from "+ips(t.ip)+": bytes=32 time="+(r.path.length*1+((i*3)%2))+"ms TTL="+(64-r.path.filter(function(x){return TYPES[x.d.t].rt;}).length));say("Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)","ok");okPings++;}else{say("Request timed out. × 4","er");say("السبب: "+r.why,"er");}}
    else{var k=1;r.path.slice(1).forEach(function(x){if(TYPES[x.d.t].rt||TYPES[x.d.t].cloud||TYPES[x.d.t].host){var ipx=x.ip!=null?ips(x.ip):(TYPES[x.d.t].rt?"("+x.d.name+")":x.d.name);say("  "+(k++)+"    1 ms   "+x.d.name+"  "+ipx);}});if(!r.ok){say("  "+k+"    *    *    *   Request timed out.","er");say("السبب: "+r.why,"er");}else say("Trace complete.","ok");}
    animate(r.path,r.ok);U.emit("netcmd",{c:c,ok:r.ok,to:p[1]});emit();return;}
   if(c==="nslookup"){if(!p[1]){say("الاستعمال: nslookup اسم","er");return;}var rr=resolve(d,p[1]);if(rr.ok){say("Server:  "+(a&&a.dns!=null?ips(a.dns):"")+"\nName:    "+p[1]+"\nAddress: "+ips(rr.ip));}else say("*** "+rr.why,"er");U.emit("netcmd",{c:"nslookup",ok:rr.ok});return;}
   if(c==="arp"){var dom=hostDomain(d);if(!dom.length){say("No ARP Entries Found.");return;}say("Interface: "+(a?ips(a.ip):"")+"\n  Internet Address      Physical Address      Type");dom.forEach(function(e){var ip=epIp(e);if(ip!=null&&(!a||same(ip,a.ip,a.pfx)))say("  "+ips(ip).padEnd(22)+("00-1a-2b-"+(e.d.id*7%256).toString(16).padStart(2,"0")+"-"+(e.d.id*13%256).toString(16).padStart(2,"0")+"-"+(e.d.id*29%256).toString(16).padStart(2,"0")).padEnd(22)+"dynamic");});U.emit("netcmd",{c:"arp"});return;}
   if(c==="cls"||c==="clear"){consoleLog[d.id]=[];out.querySelectorAll(".ln").forEach(function(x){if(x!==line)x.remove();});return;}
   if(c==="help")return say("الأوامر: ipconfig ، ipconfig /renew ، ping عنوان أو اسم ، tracert ، nslookup اسم ، arp -a ، cls");
   say("'"+c+"' is not recognized. اكتب help","er");}}
 /* ---- tests ---- */
 runT.onclick=function(){computeAddr();testOut.innerHTML="";var all=true,res=[];
  if(proj.need){proj.need.forEach(function(n){var c=devs.filter(function(d){return d.t===n[0];}).length;if(c<n[1]){all=false;res.push([false,"ينقصك: "+TYPES[n[0]].n+" ("+c+" من "+n[1]+")"]);}});}
  var v=validate();if(v.errs.length){all=false;res.push([false,"أخطاء إعداد: "+v.errs.length+" (انظر القائمة أعلاه)"]);}
  proj.tests.forEach(function(t){var ok=false;
   if(t[0]==="@vlan"){var sws=devs.filter(function(d){return d.t==="switch"&&(!t[1]||d.name===t[1]);});ok=sws.some(function(s){var vs={};s.cfg.ports.forEach(function(p,i){if(!p.trunk&&linkAt(s.id,i))vs[p.vlan]=1;});return vs[10]&&vs[20]&&s.cfg.ports.some(function(p){return p.trunk;});});}
   else if(t[0]==="@wifisec"){ok=devs.some(function(d){return d.t==="ap"&&(d.cfg.sec==="wpa2"||d.cfg.sec==="wpa3")&&(d.cfg.pass||"").length>=8;});}
   else{var h=byName(t[0]);if(!h){res.push([false,t[3]+" — لا يوجد جهاز باسم "+t[0]]);all=false;return;}
    if(t[1]==="@dhcp"){var a=hostAddr(h);ok=h.cfg.mode==="dhcp"&&a&&a.src==="dhcp";}
    else{var tg=target(h,t[1]);if(tg.err)ok=false;else ok=ping(h,tg.ip).ok;}}
   if(ok!==t[2])all=false;res.push([ok===t[2],t[3]]);});
  res.forEach(function(r){U.el("div",r[0]?"ok":"er",null,testOut).textContent=(r[0]?"✓ ":"✗ ")+r[1];});
  if(all){done=true;U.el("div","ok",null,testOut).innerHTML="<b>🎉 الشبكة تعمل كما هو مطلوب!</b>";if(!el._cel){el._cel=1;U.event("netproj",pkey);}}emit();};
 function emit(){U.emit("netsim",{project:pkey,done:done,n:devs.length,links:links.length,pings:okPings,valid:!validate().errs.length,types:devs.map(function(d){return d.t;}).join(",")});}
 if(proj&&proj.preset)load(proj.preset);
 el._api={devs:function(){return devs;},links:function(){return links;},byName:byName,add:function(t,o){return addDev(t,o);},link:function(a,pa,b,pb){links.push({a:[byName(a).id,pa],b:[byName(b).id,pb]});},render:render,test:function(){runT.onclick();return testOut.textContent;},ping:function(a,b){computeAddr();var h=byName(a),t=target(h,b);return t.err||ping(h,t.ip);},normIf:normIf};
 render();};
window.SA_NETPROJ=PROJ;
})();
