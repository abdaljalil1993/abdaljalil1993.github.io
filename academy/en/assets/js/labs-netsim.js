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
 pc:{n:"Desktop",ic:"🖥",ports:1,host:true,pre:"PC"},laptop:{n:"Laptop",ic:"💻",ports:1,host:true,pre:"LAP",wifi:true},server:{n:"Is a server",ic:"🗄",ports:1,host:true,pre:"SRV"},
 phone:{n:"IP phone",ic:"☎",ports:1,host:true,pre:"TEL"},printer:{n:"Printer",ic:"🖨",ports:1,host:true,pre:"PRN"},camera:{n:"IP camera",ic:"📷",ports:1,host:true,pre:"CAM"},mobile:{n:"Mobile",ic:"📱",ports:1,host:true,pre:"MOB",wifi:true},
 switch:{n:"Switch",ic:"🔀",ports:8,sw:true,pre:"SW"},ap:{n:"Wi‑Fi access point",ic:"📶",ports:6,sw:true,pre:"AP"},router:{n:"Router",ic:"🛜",ports:4,rt:true,pre:"R"},internet:{n:"The internet (service provider)",ic:"☁",ports:4,cloud:true,pre:"ISP"}
};
var COLORS=["#64748b","#22d3ee","#a78bfa","#f472b6","#34d399","#fb923c","#facc15","#60a5fa","#f87171"];
function vcolor(v){return v==null||v===1?COLORS[0]:COLORS[(v%8)+1];}
/* ================= projects ================= */
function H(name,x,y,cfg,t){return {t:t||"pc",name:name,x:x,y:y,cfg:cfg||{}};}
var PROJ={
 first:{t:"Your first network",brief:"Connect two computers to a switch and make them talk. Give each computer an address from the 192.168.1.0/24 network.",need:[["pc",2],["switch",1]],tests:[["PC1","PC2",true,"PC1 reaches PC2"],["PC2","PC1",true,"PC2 reaches PC1"]],hint:"PC1 = 192.168.1.10/24 and PC2 = 192.168.1.11/24. The gateway doesn't matter inside the same network."},
 dhcp:{t:"Automatic addressing with DHCP",brief:"Three devices and nobody wants to type addresses by hand. Turn on the DHCP server on the router and let the devices get their addresses by themselves.",preset:{devs:[H("R1",450,70,{ifs:[{port:0,ip:"192.168.10.1",pfx:24}]},"router"),H("SW1",450,210,{},"switch"),H("PC1",250,380,{mode:"static"}),H("PC2",450,380,{mode:"static"}),H("PRN1",650,380,{mode:"static"},"printer")],links:[["R1",0,"SW1",0],["SW1",1,"PC1",0],["SW1",2,"PC2",0],["SW1",3,"PRN1",0]]},
  tests:[["PC1","@dhcp",true,"PC1 got its address automatically"],["PC2","@dhcp",true,"PC2 got its address automatically"],["PC1","192.168.10.1",true,"PC1 reaches the router"],["PC2","PRN1",true,"PC2 reaches the printer"]],hint:"On the router: enable DHCP on interface 192.168.10.1 with the range 100–150. On both computers: \"automatic\". The printer keeps a static address outside the range, such as 192.168.10.20 (why?)."},
 twolans:{t:"Connecting two networks with a router",brief:"The management department is on 192.168.1.0/24 and the reception department is on 192.168.2.0/24. The router is in the middle but not configured, and the computers have no gateway.",preset:{devs:[H("PC1",120,330,{mode:"static",ip:"192.168.1.10",pfx:24}),H("SW1",230,190,{},"switch"),H("R1",450,90,{ifs:[]},"router"),H("SW2",670,190,{},"switch"),H("PC2",780,330,{mode:"static",ip:"192.168.2.10",pfx:24})],links:[["PC1",0,"SW1",1],["SW1",0,"R1",0],["R1",1,"SW2",0],["SW2",1,"PC2",0]]},
  tests:[["PC1","PC2",true,"Management reaches reception"],["PC2","PC1",true,"Reception reaches management"]],hint:"R1's interface on port 1: 192.168.1.1/24, and on port 2: 192.168.2.1/24. Then each computer's gateway = the router's interface in its network."},
 internet:{t:"Getting out to the internet",brief:"The local network works. Now make it reach the internet: the router gets an address from the provider, translates the private addresses (NAT), and the computer knows a DNS server.",preset:{devs:[H("ISP",450,60,{},"internet"),H("R1",450,190,{ifs:[{port:1,ip:"192.168.1.1",pfx:24,dhcp:{on:true,start:"192.168.1.100",end:"192.168.1.150",dns:""}}]},"router"),H("SW1",450,300,{},"switch"),H("PC1",300,410,{mode:"dhcp"}),H("LAP1",600,410,{mode:"dhcp"},"laptop")],links:[["ISP",0,"R1",0],["R1",1,"SW1",0],["SW1",1,"PC1",0],["SW1",2,"LAP1",0]]},
  tests:[["PC1","8.8.8.8",true,"PC1 reaches 8.8.8.8"],["PC1","google.com",true,"PC1 opens google.com by name"],["LAP1","example.com",true,"The laptop reaches example.com"]],hint:"R1's port-1 interface (toward the ISP): \"gets its address from the provider\" + NAT. In the inside interface's DHCP set DNS = 8.8.8.8, then renew the devices' addresses."},
 vlan:{t:"Splitting a switch with VLANs",brief:"One switch with two departments: staff (VLAN 10) and cameras (VLAN 20). Each department in a separate network, and the router connects them over one cable (router-on-a-stick).",preset:{devs:[H("R1",450,70,{ifs:[]},"router"),H("SW1",450,210,{},"switch"),H("PC1",150,380,{mode:"static",ip:"192.168.10.10",pfx:24,gw:"192.168.10.1"}),H("PC2",350,380,{mode:"static",ip:"192.168.10.11",pfx:24,gw:"192.168.10.1"}),H("CAM1",550,380,{mode:"static",ip:"192.168.20.10",pfx:24,gw:"192.168.20.1"},"camera"),H("CAM2",750,380,{mode:"static",ip:"192.168.20.11",pfx:24,gw:"192.168.20.1"},"camera")],links:[["R1",0,"SW1",0],["SW1",1,"PC1",0],["SW1",2,"PC2",0],["SW1",3,"CAM1",0],["SW1",4,"CAM2",0]]},
  tests:[["PC1","PC2",true,"Staff reaches staff"],["CAM1","CAM2",true,"Camera reaches camera"],["PC1","CAM1",true,"Staff reaches the camera through the router"],["@vlan","SW1",true,"Ports are split: 10 for staff and 20 for cameras"]],hint:"SW1: ports 2 and 3 on VLAN 10, ports 4 and 5 on VLAN 20, and port 1 (toward the router) a trunk. R1: two sub-interfaces on port 1: VLAN 10 = 192.168.10.1/24 and VLAN 20 = 192.168.20.1/24."},
 wan:{t:"Connecting two remote branches",brief:"Headquarters in Damascus (10.1.1.0/24) and the station in Latakia (10.2.2.0/24). Between the two routers is a private link 172.16.0.0/30. Each router knows only its own network: teach them the way.",preset:{devs:[H("PC-HQ",110,330,{mode:"static",ip:"10.1.1.10",pfx:24,gw:"10.1.1.1"}),H("R-HQ",280,180,{ifs:[{port:0,ip:"10.1.1.1",pfx:24},{port:1,ip:"172.16.0.1",pfx:30}]},"router"),H("R-LAT",620,180,{ifs:[{port:0,ip:"10.2.2.1",pfx:24},{port:1,ip:"172.16.0.2",pfx:30}]},"router"),H("PC-LAT",790,330,{mode:"static",ip:"10.2.2.10",pfx:24,gw:"10.2.2.1"})],links:[["PC-HQ",0,"R-HQ",0],["R-HQ",1,"R-LAT",1],["R-LAT",0,"PC-LAT",0]]},
  tests:[["PC-HQ","PC-LAT",true,"HQ reaches the station"],["PC-LAT","PC-HQ",true,"The station reaches HQ"]],hint:"On R-HQ: a route to 10.2.2.0/24 via 172.16.0.2. And on R-LAT: a route to 10.1.1.0/24 via 172.16.0.1. First try only one route and notice \"the reply got lost\"."},
 wifi:{t:"A secure wireless network",brief:"Add an access point, name the network, protect it with WPA2 or WPA3 and a password, then connect the laptop and the mobile to it.",preset:{devs:[H("R1",450,70,{ifs:[{port:0,ip:"192.168.5.1",pfx:24,dhcp:{on:true,start:"192.168.5.100",end:"192.168.5.200",dns:""}}]},"router"),H("LAP1",250,390,{mode:"dhcp"},"laptop"),H("MOB1",650,390,{mode:"dhcp"},"mobile")],links:[]},
  tests:[["@wifisec","",true,"The network is protected with WPA2 or WPA3"],["LAP1","192.168.5.1",true,"The laptop is connected and reaches the router"],["MOB1","LAP1",true,"The mobile reaches the laptop"]],hint:"Add an AP and connect it to the router with a cable. Set the network name, the security and the password. Then connect the laptop and the mobile to the AP (the link becomes wireless) and enter the same name and password on each."},
 fix:{t:"Troubleshooting challenge: fix the network",brief:"Your colleague built this network and nothing works! It has four mistakes: a wrong mask, a wrong gateway, a switch port in the wrong VLAN, and a missing route. Use ping, ipconfig and tracert to find them.",preset:{devs:[H("PC1",110,360,{mode:"static",ip:"192.168.1.10",pfx:16,gw:"192.168.1.1"}),H("PC2",300,400,{mode:"static",ip:"192.168.1.11",pfx:24,gw:"192.168.1.254"}),H("SW1",220,220,{ports:[{vlan:1},{vlan:1},{vlan:5},{vlan:1},{vlan:1},{vlan:1},{vlan:1},{vlan:1}]},"switch"),H("R1",420,110,{ifs:[{port:0,ip:"192.168.1.1",pfx:24},{port:1,ip:"172.16.0.1",pfx:30}]},"router"),H("R2",650,110,{ifs:[{port:0,ip:"10.0.0.1",pfx:24},{port:1,ip:"172.16.0.2",pfx:30}],routes:[{net:"192.168.1.0",pfx:24,via:"172.16.0.1"}]},"router"),H("SRV1",790,300,{mode:"static",ip:"10.0.0.5",pfx:24,gw:"10.0.0.1"},"server")],links:[["PC1",0,"SW1",1],["PC2",0,"SW1",2],["SW1",0,"R1",0],["R1",1,"R2",1],["R2",0,"SRV1",0]]},
  tests:[["PC1","PC2",true,"PC1 reaches PC2"],["PC1","SRV1",true,"PC1 reaches the server"],["PC2","SRV1",true,"PC2 reaches the server"]],hint:"Start with ipconfig on every device and compare the mask and gateway with the router. Then check the VLANs of the switch ports. Then R1's route table."},
 office:{t:"Capstone: a complete office network",brief:"Build an office network from scratch: staff in VLAN 10, guests and cameras in VLAN 20, an internal server named nas.local, DHCP for each department, and internet for everyone. Guests reach the internet only.",
  need:[["internet",1],["router",1],["switch",1],["pc",2],["server",1],["camera",1]],
  tests:[["@vlan","",true,"The switch has VLAN 10 and VLAN 20"],["PC1","@dhcp",true,"PC1 got its address from DHCP"],["PC1","nas.local",true,"PC1 reaches the server by the name nas.local"],["PC1","google.com",true,"PC1 reaches the internet by name"],["CAM1","8.8.8.8",true,"The camera reaches the internet"]],hint:"Plan on paper first: VLAN 10 = 192.168.10.0/24 and VLAN 20 = 192.168.20.0/24. The server has the static address 192.168.10.5 with a DNS record for nas.local. DHCP in VLAN 10 gives DNS = the server's address, and in VLAN 20 gives 8.8.8.8. The server forwards other names to 8.8.8.8."}
};
/* ================= main lab ================= */
var uid=0;
L.netsim=function(el){var proj=el.dataset.project?PROJ[el.dataset.project]:null,pkey=el.dataset.project||"free";
 U.lab(el,proj?"Network project:"+proj.t:"The free network simulator");el.classList.add("nsim");
 var devs=[],links=[],sel=null,connectMode=false,connFrom=null,done=false,okPings=0,leases={},rifAddr={},consoleLog={},anim=null;
 /* ---- UI skeleton ---- */
 var brief=U.el("div","box idea",null,el);
 var tools=U.el("div","seg npal",null,el);
 var cbtn=U.el("button","btn","🔌 Connect mode",null);cbtn.type="button";
 Object.keys(TYPES).forEach(function(k){var b=U.el("button",null,TYPES[k].ic+" "+TYPES[k].n,tools);b.type="button";b.onclick=function(){addDev(k);};});
 tools.appendChild(cbtn);var clr=U.el("button","btn","🗑 Clear all",tools);clr.type="button";clr.onclick=function(){if(proj&&proj.preset){load(proj.preset);}else{devs=[];links=[];sel=null;}render();};
 var hintEl=U.el("div","note","Drag devices to arrange them. Turn on \"connect mode\", then click two devices to connect them with a cable. Click a device to configure it.",el);
 var stage=U.el("div","nstage",null,el),svgWrap=U.el("div","nsvg",null,stage);
 var panel=U.el("div","npanel",null,el);
 var probs=U.el("div","cprob",null,el);
 var tb=U.el("div","seg",null,el),runT=U.el("button","btn primary","▶ Run project tests",tb);runT.type="button";if(!proj)runT.style.display="none";var testOut=U.el("div","cprob",null,el);
 if(proj){brief.innerHTML="<h4>Task</h4><p></p><p class=\"cap\"></p>";brief.querySelector("p").textContent=proj.brief;var ht=U.el("details",null,"<summary>Hint</summary><p></p>",brief);ht.querySelector("p").textContent=proj.hint;}
 else brief.innerHTML="<h4>The free simulator</h4><p>Build any network you like: devices, switches, routers, access points and the internet. Then test it from any device's command prompt.</p>";
 cbtn.onclick=function(){connectMode=!connectMode;connFrom=null;cbtn.classList.toggle("primary",connectMode);hintEl.textContent=connectMode?"Connect mode: click the first device, then the second. Click a cable to delete it.":"Drag devices to arrange them. Turn on \"connect mode\", then click two devices to connect them with a cable. Click a device to configure it.";render();};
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
 function connect(a,b){if(a===b)return;var pa=freePort(a),pb=freePort(b);if(pa<0||pb<0){flash("No free port on"+(pa<0?a.name:b.name));return;}if(TYPES[a.t].host&&TYPES[b.t].host&&!(a.t==="ap"||b.t==="ap")){/* direct host-host allowed */}links.push({a:[a.id,pa],b:[b.id,pb]});render();}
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
   if(cur.k==="host"){var h=cur.d,a=hostAddr(h);hop(path,h,a?a.ip:null);if(!a)return {ok:false,why:h.name+": no IP address",path:path};if(a.src==="apipa")return {ok:false,why:h.name+": found no DHCP server so it gave itself a 169.254.x.x address",path:path};
    if(src==null)src=a.ip;var dom=hostDomain(h);
    if(same(dst,a.ip,a.pfx)){var ep=findIn(dom,dst);if(!ep)return {ok:false,why:"Nobody answers for"+ips(dst)+" on the local network (ARP got no answer). Check the cable, the VLAN or the address",path:path};return arrive(ep,path,src);}
    if(a.gw==null)return {ok:false,why:h.name+": the destination is outside its network and there is no gateway",path:path};if(!same(a.gw,a.ip,a.pfx))return {ok:false,why:h.name+": the gateway"+ips(a.gw)+" is not in its network (check the mask)",path:path};
    var g=findIn(dom,a.gw);if(!g)return {ok:false,why:"The gateway"+ips(a.gw)+" doesn't answer on"+h.name,path:path};if(g.k==="host")return {ok:false,why:"The gateway"+ips(a.gw)+" is an ordinary device, not a router",path:path};
    if(g.k==="cloud"){cur={k:"cloud"};continue;}cur={k:"router",d:g.d};continue;}
   if(cur.k==="router"){var r=cur.d;hop(path,r,null);var mine=r.cfg.ifs.map(function(f,i){return rifIp(r,i);});
    for(var i=0;i<mine.length;i++){if(mine[i]&&mine[i].ip===dst)return {ok:true,path:path,end:{k:"rif",d:r,i:i},src:src};}
    var outIf=-1;for(i=0;i<mine.length;i++){if(mine[i]&&same(dst,mine[i].ip,mine[i].pfx)){outIf=i;break;}}
    if(outIf>=0){var dom2=rifDomain(r,outIf),ep2=findIn(dom2,dst);if(!ep2)return {ok:false,why:r.name+": the network"+ips(net(dst,mine[outIf].pfx))+" is connected to it but nobody answers for"+ips(dst),path:path};if(r.cfg.ifs[outIf].nat&&isPriv(src))src=mine[outIf].ip;return arrive(ep2,path,src);}
    var via=routerLookup(r,dst);if(via==null)return {ok:false,why:r.name+": knows no route to"+ips(dst)+" (add a route or a default route)",path:path};
    var vi=-1;for(i=0;i<mine.length;i++){if(mine[i]&&same(via,mine[i].ip,mine[i].pfx)){vi=i;break;}}if(vi<0)return {ok:false,why:r.name+": the next hop"+ips(via)+" is not in any network connected to it",path:path};
    var nx=findIn(rifDomain(r,vi),via);if(!nx)return {ok:false,why:r.name+": the next hop"+ips(via)+" doesn't answer",path:path};if(r.cfg.ifs[vi].nat&&isPriv(src))src=mine[vi].ip;
    if(nx.k==="cloud"){cur={k:"cloud",d:nx.d};continue;}if(nx.k==="rif"){cur={k:"router",d:nx.d};continue;}return {ok:false,why:ips(via)+" is an ordinary device, not a router",path:path};}
   if(cur.k==="cloud"){var cd=cur.d||devs.filter(function(d){return d.t==="internet";})[0];hop(path,cd,null);
    if(INET[ips(dst)]){if(isPriv(src))return {ok:false,why:"The packet reached the internet with a private address"+ips(src)+" so the reply will never return. Enable NAT on the router interface toward the provider",path:path};return {ok:true,path:path,end:{k:"inet",ip:dst},src:src};}
    if(isPriv(dst))return {ok:false,why:"Private addresses are not routed on the internet",path:path};return {ok:false,why:"There is no device on the internet with the address"+ips(dst),path:path};}}
  return {ok:false,why:"Routing loop: the packet circles between routers (TTL expired)",path:path};}
 function arrive(ep,path,src){if(ep.k==="host"){hop(path,ep.d,epIp(ep));return {ok:true,path:path,end:ep,src:src};}if(ep.k==="rif"){hop(path,ep.d,epIp(ep));return {ok:true,path:path,end:ep,src:src};}hop(path,ep.d,epIp(ep));return {ok:true,path:path,end:ep,src:src};}
 function ping(h,dst){var f=forward({k:"host",d:h},dst,null);if(!f.ok)return f;if(f.end&&f.end.k==="inet")return f;
  var back;if(f.end.k==="host")back=forward({k:"host",d:f.end.d},f.src,null);else if(f.end.k==="rif")back=forward({k:"router",d:f.end.d},f.src,f.end.d.cfg.ifs[f.end.i]?epIp(f.end):null);else back={ok:true,path:[]};
  if(!back.ok)return {ok:false,why:"The request reached"+ips(dst)+" but the reply got lost:"+back.why,path:f.path.concat(back.path)};return {ok:true,path:f.path,back:back.path};}
 /* ---- DNS ---- */
 function resolve(h,name){name=name.toLowerCase();var a=hostAddr(h);if(!a)return {ok:false,why:"No IP address"};if(a.dns==null)return {ok:false,why:"No DNS server is configured on"+h.name};
  var srv=devs.filter(function(d){var x=hostAddr(d);return TYPES[d.t].host&&x&&x.ip===a.dns;})[0];
  var p=ping(h,a.dns);if(!p.ok)return {ok:false,why:"DNS server"+ips(a.dns)+" can't be reached:"+p.why};
  if(srv){var recs=parseRecs(srv.cfg.dnsrec||"");if(recs[name]!=null)return {ok:true,ip:recs[name],by:srv.name};if(srv.t!=="server")return {ok:false,why:ips(a.dns)+" is not a DNS server"};var fw=ipn(srv.cfg.fwd);if(fw==null)return {ok:false,why:srv.name+": doesn't know"+name+" and has no upstream server to forward to"};var p2=ping(srv,fw);if(!p2.ok)return {ok:false,why:srv.name+" can't reach the forwarding server"+ips(fw)+": "+p2.why};if(INAMES[name])return {ok:true,ip:ipn(INAMES[name]),by:srv.name+" ← "+ips(fw)};return {ok:false,why:"NXDOMAIN: the name"+name+" does not exist"};}
  if(INET[ips(a.dns)]){if(INAMES[name])return {ok:true,ip:ipn(INAMES[name]),by:ips(a.dns)};if(/\.local$/.test(name))return {ok:false,why:".local names are known only to your internal server, not to"+ips(a.dns)};return {ok:false,why:"NXDOMAIN: the name"+name+" does not exist"};}
  var rt=devs.some(function(d){return TYPES[d.t].rt&&d.cfg.ifs.some(function(f,i){var x=rifIp(d,i);return x&&x.ip===a.dns;});});if(rt)return {ok:false,why:"The router in this simulator doesn't run a DNS server. Use 8.8.8.8 or your internal server"};
  return {ok:false,why:ips(a.dns)+" is not a DNS server"};}
 function parseRecs(t){var r={};String(t).split(/\n/).forEach(function(l){var m=l.trim().split(/\s+/);if(m.length>=2){var n=ipn(m[1]);if(n!=null)r[m[0].toLowerCase()]=n;}});return r;}
 function target(h,s){var n=ipn(s);if(n!=null)return {ip:n};var d=byName(s);if(d&&TYPES[d.t].host){var a=hostAddr(d);return a?{ip:a.ip,label:d.name}:{err:d.name+" has no address"};}if(/[a-z]/i.test(s)){var r=resolve(h,s);if(!r.ok)return {err:"Ping request could not find host "+s+". ("+r.why+")"};return {ip:r.ip,label:s,by:r.by};}return {err:"Invalid address:"+s};}
 /* ---- validation ---- */
 function validate(){var errs=[],warns=[],seen={};
  devs.forEach(function(d){var T=TYPES[d.t];
   if(!links.some(function(l){return l.a[0]===d.id||l.b[0]===d.id;})&&!T.cloud)warns.push(d.name+": not connected to anything");
   if(T.host){var a=hostAddr(d);if(d.cfg.mode==="static"){if(d.cfg.ip&&ipn(d.cfg.ip)==null)errs.push(d.name+": the address \""+d.cfg.ip+"\" is invalid");if(d.cfg.gw&&ipn(d.cfg.gw)==null)errs.push(d.name+": the gateway is invalid");}
    if(a&&a.src!=="apipa"){var k=a.ip;if(seen[k])errs.push("Address conflict:"+seen[k]+" and"+d.name+" on"+ips(k));seen[k]=d.name;if(a.pfx<31&&(a.ip===net(a.ip,a.pfx)||a.ip===bcast(a.ip,a.pfx)))errs.push(d.name+": "+ips(a.ip)+" address"+(a.ip===net(a.ip,a.pfx)?"The network":"Broadcast")+" and cannot be given to a device");if(a.gw!=null&&!same(a.gw,a.ip,a.pfx))errs.push(d.name+": the gateway"+ips(a.gw)+" outside its network /"+a.pfx);}
    if(a&&a.src==="apipa")warns.push(d.name+": asks for an automatic address and found no DHCP server");
    var wl=links.filter(function(l){return (l.a[0]===d.id||l.b[0]===d.id)&&isWifi(l);})[0];if(wl&&!linkUp(wl))errs.push(d.name+": didn't join the wireless network (network name or password)");}
   if(T.rt){var subs={};d.cfg.ifs.forEach(function(f,i){var r=rifIp(d,i);if(f.client&&!r)warns.push(d.name+": the interface on port"+(f.port+1)+" is waiting for an address from the provider but isn't connected to it");if(!f.client&&f.ip&&ipn(f.ip)==null)errs.push(d.name+": invalid interface address");if(r){var nk=net(r.ip,r.pfx)+"/"+r.pfx;if(subs[nk])errs.push(d.name+": two interfaces in the same network"+ips(net(r.ip,r.pfx))+"/"+r.pfx);subs[nk]=1;if(seen[r.ip])errs.push("Address conflict:"+seen[r.ip]+" and"+d.name+" on"+ips(r.ip));seen[r.ip]=d.name;}
    if(f.vlan){var l=linkAt(d.id,f.port),o=l&&other(l,d.id,f.port),od=o&&dev(o[0]);if(od&&TYPES[od.t].sw&&!od.cfg.ports[o[1]].trunk)errs.push(d.name+": the VLAN interface"+f.vlan+" is connected to port"+(o[1]+1)+" on"+od.name+" which is not a trunk");}
    if(f.dhcp.on){var s=ipn(f.dhcp.start),e=ipn(f.dhcp.end);if(!r||s==null||e==null||!same(s,r.ip,r.pfx)||!same(e,r.ip,r.pfx))errs.push(d.name+": the DHCP range must be inside the interface's network"+(r?ips(net(r.ip,r.pfx))+"/"+r.pfx:""));}});}
   if(d.t==="ap"){if(!d.cfg.ssid)warns.push(d.name+": no network name (SSID)");if(d.cfg.sec==="open")warns.push(d.name+": an open network with no password: anyone can join");else if(d.cfg.sec==="wep")errs.push(d.name+": WEP has been broken for years; use WPA2 or WPA3");else if((d.cfg.pass||"").length<8)errs.push(d.name+": the Wi‑Fi password is shorter than 8 characters");}});
  return {errs:errs,warns:warns};}
 /* ---- render ---- */
 var W=900,Hh=480;
 function render(){computeAddr();renderSvg();renderPanel();var v=validate();probs.innerHTML="";if(!devs.length){}else if(!v.errs.length&&!v.warns.length)U.el("div","ok","✓ No visible problems in the settings",probs);v.errs.forEach(function(e){U.el("div","er",null,probs).textContent="✗ "+e;});v.warns.forEach(function(w){U.el("div","wn",null,probs).textContent="⚠ "+w;});emit();}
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
  svg.querySelectorAll(".nlink").forEach(function(ln){ln.style.cursor="pointer";ln.addEventListener("click",function(ev){ev.stopPropagation();if(!connectMode){flash("Turn on \"connect mode\" to delete the cable");return;}links.splice(+ln.dataset.l,1);render();});});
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
 function renderPanel(){panel.innerHTML="";if(!sel||devs.indexOf(sel)<0){panel.innerHTML='<p class="note">Click any device to configure it. For computers and servers a command prompt also appears here.</p>';return;}var d=sel,T=TYPES[d.t];
  var cfgBox=U.el("div","ncfg",null,panel),h=U.el("div","cch",null,cfgBox);U.el("b",null,T.ic+" "+d.name+" — "+T.n,h);var x=U.el("button","cx","🗑 Delete",h);x.type="button";x.onclick=function(){links=links.filter(function(l){return l.a[0]!==d.id&&l.b[0]!==d.id;});devs.splice(devs.indexOf(d),1);sel=null;render();};
  field(cfgBox,"Name",d.name,function(v){if(v&&!byName(v))d.name=v;render();});
  if(T.host){field(cfgBox,"The address",d.cfg.mode,function(v){d.cfg.mode=v;render();},{sel:[["static","Static (manual)"],["dhcp","Automatic (DHCP)"]]});
   if(d.cfg.mode==="static"){field(cfgBox,"IP",d.cfg.ip,function(v){d.cfg.ip=v;render();},{ph:"192.168.1.10"});field(cfgBox,"Mask",d.cfg.pfx,function(v){d.cfg.pfx=+v;render();},{sel:pfxSel()});field(cfgBox,"Gateway",d.cfg.gw,function(v){d.cfg.gw=v;render();},{ph:"192.168.1.1"});field(cfgBox,"DNS",d.cfg.dns,function(v){d.cfg.dns=v;render();},{ph:"8.8.8.8"});}
   else{var a=hostAddr(d);U.el("div","note",a?(a.src==="dhcp"?"Got it from"+a.srv+": "+ips(a.ip)+"/"+a.pfx+" · gateway"+ips(a.gw)+(a.dns!=null?" · DNS "+ips(a.dns):" · no DNS"):"Found no DHCP server: address"+ips(a.ip)+" (APIPA)"):"Not connected",cfgBox);}
   if(T.wifi){field(cfgBox,"Wi‑Fi name",d.cfg.ssid,function(v){d.cfg.ssid=v;render();},{ph:"Station-WiFi"});field(cfgBox,"The password",d.cfg.pass,function(v){d.cfg.pass=v;render();});}
   if(d.t==="server"){U.el("h4",null,"DNS server (records: name then address on each line)",cfgBox);field(cfgBox,"Records",d.cfg.dnsrec,function(v){d.cfg.dnsrec=v;render();},{area:true,ph:"nas.local 192.168.10.5"});field(cfgBox,"Forward to",d.cfg.fwd,function(v){d.cfg.fwd=v;render();},{ph:"8.8.8.8"});}
   consoleUI(d);}
  if(T.sw){if(d.t==="ap"){field(cfgBox,"Network name (SSID)",d.cfg.ssid,function(v){d.cfg.ssid=v;render();},{ph:"Station-WiFi"});field(cfgBox,"Protection",d.cfg.sec,function(v){d.cfg.sec=v;render();},{sel:[["open","Open (no protection)"],["wep","WEP (old)"],["wpa2","WPA2"],["wpa3","WPA3"]]});if(d.cfg.sec!=="open")field(cfgBox,"The password",d.cfg.pass,function(v){d.cfg.pass=v;render();});}
   var tw=U.el("div","tablewrap",null,cfgBox),tbl='<table class="t"><thead><tr><th>Port</th><th>Connected to</th><th>VLAN</th><th>Trunk</th></tr></thead><tbody>';for(var p=0;p<TYPES[d.t].ports;p++){var l=linkAt(d.id,p),o=l?dev(other(l,d.id,p)[0]):null;tbl+='<tr><td>'+(p+1)+'</td><td>'+(o?o.name:"—")+'</td><td><input type="number" min="1" max="4094" data-v="'+p+'" value="'+d.cfg.ports[p].vlan+'" style="width:70px"'+(d.cfg.ports[p].trunk?" disabled":"")+'></td><td><input type="checkbox" data-t="'+p+'"'+(d.cfg.ports[p].trunk?" checked":"")+'></td></tr>';}tw.innerHTML=tbl+"</tbody></table>";
   tw.querySelectorAll("[data-v]").forEach(function(i){i.onchange=function(){d.cfg.ports[+i.dataset.v].vlan=Math.max(1,+i.value||1);render();};});tw.querySelectorAll("[data-t]").forEach(function(i){i.onchange=function(){d.cfg.ports[+i.dataset.t].trunk=i.checked;render();};});}
  if(T.rt){U.el("h4",null,"Interfaces",cfgBox);d.cfg.ifs.forEach(function(f,i){var b=U.el("div","nif",null,cfgBox),hh=U.el("div","cch",null,b);U.el("b",null,"Port"+(f.port+1)+(f.vlan?" · VLAN "+f.vlan:""),hh);var xx=U.el("button","cx","✕",hh);xx.type="button";xx.onclick=function(){d.cfg.ifs.splice(i,1);render();};
    field(b,"Port",f.port,function(v){f.port=+v;render();},{sel:[0,1,2,3].map(function(q){var l=linkAt(d.id,q),o=l?dev(other(l,d.id,q)[0]):null;return [q,(q+1)+(o?" → "+o.name:"")];})});
    field(b,"VLAN (sub-interface)",f.vlan||"",function(v){f.vlan=+v||null;render();},{num:true,ph:"None"});
    field(b,"From the provider",f.client,function(v){f.client=v;render();},{check:true});
    if(!f.client){field(b,"IP",f.ip,function(v){f.ip=v;render();},{ph:"192.168.1.1"});field(b,"Mask",f.pfx,function(v){f.pfx=+v;render();},{sel:pfxSel()});}else{var ra=rifIp(d,i);U.el("div","note",ra?"Got"+ips(ra.ip)+"/30, gateway"+ips(ra.gw):"Waiting for a link to the internet",b);}
    field(b,"Outbound NAT",f.nat,function(v){f.nat=v;render();},{check:true});
    if(!f.client){field(b,"DHCP server",f.dhcp.on,function(v){f.dhcp.on=v;render();},{check:true});if(f.dhcp.on){field(b,"From",f.dhcp.start,function(v){f.dhcp.start=v;render();},{ph:"192.168.1.100"});field(b,"To",f.dhcp.end,function(v){f.dhcp.end=v;render();},{ph:"192.168.1.200"});field(b,"DNS handed out",f.dhcp.dns,function(v){f.dhcp.dns=v;render();},{ph:"8.8.8.8"});}}});
   var add=U.el("button","btn","+ Interface",cfgBox);add.type="button";add.onclick=function(){var used=d.cfg.ifs.map(function(f){return f.port;}),p=[0,1,2,3].filter(function(q){return used.indexOf(q)<0;})[0];d.cfg.ifs.push(normIf({port:p==null?0:p}));render();};
   U.el("h4",null,"Routing table (static routes)",cfgBox);var rt=U.el("div",null,null,cfgBox);
   d.cfg.routes.forEach(function(r,i){var row=U.el("div","crule",null,rt);U.el("span",null,"To",row);var a=document.createElement("input");a.value=r.net;a.dir="ltr";a.placeholder="10.2.2.0";a.style.width="120px";a.onchange=function(){r.net=a.value.trim();render();};row.appendChild(a);var pp=document.createElement("select");pfxSel().concat([[0,"/0 (everything: default)"]]).forEach(function(o){var e=document.createElement("option");e.value=o[0];e.textContent=o[1];if(+o[0]===+r.pfx)e.selected=true;pp.appendChild(e);});pp.onchange=function(){r.pfx=+pp.value;render();};row.appendChild(pp);U.el("span",null,"via",row);var v=document.createElement("input");v.value=r.via;v.dir="ltr";v.placeholder="172.16.0.2";v.style.width="120px";v.onchange=function(){r.via=v.value.trim();render();};row.appendChild(v);var xx=U.el("button","cx","✕",row);xx.type="button";xx.onclick=function(){d.cfg.routes.splice(i,1);render();};});
   var ar=U.el("button","btn","+ Route",cfgBox);ar.type="button";ar.onclick=function(){d.cfg.routes.push({net:"",pfx:24,via:""});render();};
   var conn=d.cfg.ifs.map(function(f,i){var r=rifIp(d,i);return r?"C  "+ips(net(r.ip,r.pfx))+"/"+r.pfx+"  directly connected (port"+(f.port+1)+(f.vlan?" v"+f.vlan:"")+")":null;}).filter(Boolean),st=d.cfg.routes.filter(function(r){return ipn(r.net)!=null&&ipn(r.via)!=null;}).map(function(r){return "S  "+r.net+"/"+r.pfx+"  via"+r.via;});Object.keys(rifAddr).forEach(function(k){if(+k.split(":")[0]===d.id)st.push("S* 0.0.0.0/0  via"+ips(rifAddr[k].gw)+" (from the provider)");});
   var rc=U.el("div","code",null,cfgBox);rc.textContent=(d.name+"# show ip route\n")+(conn.concat(st).join("\n")||"(empty)");}
  if(T.cloud){U.el("p","note","This represents the internet provider: it automatically gives the router interface connected to it a public address (turn on \"from the provider\" on the interface). Behind it: 8.8.8.8, google.com, example.com and others.",cfgBox);}}
 /* ---- console ---- */
 function consoleUI(d){var box=U.el("div","nconsole",null,panel);U.el("b",null,"Command prompt on"+d.name,box);var out=U.el("div","term",null,box);out.style.height="230px";var row=U.el("div","termbar",null,box);
  ["ipconfig","ping ","tracert ","nslookup ","arp -a","ipconfig /renew"].forEach(function(c){var b=U.el("button",null,"",row);b.textContent=c.trim();b.type="button";b.onclick=function(){inp.value=c;inp.focus();};});
  var line=U.el("div","ln",null,out);line.dir="ltr";var pr=U.el("span","pr","C:\\> ",line),inp=document.createElement("input");inp.autocomplete="off";inp.spellcheck=false;line.appendChild(inp);
  (consoleLog[d.id]||[]).forEach(function(l){add(l[0],l[1]);});
  function add(t,c){var e=document.createElement("div");e.className="ln"+(c?" "+c:"");e.dir="auto";e.textContent=t;out.insertBefore(e,line);}
  function say(t,c){(consoleLog[d.id]=consoleLog[d.id]||[]).push([t,c||""]);add(t,c);}
  inp.addEventListener("keydown",function(e){if(e.key!=="Enter")return;var cmd=inp.value.trim();inp.value="";say("C:\\> "+cmd);run(cmd);out.scrollTop=out.scrollHeight;});
  out.onclick=function(){inp.focus({preventScroll:true});};
  function run(cmd){var p=cmd.split(/\s+/),c=(p[0]||"").toLowerCase(),a=hostAddr(d);
   if(!c)return;
   if(c==="ipconfig"){if(p[1]==="/renew"){computeAddr();a=hostAddr(d);render();say(d.cfg.mode==="dhcp"?(a&&a.src==="dhcp"?"Address renewed from"+a.srv:"No DHCP server found"):"The address is static: nothing to renew");return;}
    var mac="00-1A-2B-"+("0"+(d.id*7%256).toString(16)).slice(-2).toUpperCase()+"-"+("0"+(d.id*13%256).toString(16)).slice(-2).toUpperCase()+"-"+("0"+(d.id*29%256).toString(16)).slice(-2).toUpperCase();
    say("Ethernet adapter:\n   Physical Address . . . : "+mac+"\n   DHCP Enabled . . . . . : "+(d.cfg.mode==="dhcp"?"Yes":"No")+"\n   IPv4 Address . . . . . : "+(a?ips(a.ip):"(none)")+(a&&a.src==="apipa"?"  (Autoconfiguration — APIPA)":"")+"\n   Subnet Mask  . . . . . : "+(a?ips(mask(a.pfx)):"")+"\n   Default Gateway  . . . : "+(a&&a.gw!=null?ips(a.gw):"")+"\n   DNS Servers  . . . . . : "+(a&&a.dns!=null?ips(a.dns):""));U.emit("netcmd",{c:"ipconfig"});return;}
   if(c==="ping"||c==="tracert"||c==="traceroute"){if(!p[1]){say("Usage:"+c+" address-or-name","er");return;}var t=target(d,p[1]);if(t.err){say(t.err,"er");return;}if(t.by)say("Name"+p[1]+" = "+ips(t.ip)+" (answered by:"+t.by+")");
    var r=ping(d,t.ip);if(c==="ping"){if(r.ok){say("Pinging "+ips(t.ip)+" with 32 bytes of data:");for(var i=0;i<4;i++)say("Reply from "+ips(t.ip)+": bytes=32 time="+(r.path.length*1+((i*3)%2))+"ms TTL="+(64-r.path.filter(function(x){return TYPES[x.d.t].rt;}).length));say("Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)","ok");okPings++;}else{say("Request timed out. × 4","er");say("Reason:"+r.why,"er");}}
    else{var k=1;r.path.slice(1).forEach(function(x){if(TYPES[x.d.t].rt||TYPES[x.d.t].cloud||TYPES[x.d.t].host){var ipx=x.ip!=null?ips(x.ip):(TYPES[x.d.t].rt?"("+x.d.name+")":x.d.name);say("  "+(k++)+"    1 ms   "+x.d.name+"  "+ipx);}});if(!r.ok){say("  "+k+"    *    *    *   Request timed out.","er");say("Reason:"+r.why,"er");}else say("Trace complete.","ok");}
    animate(r.path,r.ok);U.emit("netcmd",{c:c,ok:r.ok,to:p[1]});emit();return;}
   if(c==="nslookup"){if(!p[1]){say("Usage: nslookup name","er");return;}var rr=resolve(d,p[1]);if(rr.ok){say("Server:  "+(a&&a.dns!=null?ips(a.dns):"")+"\nName:    "+p[1]+"\nAddress: "+ips(rr.ip));}else say("*** "+rr.why,"er");U.emit("netcmd",{c:"nslookup",ok:rr.ok});return;}
   if(c==="arp"){var dom=hostDomain(d);if(!dom.length){say("No ARP Entries Found.");return;}say("Interface: "+(a?ips(a.ip):"")+"\n  Internet Address      Physical Address      Type");dom.forEach(function(e){var ip=epIp(e);if(ip!=null&&(!a||same(ip,a.ip,a.pfx)))say("  "+ips(ip).padEnd(22)+("00-1a-2b-"+(e.d.id*7%256).toString(16).padStart(2,"0")+"-"+(e.d.id*13%256).toString(16).padStart(2,"0")+"-"+(e.d.id*29%256).toString(16).padStart(2,"0")).padEnd(22)+"dynamic");});U.emit("netcmd",{c:"arp"});return;}
   if(c==="cls"||c==="clear"){consoleLog[d.id]=[];out.querySelectorAll(".ln").forEach(function(x){if(x!==line)x.remove();});return;}
   if(c==="help")return say("Commands: ipconfig, ipconfig /renew, ping address-or-name, tracert, nslookup name, arp -a, cls");
   say("'"+c+"' is not recognized. Type help","er");}}
 /* ---- tests ---- */
 runT.onclick=function(){computeAddr();testOut.innerHTML="";var all=true,res=[];
  if(proj.need){proj.need.forEach(function(n){var c=devs.filter(function(d){return d.t===n[0];}).length;if(c<n[1]){all=false;res.push([false,"Missing:"+TYPES[n[0]].n+" ("+c+" of"+n[1]+")"]);}});}
  var v=validate();if(v.errs.length){all=false;res.push([false,"Configuration errors:"+v.errs.length+" (see the list above)"]);}
  proj.tests.forEach(function(t){var ok=false;
   if(t[0]==="@vlan"){var sws=devs.filter(function(d){return d.t==="switch"&&(!t[1]||d.name===t[1]);});ok=sws.some(function(s){var vs={};s.cfg.ports.forEach(function(p,i){if(!p.trunk&&linkAt(s.id,i))vs[p.vlan]=1;});return vs[10]&&vs[20]&&s.cfg.ports.some(function(p){return p.trunk;});});}
   else if(t[0]==="@wifisec"){ok=devs.some(function(d){return d.t==="ap"&&(d.cfg.sec==="wpa2"||d.cfg.sec==="wpa3")&&(d.cfg.pass||"").length>=8;});}
   else{var h=byName(t[0]);if(!h){res.push([false,t[3]+" — there is no device named"+t[0]]);all=false;return;}
    if(t[1]==="@dhcp"){var a=hostAddr(h);ok=h.cfg.mode==="dhcp"&&a&&a.src==="dhcp";}
    else{var tg=target(h,t[1]);if(tg.err)ok=false;else ok=ping(h,tg.ip).ok;}}
   if(ok!==t[2])all=false;res.push([ok===t[2],t[3]]);});
  res.forEach(function(r){U.el("div",r[0]?"ok":"er",null,testOut).textContent=(r[0]?"✓ ":"✗ ")+r[1];});
  if(all){done=true;U.el("div","ok",null,testOut).innerHTML="<b>🎉 The network works as required!</b>";if(!el._cel){el._cel=1;U.event("netproj",pkey);}}emit();};
 function emit(){U.emit("netsim",{project:pkey,done:done,n:devs.length,links:links.length,pings:okPings,valid:!validate().errs.length,types:devs.map(function(d){return d.t;}).join(",")});}
 if(proj&&proj.preset)load(proj.preset);
 el._api={devs:function(){return devs;},links:function(){return links;},byName:byName,add:function(t,o){return addDev(t,o);},link:function(a,pa,b,pb){links.push({a:[byName(a).id,pa],b:[byName(b).id,pb]});},render:render,test:function(){runT.onclick();return testOut.textContent;},ping:function(a,b){computeAddr();var h=byName(a),t=target(h,b);return t.err||ping(h,t.ip);},normIf:normIf};
 render();};
window.SA_NETPROJ=PROJ;
})();
