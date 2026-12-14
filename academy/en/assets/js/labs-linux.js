(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;

/* ===== FHS map ===== */
L.fhs=function(el){U.lab(el,"The map of Linux folders — click any folder");
 var M=[["/","The root: everything starts here, and even other disks appear as folders under it."],["/home","Users' homes: your personal files are in /home/yourname. The ~ symbol means your home."],["/etc","Text configuration files for the system and programs. Editing them needs sudo."],["/var","Variable data: logs in /var/log, databases and queues."],["/opt","Extra programs installed by hand, such as the station's own scanning programs."],["/usr","Programs installed from packages and their libraries: /usr/bin and /usr/lib."],["/bin","Basic commands such as ls and cp (on modern systems, a link to /usr/bin)."],["/dev","Devices as files: disks /dev/sda and serial ports /dev/ttyUSB0."],["/proc","Virtual files that show the system's state live: CPU, memory and processes."],["/tmp","Temporary files, usually wiped at reboot. Everyone can write here."],["/media","Automatic mount points for external disks such as USB sticks."],["/mnt","A place to mount disks by hand."],["/root","The home of the root administrator, forbidden to everyone else."],["/boot","The kernel and boot files. Don't touch it unless you know what you're doing."]];
 var g=U.el("div","seg",null,el),out=U.el("div","box idea",null,el);out.style.minHeight="70px";
 M.forEach(function(m,i){var b=U.el("button",null,m[0],g);b.type="button";b.style.fontFamily="var(--mono)";b.onclick=function(){g.querySelectorAll("button").forEach(function(z){z.classList.remove("on");});b.classList.add("on");out.innerHTML="<h4><bdi>"+m[0]+"</bdi></h4><p></p>";out.querySelector("p").textContent=m[1];var seen=(el._seen=el._seen||{});seen[m[0]]=1;U.emit("fhs",{seen:Object.keys(seen).length,last:m[0]});};});
 out.innerHTML="<p>Choose a folder to see what it contains.</p>";};

/* ===== permissions ===== */
L.perm=function(el){U.lab(el,"Permissions lab: rwx ↔ numbers");
 var bits=[[1,1,1],[1,0,1],[1,0,1]],who=["Owner u","Group g","Others o"],per=[["r","Read",4],["w","Write",2],["x","Execute",1]];
 var t=U.el("div","tablewrap",null,el),out=U.el("div","cards",null,el),note=U.el("div","note","",el);
 function draw(){var h='<table class="t"><thead><tr><th></th>'+per.map(function(p){return "<th>"+p[1]+" <bdi>("+p[0]+" = "+p[2]+")</bdi></th>";}).join("")+"<th>Number</th></tr></thead><tbody>";
  bits.forEach(function(r,i){h+="<tr><td>"+who[i]+"</td>"+r.map(function(b,j){return '<td><input type="checkbox" data-i="'+i+'" data-j="'+j+'"'+(b?" checked":"")+"></td>";}).join("")+'<td style="font-family:var(--mono);font-size:18px">'+(r[0]*4+r[1]*2+r[2])+"</td></tr>";});t.innerHTML=h+"</tbody></table>";
  t.querySelectorAll("input").forEach(function(c){c.onchange=function(){bits[+c.dataset.i][+c.dataset.j]=c.checked?1:0;draw();};});
  var num=bits.map(function(r){return r[0]*4+r[1]*2+r[2];}).join(""),sym=bits.map(function(r){return (r[0]?"r":"-")+(r[1]?"w":"-")+(r[2]?"x":"-");}).join("");
  out.innerHTML='<div class="card"><div class="cl">With numbers</div><div class="cv" style="font-family:var(--mono)">chmod'+num+' file</div></div><div class="card"><div class="cl">As ls -l shows it</div><div class="cv" style="font-family:var(--mono)">-'+sym+'</div></div>';
  var tips={"755":"Common for scripts and folders: the owner does everything, the rest read and execute.","644":"Common for regular files: the owner writes, the rest only read.","600":"Very private: SSH keys and passwords. The owner only.","700":"A folder private to the owner alone.","777":"⚠ Everyone does everything! Don't use it unless you know why."};note.textContent=tips[num]||"";
  U.emit("perm",{num:num,sym:sym});}
 draw();};

/* ===== CIDR ===== */
L.cidr=function(el){U.lab(el,"Lab: IP address, mask and network");
 var ip=[192,168,1,50],ct=U.controls(el,[{id:"a",label:"Octet 1",min:0,max:255,value:192},{id:"b",label:"Octet 2",min:0,max:255,value:168},{id:"c",label:"Octet 3",min:0,max:255,value:1},{id:"d",label:"Octet 4",min:0,max:255,value:50},{id:"p",label:"Prefix length /",min:8,max:30,value:24}],draw);
 var bits=U.el("div","code",null,el),cards=U.cards(el,[["net","Network address"],["bc","Broadcast address"],["rng","Host range"],["n","Number of devices"],["mask","Mask"]]);
 function toS(n){return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");}
 function draw(){var v=((ct.v("a")<<24)>>>0)+(ct.v("b")<<16)+(ct.v("c")<<8)+ct.v("d"),p=ct.v("p"),m=p?((0xffffffff<<(32-p))>>>0):0,net=(v&m)>>>0,bc=(net|(~m>>>0))>>>0,hosts=Math.pow(2,32-p)-2;
  var b=v.toString(2).padStart(32,"0"),html="";for(var i=0;i<32;i++){html+=(i<p?'<span class="k">':'<span class="s">')+b[i]+"</span>"+((i%8===7&&i<31)?" . ":"");}bits.innerHTML=html+'\n<span class="c">Purple = the network part (fixed), and green = the host part</span>';
  cards.set("net",toS(net)+"/"+p);cards.set("bc",toS(bc));cards.set("rng",toS(net+1)+" – "+toS(bc-1));cards.set("n",hosts.toLocaleString("en"));cards.set("mask",toS(m));
  U.emit("cidr",{p:p,hosts:hosts,net:toS(net),ip:toS(v)});}
 draw();};

/* ===== cron ===== */
L.cron=function(el){U.lab(el,"Lab: scheduling jobs with cron");
 var F=[["m","Minute","0-59"],["h","Hour","0-23"],["dom","Day of the month","1-31"],["mon","Month","1-12"],["dow","Day of the week","0-6 (0 = Sunday)"]],v={m:"0",h:"3",dom:"*",mon:"*",dow:"*"};
 var pre=U.el("div","seg",null,el);[["Every 5 minutes","*/5 * * * *"],["Every day at 3 am","0 3 * * *"],["Every hour","0 * * * *"],["Weekdays at 8 am","0 8 * * 1-5"],["The first of every month","0 0 1 * *"]].forEach(function(p){var b=U.el("button",null,p[0],pre);b.type="button";b.onclick=function(){var s=p[1].split(" ");F.forEach(function(f,i){v[f[0]]=s[i];ins[f[0]].value=s[i];});draw();};});
 var g=U.el("div","ctl",null,el),ins={};F.forEach(function(f){U.el("label",null,f[1]+" <small>("+f[2]+")</small>",g);var i=document.createElement("input");i.type="text";i.value=v[f[0]];i.style.cssText="font-family:var(--mono);direction:ltr;width:90px;padding:4px 8px;border-radius:8px;border:1px solid var(--border2);background:var(--surface2);color:var(--text)";i.oninput=function(){v[f[0]]=i.value.trim()||"*";draw();};g.appendChild(i);U.el("output",null,"",g);ins[f[0]]=i;});
 var line=U.el("div","code",null,el),say=U.el("div","box idea",null,el);
 var DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
 function part(x,unit,names){if(x==="*")return "every"+unit;var m=x.match(/^\*\/(\d+)$/);if(m)return "every"+m[1]+" "+unit;if(/^\d+-\d+$/.test(x)){var r=x.split("-");return "from"+(names?names[+r[0]]:r[0])+" to"+(names?names[+r[1]]:r[1]);}if(/^[\d,]+$/.test(x))return x.split(",").map(function(z){return names?names[+z]:z;}).join(" and");return null;}
 function draw(){var s=F.map(function(f){return v[f[0]];}).join(" ");line.textContent=s+"  /home/op/scripts/backup.sh";
  var bad=F.some(function(f){return !/^(\*|\*\/\d+|\d+(-\d+)?(,\d+)*)$/.test(v[f[0]]);});
  if(bad){say.innerHTML="<p>⚠ An unrecognized format in one of the fields.</p>";U.emit("cron",{ok:false,expr:s});return;}
  var t;if(/^\d+$/.test(v.m)&&/^\d+$/.test(v.h))t="at"+v.h.padStart(2,"0")+":"+v.m.padStart(2,"0");else t="Minute:"+part(v.m,"minute")+", hour:"+part(v.h,"hour");
  var d=[];if(v.dom!=="*")d.push("Day of the month:"+part(v.dom,"day"));if(v.mon!=="*")d.push("Month:"+part(v.mon,"month"));if(v.dow!=="*")d.push("Days of the week:"+part(v.dow,"day",DAYS));
  say.innerHTML="<p><b>Meaning:</b>"+t+(d.length?","+d.join(","):", every day")+".</p>";
  U.emit("cron",{ok:true,expr:s,m:v.m,h:v.h,dom:v.dom,mon:v.mon,dow:v.dow});}
 draw();};
})();
