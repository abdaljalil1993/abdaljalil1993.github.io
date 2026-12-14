(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function num(v,d){return (Math.round(v*Math.pow(10,d||0))/Math.pow(10,d||0)).toString();}
function ctx2(cv){var c=cv.getContext("2d");c.direction="ltr";return c;}

/* ===================== 5G NR resource grid ===================== */
L.nrgrid=function(el){U.lab(el,"The 5G resource grid: what does 5G look like on the waterfall?");var mu=1,bw=40,tdd="DDDSU";
 var r=U.el("div","seg",null,el);U.el("span",null,"Subcarrier spacing:",r);U.seg(r,[["0","15 kHz"],["1","30 kHz"],["2","60 kHz"],["3","120 kHz (mmWave)"]],"1",function(v){mu=+v;draw();},"mu");
 var r2=U.el("div","seg",null,el);U.el("span",null,"Bandwidth:",r2);U.seg(r2,[["10","10 MHz"],["20","20 MHz"],["40","40 MHz"],["100","100 MHz"]],"40",function(v){bw=+v;draw();},"bw");
 var r3=U.el("div","seg",null,el);U.el("span",null,"TDD pattern:",r3);U.seg(r3,[["DDDSU","DDDSU (more downlink)"],["DDDDDDDSUU","DDDDDDDSUU"],["DSUUU","DSUUU (more uplink)"]],"DDDSU",function(v){tdd=v;draw();},"tdd");
 var cards=U.cards(el,[["s","Slot duration"],["rb","Resource blocks (RB)"],["sc","Subcarriers"]]),cv=U.canvas(el,860,300),note=U.el("div","box idea",null,el),t=0,seen={};
 var RBMAX={0:{10:52,20:106,40:216},1:{10:24,20:51,40:106,100:273},2:{10:11,20:24,40:51,100:135},3:{100:66}};
 function draw(){var scs=15*Math.pow(2,mu),slot=1/Math.pow(2,mu),rb=(RBMAX[mu]||{})[bw];seen[mu+"/"+bw]=1;
  cards.set("s",num(slot,3)+" ms");cards.set("rb",rb?String(rb):"Not allowed",rb?"":"var(--bad)");cards.set("sc",rb?String(rb*12):"—");
  note.innerHTML="<p></p>";note.querySelector("p").textContent=rb?"The larger the spacing, the shorter the symbol and the lower the latency (important for control and cars), but fewer carriers fit in the same width. On the waterfall: 5G in TDD mode appears as pieces chopped in time (downlink, then uplink), with a narrow, fixed SSB block repeating every 20 ms, which is its distinctive signature.":"This combination isn't defined in the standard: high bands need larger spacing.";U.emit("nrgrid",{seen:Object.keys(seen).length,mu:mu,bw:bw});}
 U.anim(el,function(dt){t+=dt;var c=ctx2(cv),W=860,H=300,slots=tdd.length*2,sw=(W-70)/slots;c.fillStyle="#0b1220";c.fillRect(0,0,W,H);
  for(var s=0;s<slots;s++){var k=tdd[s%tdd.length],x=60+s*sw;var col=k==="D"?"#1d4ed8":k==="U"?"#b45309":"#475569";
   for(var y=0;y<14;y++){c.fillStyle=col;c.globalAlpha=0.35+0.5*Math.abs(Math.sin((s*7+y*3+t*3)%6));c.fillRect(x+1,30+y*(200/14),sw-2,200/14-1);}c.globalAlpha=1;
   if(s%(tdd.length*2)===0){c.fillStyle="#facc15";c.fillRect(x+2,110,sw*0.5,36);}
   c.fillStyle="#cbd5e1";c.font="11px sans-serif";c.textAlign="center";c.fillText(k,x+sw/2,248);}
  c.textAlign="left";c.fillStyle="#94a3b8";c.font="12px sans-serif";c.fillText("Frequency ↑",4,40);c.fillText("Time → (each column = a slot of"+num(1/Math.pow(2,mu),3)+" ms)",60,272);
  [["#1d4ed8","D downlink"],["#b45309","U uplink"],["#475569","S special"],["#facc15","SSB sync signal"]].forEach(function(l,i){c.fillStyle=l[0];c.fillRect(60+i*170,282,12,12);c.fillStyle="#e2e8f0";c.fillText(l[1],78+i*170,293);});});
 draw();};

/* ===================== ADS-B decoder ===================== */
var CS="#ABCDEFGHIJKLMNOPQRSTUVWXYZ#####_###############0123456789######";
var MSGS=[{hex:"8D4840D6202CC371C32CE0576098",note:"Aircraft identification (TC=4): the flight callsign"},{hex:"8D40621D58C382D690C8AC2863A7",note:"Airborne position (TC=11): altitude and CPR-encoded coordinates"},{hex:"8D485020994409940838175B284F",note:"Velocity (TC=19): heading and vertical rate"},{hex:"8D406B902015A678D4D220AA4BDA",note:"Another aircraft's identification"}];
function bits(hex){return hex.split("").map(function(h){return parseInt(h,16).toString(2).padStart(4,"0");}).join("");}
L.adsb=function(el){U.lab(el,"Decoding ADS-B aircraft messages at 1090 MHz");var mi=0,seen={};
 U.seg(el,MSGS.map(function(m,i){return [String(i),"Message"+(i+1)];}),"0",function(v){mi=+v;draw();},"m");
 var hx=U.el("div","code",null,el),bx=U.el("div","adsbits",null,el),tb=U.el("div","tablewrap",null,el),note=U.el("div","note","",el);
 function draw(){var m=MSGS[mi],b=bits(m.hex),df=parseInt(b.slice(0,5),2),ca=parseInt(b.slice(5,8),2),icao=m.hex.slice(2,8),me=b.slice(32,88),tc=parseInt(me.slice(0,5),2),rows=[["DF message type",b.slice(0,5),df+(df===17?" = ADS-B":"")],["CA capability",b.slice(5,8),String(ca)],["ICAO aircraft address",b.slice(8,32),icao+" (unique to every aircraft in the world)"],["TC content type",me.slice(0,5),String(tc)]];seen[mi]=1;
  if(tc>=1&&tc<=4){var cs="";for(var i=0;i<8;i++)cs+=CS[parseInt(me.slice(8+i*6,14+i*6),2)];rows.push(["Flight callsign",me.slice(8,56),cs.replace(/[#_]/g,"")]);}
  if(tc>=9&&tc<=18){var ab=me.slice(8,20),q=ab[7],n=parseInt(ab.slice(0,7)+ab.slice(8),2),alt=q==="1"?n*25-1000:null;rows.push(["Altitude",ab,alt!=null?alt+" ft ("+Math.round(alt*0.3048)+" m)":"Another encoding"]);rows.push(["CPR (encoded latitude/longitude)",me.slice(22,56),"Needs two messages (even and odd) to calculate the position"]);}
  if(tc===19){var sew=me[13]==="1"?-1:1,vew=parseInt(me.slice(14,24),2)-1,sns=me[24]==="1"?-1:1,vns=parseInt(me.slice(25,35),2)-1,vx=sew*vew,vy=sns*vns,gs=Math.sqrt(vx*vx+vy*vy),hd=(Math.atan2(vx,vy)*180/Math.PI+360)%360,vr=(me[36]==="1"?-1:1)*(parseInt(me.slice(37,46),2)-1)*64;rows.push(["Ground speed","—",Math.round(gs)+" knots ("+Math.round(gs*1.852)+" km/h)"]);rows.push(["Direction","—",Math.round(hd)+"°"]);rows.push(["Vertical rate","—",vr+" ft/min"]);}
  rows.push(["CRC error check",b.slice(88),"24 bits at the end"]);
  hx.textContent=m.hex+"   ← "+m.note;var cols=["#60a5fa","#a78bfa","#34d399","#fbbf24","#f472b6","#94a3b8"];bx.innerHTML=[[0,5],[5,8],[8,32],[32,37],[37,88],[88,112]].map(function(r,i){return '<span style="background:'+cols[i]+'">'+b.slice(r[0],r[1])+'</span>';}).join("");
  tb.innerHTML='<table class="t"><thead><tr><th>Field</th><th>Bits</th><th>Value</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+r[0]+'</td><td dir="ltr" style="font-family:var(--mono);font-size:11px;word-break:break-all">'+r[1]+'</td><td>'+r[2]+'</td></tr>';}).join("")+'</tbody></table>';
  note.textContent="Every aircraft broadcasts these messages about twice a second at 1090 MHz with PPM modulation. With an RTL-SDR, a small antenna and the dump1090 program, you see aircraft up to 300 km away.";U.emit("adsb",{seen:Object.keys(seen).length});}
 draw();};

/* ===================== POCSAG encoder ===================== */
function bch(cw21){var g=0x769,r=cw21<<10;for(var i=30;i>=10;i--)if(r&(1<<i))r^=g<<(i-10);var c=(cw21<<10)|r,p=0,x=c;while(x){p^=x&1;x>>>=1;}return ((c<<1)|p)>>>0;}
L.pocsag=function(el){U.lab(el,"The POCSAG pager message generator");var cap=1234567,msg="TEST 433",baud=1200;
 var f=U.el("div","ncfg",null,el);function fld(lbl,val,on){var r=U.el("div","cpin",null,f);U.el("span",null,lbl,r);var i=document.createElement("input");i.className="dbin";i.dir="ltr";i.value=val;i.oninput=function(){on(i.value);draw();};r.appendChild(i);}
 fld("Pager number (RIC)",String(cap),function(v){cap=Math.max(0,Math.min(2097151,parseInt(v)||0));});fld("Message (Latin characters)",msg,function(v){msg=v.replace(/[^\x20-\x7e]/g,"").slice(0,40);});
 U.seg(el,[["512","512 bps"],["1200","1200 bps"],["2400","2400 bps"]],"1200",function(v){baud=+v;draw();},"b");
 var cards=U.cards(el,[["f","Frame"],["n","Message words"],["t","Transmission duration"]]),cw=U.el("div","pocw",null,el),cv=U.canvas(el,860,120),note=U.el("div","note","",el);
 function draw(){var addr=bch(((cap>>>3)<<2)|3),frame=cap&7,bitsArr=[];for(var i=0;i<msg.length;i++){var c=msg.charCodeAt(i);for(var k=0;k<7;k++)bitsArr.push((c>>k)&1);}while(bitsArr.length%20)bitsArr.push(0);
  var words=[];for(var j=0;j<bitsArr.length;j+=20){var v=1;for(var q=0;q<20;q++)v=(v<<1)|bitsArr[j+q];words.push(bch(v>>>0));}
  var all=[0x7CD215D8];for(var s=0;s<frame;s++)all.push(0x7A89C197,0x7A89C197);all.push(addr);words.forEach(function(w){all.push(w);});while((all.length-1)%16)all.push(0x7A89C197);
  cards.set("f",frame+" (from 0 to 7, from the last 3 bits of the number)");cards.set("n",String(words.length));cards.set("t",num((576+all.length*32)/baud,2)+" seconds");
  cw.innerHTML="";var lab=function(w,i){return i===0?["Sync","sync"]:w===0x7A89C197?["Idle","idle"]:w===addr&&i===1+frame*2?["Address","addr"]:["Message","msg"];};
  all.forEach(function(w,i){var l=lab(w,i),d=U.el("div","pcw "+l[1],null,cw);d.innerHTML="<small>"+l[0]+"</small><code>"+(w>>>0).toString(16).toUpperCase().padStart(8,"0")+"</code>";});
  var c=ctx2(cv),W=860;c.fillStyle="#0b1220";c.fillRect(0,0,W,120);c.strokeStyle="#22d3ee";c.lineWidth=2;c.beginPath();var bs=(0x7CD215D8>>>0).toString(2).padStart(32,"0")+(addr>>>0).toString(2).padStart(32,"0"),pre="10".repeat(16),seq=pre+bs,sw=(W-20)/seq.length;
  for(var p=0;p<seq.length;p++){var y=seq[p]==="1"?30:80,x=10+p*sw;if(p===0)c.moveTo(x,y);else c.lineTo(x,y);c.lineTo(x+sw,y);}c.stroke();c.fillStyle="#94a3b8";c.font="11px sans-serif";c.fillText("Preamble 1010…",12,105);c.fillText("Sync word",10+32*sw,105);c.fillText("The address",10+64*sw,105);
  note.textContent="FSK with a ±4.5 kHz shift: bit 1 is the low frequency, and bit 0 the high one. Each word is 32 bits: 21 data + 10 BCH error correction + a parity bit. The messages aren't encrypted, so organizations must not send sensitive data by pager.";U.emit("pocsag",{words:words.length,frame:frame,len:msg.length});}
 draw();};

/* ===================== GNSS interference detection ===================== */
L.gnss=function(el){U.lab(el,"The lab for detecting interference on positioning systems (for protection)");var mode="clean",t=0,det={};
 U.seg(el,[["clean","Normal"],["jam","Interference (wideband noise)"],["spoof","Spoofing (fake signals)"],["multi","Reflections (between buildings)"]],"clean",function(v){mode=v;det[v]=1;upd();},"m");
 var cv=U.canvas(el,860,300),cards=U.cards(el,[["n","Satellites used"],["c","Average C/N0"],["p","Position accuracy"]]),note=U.el("div","box idea",null,el);
 var SAT=[["G05",46],["G12",44],["G15",41],["G19",38],["G24",43],["E03",42],["E11",40],["R07",37],["C21",39],["G29",33]];
 U.anim(el,function(dt){t+=dt;var c=ctx2(cv),W=860,H=300;c.fillStyle="#0b1220";c.fillRect(0,0,W,H);var used=0,sum=0,cn=[];
  SAT.forEach(function(s,i){var v=s[1]+Math.sin(t*1.3+i)*1.2;if(mode==="jam")v=Math.max(8,v-26-Math.sin(t+i)*2);if(mode==="spoof")v=50+Math.sin(t*0.4)*0.3;if(mode==="multi")v=s[1]-6+Math.sin(t*6+i*2)*6;cn.push(v);if(v>30){used++;}sum+=v;});
  var bw=(W-80)/SAT.length;SAT.forEach(function(s,i){var v=cn[i],h=v/55*200;c.fillStyle=v>40?"#22c55e":v>30?"#f59e0b":"#ef4444";c.fillRect(50+i*bw+6,240-h,bw-12,h);c.fillStyle="#e2e8f0";c.font="12px monospace";c.textAlign="center";c.fillText(s[0],50+i*bw+bw/2,258);c.fillText(Math.round(v),50+i*bw+bw/2,234-h);});
  c.textAlign="left";c.strokeStyle="#64748b";c.setLineDash([4,4]);c.beginPath();c.moveTo(40,240-30/55*200);c.lineTo(W-20,240-30/55*200);c.stroke();c.setLineDash([]);c.fillStyle="#94a3b8";c.fillText("Tracking limit 30 dB-Hz",44,240-30/55*200-6);
  var avg=sum/SAT.length;cards.set("n",used+" / "+SAT.length,used<4?"var(--bad)":"");cards.set("c",num(avg,1)+" dB-Hz");cards.set("p",mode==="clean"?"± 2 m":mode==="jam"?"No position":mode==="spoof"?"± 1 m (!) but the position jumped 12 km":"± 15–40 m",mode==="clean"?"var(--ok)":"var(--bad)");
  if(Math.round(t*10)%15===0)U.emit("gnss",{seen:Object.keys(det).length,mode:mode});});
 function upd(){note.innerHTML="<p></p>";note.querySelector("p").textContent={clean:"Signal strength C/N0 varies between satellites (depending on elevation and direction), and that's normal.",jam:"The sign of interference: all satellites drop together at the same moment, and the noise floor around 1575 MHz rises on the SDR waterfall. The receiver loses its position.",spoof:"The sign of spoofing is more insidious: all satellites at roughly the same strength (unnatural), and very strong, and the position or time suddenly jumps. Don't rely on C/N0 alone: compare with a reference clock and a second receiver.",multi:"Reflections: rapidly fluctuating strength and poor accuracy, but not an attack. Move the antenna to an open spot."}[mode];}
 upd();};

/* ===================== GNU Radio flowgraph builder ===================== */
var BLK={src:["📡 RTL-SDR source","→ c",2.4],thr:["⏱ Throttle","c → c",0],xlat:["🎯 Frequency Xlating FIR","c → c (selects the channel and lowers the rate)",0.24],lpf:["〰 Low Pass Filter","c → c",0],fm:["📻 Quadrature Demod (FM)","c → f",0],am:["📶 Complex to Mag (AM)","c → f",0],res:["🔁 Rational Resampler","f → f (to 48 kHz)",0.048],audio:["🔊 Audio Sink","f ←",0],wf:["🌈 Waterfall Sink","c ←",0],file:["💾 File Sink","c ←",0],dec:["🔢 Multimon / decoding","f ←",0]};
var TASKS=[["fm","FM broadcast receiver",["src","xlat","fm","res","audio"],"FM: source → channel selection and rate reduction → FM demodulation → rate conversion to 48 kHz → audio."],["wf","Direct waterfall",["src","wf"],"The simplest flowgraph: the source straight into the waterfall display."],["am","AM aviation receiver",["src","xlat","am","res","audio"],"Like FM, but with AM demodulation: the amplitude of the complex signal."],["rec","IQ recorder",["src","file"],"Record the raw samples to analyze later. Watch the file size: 2.4 Msps ≈ 4.8 MB/s."],["pager","Pager decoding",["src","xlat","fm","res","dec"],"The FSK pager: demodulated with FM first, then the multimon-ng program."]];
L.flowgraph=function(el){U.lab(el,"The flowgraph builder (the GNU Radio way)");var ti=0,chain=[],done={};
 var r=U.el("div","seg",null,el);U.seg(r,TASKS.map(function(t,i){return [String(i),t[1]];}),"0",function(v){ti=+v;chain=[];draw();},"t");
 var pal=U.el("div","seg",null,el);Object.keys(BLK).forEach(function(k){var b=U.el("button","btn",BLK[k][0],pal);b.type="button";b.onclick=function(){chain.push(k);draw();};});
 var row=U.el("div","seg",null,el),undo=U.el("button","btn","↶ Undo",row),clr=U.el("button","btn","🗑 Clear",row);undo.type=clr.type="button";undo.onclick=function(){chain.pop();draw();};clr.onclick=function(){chain=[];draw();};
 var fg=U.el("div","fgrow",null,el),res=U.el("div","cprob",null,el),cv=U.canvas(el,860,140);
 function type(k,side){var s=BLK[k][1];if(side==="out"){var m=s.match(/→\s*([cf])/);return m?m[1]:null;}var m2=s.match(/^([cf])/);return m2?m2[1]:null;}
 function draw(){var T=TASKS[ti];fg.innerHTML="";chain.forEach(function(k,i){if(i){var ok=type(chain[i-1],"out")===type(k,"in");U.el("span","fgarr"+(ok?"":" bad"),ok?"→":"✗",fg);}var b=U.el("div","fgb",null,fg);b.innerHTML="<b></b><small></small>";b.querySelector("b").textContent=BLK[k][0];b.querySelector("small").textContent=BLK[k][1];});
  if(!chain.length)U.el("p","note","Add the blocks in order. The task:"+T[1],fg);
  res.innerHTML="";var errs=[];if(chain.length&&chain[0]!=="src")errs.push("Every flowgraph starts with a source.");for(var i=1;i<chain.length;i++){var o=type(chain[i-1],"out"),n=type(chain[i],"in");if(!o)errs.push("«"+BLK[chain[i-1]][0]+"» is a sink: nothing comes out of it.");else if(o!==n)errs.push("Incompatible type: «"+BLK[chain[i-1]][0]+"» outputs"+(o==="c"?"complex":"float")+" and «"+BLK[chain[i]][0]+"» wants"+(n==="c"?"complex":n==="f"?"float":"no input"));}
  if(chain.indexOf("audio")>=0&&chain.indexOf("res")<0)errs.push("The sound card wants 48 kHz: the current rate is much higher, so you'll hear distorted audio or it will stall. Add a Resampler.");
  var good=JSON.stringify(chain)===JSON.stringify(T[2]);errs.forEach(function(e){U.el("div","er",null,res).textContent="✗ "+e;});
  if(good){done[T[0]]=1;U.el("div","ok",null,res).textContent="🎉 The flowgraph works!"+T[3];}else if(!errs.length&&chain.length)U.el("div","wn",null,res).textContent="The types are compatible, but the flowgraph is incomplete or has extra blocks for the task.";
  var c=ctx2(cv),W=860;c.fillStyle="#0b1220";c.fillRect(0,0,W,140);c.fillStyle="#94a3b8";c.font="12px sans-serif";var rate=2.4;var tx=10;chain.forEach(function(k,i){if(BLK[k][2])rate=BLK[k][2];c.fillStyle="#e2e8f0";c.fillText((i?"→ ":"")+num(rate*1000,0)+" kS/s",tx,30);tx+=110;});
  if(good){c.strokeStyle="#34d399";c.lineWidth=2;c.beginPath();for(var x=0;x<W;x++){var y=90+Math.sin(x/9)*20*Math.sin(x/70)+Math.sin(x/3.1)*3;if(x)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();c.fillStyle="#34d399";c.fillText(T[0]==="wf"||T[0]==="rec"?"✓ Data is flowing":"🔊 Audio is coming out",10,130);}
  U.emit("flowgraph",{done:Object.keys(done).length});}
 draw();};

/* ===================== radio horizon & Fresnel ===================== */
L.horizon=function(el){U.lab(el,"Link planning: the radio horizon and the Fresnel zone");
 var c=U.controls(el,[{id:"h1",label:"Antenna 1 height",min:2,max:100,value:20,fmt:function(v){return v+" m";}},{id:"h2",label:"Antenna 2 height",min:2,max:100,value:15,fmt:function(v){return v+" m";}},{id:"d",label:"Distance",min:1,max:80,value:25,fmt:function(v){return v+" km";}},{id:"f",label:"Frequency",min:100,max:6000,step:50,value:450,fmt:function(v){return v>=1000?(v/1000)+" GHz":v+" MHz";}},{id:"ob",label:"Height of an obstacle (hill or building) in the middle",min:0,max:80,value:10,fmt:function(v){return v+" m";}}],draw);
 var cards=U.cards(el,[["h","Radio horizon"],["F","Fresnel radius at the middle"],["cl","Clearance"]]),svg=U.svg(el,860,260),note=U.el("div","note","",el);
 function draw(){var h1=c.v("h1"),h2=c.v("h2"),d=c.v("d"),f=c.v("f"),ob=c.v("ob"),hor=4.12*(Math.sqrt(h1)+Math.sqrt(h2)),F=17.32*Math.sqrt((d/2)*(d/2)/(d*f/1000)),bulge=(d/2)*(d/2)/(2*8.5)*1000/1000*1,los=(h1+h2)/2,clear=los-bulge-ob,ok=clear>=0.6*F&&d<hor;
  cards.set("h",num(hor,1)+" km",d>hor?"var(--bad)":"var(--ok)");cards.set("F",num(F,1)+" m");cards.set("cl",num(clear,1)+" m ="+Math.round(clear/F*100)+"% of Fresnel",clear>=0.6*F?"var(--ok)":clear>0?"var(--warn)":"var(--bad)");
  var W=860,H=260,X=function(km){return 40+km/d*(W-80);},mx=Math.max(h1,h2,ob+bulge,los+F)+10,Y=function(m){return H-30-m/mx*(H-60);},g='';
  var earth=[];for(var k=0;k<=40;k++){var km=k/40*d,b=km*(d-km)/(2*8.5);earth.push(X(km)+","+Y(b));}g+='<polygon points="'+X(0)+","+Y(0)+" "+earth.join(" ")+" "+X(d)+","+Y(0)+'" fill="#3f2d18"/>';
  g+='<polygon points="'+X(d/2-d*0.06)+","+Y(bulge)+" "+X(d/2)+","+Y(bulge+ob)+" "+X(d/2+d*0.06)+","+Y(bulge)+'" fill="#57534e"/>';
  var up=[],dn=[];for(var k2=0;k2<=40;k2++){var km2=k2/40*d,yl=h1+(h2-h1)*km2/d,r=k2===0||k2===40?0:17.32*Math.sqrt(km2*(d-km2)/(d*f/1000));up.push(X(km2)+","+Y(yl+r));dn.unshift(X(km2)+","+Y(yl-r));}
  g+='<polygon points="'+up.concat(dn).join(" ")+'" fill="'+(ok?"#22c55e":"#ef4444")+'" fill-opacity=".18" stroke="'+(ok?"#22c55e":"#ef4444")+'" stroke-dasharray="4 3"/>';
  g+='<line x1="'+X(0)+'" y1="'+Y(h1)+'" x2="'+X(d)+'" y2="'+Y(h2)+'" stroke="#facc15" stroke-width="2"/><line x1="'+X(0)+'" y1="'+Y(0)+'" x2="'+X(0)+'" y2="'+Y(h1)+'" stroke="#e2e8f0" stroke-width="4"/><line x1="'+X(d)+'" y1="'+Y(bulge*0)+'" x2="'+X(d)+'" y2="'+Y(h2)+'" stroke="#e2e8f0" stroke-width="4"/>';
  g+=U.txt(X(0),Y(h1)-8,"📡",{size:16,anchor:"middle"})+U.txt(X(d),Y(h2)-8,"📡",{size:16,anchor:"middle"});
  svg.innerHTML=g;note.textContent=d>hor?"✗ The distance is beyond the radio horizon: raise both antennas.":clear<0?"✗ The obstacle completely blocks the line of sight.":clear<0.6*F?"⚠ There's a line of sight, but the Fresnel zone is partly blocked: extra loss and fading. The rule: at least 60% of Fresnel clear.":"✓ A clean link: line of sight and a clear Fresnel zone. Notice that higher frequencies need a narrower Fresnel zone.";U.emit("horizon",{ok:ok,d:d,f:f});}
 draw();};
})();
