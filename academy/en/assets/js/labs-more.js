(function(){
"use strict";
var L=window.LABS,C=U.C,R=Math.random;
function logMap(v,a,b){return Math.pow(10,U.log10(a)+v/100*(U.log10(b)-U.log10(a)));}

/* 34. SDR chooser */
var SDRS=[["RTL-SDR Blog V4",0.5,1766,2.4,8,false,1,"~40$","The cheapest and best to start with; HF built into the V4"],["Airspy Mini",24,1700,6,12,false,1,"~120$","Clean and sensitive for VHF/UHF"],["Airspy R2",24,1700,10,12,false,1,"~200$","10 MHz bandwidth and better dynamic range"],["SDRplay RSPdx",0.001,2000,10,14,false,1,"~250$","Excellent from HF up to 2 GHz"],
 ["HackRF One",1,6000,20,8,true,1,"~350$","Covers up to 6 GHz and transmits (half duplex); modest dynamic range"],["ADALM-Pluto",325,3800,20,12,true,1,"~230$","Transmits and receives at once; range can be extended in software to 70–6000 MHz"],["bladeRF 2.0 micro",47,6000,56,12,true,2,"~500$+","56 MHz bandwidth, two channels, FPGA"],["USRP B210",70,6000,56,12,true,2,"~2000$+","Professional, two synchronized channels"],["KrakenSDR",24,1766,2.4,8,false,5,"~550$","5 synchronized channels for direction finding"]];
L.sdrpick=function(el){U.lab(el,"Lab: choose the right SDR");
 var k=U.controls(el,[{id:"f",label:"Highest frequency you need",min:0,max:100,value:60,fmt:function(v){return U.fmtHz(logMap(v,3e7,6e9));}},{id:"bw",label:"Required instantaneous bandwidth",min:1,max:56,value:5,fmt:function(v){return v+" MHz";}}],draw);
 var ch=U.checks(el,[{id:"tx",label:"I need to transmit (lab/testing only)",value:0},{id:"hf",label:"I need HF (below 30 MHz)",value:0},{id:"df",label:"I need direction finding (several channels)",value:0}],draw);var out=U.el("div","tablewrap",null,el);
 function draw(){var f=logMap(k.v("f"),3e7,6e9)/1e6,bw=k.v("bw"),tx=ch.v("tx"),hf=ch.v("hf"),df=ch.v("df"),ok=SDRS.filter(function(s){return s[2]>=f&&s[3]>=bw&&(!tx||s[5])&&(!hf||s[1]<=3)&&(!df||s[6]>=2);});
  U.emit("sdrpick",{n:ok.length,f:f,bw:bw});out.innerHTML=ok.length?'<table class="t"><thead><tr><th>Device</th><th>Range</th><th>Bandwidth</th><th>Bits</th><th>TX</th><th>Approx.</th><th>Note</th></tr></thead><tbody>'+ok.map(function(s){return '<tr><td><bdi>'+s[0]+'</bdi></td><td><bdi>'+(s[1]<1?(s[1]*1000)+" kHz":s[1]+" MHz")+" – "+(s[2]>=1000?(s[2]/1000)+" GHz":s[2]+" MHz")+'</bdi></td><td><bdi>'+s[3]+' MHz</bdi></td><td>'+s[4]+'</td><td>'+(s[5]?"Yes":"No")+'</td><td><bdi>'+s[7]+'</bdi></td><td>'+s[8]+'</td></tr>';}).join("")+'</tbody></table>':'<div class="note" style="color:var(--bad)">No device in the list meets all the requirements at once; relax one of them.</div>';}
 draw();};

/* 35. measurement cursors */
var REC={dmr:{n:"DMR recording",dt:2,span:50,unit:"kHz",gen:function(t,x){return (Math.floor(t/30)%2===0&&t>40&&t<330&&Math.abs(x-300)<75)?0.85:0;}},pocsag:{n:"Pager recording",dt:10,span:50,unit:"kHz",gen:function(t,x){return (t>300&&t<2200&&(Math.abs(x-246)<8||Math.abs(x-354)<8))?0.85*(R()<0.7?1:0):0;}},
 pulse:{n:"Unknown pulse",dt:0.5,span:4,unit:"MHz",gen:function(t,x){return ((t%37)<2.5&&Math.abs(x-300)<130)?0.85:0;}}};
L.measure=function(el){U.lab(el,"Lab: measure with cursors like in Inspectrum");var cur="dmr";
 var sg=U.seg(el,Object.keys(REC).map(function(k){return [k,REC[k].n];}),"dmr",function(v){cur=v;render();},"rec");
 var c=U.cards(el,[["dt","Time difference between the two horizontal cursors"],["df","Frequency difference between the two vertical cursors"],["r","The corresponding rate 1/Δt"]]);U.el("div","cap","Drag the colored lines with the mouse or your finger",el);
 var wrap=U.el("div",null,null,el);wrap.style.position="relative";var cv=U.canvas(wrap,600,300);var sv=U.svg(wrap,600,300);sv.parentNode.style.cssText="position:absolute;inset:0";sv.style.touchAction="none";
 var cur2={x1:225,x2:375,y1:60,y2:120},drag=null;
 function render(){var r=REC[cur],x=cv.getContext("2d"),img=x.createImageData(600,300);for(var row=0;row<300;row++){var t=row*r.dt;for(var col=0;col<600;col++){var v=r.gen(t,col)+0.08+R()*0.08,cc=U.wfColor(v),i=4*(row*600+col);img.data[i]=cc[0];img.data[i+1]=cc[1];img.data[i+2]=cc[2];img.data[i+3]=255;}}x.putImageData(img,0,0);draw();}
 function draw(){var r=REC[cur],dt=Math.abs(cur2.y2-cur2.y1)*r.dt,df=Math.abs(cur2.x2-cur2.x1)/600*r.span;c.set("dt",dt.toFixed(1)+" ms");c.set("df",(r.unit==="MHz"?df.toFixed(2):df.toFixed(1))+" "+r.unit);c.set("r",dt>0?(1000/dt).toFixed(1)+" Hz":"—");U.emit("measure",{rec:cur,dt:dt,df:df});
  sv.innerHTML='<line x1="'+cur2.x1+'" y1="0" x2="'+cur2.x1+'" y2="300" stroke="#5cc8ff" stroke-width="2"/><line x1="'+cur2.x2+'" y1="0" x2="'+cur2.x2+'" y2="300" stroke="#5cc8ff" stroke-width="2"/><line x1="0" y1="'+cur2.y1+'" x2="600" y2="'+cur2.y1+'" stroke="#4ee39b" stroke-width="2"/><line x1="0" y1="'+cur2.y2+'" x2="600" y2="'+cur2.y2+'" stroke="#4ee39b" stroke-width="2"/>'+U.txt(4,14,"time ↓ (oldest at bottom)",{size:11,fill:"#fff"});}
 function pos(e){var b=sv.getBoundingClientRect();return [(e.clientX-b.left)/b.width*600,(e.clientY-b.top)/b.height*300];}
 sv.addEventListener("pointerdown",function(e){var p=pos(e),c0=[["x1",Math.abs(p[0]-cur2.x1)],["x2",Math.abs(p[0]-cur2.x2)],["y1",Math.abs(p[1]-cur2.y1)],["y2",Math.abs(p[1]-cur2.y2)]].sort(function(a,b){return a[1]-b[1];})[0];if(c0[1]<30){drag=c0[0];sv.setPointerCapture(e.pointerId);}});
 sv.addEventListener("pointermove",function(e){if(!drag)return;var p=pos(e);cur2[drag]=U.clamp(drag[0]==="x"?p[0]:p[1],0,drag[0]==="x"?600:300);draw();});
 sv.addEventListener("pointerup",function(){drag=null;});render();};

/* 36. radar */
L.radar=function(el){U.lab(el,"Lab: pulsed radar equations");
 var k=U.controls(el,[{id:"tau",label:"Pulse width",min:0.1,max:20,step:0.1,value:1,fmt:function(v){return v+" µs";}},{id:"prf",label:"Pulse repetition frequency (PRF)",min:0.3,max:20,step:0.1,value:1,fmt:function(v){return v+" kHz";}},{id:"pk",label:"Peak power",min:1,max:1000,value:100,fmt:function(v){return v+" kW";}}],draw);
 var c=U.cards(el,[["res","Range resolution c·τ/2"],["max","Maximum unambiguous range c/(2·PRF)"],["bw","Spectrum width ≈ 1/τ"],["avg","Average power"]]);var sv=U.svg(el,680,160);
 function draw(){var tau=k.v("tau"),prf=k.v("prf"),pk=k.v("pk"),res=150*tau,mx=150000/prf,duty=tau*1e-6*prf*1e3;c.set("res",res>=1000?(res/1000).toFixed(1)+" km":res.toFixed(0)+" m");c.set("max",(mx/1000).toFixed(0)+" km");c.set("bw",(1/tau).toFixed(2)+" MHz");c.set("avg",(pk*duty*1000).toFixed(0)+" W");U.emit("radar",{res:res,max:mx/1000,tau:tau,prf:prf});
  var win=3000,s='<line x1="40" y1="120" x2="660" y2="120" stroke="currentColor" stroke-opacity=".4"/>',T=1000/prf;for(var t=0;t<win;t+=T){var x=40+t/win*620,w=Math.max(1.5,tau/win*620);s+='<rect x="'+x+'" y="40" width="'+w+'" height="80" fill="'+C.amber+'"/>';if(t+T<win)s+='<path d="M'+(x+w)+' 112 L'+(40+(t+T)/win*620)+' 112" stroke="'+C.teal+'" stroke-dasharray="3 3"/>';}
  sv.innerHTML=s+U.txt(40,145,"0",{size:11})+U.txt(660,145,"3 ms → time",{anchor:"end",size:11})+U.txt(40,28,"orange: transmit pulses · green dashed: listening for echoes",{size:11});}
 draw();};

/* 37. orbits */
L.orbit=function(el){U.lab(el,"Lab: orbits");var MU=398600.4418,RE=6371,ang=0;
 var k=U.controls(el,[{id:"h",label:"Altitude",min:0,max:100,value:30,fmt:function(v){return Math.round(logMap(v,300,36000)).toLocaleString("en")+" km";}}],draw);
 var sg=U.el("div","seg",null,el);[["ISS ~420",420],["Meteor ~830",830],["Starlink ~550",550],["GPS ~20,200",20200],["Geostationary 35,786",35786]].forEach(function(p){var b=U.el("button",null,p[0],sg);b.onclick=function(){k.set("h",(U.log10(p[1])-U.log10(300))/(U.log10(36000)-U.log10(300))*100);draw();U.emit("orbit",{h:p[1]});};});
 var c=U.cards(el,[["T","Period"],["v","Speed"],["dop","Maximum Doppler at 1.7 GHz"],["fs","Path loss at zenith (1.7 GHz)"]]);var cv=U.canvas(el,680,300),x=cv.getContext("2d"),h=1000;
 function draw(){h=logMap(k.v("h"),300,36000);var a=RE+h,T=2*Math.PI*Math.sqrt(a*a*a/MU),v=Math.sqrt(MU/a);c.set("T",T>=3600?(T/3600).toFixed(2)+" h":(T/60).toFixed(0)+" min");c.set("v",v.toFixed(2)+" km/s");var vr=Math.max(0,v-0.465*Math.cos(0));c.set("dop",h>30000?"≈ 0":"± "+(v*0.9*1.7e9/3e5/1000).toFixed(0)+" kHz");c.set("fs",(20*U.log10(h)+20*U.log10(1700)+32.44).toFixed(1)+" dB");U.emit("orbit",{h:h,T:T});}
 U.anim(el,function(dt){var a=RE+h,T=2*Math.PI*Math.sqrt(a*a*a/MU);ang+=dt*2*Math.PI/(T/600);var dark=document.documentElement.dataset.theme==="dark";x.fillStyle=dark?"#0e1626":"#f6f8fc";x.fillRect(0,0,680,300);
  var sc=130/(RE+36000),cx=340,cy=150,re=Math.max(RE*sc,18),ro=re+h*sc*((RE*sc<18)?18/(RE*sc):1);x.fillStyle="#1f5fa8";x.beginPath();x.arc(cx,cy,re,0,7);x.fill();x.strokeStyle="rgba(255,176,46,.5)";x.setLineDash([4,4]);x.beginPath();x.arc(cx,cy,ro,0,7);x.stroke();x.setLineDash([]);
  x.fillStyle="#ffb02e";x.beginPath();x.arc(cx+ro*Math.cos(ang),cy-ro*Math.sin(ang),6,0,7);x.fill();x.fillStyle=dark?"#e8ecf5":"#141a2b";x.font="12px Plex Ar,Segoe UI,sans-serif";x.fillText("Earth (to scale with orbit)",10,290);});
 draw();};

/* 38. interference */
var INT={none:["No overlap","The noise floor is stable."],cw:["Continuous tone (CW)","A strong, steady thin line: a leaking oscillator, a harmonic from a nearby device, or tone interference."],wide:["Wideband noise","The whole floor rising: a nearby man-made noise source (motor, bad charger, lighting) or noise-type interference."],sweep:["A frequency sweep","A repeating slanted line sweeping the band: a sweeping interferer or a nearby FMCW radar."],pulse:["Pulses","Short, repeated wide flashes: radar, electrical sparking, or switching power supplies."],splatter:["Adjacent-channel leakage","A strong neighboring signal with wide shoulders: a saturated transmitter or a non-linear amplifier."]};
L.interference=function(el){U.lab(el,"Lab: identifying interference");var type="none",t=0;
 var sg=U.seg(el,Object.keys(INT).map(function(k){return [k,INT[k][0]];}),"none",function(v){type=v;},"type");
 var c=U.cards(el,[["fl","Floor rise above the baseline"],["h","Diagnosis"]]);var wf=new U.Waterfall(U.canvas(el,680,180));
 U.every(el,50,function(){t+=1;var a=[],rise=0,i;for(i=0;i<300;i++){var v=0.12+R()*0.06;if(Math.abs(i-150)<12)v=Math.max(v,0.6);
   if(type==="cw"&&Math.abs(i-90)<1.5)v=0.95;if(type==="wide"){v+=0.22;rise=8;}if(type==="sweep"&&Math.abs(i-(t*6)%300)<3)v=0.95;if(type==="pulse"&&t%25<2)v=Math.max(v,0.75);if(type==="splatter"){var d=Math.abs(i-220);if(d<14)v=0.98;else if(d<60)v=Math.max(v,0.75-d/90);}a.push(v);}
  wf.push(a);c.set("fl","+"+rise+" dB",rise?"var(--bad)":"var(--ok)");c.set("h",INT[type][1]);});};

/* 39. classifier */
var CLS=[["DMR",[12.5e3,0.5],C.amber],["TETRA",[25e3,1],C.purple],["LTE",[10e6,1],C.blue],["Wi-Fi",[20e6,0.15],C.teal],["Bluetooth",[1e6,0.6],C.red],["LoRa",[125e3,0.05],C.green],["FPV analog",[18e6,1],C.coral],["433 sensor",[30e3,0.02],C.gray]];
L.classifier=function(el){U.lab(el,"Lab: nearest-neighbor classifier");var pts=[];CLS.forEach(function(c){for(var i=0;i<14;i++)pts.push([U.log10(c[1][0])+U.randn()*0.12,U.clamp(c[1][1]+U.randn()*0.06,0,1),c]);});
 var k=U.controls(el,[{id:"bw",label:"Measured width",min:0,max:100,value:40,fmt:function(v){return U.fmtHz(logMap(v,5e3,4e7));}},{id:"du",label:"Transmit-time ratio",min:0,max:100,value:50,fmt:function(v){return v+" %";}}],draw);
 var c=U.cards(el,[["p","Classification"],["conf","Confidence (neighbor votes)"]]);var sv=U.svg(el,680,330);
 function draw(){var x=U.log10(logMap(k.v("bw"),5e3,4e7)),y=k.v("du")/100,X=function(v){return 50+(v-U.log10(5e3))/(U.log10(4e7)-U.log10(5e3))*600;},Y=function(v){return 290-v*270;};
  var d=pts.map(function(p){return [Math.hypot((p[0]-x)/1.0,(p[1]-y)*3),p];}).sort(function(a,b){return a[0]-b[0];}).slice(0,5),votes={};d.forEach(function(q){votes[q[1][2][0]]=(votes[q[1][2][0]]||0)+1;});var best=Object.keys(votes).sort(function(a,b){return votes[b]-votes[a];})[0];
  c.set("p",best);c.set("conf",votes[best]+" / 5",votes[best]>=4?"var(--ok)":"var(--warn)");U.emit("classifier",{p:best,v:votes[best]});
  var s='<rect x="50" y="20" width="600" height="270" fill="none" stroke="currentColor" stroke-opacity=".2"/>';pts.forEach(function(p){s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="4" fill="'+p[2][2]+'" opacity=".75"/>';});
  d.forEach(function(q){s+='<line x1="'+X(x)+'" y1="'+Y(y)+'" x2="'+X(q[1][0])+'" y2="'+Y(q[1][1])+'" stroke="currentColor" stroke-opacity=".5"/>';});s+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="9" fill="none" stroke="currentColor" stroke-width="3"/>';
  [1e4,1e5,1e6,1e7].forEach(function(f){s+=U.txt(X(U.log10(f)),308,U.fmtHz(f),{anchor:"middle",size:11});});s+=U.txt(46,26,"100% on",{anchor:"end",size:11})+U.txt(46,292,"0%",{anchor:"end",size:11})+U.txt(350,326,"bandwidth (log) →",{anchor:"middle",size:11});sv.innerHTML=s;}
 U.el("div","legend",CLS.map(function(c){return '<span style="color:'+c[2]+'">●</span> '+c[0];}).join(" · "),el);draw();};

/* 40. case studies */
var CASES={
 c1:{n:"A strange signal on 2.4 GHz",steps:[
  ["A wide block suddenly appeared on 2.44 GHz that was not in the baseline. What do you do first?",[["Measure its width and its timing rhythm",1,"Correct: characteristics first, before any conclusion."],["Announce immediately that it is a drone",0,"Too hasty: Wi‑Fi lives on the same band."],["Ignore it",0,"It might matter; measuring costs nothing."]]],
  ["Width ~20 MHz, flat shape, regular bursts going on for 10 minutes, together with narrow dots hopping across the band. What does it look like?",[["Ordinary Wi‑Fi",0,"Wi‑Fi bursts are random with a beacon every 102.4 ms, and they come with no regular hopping."],["Digital drone video with a control link",1,"Correct: regular OFDM + narrow FHSS = the typical combination."],["Bluetooth",0,"Bluetooth is only dots, with no wide block."]]],
  ["How do you confirm it further?",[["Look for 10 MHz bursts repeating every ~600 ms (DroneID) and find the direction",1,"Excellent: extra evidence + direction finding from two or more stations."],["Turn the gain all the way up",0,"You will saturate the receiver and create fake signals."],["Wait until it disappears",0,"You will miss the chance to locate it."]]]]},
 c2:{n:"Interference on the handheld-radio channel",steps:[
  ["Users complain of noise on a 450 MHz channel. On the waterfall the floor is 10 dB higher over a wide span. What is the first possibility?",[["A nearby wideband noise source",1,"Correct: a wide floor rise is the sign of man-made noise or noise-type interference."],["Another DMR radio",0,"DMR is a 12.5 kHz block; it does not raise a wide floor."],["A software problem",0,"The waterfall says otherwise."]]],
  ["The noise appears every day from 8 am to 4 pm only. What does that tell you?",[["It is tied to human activity: a device that runs during working hours",1,"Exactly: the time pattern reveals the source."],["An atmospheric phenomenon",0,"Weather does not follow working hours."],["A satellite",0,"Satellites do not follow working hours."]]],
  ["How do you find the source?",[["A directional antenna and an attenuator, walk toward the strongest reading, then check devices by switching them off one at a time",1,"Correct: approach in the field, then isolate."],["Just change the channel frequency",0,"A temporary fix that does not find the source."],["Increase the radios' power",0,"It will not solve the problem for every receiver."]]]]},
 c3:{n:"A repeating pulse on 433 MHz",steps:[
  ["Dots on a single line on 433.92 MHz every 48 seconds exactly. What is it most likely?",[["A wireless sensor (weather/temperature)",1,"Correct: precise periodicity is the sign of an automatic device."],["A gate remote",0,"A remote does not transmit regularly, only when pressed."],["DMR",0,"Unrelated to the shape or the band."]]],
  ["How do you read its content?",[["Record it and decode the OOK with a tool like URH or rtl_433",1,"Correct: simple on/off keying is easy to decode."],["I need an encryption key",0,"Most of these sensors are not encrypted."],["Impossible",0,"It can be done, and it is one of the easiest signals."]]],
  ["The sensor sends temperature 23.4 and an ID number. Why does the ID matter to you?",[["To tell several sensors apart and track one specific device",1,"Correct: the identity ties the messages to one source."],["It doesn't matter",0,"It matters for separating devices."],["Because it is a password",0,"It is not a password, just an identifier."]]]]}};
L.case=function(el){U.lab(el,"Interactive case study");var id=el.dataset.case||"c1",cs=CASES[id],i=0,score=0;var box=U.el("div",null,null,el);
 function show(){if(i>=cs.steps.length){box.innerHTML='<div class="note" style="font-size:16px">🎉 Case complete: <b>'+cs.n+'</b> — '+score+' / '+cs.steps.length+' correct decisions on the first try.</div>';U.event("case",id);U.emit("case",{done:id});return;}
  var st=cs.steps[i],first=true;box.innerHTML='<div class="cap">Step'+(i+1)+' of'+cs.steps.length+'</div><p style="font-weight:600">'+st[0]+'</p>';var fb=U.el("div","note","",null);
  st[1].forEach(function(o){var b=U.el("button","qo",o[0],box);b.style.cssText="display:block;width:100%;text-align:right;margin:6px 0";b.onclick=function(){if(o[1]){b.classList.add("right");fb.innerHTML="✓ "+o[2];fb.style.color="var(--ok)";if(first)score++;var nx=U.el("button","btn primary","Next →",fb);nx.style.marginInlineStart="10px";nx.onclick=function(){i++;show();};}else{b.classList.add("wrong");fb.innerHTML="✗ "+o[2];fb.style.color="var(--bad)";first=false;}};});box.appendChild(fb);}
 U.el("div","labtitle",cs.n,null);el.querySelector(".labtitle").textContent="Case study:"+cs.n;show();};

/* journey page */
L.journey=function(el){var G=U.G,S=G.state(),root=document.body.dataset.root||"",li=G.level(S.xp),cur=G.levels[li][0],nx=G.levels[li+1]?G.levels[li+1]:null,pct=nx?Math.round((S.xp-cur)/(nx[0]-cur)*100):100;
 var done=G.chapters.filter(function(i){return S.done[i[0]];}).length;
 var h='<div class="hero" style="min-height:220px"><canvas></canvas><div class="in"><p style="margin:0;color:#ffd27a">Your current level</p><h1>'+G.levels[li][1]+'</h1><p>'+S.xp+' XP'+(nx?' —'+(nx[0]-S.xp)+' XP to reach "'+nx[1]+'»':' — you have reached the highest level!')+'</p><div class="xp" style="display:inline-flex;background:rgba(255,255,255,.08)"><span class="bar" style="width:220px"><i style="width:'+pct+'%"></i></span><span class="pts">'+pct+'%</span></div></div></div>';
 h+='<div class="stats"><div class="stat"><b>'+done+' / '+G.chapters.length+'</b><span>chapters completed across all tracks</span></div><div class="stat"><b>'+Object.keys(S.missions).length+'</b><span>missions completed</span></div><div class="stat"><b>'+Object.keys(S.badges).length+' / '+G.badges.length+'</b><span>badges</span></div><div class="stat"><b>🔥'+S.streak.count+'</b><span>days in a row</span></div><div class="stat"><b>'+(S.cmds||0)+'</b><span>terminal commands</span></div></div>';
 h+='<h2>Journey map</h2>';G.trackIds.forEach(function(t){var T=G.tracks[t],c=G.chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length;h+='<h3>'+T.ic+' '+T.name+' <small class="cap">'+d+' / '+c.length+'</small></h3>';
  T.nav.forEach(function(p){var its=p.items.filter(function(i){return G.isCh(i[0]);});if(!its.length)return;h+='<div class="cap" style="font-size:13px">'+p.part+'</div><div class="path">'+its.map(function(i){return '<a class="node'+(S.done[i[0]]?" done":"")+'" href="'+root+i[1]+'" title="'+i[2]+'">'+i[0].replace(/^[LMDN]0?/,"")+'</a>';}).join("")+'</div>';});});
 h+='<h2>Badges</h2><div class="badges">'+G.badges.map(function(b){return '<div class="badge'+(S.badges[b[0]]?" got":"")+'"><div class="ic">'+b[1]+'</div><b>'+b[2]+'</b><small>'+b[3]+'</small></div>';}).join("")+'</div>';
 h+='<h2>Levels</h2><div class="path">'+G.levels.map(function(l,i){return '<span class="chip'+(i<=li?" sig":"")+'">'+l[1]+' · <bdi>'+l[0]+' XP</bdi></span>';}).join("")+'</div>';
 h+='<h2>Transfer your progress</h2><p>Progress is saved in this browser only. To move it to another device, copy the code and paste it there.</p><textarea id="jcode" style="width:100%;height:70px;direction:ltr;font-family:var(--mono);font-size:12px;background:var(--surface2);color:var(--text);border:1px solid var(--border2);border-radius:10px;padding:8px"></textarea><div class="seg"><button class="btn" id="jexp">Show my progress code</button><button class="btn" id="jcopy">Copy</button><button class="btn" id="jimp">Import from code</button></div><div class="note" id="jmsg"></div>';
 var fin=G.trackIds.filter(function(t){return G.chOf(t).every(function(i){return S.done[i[0]];});});
 h+='<h2>Completion certificates</h2>';if(fin.length){h+='<div class="seg noprint"><input id="jname" type="text" placeholder="Type your name" style="font:inherit;padding:6px 10px;border-radius:10px;border:1px solid var(--border2);background:var(--surface2);color:var(--text);min-height:40px"><select id="jtr" style="font:inherit;padding:6px 10px;border-radius:10px;border:1px solid var(--border2);background:var(--surface2);color:var(--text);min-height:40px">'+fin.map(function(t){return '<option value="'+t+'">'+G.tracks[t].name+'</option>';}).join("")+'</select><button class="btn primary" id="jprint">Print the certificate</button></div><div class="cert"><p>The Academy certifies that</p><h2 id="cname" style="font-size:34px">—</h2><p id="ctr"></p><p>at the level "'+G.levels[li][1]+'" and'+S.xp+' XP</p><p class="cap">'+new Date().toLocaleDateString("ar")+'</p></div>';}
 else h+='<p>Finish every chapter of any track to earn its certificate. Tracks:'+G.trackIds.map(function(t){var c=G.chOf(t);return G.tracks[t].name+' ('+c.filter(function(i){return S.done[i[0]];}).length+'/'+c.length+')';}).join(",")+'.</p>';
 el.innerHTML=h;heroWave(el.querySelector(".hero canvas"));
 var tc=el.querySelector("#jcode"),msg=el.querySelector("#jmsg");el.querySelector("#jexp").onclick=function(){tc.value=G.exportCode();};el.querySelector("#jcopy").onclick=function(){tc.value=tc.value||G.exportCode();try{navigator.clipboard.writeText(tc.value).then(function(){msg.textContent="Copied ✓";},function(){tc.select();msg.textContent="Select it and copy it manually";});}catch(e){tc.select();}};
 el.querySelector("#jimp").onclick=function(){if(G.importCode(tc.value)){msg.textContent="Imported ✓ — reload the page";msg.style.color="var(--ok)";}else{msg.textContent="Invalid code";msg.style.color="var(--bad)";}};
 var nm=el.querySelector("#jname");if(nm){var sel=el.querySelector("#jtr"),upd=function(){el.querySelector("#cname").textContent=nm.value||"—";var t=sel.value,c=G.chOf(t);el.querySelector("#ctr").textContent="has completed every chapter of the track \""+G.tracks[t].name+"» ("+c.length+" chapters) and their interactive labs";};nm.oninput=upd;sel.onchange=upd;upd();el.querySelector("#jprint").onclick=function(){try{window.print();}catch(e){}};}};

/* portal & track homes */
L.portal=function(el){var G=U.G,S=G.state(),root=document.body.dataset.root||"",h="";
 if(S.last&&S.last.href)h+='<a class="continue" href="'+root+S.last.href+'"><span style="font-size:28px">▶</span><span><small class="cap">Continue where you left off</small><br><b></b></span></a>';
 h+='<h2>Tracks</h2><div class="tcards">'+G.trackIds.map(function(t){var T=G.tracks[t],c=G.chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length;return '<a class="tcard" href="'+root+T.home+'"><span class="ic">'+T.ic+'</span><h3>'+T.name+'</h3><p>'+T.desc+'</p><small>'+c.length+' chapters · completed'+d+'</small><span class="pg"><i style="width:'+Math.round(d/c.length*100)+'%"></i></span></a>';}).join("")+'</div>';
 el.innerHTML=h;var b=el.querySelector(".continue b");if(b)b.textContent=S.last.t;};
L.trackhome=function(el){var G=U.G,S=G.state(),root=document.body.dataset.root||"",t=el.dataset.track,T=G.tracks[t],c=G.chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length,next=c.filter(function(i){return !S.done[i[0]];})[0];
 var h='<div class="stats"><div class="stat"><b>'+d+' / '+c.length+'</b><span>chapters completed</span></div><div class="stat"><b>'+Math.round(d/c.length*100)+'%</b><span>of the track</span></div></div>';
 if(next&&d)h+='<a class="continue" href="'+root+next[1]+'"><span style="font-size:28px">▶</span><span><small class="cap">Next chapter</small><br><b>'+next[2]+'</b></span></a>';
 h+='<h2>Chapters</h2>';T.nav.forEach(function(p){var its=p.items.filter(function(i){return G.isCh(i[0]);});if(!its.length)return;h+='<div class="cap" style="font-size:14px;margin-top:10px">'+p.part+'</div><div class="path">'+its.map(function(i){return '<a class="node'+(S.done[i[0]]?" done":"")+'" href="'+root+i[1]+'" title="'+i[2]+'">'+i[0].replace(/^[LMDN]0?/,"")+'</a>';}).join("")+'</div><ul class="cap" style="margin-top:4px">'+its.map(function(i){return '<li><a href="'+root+i[1]+'">'+i[2]+'</a>'+(S.done[i[0]]?' ✓':'')+'</li>';}).join("")+'</ul>';});
 el.innerHTML=h;};

/* animated hero waterfall */
function heroWave(cv){if(!cv)return;var r=cv.getBoundingClientRect();cv.width=Math.max(300,Math.round(r.width/2));cv.height=Math.max(150,Math.round(r.height/2));var wf=new U.Waterfall(cv),t=0,W=cv.width;
 var tick=function(){t++;var a=[];for(var i=0;i<W;i++){var x=i/W,v=0.06+R()*0.06;v+=0.7*Math.exp(-Math.pow((x-0.25)/0.03,2));if(Math.floor(t/6)%2)v+=0.55*Math.exp(-Math.pow((x-0.55)/0.012,2));v+=0.4*Math.exp(-Math.pow((x-((t*0.004)%1))/0.004,2));if(x>0.72&&x<0.86)v+=0.32;if(R()<0.004)v+=0.6;a.push(Math.min(1,v));}wf.push(a);};
 for(var k=0;k<cv.height;k++)tick();if(!matchMedia("(prefers-reduced-motion: reduce)").matches)U.every(cv,60,tick);}
L.hero=function(el){heroWave(el.querySelector("canvas"));};

/* review flashcards */
L.review=function(el){U.lab(el,"Review cards");var G=U.G,deck=Object.keys(G.gloss).map(function(k){return [k,G.gloss[k]];}).concat([["+3 dB","Double the power"],["+10 dB","Ten times the power"],["−174 dBm/Hz","Thermal noise per hertz at room temperature"],["λ = c / f","Wavelength = speed of light ÷ frequency"],["B ≈ Rs × (1+α)","Digital signal width from the symbol rate"],["C = B log2(1+SNR)","Shannon's limit for maximum capacity"],["1090 MHz","ADS-B from aircraft"],["2402 / 2426 / 2480","BLE advertising channels"],["102.4 ms","Wi‑Fi beacon interval"],["30 ms","DMR time slot"],["25 kHz continuous","TETRA base station"],["R1 = 5658 MHz","First Raceband channel for FPV"]]);
 deck.sort(function(){return R()-.5;});var i=0,known=0,seen=0;var card=U.el("div","flip",'<div class="inn"><div class="f"></div><div class="b"></div></div>',el);var bar=U.el("div","seg",null,el);bar.style.justifyContent="center";
 var no=U.el("button","btn","Didn't know it ↺",bar),yes=U.el("button","btn primary","Knew it ✓",bar);var st=U.el("div","note","",el);st.style.textAlign="center";
 function show(){var c=deck[i%deck.length];card.classList.remove("on");card.querySelector(".f").innerHTML="<bdi>"+c[0]+"</bdi>";card.querySelector(".b").textContent=c[1];st.textContent="Tap the card to flip it · known"+known+" of"+seen;}
 card.onclick=function(){card.classList.toggle("on");};yes.onclick=function(){known++;seen++;U.event("cards",1);i++;show();};no.onclick=function(){seen++;deck.push(deck[i%deck.length]);i++;show();};show();};
})();
