(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1));}

/* ===================== packet analyzer ===================== */
function mac(s){return s.split(":").map(function(h){return parseInt(h,16);});}
function ip4(s){return s.split(".").map(Number);}
function u8(n){return [n&255];}function u16(n){return [(n>>8)&255,n&255];}function u32(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];}
function str(s){return Array.from(new TextEncoder().encode(s));}
var PC="d8:3a:dd:12:34:56",GW="00:1a:2b:3c:4d:5e",BC="ff:ff:ff:ff:ff:ff";
function eth(d,s,type){return {t:"Ethernet II (الطبقة 2)",f:[["الوجهة MAC",d,mac(d)],["المصدر MAC",s,mac(s)],["النوع",type===0x0806?"ARP (0x0806)":"IPv4 (0x0800)",u16(type)]]};}
function ipv4(src,dst,proto,len){return {t:"IPv4 (الطبقة 3)",f:[["الإصدار وطول الرأس","4، 20 بايت",u8(0x45)],["نوع الخدمة","0",u8(0)],["الطول الكلي",String(len),u16(len)],["المعرّف","0x1c46",u16(0x1c46)],["أعلام وإزاحة","لا تجزئة",u16(0x4000)],["TTL","64 (يُطرح 1 عند كل راوتر)",u8(64)],["البروتوكول",proto===6?"TCP (6)":proto===17?"UDP (17)":"ICMP (1)",u8(proto)],["مجموع التحقق","0xb1e6",u16(0xb1e6)],["المصدر IP",src,ip4(src)],["الوجهة IP",dst,ip4(dst)]]};}
function udp(sp,dp,len){return {t:"UDP (الطبقة 4)",f:[["منفذ المصدر",String(sp),u16(sp)],["منفذ الوجهة",dp+(dp===53?" (DNS)":dp===67?" (DHCP خادم)":""),u16(dp)],["الطول",String(len),u16(len)],["مجموع التحقق","0x0000",u16(0)]]};}
function tcp(sp,dp,seq,ack,flags,fl){return {t:"TCP (الطبقة 4)",f:[["منفذ المصدر",String(sp),u16(sp)],["منفذ الوجهة",dp+(dp===443?" (HTTPS)":dp===80?" (HTTP)":""),u16(dp)],["الرقم التسلسلي",String(seq),u32(seq)],["رقم الإقرار",String(ack),u32(ack)],["الأعلام",fl,u16(0x5000|flags)],["النافذة","64240",u16(64240)],["مجموع التحقق","0x8e21",u16(0x8e21)],["المؤشر العاجل","0",u16(0)]]};}
function dnsname(n){var o=[];n.split(".").forEach(function(p){o.push(p.length);o=o.concat(str(p));});o.push(0);return o;}
var PKTS=[
 {src:"192.168.1.10",dst:"Broadcast",pr:"ARP",info:"من يملك 192.168.1.1؟ أخبر 192.168.1.10",L:[eth(BC,PC,0x0806),{t:"ARP",f:[["نوع العتاد","Ethernet (1)",u16(1)],["نوع البروتوكول","IPv4",u16(0x0800)],["الأطوال","6 و 4",[6,4]],["العملية","طلب (1)",u16(1)],["MAC المرسل",PC,mac(PC)],["IP المرسل","192.168.1.10",ip4("192.168.1.10")],["MAC الهدف","00:00:00:00:00:00 (مجهول)",mac("00:00:00:00:00:00")],["IP الهدف","192.168.1.1",ip4("192.168.1.1")]]}],why:"جهازك يريد إرسال شيء للبوابة، لكنه لا يعرف عنوان MAC الخاص بها. فيسأل الجميع (بث)."},
 {src:"192.168.1.1",dst:"192.168.1.10",pr:"ARP",info:"192.168.1.1 عند "+GW,L:[eth(PC,GW,0x0806),{t:"ARP",f:[["نوع العتاد","Ethernet (1)",u16(1)],["نوع البروتوكول","IPv4",u16(0x0800)],["الأطوال","6 و 4",[6,4]],["العملية","رد (2)",u16(2)],["MAC المرسل",GW,mac(GW)],["IP المرسل","192.168.1.1",ip4("192.168.1.1")],["MAC الهدف",PC,mac(PC)],["IP الهدف","192.168.1.10",ip4("192.168.1.10")]]}],why:"الراوتر يرد مباشرة (ليس بثاً). الآن يحفظ جهازك الجواب في جدول ARP."},
 {src:"192.168.1.10",dst:"192.168.1.1",pr:"DNS",info:"استعلام A عن google.com",L:[eth(GW,PC,0x0800),ipv4("192.168.1.10","192.168.1.1",17,56),udp(51234,53,36),{t:"DNS (الطبقة 7)",f:[["المعرّف","0x3a7f",u16(0x3a7f)],["الأعلام","استعلام عادي، أريد بحثاً متكرراً",u16(0x0100)],["عدد الأسئلة","1",u16(1)],["الأجوبة والسجلات","0، 0، 0",[0,0,0,0,0,0]],["الاسم","google.com",dnsname("google.com")],["النوع","A (IPv4)",u16(1)],["الفئة","IN",u16(1)]]}],why:"لاحظ: MAC الوجهة هو الراوتر، و IP الوجهة هو الراوتر أيضاً لأنه خادم DNS هنا. المنفذ 53 على UDP."},
 {src:"192.168.1.1",dst:"192.168.1.10",pr:"DNS",info:"رد: google.com = 142.250.185.78",L:[eth(PC,GW,0x0800),ipv4("192.168.1.1","192.168.1.10",17,72),udp(53,51234,52),{t:"DNS (الطبقة 7)",f:[["المعرّف","0x3a7f (نفس السؤال)",u16(0x3a7f)],["الأعلام","رد، بلا أخطاء",u16(0x8180)],["الأسئلة والأجوبة","1 و 1",[0,1,0,1,0,0,0,0]],["الاسم","google.com",dnsname("google.com")],["النوع والفئة","A، IN",[0,1,0,1]],["مدة الصلاحية TTL","300 ثانية",u32(300)],["العنوان","142.250.185.78",ip4("142.250.185.78")]]}],why:"نفس المعرّف 0x3a7f: هكذا يربط جهازك الجواب بالسؤال. TTL يحدد مدة حفظه في الذاكرة."},
 {src:"192.168.1.10",dst:"142.250.185.78",pr:"TCP",info:"[SYN] 51300 → 443",L:[eth(GW,PC,0x0800),ipv4("192.168.1.10","142.250.185.78",6,40),tcp(51300,443,1000,0,0x002,"SYN")],why:"الخطوة 1 من المصافحة الثلاثية: «أريد الاتصال». MAC الوجهة هو الراوتر رغم أن IP الوجهة جوجل: الراوتر هو القفزة التالية."},
 {src:"142.250.185.78",dst:"192.168.1.10",pr:"TCP",info:"[SYN, ACK] 443 → 51300",L:[eth(PC,GW,0x0800),ipv4("142.250.185.78","192.168.1.10",6,40),tcp(443,51300,77000,1001,0x012,"SYN, ACK")],why:"الخطوة 2: «موافق، وأنا أيضاً أريد». رقم الإقرار 1001 = رقمك + 1."},
 {src:"192.168.1.10",dst:"142.250.185.78",pr:"TCP",info:"[ACK] 51300 → 443",L:[eth(GW,PC,0x0800),ipv4("192.168.1.10","142.250.185.78",6,40),tcp(51300,443,1001,77001,0x010,"ACK")],why:"الخطوة 3: الاتصال مفتوح. بعدها يبدأ التشفير TLS، فلن ترى المحتوى."},
 {src:"192.168.1.10",dst:"93.184.216.34",pr:"HTTP",info:"GET / HTTP/1.1",L:[eth(GW,PC,0x0800),ipv4("192.168.1.10","93.184.216.34",6,84),tcp(51310,80,5000,9000,0x018,"PSH, ACK"),{t:"HTTP (الطبقة 7)",f:[["الطلب","GET / HTTP/1.1",str("GET / HTTP/1.1\r\n")],["المضيف","Host: example.com",str("Host: example.com\r\n\r\n")]]}],why:"HTTP غير مشفّر: كل من في الطريق يقرأ المحتوى. لهذا كل شيء اليوم HTTPS."},
 {src:"192.168.1.10",dst:"8.8.8.8",pr:"ICMP",info:"Echo (ping) request",L:[eth(GW,PC,0x0800),ipv4("192.168.1.10","8.8.8.8",1,84),{t:"ICMP",f:[["النوع","8 (طلب صدى)",u8(8)],["الرمز","0",u8(0)],["مجموع التحقق","0x4d5a",u16(0x4d5a)],["المعرّف والتسلسل","1، 1",[0,1,0,1]],["بيانات","56 بايت",str("abcdefghijklmnop")]]}],why:"هذا هو ping. لا منافذ في ICMP: يعمل مباشرة فوق IP."}];
L.pktview=function(el){U.lab(el,"محلّل الطرود: افتح كل طرد طبقةً طبقة");var sel=0,flt="",seen={},hi=null;
 var fr=U.el("div","seg",null,el),fi=document.createElement("input");fi.placeholder="فلتر: arp أو dns أو tcp أو icmp أو عنوان IP";fi.className="dbin";fi.dir="auto";fr.appendChild(fi);fi.oninput=function(){flt=fi.value.trim().toLowerCase();draw();};
 ["arp","dns","tcp","icmp"].forEach(function(k){var b=U.el("button","btn",k,fr);b.type="button";b.onclick=function(){fi.value=k;flt=k;draw();};});
 var tb=U.el("div","pkl",null,el),wrap=U.el("div","pkw",null,el),tree=U.el("div","pktree",null,wrap),hex=U.el("div","pkhex",null,wrap),why=U.el("div","box idea",null,el);
 function draw(){tb.innerHTML='<div class="pkr pkh"><span>#</span><span>المصدر</span><span>الوجهة</span><span>البروتوكول</span><span>الوصف</span></div>';
  PKTS.forEach(function(p,i){if(flt&&!(p.pr.toLowerCase().indexOf(flt)>=0||p.src.indexOf(flt)>=0||p.dst.indexOf(flt)>=0||(flt==="tcp"&&p.pr==="HTTP")))return;var r=U.el("div","pkr pk-"+p.pr.toLowerCase()+(i===sel?" on":""),null,tb);[String(i+1),p.src,p.dst,p.pr,p.info].forEach(function(t){U.el("span",null,"",r).textContent=t;});r.onclick=function(){sel=i;hi=null;draw();};});
  var p=PKTS[sel];seen[sel]=1;var bytes=[],off=[];tree.innerHTML="";
  p.L.forEach(function(ly,li){var d=document.createElement("details");d.open=li===p.L.length-1;var sm=document.createElement("summary");sm.textContent=ly.t;d.appendChild(sm);tree.appendChild(d);
   ly.f.forEach(function(f,fi2){var st=bytes.length;bytes=bytes.concat(f[2]);var key=li+"."+fi2;off.push([key,st,f[2].length]);var row=U.el("div","pkf"+(hi===key?" on":""),null,d);U.el("b",null,f[0]+": ",row);U.el("span",null,f[1],row).dir="ltr";row.onclick=function(){hi=key;draw();U.emit("pktview",{seen:Object.keys(seen).length,field:true,pr:p.pr});};});});
  var rng=hi?off.filter(function(o){return o[0]===hi;})[0]:null,h="";for(var i=0;i<bytes.length;i+=16){h+='<div><i>'+i.toString(16).padStart(4,"0")+'</i> ';for(var j=i;j<Math.min(i+16,bytes.length);j++){var on=rng&&j>=rng[1]&&j<rng[1]+rng[2];h+='<span'+(on?' class="on"':'')+'>'+bytes[j].toString(16).padStart(2,"0")+'</span> ';}h+='</div>';}
  hex.innerHTML=h;hex.dir="ltr";why.innerHTML="<p></p>";why.querySelector("p").textContent="💡 "+p.why;U.emit("pktview",{seen:Object.keys(seen).length,pr:p.pr,field:!!hi});}
 draw();};

/* ===================== router / switch CLI ===================== */
L.rcli=function(el){U.lab(el,"طرفية الراوتر والسويتش (بأسلوب Cisco)");var dev="R";
 var D={R:{host:"Router",ifs:{"GigabitEthernet0/0":{ip:"",mask:"",up:false,desc:""},"GigabitEthernet0/1":{ip:"",mask:"",up:false,desc:""}},routes:[],saved:false,secret:""},
  S:{host:"Switch",vlans:{1:"default"},ports:{},saved:false}};for(var i=1;i<=24;i++)D.S.ports["FastEthernet0/"+i]={mode:"access",vlan:1};
 var mode="user",ctxIf=null,ctxVlan=null;
 U.seg(el,[["R","🛜 الراوتر"],["S","🔀 السويتش"]],"R",function(v){dev=v;mode="user";ctxIf=null;box.innerHTML="";line();},"dev");
 var term=U.el("div","term rterm",null,el),box=U.el("div",null,null,term),inl=U.el("div","ln",null,term),pr=U.el("span","pr","",inl),inp=document.createElement("input");inl.appendChild(inp);inl.dir="ltr";inp.autocomplete="off";inp.spellcheck=false;
 var hist=[],hi=0;term.onclick=function(){inp.focus({preventScroll:true});};
 function P(){var h=D[dev].host;return h+({user:">",en:"#",conf:"(config)#",if:"(config-if)#",vlan:"(config-vlan)#"}[mode])+" ";}
 function line(){pr.textContent=P();}
 function out(t,c){var d=document.createElement("div");d.className="ln"+(c?" "+c:"");d.textContent=t;box.appendChild(d);}
 function m(w,full,min){return w&&full.indexOf(w.toLowerCase())===0&&w.length>=(min||1);}
 function ifName(s){s=(s||"").toLowerCase().replace(/\s+/g,"");var d=D[dev],keys=Object.keys(dev==="R"?d.ifs:d.ports);for(var k=0;k<keys.length;k++){var K=keys[k],num=K.replace(/^[A-Za-z]+/,""),pre=K.replace(/[\d/]+$/,"").toLowerCase();var mm=s.match(/^([a-z]+)([\d/]+)$/);if(mm&&pre.indexOf(mm[1])===0&&num===mm[2])return K;}return null;}
 function maskOk(s){var p=s.split(".").map(Number);if(p.length!==4)return false;var b=p.map(function(x){return ("00000000"+x.toString(2)).slice(-8);}).join("");return /^1*0*$/.test(b);}
 function ipOk(s){var p=s.split(".");return p.length===4&&p.every(function(x){return /^\d+$/.test(x)&&+x<=255;});}
 function run(cmd){out(P()+cmd);var w=cmd.trim().split(/\s+/),a=w[0]||"",d=D[dev];if(!a){return;}
  if(a==="?"||a==="help"){out({user:"enable",en:"configure terminal · show running-config · show ip interface brief · show ip route · show vlan brief · write memory · ping · exit",conf:"hostname · interface · ip route · vlan · enable secret · exit · end",if:"ip address · no shutdown · shutdown · description · switchport mode access|trunk · switchport access vlan · exit",vlan:"name · exit"}[mode]||"");return;}
  if(m(a,"exit",2)){mode=mode==="if"||mode==="vlan"?"conf":mode==="conf"?"en":"user";return;}if(m(a,"end",3)){if(mode!=="user"&&mode!=="en")mode="en";return;}
  if(mode==="user"){if(m(a,"enable",2)){mode="en";return;}if(m(a,"show",2))return show(w);return err();}
  if(mode==="en"){if(m(a,"configure",4)&&m(w[1],"terminal",1)){mode="conf";out("Enter configuration commands, one per line.  End with CNTL/Z.");return;}if(m(a,"show",2))return show(w);if((m(a,"write",2)&&m(w[1]||"memory","memory",1))||(m(a,"copy",2)&&w[1]==="running-config")){d.saved=true;out("Building configuration...\n[OK]");return;}if(m(a,"ping",2))return ping(w[1]);if(m(a,"disable")){mode="user";return;}return err();}
  if(mode==="conf")return run2(w,a,d);
  if(mode==="if"&&(m(a,"interface",3)||m(a,"vlan",2)||m(a,"hostname",3)||(m(a,"ip",2)&&m(w[1],"route",2)))){mode="conf";return run2(w,a,d);}
  if(false){if(m(a,"hostname",3)){if(!w[1])return err("% Incomplete command.");d.host=w[1];return;}
   if(m(a,"interface",3)){var n=ifName(w.slice(1).join(""));if(!n)return err("% Invalid interface");ctxIf=n;mode="if";return;}
   if(dev==="R"&&m(a,"ip",2)&&m(w[1],"route",2)){if(w.length<5||!ipOk(w[2])||!maskOk(w[3])||!ipOk(w[4]))return err("% مثال: ip route 0.0.0.0 0.0.0.0 10.0.0.2");d.routes.push([w[2],w[3],w[4]]);return;}
   if(dev==="R"&&m(a,"enable",2)&&m(w[1],"secret",2)){d.secret=w[2]||"";return;}
   if(dev==="S"&&m(a,"vlan",2)){var v=+w[1];if(!(v>1&&v<4095))return err("% رقم VLAN بين 2 و 4094");d.vlans[v]=d.vlans[v]||"VLAN"+String(v).padStart(4,"0");ctxVlan=v;mode="vlan";return;}
   return err();}
  if(mode==="vlan"){if(m(a,"name",2)){d.vlans[ctxVlan]=w[1]||"";return;}mode="conf";return run2(w,a,d);}
  if(mode==="if"){if(dev==="R"){var f=d.ifs[ctxIf];if(m(a,"ip",2)&&m(w[1],"address",2)){if(!ipOk(w[2]||"")||!maskOk(w[3]||""))return err("% Invalid input. مثال: ip address 192.168.1.1 255.255.255.0");f.ip=w[2];f.mask=w[3];return;}if(a==="no"&&m(w[1],"shutdown",4)){f.up=true;out("%LINK-5-CHANGED: Interface "+ctxIf+", changed state to up");return;}if(m(a,"shutdown",4)){f.up=false;return;}if(m(a,"description",3)){f.desc=w.slice(1).join(" ");return;}return err();}
   var pt=d.ports[ctxIf];if(m(a,"switchport",6)){if(m(w[1],"mode",1)){if(m(w[2],"access",2))pt.mode="access";else if(m(w[2],"trunk",2))pt.mode="trunk";else return err();return;}if(m(w[1],"access",2)&&m(w[2],"vlan",1)){var vv=+w[3];if(!d.vlans[vv]){out("% Access VLAN does not exist. Creating vlan "+vv);d.vlans[vv]="VLAN"+String(vv).padStart(4,"0");}pt.vlan=vv;return;}}if(a==="no"&&m(w[1],"shutdown",4))return;if(m(a,"description",3))return;return err();}}
 function run2(w,a,d){if(m(a,"hostname",3)){if(!w[1])return err("% Incomplete command.");d.host=w[1];return;}
   if(m(a,"interface",3)){var n=ifName(w.slice(1).join(""));if(!n)return err("% Invalid interface");ctxIf=n;mode="if";return;}
   if(dev==="R"&&m(a,"ip",2)&&m(w[1],"route",2)){if(w.length<5||!ipOk(w[2])||!maskOk(w[3])||!ipOk(w[4]))return err("% مثال: ip route 0.0.0.0 0.0.0.0 10.0.0.2");d.routes.push([w[2],w[3],w[4]]);return;}
   if(dev==="R"&&m(a,"enable",2)&&m(w[1],"secret",2)){d.secret=w[2]||"";return;}
   if(dev==="S"&&m(a,"vlan",2)){var v=+w[1];if(!(v>1&&v<4095))return err("% رقم VLAN بين 2 و 4094");d.vlans[v]=d.vlans[v]||"VLAN"+String(v).padStart(4,"0");ctxVlan=v;mode="vlan";return;}
   return err();}
 function err(t){out(t||"% Invalid input detected at '^' marker.","er");}
 function show(w){var d=D[dev],k=w.slice(1).join(" ");
  if(/^ru/.test(k)){var o="hostname "+d.host+"\n!\n";if(dev==="R"){if(d.secret)o+="enable secret 5 $1$x9$e1Q...\n!\n";Object.keys(d.ifs).forEach(function(n){var f=d.ifs[n];o+="interface "+n+"\n"+(f.desc?" description "+f.desc+"\n":"")+(f.ip?" ip address "+f.ip+" "+f.mask+"\n":" no ip address\n")+(f.up?"":" shutdown\n")+"!\n";});d.routes.forEach(function(r){o+="ip route "+r.join(" ")+"\n";});}else{Object.keys(d.vlans).forEach(function(v){if(v!=="1")o+="vlan "+v+"\n name "+d.vlans[v]+"\n!\n";});Object.keys(d.ports).forEach(function(n){var p=d.ports[n];if(p.mode==="trunk"||p.vlan!==1)o+="interface "+n+"\n switchport mode "+p.mode+"\n"+(p.mode==="access"?" switchport access vlan "+p.vlan+"\n":"")+"!\n";});}out(o+"end");return;}
  if(dev==="R"&&/^ip int/.test(k)){out("Interface              IP-Address      OK? Method Status                Protocol\n"+Object.keys(d.ifs).map(function(n){var f=d.ifs[n];return n.padEnd(23)+(f.ip||"unassigned").padEnd(16)+"YES manual "+(f.up?"up                    up":"administratively down down");}).join("\n"));return;}
  if(dev==="R"&&/^ip ro/.test(k)){var o2="Codes: C - connected, S - static\n\n";Object.keys(d.ifs).forEach(function(n){var f=d.ifs[n];if(f.ip&&f.up)o2+="C    "+f.ip.split(".").slice(0,3).join(".")+".0/"+f.mask.split(".").map(Number).reduce(function(s,x){return s+x.toString(2).split("1").length-1;},0)+" is directly connected, "+n+"\n";});d.routes.forEach(function(r){o2+=(r[0]==="0.0.0.0"?"S*   0.0.0.0/0":"S    "+r[0])+" [1/0] via "+r[2]+"\n";});out(o2);return;}
  if(dev==="S"&&/^vl/.test(k)){var o3="VLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------\n";Object.keys(d.vlans).forEach(function(v){var ps=Object.keys(d.ports).filter(function(n){return d.ports[n].mode==="access"&&d.ports[n].vlan==v;}).map(function(n){return n.replace("FastEthernet","Fa");});o3+=String(v).padEnd(5)+d.vlans[v].padEnd(33)+"active    "+ps.slice(0,4).join(", ")+(ps.length>4?", ...":"")+"\n";});out(o3);return;}
  if(dev==="S"&&/^int.*trunk/.test(k)){out("Port        Mode         Status\n"+Object.keys(d.ports).filter(function(n){return d.ports[n].mode==="trunk";}).map(function(n){return n.replace("FastEthernet","Fa").padEnd(12)+"on           trunking";}).join("\n"));return;}
  err();}
 function ping(t){var d=D.R,ok=Object.keys(d.ifs).some(function(n){var f=d.ifs[n];return f.up&&f.ip&&f.ip.split(".").slice(0,3).join(".")===(t||"").split(".").slice(0,3).join(".");})||(d.routes.length&&t==="8.8.8.8"&&d.ifs["GigabitEthernet0/1"].up);out("Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to "+t+", timeout is 2 seconds:\n"+(ok?"!!!!!\nSuccess rate is 100 percent (5/5)":".....\nSuccess rate is 0 percent (0/5)"),ok?"":"er");}
 inp.addEventListener("keydown",function(e){if(e.key==="Enter"){var c=inp.value;inp.value="";hist.push(c);hi=hist.length;run(c);line();term.scrollTop=term.scrollHeight;emit();}else if(e.key==="ArrowUp"){if(hi>0){hi--;inp.value=hist[hi];}e.preventDefault();}else if(e.key==="ArrowDown"){if(hi<hist.length){hi++;inp.value=hist[hi]||"";}e.preventDefault();}});
 function emit(){var R=D.R,S=D.S,g0=R.ifs["GigabitEthernet0/0"],g1=R.ifs["GigabitEthernet0/1"];U.emit("rcli",{host:R.host,g0:g0.up&&g0.ip==="192.168.1.1"&&g0.mask==="255.255.255.0",g1:g1.up&&g1.ip==="10.0.0.1"&&g1.mask==="255.255.255.252",def:R.routes.some(function(r){return r[0]==="0.0.0.0"&&r[1]==="0.0.0.0"&&r[2]==="10.0.0.2";}),rsaved:R.saved,secret:!!R.secret,v10:S.vlans[10]==="STAFF",v20:S.vlans[20]==="CAMERAS",a10:S.ports["FastEthernet0/1"].vlan===10&&S.ports["FastEthernet0/1"].mode==="access",a20:S.ports["FastEthernet0/2"].vlan===20,trunk:S.ports["FastEthernet0/24"].mode==="trunk",ssaved:S.saved});}
 out("اكتب ? في أي وقت لترى الأوامر المتاحة. الاختصارات تعمل: conf t، int g0/0، no shut، sh ip int br");line();emit();};

/* ===================== switching loop / STP ===================== */
L.stp=function(el){U.lab(el,"مختبر: الحلقة والعاصفة، و STP");var stp=false,frames=[],total=0,cut=false,storm=0;
 var r=U.el("div","seg",null,el),bs=U.el("button","btn primary","📢 أرسل بثاً واحداً (ARP)",r),bt=U.el("button","btn","",r),bc=U.el("button","btn","✂ اقطع الوصلة SW1–SW2",r),bx=U.el("button","btn","↺ صفّر",r);[bs,bt,bc,bx].forEach(function(b){b.type="button";});
 var cv=U.canvas(el,860,300),cards=U.cards(el,[["f","إطارات في الشبكة"],["c","حمل المعالج في السويتشات"]]),note=U.el("div","note","",el);
 var N={A:[430,50],B:[200,230],C:[660,230]},PCs={A:[580,40],B:[80,250],C:[780,250]},links=[["A","B"],["B","C"],["A","C"],["B","C"]],tick=0;
 function blocked(i){return stp&&(cut?i===3:(i===1||i===3));}
 function alive(i){return !(cut&&i===0);}
 function upd(){bt.textContent=stp?"🛡 STP مفعّل":"⚠ STP معطّل";bt.className="btn"+(stp?" primary":"");note.textContent=stp?(cut?"قطعت الوصلة: STP لاحظ ذلك وفتح منفذاً كان محجوباً، فبقيت الشبكة متصلة.":"STP انتخب SW1 جذراً وحجب المنافذ الزائدة (البرتقالي): لا حلقة، والبث يصل لكل جهاز مرة واحدة، والوصلات المحجوبة احتياط جاهز."):"بلا STP مع كبلين بين SW2 و SW3 (خطأ شائع لزيادة السرعة): كل إطار يتضاعف عند كل سويتش. خلال ثوانٍ تختنق الشبكة كلها.";}
 bt.onclick=function(){stp=!stp;frames=[];upd();};bc.onclick=function(){cut=!cut;bc.textContent=cut?"🔗 أعد الوصلة":"✂ اقطع الوصلة SW1–SW2";upd();};bx.onclick=function(){frames=[];total=0;storm=0;};
 bs.onclick=function(){links.forEach(function(l,i){if(!alive(i)||blocked(i))return;if(l[0]==="A")frames.push({a:"A",b:l[1],t:0,li:i});else if(l[1]==="A")frames.push({a:"A",b:l[0],t:0,li:i});});total++;U.emit("stp",{stp:stp,cut:cut,storm:storm});};
 function pos(i,t,from,to){var a=N[from],b=N[to],x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(i===3){y+=Math.sin(t*Math.PI)*40;}else if(i===1){y-=Math.sin(t*Math.PI)*20;}return [x,y];}
 U.anim(el,function(dt){var nf=[];frames.forEach(function(f){f.t+=dt*2.6;if(f.t<1){nf.push(f);return;}
   links.forEach(function(l,i){if(i===f.li||!alive(i)||blocked(i))return;var o=l[0]===f.b?l[1]:l[1]===f.b?l[0]:null;if(!o)return;if(nf.length<500)nf.push({a:f.b,b:o,t:0,li:i});});});
  frames=nf;storm=Math.max(storm,frames.length);if(++tick%30===0&&frames.length)U.emit("stp",{stp:stp,cut:cut,storm:storm});var ctx=cv.getContext("2d");ctx.direction="ltr";ctx.fillStyle="#0b1220";ctx.fillRect(0,0,860,300);
  Object.keys(PCs).forEach(function(k){ctx.strokeStyle="#334155";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(N[k][0],N[k][1]);ctx.lineTo(PCs[k][0],PCs[k][1]+12);ctx.stroke();ctx.font="20px sans-serif";ctx.fillText("🖥",PCs[k][0]-10,PCs[k][1]+20);});
  links.forEach(function(l,i){ctx.strokeStyle=!alive(i)?"#7f1d1d":blocked(i)?"#f59e0b":"#475569";ctx.lineWidth=4;ctx.setLineDash(alive(i)?[]:[6,6]);ctx.beginPath();for(var s2=0;s2<=20;s2++){var q=pos(i,s2/20,l[0],l[1]);if(s2)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1]);}ctx.stroke();ctx.setLineDash([]);if(blocked(i)){var m=pos(i,0.5,l[0],l[1]);ctx.fillStyle="#f59e0b";ctx.font="bold 20px sans-serif";ctx.fillText("✕",m[0]-7,m[1]+7);}});
  frames.forEach(function(f){var q=pos(f.li,f.t,f.a,f.b);ctx.fillStyle=frames.length>40?"#ef4444":"#facc15";ctx.beginPath();ctx.arc(q[0],q[1],5,0,7);ctx.fill();});
  Object.keys(N).forEach(function(k,i){var p=N[k],load=Math.min(1,frames.length/150);ctx.fillStyle=load>0.6?"#7f1d1d":"#123b2b";ctx.fillRect(p[0]-40,p[1]-20,80,40);ctx.strokeStyle="#94a3b8";ctx.strokeRect(p[0]-40,p[1]-20,80,40);ctx.fillStyle="#e2e8f0";ctx.font="13px sans-serif";ctx.textAlign="center";ctx.fillText("SW"+(i+1)+(stp&&k==="A"?" 👑":""),p[0],p[1]+5);ctx.textAlign="left";});
  cards.set("f",String(frames.length),frames.length>40?"var(--bad)":"");cards.set("c",Math.min(100,Math.round(frames.length/1.5))+"%",frames.length>60?"var(--bad)":"");});
 upd();};

/* ===================== OSPF / dynamic routing ===================== */
L.ospf=function(el){U.lab(el,"مختبر التوجيه الديناميكي: الراوترات تجد الطريق وحدها");
 var R={R1:[80,150],R2:[260,60],R3:[260,240],R4:[480,60],R5:[480,240],R6:[680,150]},E=[["R1","R2",10],["R1","R3",10],["R2","R4",10],["R3","R5",10],["R2","R3",5],["R4","R6",10],["R5","R6",10],["R4","R5",5]],down={},dst="R6",fails=0,costs=0;
 var r=U.el("div","seg",null,el);U.el("span",null,"الوجهة من R1:",r);U.seg(r,["R4","R5","R6"].map(function(k){return [k,k];}),"R6",function(v){dst=v;draw();},"d");
 var svg=U.svg(el,760,300),tbl=U.el("div","code",null,el),note=U.el("div","note","اضغط على أي وصلة لقطعها أو إعادتها. اضغط على رقم الكلفة لتغييره. راقب كيف يتغير الطريق وجدول التوجيه وحده.",el);
 function dij(src){var dist={},prev={},Q=Object.keys(R);Q.forEach(function(k){dist[k]=Infinity;});dist[src]=0;while(Q.length){Q.sort(function(a,b){return dist[a]-dist[b];});var u=Q.shift();if(dist[u]===Infinity)break;E.forEach(function(e,i){if(down[i])return;var v=e[0]===u?e[1]:e[1]===u?e[0]:null;if(!v)return;var alt=dist[u]+e[2];if(alt<dist[v]){dist[v]=alt;prev[v]=u;}});}return [dist,prev];}
 function draw(){var D=dij("R1"),dist=D[0],prev=D[1],path=[],c=dst;while(c&&c!=="R1"){path.unshift(c);c=prev[c];}path.unshift("R1");var ok=dist[dst]<Infinity,onPath=function(a,b){for(var i=0;i<path.length-1;i++)if((path[i]===a&&path[i+1]===b)||(path[i]===b&&path[i+1]===a))return true;return false;};
  var g='';E.forEach(function(e,i){var a=R[e[0]],b=R[e[1]],p=ok&&onPath(e[0],e[1]);g+='<line data-e="'+i+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+(down[i]?"#7f1d1d":p?"#34d399":"#475569")+'" stroke-width="'+(p?7:5)+'" stroke-dasharray="'+(down[i]?"8 6":"")+'" style="cursor:pointer"/>';var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;g+='<g data-c="'+i+'" style="cursor:pointer"><rect x="'+(mx-14)+'" y="'+(my-11)+'" width="28" height="22" rx="6" fill="#1e293b" stroke="#64748b"/>'+U.txt(mx,my+5,String(e[2]),{size:12,anchor:"middle",fill:"#fbbf24"})+'</g>';});
  Object.keys(R).forEach(function(k){var p=R[k];g+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="24" fill="'+(k==="R1"?"#1d4ed8":k===dst?"#065f46":"#1e293b")+'" stroke="#94a3b8"/>'+U.txt(p[0],p[1]+5,k,{size:13,anchor:"middle",fill:"#fff",weight:700});});
  svg.innerHTML=g;svg.querySelectorAll("[data-e]").forEach(function(l){l.onclick=function(){var i=+l.dataset.e;down[i]=!down[i];if(down[i])fails++;draw();};});svg.querySelectorAll("[data-c]").forEach(function(l){l.onclick=function(){var i=+l.dataset.c;E[i][2]=[1,5,10,20,50][([1,5,10,20,50].indexOf(E[i][2])+1)%5];costs++;draw();};});
  var t="R1# show ip route ospf\n";Object.keys(R).forEach(function(k){if(k==="R1")return;var hop=k;while(prev[hop]&&prev[hop]!=="R1")hop=prev[hop];t+=dist[k]<Infinity?"O    "+k+" LAN  [110/"+dist[k]+"] via "+hop+"\n":"     "+k+" LAN  ✗ لا طريق\n";});
  tbl.textContent=t+"\nالطريق إلى "+dst+": "+(ok?path.join(" → ")+"  (الكلفة "+dist[dst]+")":"مقطوع تماماً");U.emit("ospf",{ok:ok,fails:Object.keys(down).filter(function(k){return down[k];}).length,costs:costs,path:path.join(">"),dst:dst});}
 draw();};

/* ===================== WireGuard builder ===================== */
L.wg=function(el){U.lab(el,"مختبر النفق الآمن WireGuard: اربط المحطة بالمقر");
 var F={aAddr:"",aPort:"51820",aAllow:"",bAddr:"",bAllow:"",bEnd:"",bKa:""};
 var info=U.el("div","box",null,el);info.innerHTML='<p><b>المقر (A):</b> شبكته 10.1.1.0/24، وعنوانه العام 203.0.113.7.<br><b>المحطة (B):</b> شبكتها 10.2.2.0/24، خلف مزوّد بلا عنوان عام (CGNAT).<br><b>شبكة النفق:</b> 10.99.0.0/24 (A = .1 و B = .2).</p>';
 var g=U.el("div","wggrid",null,el);
 function fld(col,key,label,ph){var r=U.el("div","cpin",null,col);U.el("span",null,label,r);var i=document.createElement("input");i.className="dbin";i.dir="ltr";i.placeholder=ph;i.value=F[key];i.oninput=function(){F[key]=i.value.trim();check();};r.appendChild(i);}
 var A=U.el("div","ncfg",null,g),B=U.el("div","ncfg",null,g);U.el("h4",null,"🏢 المقر A (الخادم)",A);U.el("h4",null,"📡 المحطة B (العميل)",B);
 fld(A,"aAddr","Address","10.99.0.1/24");fld(A,"aPort","ListenPort","51820");U.el("small",null,"[Peer] المحطة B:",A);fld(A,"aAllow","AllowedIPs","10.99.0.2/32, ...");
 fld(B,"bAddr","Address","10.99.0.2/24");U.el("small",null,"[Peer] المقر A:",B);fld(B,"bEnd","Endpoint","IP:port");fld(B,"bAllow","AllowedIPs","10.99.0.1/32, ...");fld(B,"bKa","PersistentKeepalive","25");
 var res=U.el("div","cprob",null,el),cfg=U.el("div","wgcfg",null,el);
 function has(s,x){return s.split(/[,\s]+/).indexOf(x)>=0;}
 function check(){var T=[[F.aAddr==="10.99.0.1/24","عنوان المقر داخل النفق 10.99.0.1/24"],[F.bAddr==="10.99.0.2/24","عنوان المحطة داخل النفق 10.99.0.2/24"],[/^\d+$/.test(F.aPort),"المقر يستمع على منفذ (51820)"],[has(F.aAllow,"10.99.0.2/32")&&has(F.aAllow,"10.2.2.0/24"),"المقر يعرف أن 10.2.2.0/24 (شبكة المحطة) خلف هذا النظير"],[has(F.bAllow,"10.99.0.1/32")&&has(F.bAllow,"10.1.1.0/24"),"المحطة تعرف أن 10.1.1.0/24 (شبكة المقر) خلف النفق"],[F.bEnd==="203.0.113.7:"+F.aPort,"المحطة تتصل بالعنوان العام للمقر: 203.0.113.7:"+F.aPort],[+F.bKa>0&&+F.bKa<=60,"المحطة خلف NAT: PersistentKeepalive يبقي النفق مفتوحاً"]],n=0;
  res.innerHTML="";T.forEach(function(t){if(t[0])n++;U.el("div",t[0]?"ok":"er",null,res).textContent=(t[0]?"✓ ":"○ ")+t[1];});
  if(n===T.length)U.el("div","ok",null,res).innerHTML="<b>🎉 النفق يعمل: ping 10.1.1.20 من المحطة ← ✓، و ping 10.2.2.15 من المقر ← ✓</b>";
  cfg.innerHTML='<div class="code"></div><div class="code"></div>';var cs=cfg.querySelectorAll(".code");
  cs[0].textContent="# /etc/wireguard/wg0.conf — المقر\n[Interface]\nAddress = "+(F.aAddr||"?")+"\nListenPort = "+(F.aPort||"?")+"\nPrivateKey = (المفتاح الخاص للمقر)\nPostUp = sysctl -w net.ipv4.ip_forward=1\n\n[Peer]   # المحطة\nPublicKey = (المفتاح العام للمحطة)\nAllowedIPs = "+(F.aAllow||"?");
  cs[1].textContent="# /etc/wireguard/wg0.conf — المحطة\n[Interface]\nAddress = "+(F.bAddr||"?")+"\nPrivateKey = (المفتاح الخاص للمحطة)\n\n[Peer]   # المقر\nPublicKey = (المفتاح العام للمقر)\nEndpoint = "+(F.bEnd||"?")+"\nAllowedIPs = "+(F.bAllow||"?")+"\nPersistentKeepalive = "+(F.bKa||"?");
  U.emit("wg",{ok:n===T.length,n:n});}
 check();};

/* ===================== PoE / power budget ===================== */
var PD=[["cam","📷 كاميرا ثابتة",6.5,"PoE"],["ptz","🎥 كاميرا PTZ",25,"PoE+"],["ap","📶 نقطة وصول",12,"PoE"],["phone","☎ هاتف IP",4,"PoE"],["sdr","📡 صندوق SDR (راسبيري + مقسّم PoE)",12,"PoE+"],["pc","🖥 حاسوب (بلا PoE)",0,"—"]];
var SWS=[["8 منافذ · 65W",8,65],["16 منفذاً · 130W",16,130],["24 منفذاً · 370W",24,370],["48 منفذاً · 740W",48,740]];
L.poe=function(el){U.lab(el,"مخطط الطاقة والمنافذ: هل يكفي السويتش؟ وكم يصمد UPS؟");var cnt={cam:4,ptz:1,ap:2,phone:3,sdr:2,pc:4},sw=1,ups=1000;
 var g=U.el("div","pgrid",null,el);PD.forEach(function(p){var c=U.el("div","pchip",null,g);c.style.cursor="default";c.innerHTML='<span class="pi">'+p[1].split(" ")[0]+'</span><span><b></b><small></small></span>';c.querySelector("b").textContent=p[1].slice(p[1].indexOf(" ")+1);c.querySelector("small").textContent=" "+p[2]+"W · "+p[3];var r=U.el("div","seg",null,c),m=U.el("button","btn","−",r),o=U.el("b",null,String(cnt[p[0]]),r),pl=U.el("button","btn","+",r);m.type=pl.type="button";m.onclick=function(){cnt[p[0]]=Math.max(0,cnt[p[0]]-1);o.textContent=cnt[p[0]];calc();};pl.onclick=function(){cnt[p[0]]++;o.textContent=cnt[p[0]];calc();};});
 var r=U.el("div","seg",null,el);U.el("span",null,"السويتش:",r);U.seg(r,SWS.map(function(s,i){return [String(i),s[0]];}),"1",function(v){sw=+v;calc();},"sw");
 var c=U.controls(el,[{id:"u",label:"UPS (VA)",min:500,max:3000,step:100,value:1000,fmt:function(v){return v+" VA";}}],function(){ups=c.v("u");calc();});
 var cards=U.cards(el,[["w","طاقة PoE المطلوبة"],["p","المنافذ"],["t","زمن الصمود"]]),bar=U.el("div","pbar",null,el),res=U.el("div","cprob",null,el);
 function calc(){var W=0,P=0,plus=false;PD.forEach(function(p){W+=p[2]*cnt[p[0]];P+=cnt[p[0]];if(p[3]==="PoE+"&&cnt[p[0]])plus=true;});var S=SWS[sw],load=W+20+cnt.pc*0,margin=W/S[2],up=P+1,wh=ups*0.6*0.85,mins=Math.round(wh/(load+15)*60);
  cards.set("w",W.toFixed(1)+" W من "+S[2]+" W",margin>0.8?"var(--bad)":margin>0.6?"var(--warn)":"var(--ok)");cards.set("p",up+" من "+S[1],up>S[1]?"var(--bad)":"var(--ok)");cards.set("t",mins>=60?Math.floor(mins/60)+" س "+(mins%60)+" د":mins+" دقيقة");
  bar.innerHTML='<i style="width:'+Math.min(100,margin*100)+'%;background:'+(margin>0.8?"#ef4444":margin>0.6?"#f59e0b":"#22c55e")+'"></i><span style="left:80%"></span>';
  res.innerHTML="";var ok=true;function L1(c2,t){if(!c2)ok=false;U.el("div",c2?"ok":"er",null,res).textContent=(c2?"✓ ":"✗ ")+t;}
  L1(up<=S[1],"المنافذ تكفي ("+up+" مع منفذ الراوتر)");L1(margin<=0.8,"استهلاك PoE تحت 80% من الميزانية (احتياط للتوسع والتسخين)");if(plus)U.el("div","wn",null,res).textContent="⚠ لديك أجهزة PoE+ (حتى 30W للمنفذ): تأكد أن السويتش يدعم 802.3at على هذه المنافذ.";L1(mins>=30,"UPS يصمد 30 دقيقة على الأقل");U.emit("poe",{ok:ok,w:W,mins:mins,sw:sw});}
 calc();};

/* ===================== IPv6 ===================== */
function v6expand(s){s=s.trim().toLowerCase().split("/")[0];if(!/^[0-9a-f:]+$/.test(s)||(s.match(/::/g)||[]).length>1)return null;var h=s.split("::"),a=h[0]?h[0].split(":"):[],b=h.length>1&&h[1]?h[1].split(":"):[];if(h.length===1&&a.length!==8)return null;var mid=8-a.length-b.length;if(mid<0)return null;var g=a.concat(Array(h.length>1?mid:0).fill("0")).concat(b);if(g.length!==8||g.some(function(x){return x.length>4||x==="";}))return null;return g.map(function(x){return x.padStart(4,"0");});}
function v6compress(g){var p=g.map(function(x){return x.replace(/^0+(?=.)/,"");}),best=[-1,0],cur=[-1,0];p.forEach(function(x,i){if(x==="0"){if(cur[0]<0)cur=[i,1];else cur[1]++;if(cur[1]>best[1])best=cur.slice();}else cur=[-1,0];});if(best[1]<2)return p.join(":");return p.slice(0,best[0]).join(":")+"::"+p.slice(best[0]+best[1]).join(":");}
function v6type(g){var f=parseInt(g[0],16);if(g.join("")==="00000000000000000000000000000001")return "عنوان الجهاز نفسه (::1)";if((f&0xffc0)===0xfe80)return "محلي للوصلة Link-local (fe80::/10): كل واجهة لها واحد تلقائياً، لا يُوجَّه";if((f&0xfe00)===0xfc00)return "محلي فريد ULA (fd00::/8): مثل 192.168 في IPv4";if((f&0xff00)===0xff00)return "بث متعدد Multicast (ff00::/8)";if((f&0xe000)===0x2000)return "عام Global (2000::/3): مثل العنوان العام، يُرى على الإنترنت";return "محجوز أو خاص";}
L.ipv6=function(el){U.lab(el,"مختبر IPv6: اقرأ العنوان واختصره");var right=0,cur;
 var inp=document.createElement("input");inp.className="dbin";inp.dir="ltr";inp.style.width="100%";inp.value="2001:0db8:0000:0000:0000:ff00:0042:8329";el.appendChild(inp);var cards=U.cards(el,[["c","المختصر"],["e","الكامل"],["t","النوع"]]);
 inp.oninput=show;function show(){var g=v6expand(inp.value);if(!g){cards.set("c","عنوان غير صالح","var(--bad)");cards.set("e","—");cards.set("t","—");return;}cards.set("c",v6compress(g));cards.set("e",g.join(":"));cards.set("t",v6type(g));}
 U.el("h4",null,"تدرّب: اختصر العنوان",el);var q=U.el("div","code",null,el),ans=document.createElement("input");ans.className="dbin";ans.dir="ltr";ans.style.width="100%";el.appendChild(ans);var row=U.el("div","seg",null,el),ck=U.el("button","btn primary","تحقق",row),fb=U.el("div","note","",el);ck.type="button";
 function nq(){var g=[];for(var i=0;i<8;i++)g.push(Math.random()<0.45?"0000":rnd(0,65535).toString(16).padStart(4,"0"));if(Math.random()<0.5){g[0]="2001";g[1]="0db8";}else{g[0]="fe80";g[1]=g[2]=g[3]="0000";}cur=g;q.textContent=g.join(":");ans.value="";fb.textContent="";}
 ck.onclick=function(){var ok=ans.value.trim().toLowerCase()===v6compress(cur);if(ok)right++;fb.textContent=(ok?"✓ صحيح! ":"✗ الصحيح: "+v6compress(cur)+" — ")+"(القاعدة: احذف الأصفار في بداية كل مجموعة، واستبدل أطول سلسلة مجموعات صفرية بـ :: مرة واحدة فقط) · "+right+" صحيحة";fb.style.color=ok?"var(--ok)":"var(--warn)";U.emit("ipv6",{right:right});if(ok)setTimeout(nq,1200);};
 ans.addEventListener("keydown",function(e){if(e.key==="Enter")ck.onclick();});show();nq();U.emit("ipv6",{right:0});};
})();
