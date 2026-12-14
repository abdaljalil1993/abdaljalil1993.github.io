(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function num(v,d){return (Math.round(v*Math.pow(10,d||0))/Math.pow(10,d||0)).toString();}

/* ===================== logic-analyzer / scope ===================== */
L.scope=function(el){U.lab(el,"The oscilloscope: see what's happening on the wires");var mode="pwm";
 U.seg(el,[["pwm","PWM (brightness and speed)"],["servo","The servo pulse"],["uart","UART (one character)"],["i2c","I2C (reading a sensor)"],["bounce","Button bounce"]],mode,function(v){mode=v;build();},"mode");
 var ctl=U.el("div",null,null,el),cv=U.canvas(el,860,260),note=U.el("div","box idea",null,el),st={duty:30,freq:1000,angle:90,ch:"A",baud:9600,addr:0x76,deb:0};
 function build(){ctl.innerHTML="";
  if(mode==="pwm"){var c1=U.controls(ctl,[{id:"duty",label:"Duty cycle",min:0,max:100,value:st.duty,fmt:function(v){return v+"%";}},{id:"freq",label:"Frequency",min:100,max:20000,step:100,value:st.freq,fmt:function(v){return v>=1000?(v/1000)+" kHz":v+" Hz";}}],function(){st.duty=c1.v("duty");st.freq=c1.v("freq");draw();});}
  if(mode==="servo"){var c2=U.controls(ctl,[{id:"a",label:"Angle",min:0,max:180,value:st.angle,fmt:function(v){return v+"°";}}],function(){st.angle=c2.v("a");draw();});}
  if(mode==="uart"){var r=U.el("div","seg",null,ctl);U.el("span",null,"Character:",r);var i=document.createElement("input");i.maxLength=1;i.value=st.ch;i.dir="ltr";i.style.cssText="width:60px;font:inherit;font-family:var(--mono);text-align:center;padding:6px;border-radius:10px;border:1px solid var(--border2);background:var(--surface2);color:var(--text)";i.oninput=function(){st.ch=i.value||" ";draw();};r.appendChild(i);U.seg(r,[["9600","9600"],["115200","115200"]],String(st.baud),function(v){st.baud=+v;draw();},"baud");}
  if(mode==="i2c")U.seg(ctl,[["118","BME280 (0x76)"],["39","LCD (0x27)"],["104","RTC (0x68)"],["35","BH1750 (0x23)"]],String(st.addr),function(v){st.addr=+v;draw();},"addr");
  if(mode==="bounce")U.seg(ctl,[["0","No handling"],["1","With a 20 ms delay"],["2","With a 100nF capacitor"]],String(st.deb),function(v){st.deb=+v;draw();},"deb");
  draw();}
 function trace(ctx,y0,h,bits,x0,w,col,label){ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();var n=bits.length;for(var i=0;i<n;i++){var x=x0+i/n*w,x2=x0+(i+1)/n*w,y=y0+(bits[i]?0:h);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);ctx.lineTo(x2,y);}ctx.stroke();ctx.fillStyle="#94a3b8";ctx.font="12px sans-serif";ctx.textAlign="right";ctx.fillText(label,x0-8,y0+h/2+4);}
 function draw(){var ctx=cv.getContext("2d"),W=cv.width,H=cv.height;ctx.direction="ltr";ctx.fillStyle="#0b1220";ctx.fillRect(0,0,W,H);ctx.strokeStyle="rgba(148,163,184,.12)";for(var gx=0;gx<W;gx+=43){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,H);ctx.stroke();}
  var txt="",x0=70,w=W-90;ctx.textAlign="left";
  if(mode==="pwm"){var per=4,bits=[];for(var i=0;i<per*100;i++)bits.push((i%100)<st.duty?1:0);trace(ctx,40,80,bits,x0,w,"#fbbf24","GPIO");
   var avg=st.duty/100*3.3;ctx.strokeStyle="#34d399";ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(x0,120-avg/3.3*80);ctx.lineTo(x0+w,120-avg/3.3*80);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#34d399";ctx.fillText("Average ≈"+num(avg,2)+" V",x0+w-140,112-avg/3.3*80);
   ctx.fillStyle="#e2e8f0";ctx.fillRect(x0,170,w*st.duty/100,24);ctx.strokeStyle="#475569";ctx.strokeRect(x0,170,w,24);ctx.fillStyle="#0b1220";ctx.fillText("LED brightness / motor speed",x0+8,187);
   txt="The pin doesn't give \"half a voltage\". It flips quickly between 0 and 3.3V, and the fraction of on-time is what the LED or motor sees as the average. The frequency is"+(st.freq>=1000?st.freq/1000+" kHz":st.freq+" Hz")+": the period is"+num(1e6/st.freq,0)+" µs. Below ~100 Hz the LED flickers, and above 20 kHz you can't hear the motor whine.";}
  if(mode==="servo"){var pw=1+st.angle/180,bits2=[];for(var j=0;j<400;j++)bits2.push((j%200)<pw*10?1:0);trace(ctx,40,80,bits2,x0,w,"#a78bfa","SIG");ctx.fillStyle="#e2e8f0";ctx.fillText("A pulse of"+num(pw,2)+" ms every 20 ms",x0,150);
   var cx=W/2,cy=230;ctx.strokeStyle="#475569";ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,60,Math.PI,0);ctx.stroke();var a=Math.PI-st.angle/180*Math.PI;ctx.strokeStyle="#a78bfa";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*55,cy-Math.sin(a)*55);ctx.stroke();
   txt="The servo doesn't read the duty cycle but the pulse length: 1 ms = 0°, 1.5 ms = 90°, and 2 ms = 180°, repeated 50 times a second.";}
  if(mode==="uart"){var c=st.ch.charCodeAt(0)&255,b=[1,1,0];for(var k=0;k<8;k++)b.push((c>>k)&1);b.push(1,1,1);var bb=[];b.forEach(function(x){for(var r=0;r<8;r++)bb.push(x);});trace(ctx,50,80,bb,x0,w,"#22d3ee","TX");
   var cw=w/b.length;ctx.font="11px monospace";ctx.textAlign="center";b.forEach(function(x,i){var lab=i===2?"Start":i>=3&&i<11?"b"+(i-3):i===11?"Stop":"";ctx.fillStyle=i===2||i===11?"#fbbf24":"#94a3b8";ctx.fillText(lab,x0+cw*i+cw/2,160);if(i>=3&&i<11){ctx.fillStyle="#e2e8f0";ctx.fillText(String(x),x0+cw*i+cw/2,40);}});ctx.textAlign="left";
   ctx.font="13px sans-serif";ctx.fillStyle="#e2e8f0";ctx.fillText("'"+st.ch+"' = "+c+" = 0x"+c.toString(16).toUpperCase()+" = "+c.toString(2).padStart(8,"0"),x0,210);
   txt="The wire idles HIGH. A LOW start bit alerts the receiver, then 8 bits from least to most significant, then a stop bit. Each bit lasts"+num(1e6/st.baud,1)+" µs at"+st.baud+". That's why both sides must agree on the same speed, or strange symbols appear.";}
  if(mode==="i2c"){var ad=st.addr,seq=[["S",null]];for(var q=6;q>=0;q--)seq.push([String((ad>>q)&1),(ad>>q)&1]);seq.push(["R",1],["ACK",0]);var dat=0xA5;for(var q2=7;q2>=0;q2--)seq.push([String((dat>>q2)&1),(dat>>q2)&1]);seq.push(["NACK",1],["P",null]);
   var n=seq.length,sw=w/n,sda=[],scl=[];seq.forEach(function(s,i){for(var r=0;r<10;r++){scl.push(s[1]===null?1:(r>=3&&r<8?1:0));sda.push(s[0]==="S"?(r<5?1:0):s[0]==="P"?(r<5?0:1):s[1]);}});
   trace(ctx,30,60,scl,x0,w,"#f472b6","SCL");trace(ctx,130,60,sda,x0,w,"#22d3ee","SDA");ctx.font="10px monospace";ctx.textAlign="center";seq.forEach(function(s,i){ctx.fillStyle=s[0].length>1||s[0]==="S"||s[0]==="P"?"#fbbf24":"#94a3b8";ctx.fillText(s[0],x0+sw*i+sw/2,215);});ctx.textAlign="left";
   ctx.font="13px sans-serif";ctx.fillStyle="#e2e8f0";ctx.fillText("Address 0x"+ad.toString(16)+" → byte 0xA5",x0,245);
   txt="Two wires for dozens of devices: the SCL clock is generated by the microcontroller, and the data is SDA. The start S: SDA falls while the clock is high. Then the device address (7 bits), and only the device with that address answers with an ACK. That's why every sensor has an address, and an address must not repeat on the same two wires.";}
  if(mode==="bounce"){var raw=[];for(var z=0;z<200;z++){var t=z;raw.push(t<40?1:t<70?(st.deb===2?(t<46?1:0):(Math.sin(t*1.7)+Math.cos(t*.9)>0.2?1:0)):0);}
   trace(ctx,40,70,raw,x0,w,"#fbbf24","The button");var cnt=0;for(var y=1;y<raw.length;y++)if(raw[y-1]===1&&raw[y]===0)cnt++;var seen=st.deb===0?cnt:1;
   var out=[];for(var m=0;m<200;m++)out.push(m<(st.deb===1?90:st.deb===2?46:40)?0:1);trace(ctx,150,60,out.map(function(x){return x;}),x0,w,"#34d399","Counted");
   ctx.fillStyle=seen>1?"#f87171":"#34d399";ctx.font="15px sans-serif";ctx.fillText("One press → the program counted it"+seen+" "+(seen>1?"times ✗":"time ✓"),x0,245);
   txt="The metal contact bounces several times within a few milliseconds. Without handling, a single press is counted as several. The software fix: ignore changes for 20 ms after the first one. The hardware fix: a small capacitor smooths the signal.";}
  note.innerHTML="<p></p>";note.querySelector("p").textContent=txt;U.emit("scope",{mode:mode,duty:st.duty,angle:st.angle,deb:st.deb,ch:st.ch});}
 build();};

/* ===================== electronics calculators ===================== */
L.ecalc=function(el){U.lab(el,"Engineer's calculators");var mode="led";
 U.seg(el,[["led","LED resistor"],["div","The voltage divider"],["bat","Battery life"],["wire","Wire gauge"]],mode,function(v){mode=v;build();},"mode");
 var box=U.el("div",null,null,el),cards,svg;
 function build(){box.innerHTML="";var cfg={led:[{id:"vs",label:"Supply voltage",min:3.3,max:12,step:0.1,value:3.3,fmt:function(v){return v+" V";}},{id:"vf",label:"LED voltage (red 2, white/blue 3)",min:1.6,max:3.4,step:0.1,value:2,fmt:function(v){return v+" V";}},{id:"i",label:"Required current",min:2,max:30,value:10,fmt:function(v){return v+" mA";}}],
   div:[{id:"vin",label:"Input voltage",min:3,max:30,step:0.5,value:5,fmt:function(v){return v+" V";}},{id:"r1",label:"R1 (top)",min:1,max:100,value:10,fmt:function(v){return v+" kΩ";}},{id:"r2",label:"R2 (bottom)",min:1,max:100,value:20,fmt:function(v){return v+" kΩ";}}],
   bat:[{id:"cap",label:"Battery capacity",min:500,max:100000,step:500,value:2000,fmt:function(v){return v>=1000?(v/1000)+" Ah":v+" mAh";}},{id:"act",label:"Active current",min:1,max:2000,value:80,fmt:function(v){return v+" mA";}},{id:"sleep",label:"Deep-sleep current",min:0.01,max:20,step:0.01,value:0.02,fmt:function(v){return v+" mA";}},{id:"on",label:"Fraction of on-time",min:0.1,max:100,step:0.1,value:2,fmt:function(v){return v+"%";}}],
   wire:[{id:"a",label:"Current",min:0.5,max:40,step:0.5,value:5,fmt:function(v){return v+" A";}},{id:"len",label:"Wire length (one way)",min:0.5,max:50,step:0.5,value:5,fmt:function(v){return v+" m";}},{id:"v",label:"Voltage",min:5,max:48,value:12,fmt:function(v){return v+" V";}}]}[mode];
  var c=U.controls(box,cfg,function(){calc();});cards=U.cards(box,[["a",""],["b",""],["c",""]]);svg=U.svg(box,640,120);var nt=U.el("div","note","",box);calc();
  function calc(){var g='';if(mode==="led"){var r=(c.v("vs")-c.v("vf"))/(c.v("i")/1000),E=[10,12,15,18,22,27,33,39,47,56,68,82],dec=Math.pow(10,Math.floor(Math.log10(Math.max(r,1)))),std=E.map(function(x){return x*dec/10;}).concat(E.map(function(x){return x*dec;})).filter(function(x){return x>=r;})[0]||r,p=Math.pow(c.v("i")/1000,2)*std;
    cards.set("a",r>0?num(r,0)+" Ω":"—");cards.set("b","Standard value:"+num(std,0)+" Ω");cards.set("c","Power"+num(p*1000,0)+" mW",p>0.2?"var(--bad)":"");nt.textContent=r<=0?"The supply voltage is below the LED's voltage: it won't light.":"R = (supply voltage − LED voltage) ÷ current. Choose the next higher standard value so the current doesn't increase. ESP32 pins tolerate about 20 mA per pin.";
    g='<rect x="40" y="45" width="60" height="30" rx="6" fill="#ef4444" fill-opacity=".25" stroke="#ef4444"/>'+U.txt(70,65,c.v("vs")+"V",{size:12,anchor:"middle"})+'<path d="M100 60 H180 l10 -12 l12 24 l12 -24 l12 24 l12 -24 l12 24 l10 -12 H360" fill="none" stroke="currentColor" stroke-width="2"/>'+U.txt(240,40,num(std,0)+" Ω",{size:12,anchor:"middle"})+'<polygon points="380,45 380,75 410,60" fill="#fbbf24"/><line x1="410" y1="45" x2="410" y2="75" stroke="currentColor" stroke-width="2"/><path d="M410 60 H520" stroke="currentColor" stroke-width="2"/>'+U.txt(540,65,"GND",{size:12});}
   if(mode==="div"){var vo=c.v("vin")*c.v("r2")/(c.v("r1")+c.v("r2")),ia=c.v("vin")/(c.v("r1")+c.v("r2"));cards.set("a","Output"+num(vo,2)+" V",vo>3.3?"var(--bad)":"var(--ok)");cards.set("b","Current"+num(ia,3)+" mA");cards.set("c",vo>3.3?"✗ Exceeds 3.3V":"✓ Safe for an ESP32 pin");
    nt.textContent="Output = input × R2 ÷ (R1 + R2). A common example: 5V from the distance sensor → R1 = 10kΩ and R2 = 20kΩ → 3.33V. Use large resistors (kilohms) so they don't draw current.";
    g='<path d="M60 20 V100" stroke="currentColor"/>'+U.txt(70,24,"Vin "+c.v("vin")+"V",{size:12})+'<rect x="200" y="20" width="80" height="22" fill="none" stroke="currentColor"/>'+U.txt(240,35,"R1 "+c.v("r1")+"k",{size:11,anchor:"middle"})+'<path d="M60 31 H200 M280 31 H320 V60"/><circle cx="320" cy="60" r="4" fill="#34d399"/>'+U.txt(330,64,"Vout = "+num(vo,2)+" V",{size:13,fill:vo>3.3?"#f87171":"#34d399"})+'<rect x="310" y="70" width="20" height="40" fill="none" stroke="currentColor"/>'+U.txt(340,95,"R2 "+c.v("r2")+"k",{size:11});}
   if(mode==="bat"){var avg=c.v("act")*c.v("on")/100+c.v("sleep")*(1-c.v("on")/100),h=c.v("cap")*0.8/avg;cards.set("a","Average consumption"+num(avg,2)+" mA");cards.set("b",h>48?num(h/24,1)+" days":num(h,1)+" hours");cards.set("c","Without sleep:"+num(c.v("cap")*0.8/c.v("act"),1)+" hours");
    nt.textContent="We calculate on 80% of the capacity (don't drain the battery completely). The secret is deep sleep: an ESP32 draws ~80 mA awake with Wi‑Fi, and ~0.01 mA asleep. A sensor that wakes for a minute every hour lives for months.";var pc=Math.min(1,c.v("on")/100);g='<rect x="40" y="40" width="560" height="40" rx="6" fill="#1f2937"/><rect x="40" y="40" width="'+(560*pc)+'" height="40" rx="6" fill="#f59e0b"/>'+U.txt(320,65,"Awake"+c.v("on")+"% · asleep"+num(100-c.v("on"),1)+"%",{size:12,anchor:"middle",fill:"#fff"});}
   if(mode==="wire"){var R=0.0172,need=c.v("a")*2*c.v("len")*R/(c.v("v")*0.03),sizes=[0.5,0.75,1,1.5,2.5,4,6,10,16,25],pick=sizes.filter(function(x){return x>=Math.max(need,c.v("a")/8);})[0]||35,drop=c.v("a")*2*c.v("len")*R/pick;
    cards.set("a","Cross-section:"+pick+" mm²");cards.set("b","Voltage drop"+num(drop,2)+" V");cards.set("c",num(drop/c.v("v")*100,1)+"% of the voltage",drop/c.v("v")>0.03?"var(--warn)":"var(--ok)");
    nt.textContent="A thin wire heats up and drops voltage, so the device receives a lower voltage and behaves strangely. The rule: a drop under 3%. And double the length (there and back). At 12V this matters a lot for distant antenna masts.";}
   svg.innerHTML=g;U.emit("ecalc",{mode:mode});}}
 build();};

/* ===================== interrupts vs polling ===================== */
L.interrupt=function(el){U.lab(el,"Lab: polling or interrupts?");var mode="poll",events=[],caught=0,missed=0,t=0,busy=300;
 U.seg(el,[["poll","Polling inside loop"],["isr","Interrupt"]],mode,function(v){mode=v;reset();},"m");
 var ct=U.controls(el,[{id:"busy",label:"Time loop is busy (e.g. reading a display, or a delay)",min:10,max:800,step:10,value:300,fmt:function(v){return v+" ms";}}],function(){busy=ct.v("busy");});
 var cv=U.canvas(el,860,170),row=U.el("div","seg",null,el),fire=U.el("button","btn primary","⚡ A fast pulse (e.g. from the anemometer)",row),cards=U.cards(el,[["c","Caught"],["m","Lost"]]),note=U.el("div","note","",el);fire.type="button";
 function reset(){events=[];caught=0;missed=0;note.textContent=mode==="poll"?"The program checks the pin once per loop. If the pulse arrives and ends while it's busy, it never sees it.":"The interrupt cuts into whatever the microcontroller is doing immediately to run a very short function (a counter, say), then it goes back to its work. No pulse is lost.";upd();}
 fire.onclick=function(){var ph=(t%busy)/busy,ok=mode==="isr"||ph>0.9;events.push({t:t,ok:ok});if(ok)caught++;else missed++;upd();U.emit("interrupt",{mode:mode,caught:caught,missed:missed});};
 function upd(){cards.set("c",String(caught),"var(--ok)");cards.set("m",String(missed),missed?"var(--bad)":"");}
 U.anim(el,function(){t+=16;var ctx=cv.getContext("2d"),W=cv.width,H=cv.height,span=3000,x0=t-span;ctx.direction="ltr";ctx.fillStyle="#0b1220";ctx.fillRect(0,0,W,H);
  for(var s=Math.floor(x0/busy)*busy;s<t;s+=busy){var a=(s-x0)/span*W,b=(s+busy*0.9-x0)/span*W;ctx.fillStyle="rgba(251,191,36,.18)";ctx.fillRect(a,30,b-a,40);ctx.fillStyle="rgba(52,211,153,.6)";ctx.fillRect(b,30,busy*0.1/span*W,40);}
  ctx.fillStyle="#94a3b8";ctx.font="12px sans-serif";ctx.fillText("loop(): yellow = busy, green = checking the pin",8,20);
  events.forEach(function(e){var x=(e.t-x0)/span*W;if(x<0)return;ctx.fillStyle=e.ok?"#34d399":"#f87171";ctx.fillRect(x-2,90,4,40);ctx.fillText(e.ok?"✓":"✗",x-4,150);});
  if(mode==="isr")events.forEach(function(e){var x=(e.t-x0)/span*W;if(x<0)return;ctx.strokeStyle="#a78bfa";ctx.beginPath();ctx.moveTo(x,90);ctx.lineTo(x,70);ctx.stroke();});});
 reset();};

/* ===================== PID control ===================== */
L.pid=function(el){U.lab(el,"The PID control lab: point the antenna precisely");var kp=2,ki=0,kd=0,target=120,ang=0,vel=0,integ=0,prevE=0,hist=[],wind=0,running=true,score=null,t0=0,settled=null;
 var ct=U.controls(el,[{id:"kp",label:"P, proportional: how strongly it responds to the error",min:0,max:10,step:0.1,value:2},{id:"ki",label:"I, integral: removes the remaining error",min:0,max:2,step:0.01,value:0},{id:"kd",label:"D, derivative: brakes the rush",min:0,max:5,step:0.05,value:0},{id:"wind",label:"Wind pushing the antenna (a constant load)",min:0,max:40,value:0}],function(){kp=ct.v("kp");ki=ct.v("ki");kd=ct.v("kd");wind=ct.v("wind");});
 var row=U.el("div","seg",null,el);U.el("span",null,"Target:",row);[30,120,250].forEach(function(a){var b=U.el("button","btn",a+"°",row);b.type="button";b.onclick=function(){target=a;hist=[];integ=0;t0=0;settled=null;};});
 var cv=U.canvas(el,860,280),cards=U.cards(el,[["e","Error now"],["o","Maximum overshoot"],["s","Settling time"]]),note=U.el("div","box idea","<p>Start with P alone: too little = slow, too much = oscillation. Add D to brake the oscillation. Then turn on the wind: a steady error will remain, and only I removes it.</p>",el);
 var over=0;
 U.anim(el,function(){var dt=0.02;for(var k=0;k<2;k++){var e=target-ang;integ=Math.max(-300,Math.min(300,integ+e*dt));var d=(e-prevE)/dt;prevE=e;var u=kp*e+ki*integ*4+kd*d*0.3;u=Math.max(-400,Math.min(400,u));var acc=u-vel*1.2-wind*4;vel+=acc*dt;ang+=vel*dt;t0+=dt;
   if(ang-target>over&&hist.length>5)over=ang-target;if(Math.abs(e)<2&&Math.abs(vel)<3){if(settled==null)settled=t0;}else settled=null;}
  hist.push(ang);if(hist.length>420){hist.shift();}
  var ctx=cv.getContext("2d"),W=cv.width,H=cv.height;ctx.direction="ltr";ctx.fillStyle="#0b1220";ctx.fillRect(0,0,W,H);
  var cx=140,cy=150;ctx.strokeStyle="#334155";ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,100,0,Math.PI*2);ctx.stroke();
  for(var a=0;a<360;a+=30){var r=a*Math.PI/180-Math.PI/2;ctx.fillStyle="#64748b";ctx.font="10px sans-serif";ctx.textAlign="center";ctx.fillText(a+"°",cx+Math.cos(r)*115,cy+Math.sin(r)*115+4);}
  var tr=target*Math.PI/180-Math.PI/2;ctx.strokeStyle="#34d399";ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(tr)*100,cy+Math.sin(tr)*100);ctx.stroke();ctx.setLineDash([]);
  var ar=ang*Math.PI/180-Math.PI/2;ctx.strokeStyle="#fbbf24";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(ar)*85,cy+Math.sin(ar)*85);ctx.stroke();ctx.fillStyle="#fbbf24";ctx.beginPath();ctx.arc(cx+Math.cos(ar)*85,cy+Math.sin(ar)*85,9,0,Math.PI*2);ctx.fill();
  var gx=300,gw=W-320,gy=20,gh=240,mx=360;ctx.strokeStyle="#1e293b";ctx.lineWidth=1;ctx.strokeRect(gx,gy,gw,gh);ctx.strokeStyle="#34d399";ctx.setLineDash([5,4]);var ty=gy+gh-target/mx*gh;ctx.beginPath();ctx.moveTo(gx,ty);ctx.lineTo(gx+gw,ty);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle="#fbbf24";ctx.lineWidth=2;ctx.beginPath();hist.forEach(function(v,i){var x=gx+i/420*gw,y=gy+gh-Math.max(0,Math.min(mx,v))/mx*gh;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.stroke();ctx.textAlign="left";
  cards.set("e",num(target-ang,1)+"°",Math.abs(target-ang)<2?"var(--ok)":"");cards.set("o",num(Math.max(0,over),1)+"°",over>15?"var(--bad)":"");cards.set("s",settled!=null?num(settled,1)+" s":"Didn't settle",settled!=null?"var(--ok)":"");
  if(hist.length%30===0)U.emit("pid",{err:Math.abs(target-ang),over:over,settled:settled,kp:kp,ki:ki,kd:kd,wind:wind});});
 var ob=cv;ob.addEventListener("click",function(){over=0;});};

/* ===================== project hub ===================== */
L.projhub=function(el){var P=window.SA_CIRCUIT_PROJECTS||{},S=U.G.state(),root=document.body.dataset.root||"",done=S.circ||{};
 var CAT=JSON.parse(el.querySelector("script").textContent);el.innerHTML="";U.lab(el,"The projects gallery");
 var all=[];CAT.forEach(function(c){c.items.forEach(function(i){all.push(i);});});var n=all.filter(function(i){return done[i[0]];}).length;
 var top=U.el("div","stats",'<div class="stat"><b>'+n+" / "+all.length+'</b><span>projects done</span></div><div class="stat"><b>'+Math.round(n/all.length*100)+'%</b><span>of the gallery</span></div>',el);
 var f="all",fr=U.el("div","seg",null,el);U.seg(fr,[["all","All"],["todo","Not done yet"],["1","★"],["2","★★"],["3","★★★"]],"all",function(v){f=v;draw();},"f");
 var box=U.el("div",null,null,el);
 function draw(){box.innerHTML="";CAT.forEach(function(c){var its=c.items.filter(function(i){return f==="all"||(f==="todo"?!done[i[0]]:String(i[2])===f);});if(!its.length)return;U.el("h3",null,c.t,box);var g=U.el("div","phub",null,box);
   its.forEach(function(i){var p=P[i[0]]||{t:i[0]},a=U.el("a","phc"+(done[i[0]]?" done":""),null,g);a.href=root+i[1];a.innerHTML='<span class="pi"></span><b></b><small></small><span class="st"></span>';a.querySelector(".pi").textContent=i[3];a.querySelector("b").textContent=p.t;a.querySelector("small").textContent=p.brief?p.brief.slice(0,90)+(p.brief.length>90?"…":""):"";a.querySelector(".st").textContent="★★★".slice(0,i[2])+"☆☆☆".slice(0,3-i[2])+(done[i[0]]?"  ✓ Done":"");});});}
 draw();U.emit("projhub",{done:n,total:all.length});};
})();
