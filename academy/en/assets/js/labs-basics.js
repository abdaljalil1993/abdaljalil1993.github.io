(function(){
"use strict";
var L=window.LABS,C=U.C;

/* 1. wave anatomy */
L.wave=function(el){U.lab(el,"Lab: anatomy of a wave");
 var k=U.controls(el,[{id:"f",label:"Frequency",min:1,max:10,value:2,fmt:function(v){return v+" Hz";}},{id:"a",label:"Amplitude",min:0.2,max:1,step:0.1,value:1,fmt:function(v){return v.toFixed(1);}},{id:"p",label:"Phase",min:0,max:360,step:15,value:0,fmt:function(v){return v+"°";}}],draw);
 var c=U.cards(el,[["f","Number of cycles per second"],["T","Period (time of one cycle)"],["ps","Phase as a time shift"],["l","Wavelength, if it were a radio wave"]]);
 var s=U.svg(el,680,240);U.el("div","legend",'<span style="color:'+C.gray+'">— reference (phase 0)</span> &nbsp; <span style="color:'+C.amber+'">— your wave</span>',el);
 function draw(){var f=k.v("f"),a=k.v("a"),p=k.v("p");c.set("f",f+" Hz");c.set("T",Math.round(1000/f)+" ms");c.set("ps",Math.round(p/360*1000/f)+" ms");c.set("l",Math.round(300000/f).toLocaleString("en")+" km");
  var x0=60,W=600,yc=105,S=85,r=[],m=[];for(var i=0;i<=800;i++){var t=i/800;r.push([x0+t*W,yc-S*Math.sin(2*Math.PI*f*t)]);m.push([x0+t*W,yc-S*a*Math.sin(2*Math.PI*f*t-p*Math.PI/180)]);}
  var h='<line x1="'+x0+'" y1="'+yc+'" x2="'+(x0+W)+'" y2="'+yc+'" stroke="currentColor" stroke-opacity=".3"/>';
  [0,0.5,1].forEach(function(t){h+=U.txt(x0+t*W,232,t+" s",{anchor:"middle"});});
  h+='<path d="'+U.path(r)+'" fill="none" stroke="'+C.gray+'" stroke-width="1.2" stroke-dasharray="4 3"/><path d="'+U.path(m)+'" fill="none" stroke="'+C.amber+'" stroke-width="2.4"/>';
  var xp=x0+W/f;h+='<path d="M'+x0+' 205 L'+xp+' 205 M'+x0+' 199 L'+x0+' 211 M'+xp+' 199 L'+xp+' 211" stroke="'+C.purple+'" stroke-width="1.6"/>'+U.txt((x0+xp)/2,198,"1 period",{anchor:"middle",fill:C.purple});
  h+='<line x1="40" y1="'+yc+'" x2="40" y2="'+(yc-S*a)+'" stroke="'+C.red+'" stroke-width="2.5"/>'+U.txt(30,yc-S*a/2,"A",{anchor:"end",fill:C.red});
  s.innerHTML=h;}
 draw();};

/* 2. decibels */
L.db=function(el){U.lab(el,"Lab: the decibel");
 var k=U.controls(el,[{id:"g",label:"Gain or loss",min:-40,max:40,value:3,fmt:function(v){return (v>0?"+":"")+v+" dB";}}],draw);
 var c=U.cards(el,[["x","The power is multiplied by"],["b","Built from"]]);
 var sg=U.el("div","seg",null,el);[3,10,-3,-10,20,13].forEach(function(v){var b=U.el("button",null,(v>0?"+":"")+v+" dB",sg);b.onclick=function(){k.set("g",v);draw();};});
 var k2=U.controls(el,[{id:"p",label:"Power level",min:-130,max:40,value:-50,fmt:function(v){return v+" dBm";}}],draw);
 var c2=U.cards(el,[["w","In watts"]]);var s=U.svg(el,680,180);
 function draw(){var g=k.v("g"),f=Math.pow(10,g/10);c.set("x",f>=1?"× "+(f>=100?Math.round(f).toLocaleString("en"):f.toFixed(2)):"÷ "+(1/f>=100?Math.round(1/f).toLocaleString("en"):(1/f).toFixed(2)));
  var tens=Math.trunc(g/10),rest=g-tens*10,parts=[];if(tens)parts.push((tens>0?"+":"")+tens*10+" dB = "+(tens>0?"×":"÷")+Math.pow(10,Math.abs(tens)).toLocaleString("en"));if(rest)parts.push((rest>0?"+":"")+rest+" dB ≈ "+(rest>0?"×":"÷")+Math.pow(10,Math.abs(rest)/10).toFixed(2));c.set("b",parts.length?parts.join(" , "):"0 dB = no change");
  var p=k2.v("p");c2.set("w",U.fmtW(Math.pow(10,p/10)));
  var X=function(v){return 40+(v+130)/170*600;},ya=95,h='<line x1="40" y1="'+ya+'" x2="640" y2="'+ya+'" stroke="currentColor" stroke-opacity=".6"/>';
  for(var v=-130;v<=40;v+=10)h+='<line x1="'+X(v)+'" y1="'+(ya-3)+'" x2="'+X(v)+'" y2="'+(ya+3)+'" stroke="currentColor" stroke-opacity=".6"/>';
  [-120,-80,-40,0,40].forEach(function(v){h+=U.txt(X(v),ya+18,v,{anchor:"middle",size:11});});
  [[-121,"Thermal noise, 200 kHz",40,"start"],[-100,"Weak signal at SDR",140,"middle"],[-50,"Strong FM station",40,"middle"],[0,"1 mW",140,"middle"],[10,"Airspy max input",60,"end"],[20,"Wi-Fi router",160,"end"],[37,"Walkie-talkie 5 W",40,"end"]].forEach(function(m){var x=X(m[0]);h+='<line x1="'+x+'" y1="'+(m[2]<ya?m[2]+4:m[2]-14)+'" x2="'+x+'" y2="'+ya+'" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="2 2"/><circle cx="'+x+'" cy="'+ya+'" r="3" fill="'+C.purple+'"/>'+U.txt(x,m[2],m[1],{anchor:m[3]});});
  h+='<polygon points="'+(X(p)-7)+','+(ya-14)+' '+(X(p)+7)+','+(ya-14)+' '+X(p)+','+(ya-3)+'" fill="'+C.red+'"/>';s.innerHTML=h;}
 draw();};

/* 3. fourier */
L.fourier=function(el){U.lab(el,"Lab: building a signal from simple waves");
 var A=[1,0,0,0,0,0,0],Sg=[1,1,1,1,1,1,1];
 var sg=U.el("div","seg",null,el);
 [["sine","Pure wave"],["square","Square"],["saw","Sawtooth"],["tri","Triangle"],["clear","Clear"]].forEach(function(o){var b=U.el("button",null,o[1],sg);b.onclick=function(){preset(o[0]);};});
 var defs=[];for(var n=1;n<=7;n++)defs.push({id:"h"+n,label:"Harmonic"+n+" ("+n+"f)",min:0,max:1,step:0.01,value:A[n-1],fmt:function(v){return v.toFixed(2);}});
 var k=U.controls(el,defs,function(){for(var n=1;n<=7;n++)A[n-1]=k.v("h"+n);draw();});
 U.el("div","cap","Time: the sum (orange) and the parts (gray)",el);var tv=U.svg(el,680,200);
 U.el("div","cap","Spectrum: the amount of each frequency",el);var fv=U.svg(el,680,150);
 function preset(p){for(var n=1;n<=7;n++){var v=0,s=1;if(p==="sine")v=n===1?1:0;if(p==="square")v=n%2?1/n:0;if(p==="saw"){v=1/n;s=n%2?1:-1;}if(p==="tri"){v=n%2?1/(n*n):0;s=((n-1)/2)%2?-1:1;}A[n-1]=v;Sg[n-1]=s;k.set("h"+n,v);}draw();}
 function draw(){U.emit("fourier",{A:A.slice(),Sg:Sg.slice()});var x0=40,W=600,yc=100,S=70,h='<line x1="'+x0+'" y1="'+yc+'" x2="'+(x0+W)+'" y2="'+yc+'" stroke="currentColor" stroke-opacity=".3"/>',n,i;
  for(n=1;n<=7;n++){if(A[n-1]<0.005)continue;var c=[];for(i=0;i<=600;i++){var t=i/600*2;c.push([x0+i,yc-S*Sg[n-1]*A[n-1]*Math.sin(2*Math.PI*n*t)]);}h+='<path d="'+U.path(c)+'" fill="none" stroke="'+C.gray+'" stroke-width=".8" opacity=".6"/>';}
  var sm=[];for(i=0;i<=600;i++){var t2=i/600*2,v=0;for(n=1;n<=7;n++)v+=Sg[n-1]*A[n-1]*Math.sin(2*Math.PI*n*t2);sm.push([x0+i,yc-S*v]);}
  h+='<path d="'+U.path(sm)+'" fill="none" stroke="'+C.amber+'" stroke-width="2.4"/>';tv.innerHTML=h;
  var f='<line x1="40" y1="120" x2="640" y2="120" stroke="currentColor" stroke-opacity=".6"/>';for(n=1;n<=7;n++){var x=40+n*75,hh=A[n-1]*100;f+='<rect x="'+(x-10)+'" y="'+(120-hh)+'" width="20" height="'+hh+'" fill="'+C.purple+'"/>'+U.txt(x,138,n+"f",{anchor:"middle"});}fv.innerHTML=f;}
 draw();};

/* 3b. pulse width vs bandwidth */
L.pulse=function(el){U.lab(el,"Lab: the shorter the pulse, the wider its spectrum");
 var k=U.controls(el,[{id:"T",label:"Pulse length",min:1,max:20,value:8,fmt:function(v){return v+" µs";}}],draw);
 var c=U.cards(el,[["bw","Main lobe width (2/T)"],["tb","Time × width"]]);
 U.el("div","cap","Time",el);var tv=U.svg(el,680,110);U.el("div","cap","Spectrum (magnitude)",el);var fv=U.svg(el,680,170);
 function draw(){var T=k.v("T"),bw=2/T;c.set("bw",(bw*1000).toFixed(0)+" kHz");c.set("tb","= 2 (always)");
  var X=function(t){return 340+t*12;},h='<line x1="40" y1="90" x2="640" y2="90" stroke="currentColor" stroke-opacity=".3"/>';
  h+='<path d="M40 90 L'+X(-T/2)+' 90 L'+X(-T/2)+' 20 L'+X(T/2)+' 20 L'+X(T/2)+' 90 L640 90" fill="none" stroke="'+C.amber+'" stroke-width="2.4"/>';
  h+=U.txt(X(0),14,T+" µs",{anchor:"middle"});tv.innerHTML=h;
  var pts=[];for(var i=0;i<=600;i++){var f=(i-300)/300*1.0,x=Math.PI*f*T,v=Math.abs(x)<1e-9?1:Math.abs(Math.sin(x)/x);pts.push([40+i,150-125*v]);}
  var g='<line x1="40" y1="150" x2="640" y2="150" stroke="currentColor" stroke-opacity=".5"/>'+'<path d="'+U.path(pts)+'" fill="none" stroke="'+C.purple+'" stroke-width="2"/>';
  var xa=340-bw/2*300,xb=340+bw/2*300;g+='<path d="M'+xa+' 160 L'+xb+' 160" stroke="'+C.red+'" stroke-width="2"/>';
  [-1,-0.5,0,0.5,1].forEach(function(f){g+=U.txt(340+f*300,168,(f*1000)+" kHz",{anchor:"middle",size:11});});fv.innerHTML=g;}
 draw();};

/* 4. spectrum artifacts */
L.artifacts=function(el){U.lab(el,"Lab: real and spurious signals");
 var k=U.controls(el,[{id:"fc",label:"Tuned frequency",min:99.6,max:100.4,step:0.05,value:100,fmt:function(v){return v.toFixed(2)+" MHz";}},{id:"g",label:"Gain",min:0,max:50,value:25,fmt:function(v){return v+" dB";}}]);
 var ch=U.checks(el,[{id:"dc",label:"The center spike",value:1},{id:"iq",label:"I/Q imbalance (image)",value:1},{id:"sp",label:"Internal spurs",value:1},{id:"ant",label:"Disconnect antenna",value:0}]);
 var note=U.el("div","note","",el);var sv=U.svg(el,680,200);var cv=U.canvas(el,680,140);var wf=new U.Waterfall(cv);var ax=U.el("div","axis3","",el);
 var reals=[[99.75,-35],[100.10,-20],[100.30,-24],[100.85,-30]],spurs=[99.84,100.24,100.64];
 function step(){var fc=k.v("fc"),g=k.v("g"),N=600,lin=new Float64Array(N),i,f0=fc-1;
  var add=function(f,w,db){var lv=Math.pow(10,db/10);for(var i=0;i<N;i++){var ff=f0+i/N*2,d=(ff-f)/w;if(Math.abs(d)<4)lin[i]+=lv*Math.exp(-0.5*d*d);}};
  var ant=!ch.v("ant"),S=function(L){return L+g-50;};
  for(i=0;i<N;i++){lin[i]=Math.pow(10,(-88+U.randn()*1.2)/10)+(ant?Math.pow(10,(S(-75)+U.randn()*1.2)/10):0);}
  if(ant){reals.forEach(function(r){add(r[0],0.04,S(r[1]));if(ch.v("iq"))add(2*fc-r[0],0.04,S(r[1])-30);});
   var sB=S(-20),sC=S(-24),im=3*((sB+sC)/2)-10;add(2*100.10-100.30,0.05,im);add(2*100.30-100.10,0.05,im);}
  if(ch.v("dc"))add(fc,0.006,-48);if(ch.v("sp"))spurs.forEach(function(s){add(s,0.004,-70);});
  var over=ant&&S(-20)>-3;var db=[];for(i=0;i<N;i++){var v=10*U.log10(lin[i]);if(over)v=Math.max(v,-40+U.randn()*3);db.push(v);}
  note.textContent=over?"Warning: saturation! The gain is too high and the device is full.":(ant&&3*((S(-20)+S(-24))/2)-10>-85?"Notice the saturation products at 99.90 and 100.50 MHz: they rise 3 dB for every 1 dB of gain.":"");note.style.color=over?"var(--bad)":"var(--warn)";
  var Y=function(v){return 10+(-U.clamp(v,-100,0))/100*170;},pts=[];for(i=0;i<N;i++)pts.push([40+i,Y(db[i])]);
  var h=U.frame(0,0,40,640,10,180)+'<path d="'+U.path(pts)+'" fill="none" stroke="'+C.amber+'" stroke-width="1.2"/>';
  h+='<line x1="340" y1="10" x2="340" y2="180" stroke="'+C.red+'" stroke-dasharray="3 3" stroke-opacity=".6"/>';[0,-50,-100].forEach(function(v){h+=U.txt(34,Y(v)+4,v,{anchor:"end",size:11});});h+=U.txt(640,196,"dBFS",{anchor:"end",size:11});
  sv.innerHTML=h;wf.push(db.map(function(v){return (v+95)/80;}));ax.innerHTML="<span>"+(fc-1).toFixed(2)+" MHz</span><span>"+fc.toFixed(2)+"</span><span>"+(fc+1).toFixed(2)+" MHz</span>";}
 U.every(el,120,step);step();};

/* 5. noise and FFT size */
L.noise=function(el){U.lab(el,"Lab: noise and analysis size");
 var N=256;var k=U.controls(el,[{id:"snr",label:"The signal-to-noise ratio",min:-20,max:20,value:0,fmt:function(v){return v+" dB";}}],cards);
 var sg=U.seg(el,[[64,"64"],[128,"128"],[256,"256"],[512,"512"],[1024,"1024"]].map(function(a){return [String(a[0]),"FFT "+a[1]];}),"256",function(v){N=+v;cards();});
 var c=U.cards(el,[["fl","Noise-floor drop compared with 64"],["pk","Peak height above the floor"]]);
 U.el("div","cap","Time: the clean signal (purple) and what actually arrives (orange)",el);var tv=U.svg(el,680,110);
 U.el("div","cap","Spectrum",el);var sv=U.svg(el,680,170);U.el("div","cap","Waterfall",el);var wf=new U.Waterfall(U.canvas(el,680,120));
 function cards(){var s=k.v("snr");U.emit("noise",{N:N,snr:s});c.set("fl",Math.round(10*U.log10(N/64))+" dB");c.set("pk",Math.round(s+10*U.log10(N/3))+" dB");}
 function tick(){var snr=k.v("snr"),A=Math.sqrt(2*Math.pow(10,snr/10)),ph=Math.random()*6.28,re=new Float64Array(N),im=new Float64Array(N),cl=[],x=[],sw=0,n;
  for(n=0;n<N;n++){var cc=A*Math.sin(2*Math.PI*0.2*n+ph),v=cc+U.randn();cl.push(cc);x.push(v);var w=0.5-0.5*Math.cos(2*Math.PI*n/(N-1));sw+=w;re[n]=v*w;}
  U.fft(re,im);var H=N/2,db=[];for(var kk=0;kk<=H;kk++)db.push(10*U.log10((re[kk]*re[kk]+im[kk]*im[kk])/(sw*sw)+1e-12));
  var M=64,sc=Math.max(1.5,A+3),pc=[],pn=[];for(n=0;n<M;n++){var X=20+n/(M-1)*640;pc.push([X,55-45*cl[n]/sc]);pn.push([X,55-45*x[n]/sc]);}
  tv.innerHTML='<path d="'+U.path(pn)+'" fill="none" stroke="'+C.amber+'" stroke-width="1.2"/><path d="'+U.path(pc)+'" fill="none" stroke="'+C.purple+'" stroke-width="1.6" stroke-dasharray="4 3"/>';
  var Y=function(v){return 10+(10-U.clamp(v,-50,10))/60*140;},sp=[];for(kk=0;kk<=H;kk++)sp.push([40+kk/H*600,Y(db[kk])]);
  sv.innerHTML='<line x1="40" y1="150" x2="640" y2="150" stroke="currentColor" stroke-opacity=".3"/><path d="'+U.path(sp)+'" fill="none" stroke="'+C.amber+'" stroke-width="1.3"/>'+U.txt(40,166,"0",{size:11})+U.txt(640,166,"fs/2",{anchor:"end",size:11});
  wf.push(db.map(function(v){return (v+45)/50;}));}
 cards();U.every(el,140,tick);tick();};

/* 6. sampling */
L.sampling=function(el){U.lab(el,"Lab: sampling and aliasing");
 var k=U.controls(el,[{id:"f",label:"Signal frequency",min:1,max:20,step:0.5,value:3,fmt:function(v){return v+" Hz";}},{id:"fs",label:"Sample rate",min:2,max:40,value:20,fmt:function(v){return v+" /s";}}],draw);
 var c=U.cards(el,[["ny","Maximum visible frequency (fs/2)"],["re","The real frequency"],["se","What the device sees"],["st","Case"]]);
 var tv=U.svg(el,680,200);U.el("div","legend","gray: real wave · red: samples · orange: what the receiver rebuilds",el);var ax=U.svg(el,680,80);
 function draw(){var f=k.v("f"),fs=k.v("fs"),m=Math.round(f/fs),fa=f-m*fs,ok=f<fs/2;U.emit("sampling",{ok:ok,fa:Math.abs(fa),f:f,fs:fs});c.set("ny",fs/2+" Hz");c.set("re",f+" Hz");c.set("se",Math.abs(fa).toFixed(1)+" Hz");c.set("st",ok?"Correct":"Aliasing!",ok?"var(--ok)":"var(--bad)");
  var x0=30,W=620,yc=95,S=70,p=[],q=[],i;for(i=0;i<=1240;i++){var t=i/1240;p.push([x0+t*W,yc-S*Math.sin(2*Math.PI*f*t)]);q.push([x0+t*W,yc-S*Math.sin(2*Math.PI*fa*t)]);}
  var h='<line x1="'+x0+'" y1="'+yc+'" x2="'+(x0+W)+'" y2="'+yc+'" stroke="currentColor" stroke-opacity=".3"/><path d="'+U.path(p)+'" fill="none" stroke="'+C.gray+'"/><path d="'+U.path(q)+'" fill="none" stroke="'+C.amber+'" stroke-width="2.2" stroke-dasharray="6 4"/>';
  for(i=0;i<=fs;i++){var tt=i/fs;h+='<circle cx="'+(x0+tt*W)+'" cy="'+(yc-S*Math.sin(2*Math.PI*f*tt))+'" r="4.5" fill="'+C.red+'"/>';}tv.innerHTML=h;
  var X=function(v){return 40+v/20*600;},a='<rect x="40" y="20" width="'+(X(Math.min(20,fs/2))-40)+'" height="24" fill="'+C.green+'" opacity=".25"/><line x1="40" y1="44" x2="640" y2="44" stroke="currentColor" stroke-opacity=".6"/>';
  [0,5,10,15,20].forEach(function(v){a+=U.txt(X(v),62,v+" Hz",{anchor:"middle",size:11});});
  a+='<line x1="'+X(f)+'" y1="14" x2="'+X(f)+'" y2="44" stroke="'+C.gray+'" stroke-width="3"/><line x1="'+X(Math.abs(fa))+'" y1="14" x2="'+X(Math.abs(fa))+'" y2="44" stroke="'+C.amber+'" stroke-width="3"/>';ax.innerHTML=a;}
 draw();};

/* 7. IQ phasor */
L.iq=function(el){U.lab(el,"Lab: the rotating arrow and I/Q");
 var k=U.controls(el,[{id:"f",label:"Rotation speed",min:-2,max:2,step:0.25,value:0.5,fmt:function(v){return (v>0?"+":"")+v+" turns/s";}}],lbl);
 var ch=U.checks(el,[{id:"q",label:"Show Q (the imaginary part)",value:1}],lbl);var run=true;
 var pb=U.el("button",null,"Pause",el);pb.onclick=function(){run=!run;pb.textContent=run?"Pause":"Play";};
 var note=U.el("div","note","",el);var sv=U.svg(el,680,280);var ph=0;
 function lbl(){var f=k.v("f"),q=ch.v("q");note.textContent=f===0?"No rotation: the signal is exactly at the center frequency.":(q?(f>0?"Counterclockwise: the signal is above the center frequency.":"Clockwise: the signal is below the center frequency."):"With the real part alone, +"+Math.abs(f)+" and −"+Math.abs(f)+" look exactly the same. Turn Q back on.");}
 U.anim(el,function(dt){var f=k.v("f"),q=ch.v("q");if(run)ph+=2*Math.PI*f*dt;var cx=130,cy=140,r=90,x1=270,x2=660,h='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="currentColor" stroke-opacity=".3"/><line x1="'+(cx-r-10)+'" y1="'+cy+'" x2="'+(cx+r+10)+'" y2="'+cy+'" stroke="currentColor" stroke-opacity=".3"/>';
  if(q)h+='<line x1="'+cx+'" y1="'+(cy-r-10)+'" x2="'+cx+'" y2="'+(cy+r+10)+'" stroke="currentColor" stroke-opacity=".3"/>';
  var tx=cx+r*Math.cos(ph),ty=cy-r*Math.sin(ph);h+='<line x1="'+tx+'" y1="'+ty+'" x2="'+tx+'" y2="'+cy+'" stroke="'+C.amber+'" stroke-dasharray="3 3"/>';if(q)h+='<line x1="'+tx+'" y1="'+ty+'" x2="'+cx+'" y2="'+ty+'" stroke="'+C.purple+'" stroke-dasharray="3 3"/>';
  h+='<line x1="'+cx+'" y1="'+cy+'" x2="'+tx+'" y2="'+ty+'" stroke="currentColor" stroke-width="2.5"/><circle cx="'+tx+'" cy="'+ty+'" r="6" fill="'+C.red+'"/><circle cx="'+tx+'" cy="'+cy+'" r="5" fill="'+C.amber+'"/>';if(q)h+='<circle cx="'+cx+'" cy="'+ty+'" r="5" fill="'+C.purple+'"/>';
  var strip=function(yc,fn,col,lab){var p=[];for(var j=0;j<=390;j++){var tau=j/390*3;p.push([x1+j,yc-45*fn(ph-2*Math.PI*f*tau)]);}return '<line x1="'+x1+'" y1="'+yc+'" x2="'+x2+'" y2="'+yc+'" stroke="currentColor" stroke-opacity=".3"/><path d="'+U.path(p)+'" fill="none" stroke="'+col+'" stroke-width="2"/>'+U.txt(x1,yc-52,lab);};
  h+=strip(80,Math.cos,C.amber,"I (real): shadow on horizontal axis · now → past");if(q)h+=strip(210,Math.sin,C.purple,"Q (imaginary): shadow on vertical axis");sv.innerHTML=h;});
 lbl();};

/* 8. mixer */
L.mixer=function(el){U.lab(el,"Lab: the mixer");
 var k=U.controls(el,[{id:"rf",label:"The RF signal",min:20,max:40,value:30,fmt:function(v){return v+" Hz";}},{id:"lo",label:"The LO oscillator",min:10,max:40,value:25,fmt:function(v){return v+" Hz";}}],draw);
 var ch=U.checks(el,[{id:"flt",label:"Filter after the mixer (keep the difference)",value:0},{id:"img",label:"Add the image signal",value:0}],draw);
 var c=U.cards(el,[["d","The difference (IF)"],["s","The sum"],["i","Image frequency"]]);var w=U.el("div","note","",el);var tv=U.svg(el,680,230);var sv=U.svg(el,680,140);
 function draw(){var fr=k.v("rf"),fl=k.v("lo"),flt=ch.v("flt"),img=ch.v("img"),d=Math.abs(fr-fl),sm=fr+fl,fi=2*fl-fr,hi=img&&fi>0;
  c.set("d",d+" Hz");c.set("s",sm+" Hz");c.set("i",fi>0?fi+" Hz":"—");
  if(hi){w.textContent="The image at"+fi+" Hz also lands on"+d+" Hz. After mixing, they can't be separated.";w.style.color="var(--bad)";}else if(fl>fr){w.textContent="The oscillator is above the signal: the resulting spectrum comes out inverted.";w.style.color="var(--warn)";}else w.textContent="";
  var x0=150,W=510,T=0.5,h="";var strip=function(yc,fn,col,lab){var p=[];for(var i=0;i<=1020;i++){var t=i/1020*T;p.push([x0+i/1020*W,yc-24*fn(t)]);}return '<line x1="'+x0+'" y1="'+yc+'" x2="'+(x0+W)+'" y2="'+yc+'" stroke="currentColor" stroke-opacity=".3"/><path d="'+U.path(p)+'" fill="none" stroke="'+col+'" stroke-width="1.4"/>'+U.txt(0,yc+4,lab);};
  var rfF=function(t){return Math.sin(2*Math.PI*fr*t)+(hi?Math.sin(2*Math.PI*fi*t):0);};
  h+=strip(35,function(t){return rfF(t)/(hi?2:1);},C.gray,hi?"Input (RF + image)":"Input (RF)");h+=strip(110,function(t){return Math.cos(2*Math.PI*fl*t);},C.red,"Oscillator (LO)");
  h+=strip(190,function(t){if(flt){var v=Math.sin(2*Math.PI*(fr-fl)*t);if(hi)v+=Math.sin(2*Math.PI*(fi-fl)*t);return v/(hi?2:1);}return rfF(t)*Math.cos(2*Math.PI*fl*t)/(hi?2:1);},C.amber,flt?"Output (filtered)":"Output (product)");tv.innerHTML=h;
  var X=function(v){return 40+v/80*600;},B=100,a='<line x1="40" y1="'+B+'" x2="640" y2="'+B+'" stroke="currentColor" stroke-opacity=".6"/>';[0,20,40,60,80].forEach(function(v){a+=U.txt(X(v),B+16,v+" Hz",{anchor:"middle",size:11});});
  var bar=function(f,hh,col,o,dx,y){return '<rect x="'+(X(f)-5+(dx||0))+'" y="'+((y||B)-hh)+'" width="10" height="'+hh+'" fill="'+col+'" opacity="'+o+'"/>';};
  a+=bar(fr,70,C.gray,.8,-6)+bar(fl,70,C.red,.8,6);if(hi)a+=bar(fi,70,C.blue,.8,-6);a+=bar(d,40,C.amber,1,0);if(hi)a+=bar(d,40,C.blue,1,0,B-40);a+=bar(sm,40,C.purple,flt?.12:1,0);if(hi)a+=bar(fi+fl,40,C.blue,flt?.12:.8,0);
  a+=U.txt(40,135,"gray: signal · red: oscillator · blue: image · orange: difference · purple: sum",{size:11});sv.innerHTML=a;}
 draw();};

/* 9. filters */
L.filters=function(el){U.lab(el,"Lab: filters");var T="bp";
 var sg=U.seg(el,[["lp","Low-pass"],["hp","High-pass"],["bp","Band-pass"]],"bp",function(v){T=v;draw();});
 var k=U.controls(el,[{id:"fc",label:"Cutoff / center",min:2,max:78,value:40},{id:"bw",label:"Width (for band filters)",min:4,max:40,value:10},{id:"n",label:"Sharpness",min:1,max:8,value:2}],draw);
 var c=U.cards(el,[["w","The wanted signal (40)"],["n","The strong neighbor (55)"],["d","Wanted versus neighbor"]]);var sv=U.svg(el,680,250);
 var sig=[[10,3,-25],[25,2.5,-20],[40,3,-15],[55,3,0],[70,2,-22]];
 function H2(f,fc,bw,n){var x;if(T==="lp")x=f/fc;else if(T==="hp")x=f<=0?1e6:fc/f;else x=Math.abs(f-fc)/(bw/2);return 1/(1+Math.pow(x,2*n));}
 function draw(){var fc=k.v("fc"),bw=k.v("bw"),n=k.v("n"),X=function(f){return 40+f/80*600;},Y=function(db){return 15+(-U.clamp(db,-80,5))/80*200;};
  var spec=function(f){var l=Math.pow(10,-6.2);sig.forEach(function(s){l+=Math.pow(10,s[2]/10)*Math.exp(-0.5*Math.pow((f-s[0])/(s[1]/2),2));});return l;};
  var pb=[],pa=[],pf=[];for(var i=0;i<=600;i++){var f=i/600*80,l=spec(f),h=H2(f,fc,bw,n);pb.push([40+i,Y(10*U.log10(l))]);pa.push([40+i,Y(10*U.log10(l*h))]);pf.push([40+i,Y(10*U.log10(h))]);}
  var s='<line x1="40" y1="215" x2="640" y2="215" stroke="currentColor" stroke-opacity=".6"/>';[0,20,40,60,80].forEach(function(v){s+=U.txt(X(v),232,v,{anchor:"middle",size:11});});
  s+='<path d="'+U.path(pb)+'" fill="none" stroke="'+C.gray+'" stroke-width="1.2"/><path d="'+U.path(pf)+'" fill="none" stroke="'+C.purple+'" stroke-width="1.5" stroke-dasharray="5 3"/><path d="'+U.path(pa)+'" fill="none" stroke="'+C.amber+'" stroke-width="2.2"/>'+U.txt(40,248,"gray: before · purple dashed: filter shape · orange: after",{size:11});sv.innerHTML=s;
  var w=-15+10*U.log10(H2(40,fc,bw,n)),nb=10*U.log10(H2(55,fc,bw,n)),dd=w-nb;U.emit("filters",{dd:dd,T:T,n:n});c.set("w",w.toFixed(0)+" dB");c.set("n",nb.toFixed(0)+" dB");c.set("d",(dd>0?"+":"")+dd.toFixed(0)+" dB",dd>0?"var(--ok)":"var(--bad)");}
 draw();};
})();
