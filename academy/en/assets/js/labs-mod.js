(function(){
"use strict";
var L=window.LABS,C=U.C;

/* 13a. spectrum lab */
L.spectrum=function(el){U.lab(el,"Lab: the carrier, center frequency and bandwidth");
 var bits=[1,0,0,1,1,0,1,0,1,1,1,0,0,1,0,0,1,0,1,1,0,1,0,0],noise=[];for(var i=0;i<=580;i++)noise.push(Math.random());
 var k=U.controls(el,[{id:"fc",label:"Center frequency",min:1689.5,max:1692.5,step:0.1,value:1691,fmt:function(v){return v.toFixed(1)+" MHz";}},{id:"rs",label:"Data rate",min:0,max:1000,step:10,value:60,fmt:function(v){return v===0?"0 (carrier only)":v+" k sym/s";}}],draw);
 var c=U.cards(el,[["c","Center"],["r","symbols per second"],["b","Bandwidth ≈ 1.35 × Rs"],["p","Width-to-frequency ratio"]]);
 U.el("div","cap","Time (schematic — the real carrier is much faster)",el);var tv=U.svg(el,680,110);U.el("div","cap","Spectrum (what you see on an SDR device)",el);var sv=U.svg(el,680,230);
 function draw(){var fc=k.v("fc"),rs=k.v("rs"),bw=rs*1.35;c.set("c",fc.toFixed(1)+" MHz");c.set("r",rs===0?"0":rs+" k");c.set("b",rs===0?"~0":(bw>=1000?(bw/1000).toFixed(2)+" MHz":Math.round(bw)+" kHz"));c.set("p",rs===0?"0 %":((bw/1000)/fc*100).toFixed(3)+" %");
  var ns=rs===0?0:U.clamp(Math.round(rs/40),1,24),p=[],t="",j;for(j=0;j<=1200;j++){var u=j/1200,ph=0;if(ns>0){ph=bits[Math.min(ns-1,Math.floor(u*ns))]?0:Math.PI;}p.push([20+u*640,55-35*Math.sin(2*Math.PI*60*u+ph)]);}
  for(j=1;j<ns;j++){var x=20+j*640/ns;t+='<line x1="'+x+'" y1="12" x2="'+x+'" y2="98" stroke="'+C.purple+'" stroke-dasharray="3 3"/>';}tv.innerHTML=t+'<path d="'+U.path(p)+'" fill="none" stroke="'+C.amber+'" stroke-width="1.2"/>';
  var X=function(f){return 60+(f-1689)/4*580;},Y=function(db){return 30+(-U.clamp(db,-50,0))/50*150;},s="",a=0.35,R=rs/1000,pk=rs===0?0:-10*U.log10(Math.max(rs,20)/20),sp=[];
  for(var f=1689;f<=1693;f++)s+='<line x1="'+X(f)+'" y1="30" x2="'+X(f)+'" y2="180" stroke="currentColor" stroke-opacity=".1"/>'+U.txt(X(f),198,f,{anchor:"middle"});
  for(i=0;i<=580;i++){var ff=1689+i/580*4,lin=Math.pow(10,(-42+noise[i]*3)/10);if(rs===0){if(Math.abs(ff-fc)<0.004)lin+=1;}else{var d=Math.abs(ff-fc),lo=(1-a)*R/2,hi=(1+a)*R/2,H=0;if(d<=lo)H=1;else if(d<=hi)H=0.5*(1+Math.cos(Math.PI/a*(d/R-(1-a)/2)));lin+=H*Math.pow(10,pk/10);}sp.push([60+i,Y(Math.max(-50,10*U.log10(lin)))]);}
  s+='<path d="'+U.path(sp)+'" fill="none" stroke="'+C.amber+'" stroke-width="1.5"/><line x1="'+X(fc)+'" y1="22" x2="'+X(fc)+'" y2="180" stroke="'+C.red+'" stroke-dasharray="4 3"/>'+U.txt(X(fc),18,"center",{anchor:"middle",fill:C.red})+U.txt(640,218,"MHz",{anchor:"end",size:11});
  if(rs>0){var xa=X(fc-bw/2000),xb=X(fc+bw/2000),yb=Y(pk)-10;s+='<path d="M'+xa+' '+yb+' L'+xb+' '+yb+' M'+xa+' '+(yb-5)+' L'+xa+' '+(yb+5)+' M'+xb+' '+(yb-5)+' L'+xb+' '+(yb+5)+'" stroke="'+C.purple+'" stroke-width="1.6"/>';}sv.innerHTML=s;}
 draw();};

/* 13b. modulation playground */
L.modulate=function(el){U.lab(el,"Lab: load the bits onto the carrier");
 var bits=[1,0,1,1,0,0,1,0],mode="bpsk";var bw=U.el("div","seg",null,el);
 function rb(){bw.innerHTML="";bits.forEach(function(b,i){var e=U.el("button",null,String(b),bw);e.style.minWidth="36px";e.style.fontFamily="var(--mono)";e.onclick=function(){bits[i]=1-bits[i];rb();draw();};});}
 var sg=U.seg(el,[["ask","ASK amplitude"],["fsk","FSK frequency"],["bpsk","BPSK phase"]],"bpsk",function(v){mode=v;draw();},"mode");
 var k=U.controls(el,[{id:"c",label:"Carrier speed",min:1,max:10,value:3,fmt:function(v){return v+" cycles/bit";}}],draw);var sv=U.svg(el,680,330);
 function draw(){U.emit("modulate",{mode:mode,bits:bits.join("")});var c=k.v("c"),N=bits.length,x0=110,W=560,bw2=W/N,S=1400,s="",i;
  s+=U.txt(0,55,"Data (slow)",{fill:C.purple})+U.txt(0,160,"Carrier (fast)",{fill:C.gray})+U.txt(0,270,"Transmitted",{fill:C.amber});
  for(i=0;i<=N;i++){var x=x0+i*bw2;s+='<line x1="'+x+'" y1="20" x2="'+x+'" y2="310" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="3 4"/>';}
  var d=[];bits.forEach(function(b,i){var y=b?35:75;d.push([x0+i*bw2,y],[x0+(i+1)*bw2,y]);s+=U.txt(x0+(i+.5)*bw2,18,b,{anchor:"middle"});});s+='<path d="'+U.path(d)+'" fill="none" stroke="'+C.purple+'" stroke-width="2"/>';
  var cp=[],op=[],ph=0,dt=N/S;for(var kk=0;kk<=S;kk++){var t=kk*dt,b=bits[Math.min(N-1,Math.floor(t))],xx=x0+t*bw2,v;cp.push([xx,160-28*Math.sin(2*Math.PI*c*t)]);
   if(mode==="ask")v=(b?1:0.15)*Math.sin(2*Math.PI*c*t);else if(mode==="fsk"){v=Math.sin(ph);ph+=2*Math.PI*(b?c*1.8:c*0.7)*dt;}else v=Math.sin(2*Math.PI*c*t+(b?0:Math.PI));op.push([xx,270-30*v]);}
  s+='<path d="'+U.path(cp)+'" fill="none" stroke="'+C.gray+'" stroke-width="1.5"/><path d="'+U.path(op)+'" fill="none" stroke="'+C.amber+'" stroke-width="2"/>';sv.innerHTML=s;}
 rb();draw();};

/* 14. analog */
L.analog=function(el){U.lab(el,"Lab: analog modulation");var mode="am";
 var sg=U.seg(el,[["am","AM"],["fm","FM"],["ssb","SSB"],["cw","CW"]],"am",function(v){mode=v;draw();});
 var k=U.controls(el,[{id:"fm",label:"Audio frequency (a tone)",min:1,max:5,step:0.5,value:2,fmt:function(v){return v+" kHz";}},{id:"m",label:"AM modulation depth",min:0,max:1.5,step:0.05,value:0.7,fmt:function(v){return (v*100).toFixed(0)+" %";}},{id:"dev",label:"FM deviation",min:0.5,max:15,step:0.5,value:5,fmt:function(v){return "±"+v+" kHz";}}],draw);
 var c=U.cards(el,[["bw","Bandwidth"],["cp","The carrier's share of the power"],["x","Note"]]);U.el("div","cap","Time (the transmitted signal)",el);var tv=U.svg(el,680,130);U.el("div","cap","The spectrum around the carrier",el);var sv=U.svg(el,680,180);
 function draw(){var fm=k.v("fm"),m=k.v("m"),dev=k.v("dev"),beta=dev/fm,lines=[],bw,cp,note="",i,p=[];
  if(mode==="am"){lines=[[0,1],[-fm,m/2],[fm,m/2]];bw=2*fm;cp=1/(1+m*m/2);note=m>1?"Overmodulation: the envelope flips and the audio distorts":"The information is only in the two sides";}
  else if(mode==="fm"){var N=Math.ceil(beta+4);for(var n=-N;n<=N;n++){var j=U.besselJ(Math.abs(n),beta)*(n<0&&n%2?-1:1);if(Math.abs(j)>0.01)lines.push([n*fm,Math.abs(j)]);}bw=2*(dev+fm);cp=Math.pow(U.besselJ(0,beta),2);note="β = "+beta.toFixed(2)+(Math.abs(beta-2.405)<0.15?" — the carrier almost disappears!":"");}
  else if(mode==="ssb"){lines=[[fm,1]];bw=fm;cp=0;note="No carrier and no second side: the most efficient in power and bandwidth";}
  else{lines=[[0,1]];bw=0.15;cp=1;note="The carrier is only switched on and off";}
  U.emit("analog",{mode:mode,cp:cp,m:m,beta:beta});c.set("bw",bw<1?"~"+(bw*1000).toFixed(0)+" Hz":bw.toFixed(1)+" kHz");c.set("cp",(cp*100).toFixed(0)+" %");c.set("x",note);
  var fc=40,fmd=2,key=[1,1,1,0,1,0,1,1,1,0,1,0,0,0];for(i=0;i<=1200;i++){var t=i/1200,v;
   if(mode==="am")v=(1+m*Math.cos(2*Math.PI*fmd*t))*Math.cos(2*Math.PI*fc*t)/(1+Math.max(m,0.01));else if(mode==="fm")v=Math.cos(2*Math.PI*fc*t+beta*Math.sin(2*Math.PI*fmd*t));else if(mode==="ssb")v=Math.cos(2*Math.PI*(fc+fmd)*t);else v=key[Math.floor(t*14)%14]*Math.cos(2*Math.PI*fc*t);p.push([20+t*640,65-50*v]);}
  tv.innerHTML='<line x1="20" y1="65" x2="660" y2="65" stroke="currentColor" stroke-opacity=".2"/><path d="'+U.path(p)+'" fill="none" stroke="'+C.amber+'" stroke-width="1.3"/>';
  var X=function(f){return 340+f/40*300;},s='<line x1="40" y1="150" x2="640" y2="150" stroke="currentColor" stroke-opacity=".6"/>';[-40,-20,0,20,40].forEach(function(f){s+=U.txt(X(f),168,(f>0?"+":"")+f+" kHz",{anchor:"middle",size:11});});
  lines.forEach(function(l){if(Math.abs(l[0])<=40)s+='<rect x="'+(X(l[0])-3)+'" y="'+(150-125*l[1])+'" width="6" height="'+(125*l[1])+'" fill="'+(l[0]===0?C.red:C.purple)+'"/>';});
  if(mode==="cw")s+='<path d="M'+(X(0)-25)+' 148 Q'+X(0)+' 120 '+(X(0)+25)+' 148" fill="none" stroke="'+C.purple+'" stroke-opacity=".6"/>';
  if(mode!=="cw"&&mode!=="ssb")s+='<path d="M'+X(-bw/2)+' 20 L'+X(bw/2)+' 20" stroke="'+C.teal+'" stroke-width="2"/>'+U.txt(X(0),14,"bandwidth",{anchor:"middle",fill:C.teal,size:11});sv.innerHTML=s;}
 draw();};

/* 15. constellation */
function cons(M,type){var p=[],i;if(type==="psk"){for(i=0;i<M;i++){var a=2*Math.PI*i/M+(M===4?Math.PI/4:0);p.push([Math.cos(a),Math.sin(a)]);}}else{var m=Math.sqrt(M),sc=Math.sqrt(2*(M-1)/3);for(i=0;i<m;i++)for(var j=0;j<m;j++)p.push([(2*i-m+1)/sc,(2*j-m+1)/sc]);}return p;}
var MODS={bpsk:[2,"psk",1],qpsk:[4,"psk",2],psk8:[8,"psk",3],qam16:[16,"qam",4],qam64:[64,"qam",6],qam256:[256,"qam",8]};
L.constellation=function(el){U.lab(el,"Lab: the constellation diagram and noise");
 var sg=U.seg(el,[["bpsk","BPSK"],["qpsk","QPSK"],["psk8","8PSK"],["qam16","16QAM"],["qam64","64QAM"],["qam256","256QAM"]],"qpsk",draw);
 var k=U.controls(el,[{id:"s",label:"Es/N0 (signal-to-noise ratio)",min:0,max:35,value:15,fmt:function(v){return v+" dB";}},{id:"r",label:"Phase error",min:0,max:45,value:0,fmt:function(v){return v+"°";}}],draw);
 var c=U.cards(el,[["k","Bits per symbol"],["eb","Eb/N0"],["ser","Symbol error rate"],["ber","Bit error rate (approximate)"]]);var sv=U.svg(el,680,380);
 function draw(){var md=MODS[sg.value],P=cons(md[0],md[1]),es=Math.pow(10,k.v("s")/10),sig=Math.sqrt(1/(2*es)),rot=k.v("r")*Math.PI/180,err=0,N=1500,pts="",cx=340,cy=190,R=120;
  for(var n=0;n<N;n++){var t=P[Math.floor(Math.random()*P.length)],x=t[0]*Math.cos(rot)-t[1]*Math.sin(rot)+sig*U.randn(),y=t[0]*Math.sin(rot)+t[1]*Math.cos(rot)+sig*U.randn(),best=0,bd=1e9;
   for(var q=0;q<P.length;q++){var dx=x-P[q][0],dy=y-P[q][1],dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=q;}}var ok=P[best]===t;if(!ok)err++;
   if(n<900&&Math.abs(x)<1.55&&Math.abs(y)<1.55)pts+='<circle cx="'+(cx+x*R).toFixed(1)+'" cy="'+(cy-y*R).toFixed(1)+'" r="1.6" fill="'+(ok?C.blue:C.red)+'" opacity=".6"/>';}
  var s='<line x1="'+(cx-180)+'" y1="'+cy+'" x2="'+(cx+180)+'" y2="'+cy+'" stroke="currentColor" stroke-opacity=".25"/><line x1="'+cx+'" y1="'+(cy-180)+'" x2="'+cx+'" y2="'+(cy+180)+'" stroke="currentColor" stroke-opacity=".25"/>'+pts;
  P.forEach(function(p){s+='<path d="M'+(cx+p[0]*R-5)+' '+(cy-p[1]*R)+' h10 M'+(cx+p[0]*R)+' '+(cy-p[1]*R-5)+' v10" stroke="currentColor" stroke-width="2"/>';});
  s+=U.txt(cx+185,cy+4,"I",{size:13})+U.txt(cx+6,cy-178,"Q",{size:13})+U.txt(20,370,"+ ideal points · blue: decided right · red: decided wrong",{size:11});sv.innerHTML=s;
  var ser=err/N;U.emit("constellation",{mod:sg.value,ser:ser,s:k.v("s"),r:k.v("r")});c.set("k",md[2]);c.set("eb",(k.v("s")-10*U.log10(md[2])).toFixed(1)+" dB");c.set("ser",(ser*100).toFixed(2)+" %",ser<0.001?"var(--ok)":(ser<0.05?"var(--warn)":"var(--bad)"));c.set("ber",(ser/md[2]*100).toFixed(3)+" %");}
 var b=U.el("button",null,"New noise",el);b.onclick=draw;draw();};

/* 16a. OFDM */
L.ofdm=function(el){U.lab(el,"Lab: orthogonal multicarrier (OFDM)");
 var k=U.controls(el,[{id:"n",label:"Number of subcarriers",min:1,max:24,value:8},{id:"d",label:"Spacing (1 = orthogonal)",min:0.5,max:1.5,step:0.05,value:1,fmt:function(v){return v.toFixed(2)+" × 1/T";}}],draw);
 var ch=U.checks(el,[{id:"each",label:"Show each carrier",value:1}],draw);var c=U.cards(el,[["bw","Total width ≈ N × Δf"],["isi","Interference at the peak of each carrier"]]);var sv=U.svg(el,680,230);
 function sinc(x){return Math.abs(x)<1e-9?1:Math.sin(Math.PI*x)/(Math.PI*x);}
 function draw(){var n=k.v("n"),d=k.v("d"),each=ch.v("each"),span=n*d+8,X=function(f){return 40+(f+4)/span*600;},Y=function(v){return 180-v*130;},s='<line x1="40" y1="180" x2="640" y2="180" stroke="currentColor" stroke-opacity=".5"/>',i,j,f;
  var tot=[];for(i=0;i<=600;i++){f=i/600*span-4;var p=0;for(j=0;j<n;j++){var v=sinc(f-j*d);p+=v*v;}tot.push([40+i,Y(Math.min(1.4,p)/1.4*1.0)]);}
  if(each)for(j=0;j<n;j++){var q=[];for(i=0;i<=600;i++){f=i/600*span-4;q.push([40+i,Y(sinc(f-j*d)/1.4)]);}s+='<path d="'+U.path(q)+'" fill="none" stroke="'+(j%2?C.purple:C.blue)+'" stroke-opacity=".6"/>';}
  s+='<path d="'+U.path(tot)+'" fill="none" stroke="'+C.amber+'" stroke-width="2.4"/>'+U.txt(40,205,"thin lines: each subcarrier (sinc) · thick: total power",{size:11});sv.innerHTML=s;
  var isi=0;for(j=1;j<n;j++){var x=sinc(j*d);isi+=x*x;}U.emit("ofdm",{isi:isi,n:n,d:d});c.set("bw",(n*d).toFixed(1)+" Δf");c.set("isi",isi<1e-6?"0 (orthogonal)":(10*U.log10(isi)).toFixed(1)+" dB",isi<1e-6?"var(--ok)":"var(--bad)");}
 draw();};

/* 16b. DSSS */
L.dsss=function(el){U.lab(el,"Lab: direct-sequence spread spectrum (DSSS)");
 var k=U.controls(el,[{id:"e",label:"Spreading factor",min:0,max:8,value:5,fmt:function(v){return "× "+Math.pow(2,v);}}],draw);var ch=U.checks(el,[{id:"j",label:"Add a narrow interferer",value:0}],draw);
 var c=U.cards(el,[["g","Processing gain"],["bw","Width after spreading"],["pk","Peak of the spread signal relative to the noise"]]);var sv=U.svg(el,680,330);
 function draw(){var sf=Math.pow(2,k.v("e")),jam=ch.v("j"),g=10*U.log10(sf);c.set("g",g.toFixed(1)+" dB");c.set("bw","× "+sf);var pk=10-g,flo=-10;c.set("pk",(pk-flo>0?"+":"")+(pk-flo).toFixed(1)+" dB",pk>flo?"var(--warn)":"var(--ok)");
  var panel=function(y0,title,parts){var Y=function(v){return y0+90-(U.clamp(v,-30,20)+30)/50*85;},s=U.txt(40,y0+8,title,{weight:600})+'<line x1="40" y1="'+(y0+90)+'" x2="640" y2="'+(y0+90)+'" stroke="currentColor" stroke-opacity=".4"/><line x1="40" y1="'+Y(flo)+'" x2="640" y2="'+Y(flo)+'" stroke="'+C.gray+'" stroke-dasharray="4 3"/>';
   parts.forEach(function(p){var w=Math.min(600,p[0]*2.2),x=340-w/2;s+='<rect x="'+x+'" y="'+Y(p[1])+'" width="'+w+'" height="'+(y0+90-Y(p[1]))+'" fill="'+p[2]+'" opacity=".55"/>';});return s;};
  var s=panel(10,"1) Original data (narrow)",[[4,10,C.amber]]);s+=panel(115,"2) After spreading — on air",[[4*sf,10-g,C.amber]].concat(jam?[[4,12,C.red]]:[]));
  s+=panel(220,"3) Receiver after despreading",[[4,10,C.amber]].concat(jam?[[4*sf,12-g,C.red]]:[]));s+=U.txt(640,22,"dashed: noise floor",{anchor:"end",size:11});sv.innerHTML=s;}
 draw();};

/* 16c. LoRa chirps */
L.lora=function(el){U.lab(el,"Lab: the LoRa chirp (spreading factor)");var BW=125;
 var k=U.controls(el,[{id:"sf",label:"Spreading factor (SF)",min:7,max:12,value:9,fmt:function(v){return "SF"+v;}}],draw);
 var sg=U.seg(el,[["125","BW 125 kHz"],["250","BW 250 kHz"],["500","BW 500 kHz"]],"125",function(v){BW=+v;draw();});
 var c=U.cards(el,[["ts","Symbol time 2^SF / BW"],["br","Bit rate"],["sen","Approximate sensitivity"],["n","Symbols in a 60 ms window"]]);var sv=U.svg(el,680,230);var seed=[];for(var i=0;i<200;i++)seed.push(Math.random());
 function draw(){var sf=k.v("sf"),Ts=Math.pow(2,sf)/BW,br=sf*BW*1000/Math.pow(2,sf)*4/5,req={7:-7.5,8:-10,9:-12.5,10:-15,11:-17.5,12:-20}[sf],sen=-174+10*U.log10(BW*1000)+6+req;
  c.set("ts",Ts.toFixed(2)+" ms");c.set("br",br>=1000?(br/1000).toFixed(2)+" kbps":Math.round(br)+" bps");c.set("sen",sen.toFixed(1)+" dBm");var win=60,ns=win/Ts;c.set("n",ns.toFixed(1));
  var X=function(t){return 40+t/win*600;},Y=function(f){return 190-(f+0.5)*170;},s='<rect x="40" y="20" width="600" height="170" fill="none" stroke="currentColor" stroke-opacity=".2"/>',t=0,idx=0;
  while(t<win&&idx<400){var type=idx<8?"up":(idx<10?"down":"data"),x0=X(t),x1=X(Math.min(win,t+Ts));
   if(type==="up")s+='<line x1="'+x0+'" y1="'+Y(-0.5)+'" x2="'+X(t+Ts)+'" y2="'+Y(0.5)+'" stroke="'+C.amber+'" stroke-width="1.8"/>';
   else if(type==="down")s+='<line x1="'+x0+'" y1="'+Y(0.5)+'" x2="'+X(t+Ts)+'" y2="'+Y(-0.5)+'" stroke="'+C.purple+'" stroke-width="1.8"/>';
   else{var st=seed[idx%200],tw=(1-st)*Ts;s+='<line x1="'+x0+'" y1="'+Y(st-0.5)+'" x2="'+X(t+tw)+'" y2="'+Y(0.5)+'" stroke="'+C.teal+'" stroke-width="1.8"/>';if(st>0.001)s+='<line x1="'+X(t+tw)+'" y1="'+Y(-0.5)+'" x2="'+X(t+Ts)+'" y2="'+Y(st-0.5)+'" stroke="'+C.teal+'" stroke-width="1.8"/>';}
   t+=Ts;idx++;}
  s='<defs><clipPath id="lcp"><rect x="40" y="20" width="600" height="170"/></clipPath></defs><g clip-path="url(#lcp)">'+s+'</g>'+U.txt(40,208,"0 ms",{size:11})+U.txt(640,208,"60 ms →  time",{anchor:"end",size:11})+U.txt(36,24,"+BW/2",{anchor:"end",size:11})+U.txt(36,192,"−BW/2",{anchor:"end",size:11})+U.txt(340,224,"orange: preamble up-chirps · purple: sync down-chirps · green: data (start point = value)",{anchor:"middle",size:11});sv.innerHTML=s;}
 draw();};

/* 17a. BER curves */
var BER={bpsk:function(e){return U.Q(Math.sqrt(2*e));},psk8:function(e){return 2/3*U.Q(Math.sqrt(6*e)*Math.sin(Math.PI/8));},qam16:function(e){return 4/4*(1-1/4)*U.Q(Math.sqrt(3*4*e/15));},qam64:function(e){return 4/6*(1-1/8)*U.Q(Math.sqrt(3*6*e/63));},qam256:function(e){return 4/8*(1-1/16)*U.Q(Math.sqrt(3*8*e/255));},fsk:function(e){return 0.5*Math.exp(-e/2);}};
var BN=[["bpsk","BPSK / QPSK",C.blue,1],["fsk","2FSK (non-coherent)",C.gray,1],["psk8","8PSK",C.teal,3],["qam16","16QAM",C.purple,4],["qam64","64QAM",C.amber,6],["qam256","256QAM",C.red,8]];
function reqEb(fn){for(var d=-2;d<40;d+=0.05){if(fn(Math.pow(10,d/10))<1e-5)return d;}return 99;}
L.ber=function(el){U.lab(el,"Lab: error curves — which modulation is strongest?");
 var k=U.controls(el,[{id:"e",label:"Eb/N0 (bit energy to noise)",min:0,max:24,step:0.5,value:10,fmt:function(v){return v+" dB";}}],draw);
 var c=U.cards(el,BN.map(function(b){return [b[0],b[1]];}));var sv=U.svg(el,680,320);U.el("div","legend","Each card: bit error rate at the chosen Eb/N0. Lower is better. Red dashed line: BER 1e-5.",el);
 function draw(){var e=k.v("e"),X=function(d){return 60+d/24*580;},Y=function(b){return 20+(-U.log10(U.clamp(b,1e-8,0.5))-0.3)/7.7*260;},s='';
  for(var p=1;p<=8;p++)s+='<line x1="60" y1="'+Y(Math.pow(10,-p))+'" x2="640" y2="'+Y(Math.pow(10,-p))+'" stroke="currentColor" stroke-opacity=".1"/>'+U.txt(54,Y(Math.pow(10,-p))+4,"1e-"+p,{anchor:"end",size:11});
  for(var d=0;d<=24;d+=4)s+=U.txt(X(d),300,d+" dB",{anchor:"middle",size:11});s+='<line x1="60" y1="'+Y(1e-5)+'" x2="640" y2="'+Y(1e-5)+'" stroke="'+C.red+'" stroke-dasharray="5 4" stroke-opacity=".7"/>';
  BN.forEach(function(b){var pts=[];for(var dd=0;dd<=24;dd+=0.25)pts.push([X(dd),Y(BER[b[0]](Math.pow(10,dd/10)))]);s+='<path d="'+U.path(pts)+'" fill="none" stroke="'+b[2]+'" stroke-width="2"/>';var v=BER[b[0]](Math.pow(10,e/10));c.set(b[0],v<1e-8?"< 1e-8":v.toExponential(1),b[2]);});
  s+='<line x1="'+X(e)+'" y1="20" x2="'+X(e)+'" y2="282" stroke="currentColor" stroke-dasharray="3 3"/>';sv.innerHTML=s;}
 draw();};

/* 17b. Shannon */
L.shannon=function(el){U.lab(el,"Lab: the Shannon limit — the maximum possible speed");
 var k=U.controls(el,[{id:"b",label:"Bandwidth",min:0,max:100,value:40,fmt:function(v){return U.fmtHz(Math.pow(10,3+v/100*5));}},{id:"s",label:"The signal-to-noise ratio",min:-10,max:40,value:15,fmt:function(v){return v+" dB";}}],draw);
 var c=U.cards(el,[["cap","Maximum capacity C"],["eff","bits/s per hertz"],["best","Roughly the best suitable modulation"]]);var sv=U.svg(el,680,270);
 function draw(){var B=Math.pow(10,3+k.v("b")/100*5),snr=k.v("s"),C2=B*Math.log2(1+Math.pow(10,snr/10)),eff=C2/B;c.set("cap",U.fmtHz(C2).replace("Hz","bps"));c.set("eff",eff.toFixed(2));
  var pts=BN.filter(function(b){return b[0]!=="fsk";}).map(function(b){return [b[1],b[3],reqEb(BER[b[0]])+10*U.log10(b[3]),b[2]];}),best="Nothing (the noise is higher)";pts.forEach(function(p){if(p[2]<=snr)best=p[0];});c.set("best",best);U.emit("shannon",{best:best,eff:eff,snr:snr});
  var X=function(d){return 60+(d+10)/50*580;},Y=function(e){return 240-e/12*220;},s='',cv=[];for(var d=-10;d<=40;d+=0.5)cv.push([X(d),Y(Math.log2(1+Math.pow(10,d/10)))]);
  for(var e=0;e<=12;e+=2)s+='<line x1="60" y1="'+Y(e)+'" x2="640" y2="'+Y(e)+'" stroke="currentColor" stroke-opacity=".08"/>'+U.txt(54,Y(e)+4,e,{anchor:"end",size:11});for(d=-10;d<=40;d+=10)s+=U.txt(X(d),258,d+" dB",{anchor:"middle",size:11});
  s+='<path d="'+U.path(cv)+'" fill="none" stroke="currentColor" stroke-width="2"/>'+U.txt(X(30),Y(10.6),"Shannon limit",{size:12});
  pts.forEach(function(p){s+='<circle cx="'+X(p[2])+'" cy="'+Y(p[1])+'" r="6" fill="'+p[3]+'"/>'+U.txt(X(p[2])+9,Y(p[1])+4,p[0],{size:11});});
  s+='<circle cx="'+X(snr)+'" cy="'+Y(eff)+'" r="5" fill="none" stroke="'+C.red+'" stroke-width="2"/><line x1="'+X(snr)+'" y1="20" x2="'+X(snr)+'" y2="240" stroke="'+C.red+'" stroke-dasharray="3 3"/>'+U.txt(64,30,"bits/s/Hz",{size:11});sv.innerHTML=s;}
 draw();};

/* 18. multiple access */
L.access=function(el){U.lab(el,"Lab: sharing the channel between users");
 var D={fdma:"Each user has their own frequency all the time (analog radio, handheld radio channels).",tdma:"Everyone on the same frequency, with each user taking a turn in a time slot (DMR, TETRA).",gsm:"A mix: several frequencies, each divided in time (GSM: 8 slots per frequency).",cdma:"Everyone on the same frequency at the same time, separated by a code specific to each user (3G, GPS).",ofdma:"A small grid of time-and-frequency squares the tower allocates every millisecond (4G and 5G, Wi-Fi 6).",fhss:"Each user hops between frequencies in their own pattern (Bluetooth, drone control links)."};
 var sg=U.seg(el,[["fdma","FDMA"],["tdma","TDMA"],["gsm","FDMA+TDMA"],["cdma","CDMA"],["ofdma","OFDMA"],["fhss","FHSS"]],"fdma",draw);var note=U.el("div","note","",el);var sv=U.svg(el,680,300);
 var cols=[C.amber,C.purple,C.teal,C.red];
 function draw(){U.emit("access",{m:sg.value});var m=sg.value,NT=16,NF=8,cw=36,chh=30,x0=60,y0=20,s="",t,f,u;note.textContent=D[m];
  var cell=function(t,f,col,op){return '<rect x="'+(x0+t*cw+1)+'" y="'+(y0+(NF-1-f)*chh+1)+'" width="'+(cw-2)+'" height="'+(chh-2)+'" fill="'+col+'" opacity="'+(op||0.85)+'" rx="3"/>';};
  for(t=0;t<NT;t++)for(f=0;f<NF;f++){if(m==="fdma"){if(f<4)s+=cell(t,f*2,cols[f]);}else if(m==="tdma"){s+=f===3?cell(t,f,cols[t%4]):"";}else if(m==="gsm"){if(f%2===0)s+=cell(t,f,cols[(t+f/2)%4]);}else if(m==="ofdma"){u=Math.floor(Math.abs(Math.sin(t*12.9898+f*78.233)*43758.5453))%5;if(u<4)s+=cell(t,f,cols[u]);}}
  if(m==="cdma"){for(u=0;u<4;u++)s+='<rect x="'+(x0+1)+'" y="'+(y0+1+u*2)+'" width="'+(NT*cw-2)+'" height="'+(NF*chh-2-u*4)+'" fill="'+cols[u]+'" opacity=".22"/>';s+=U.txt(x0+NT*cw/2,y0+NF*chh/2,"all users overlap — separated by code",{anchor:"middle",weight:600});}
  if(m==="fhss"){for(u=0;u<3;u++)for(t=0;t<NT;t++){f=Math.floor(Math.abs(Math.sin((t+1)*(u+3)*7.13)*1000))%NF;s+=cell(t,f,cols[u]);}}
  s+='<rect x="'+x0+'" y="'+y0+'" width="'+NT*cw+'" height="'+NF*chh+'" fill="none" stroke="currentColor" stroke-opacity=".3"/>'+U.txt(x0+NT*cw,y0+NF*chh+20,"time →",{anchor:"end"})+U.txt(x0-8,y0+10,"freq ↑",{anchor:"end"});
  s+=U.txt(x0,y0+NF*chh+40,"colors = 4 different users",{size:11});sv.innerHTML=s;}
 draw();};
})();
