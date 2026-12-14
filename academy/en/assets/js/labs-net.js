(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function ipn(s){var p=String(s==null?"":s).trim().split(".");if(p.length!==4)return null;var n=0;for(var i=0;i<4;i++){if(!/^\d{1,3}$/.test(p[i])||+p[i]>255)return null;n=n*256+(+p[i]);}return n>>>0;}
function ips(n){return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");}
function mask(p){return p<=0?0:(0xffffffff<<(32-p))>>>0;}
function net(n,p){return (n&mask(p))>>>0;}
function bc(n,p){return (net(n,p)|(~mask(p)>>>0))>>>0;}
function same(a,b,p){return net(a,p)===net(b,p);}
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1));}

/* ===== devices catalog ===== */
var DEV=[
 ["modem","📡","Modem / ONT","Converts the provider's line signal (phone, cable, fiber) into Ethernet. It is the home's or office's door to the internet.","Layer 1–2","It usually comes from the provider, and many are combined with a router."],
 ["router","🛜","The router","Connects different networks to each other and decides the route of every packet. It usually includes NAT, DHCP and a basic firewall.","Layer 3 (IP)","Every local network needs at least one router to get out of it."],
 ["switch","🔀","The switch","Connects the devices inside one network and sends each frame only to the right port, by MAC address.","Layer 2 (MAC)","Unmanaged: plug and play. Managed: VLANs and monitoring. PoE: powers cameras and phones over the cable."],
 ["hub","⭕","The hub (old)","Repeats everything on every port. Completely replaced by the switch.","Layer 1","If you find one in an old network: replace it."],
 ["ap","📶","The Wi‑Fi access point","Turns the wired network into a wireless one. Several access points with one name cover a whole building.","Layer 2","Connected by cable to a switch, and usually powered by PoE."],
 ["firewall","🧱","Firewall","Inspects traffic between networks and allows or blocks it according to rules. Professional ones understand applications.","Layer 3–7","Placed between the local network and the internet, or between departments."],
 ["server","🗄","The server","A computer that provides a service to others: files, a database, DNS, recordings, monitoring.","Application","Always gets a static address so everyone can find it."],
 ["nas","💽","NAS storage server","A box of disks on the network for shared storage and backups.","Application","Use RAID to protect the data from a disk failure."],
 ["patch","🧷","Patch panel","The point in the cabinet where all the in-wall cables end, then short cables connect them to the switch.","Organization","Numbering every port and every wall jack saves hours of troubleshooting."],
 ["cable","〰","Ethernet cable","Cat5e up to 1 Gbps, Cat6 up to 10 Gbps over short runs, and a maximum length of 100 meters.","Layer 1","For longer distances or between buildings: fiber optic."],
 ["fiber","🌈","Fiber optic and SFP","Carries light over kilometers, unaffected by electricity and lightning. It enters the switch through an SFP module.","Layer 1","Ideal between two buildings or up to an antenna mast."],
 ["poe","⚡","PoE power injector","Sends power together with data over the same Ethernet cable.","Layer 1","For cameras, phones and access points in places with no power outlet."],
 ["voip","☎","IP phone","A phone that runs over the network instead of a phone line. It connects to a PBX using the SIP protocol.","Application","It usually has two ports: one for the network and one the computer passes through."],
 ["pbx","📞","IP-PBX","Manages internal numbers, call transfer and voicemail, and connects to outside lines.","Application","Such as Asterisk or FreePBX on a small server."],
 ["camera","📷","IP camera","Streams video over the network to an NVR or a server.","Application","Put it in a separate VLAN: cheap cameras are a security weak point."],
 ["ups","🔋","UPS (uninterruptible power supply)","Keeps the router, switch and server running during a power cut.","Power","Work out the runtime you need, and monitor the battery."]];
L.netdev=function(el){U.lab(el,"Network devices — click any device");var g=U.el("div","pgrid",null,el),v=U.el("div","pview",null,el),seen={};
 DEV.forEach(function(d,i){var b=U.el("button","pchip",'<span class="pi">'+d[1]+'</span><span><b></b></span>',g);b.type="button";b.querySelector("b").textContent=d[2];b.onclick=function(){show(i);};});
 function show(i){var d=DEV[i];seen[d[0]]=1;g.querySelectorAll(".pchip").forEach(function(b,k){b.classList.toggle("on",k===i);});v.innerHTML='<div class="phead"><span class="pi">'+d[1]+'</span><div><h3></h3><small></small></div></div><p class="w"></p><p class="cap"></p>';v.querySelector("h3").textContent=d[2];v.querySelector("small").textContent="Layer:"+d[4];v.querySelector(".w").textContent=d[3];v.querySelector(".cap").textContent="💡 "+d[5];U.emit("netdev",{seen:Object.keys(seen).length});}
 show(0);};

/* ===== layers / encapsulation ===== */
L.layers=function(el){U.lab(el,"Lab: a message's journey through the layers");var step=0;
 var S=[["Application","The browser requests a page: GET /status","#60a5fa",["Data"]],["Transport TCP","Adds source port 51234 and destination port 80, plus a sequence number to reorder and re-request what was lost","#34d399",["TCP","Data"]],["Network IP","Adds source address 192.168.1.10, destination 93.184.216.34, and a TTL","#fbbf24",["IP","TCP","Data"]],["Link Ethernet","Adds the source MAC (your computer) and the destination MAC (the router!), and an FCS error check at the end","#f472b6",["ETH","IP","TCP","Data","FCS"]],["Physical","The frame becomes electrical pulses on the cable, radio waves on Wi‑Fi, or light in fiber","#a78bfa",["0101101001110100…"]]];
 var svg=U.svg(el,640,250),row=U.el("div","seg",null,el),b1=U.el("button","btn","→ Send (wrap)",row),b2=U.el("button","btn","← Receive (unwrap)",row),txt=U.el("div","box idea",null,el);b1.type=b2.type="button";
 b1.onclick=function(){step=Math.min(S.length-1,step+1);draw();};b2.onclick=function(){step=Math.max(0,step-1);draw();};
 function draw(){var g='';S.forEach(function(s,i){var y=12+i*46,on=i<=step;g+='<rect x="10" y="'+y+'" width="140" height="38" rx="8" fill="'+(i===step?s[2]:"var(--surface2)")+'" fill-opacity="'+(i===step?.35:1)+'" stroke="'+s[2]+'" stroke-opacity="'+(on?1:.3)+'"/>'+U.txt(80,y+24,(5-i)+" · "+s[0],{size:12,anchor:"middle",weight:i===step?700:400});});
  var parts=S[step][3],x=170,y=12+step*46,cols={"ETH":"#f472b6","IP":"#fbbf24","TCP":"#34d399","Data":"#60a5fa","FCS":"#f472b6"};parts.forEach(function(p){var w=p==="Data"?140:p.length>10?440:70;g+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="38" rx="6" fill="'+(cols[p]||"#a78bfa")+'" fill-opacity=".8"/>'+U.txt(x+w/2,y+24,p,{size:12,anchor:"middle",fill:"#111",weight:700});x+=w+4;});
  svg.innerHTML=g;txt.innerHTML="<p></p>";txt.querySelector("p").textContent=S[step][1];U.emit("layers",{step:step});}
 draw();};

/* ===== RJ45 T568B ===== */
L.rj45=function(el){U.lab(el,"Game: arrange the RJ45 wires in T568B order");
 var W=[["Orange-white","#f97316",1],["Orange","#f97316",0],["Green-white","#22c55e",1],["Blue","#3b82f6",0],["Blue-white","#3b82f6",1],["Green","#22c55e",0],["Brown-white","#a16207",1],["Brown","#a16207",0]];
 var pick=[],pool,svg=U.svg(el,640,160),opts=U.el("div","seg",null,el),st=U.el("div","note","Click the wires in order from pin 1 to 8 (plug facing you, clip down).",el),row=U.el("div","seg",null,el),rs=U.el("button","btn","↺ Start over",row);rs.type="button";var wins=0;
 function sw(w,x,y){return '<rect x="'+x+'" y="'+y+'" width="30" height="80" rx="4" fill="'+(w[2]?"#f8fafc":w[1])+'"/>'+(w[2]?[0,1,2,3].map(function(k){return '<rect x="'+x+'" y="'+(y+6+k*20)+'" width="30" height="8" fill="'+w[1]+'"/>';}).join(""):"");}
 function reset(){pick=[];pool=W.map(function(w,i){return i;}).sort(function(){return Math.random()-.5;});draw();}
 rs.onclick=reset;
 function draw(){var g='<rect x="150" y="20" width="340" height="110" rx="10" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".3"/>';for(var i=0;i<8;i++){g+=U.txt(180+i*40,148,String(i+1),{size:11,anchor:"middle",fill:"var(--muted)"});if(pick[i]!=null)g+=sw(W[pick[i]],165+i*40,35);}svg.innerHTML=g;
  opts.innerHTML="";pool.forEach(function(i){if(pick.indexOf(i)>=0)return;var b=U.el("button",null,"",opts);b.type="button";b.innerHTML='<span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:'+(W[i][2]?"linear-gradient(90deg,#fff 50%,"+W[i][1]+" 50%)":W[i][1])+';vertical-align:middle"></span> ';b.appendChild(document.createTextNode(W[i][0]));b.onclick=function(){pick.push(i);if(pick.length===8){var ok=pick.every(function(p,k){return p===k;});st.textContent=ok?"✓ Correct! That's T568B. Use it on both ends for a normal cable.":"✗ Wrong order. The rule: orange-white, orange, green-white, blue, blue-white, green, brown-white, brown.";if(ok)wins++;U.emit("rj45",{ok:ok,wins:wins});}draw();};});}
 reset();};

/* ===== switch MAC learning ===== */
L.switchsim=function(el){U.lab(el,"Lab: how a switch learns where each device is");
 var P=[["PC-A","AA:AA"],["PC-B","BB:BB"],["PC-C","CC:CC"],["PC-D","DD:DD"]],tbl={},src=0,dst=1,sent=0,flood=0;
 var r1=U.el("div","seg",null,el);U.el("span",null,"Sender:",r1);var s1=U.seg(r1,P.map(function(p,i){return [String(i),p[0]];}),"0",function(v){src=+v;},"src");
 var r2=U.el("div","seg",null,el);U.el("span",null,"Receiver:",r2);var s2=U.seg(r2,P.map(function(p,i){return [String(i),p[0]];}).concat([["b","Everyone (broadcast)"]]),"1",function(v){dst=v==="b"?-1:+v;},"dst");
 var row=U.el("div","seg",null,el),go=U.el("button","btn primary","Send a frame",row),clr=U.el("button","btn","Clear the switch table",row);go.type=clr.type="button";
 var svg=U.svg(el,640,230),tb=U.el("div","code",null,el),note=U.el("div","note","",el),hl=[];
 go.onclick=function(){if(src===dst){note.textContent="Sender and receiver are the same device!";return;}sent++;tbl[P[src][1]]=src+1;var known=dst>=0&&tbl[P[dst][1]];hl=dst<0||!known?P.map(function(p,i){return i;}).filter(function(i){return i!==src;}):[dst];if(hl.length>1)flood++;
  note.textContent=dst<0?"A broadcast frame (FF:FF:FF:FF:FF:FF): the switch always sends it to every port, like ARP and DHCP requests.":known?"The switch knows"+P[dst][1]+" is on port"+tbl[P[dst][1]]+": it sends it there only ✓":"The switch doesn't know where"+P[dst][1]+" is yet, so it floods every port. But it learned that"+P[src][1]+" is on port"+(src+1)+".";draw();U.emit("switchsim",{sent:sent,learned:Object.keys(tbl).length,flood:flood});};
 clr.onclick=function(){tbl={};hl=[];note.textContent="The table is empty: as if the switch had just rebooted.";draw();};
 function draw(){var g='<rect x="240" y="20" width="160" height="60" rx="10" fill="#123b2b" stroke="currentColor" stroke-opacity=".3"/>'+U.txt(320,55,"🔀 The switch",{size:14,anchor:"middle",weight:700});
  P.forEach(function(p,i){var x=80+i*160,y=170,px=270+i*33,on=hl.indexOf(i)>=0,isS=i===src;g+='<line x1="'+px+'" y1="80" x2="'+x+'" y2="'+(y-24)+'" stroke="'+(isS?"#facc15":on?"#34d399":"var(--faint)")+'" stroke-width="'+(on||isS?3:1.5)+'"/>'+U.txt(px,96,String(i+1),{size:10,anchor:"middle",fill:"var(--muted)"})+'<rect x="'+(x-46)+'" y="'+(y-24)+'" width="92" height="48" rx="8" fill="var(--surface2)" stroke="'+(isS?"#facc15":on?"#34d399":"currentColor")+'" stroke-opacity="'+(on||isS?1:.3)+'"/>'+U.txt(x,y-2,"🖥 "+p[0],{size:12,anchor:"middle"})+U.txt(x,y+14,p[1],{size:10,anchor:"middle",fill:"var(--muted)"});});
  svg.innerHTML=g;var ks=Object.keys(tbl);tb.textContent="Switch MAC address table\nMAC      Port\n"+(ks.length?ks.map(function(k){return k+"    "+tbl[k];}).join("\n"):"(empty)");}
 draw();};

/* ===== IP classifier ===== */
function classify(n){var R=[["10.0.0.0",8,"Private (class A)","ok"],["172.16.0.0",12,"Private (class B)","ok"],["192.168.0.0",16,"Private (class C)","ok"],["127.0.0.0",8,"The device's own address (loopback)","sp"],["169.254.0.0",16,"Automatic APIPA: the device found no DHCP","bad"],["100.64.0.0",10,"Shared at the provider, CGNAT (not truly public)","sp"],["224.0.0.0",4,"Multicast","sp"],["0.0.0.0",8,"A system-reserved address","sp"]];if(n===0xffffffff)return ["Global broadcast","sp"];for(var i=0;i<R.length;i++){if(same(n,ipn(R[i][0]),R[i][1]))return [R[i][2],R[i][3]];}if(n>=ipn("240.0.0.0"))return ["Reserved","sp"];return ["Public (visible on the internet)","pub"];}
L.ipclass=function(el){U.lab(el,"Lab: public or private?");var inp=document.createElement("input");inp.value="192.168.1.50";inp.dir="ltr";inp.style.cssText="font:inherit;font-family:var(--mono);padding:8px 12px;border-radius:10px;border:1px solid var(--border2);background:var(--surface2);color:var(--text);width:220px";el.appendChild(inp);
 var out=U.el("div","cards",null,el);U.el("h4",null,"Test yourself",el);var q=U.el("div","code",null,el),ops=U.el("div","seg",null,el),res=U.el("div","note","",el),right=0,cur=null;
 function show(){var n=ipn(inp.value);if(n==null){out.innerHTML='<div class="card"><div class="cv" style="color:var(--bad)">Invalid address</div></div>';return;}var c=classify(n);out.innerHTML='<div class="card"><div class="cl">Type</div><div class="cv"></div></div><div class="card"><div class="cl">In binary</div><div class="cv" style="font-family:var(--mono);font-size:13px;direction:ltr"></div></div>';out.querySelector(".cv").textContent=c[0];out.querySelectorAll(".cv")[1].textContent=(n>>>0).toString(2).padStart(32,"0").replace(/(.{8})(?!$)/g,"$1.");U.emit("ipclass",{right:right,type:c[1]});}
 inp.oninput=show;
 function nq(){var pools=[function(){return "10."+rnd(0,255)+"."+rnd(0,255)+"."+rnd(1,254);},function(){return "172."+rnd(16,31)+"."+rnd(0,255)+"."+rnd(1,254);},function(){return "172."+rnd(32,60)+"."+rnd(0,255)+"."+rnd(1,254);},function(){return "192.168."+rnd(0,255)+"."+rnd(1,254);},function(){return rnd(1,223)+"."+rnd(0,255)+"."+rnd(0,255)+"."+rnd(1,254);},function(){return "169.254."+rnd(1,254)+"."+rnd(1,254);},function(){return "127.0.0.1";}];cur=pools[rnd(0,pools.length-1)]();q.textContent=cur;res.textContent="";
  var k=classify(ipn(cur))[1];ops.innerHTML="";[["ok","Proprietary"],["pub","Public"],["bad","Automatic APIPA"],["sp","System-reserved / other"]].forEach(function(o){var b=U.el("button",null,o[1],ops);b.type="button";b.onclick=function(){var good=o[0]===k;if(good)right++;res.textContent=(good?"✓ Correct:":"✗ ")+classify(ipn(cur))[0]+"  — score"+right;U.emit("ipclass",{right:right});setTimeout(nq,1400);};});}
 show();nq();};

/* ===== subnet trainer ===== */
L.subtrainer=function(el){U.lab(el,"Subnetting trainer: answer and build a streak");var lvl=1,right=0,streak=0,cur;
 U.seg(el,[["1","Easy /24 /16"],["2","Medium /25–/30"],["3","Hard: any prefix"]],"1",function(v){lvl=+v;nq();},"lvl");
 var q=U.el("div","code",null,el),form=U.el("div",null,null,el),row=U.el("div","seg",null,el),ck=U.el("button","btn primary","Check",row),sk=U.el("button","btn","Another question",row),res=U.el("div","cprob",null,el),cards=U.cards(el,[["r","correct answers"],["s","Streak"]]);cards.set("r","0");cards.set("s","0");ck.type=sk.type="button";
 var F=[["net","Network address"],["bc","Broadcast address"],["first","First device"],["last","Last device"],["hosts","Number of devices"],["mask","Mask"]],ins={};
 F.forEach(function(f){var r=U.el("div","cpin",null,form);U.el("span",null,f[1],r);var i=document.createElement("input");i.dir="ltr";i.style.fontFamily="var(--mono)";r.appendChild(i);ins[f[0]]=i;i.addEventListener("keydown",function(e){if(e.key==="Enter")check();});});
 function nq(){var p=lvl===1?[24,16][rnd(0,1)]:lvl===2?rnd(25,30):rnd(17,30);var ip=(rnd(1,3)===1?ipn("10.0.0.0")+rnd(0,0xffffff):rnd(1,2)===1?ipn("172.16.0.0")+rnd(0,0xfffff):ipn("192.168.0.0")+rnd(0,0xffff))>>>0;cur={ip:ip,p:p};q.textContent="Address:"+ips(ip)+"/"+p;F.forEach(function(f){ins[f[0]].value="";ins[f[0]].style.borderColor="";});res.innerHTML="";}
 function check(){var n=net(cur.ip,cur.p),b=bc(cur.ip,cur.p),ans={net:ips(n),bc:ips(b),first:ips(n+1),last:ips(b-1),hosts:String(Math.pow(2,32-cur.p)-2),mask:ips(mask(cur.p))},all=true;res.innerHTML="";
  F.forEach(function(f){var v=ins[f[0]].value.trim().replace(/,/g,""),ok=v===ans[f[0]];if(!ok)all=false;ins[f[0]].style.borderColor=ok?"var(--ok)":"var(--bad)";if(!ok)U.el("div","er",null,res).textContent=f[1]+": correct"+ans[f[0]];});
  if(all){right++;streak++;U.el("div","ok",null,res).textContent="✓ Excellent! All correct";setTimeout(nq,1200);}else streak=0;cards.set("r",String(right));cards.set("s",String(streak)+(streak>=3?" 🔥":""));U.emit("subtrainer",{right:right,streak:streak,lvl:lvl});}
 ck.onclick=check;sk.onclick=nq;nq();};

/* ===== VLSM planner ===== */
L.vlsm=function(el){U.lab(el,"VLSM planner: split one network by each department's needs");
 var base=document.createElement("input");base.value="192.168.10.0/24";base.dir="ltr";base.style.cssText="font:inherit;font-family:var(--mono);padding:6px 10px;border-radius:10px;border:1px solid var(--border2);background:var(--surface2);color:var(--text);width:200px";var r0=U.el("div","cpin",null,el);U.el("span",null,"Parent network",r0);r0.appendChild(base);
 var rows=[["Staff",50],["The cameras",20],["Guests",25],["Management",10],["A link between two routers",2]],list=U.el("div",null,null,el),add=U.el("button","btn","+ Department",el);add.type="button";var out=U.el("div","tablewrap",null,el),note=U.el("div","note","",el);
 add.onclick=function(){rows.push(["New department",10]);draw();};base.oninput=calc;
 function draw(){list.innerHTML="";rows.forEach(function(r,i){var d=U.el("div","crule",null,list),n=document.createElement("input");n.value=r[0];n.oninput=function(){r[0]=n.value;calc();};d.appendChild(n);U.el("span",null,"Needs",d);var h=document.createElement("input");h.type="number";h.value=r[1];h.min=1;h.style.width="80px";h.oninput=function(){r[1]=+h.value||1;calc();};d.appendChild(h);U.el("span",null,"devices",d);var x=U.el("button","cx","✕",d);x.type="button";x.onclick=function(){rows.splice(i,1);draw();};});calc();}
 function calc(){var m=base.value.trim().match(/^(.+)\/(\d+)$/),b=m&&ipn(m[1]);if(!m||b==null){out.innerHTML="";note.textContent="Write the network in the form 192.168.10.0/24";return;}var bp=+m[2],start=net(b,bp),end=bc(b,bp),cur=start,res=[],ok=true;
  rows.map(function(r,i){return [r,i];}).sort(function(a,c){return c[0][1]-a[0][1];}).forEach(function(x){var r=x[0],need=r[1]+2,p=32;while(Math.pow(2,32-p)<need)p--;var size=Math.pow(2,32-p);cur=Math.ceil(cur/size)*size;if(cur+size-1>end){ok=false;res.push([r[0],r[1],"doesn't fit","","",""]);return;}res.push([r[0],r[1],ips(cur)+"/"+p,ips(cur+1)+" – "+ips(cur+size-2),String(size-2),ips(cur+size-1)]);cur+=size;});
  var used=cur-start,tot=end-start+1;out.innerHTML='<table class="t"><thead><tr><th>Department</th><th>Needs</th><th>Network</th><th>Range</th><th>Fits</th><th>Broadcast</th></tr></thead><tbody>'+res.map(function(r){return "<tr>"+r.map(function(c,k){return "<td"+(k>=2?' style="font-family:var(--mono);direction:ltr"':"")+">"+String(c).replace(/</g,"&lt;")+"</td>";}).join("")+"</tr>";}).join("")+"</tbody></table>";
  note.textContent=ok?"✓ Used"+Math.round(used/tot*100)+"% of"+base.value+". Ordering from largest to smallest prevents gaps.":"✗ The parent network isn't big enough: use a shorter prefix such as /23";U.emit("vlsm",{ok:ok,n:rows.length,pct:used/tot});}
 draw();};

/* ===== DHCP & DNS step animations ===== */
L.dhcpdns=function(el){U.lab(el,"Lab: what happens behind the scenes?");var mode="dhcp",step=0;
 U.seg(el,[["dhcp","DHCP: how your device gets an address"],["dns","DNS: how a name becomes an address"]],mode,function(v){mode=v;step=0;draw();},"mode");
 var svg=U.svg(el,640,250),row=U.el("div","seg",null,el),nb=U.el("button","btn primary","Next step →",row),rb=U.el("button","btn","From the start",row),txt=U.el("div","box idea",null,el);nb.type=rb.type="button";
 var D={dhcp:{nodes:[["💻 Your device",90,130],["🛜 DHCP server",550,130]],steps:[[0,1,"Discover","\"Is there a DHCP server?\" The device broadcasts it to the whole network because it has no address yet."],[1,0,"Offer","The server: \"Take 192.168.1.105, mask /24, gateway 192.168.1.1, and DNS 8.8.8.8.\""],[0,1,"Request","The device: \"I want the offer 192.168.1.105\" (also a broadcast, so other servers know it has chosen)."],[1,0,"Ack","The server: \"Done. The address is yours for 24 hours (the lease).\" The device renews before it expires."]],intro:"Four messages, abbreviated as DORA."},
  dns:{nodes:[["💻 Your device",70,200],["🏠 Local DNS server",320,200],["🌐 The root .",130,50],["🏷 The .com server",320,40],["📘 The example.com server",540,60]],steps:[[0,1,"example.com?","Your device asks the DNS server it is configured with (e.g. 8.8.8.8 or the company server)."],[1,2,"Who knows .com?","If the answer isn't in its cache, it asks the root servers."],[2,1,"Ask the .com server","The root doesn't know the address, but it knows who is responsible for .com."],[1,3,"Who knows example.com?",""],[3,1,"Ask the example.com server",""],[1,4,"What is the address of example.com?","It asks the final server responsible for the domain."],[4,1,"93.184.216.34","The final answer, together with its validity time (TTL)."],[1,0,"93.184.216.34","The local server keeps the answer in its cache and sends it to your device. Next time it's instant."]],intro:"The name passes through a chain of servers once, then it's cached."}};
 nb.onclick=function(){var s=D[mode].steps;step=Math.min(s.length,step+1);draw();};rb.onclick=function(){step=0;draw();};
 function draw(){var M=D[mode],g='<defs><marker id="arw" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#34d399"/></marker></defs>';
  M.steps.slice(0,step).forEach(function(s,i){var a=M.nodes[s[0]],b=M.nodes[s[1]],last=i===step-1,off=(i%2?14:-14)*(mode==="dhcp"?(i+1)/2:0.4);g+='<line x1="'+a[1]+'" y1="'+(a[2]+off)+'" x2="'+b[1]+'" y2="'+(b[2]+off)+'" stroke="'+(last?"#34d399":"var(--faint)")+'" stroke-width="'+(last?3:1.5)+'" marker-end="url(#arw)"/>'+U.txt((a[1]+b[1])/2,(a[2]+b[2])/2+off-6,(i+1)+". "+s[2],{size:11,anchor:"middle",fill:last?"#34d399":"var(--muted)",weight:last?700:400});});
  M.nodes.forEach(function(n){g+='<rect x="'+(n[1]-62)+'" y="'+(n[2]-18)+'" width="124" height="36" rx="10" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".3"/>'+U.txt(n[1],n[2]+5,n[0],{size:12,anchor:"middle"});});
  svg.innerHTML=g;var s=M.steps[step-1];txt.innerHTML="<p></p>";txt.querySelector("p").textContent=step?(s[3]||s[2]):M.intro;nb.disabled=step>=M.steps.length;U.emit("dhcpdns",{mode:mode,step:step,done:step>=M.steps.length});}
 draw();};

/* ===== NAT ===== */
L.nat=function(el){U.lab(el,"Lab: how 30 devices share one public address");var rows=[],port=40000,pub="203.0.113.7";
 var H=[["PC1","192.168.1.10"],["PC2","192.168.1.11"],["The phone","192.168.1.20"]],S=[["google.com","142.250.185.78",443],["example.com","93.184.216.34",80],["dns.google","8.8.8.8",53]],hs=0,ss=0;
 var r1=U.el("div","seg",null,el);U.el("span",null,"Device:",r1);U.seg(r1,H.map(function(h,i){return [String(i),h[0]];}),"0",function(v){hs=+v;},"h");
 var r2=U.el("div","seg",null,el);U.el("span",null,"Opens:",r2);U.seg(r2,S.map(function(s,i){return [String(i),s[0]];}),"0",function(v){ss=+v;},"s");
 var b=U.el("button","btn primary","Connect",el);b.type="button";var tb=U.el("div","tablewrap",null,el),n=U.el("div","note","",el);
 b.onclick=function(){var h=H[hs],s=S[ss],sp=rnd(49152,65000);rows.push([h[0],h[1]+":"+sp,pub+":"+(++port),s[1]+":"+s[2]]);n.textContent="The router changed the source from"+h[1]+":"+sp+" to"+pub+":"+port+". When the reply comes back on port"+port+" it knows it is for"+h[0]+".";draw();U.emit("nat",{n:rows.length,hosts:rows.map(function(r){return r[0];}).filter(function(x,i,a){return a.indexOf(x)===i;}).length});};
 function draw(){tb.innerHTML='<table class="t"><thead><tr><th>Device</th><th>Inside (private)</th><th>Outside (public)</th><th>Destination</th></tr></thead><tbody>'+(rows.length?rows.map(function(r){return "<tr><td>"+r[0]+'</td><td dir="ltr">'+r[1]+'</td><td dir="ltr">'+r[2]+'</td><td dir="ltr">'+r[3]+"</td></tr>";}).join(""):'<tr><td colspan="4">The NAT table is empty</td></tr>')+"</tbody></table>";}
 draw();};

/* ===== VoIP ===== */
L.voip=function(el){U.lab(el,"Lab: how much network do calls need? And how good are they?");var cod="g711";
 var C={g711:["G.711",64,4.4],g729:["G.729",8,3.9],opus:["Opus",24,4.3]};
 U.seg(el,Object.keys(C).map(function(k){return [k,C[k][0]+" ("+C[k][1]+" kbps)"];}),cod,function(v){cod=v;draw();},"codec");
 var ct=U.controls(el,[{id:"n",label:"Simultaneous calls",min:1,max:60,value:10},{id:"lat",label:"One-way delay",min:10,max:400,value:60,fmt:function(v){return v+" ms";}},{id:"jit",label:"Jitter",min:0,max:80,value:10,fmt:function(v){return v+" ms";}},{id:"loss",label:"Packet loss",min:0,max:10,step:0.5,value:0.5,fmt:function(v){return v+"%";}}],draw);
 var cards=U.cards(el,[["bw","Bandwidth per call"],["tot","Total (one direction)"],["mos","Expected quality (MOS)"]]),note=U.el("div","note","",el);
 function draw(){var c=C[cod],pps=50,payload=c[1]*1000/8/pps,ip=payload+40+18,per=ip*8*pps/1000,tot=per*ct.v("n");
  var lat=ct.v("lat")+ct.v("jit")*2+20,R=93.2-(lat>160?0.024*lat+0.11*(lat-177.3):0.024*lat)-(cod==="g729"?11:cod==="opus"?2:0)-ct.v("loss")*(cod==="g711"?4:3);R=Math.max(0,Math.min(100,R));var mos=1+0.035*R+7e-6*R*(R-60)*(100-R);mos=Math.max(1,Math.min(4.5,mos));
  cards.set("bw",per.toFixed(1)+" kbps");cards.set("tot",tot>=1000?(tot/1000).toFixed(2)+" Mbps":tot.toFixed(0)+" kbps");cards.set("mos",mos.toFixed(2)+" "+(mos>=4?"Excellent 😀":mos>=3.6?"Good 🙂":mos>=3.1?"Acceptable 😐":"Poor 😣"),mos>=3.6?"var(--ok)":mos<3.1?"var(--bad)":"var(--warn)");
  note.textContent="Every small voice packet gets ~58 bytes of headers added (IP, UDP, RTP and Ethernet), so G.729 at 8 kbps actually needs ~"+((8000/8/50+58)*8*50/1000).toFixed(0)+" kbps. And a delay above 150 ms makes the conversation's rhythm choppy.";U.emit("voip",{mos:mos,tot:tot,codec:cod,n:ct.v("n")});}
 draw();};

/* ===== firewall rules ===== */
L.fwrules=function(el){U.lab(el,"Lab: firewall rules (the first matching rule wins)");
 var rules=[["allow","LAN","any","443"],["allow","LAN","any","80"],["deny","GUEST","LAN","any"],["allow","GUEST","any","443"],["deny","any","any","any"]];
 var T=[["An employee opens a secure website","LAN","INET","443",true],["A guest opens a secure website","GUEST","INET","443",true],["A guest tries to access the file server","GUEST","LAN","445",false],["A guest tries to open an unencrypted website","GUEST","INET","80",false],["The internet tries SSH into the station","INET","LAN","22",false],["An employee connects to the station over SSH","LAN","LAN","22",true]];
 var box=U.el("div",null,null,el),add=U.el("button","btn","+ Rule",el);add.type="button";var res=U.el("div","cprob",null,el);add.onclick=function(){rules.splice(rules.length-1,0,["allow","LAN","LAN","22"]);draw();};
 var Z=[["any","Any"],["LAN","Staff"],["GUEST","Guests"],["INET","The internet"]];
 function sel(opts,v,on){var s=document.createElement("select");opts.forEach(function(o){var e=document.createElement("option");e.value=o[0];e.textContent=o[1];if(o[0]===v)e.selected=true;s.appendChild(e);});s.onchange=function(){on(s.value);};return s;}
 function match(r,t){return (r[1]==="any"||r[1]===t[1])&&(r[2]==="any"||r[2]===t[2]||(r[2]==="any"))&&(r[3]==="any"||r[3]===t[3]);}
 function draw(){box.innerHTML="";rules.forEach(function(r,i){var d=U.el("div","crule",null,box);U.el("b",null,(i+1)+".",d);d.appendChild(sel([["allow","Allow"],["deny","Deny"]],r[0],function(v){r[0]=v;evalT();}));U.el("span",null,"From",d);d.appendChild(sel(Z,r[1],function(v){r[1]=v;evalT();}));U.el("span",null,"To",d);d.appendChild(sel(Z,r[2],function(v){r[2]=v;evalT();}));U.el("span",null,"Port",d);d.appendChild(sel([["any","Any"],["22","22 SSH"],["53","53 DNS"],["80","80 HTTP"],["443","443 HTTPS"],["445","445 files"],["5060","5060 SIP"]],r[3],function(v){r[3]=v;evalT();}));
  if(i>0){var u=U.el("button","cx","▲",d);u.type="button";u.onclick=function(){var t=rules[i-1];rules[i-1]=rules[i];rules[i]=t;draw();};}var x=U.el("button","cx","✕",d);x.type="button";x.onclick=function(){rules.splice(i,1);draw();};});evalT();}
 function evalT(){res.innerHTML="";var good=0;T.forEach(function(t){var hit=-1;for(var i=0;i<rules.length;i++){if(match(rules[i],t)){hit=i;break;}}var allowed=hit>=0&&rules[hit][0]==="allow",ok=allowed===t[4];if(ok)good++;U.el("div",ok?"ok":"er",null,res).textContent=(ok?"✓ ":"✗ ")+t[0]+": "+(allowed?"Allowed":"It's forbidden")+(hit>=0?" (rule"+(hit+1)+")":" (no rule: blocked by default)")+(ok?"":" — required:"+(t[4]?"Allowed":"It's forbidden"));});U.emit("fwrules",{good:good,total:T.length});}
 draw();};
})();
