(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function rnd(a,b){return a+Math.random()*(b-a);}
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()||"#888";}
var CA="#378ADD",CB="#E24B4A",CC="#639922",CD="#EF9F27",CE="#7F77DD",COLS=[CA,CB,CC,CD,CE,"#1D9E75"];
function cv(el,w,h){var c=U.canvas(el,w,h);c.className="aicv";return c;}
function seeded(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};}

/* ---------- datasets in [0,1]^2 ---------- */
function gauss(r){return U.randn()*r;}
function data(kind,n){var P=[];n=n||120;
 for(var i=0;i<n;i++){var x,y,c;
  if(kind==="blobs"){c=i%2;x=(c?0.68:0.32)+gauss(0.11);y=(c?0.62:0.36)+gauss(0.11);}
  else if(kind==="circle"){x=Math.random();y=Math.random();var r=Math.hypot(x-.5,y-.5);c=r<0.28?0:1;if(Math.abs(r-0.28)<0.04){i--;continue;}}
  else if(kind==="xor"){x=Math.random();y=Math.random();if(Math.abs(x-.5)<.04||Math.abs(y-.5)<.04){i--;continue;}c=(x>.5)!==(y>.5)?1:0;}
  else if(kind==="spiral"){c=i%2;var t=(Math.floor(i/2)/(n/2))*3.2+0.3,a=t*1.9+(c?Math.PI:0);x=.5+Math.cos(a)*t*0.13+gauss(0.012);y=.5+Math.sin(a)*t*0.13+gauss(0.012);}
  else if(kind==="moons"){c=i%2;var th=Math.random()*Math.PI;if(c){x=.3+Math.cos(th)*.25;y=.42+Math.sin(th)*.25;}else{x=.55-Math.cos(th)*.25;y=.58-Math.sin(th)*.25;}x+=gauss(.03);y+=gauss(.03);}
  P.push([U.clamp(x,0.01,0.99),U.clamp(y,0.01,0.99),c]);}
 return P;}
function drawPts(g,P,W,H){P.forEach(function(p){g.beginPath();g.arc(p[0]*W,(1-p[1])*H,4.5,0,7);g.fillStyle=COLS[p[2]];g.fill();g.lineWidth=1.2;g.strokeStyle="#fff";g.stroke();});}
function region(g,W,H,f,step){step=step||6;for(var x=0;x<W;x+=step)for(var y=0;y<H;y+=step){var v=f((x+step/2)/W,1-(y+step/2)/H);g.fillStyle=typeof v==="number"?(v>0.5?"rgba(226,75,74,"+(0.08+0.3*(v-0.5))+")":"rgba(55,138,221,"+(0.08+0.3*(0.5-v))+")"):v;g.fillRect(x,y,step,step);}}

/* ================= 1) rules vs learning ================= */
L.mlintro=function(el){U.lab(el,"A rule you write, or a model that learns by itself?");
 U.el("p","cap","120 devices: the horizontal axis is CPU temperature, the vertical is the device's age in years. Red ones failed within a month. Write a rule with the two sliders, then let the machine learn.",el);
 var P=[];for(var i=0;i<120;i++){var t=Math.random(),a=Math.random(),z=3.2*t+2.4*a-2.9+gauss(0.55);P.push([t,a,z>0?1:0]);}
 var c=cv(el,560,340),g=c.getContext("2d"),ctl=U.controls(el,[{id:"t",label:"Temperature limit",min:30,max:95,value:80,fmt:function(v){return v+" °C";}},{id:"a",label:"Age limit",min:0,max:10,value:8,step:0.5,fmt:function(v){return v+" years";}}],draw);
 var row=U.el("div","seg",null,el),lb=U.el("button","btn primary","🤖 Let the machine learn",row);lb.type="button";var cards=U.cards(el,[["r","Your rule's accuracy"],["m","The model's accuracy"]]),w=[0,0,0],learned=false,st={};
 function acc(f){var ok=0;P.forEach(function(p){if((f(p[0],p[1])?1:0)===p[2])ok++;});return Math.round(ok/P.length*100);}
 function rule(x,y){return (30+x*65)>ctl.v("t")||y*10>ctl.v("a");}
 function sig(z){return 1/(1+Math.exp(-z));}
 function draw(){var W=c.width,H=c.height;g.clearRect(0,0,W,H);
  if(learned)region(g,W,H,function(x,y){return sig(w[0]*x+w[1]*y+w[2]);},8);
  var tx=(ctl.v("t")-30)/65*W,ay=H-ctl.v("a")/10*H;g.fillStyle="rgba(239,159,39,.12)";g.fillRect(tx,0,W-tx,H);g.fillRect(0,0,tx,ay);g.strokeStyle=CD;g.setLineDash([6,4]);g.beginPath();g.moveTo(tx,0);g.lineTo(tx,H);g.moveTo(0,ay);g.lineTo(W,ay);g.stroke();g.setLineDash([]);
  drawPts(g,P,W,H);var r=acc(rule);cards.set("r",r+"%");st.rule=r;if(learned){var m=acc(function(x,y){return sig(w[0]*x+w[1]*y+w[2])>0.5;});cards.set("m",m+"%","var(--ok)");st.model=m;}U.emit("mlintro",st);}
 lb.onclick=function(){learned=true;w=[0,0,0];var it=0;(function step(){for(var k=0;k<40;k++){var gr=[0,0,0];P.forEach(function(p){var e=sig(w[0]*p[0]+w[1]*p[1]+w[2])-p[2];gr[0]+=e*p[0];gr[1]+=e*p[1];gr[2]+=e;});for(var j=0;j<3;j++)w[j]-=2.5*gr[j]/P.length;}draw();if(++it<60)requestAnimationFrame(step);})();};
 draw();};

/* ================= 2) linear regression + gradient descent ================= */
L.linreg=function(el){U.lab(el,"Linear regression: draw the best line, then let gradient descent find it");
 U.el("p","cap","Each point: an apartment's area (horizontal) and its price (vertical). Find the line that makes the sum of squared errors as small as possible.",el);
 var P=[];for(var i=0;i<30;i++){var x=Math.random();P.push([x,U.clamp(0.15+0.65*x+gauss(0.07),0.02,0.98)]);}
 var c=cv(el,560,320),g=c.getContext("2d"),ctl=U.controls(el,[{id:"m",label:"The slope",min:-1,max:2,step:0.01,value:0.1},{id:"b",label:"Intercept",min:-0.5,max:1,step:0.01,value:0.6},{id:"lr",label:"The learning rate",min:0.05,max:2.2,step:0.05,value:0.5}],draw);
 var row=U.el("div","seg",null,el),gd=U.el("button","btn primary","⬇ Gradient descent",row),rs=U.el("button","btn","↺",row);gd.type=rs.type="button";var cards=U.cards(el,[["mse","Mean squared error (MSE)"],["best","Best possible"],["it","Steps"]]);
 var lc=cv(el,560,110),lg=lc.getContext("2d"),hist=[],st={};
 var n=P.length,sx=0,sy=0,sxx=0,sxy=0;P.forEach(function(p){sx+=p[0];sy+=p[1];sxx+=p[0]*p[0];sxy+=p[0]*p[1];});var BM=(n*sxy-sx*sy)/(n*sxx-sx*sx),BB=(sy-BM*sx)/n;
 function mse(m,b){var s=0;P.forEach(function(p){var e=m*p[0]+b-p[1];s+=e*e;});return s/n;}
 var best=mse(BM,BB);cards.set("best",best.toFixed(4));
 function draw(){var W=c.width,H=c.height,m=ctl.v("m"),b=ctl.v("b");g.clearRect(0,0,W,H);
  P.forEach(function(p){var yh=m*p[0]+b;g.strokeStyle="rgba(226,75,74,.55)";g.beginPath();g.moveTo(p[0]*W,(1-p[1])*H);g.lineTo(p[0]*W,(1-yh)*H);g.stroke();});
  g.strokeStyle=CA;g.lineWidth=3;g.beginPath();g.moveTo(0,(1-b)*H);g.lineTo(W,(1-(m+b))*H);g.stroke();g.lineWidth=1;
  P.forEach(function(p){g.beginPath();g.arc(p[0]*W,(1-p[1])*H,4,0,7);g.fillStyle=CD;g.fill();});
  var e=mse(m,b);cards.set("mse",e.toFixed(4),e<best*1.05?"var(--ok)":"");st.mse=e;st.close=e<best*1.1;U.emit("linreg",st);
  lg.clearRect(0,0,lc.width,lc.height);if(hist.length>1){var mx=Math.max.apply(null,hist.slice(0,5).concat([best*2]));lg.strokeStyle=CC;lg.lineWidth=2;lg.beginPath();hist.forEach(function(h,i){var X=i/(Math.max(hist.length-1,1))*lc.width,Y=lc.height-Math.min(1,h/mx)*(lc.height-10)-5;i?lg.lineTo(X,Y):lg.moveTo(X,Y);});lg.stroke();lg.fillStyle=css("--text");lg.font="12px sans-serif";lg.direction="ltr";lg.fillText("Error curve over the steps",lc.width-8,16);}}
 var timer=null;gd.onclick=function(){if(timer)return;hist=[mse(ctl.v("m"),ctl.v("b"))];var it=0;timer=setInterval(function(){var m=ctl.v("m"),b=ctl.v("b"),gm=0,gb=0;P.forEach(function(p){var e=m*p[0]+b-p[1];gm+=2*e*p[0]/n;gb+=2*e/n;});var lr=ctl.v("lr");m-=lr*gm;b-=lr*gb;
   if(!isFinite(m)||Math.abs(m)>50){clearInterval(timer);timer=null;cards.set("it","It blew up! 💥","var(--bad)");st.diverged=1;U.emit("linreg",st);ctl.set("m",0.1);ctl.set("b",0.6);draw();return;}
   ctl.set("m",U.clamp(m,-1,2));ctl.set("b",U.clamp(b,-0.5,1));hist.push(mse(m,b));it++;cards.set("it",String(it));draw();if(it>=80){clearInterval(timer);timer=null;st.gd=1;U.emit("linreg",st);}},40);};
 rs.onclick=function(){if(timer){clearInterval(timer);timer=null;}ctl.set("m",0.1);ctl.set("b",0.6);hist=[];cards.set("it","0");draw();};
 draw();};

/* ================= 3) kNN ================= */
L.knn=function(el){U.lab(el,"k-nearest neighbors (k-NN): click to add points");var P=data("blobs",40),cls=0,st={added:0};
 var top=U.el("div","seg",null,el);var cs=U.seg(top,[["0","🔵 Add blue"],["1","🔴 Add red"],["q","❓ Ask about a point"]],"0",function(v){cls=v;},"cls");
 var ds=U.seg(el,[["blobs","Two groups"],["moons","Two moons"],["xor","XOR"],["clear","Clear"]],"blobs",function(v){P=v==="clear"?[]:data(v,60);q=null;draw();},"ds");
 var c=cv(el,520,360),g=c.getContext("2d"),ctl=U.controls(el,[{id:"k",label:"k (number of neighbors)",min:1,max:25,step:2,value:3}],draw),info=U.el("div","note",null,el),q=null;
 function pred(x,y,k,ret){var d=P.map(function(p){return [Math.hypot(p[0]-x,p[1]-y),p];}).sort(function(a,b){return a[0]-b[0];}).slice(0,k);if(ret)return d;var v=0;d.forEach(function(e){v+=e[1][2];});return d.length?v/d.length:0.5;}
 function draw(){var W=c.width,H=c.height,k=ctl.v("k");g.clearRect(0,0,W,H);if(P.length)region(g,W,H,function(x,y){return pred(x,y,k);},10);drawPts(g,P,W,H);
  if(q){var nb=pred(q[0],q[1],k,true),v=0;nb.forEach(function(e){v+=e[1][2];g.strokeStyle="rgba(127,119,221,.8)";g.beginPath();g.moveTo(q[0]*W,(1-q[1])*H);g.lineTo(e[1][0]*W,(1-e[1][1])*H);g.stroke();});
   g.beginPath();g.arc(q[0]*W,(1-q[1])*H,8,0,7);g.fillStyle="#fff";g.fill();g.strokeStyle="#000";g.lineWidth=2;g.stroke();g.lineWidth=1;var red=v>nb.length/2;info.innerHTML="Nearest"+k+": "+v+" red and "+(nb.length-v)+" blue → classified as <b style=\"color:"+(red?CB:CA)+"\">"+(red?"Red":"Blue")+"</b>";st.asked=1;}
  st.k=k;U.emit("knn",st);}
 c.onclick=function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height;if(cls==="q"){q=[x,y];}else{P.push([x,y,+cls]);st.added++;}draw();};
 draw();U.el("p","cap","Notice: k=1 memorizes every point (jagged, noise-sensitive boundaries), and a large k smooths the boundaries. There's no \"training\" here: the model is the data itself.",el);};

/* ================= 4) decision tree ================= */
function gini(P){if(!P.length)return 0;var a=0;P.forEach(function(p){a+=p[2];});var p1=a/P.length;return 1-p1*p1-(1-p1)*(1-p1);}
function buildTree(P,d,maxd,minn){var a=0;P.forEach(function(p){a+=p[2];});var node={n:P.length,p:P.length?a/P.length:0.5};if(d>=maxd||P.length<minn||node.p===0||node.p===1)return node;
 var best=null,g0=gini(P);[0,1].forEach(function(f){var vs=P.map(function(p){return p[f];}).sort(function(x,y){return x-y;});for(var i=1;i<vs.length;i++){if(vs[i]===vs[i-1])continue;var t=(vs[i]+vs[i-1])/2,l=P.filter(function(p){return p[f]<t;}),r=P.filter(function(p){return p[f]>=t;});var gg=(l.length*gini(l)+r.length*gini(r))/P.length;if(!best||gg<best.g)best={g:gg,f:f,t:t,l:l,r:r};}});
 if(!best||best.g>=g0-1e-9)return node;node.f=best.f;node.t=best.t;node.L=buildTree(best.l,d+1,maxd,minn);node.R=buildTree(best.r,d+1,maxd,minn);return node;}
function treePred(n,x,y){while(n.L){n=(n.f?y:x)<n.t?n.L:n.R;}return n.p;}
L.tree=function(el){U.lab(el,"Decision tree: yes/no questions split the data");var names=["The heat","Vibration"],P=data("moons",160),st={};
 var ds=U.seg(el,[["moons","Two moons"],["blobs","Two groups"],["xor","XOR"],["circle","Circle"]],"moons",function(v){P=data(v,160);draw();},"ds");
 var c=cv(el,520,340),g=c.getContext("2d"),ctl=U.controls(el,[{id:"d",label:"Maximum depth",min:1,max:10,value:2}],draw),cards=U.cards(el,[["acc","Training accuracy"],["lv","Number of leaves"]]),tx=U.el("div","code",null,el);
 function leaves(n){return n.L?leaves(n.L)+leaves(n.R):1;}
 function txt(n,ind){if(!n.L)return ind+"→ "+(n.p>=0.5?"Fault 🔴":"Healthy 🔵")+" ("+Math.round(Math.max(n.p,1-n.p)*100)+"% of"+n.n+")\n";return ind+"If"+names[n.f]+" < "+n.t.toFixed(2)+":\n"+txt(n.L,ind+"   ")+ind+"Else:\n"+txt(n.R,ind+"   ");}
 function draw(){var W=c.width,H=c.height,T=buildTree(P,0,ctl.v("d"),2);g.clearRect(0,0,W,H);region(g,W,H,function(x,y){return treePred(T,x,y);},6);drawPts(g,P,W,H);
  var ok=0;P.forEach(function(p){if((treePred(T,p[0],p[1])>=0.5?1:0)===p[2])ok++;});var a=Math.round(ok/P.length*100);cards.set("acc",a+"%");cards.set("lv",String(leaves(T)));tx.dir="rtl";tx.style.textAlign="right";tx.textContent=txt(T,"");st.d=ctl.v("d");st.acc=a;if(st.d>=8&&a>=99)st.memo=1;U.emit("tree",st);}
 draw();U.el("p","cap","A big depth = 100% training accuracy, but the tree \"memorizes\" the noise and fails on new data. That's why hundreds of trees are combined in a \"random forest\".",el);};

/* ================= 5) metrics ================= */
L.metrics=function(el){U.lab(el,"The threshold and the confusion matrix: a fault detector on 200 devices");
 var R=seeded(7),S=[];for(var i=0;i<200;i++){var pos=i<40,s=pos?U.clamp(0.68+(R()-0.5)*0.55+(R()-0.5)*0.3,0,1):U.clamp(0.3+(R()-0.5)*0.6+(R()-0.5)*0.25,0,1);S.push([s,pos?1:0]);}
 var ctl=U.controls(el,[{id:"t",label:"Alarm threshold",min:0.05,max:0.95,step:0.01,value:0.5}],draw),wrap=U.el("div","apicols",null,el),cm=U.el("div",null,null,wrap),rc=U.el("div",null,null,wrap);var c=cv(rc,300,260),g=c.getContext("2d"),hc=cv(el,560,120),hg=hc.getContext("2d"),cards=U.cards(el,[["acc","Accuracy"],["pre","Precision"],["rec","Recall"],["f1","F1"]]),st={};
 function cnt(t){var tp=0,fp=0,fn=0,tn=0;S.forEach(function(s){var p=s[0]>=t;if(p&&s[1])tp++;else if(p)fp++;else if(s[1])fn++;else tn++;});return [tp,fp,fn,tn];}
 var roc=[];for(var t=1;t>=0;t-=0.01){var k=cnt(t);roc.push([k[1]/160,k[0]/40]);}
 function draw(){var t=ctl.v("t"),k=cnt(t),tp=k[0],fp=k[1],fn=k[2],tn=k[3],pre=tp/(tp+fp||1),rec=tp/(tp+fn||1),f1=2*pre*rec/(pre+rec||1);
  cm.innerHTML='<table class="t cm"><tr><th></th><th>Predicted: fault</th><th>Predicted: healthy</th></tr><tr><th>Actually faulty (40)</th><td class="tp">TP<br><b>'+tp+'</b></td><td class="fn">FN missed!<br><b>'+fn+'</b></td></tr><tr><th>Actually healthy (160)</th><td class="fp">FP false alarm<br><b>'+fp+'</b></td><td class="tn">TN<br><b>'+tn+'</b></td></tr></table>';
  cards.set("acc",Math.round((tp+tn)/2)+"%");cards.set("pre",Math.round(pre*100)+"%");cards.set("rec",Math.round(rec*100)+"%");cards.set("f1",f1.toFixed(2));
  var W=c.width,H=c.height;g.clearRect(0,0,W,H);g.strokeStyle=css("--border2");g.strokeRect(20,10,W-30,H-30);g.setLineDash([4,4]);g.beginPath();g.moveTo(20,H-20);g.lineTo(W-10,10);g.stroke();g.setLineDash([]);g.strokeStyle=CE;g.lineWidth=2;g.beginPath();roc.forEach(function(p,i){var X=20+p[0]*(W-30),Y=H-20-p[1]*(H-30);i?g.lineTo(X,Y):g.moveTo(X,Y);});g.stroke();g.lineWidth=1;
  g.beginPath();g.arc(20+fp/160*(W-30),H-20-tp/40*(H-30),6,0,7);g.fillStyle=CD;g.fill();g.fillStyle=css("--text");g.font="11px sans-serif";g.fillText("ROC",26,24);
  var HW=hc.width,HH=hc.height;hg.clearRect(0,0,HW,HH);for(var b=0;b<40;b++){var lo=b/40,hi=(b+1)/40,a=S.filter(function(s){return s[1]===0&&s[0]>=lo&&s[0]<hi;}).length,d=S.filter(function(s){return s[1]===1&&s[0]>=lo&&s[0]<hi;}).length;hg.fillStyle="rgba(55,138,221,.7)";hg.fillRect(b/40*HW,HH-a*6,HW/40-1,a*6);hg.fillStyle="rgba(226,75,74,.75)";hg.fillRect(b/40*HW,HH-d*6-a*6,HW/40-1,d*6);}
  hg.strokeStyle=CD;hg.lineWidth=3;hg.beginPath();hg.moveTo(t*HW,0);hg.lineTo(t*HW,HH);hg.stroke();hg.lineWidth=1;
  st.t=t;if(rec>=0.95)st.hiRec=1;if(pre>=0.95)st.hiPre=1;U.emit("metrics",st);}
 draw();};

/* ================= 6) overfitting ================= */
function polyfit(X,Y,d,lam){var n=d+1,A=[],b=[];for(var i=0;i<n;i++){A.push(new Array(n).fill(0));b.push(0);}
 X.forEach(function(x,k){var p=[];for(var i=0;i<n;i++)p.push(Math.pow(x,i));for(i=0;i<n;i++){b[i]+=p[i]*Y[k];for(var j=0;j<n;j++)A[i][j]+=p[i]*p[j];}});for(i=0;i<n;i++)A[i][i]+=lam;
 for(i=0;i<n;i++){var mx=i;for(var r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[mx][i]))mx=r;var t=A[i];A[i]=A[mx];A[mx]=t;var tb=b[i];b[i]=b[mx];b[mx]=tb;for(r=i+1;r<n;r++){var f=A[r][i]/A[i][i];for(var c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i];}}
 var w=new Array(n).fill(0);for(i=n-1;i>=0;i--){var s=b[i];for(var j2=i+1;j2<n;j2++)s-=A[i][j2]*w[j2];w[i]=s/A[i][i];}return w;}
function pv(w,x){var s=0;for(var i=w.length-1;i>=0;i--)s=s*x+w[i];return s;}
L.overfit=function(el){U.lab(el,"Overfitting: memorizing or understanding?");var f=function(x){return Math.sin(x*2.6)*0.6;};
 function mk(n){var a=[];for(var i=0;i<n;i++){var x=rnd(-1,1);a.push([x,f(x)+gauss(0.12)]);}return a;}var TR=mk(14),TE=mk(40);
 var c=cv(el,560,300),g=c.getContext("2d"),ctl=U.controls(el,[{id:"d",label:"Polynomial degree (model complexity)",min:1,max:13,value:1}],draw),cards=U.cards(el,[["tr","Training error"],["te","Test error (new data)"],["v","Verdict"]]),cc=cv(el,560,130),cg=cc.getContext("2d");
 var curve=[];for(var d=1;d<=13;d++){var w=polyfit(TR.map(function(p){return p[0];}),TR.map(function(p){return p[1];}),d,1e-6);curve.push([err(w,TR),err(w,TE)]);}
 function err(w,S){var s=0;S.forEach(function(p){var e=pv(w,p[0])-p[1];s+=e*e;});return s/S.length;}
 function X(x){return (x+1)/2*c.width;}function Y(y){return c.height/2-y*c.height/2.6;}
 function draw(){var d=ctl.v("d"),w=polyfit(TR.map(function(p){return p[0];}),TR.map(function(p){return p[1];}),d,1e-6),W=c.width,H=c.height;g.clearRect(0,0,W,H);
  g.strokeStyle="rgba(128,128,128,.5)";g.setLineDash([5,4]);g.beginPath();for(var i=0;i<=100;i++){var x=-1+i/50;i?g.lineTo(X(x),Y(f(x))):g.moveTo(X(x),Y(f(x)));}g.stroke();g.setLineDash([]);
  g.strokeStyle=CE;g.lineWidth=2.5;g.beginPath();for(i=0;i<=300;i++){x=-1+i/150;var y=U.clamp(pv(w,x),-1.4,1.4);i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y));}g.stroke();g.lineWidth=1;
  TE.forEach(function(p){g.beginPath();g.arc(X(p[0]),Y(p[1]),3,0,7);g.fillStyle="rgba(99,153,34,.6)";g.fill();});TR.forEach(function(p){g.beginPath();g.arc(X(p[0]),Y(p[1]),5,0,7);g.fillStyle=CD;g.fill();});
  var a=err(w,TR),b=err(w,TE);cards.set("tr",a.toFixed(4));cards.set("te",b.toFixed(4),b>0.06?"var(--bad)":b<0.03?"var(--ok)":"");cards.set("v",d<=2?"Underfitting (too simple)":b<0.03?"✓ Balanced":a<0.005?"⚠ Overfitting: memorizing the noise":"Acceptable");
  var CW=cc.width,CH=cc.height,mx=0.12;cg.clearRect(0,0,CW,CH);[[0,CD,"Training"],[1,CC,"Test"]].forEach(function(s,k){cg.strokeStyle=s[1];cg.lineWidth=2;cg.beginPath();curve.forEach(function(e,i){var xx=i/12*(CW-20)+10,yy=CH-10-Math.min(1,e[s[0]]/mx)*(CH-25);i?cg.lineTo(xx,yy):cg.moveTo(xx,yy);});cg.stroke();cg.fillStyle=s[1];cg.font="12px sans-serif";cg.direction="ltr";cg.fillText(s[2],CW-10,16+k*16);});
  cg.strokeStyle=css("--text");cg.lineWidth=1;cg.beginPath();var xx=(d-1)/12*(CW-20)+10;cg.moveTo(xx,0);cg.lineTo(xx,CH);cg.stroke();
  U.emit("overfit",{d:d,good:b<0.03&&d>2,over:a<0.005&&b>0.06});}
 draw();U.el("p","cap","Orange: the training data (14 points). Green: data the model hasn't seen. Dotted: the true law. Notice how the training error always falls, while the test error rises past a certain point.",el);};

/* ================= 7) neural network playground ================= */
function MLP(sizes,act){var W=[],B=[];for(var l=1;l<sizes.length;l++){var w=[],b=[];for(var j=0;j<sizes[l];j++){var r=[];for(var i=0;i<sizes[l-1];i++)r.push(gauss(Math.sqrt(2/sizes[l-1])));w.push(r);b.push(0);}W.push(w);B.push(b);}
 var f=act==="relu"?function(x){return x>0?x:0.01*x;}:Math.tanh,df=act==="relu"?function(y){return y>0?1:0.01;}:function(y){return 1-y*y;};
 function fwd(x){var A=[x];for(var l=0;l<W.length;l++){var o=[];for(var j=0;j<W[l].length;j++){var s=B[l][j];for(var i=0;i<A[l].length;i++)s+=W[l][j][i]*A[l][i];o.push(l===W.length-1?1/(1+Math.exp(-s)):f(s));}A.push(o);}return A;}
 function train(P,lr){var loss=0;for(var it=0;it<P.length;it++){var p=P[Math.floor(Math.random()*P.length)],x=[(p[0]-.5)*2,(p[1]-.5)*2],A=fwd(x),y=A[A.length-1][0],t=p[2];loss+=-(t*Math.log(y+1e-9)+(1-t)*Math.log(1-y+1e-9));
  var D=[[y-t]];for(var l=W.length-1;l>0;l--){var d=[];for(var i=0;i<W[l][0].length;i++){var s=0;for(var j=0;j<W[l].length;j++)s+=W[l][j][i]*D[0][j];d.push(s*df(A[l][i]));}D.unshift(d);}
  for(l=0;l<W.length;l++)for(j=0;j<W[l].length;j++){for(i=0;i<W[l][j].length;i++)W[l][j][i]-=lr*D[l][j]*A[l][i];B[l][j]-=lr*D[l][j];}}return loss/P.length;}
 return {fwd:fwd,train:train,W:W,pred:function(x,y){var A=fwd([(x-.5)*2,(y-.5)*2]);return A[A.length-1][0];}};}
L.nn=function(el){U.lab(el,"Neural network playground: train it before your eyes");var kind="circle",P=data(kind,200),net=null,run=false,ep=0,lh=[],st={};
 U.seg(el,[["circle","Circle"],["xor","XOR"],["moons","Two moons"],["spiral","Spiral (hard)"]],"circle",function(v){kind=v;P=data(v,v==="spiral"?240:200);reset();},"ds");
 var ctl=U.controls(el,[{id:"l",label:"Hidden layers",min:0,max:3,value:1},{id:"n",label:"Neurons per layer",min:1,max:10,value:2},{id:"lr",label:"The learning rate",min:0.005,max:0.3,step:0.005,value:0.05}],function(){reset();});
 var act=U.seg(el,[["tanh","tanh"],["relu","ReLU"]],"tanh",function(){reset();},"act");
 var row=U.el("div","seg",null,el),pl=U.el("button","btn primary","▶ Train",row),rs=U.el("button","btn","↺ Start over",row);pl.type=rs.type="button";
 var wrap=U.el("div","nnwrap",null,el),c=cv(wrap,380,380),g=c.getContext("2d"),net2=U.el("div",null,null,wrap),sv=U.svg(net2,260,260),lc=cv(net2,260,100),lg=lc.getContext("2d"),cards=U.cards(el,[["ep","Epochs"],["loss","Loss"],["acc","Accuracy"],["p","Number of parameters"]]);
 function sizes(){var s=[2];for(var i=0;i<ctl.v("l");i++)s.push(ctl.v("n"));s.push(1);return s;}
 function reset(){net=MLP(sizes(),act.value);ep=0;lh=[];var p=0;for(var l=0;l<net.W.length;l++)p+=net.W[l].length*(net.W[l][0].length+1);cards.set("p",String(p));draw();}
 function acc(){var ok=0;P.forEach(function(p){if((net.pred(p[0],p[1])>=.5?1:0)===p[2])ok++;});return ok/P.length;}
 function drawNet(){var s=sizes(),h="",X=function(l){return 20+l*(220/(s.length-1));},Y=function(l,j){return 130+(j-(s[l]-1)/2)*Math.min(24,230/s[l]);};
  for(var l=0;l<net.W.length;l++)for(var j=0;j<net.W[l].length;j++)for(var i=0;i<net.W[l][j].length;i++){var w=net.W[l][j][i];h+='<line x1="'+X(l)+'" y1="'+Y(l,i)+'" x2="'+X(l+1)+'" y2="'+Y(l+1,j)+'" stroke="'+(w>0?CA:CB)+'" stroke-width="'+Math.min(5,Math.abs(w)*1.5+0.3).toFixed(1)+'" opacity=".7"/>';}
  s.forEach(function(n,l){for(var j=0;j<n;j++)h+='<circle cx="'+X(l)+'" cy="'+Y(l,j)+'" r="8" fill="var(--surface2)" stroke="currentColor"/>';});sv.innerHTML=h;}
 function draw(){var W=c.width,H=c.height;g.clearRect(0,0,W,H);region(g,W,H,function(x,y){return net.pred(x,y);},8);drawPts(g,P,W,H);drawNet();
  var a=acc();cards.set("ep",String(ep));cards.set("acc",Math.round(a*100)+"%",a>0.95?"var(--ok)":"");if(lh.length)cards.set("loss",lh[lh.length-1].toFixed(3));
  lg.clearRect(0,0,lc.width,lc.height);if(lh.length>1){var mx=Math.max.apply(null,lh.slice(0,3));lg.strokeStyle=CC;lg.lineWidth=2;lg.beginPath();lh.forEach(function(v,i){var x=i/(lh.length-1)*lc.width,y=lc.height-v/mx*(lc.height-8)-4;i?lg.lineTo(x,y):lg.moveTo(x,y);});lg.stroke();}
  st.acc=Math.round(a*100);st.kind=kind;st.layers=ctl.v("l");if(a>0.95)st["solved_"+kind]=1;if(kind==="spiral"&&a>0.9)st.spiral=1;if(ctl.v("l")===0&&kind==="xor")st.linearXor=Math.round(a*100);U.emit("nn",st);}
 function loop(){if(!run)return;for(var k=0;k<3;k++){var lv=net.train(P,ctl.v("lr"));lh.push(lh.length?lh[lh.length-1]*0.9+lv*0.1:lv);ep++;}if(lh.length>300)lh=lh.slice(-300);draw();requestAnimationFrame(loop);}
 pl.onclick=function(){run=!run;pl.textContent=run?"⏸ Pause":"▶ Train";if(run)loop();};rs.onclick=function(){reset();};
 reset();U.el("p","cap","With no hidden layers the network can only draw a straight line: try XOR with zero layers, then with one layer of 4 neurons. Blue lines are positive weights, red are negative, and the thickness is the strength.",el);};

/* ================= 8) k-means ================= */
L.kmeans=function(el){U.lab(el,"k-means clustering: no labels, the machine discovers the groups");var P=[],C=[],A=[],st={steps:0};
 function gen(){P=[];var centers=[[.25,.3],[.7,.25],[.5,.75],[.2,.75],[.8,.7]].slice(0,Math.floor(rnd(3,6)));centers.forEach(function(cc){for(var i=0;i<45;i++)P.push([U.clamp(cc[0]+gauss(.07),0,1),U.clamp(cc[1]+gauss(.07),0,1),0]);});init();}
 function init(){C=[];for(var i=0;i<ctl.v("k");i++)C.push([rnd(.1,.9),rnd(.1,.9)]);A=P.map(function(){return -1;});st.steps=0;draw();}
 var c=cv(el,520,360),g=c.getContext("2d"),ctl=U.controls(el,[{id:"k",label:"The number of groups k",min:2,max:7,value:3}],function(){init();});
 var row=U.el("div","seg",null,el),s1=U.el("button","btn","1) Assign each point to the nearest center",row),s2=U.el("button","btn","2) Move the centers to the mean",row),au=U.el("button","btn primary","▶ Until it converges",row),nd=U.el("button","btn","New data",row);[s1,s2,au,nd].forEach(function(b){b.type="button";});var cards=U.cards(el,[["s","Steps"],["in","Within-cluster spread (lower = better)"]]);
 function assign(){var ch=0;P.forEach(function(p,i){var b=0,bd=9;C.forEach(function(cc,k){var d=Math.hypot(p[0]-cc[0],p[1]-cc[1]);if(d<bd){bd=d;b=k;}});if(A[i]!==b)ch++;A[i]=b;});return ch;}
 function move(){C=C.map(function(cc,k){var s=[0,0],n=0;P.forEach(function(p,i){if(A[i]===k){s[0]+=p[0];s[1]+=p[1];n++;}});return n?[s[0]/n,s[1]/n]:cc;});}
 function inertia(){var s=0;P.forEach(function(p,i){if(A[i]>=0){var cc=C[A[i]];s+=Math.pow(p[0]-cc[0],2)+Math.pow(p[1]-cc[1],2);}});return s;}
 function draw(){var W=c.width,H=c.height;g.clearRect(0,0,W,H);P.forEach(function(p,i){g.beginPath();g.arc(p[0]*W,(1-p[1])*H,4,0,7);g.fillStyle=A[i]<0?"#999":COLS[A[i]%COLS.length];g.fill();});
  C.forEach(function(cc,k){var x=cc[0]*W,y=(1-cc[1])*H;g.lineWidth=3;g.strokeStyle="#000";g.beginPath();g.moveTo(x-9,y-9);g.lineTo(x+9,y+9);g.moveTo(x+9,y-9);g.lineTo(x-9,y+9);g.stroke();g.strokeStyle=COLS[k%COLS.length];g.lineWidth=2;g.stroke();g.lineWidth=1;});
  cards.set("s",String(st.steps));cards.set("in",inertia().toFixed(2));U.emit("kmeans",st);}
 s1.onclick=function(){assign();st.steps++;draw();};s2.onclick=function(){move();st.steps++;draw();};
 au.onclick=function(){var n=0;(function f(){var ch=assign();move();st.steps++;draw();if(ch&&++n<30)setTimeout(f,350);else{st.conv=1;st.k=ctl.v("k");U.emit("kmeans",st);}})();};nd.onclick=gen;gen();
 U.el("p","cap","The algorithm doesn't know how many groups there are: you choose k. Try different numbers and notice when the spread stops dropping sharply (the \"elbow\").",el);};

/* ================= 9) convolution ================= */
var KER={edgeV:[[-1,0,1],[-2,0,2],[-1,0,1]],edgeH:[[-1,-2,-1],[0,0,0],[1,2,1]],blur:[[1,2,1],[2,4,2],[1,2,1]],sharp:[[0,-1,0],[-1,5,-1],[0,-1,0]],out:[[-1,-1,-1],[-1,8,-1],[-1,-1,-1]]};
L.conv=function(el){U.lab(el,"Convolution: how does a network see images? Draw with the mouse");var N=28,img=new Float32Array(N*N),st={};
 var ks=U.seg(el,[["edgeV","Vertical edges"],["edgeH","Horizontal edges"],["out","All edges"],["blur","Blur"],["sharp","Sharpen"]],"edgeV",function(){draw();},"k");
 var wrap=U.el("div","nnwrap",null,el),a=cv(wrap,280,280),b=cv(wrap,280,280),pc=cv(wrap,140,140),ga=a.getContext("2d"),gb=b.getContext("2d"),gp=pc.getContext("2d");
 var row=U.el("div","seg",null,el),clr=U.el("button","btn","Clear",row),d7=U.el("button","btn","Draw a 7",row);clr.type=d7.type="button";var kv=U.el("div","code",null,el);
 U.el("p","cap","Left: your drawing (28×28 pixels, like MNIST data). Middle: the result of sliding the 3×3 \"kernel\" over every pixel. Right: \"max pooling\" shrinks the image and keeps the strongest signals. A convolutional network learns hundreds of kernels by itself.",el);
 function conv(K){var o=new Float32Array(N*N),s=0;K.forEach(function(r){r.forEach(function(v){s+=v;});});s=s||1;for(var y=0;y<N;y++)for(var x=0;x<N;x++){var v=0;for(var j=-1;j<=1;j++)for(var i=-1;i<=1;i++){var xx=x+i,yy=y+j;if(xx>=0&&yy>=0&&xx<N&&yy<N)v+=img[yy*N+xx]*K[j+1][i+1];}o[y*N+x]=v/(s>1?s:1);}return o;}
 function paint(g,arr,n,sz,signed){for(var y=0;y<n;y++)for(var x=0;x<n;x++){var v=arr[y*n+x];if(signed){var m=Math.min(1,Math.abs(v)/2);g.fillStyle=v>=0?"rgba(239,159,39,"+m+")":"rgba(55,138,221,"+m+")";g.clearRect(x*sz,y*sz,sz,sz);}else{var c=Math.round(255-U.clamp(v,0,1)*255);g.fillStyle="rgb("+c+","+c+","+c+")";}g.fillRect(x*sz,y*sz,sz,sz);}}
 function draw(){paint(ga,img,N,10,false);var K=KER[ks.value],o=conv(K),signed=ks.value!=="blur";gb.fillStyle="#fff";gb.fillRect(0,0,280,280);paint(gb,o,N,10,signed);
  var M=N/2,p=new Float32Array(M*M);for(var y=0;y<M;y++)for(var x=0;x<M;x++){var mx=0;for(var j=0;j<2;j++)for(var i=0;i<2;i++){var v=Math.abs(o[(y*2+j)*N+x*2+i]);if(v>mx)mx=v;}p[y*M+x]=mx;}gp.fillStyle="#fff";gp.fillRect(0,0,140,140);paint(gp,p,M,10,false);
  kv.textContent="Kernel:\n"+K.map(function(r){return r.map(function(v){return (v>=0?" ":"")+v;}).join("  ");}).join("\n");st[ks.value]=1;st.n=Object.keys(st).length;U.emit("conv",st);}
 var down=false;function pt(e){var r=a.getBoundingClientRect(),t=e.touches?e.touches[0]:e,x=Math.floor((t.clientX-r.left)/r.width*N),y=Math.floor((t.clientY-r.top)/r.height*N);for(var j=-1;j<=1;j++)for(var i=-1;i<=1;i++){var xx=x+i,yy=y+j;if(xx>=0&&yy>=0&&xx<N&&yy<N)img[yy*N+xx]=Math.min(1,img[yy*N+xx]+(i||j?0.35:1));}draw();st.drew=1;}
 a.onmousedown=function(e){down=true;pt(e);};a.onmousemove=function(e){if(down)pt(e);};addEventListener("mouseup",function(){down=false;});a.addEventListener("touchstart",function(e){e.preventDefault();pt(e);},{passive:false});a.addEventListener("touchmove",function(e){e.preventDefault();pt(e);},{passive:false});
 clr.onclick=function(){img.fill(0);draw();};d7.onclick=function(){img.fill(0);for(var x=7;x<21;x++){img[6*N+x]=1;img[7*N+x]=1;}for(var y=8;y<23;y++){var xx=Math.round(20-(y-8)*0.55);img[y*N+xx]=1;img[y*N+xx-1]=1;}draw();};d7.onclick();};

/* ================= 10) language model ================= */
var CORPUS="networks connect devices together . routers connect networks to the internet . switches connect devices inside networks . servers store data and provide services . databases store data in tables . tables contain rows and columns . models learn from data . models predict the next word . neural networks learn from examples . more data improves models . sensors measure temperature and send data to servers . servers send alerts when temperature rises . engineers monitor networks every day . engineers fix faults quickly . strong passwords protect accounts . firewalls protect networks from attacks . backups protect data from loss . language models write text word by word . artificial intelligence helps engineers at work . engineers write code and test it . code reads data from sensors . routers assign addresses to devices .";
L.lm=function(el){U.lab(el,"How does a language model \"write\"? Predict the next word");
 var W=CORPUS.split(/\s+/).filter(Boolean),bi={};for(var i=0;i<W.length-1;i++){var a=W[i],b=W[i+1];bi[a]=bi[a]||{};bi[a][b]=(bi[a][b]||0)+1;}var st={gen:0};
 U.el("p","cap","This small model was trained on only"+W.length+" words about networks and data. It computes: after each word, what is the probability of every next word? Large models do the same thing with billions of parameters and thousands of words of context.",el);
 var ctl=U.controls(el,[{id:"t",label:"Temperature",min:0.1,max:2.5,step:0.1,value:0.8}],show),box=U.el("div","lmtext",null,el),bars=U.el("div","lmbars",null,el);
 var row=U.el("div","seg",null,el),nx=U.el("button","btn primary","➕ Next word",row),auto=U.el("button","btn","✍ Complete the sentence",row),rs=U.el("button","btn","↺",row);[nx,auto,rs].forEach(function(b){b.type="button";});
 var starts=["engineers","Model","The network","The server","Data"],seq=["engineers"];var ss=U.el("div","seg",null,el);starts.forEach(function(s){var b=U.el("button",null,"Start with:"+s,ss);b.type="button";b.onclick=function(){seq=[s];show();};});
 function probs(){var last=seq[seq.length-1],d=bi[last]||{},t=ctl.v("t"),ks=Object.keys(d);if(!ks.length)return [];var z=ks.map(function(k){return Math.pow(d[k],1/t);}),s=z.reduce(function(a,b){return a+b;},0);return ks.map(function(k,i){return [k,z[i]/s];}).sort(function(a,b){return b[1]-a[1];});}
 function show(){box.innerHTML=seq.map(function(w,i){return '<span class="tok t'+(i%5)+'">'+w+'</span>';}).join(" ");var p=probs();bars.innerHTML=p.length?p.slice(0,6).map(function(e){return '<div class="lb"><span>'+e[0]+'</span><i style="width:'+Math.round(e[1]*100)+'%"></i><b>'+Math.round(e[1]*100)+'%</b></div>';}).join(""):'<p class="cap">End of sentence.</p>';U.emit("lm",st);}
 function step(){var p=probs();if(!p.length)return false;var r=Math.random(),acc=0;for(var i=0;i<p.length;i++){acc+=p[i][1];if(r<=acc){seq.push(p[i][0]);break;}}if(i===p.length)seq.push(p[p.length-1][0]);st.gen++;if(ctl.v("t")>=2)st.hot=1;if(ctl.v("t")<=0.3)st.cold=1;show();return seq[seq.length-1]!==".";}
 nx.onclick=step;auto.onclick=function(){var n=0;(function f(){if(step()&&++n<14)setTimeout(f,220);})();};rs.onclick=function(){seq=[seq[0]];show();};show();
 U.el("p","cap","Low temperature: always picks the most likely (dull and repetitive). High: tries rare possibilities (creativity… or nonsense). This is exactly the temperature slider in model interfaces.",el);};

/* ---------- tokenizer view ---------- */
L.tokens=function(el){U.lab(el,"Tokens: how does a model cut up text?");var inp=document.createElement("textarea");inp.className="sqled";inp.rows=3;inp.value="Engineers are monitoring the wireless networks at the stations.";el.appendChild(inp);var out=U.el("div","lmtext",null,el),cards=U.cards(el,[["c","Characters"],["w","Words"],["t","Tokens (approx.)"]]);
 var PRE=["وال","بال","كال","فال","لل","ال","AND","ب","ف","ل","س"],SUF=["ات","ون","ين","ها","هم","كم","نا","ية","ة","ي"];
 function split(w){var out=[],p=null;for(var i=0;i<PRE.length;i++){if(w.indexOf(PRE[i])===0&&w.length-PRE[i].length>=3){p=PRE[i];w=w.slice(p.length);break;}}if(p)out.push(p);var s=null;for(i=0;i<SUF.length;i++){var x=SUF[i];if(w.length-x.length>=3&&w.slice(-x.length)===x){s=x;w=w.slice(0,-x.length);break;}}out.push(w);if(s)out.push(s);return out;}
 function run(){var t=inp.value,ws=t.match(/[\u0621-\u065F]+|[A-Za-z]+|\d+|[^\s]/g)||[],toks=[];ws.forEach(function(w){if(/^[\u0621-\u065F]+$/.test(w))toks=toks.concat(split(w));else if(/^[A-Za-z]+$/.test(w)&&w.length>6){toks.push(w.slice(0,4));toks.push(w.slice(4));}else toks.push(w);});
  out.innerHTML=toks.map(function(x,i){return '<span class="tok t'+(i%5)+'">'+x+'</span>';}).join("");cards.set("c",String(Array.from(t).length));cards.set("w",String(ws.length));cards.set("t",String(toks.length));U.emit("tokens",{n:toks.length});}
 inp.oninput=run;run();U.el("p","cap","An approximate split for illustration. Real tokenizers (BPE) learn the most frequent chunks. Arabic usually uses more tokens than English for the same meaning, which affects cost and context length.",el);};

/* ================= 11) RAG ================= */
var DOCS=[["Leave policy","Each employee is entitled to 21 days of paid annual leave, requested at least a week in advance through the HR system. Sick leave needs a medical report after two days."],["Working hours","Working hours are from 8 am to 3 pm, Sunday to Thursday. Lateness of more than a quarter of an hour is recorded."],["Passwords","A password must be at least 14 characters, and must be changed if a leak is suspected. Two-factor authentication is mandatory for all email accounts."],["Technical support","For any fault, open a ticket in the ticketing system or call extension 214. Urgent server faults are handled within an hour."],["Backups","The database is backed up every night at 2 am, and a weekly copy is kept off-site for three months."],["Personal devices","Connecting personal devices to the staff network is not allowed. There is an isolated guest network for phones."],["Travel","Travel allowances are paid after submitting receipts within two weeks of returning, with the direct manager's approval."],["Printers","Color printing needs department approval. The main printer is on the second floor next to accounting."],["The servers","Restarting servers during working hours is not allowed without permission from the IT manager. Scheduled maintenance is on Friday."],["Salaries","Salaries are paid on the 25th of every month. Questions go to the accounting department by email."]];
function nrm(s){return s.toLowerCase().replace(/[ً-ٟ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");}
var STOP=("in of on to from with is are was what when how where who the a an and or do does did i my me can should after before at have has it for much many").split(" ").map(nrm);
function toks(s){return nrm(s).split(/[^\u0621-\u064A\u0660-\u0669a-z0-9]+/i).filter(Boolean).map(function(w){if(/^[a-z]+$/.test(w)){if(w.length>4)w=w.replace(/ies$/,"y").replace(/(es|s)$/,"");return w;}w=w.replace(/^(وال|بال|فال|كال|لل|ال|و)/,"");if(w.length>4)w=w.replace(/(ات|ون|ين|ه)$/,"");return w;}).filter(function(w){return w.length>1&&STOP.indexOf(w)<0;});}
L.rag=function(el){U.lab(el,"Retrieval-augmented generation (RAG): how does an assistant answer from your company's documents?");
 var tf=DOCS.map(function(d){var c={};toks(d[0]+" "+d[1]).forEach(function(w){c[w]=(c[w]||0)+1;});return c;}),df={};tf.forEach(function(c){Object.keys(c).forEach(function(w){df[w]=(df[w]||0)+1;});});
 function idf(w){return Math.log((DOCS.length+1)/((df[w]||0)+1))+1;}
 function vec(c){var v={},n=0;for(var w in c){v[w]=c[w]*idf(w);n+=v[w]*v[w];}n=Math.sqrt(n)||1;for(w in v)v[w]/=n;return v;}var DV=tf.map(vec);
 var inp=document.createElement("input");inp.className="dbin";inp.style.width="100%";inp.value="When are salaries paid?";el.appendChild(inp);
 var ex=U.el("div","seg",null,el);["How many days of leave do I get?","I forgot my password, how many characters does it need?","Can I connect my phone to the network?","The server is frozen, what should I do?","When is the database backed up?"].forEach(function(q){var b=U.el("button",null,q,ex);b.type="button";b.onclick=function(){inp.value=q;run();};});
 var ctl=U.controls(el,[{id:"k",label:"Number of passages retrieved (k)",min:1,max:4,value:2}],run),res=U.el("div",null,null,el);U.el("b",null,"The prompt sent to the model",el);var pr=U.el("div","code",null,el);pr.dir="rtl";pr.style.textAlign="right";pr.style.whiteSpace="pre-wrap";var st={asked:0};
 function run(){var qc={};toks(inp.value).forEach(function(w){qc[w]=(qc[w]||0)+1;});var qv=vec(qc),sc=DV.map(function(v,i){var s=0;for(var w in qv)if(v[w])s+=qv[w]*v[w];return [i,s];}).sort(function(a,b){return b[1]-a[1];}),k=ctl.v("k"),top=sc.slice(0,k).filter(function(x){return x[1]>0;});
  res.innerHTML='<table class="t"><tr><th>Document</th><th>Similarity</th></tr>'+sc.slice(0,6).map(function(x,r){return '<tr class="'+(r<k&&x[1]>0?"jm":"")+'"><td><b>'+DOCS[x[0]][0]+'</b><br><small>'+DOCS[x[0]][1]+'</small></td><td dir="ltr"><span class="simbar"><i style="width:'+Math.round(x[1]*100)+'%"></i></span> '+x[1].toFixed(2)+'</td></tr>';}).join("")+'</table>';
  pr.textContent="You are an HR assistant. Answer only from the following information, and if you can't find the answer, say you don't know.\n\n"+(top.length?top.map(function(x,i){return "["+(i+1)+"] "+DOCS[x[0]][0]+": "+DOCS[x[0]][1];}).join("\n"):"(no suitable document found)")+"\n\nQuestion:"+inp.value;
  st.asked++;st.hit=top.length>0;U.emit("rag",st);}
 inp.onchange=run;inp.addEventListener("keydown",function(e){if(e.key==="Enter")run();});run();st.asked=0;
 U.el("p","cap","Here we use TF-IDF (word matching). Modern systems turn text into \"embedding vectors\" that capture meaning: \"pay\" and \"salary\" become close even without a shared word.",el);};

/* ================= 12) capstone: ML project pipeline ================= */
L.mlproject=function(el){U.lab(el,"Project: predict device failures before they happen");
 var R=seeded(42),N=400,F=[["temp","CPU temperature °C"],["age","Age in years"],["cpu","Load %"],["vib","Vibration mm/s"],["serial","Serial number"],["repairs","Number of repairs after the failure ⚠"]],X=[],Y=[];
 function g2(){var u=R()||1e-9,v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
 for(var i=0;i<N;i++){var t=35+R()*55,a=R()*12,c=R()*100,v=0.2+R()*2.8,sr=1000+Math.floor(R()*9000),z=0.09*(t-62)+0.35*(a-6)+0.012*(c-50)+1.1*(v-1.6)+g2()*0.9,y=z>0.6?1:0,rp=y?Math.floor(1+R()*4):(R()<0.06?1:0);X.push([t,a,c,v,sr,rp]);Y.push(y);}
 U.el("p","cap",N+" devices with their records. Choose the information (features) the model learns from and the model type, then train and evaluate on data it hasn't seen.",el);
 var on={temp:1,serial:1},fl=U.el("div","ctrllist",null,el);F.forEach(function(f,k){var b=U.el("button","ctrl"+(on[f[0]]?" on":""),'<b>'+f[1]+'</b><small dir="ltr">'+f[0]+'</small>',fl);b.type="button";b.onclick=function(){on[f[0]]=!on[f[0]];b.classList.toggle("on",!!on[f[0]]);};});
 var md=U.seg(el,[["log","Logistic regression"],["tree","Decision tree"],["knn","Nearest neighbors k=7"]],"knn",null,"model"),sc=U.checks(el,[{id:"sc",label:"Standardize the feature scales",value:false}]),sp=U.controls(el,[{id:"s",label:"Share of test data",min:10,max:50,step:5,value:25,fmt:function(v){return v+"%";}}]);
 var tr=U.el("button","btn primary","🚀 Train and evaluate",el);tr.type="button";var cards=U.cards(el,[["a","Training accuracy"],["b","Test accuracy"],["r","Faults caught (recall)"]]),fb=U.el("div","box",null,el),hist=U.el("div","code",null,el),st={runs:0,best:0},log=[];fb.style.display="none";
 function cols(){return F.map(function(f,k){return on[f[0]]?k:-1;}).filter(function(k){return k>=0;});}
 tr.onclick=function(){var cs=cols();if(!cs.length){fb.style.display="";fb.className="box warn";fb.innerHTML="<p>Choose at least one feature.</p>";return;}
  var idx=[];for(var i=0;i<N;i++)idx.push(i);var r2=seeded(7);idx.sort(function(){return r2()-0.5;});var nt=Math.round(N*sp.v("s")/100),te=idx.slice(0,nt),trn=idx.slice(nt);
  var M=cs.map(function(k){var m=0,s=0;trn.forEach(function(i){m+=X[i][k];});m/=trn.length;trn.forEach(function(i){s+=Math.pow(X[i][k]-m,2);});return [m,Math.sqrt(s/trn.length)||1];});
  var std=sc.v("sc"),model=md.value;function row(i,force){return cs.map(function(k,j){return (std||force)?(X[i][k]-M[j][0])/M[j][1]:X[i][k];});}
  var pred;
  if(model==="log"){var w=new Array(cs.length+1).fill(0),D=trn.map(function(i){return row(i,true);});for(var it=0;it<300;it++){var gr=new Array(w.length).fill(0);D.forEach(function(x,n){var z=w[cs.length];x.forEach(function(v,j){z+=w[j]*v;});var e=1/(1+Math.exp(-z))-Y[trn[n]];x.forEach(function(v,j){gr[j]+=e*v;});gr[cs.length]+=e;});for(var j=0;j<w.length;j++)w[j]-=0.5*gr[j]/D.length;}
   pred=function(i){var x=row(i,true),z=w[cs.length];x.forEach(function(v,j){z+=w[j]*v;});return z>0?1:0;};}
  else if(model==="knn"){var T=trn.map(function(i){return [row(i),Y[i]];});pred=function(i){var x=row(i),d=T.map(function(t){var s=0;for(var j=0;j<x.length;j++)s+=Math.pow(x[j]-t[0][j],2);return [s,t[1]];}).sort(function(a,b){return a[0]-b[0];}).slice(0,7),v=0;d.forEach(function(e){v+=e[1];});return v>=4?1:0;};}
  else{function bt(S,d){var a=0;S.forEach(function(i){a+=Y[i];});var nd={p:S.length?a/S.length:0};if(d>=4||S.length<8||nd.p===0||nd.p===1)return nd;var best=null;cs.forEach(function(k){var vs=S.map(function(i){return X[i][k];}).sort(function(a,b){return a-b;});for(var q=1;q<10;q++){var t=vs[Math.floor(vs.length*q/10)],l=[],r=[];S.forEach(function(i){(X[i][k]<t?l:r).push(i);});if(!l.length||!r.length)continue;var gi=function(A){var s=0;A.forEach(function(i){s+=Y[i];});var p=s/A.length;return 1-p*p-(1-p)*(1-p);},g=(l.length*gi(l)+r.length*gi(r))/S.length;if(!best||g<best.g)best={g:g,k:k,t:t,l:l,r:r};}});if(!best)return nd;nd.k=best.k;nd.t=best.t;nd.L=bt(best.l,d+1);nd.R=bt(best.r,d+1);return nd;}
   var TR=bt(trn,0);pred=function(i){var n=TR;while(n.L)n=X[i][n.k]<n.t?n.L:n.R;return n.p>=0.5?1:0;};}
  function ev(S){var ok=0,tp=0,p=0;S.forEach(function(i){var y=pred(i);if(y===Y[i])ok++;if(Y[i]){p++;if(y)tp++;}});return [Math.round(ok/S.length*100),Math.round(tp/(p||1)*100)];}
  var A=ev(trn),B=ev(te);cards.set("a",A[0]+"%");cards.set("b",B[0]+"%",B[0]>=85?"var(--ok)":"");cards.set("r",B[1]+"%");
  var leak=!!on.repairs,noise=!!on.serial,msgs=[];
  if(leak&&B[0]>=95)msgs.push("🚨 <b>Too good to be true!</b> The feature \"number of repairs after the failure\" is known only after the failure has happened. This is \"data leakage\": the model will fail in reality. Remove it.");
  if(model==="knn"&&!std&&noise)msgs.push("📏 The serial number is in the thousands and the temperature in the tens: nearest neighbors measures distance, so the big numbers dominate. Turn on standardization, or remove the serial number (it has nothing to do with failures anyway).");
  if(noise&&!(model==="knn"&&!std))msgs.push("🎲 The serial number is random: it doesn't help, and it may mislead the model. Good features have a logical link to the outcome.");
  if(A[0]-B[0]>12)msgs.push("📉 A big gap between training and test: overfitting.");
  if(!leak&&B[0]>=85)msgs.push("✅ An honest, good model! This is the accuracy you can really expect on new devices.");
  fb.style.display="";fb.className="box "+(leak?"warn":B[0]>=85?"learn":"idea");fb.innerHTML=msgs.map(function(m){return "<p>"+m+"</p>";}).join("")||"<p>Try other features. Think: what actually causes a failure?</p>";
  st.runs++;if(leak&&B[0]>=95)st.leakSeen=1;if(!leak&&!noise&&B[0]>st.best)st.best=B[0];if(model==="knn"&&std)st.scaled=1;
  log.unshift((model==="log"?"logistic":model)+(std?"+scale":"")+" ["+cs.map(function(k){return F[k][0];}).join(",")+"] → train "+A[0]+"% | test "+B[0]+"%");hist.textContent=log.slice(0,6).join("\n");U.emit("mlproject",st);};
 U.emit("mlproject",st);};
})();
