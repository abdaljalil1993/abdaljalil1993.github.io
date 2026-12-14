(function(){
"use strict";
var L=window.LABS,C=U.C;

/* 19a. FEC */
function hamEnc(d){var p1=d[0]^d[1]^d[3],p2=d[0]^d[2]^d[3],p3=d[1]^d[2]^d[3];return [p1,p2,d[0],p3,d[1],d[2],d[3]];}
function hamDec(c){c=c.slice();var s1=c[0]^c[2]^c[4]^c[6],s2=c[1]^c[2]^c[5]^c[6],s3=c[3]^c[4]^c[5]^c[6],pos=s1+2*s2+4*s3;if(pos)c[pos-1]^=1;return [c[2],c[4],c[5],c[6]];}
function encode(s,bits){var o=[],i;if(s==="none")return bits.slice();if(s==="rep3"){bits.forEach(function(b){o.push(b,b,b);});return o;}for(i=0;i<bits.length;i+=4)o=o.concat(hamEnc(bits.slice(i,i+4)));return o;}
function decode(s,c){var o=[],i;if(s==="none")return c.slice();if(s==="rep3"){for(i=0;i<c.length;i+=3)o.push(c[i]+c[i+1]+c[i+2]>=2?1:0);return o;}for(i=0;i<c.length;i+=7)o=o.concat(hamDec(c.slice(i,i+7)));return o;}
L.fec=function(el){U.lab(el,"Lab: error correction");
 var sg=U.seg(el,[["none","No protection"],["rep3","Repetition ×3"],["ham","Hamming (7,4)"]],"ham",draw);
 var k=U.controls(el,[{id:"p",label:"Channel error rate",min:0,max:20,step:0.5,value:3,fmt:function(v){return v+" %";}}],draw);
 var c=U.cards(el,[["raw","Actual channel errors"],["res","Errors after decoding"],["rate","Useful data ratio"],["air","Transmission time compared with no protection"]]);var sv=U.svg(el,680,200);
 var b=U.el("button",null,"New channel",el);b.onclick=draw;
 function draw(){var s=sg.value,p=k.v("p")/100,N=4000,info=[],i;for(i=0;i<N;i++)info.push(Math.random()<.5?1:0);var tx=encode(s,info),rx=tx.map(function(b){return Math.random()<p?b^1:b;}),dec=decode(s,rx);
  var ce=0,de=0;for(i=0;i<tx.length;i++)if(tx[i]!==rx[i])ce++;for(i=0;i<N;i++)if(info[i]!==dec[i])de++;var rate=s==="none"?1:(s==="rep3"?1/3:4/7);
  U.emit("fec",{s:s,p:p,res:de/N,raw:ce/tx.length});c.set("raw",(ce/tx.length*100).toFixed(2)+" %");c.set("res",(de/N*100).toFixed(2)+" %",de/N<p/3?"var(--ok)":"var(--bad)");c.set("rate",(rate*100).toFixed(0)+" %");c.set("air","× "+(1/rate).toFixed(2));
  var n=16,nc=s==="none"?16:(s==="rep3"?48:28),row=function(y,arr,ref,cnt,lab){var w=600/cnt,h=U.txt(0,y+16,lab,{size:12});for(var j=0;j<cnt;j++){var bad=ref&&arr[j]!==ref[j];h+='<rect x="'+(70+j*w+1)+'" y="'+y+'" width="'+(w-2)+'" height="24" rx="3" fill="'+(bad?C.red:(arr[j]?C.purple:C.gray))+'" opacity="'+(bad?1:.55)+'"/>'+(w>14?U.txt(70+j*w+w/2,y+16,arr[j],{anchor:"middle",size:11,fill:"#fff"}):"");}return h;};
  sv.innerHTML=row(10,info,null,n,"Sent")+row(70,rx,tx,nc,"On air")+row(130,dec,info,n,"Decoded")+U.txt(70,190,"red = wrong bit",{size:11});}
 draw();};

/* 19b. scrambler */
L.scramble=function(el){U.lab(el,"Lab: scrambling");
 var sg=U.seg(el,[["z","Consecutive zeros"],["o","Consecutive ones"],["a","Alternating 1010"],["r","Random"]],"z",draw);
 var c=U.cards(el,[["t1","Transitions before scrambling"],["t2","Transitions after scrambling"],["r1","Longest run before"],["r2","Longest run after"]]);var sv=U.svg(el,680,250);
 function stats(a){var t=0,run=1,mr=1;for(var i=1;i<a.length;i++){if(a[i]!==a[i-1]){t++;run=1;}else{run++;mr=Math.max(mr,run);}}return [t,mr];}
 function draw(){var N=64,inp=[],pn=[],out=[],reg=[1,0,1,1,1,0,1],i;for(i=0;i<N;i++){var v=sg.value;inp.push(v==="z"?0:v==="o"?1:v==="a"?i%2:(Math.random()<.5?1:0));var fb=reg[3]^reg[6];pn.push(fb);reg.unshift(fb);reg.pop();out.push(inp[i]^pn[i]);}
  var a=stats(inp),b=stats(out);U.emit("scramble",{v:sg.value,t1:a[0],t2:b[0]});c.set("t1",a[0]);c.set("t2",b[0]);c.set("r1",a[1]);c.set("r2",b[1]);
  var row=function(y,arr,lab,col){var w=600/N,p=[],h=U.txt(0,y+20,lab,{size:12});for(var j=0;j<N;j++){var yy=y+(arr[j]?4:30);p.push([70+j*w,yy],[70+(j+1)*w,yy]);}return h+'<path d="'+U.path(p)+'" fill="none" stroke="'+col+'" stroke-width="2"/>';};
  sv.innerHTML=row(10,inp,"Input",C.gray)+row(80,pn,"PN sequence",C.purple)+row(150,out,"Output (XOR)",C.amber)+U.txt(70,240,"receiver XORs again with the same sequence and gets the input back",{size:11});}
 draw();};

/* 19c. coding vs encryption */
L.crypto=function(el){U.lab(el,"Lab: coding versus encryption");
 var wrap=U.el("div",null,null,el);wrap.innerHTML='<div class="ctl"><label>Message</label><input type="text" maxlength="24" value="SAT IMAGE 042" style="font:inherit;padding:4px 8px;direction:ltr"><output></output><label>Sender\'s key</label><input type="text" maxlength="16" value="secret" style="font:inherit;padding:4px 8px;direction:ltr"><output></output><label>Key of whoever tries to read it</label><input type="text" maxlength="16" value="guess" style="font:inherit;padding:4px 8px;direction:ltr"><output></output></div>';
 var ins=wrap.querySelectorAll("input");var c=U.cards(el,[["enc","After coding (anyone can read it)"],["cip","After encryption (in hex)"],["dec","What the holder of the guessed key sees"]]);
 function ks(key,n){var h=2166136261;for(var i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}var o=[];for(var j=0;j<n;j++){h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;o.push(h&255);}return o;}
 function draw(){var m=ins[0].value,k1=ins[1].value,k2=ins[2].value,b=[],i;for(i=0;i<m.length;i++)b.push(m.charCodeAt(i)&255);
  c.set("enc",m+"  +parity");var s1=ks(k1,b.length),cip=b.map(function(x,i){return x^s1[i];});c.set("cip",cip.map(function(x){return ("0"+x.toString(16)).slice(-2);}).join(" "));
  var s2=ks(k2,b.length),dd=cip.map(function(x,i){var v=x^s2[i];return v>=32&&v<127?String.fromCharCode(v):"·";}).join("");c.set("dec",dd,k1===k2?"var(--ok)":"var(--bad)");U.emit("crypto",{match:k1===k2,changed:m!=="SAT IMAGE 042",k2:k2});}
 ins.forEach(function(i){i.addEventListener("input",draw);});draw();};

/* 20. Friis cascade */
L.friis=function(el){U.lab(el,"Lab: the order of stages and the noise figure (the Friis equation)");
 var sg=U.seg(el,[["a","Amplifier → cable → SDR"],["b","Cable → amplifier → SDR"],["c","No amplifier"]],"a",draw);
 var k=U.controls(el,[{id:"g",label:"LNA gain",min:10,max:40,value:30,fmt:function(v){return v+" dB";}},{id:"nf",label:"Amplifier noise",min:0.3,max:3,step:0.1,value:0.6,fmt:function(v){return v.toFixed(1)+" dB";}},{id:"cl",label:"Cable loss",min:0,max:10,step:0.5,value:3,fmt:function(v){return v+" dB";}},{id:"sn",label:"SDR device noise",min:2,max:15,step:0.5,value:6,fmt:function(v){return v+" dB";}},{id:"in",label:"SNR at the antenna",min:0,max:20,value:6,fmt:function(v){return v+" dB";}}],draw);
 var c=U.cards(el,[["nf","Total noise figure"],["out","SNR after the chain"],["dec","Does the image decode? (needs ~1 dB)"]]);var sv=U.svg(el,680,200);
 function draw(){var lin=function(d){return Math.pow(10,d/10);},lna={n:"LNA",g:lin(k.v("g")),f:lin(k.v("nf"))},cab={n:"Cable",g:lin(-k.v("cl")),f:lin(k.v("cl"))},sdr={n:"SDR",g:lin(20),f:lin(k.v("sn"))};
  var ch=sg.value==="a"?[lna,cab,sdr]:(sg.value==="b"?[cab,lna,sdr]:[cab,sdr]);var F=0,G=1,contrib=[];ch.forEach(function(s,i){var add=i===0?s.f:(s.f-1)/G;contrib.push([s.n,i===0?s.f-1:add]);F+=add;G*=s.g;});
  var nf=10*U.log10(F),out=k.v("in")-nf;U.emit("friis",{order:sg.value,out:out,nf:nf,cl:k.v("cl")});c.set("nf",nf.toFixed(2)+" dB");c.set("out",out.toFixed(1)+" dB",out>1?"var(--ok)":"var(--bad)");c.set("dec",out>1?"Yes":"No",out>1?"var(--ok)":"var(--bad)");
  var tot=contrib.reduce(function(a,b){return a+b[1];},0),x=60,s=U.txt(60,20,"share of total added noise by stage",{size:12}),cols=[C.amber,C.purple,C.teal];
  contrib.forEach(function(p,i){var w=560*p[1]/tot;s+='<rect x="'+x+'" y="34" width="'+Math.max(w,1)+'" height="40" fill="'+cols[i]+'"/>';if(w>50)s+=U.txt(x+w/2,58,p[0]+" "+Math.round(p[1]/tot*100)+"%",{anchor:"middle",fill:"#fff"});x+=w;});
  var bx=60;ch.forEach(function(st,i){s+='<rect x="'+bx+'" y="120" width="130" height="44" rx="8" fill="none" stroke="'+cols[i]+'" stroke-width="2"/>'+U.txt(bx+65,147,st.n,{anchor:"middle",weight:600});if(i<ch.length-1)s+='<path d="M'+(bx+132)+' 142 L'+(bx+168)+' 142" stroke="currentColor" stroke-width="1.5"/>';bx+=170;});
  sv.innerHTML=U.txt(0,147,"Antenna →",{size:12})+s;}
 draw();};
})();
