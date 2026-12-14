(function(){
"use strict";
var L=window.LABS,C=U.C,R=Math.random;
function logMap(v,a,b){return Math.pow(10,U.log10(a)+v/100*(U.log10(b)-U.log10(a)));}

/* 21. band plan */
var CAT=[["bc","Broadcasting and TV",C.purple],["air","Aviation, navigation and maritime",C.blue],["pmr","Handheld radios and public services",C.teal],["cell","Cellular",C.amber],["ism","ISM and the Internet of Things",C.green],["sat","Satellites and GNSS",C.red],["ham","Amateur radio",C.gray],["wl","Wi-Fi, drones and FPV",C.coral]];
var BANDS=[
 [0.148,0.283,"bc","LW AM","Long-wave broadcasting, amplitude modulation, ground wave over long distances."],[0.526,1.606,"bc","MW AM","Medium-wave AM broadcasting, stronger at night."],[5.9,26.1,"bc","SW broadcast","International shortwave broadcasting (scattered bands), bouncing off the ionosphere."],
 [87.5,108,"bc","FM broadcast","FM stereo broadcasting, ~200 kHz wide, continuous."],[174,230,"bc","DAB / TV VHF","DAB digital radio, and VHF TV in some countries."],[470,694,"bc","TV UHF (DVB-T)","Digital terrestrial TV, OFDM, 8 MHz wide."],
 [108,117.975,"air","VOR / ILS","Air navigation beacons and instrument landing."],[118,137,"air","Airband AM","Voice aviation communication with AM, and ACARS messages."],[156,162.05,"air","Marine VHF","Maritime communication with FM, and AIS on 161.975 and 162.025."],
 [960,1215,"air","DME / SSR / ADS-B","Air navigation: secondary radar at 1030 MHz, aircraft replies, and ADS-B at 1090 MHz."],[2700,3100,"air","ATC radar S-band","Air surveillance radars at airports."],
 [136,174,"pmr","PMR VHF","Commercial and service handheld radios: analog, DMR and NXDN."],[380,400,"pmr","TETRA (public safety)","Emergency and public-safety networks in many countries, a continuous 25 kHz block from the towers."],[400,470,"pmr","PMR UHF","UHF handheld radios: analog, DMR, dPMR and NXDN, and commercial TETRA in some countries."],[446,446.2,"pmr","PMR446","License-free handheld radios in Europe and elsewhere (analog and digital)."],
 [791,862,"cell","LTE 800 (B20)","4G at 800 MHz for long-range coverage."],[880,960,"cell","GSM / LTE 900","The oldest cellular band: GSM, then LTE and UMTS."],[1710,1880,"cell","GSM / LTE 1800","A high-capacity band for 2G and 4G."],[1920,2170,"cell","UMTS / LTE 2100","3G and beyond."],[2300,2400,"cell","LTE TDD B40","Time-division 4G."],[2500,2690,"cell","LTE 2600","High capacity in cities."],[3300,3800,"cell","5G n78","The main 5G band, channels up to 100 MHz."],
 [13.553,13.567,"ism","ISM 13.56","RFID and NFC cards."],[26.957,27.283,"ism","ISM 27 / CB","Citizens band radio and older remote controls."],[433.05,434.79,"ism","ISM 433","Weather sensors, remote controls, garage doors, LoRa in some regions."],[863,870,"ism","SRD 868","European LoRa/LoRaWAN, Crossfire and ELRS 868, and alarm devices."],[902,928,"ism","ISM 915","The Americas and Australia: LoRa, Crossfire and ELRS 915."],
 [137,138,"sat","Weather sats VHF","Meteor-M polar weather satellites (LRPT)."],[1164,1300,"sat","GNSS L5 / L2 / E5 / E6","The second and third satellite navigation frequencies."],[1525,1559,"sat","Inmarsat L-band","Satellite communication downlinks."],[1559,1610,"sat","GNSS L1","GPS, Galileo, GLONASS and BeiDou: signals below the noise."],[1690,1710,"sat","MetSat L-band","Weather satellites: Elektro-L, FengYun and GOES, and HRPT from the polar satellites."],[10700,12750,"sat","Ku-band TV sats","Satellite TV broadcasting, brought down through an LNB to 950–2150 MHz."],
 [3.5,3.8,"ham","80 m","Amateur: regional contacts at night."],[7.0,7.2,"ham","40 m","Amateur: the most used."],[14.0,14.35,"ham","20 m","Amateur: worldwide contacts by day."],[144,146,"ham","2 m","VHF amateur: FM repeaters, and APRS on 144.8."],[430,440,"ham","70 cm","UHF amateur and amateur satellites."],[1240,1300,"ham","23 cm","Microwave amateur."],
 [2400,2483.5,"wl","ISM 2.4 GHz","Wi-Fi, Bluetooth, drone control links, ELRS and DJI video."],[5150,5350,"wl","Wi-Fi 5 GHz low","Wi-Fi channels 36–64."],[5470,5725,"wl","Wi-Fi 5 GHz high (DFS)","Wi-Fi channels 100–144, with radar avoidance."],[5725,5875,"wl","ISM 5.8 GHz","Upper Wi-Fi and DJI video."],[5645,5945,"wl","Analog FPV 5.8","Analog FPV channels (A, B, E, F and R)."],[5925,7125,"wl","Wi-Fi 6E / 7","The new 6 GHz band."]];
L.bandplan=function(el){U.lab(el,"Lab: the spectrum map");var rng=[0.1,13000];
 var sg=U.seg(el,[["all","All the spectrum"],["lf","LF/MF/HF"],["vhf","VHF"],["uhf","UHF"],["l","L/S-band"],["shf","SHF"]],"all",function(v){rng={all:[0.1,13000],lf:[0.1,30],vhf:[30,300],uhf:[300,1000],l:[1000,4000],shf:[2000,13000]}[v];draw();});
 var wrap=U.el("div","ctl",'<label>Search</label><input type="text" placeholder="LoRa / GSM / FPV..." style="font:inherit;padding:4px 8px;direction:ltr"><output></output>',el);var q=wrap.querySelector("input");q.addEventListener("input",draw);
 var info=U.el("div","box","Click any band to see its details.",el);info.style.margin="8px 0";var sv=U.svg(el,680,300);
 U.el("div","legend",CAT.map(function(c){return '<span style="color:'+c[2]+'">■</span> '+c[1];}).join(" &nbsp; "),el);
 function draw(){var a=U.log10(rng[0]),b=U.log10(rng[1]),X=function(f){return 150+(U.log10(f)-a)/(b-a)*510;},s="",term=q.value.trim().toLowerCase();
  for(var e=-1;e<=5;e++)[1,2,5].forEach(function(m){var f=m*Math.pow(10,e);if(f<rng[0]||f>rng[1])return;s+='<line x1="'+X(f)+'" y1="10" x2="'+X(f)+'" y2="262" stroke="currentColor" stroke-opacity="'+(m===1?.18:.07)+'"/>';if(m===1||b-a<1.5)s+=U.txt(X(f),280,f>=1000?(f/1000)+" GHz":(f<1?(f*1000)+" kHz":f+" MHz"),{anchor:"middle",size:11});});
  CAT.forEach(function(c,ri){s+=U.txt(140,22+ri*30+8,c[1],{anchor:"end",size:11,fill:c[2]});});
  BANDS.forEach(function(bd,i){if(bd[1]<rng[0]||bd[0]>rng[1])return;var ri=CAT.findIndex(function(c){return c[0]===bd[2];}),x1=X(Math.max(bd[0],rng[0])),x2=X(Math.min(bd[1],rng[1])),hit=!term||(bd[3]+" "+bd[4]).toLowerCase().indexOf(term)>=0;
   s+='<rect data-i="'+i+'" x="'+x1+'" y="'+(14+ri*30)+'" width="'+Math.max(3,x2-x1)+'" height="20" rx="3" fill="'+CAT[ri][2]+'" opacity="'+(hit?.85:.15)+'" style="cursor:pointer"/>';});
  sv.innerHTML=s;}
 sv.addEventListener("click",function(ev){var i=ev.target.getAttribute&&ev.target.getAttribute("data-i");if(i==null)return;var bd=BANDS[+i];U.emit("bandplan",{name:bd[3]});info.innerHTML="<b><bdi>"+bd[3]+"</bdi></b> — <bdi>"+bd[0]+" – "+bd[1]+" MHz</bdi><br>"+bd[4];});
 draw();};

/* 22. detector */
L.detector=function(el){U.lab(el,"Lab: the energy detector and threshold");
 var k=U.controls(el,[{id:"t",label:"Threshold above the floor",min:0,max:20,step:0.5,value:6,fmt:function(v){return v+" dB";}},{id:"n",label:"Number of averages",min:1,max:32,value:1}],function(){hist=[];stats=null;});
 var SIG=[[80,3],[200,6],[330,10],[450,20]];var c=U.cards(el,SIG.map(function(s,i){return ["s"+i,"Signal"+(i+1)+" (SNR "+s[1]+" dB): probability of detection"];}).concat([["fa","False alarms per frame"]]));
 var sv=U.svg(el,680,220);var wf=new U.Waterfall(U.canvas(el,680,110));var N=512,hist=[],stats=null;
 function frame(){var p=new Float64Array(N);for(var i=0;i<N;i++){p[i]=-Math.log(R()+1e-12);SIG.forEach(function(s){if(Math.abs(i-s[0])<=3)p[i]+=Math.pow(10,s[1]/10)*(0.6+0.8*R());});}return p;}
 function tick(){var n=k.v("n"),T=k.v("t");hist.push(frame());while(hist.length>n)hist.shift();var avg=new Float64Array(N),i;hist.forEach(function(h){for(i=0;i<N;i++)avg[i]+=h[i]/hist.length;});
  var th=Math.pow(10,T/10),det=[],fa=0,hit=SIG.map(function(){return 0;});for(i=0;i<N;i++){if(avg[i]>th){det.push(i);var m=-1;SIG.forEach(function(s,j){if(Math.abs(i-s[0])<=4)m=j;});if(m>=0)hit[m]=1;else fa++;}}
  if(!stats)stats={f:0,h:[0,0,0,0],fa:0};stats.f++;hit.forEach(function(h,j){stats.h[j]+=h;});stats.fa+=fa;
  SIG.forEach(function(s,j){var pd=stats.h[j]/stats.f;c.set("s"+j,Math.round(pd*100)+" %",pd>0.9?"var(--ok)":(pd>0.5?"var(--warn)":"var(--bad)"));});U.emit("detector",{fa:stats.fa/stats.f,pd:stats.h.map(function(h){return h/stats.f;}),frames:stats.f,T:T,n:n});c.set("fa",(stats.fa/stats.f).toFixed(1),stats.fa/stats.f<0.5?"var(--ok)":"var(--bad)");
  var Y=function(db){return 200-(U.clamp(db,-10,25)+10)/35*185;},pts=[];for(i=0;i<N;i++)pts.push([40+i/N*600,Y(10*U.log10(avg[i]))]);
  var s='<line x1="40" y1="'+Y(0)+'" x2="640" y2="'+Y(0)+'" stroke="'+C.gray+'" stroke-dasharray="3 3"/>'+U.txt(644,Y(0)+4,"floor",{size:11})+'<path d="'+U.path(pts)+'" fill="none" stroke="'+C.amber+'" stroke-width="1.2"/><line x1="40" y1="'+Y(T)+'" x2="640" y2="'+Y(T)+'" stroke="'+C.red+'" stroke-width="1.5"/>'+U.txt(644,Y(T)+4,"threshold",{size:11,fill:C.red});
  det.forEach(function(d){var inSig=SIG.some(function(sg){return Math.abs(d-sg[0])<=4;});s+='<rect x="'+(40+d/N*600-1)+'" y="8" width="3" height="8" fill="'+(inSig?C.teal:C.red)+'"/>';});
  sv.innerHTML=s;wf.push(Array.prototype.map.call(avg,function(v){return (10*U.log10(v)+5)/25;}));}
 U.every(el,150,tick);};

/* 23a. interferometer */
L.interfero=function(el){U.lab(el,"Lab: direction finding by phase difference");
 var k=U.controls(el,[{id:"d",label:"Distance between the two antennas",min:0.1,max:2,step:0.05,value:0.5,fmt:function(v){return v.toFixed(2)+" λ";}},{id:"a",label:"The source's true angle",min:-80,max:80,value:30,fmt:function(v){return v+"°";}}],draw);
 var c=U.cards(el,[["ph","Measured phase difference"],["n","Number of possible directions"],["st","Case"]]);var sv=U.svg(el,680,300);
 function draw(){var d=k.v("d"),th=k.v("a")*Math.PI/180,dphi=2*Math.PI*d*Math.sin(th);dphi=Math.atan2(Math.sin(dphi),Math.cos(dphi));var cands=[];
  for(var kk=-5;kk<=5;kk++){var x=(dphi+2*Math.PI*kk)/(2*Math.PI*d);if(Math.abs(x)<=1)cands.push(Math.asin(x));}
  U.emit("interfero",{n:cands.length,d:d});c.set("ph",(dphi*180/Math.PI).toFixed(0)+"°");c.set("n",cands.length);c.set("st",cands.length===1?"One certain direction":"Ambiguity! More than one direction",cands.length===1?"var(--ok)":"var(--bad)");
  var cx=340,cy=270,sp=Math.min(260,d*130),s='<line x1="'+(cx-sp/2)+'" y1="'+cy+'" x2="'+(cx+sp/2)+'" y2="'+cy+'" stroke="currentColor" stroke-opacity=".4"/>';
  cands.forEach(function(a){var tr=Math.abs(a-th)<1e-6;s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+250*Math.sin(a))+'" y2="'+(cy-250*Math.cos(a))+'" stroke="'+(tr?C.teal:C.red)+'" stroke-width="'+(tr?3:2)+'"'+(tr?"":' stroke-dasharray="6 4"')+'/>';});
  for(var w=1;w<7;w++){var r=w*38,px=cx+r*Math.sin(th),py=cy-r*Math.cos(th);s+='<line x1="'+(px-60*Math.cos(th))+'" y1="'+(py-60*Math.sin(th))+'" x2="'+(px+60*Math.cos(th))+'" y2="'+(py+60*Math.sin(th))+'" stroke="'+C.blue+'" stroke-opacity=".35"/>';}
  s+='<circle cx="'+(cx-sp/2)+'" cy="'+cy+'" r="7" fill="'+C.amber+'"/><circle cx="'+(cx+sp/2)+'" cy="'+cy+'" r="7" fill="'+C.amber+'"/>'+U.txt(20,24,"green: true bearing · red dashed: ghost bearings with the same phase",{size:11});sv.innerHTML=s;}
 draw();};

/* 23b. triangulation */
L.triang=function(el){U.lab(el,"Lab: location by intersection");
 var k=U.controls(el,[{id:"e",label:"Bearing measurement error",min:0,max:15,step:0.5,value:3,fmt:function(v){return "±"+v+"°";}}],meas);var sg=U.seg(el,[["2","Two stations"],["3","Three stations"]],"3",meas);
 var c=U.cards(el,[["err","Estimated location error"],["tip","Note"]]);U.el("div","cap","Click the map to place the transmitter · the map is 40 × 24 km",el);var sv=U.svg(el,680,410);
 var ST=[[80,370],[600,360],[340,40]],tg=[420,230],bear=[];
 function meas(){var e=k.v("e");bear=ST.map(function(st){return Math.atan2(tg[1]-st[1],tg[0]-st[0])+U.randn()*e*Math.PI/180;});draw();}
 function inter(p,a,q,b){var d=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b);if(Math.abs(d)<1e-6)return null;var t=((q[0]-p[0])*Math.sin(b)-(q[1]-p[1])*Math.cos(b))/d;return [p[0]+t*Math.cos(a),p[1]+t*Math.sin(a)];}
 function draw(){var n=+sg.value,e=k.v("e")*Math.PI/180,s='<rect x="20" y="10" width="640" height="384" fill="'+C.green+'" opacity=".06" rx="8"/>',pts=[];
  for(var i=0;i<n;i++){var st=ST[i],b=bear[i];s+='<path d="M'+st[0]+' '+st[1]+' L'+(st[0]+900*Math.cos(b-e))+' '+(st[1]+900*Math.sin(b-e))+' L'+(st[0]+900*Math.cos(b+e))+' '+(st[1]+900*Math.sin(b+e))+'Z" fill="'+C.amber+'" opacity=".12"/><line x1="'+st[0]+'" y1="'+st[1]+'" x2="'+(st[0]+900*Math.cos(b))+'" y2="'+(st[1]+900*Math.sin(b))+'" stroke="'+C.amber+'" stroke-width="1.6"/>';
   s+='<rect x="'+(st[0]-8)+'" y="'+(st[1]-8)+'" width="16" height="16" fill="'+C.blue+'"/>'+U.txt(st[0],st[1]+24,"DF "+(i+1),{anchor:"middle",size:11});
   for(var j=i+1;j<n;j++){var p=inter(ST[i],bear[i],ST[j],bear[j]);if(p)pts.push(p);}}
  var est=null;if(pts.length){est=[0,0];pts.forEach(function(p){est[0]+=p[0]/pts.length;est[1]+=p[1]/pts.length;});}
  s+='<circle cx="'+tg[0]+'" cy="'+tg[1]+'" r="7" fill="'+C.red+'"/>';if(est)s+='<path d="M'+(est[0]-8)+' '+est[1]+' h16 M'+est[0]+' '+(est[1]-8)+' v16" stroke="'+C.teal+'" stroke-width="3"/>';
  s+=U.txt(30,28,"red: real transmitter · green cross: estimate · blue: DF stations",{size:11});sv.innerHTML=s;
  var errkm=est?Math.hypot(est[0]-tg[0],est[1]-tg[1])/640*40:NaN;U.emit("triang",{err:errkm,n:n,e:k.v("e")});c.set("err",isFinite(errkm)?errkm.toFixed(2)+" km":"—",errkm<1?"var(--ok)":(errkm<3?"var(--warn)":"var(--bad)"));c.set("tip",n===2?"Two stations = a single intersection point with no check":"Three stations = an error triangle that reveals the measurement's precision");}
 sv.addEventListener("click",function(ev){var r=sv.getBoundingClientRect();tg=[(ev.clientX-r.left)/r.width*680,(ev.clientY-r.top)/r.height*410];meas();});
 var b=U.el("button",null,"New measurement",el);b.onclick=meas;meas();};

/* 24. doppler */
L.doppler=function(el){U.lab(el,"Lab: the Doppler effect");var sc="siren",ctx=null;
 var SC={siren:{n:"An ambulance (sound)",f:700,v:[5,60,25],d0:15,T:8,sound:true,c:343},sat:{n:"A low-orbit satellite",f:137.9e6,v:[3,8,7.5],d0:850e3,T:900,c:3e8,unit:"km/s"},drone:{n:"A drone at 2.44 GHz",f:2.44e9,v:[5,40,20],d0:30,T:12,c:3e8}};
 var sg=U.seg(el,Object.keys(SC).map(function(k){return [k,SC[k].n];}),"siren",function(v){sc=v;var s=SC[v];k.set("sp",s.v[2]);draw();});
 var k=U.controls(el,[{id:"sp",label:"Speed",min:3,max:60,step:0.5,value:25,fmt:function(v){return v+(sc==="sat"?" km/s":" m/s");}},{id:"f",label:"Satellite frequency (when selected)",min:0,max:100,value:0,fmt:function(v){return U.fmtHz(logMap(v,137.9e6,2.4e9));}}],draw);
 var c=U.cards(el,[["mx","Largest shift"],["sw","Total swing"],["fq","Original frequency"]]);var sv=U.svg(el,680,240);var pb=U.el("button",null,"🔊 Listen (real sound or an audible representation)",el);
 function curve(){var s=SC[sc],v=sc==="sat"?k.v("sp")*1000:k.v("sp"),f=sc==="sat"?logMap(k.v("f"),137.9e6,2.4e9):s.f,out=[];for(var i=0;i<=400;i++){var t=i/400*s.T,x=v*(t-s.T/2),r=Math.hypot(x,s.d0),vr=-v*x/r,ff=s.sound?f*s.c/(s.c-vr):f*(1+vr/s.c);out.push([t,ff-f,x,r]);}return {pts:out,f:f};}
 function draw(){var s=SC[sc];var cv=curve(),mx=Math.max.apply(null,cv.pts.map(function(p){return Math.abs(p[1]);}));c.set("mx","± "+U.fmtHz(mx));c.set("sw",U.fmtHz(cv.pts[0][1]-cv.pts[cv.pts.length-1][1]));c.set("fq",U.fmtHz(cv.f));
  var X=function(t){return 50+t/s.T*600;},Y=function(d){return 120-d/(mx*1.15||1)*95;},pts=cv.pts.map(function(p){return [X(p[0]),Y(p[1])];});
  sv.innerHTML='<line x1="50" y1="120" x2="650" y2="120" stroke="currentColor" stroke-opacity=".4"/><line x1="'+X(s.T/2)+'" y1="15" x2="'+X(s.T/2)+'" y2="225" stroke="currentColor" stroke-dasharray="3 3" stroke-opacity=".4"/><path d="'+U.path(pts)+'" fill="none" stroke="'+C.amber+'" stroke-width="2.5"/>'+U.txt(X(s.T/2)+6,232,"closest approach",{size:11})+U.txt(54,22,"+"+U.fmtHz(mx)+" (approaching)",{size:11})+U.txt(54,222,"−"+U.fmtHz(mx)+" (receding)",{size:11})+U.txt(650,140,"time → ("+s.T+" s)",{anchor:"end",size:11});}
 pb.onclick=function(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}var s=SC[sc],cv=curve(),sr=ctx.sampleRate,dur=4,n=sr*dur,buf=ctx.createBuffer(1,n,sr),d=buf.getChannelData(0),ph=0,mx=Math.max.apply(null,cv.pts.map(function(p){return Math.abs(p[1]);}))||1;
  for(var i=0;i<n;i++){var u=i/n,idx=Math.min(400,Math.floor(u*400)),p=cv.pts[idx],fa=s.sound?700+p[1]:700+p[1]/mx*120,amp=s.sound?Math.min(1,s.d0/p[3]*1.5):0.6;ph+=2*Math.PI*fa/sr;d[i]=amp*0.4*(Math.sin(ph)+0.3*Math.sin(2*ph));}
  var src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);src.start();U.emit("doppler",{played:sc});};
 draw();};

/* 25. sounds */
function morse(msg){var M={C:"-.-.",Q:"--.-",D:"-..",E:"."},k=[];msg.split("").forEach(function(ch){if(ch===" "){k.push(0,0,0,0);return;}M[ch].split("").forEach(function(s){if(s===".")k.push(1);else k.push(1,1,1);k.push(0);});k.push(0,0);});return k;}
var SND={
 noise:["Noise (FM with no signal)","A steady white hiss: what you hear when the squelch is open and there's no signal.",function(t){return (R()*2-1)*0.5;}],
 cw:["Morse (CW)","An intermittent single-tone whistle (here 700 Hz) in a rhythm of dots and dashes.",function(t,st){st.k=st.k||morse("CQ CQ DE ");var on=st.k[Math.floor(t/0.07)%st.k.length];return on*0.6*Math.sin(2*Math.PI*700*t)+(R()-.5)*0.05;}],
 voice:["AM/FM voice (approximate)","Speech: energy in 300–3000 Hz changing with the syllables. (A synthetic sound, for illustration only)",function(t){var f0=120+20*Math.sin(2*Math.PI*1.3*t),env=Math.pow(Math.max(0,Math.sin(2*Math.PI*3.7*t)),0.6)*(Math.sin(2*Math.PI*0.4*t)>-0.6?1:0),v=0;for(var h=1;h<=20;h++){var hf=h*f0,g=Math.exp(-Math.pow((hf-700)/350,2))+0.6*Math.exp(-Math.pow((hf-1600)/500,2));v+=g*Math.sin(2*Math.PI*hf*t)/h;}return env*v*0.5+(R()-.5)*0.04;}],
 duck:["SSB in the wrong mode","The same speech but shifted by a fixed frequency, so the harmonics no longer line up: the \"duck\" voice.",function(t){var f0=120+20*Math.sin(2*Math.PI*1.3*t),env=Math.pow(Math.max(0,Math.sin(2*Math.PI*3.7*t)),0.6),v=0;for(var h=1;h<=20;h++){var hf=h*f0+350,g=Math.exp(-Math.pow((hf-900)/400,2));v+=g*Math.sin(2*Math.PI*hf*t)/h;}return env*v*0.6;}],
 dmr:["DMR demodulated as FM","A harsh, machine-gun buzz: 4FSK symbols at 4800 symbols/s, chopped every 30 ms.",function(t,st){var on=Math.floor(t/0.03)%2===0,sym=Math.floor(t*4800);if(st.s!==sym){st.s=sym;st.v=[-1,-1/3,1/3,1][Math.floor(R()*4)];}return on?st.v*0.45:(R()-.5)*0.5;}],
 tetra:["TETRA","A continuous, unbroken rattle, with a slight pulse at the frame rhythm (~17.6 times a second).",function(t){return (R()*2-1)*0.35*(0.8+0.2*Math.sign(Math.sin(2*Math.PI*17.65*t)));}],
 gsm:["GSM interference (217 Hz)","The well-known \"tt tt tt\" buzz near a mobile phone: transmission pulses repeating 217 times a second.",function(t){return ((t*217)%1<0.125?0.5:-0.07)*(Math.sin(2*Math.PI*0.5*t)>-0.3?1:0);}],
 pocsag:["A POCSAG pager","A preamble with an alternating tone, then a chirp of 1200 bit/s data with frequency shifting.",function(t,st){var b=Math.floor(t*1200);if(t<0.6)return (b%2?0.4:-0.4);if(st.b!==b){st.b=b;st.v=R()<.5?0.4:-0.4;}return t%1.6<1.3?st.v:(R()-.5)*0.4;}],
 afsk:["APRS / 1200 baud packets","Switching between two tones at 1200 and 2200 Hz: the sound of an old modem.",function(t,st,sr){var b=Math.floor(t*1200);if(st.b!==b){st.b=b;st.f=R()<.5?1200:2200;}st.p=(st.p||0)+2*Math.PI*st.f/sr;return t%1.5<0.9?0.4*Math.sin(st.p):0;}],
 lora:["LoRa (in SSB mode)","Repeated rising chirps, then falling ones, then data: \"woop woop woop\".",function(t,st,sr){var Ts=0.12,i=Math.floor(t/Ts),u=(t%Ts)/Ts,f;if(i<8)f=300+u*2400;else if(i<10)f=2700-u*2400;else f=300+(((i*0.37)%1+u)%1)*2400;if(t%2.6>2.2)return 0;st.p=(st.p||0)+2*Math.PI*f/sr;return 0.35*Math.sin(st.p);}],
 adsb:["ADS-B / secondary radar","Short, scattered clicks: pulses lasting thousandths of a second.",function(t,st){if(!st.n||t>st.n){st.n=t+R()*0.08;st.e=t+0.0012;}return t<st.e?(R()*2-1)*0.8:(R()-.5)*0.03;}],
 fpv:["Demodulated analog FPV video","A strong buzz at the field frequency (50 Hz) with a faint high whistle from the line frequency.",function(t){return 0.45*(((t*50)%1)*2-1)+0.1*Math.sin(2*Math.PI*15625*t);}],
 wifi:["Wi-Fi","Clicks and short irregular bursts, with a regular click every ~0.1 s (the beacon).",function(t,st){if(t%0.1024<0.0015)return (R()*2-1)*0.7;if(!st.n||t>st.n){st.n=t+R()*0.05;st.e=t+R()*0.004;}return t<st.e?(R()*2-1)*0.6:(R()-.5)*0.02;}],
 bt:["Bluetooth","Very dense little pops, because the signal crosses your frequency momentarily as it hops.",function(t){return R()<0.012?(R()*2-1)*0.8:(R()-.5)*0.02;}]};
L.sounds=function(el){U.lab(el,"Lab: the sounds of signals");var ctx=null,src=null,an=null,raf=0,played={};
 var sg=U.el("div","seg",null,el);var note=U.el("div","box","Choose a signal to hear it and see its audio spectrum.",el);note.style.margin="8px 0";var stop=U.el("button",null,"⏹ Stop",el);
 U.el("div","cap","Live audio spectrum (0 – 6 kHz)",el);var wf=new U.Waterfall(U.canvas(el,680,140));
 Object.keys(SND).forEach(function(id){var b=U.el("button",null,"🔊 "+SND[id][0],sg);b.onclick=function(){play(id);};});
 stop.onclick=function(){if(src)try{src.stop();}catch(e){}src=null;};
 function play(id){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();}catch(e){note.textContent="The browser doesn't support audio.";return;}if(src)try{src.stop();}catch(e){}
  var sr=ctx.sampleRate,n=Math.floor(sr*4),buf=ctx.createBuffer(1,n,sr),d=buf.getChannelData(0),st={},fn=SND[id][2];for(var i=0;i<n;i++)d[i]=U.clamp(fn(i/sr,st,sr),-1,1);
  src=ctx.createBufferSource();src.buffer=buf;an=ctx.createAnalyser();an.fftSize=1024;src.connect(an);an.connect(ctx.destination);src.start();note.innerHTML="<b>"+SND[id][0]+"</b>: "+SND[id][1];
  var data=new Uint8Array(an.frequencyBinCount),top=Math.floor(6000/(sr/2)*an.frequencyBinCount);cancelAnimationFrame(raf);
  (function loop(){if(!src)return;an.getByteFrequencyData(data);var v=[];for(var j=0;j<top;j++)v.push(data[j]/255);wf.push(v);raf=requestAnimationFrame(loop);})();
  src.onended=function(){src=null;};played[id]=1;U.emit("sounds",{played:id,count:Object.keys(played).length});}
};

/* 26. FM MPX */
L.mpx=function(el){U.lab(el,"Lab: what's inside a stereo FM signal");
 var ch=U.checks(el,[{id:"st",label:"Stereo (the pilot tone + L−R)",value:1},{id:"rds",label:"RDS (station name and text)",value:1}],draw);
 var c=U.cards(el,[["bw","Radio signal width (Carson)"],["mono","What a mono radio hears"]]);var sv=U.svg(el,680,240);
 function draw(){var st=ch.v("st"),rds=ch.v("rds"),X=function(k){return 40+k/62*600;},B=190,s='<line x1="40" y1="'+B+'" x2="640" y2="'+B+'" stroke="currentColor" stroke-opacity=".5"/>';
  [0,15,19,38,57].forEach(function(f){s+=U.txt(X(f),B+18,f+" kHz",{anchor:"middle",size:11});});
  s+='<path d="M'+X(0.03)+' '+B+' L'+X(0.5)+' 50 L'+X(14)+' 60 L'+X(15)+' '+B+'Z" fill="'+C.amber+'" opacity=".7"/>'+U.txt(X(7.5),42,"L+R (mono)",{anchor:"middle"});
  if(st){s+='<rect x="'+(X(19)-2)+'" y="95" width="4" height="'+(B-95)+'" fill="'+C.red+'"/>'+U.txt(X(19),88,"pilot 19",{anchor:"middle",fill:C.red,size:11});
   s+='<path d="M'+X(23)+' '+B+' L'+X(24)+' 110 L'+X(37.5)+' 70 L'+X(37.5)+' '+B+'Z M'+X(38.5)+' '+B+' L'+X(38.5)+' 70 L'+X(52)+' 110 L'+X(53)+' '+B+'Z" fill="'+C.purple+'" opacity=".6"/>'+U.txt(X(38),62,"L−R (DSB, no carrier at 38)",{anchor:"middle",size:11})+'<line x1="'+X(38)+'" y1="70" x2="'+X(38)+'" y2="'+B+'" stroke="'+C.purple+'" stroke-dasharray="3 3"/>';}
  if(rds)s+='<path d="M'+X(54.6)+' '+B+' Q'+X(57)+' 140 '+X(59.4)+' '+B+'Z" fill="'+C.teal+'" opacity=".8"/>'+U.txt(X(57),132,"RDS 57",{anchor:"middle",fill:C.teal,size:11});
  sv.innerHTML=s;var fm=st?(rds?59:53):15;c.set("bw","≈ "+(2*(75+fm))+" kHz");c.set("mono","L+R only — unaffected by the rest");}
 draw();};

/* 28. Wi-Fi 2.4 channels */
L.wifich=function(el){U.lab(el,"Lab: Wi-Fi channels on 2.4 GHz");var on={1:1,6:1,11:1},W=20;
 var sg=U.seg(el,[["22","802.11b (22 MHz)"],["20","802.11g/n (20 MHz)"],["40","802.11n (40 MHz)"]],"20",function(v){W=+v;draw();});
 var bw=U.el("div","seg",null,el);for(var n=1;n<=13;n++)(function(n){var b=U.el("button",null,"ch "+n,bw);b.onclick=function(){if(on[n])delete on[n];else on[n]=1;draw();};})(n);
 var c=U.cards(el,[["ov","Overlapping pairs"],["tip","The result"]]);var sv=U.svg(el,680,200);
 function cf(n){return 2412+5*(n-1);}
 function draw(){var X=function(f){return 30+(f-2395)/(2490-2395)*620;},s='<line x1="30" y1="160" x2="650" y2="160" stroke="currentColor" stroke-opacity=".5"/>',list=Object.keys(on).map(Number).sort(function(a,b){return a-b;}),cols=[C.amber,C.purple,C.teal,C.red,C.blue,C.coral],ov=0,i,j;
  [2400,2420,2440,2460,2480].forEach(function(f){s+=U.txt(X(f),178,f,{anchor:"middle",size:11});});
  list.forEach(function(n,k){var c0=W===40?cf(n)+10:cf(n),h=W/2,col=cols[k%cols.length];s+='<path d="M'+X(c0-h)+' 160 L'+X(c0-h+2)+' 60 L'+X(c0+h-2)+' 60 L'+X(c0+h)+' 160Z" fill="'+col+'" opacity=".35" stroke="'+col+'"/>'+U.txt(X(c0),52,"ch "+n,{anchor:"middle",size:11,fill:col});});
  for(i=0;i<list.length;i++)for(j=i+1;j<list.length;j++){var a=W===40?cf(list[i])+10:cf(list[i]),b=W===40?cf(list[j])+10:cf(list[j]);if(Math.abs(a-b)<W)ov++;}
  bw.querySelectorAll("button").forEach(function(b,k){b.classList.toggle("on",!!on[k+1]);});U.emit("wifich",{ov:ov,n:list.length,list:list.join(","),W:W});c.set("ov",ov,ov?"var(--bad)":"var(--ok)");c.set("tip",ov?"Overlap: the networks slow each other down":"No overlap");sv.innerHTML=s+U.txt(30,195,"MHz",{size:11});}
 draw();};

/* 30. LoRa airtime */
L.airtime=function(el){U.lab(el,"Lab: the LoRa airtime calculator");var BW=125;
 var k=U.controls(el,[{id:"sf",label:"Spreading factor",min:7,max:12,value:10,fmt:function(v){return "SF"+v;}},{id:"cr",label:"Coding rate",min:1,max:4,value:1,fmt:function(v){return "4/"+(4+v);}},{id:"pl",label:"Message size",min:1,max:100,value:20,fmt:function(v){return v+" bytes";}}],draw);
 var sg=U.seg(el,[["125","125 kHz"],["250","250 kHz"],["500","500 kHz"]],"125",function(v){BW=+v;draw();});
 var c=U.cards(el,[["ts","Symbol time"],["t","Total airtime"],["br","Bit rate"],["dc","Messages per hour at a 1% limit"]]);var sv=U.svg(el,680,90);
 function draw(){var sf=k.v("sf"),cr=k.v("cr"),pl=k.v("pl"),Ts=Math.pow(2,sf)/BW,de=Ts>16?1:0,pre=(8+4.25)*Ts,ns=8+Math.max(Math.ceil((8*pl-4*sf+28+16)/(4*(sf-2*de)))*(cr+4),0),tot=pre+ns*Ts,br=sf*(4/(4+cr))*BW*1000/Math.pow(2,sf);
  U.emit("airtime",{t:tot,sf:sf,pl:pl,bw:BW});c.set("ts",Ts.toFixed(2)+" ms");c.set("t",tot.toFixed(1)+" ms",tot>1000?"var(--bad)":"");c.set("br",br>=1000?(br/1000).toFixed(2)+" kbps":Math.round(br)+" bps");c.set("dc",Math.floor(36000/tot));
  var w=Math.min(600,tot/2000*600);sv.innerHTML='<rect x="40" y="30" width="600" height="26" fill="none" stroke="currentColor" stroke-opacity=".3"/><rect x="40" y="30" width="'+Math.max(2,w*pre/tot)+'" height="26" fill="'+C.purple+'"/><rect x="'+(40+w*pre/tot)+'" y="30" width="'+Math.max(1,w*(1-pre/tot))+'" height="26" fill="'+C.amber+'"/>'+U.txt(40,22,"purple: preamble · orange: header + payload",{size:11})+U.txt(640,74,"2 s",{anchor:"end",size:11})+U.txt(40,74,"0",{size:11});}
 draw();};

/* 31. RC links */
var RC={
 elrsF:{n:"ELRS 2.4 F1000",band:[2400,2480],rate:1000,mod:"FLRC",bw:1.2,sens:"−104 dBm",ch:80},
 elrs500:{n:"ELRS 2.4 500 Hz",band:[2400,2480],rate:500,mod:"LoRa",bw:0.8,sens:"−105 dBm",ch:80},
 elrs50:{n:"ELRS 2.4 50 Hz",band:[2400,2480],rate:50,mod:"LoRa",bw:0.8,sens:"−115 dBm",ch:80},
 elrs9:{n:"ELRS 900 200 Hz",band:[863,870],rate:200,mod:"LoRa",bw:0.5,sens:"−112 dBm",ch:13},
 xf150:{n:"Crossfire 150 Hz",band:[863,870],rate:150,mod:"FSK",bw:0.3,sens:"—",ch:13},
 xf50:{n:"Crossfire 50 Hz",band:[863,870],rate:50,mod:"LoRa",bw:0.5,sens:"—",ch:13},
 gen:{n:"Generic 2.4 GHz FHSS",band:[2400,2480],rate:111,mod:"GFSK",bw:1,sens:"—",ch:47}};
L.rclink=function(el){U.lab(el,"Lab: drone control links (schematic)");
 var sg=U.seg(el,Object.keys(RC).map(function(k){return [k,RC[k].n];}),"elrs500",draw);
 var c=U.cards(el,[["b","Band"],["m","Modulation"],["r","Packet rate and minimum latency"],["s","Sensitivity (official ELRS figures)"]]);var sv=U.svg(el,680,260);var seed=[];for(var i=0;i<400;i++)seed.push(R());
 function draw(){var r=RC[sg.value],win=100,n=Math.round(win/1000*r.rate),dur=Math.min(0.7*1000/r.rate,8),s='<rect x="50" y="20" width="600" height="200" fill="none" stroke="currentColor" stroke-opacity=".2"/>';
  c.set("b",r.band[0]+"–"+r.band[1]+" MHz");c.set("m",r.mod);c.set("r",r.rate+" Hz · "+(1000/r.rate).toFixed(1)+" ms");c.set("s",r.sens);
  for(var i=0;i<n;i++){var t=i*1000/r.rate,chn=Math.floor(seed[(i*7)%400]*r.ch),f=r.band[0]+(chn+0.5)*(r.band[1]-r.band[0])/r.ch,x=50+t/win*600,y=220-(f-r.band[0])/(r.band[1]-r.band[0])*200,hh=Math.max(2,r.bw/(r.band[1]-r.band[0])*200);
   s+='<rect x="'+x+'" y="'+(y-hh/2)+'" width="'+Math.max(1.5,dur/win*600)+'" height="'+hh+'" fill="'+(r.mod==="LoRa"?C.teal:(r.mod==="FLRC"?C.purple:C.amber))+'"/>';}
  s+=U.txt(50,238,"0 ms",{size:11})+U.txt(650,238,"100 ms → time",{anchor:"end",size:11})+U.txt(46,24,r.band[1]+"",{anchor:"end",size:11})+U.txt(46,222,r.band[0]+"",{anchor:"end",size:11})+U.txt(350,254,"each block = one packet on a hop channel",{anchor:"middle",size:11});sv.innerHTML=s;}
 draw();};

/* 32. FPV 5.8 channels */
var FPV={A:[5865,5845,5825,5805,5785,5765,5745,5725],B:[5733,5752,5771,5790,5809,5828,5847,5866],E:[5705,5685,5665,5645,5885,5905,5925,5945],F:[5740,5760,5780,5800,5820,5840,5860,5880],R:[5658,5695,5732,5769,5806,5843,5880,5917]};
L.fpvch=function(el){U.lab(el,"Lab: analog FPV channels on 5.8 GHz");var sel=null;
 var sg=U.seg(el,[["A","Band A"],["B","Band B"],["E","Band E"],["F","Band F (Fatshark)"],["R","Raceband"],["all","All"]],"R",function(){sel=null;draw();});
 var c=U.cards(el,[["f","Selected channel"],["n","Nearest channel from another band"]]);U.el("div","cap","Click any channel",el);var sv=U.svg(el,680,300);
 function draw(){var X=function(f){return 30+(f-5630)/(5965-5630)*620;},s="",rows=sg.value==="all"?Object.keys(FPV):[sg.value];
  [5650,5700,5750,5800,5850,5900,5950].forEach(function(f){s+='<line x1="'+X(f)+'" y1="10" x2="'+X(f)+'" y2="270" stroke="currentColor" stroke-opacity=".08"/>'+U.txt(X(f),288,f,{anchor:"middle",size:11});});
  rows.forEach(function(b,ri){var y=30+ri*(rows.length>1?48:120);s+=U.txt(26,y+22,b,{anchor:"end",weight:600});FPV[b].forEach(function(f,i){var on=sel&&sel[0]===b&&sel[1]===i;s+='<rect data-b="'+b+'" data-i="'+i+'" x="'+X(f-9)+'" y="'+y+'" width="'+(X(f+9)-X(f-9))+'" height="34" rx="6" fill="'+(on?C.red:C.amber)+'" opacity="'+(on?.9:.45)+'" style="cursor:pointer"/>'+U.txt(X(f),y+22,b+(i+1),{anchor:"middle",size:11});});});
  sv.innerHTML=s;if(sel){var f=FPV[sel[0]][sel[1]],best=null;Object.keys(FPV).forEach(function(b){if(b===sel[0])return;FPV[b].forEach(function(g,i){var d=Math.abs(g-f);if(!best||d<best[0])best=[d,b+(i+1),g];});});U.emit("fpvch",{sel:sel[0]+(sel[1]+1),f:f,near:best[0]});c.set("f",sel[0]+(sel[1]+1)+" = "+f+" MHz");c.set("n",best[1]+" ("+best[2]+" MHz, Δ "+best[0]+" MHz)",best[0]<20?"var(--bad)":"var(--ok)");}}
 sv.addEventListener("click",function(ev){var t=ev.target;if(!t.getAttribute||!t.getAttribute("data-b"))return;sel=[t.getAttribute("data-b"),+t.getAttribute("data-i")];draw();});
 draw();};

/* 33. antenna calculator */
L.antcalc=function(el){U.lab(el,"Lab: the antenna length calculator");
 var k=U.controls(el,[{id:"f",label:"Frequency",min:0,max:100,value:56,fmt:function(v){return U.fmtHz(logMap(v,1e6,6e9));}},{id:"vf",label:"Velocity factor (the wire)",min:0.66,max:1,step:0.01,value:0.95,fmt:function(v){return v.toFixed(2);}}],draw);
 var out=U.el("div",null,null,el);
 function draw(){var f=logMap(k.v("f"),1e6,6e9),lam=3e8/f,vf=k.v("vf");U.emit("antcalc",{fm:f/1e6});var L2=function(x){return U.fmtLen(x);};
  var rows=[["Wavelength λ (in air)",L2(lam)],["λ/2 dipole — total length",L2(lam/2*vf)],["Dipole — each arm",L2(lam/4*vf)],["λ/4 vertical (whip)",L2(lam/4*vf)],["λ/4 radial ground wires",L2(lam/4*vf)],["5/8 λ vertical",L2(lam*5/8*vf)],["Yagi: driven element ~0.47λ",L2(0.47*lam)],["Yagi: reflector ~0.5λ / director ~0.43λ",L2(0.5*lam)+" / "+L2(0.43*lam)],["Axial helical: turn circumference ≈ λ, spacing ≈ 0.25λ",L2(lam)+" / "+L2(0.25*lam)],["A patch on FR4 (εr≈4.4): side ≈ λ/(2√εr)",L2(lam/(2*Math.sqrt(4.4)))]];
  out.innerHTML='<table class="t"><tbody>'+rows.map(function(r){return '<tr><td>'+r[0]+'</td><td style="direction:ltr;text-align:left;font-weight:700">'+r[1]+'</td></tr>';}).join("")+'</tbody></table><div class="cap">Approximate starting values; final tuning is done by measuring the SWR and trimming the length gradually.</div>';}
 draw();};
})();
