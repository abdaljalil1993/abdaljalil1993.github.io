/* The Academy: in-browser Python notebooks (Pyodide + numpy) for DSP labs. */
(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
var PY=window.PY=window.PY||{};
var ME=(document.currentScript&&document.currentScript.src)||"";
var BASE=ME.replace(/js\/labs-py\.js.*$/,"vendor/pyodide/").replace(/\/en\/assets\/vendor\//,"/assets/vendor/");
var NUMPY="numpy-2.6.0rc1-cp314-cp314-pyemscripten_2026_0_wasm32.whl";
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function el(t,c,h,p){return U.el(t,c,h,p);}
function btn(p,txt,cls,title){var b=el("button",cls||"btn",txt,p);b.type="button";if(title)b.title=title;return b;}
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}

/* ---------------- runtime ---------------- */
var loading=null,listeners=[];
function status(t){listeners.forEach(function(f){f(t);});}
PY.load=function(){
 if(loading)return loading;
 loading=new Promise(function(res,rej){
  if(location.protocol==="file:"){rej(new Error("file"));return;}
  status("⏳ Loading Python (once, about 17 MB)…");
  var s=document.createElement("script");s.src=BASE+"pyodide.js";
  s.onerror=function(){rej(new Error("pyodide.js didn't load"));};
  s.onload=function(){
   window.loadPyodide({indexURL:BASE}).then(function(py){
    status("⏳ Loading numpy…");
    return py.loadPackage(BASE+NUMPY,{messageCallback:function(){}}).then(function(){return fetch(BASE+"acad.py");}).then(function(r){return r.text();}).then(function(src){
     py.FS.mkdirTree("/home/pyodide/lib");py.FS.writeFile("/home/pyodide/lib/acad.py",src);
     py.runPython("import sys\nsys.path.insert(0,'/home/pyodide/lib')\nimport numpy, acad");
     PY.py=py;var v=py.runPython("import sys,numpy;sys.version.split()[0]+' · numpy '+numpy.__version__");
     status("✓ Python "+v);res(py);});
   }).catch(rej);};
  document.head.appendChild(s);});
 loading.catch(function(){});
 return loading;};
PY.onStatus=function(f){listeners.push(f);};

/* ---------------- python highlighter + editor ---------------- */
var KW=/^(?:False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/;
var BI=/^(?:print|len|range|abs|int|float|complex|round|min|max|sum|list|dict|set|tuple|str|enumerate|zip|sorted|open|bool|isinstance)$/;
function hl(src){var out="",i=0,n=src.length,m;
 while(i<n){var c=src[i],r=src.slice(i);
  if(c==="#"){var e=src.indexOf("\n",i);if(e<0)e=n;out+='<i class="hc">'+esc(src.slice(i,e))+"</i>";i=e;continue;}
  if(c==='"'||c==="'"){var q=src.substr(i,3)===c+c+c?c+c+c:c,j=i+q.length;while(j<n&&src.substr(j,q.length)!==q){if(src[j]==="\\")j++;if(src[j]==="\n"&&q.length===1)break;j++;}j=Math.min(n,j+q.length);
   var pre=/[fbrFBR]$/.test(out.replace(/<[^>]*>/g,"").slice(-1))?"":"";out+='<span class="hs">'+esc(src.slice(i,j))+"</span>";i=j;continue;}
  if(/[0-9]/.test(c)&&!/[\w]/.test(src[i-1]||"")){m=/^\d[\d_.eEjxXa-fA-F]*/.exec(r);out+='<span class="hn">'+esc(m[0])+"</span>";i+=m[0].length;continue;}
  if(/[A-Za-z_]/.test(c)){m=/^\w+/.exec(r);var w=m[0];
   out+=KW.test(w)?'<b class="hk">'+w+"</b>":BI.test(w)?'<span class="hy">'+w+"</span>":/^\s*\(/.test(src.slice(i+w.length,i+w.length+3))?'<span class="hf">'+w+"</span>":esc(w);i+=w.length;continue;}
  out+=esc(c);i++;}
 return out;}
PY.hl=hl;
function Editor(parent,onChange,onRun){
 var w=el("div","ed pyed",null,parent),g=el("div","ed-g",null,w),box=el("div","ed-b",null,w),pre=el("pre","ed-h",null,box),ta=document.createElement("textarea");
 ta.className="ed-t";ta.spellcheck=false;ta.setAttribute("autocapitalize","off");ta.setAttribute("autocomplete","off");ta.wrap="off";ta.dir="ltr";box.appendChild(ta);
 var marks={};
 function size(){var n=ta.value.split("\n").length;w.style.height=Math.min(560,Math.max(60,n*20+24))+"px";}
 function paint(){var v=ta.value;pre.innerHTML=hl(v)+"\n";var n=v.split("\n").length,s="";for(var i=1;i<=n;i++)s+="<div"+(marks[i]?' class="bad"':"")+">"+i+"</div>";g.innerHTML=s;size();sync();}
 function sync(){pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft;g.scrollTop=ta.scrollTop;}
 ta.addEventListener("scroll",sync);
 ta.addEventListener("input",function(){marks={};paint();onChange&&onChange(ta.value);});
 ta.addEventListener("keydown",function(e){
  if(e.key==="Enter"&&(e.shiftKey||e.ctrlKey||e.metaKey)){e.preventDefault();onRun&&onRun();return;}
  if(e.key==="Tab"){e.preventDefault();var s=ta.selectionStart;
   if(e.shiftKey){var l0=ta.value.lastIndexOf("\n",s-1)+1;if(ta.value.slice(l0,l0+4)==="    "){ta.value=ta.value.slice(0,l0)+ta.value.slice(l0+4);ta.selectionStart=ta.selectionEnd=Math.max(l0,s-4);}}
   else ta.setRangeText("    ",s,ta.selectionEnd,"end");paint();onChange&&onChange(ta.value);return;}
  if(e.key==="Enter"){var p=ta.selectionStart,ln=ta.value.slice(ta.value.lastIndexOf("\n",p-1)+1,p),ind=/^\s*/.exec(ln)[0];if(/:\s*(#.*)?$/.test(ln))ind+="    ";e.preventDefault();ta.setRangeText("\n"+ind,p,ta.selectionEnd,"end");paint();onChange&&onChange(ta.value);}});
 return {el:w,ta:ta,set:function(v){ta.value=v;marks={};paint();},get:function(){return ta.value;},mark:function(m){marks=m||{};paint();}};}

/* ---------------- plots ---------------- */
var COL=["#4fc3f7","#ffb74d","#81c784","#e57373","#ba68c8"];
function nice(a,b,n){var span=b-a||1,step=Math.pow(10,Math.floor(Math.log10(span/n))),err=span/n/step;if(err>=7.5)step*=10;else if(err>=3.5)step*=5;else if(err>=1.5)step*=2;var t=[];for(var v=Math.ceil(a/step)*step;v<=b+step*1e-6;v+=step)t.push(+v.toFixed(10));return t;}
function fmt(v){var a=Math.abs(v);return a>=1e4||(a>0&&a<1e-3)?v.toExponential(1):String(+v.toFixed(4));}
function canvasFor(box,h,square){var c=el("canvas","pyplot",null,box),W=Math.min(box.clientWidth||640,680);if(square)W=Math.min(W,320);var dpr=window.devicePixelRatio||1;c.width=W*dpr;c.height=h*dpr;c.style.width=W+"px";c.style.height=h+"px";var g=c.getContext("2d");g.scale(dpr,dpr);g.fillStyle="#0b0f14";g.fillRect(0,0,W,h);return {g:g,W:W,H:h};}
function axes(o,x0,x1,y0,y1,fig){var g=o.g,P={l:52,r:12,t:fig.title?24:10,b:fig.xlabel?34:22},W=o.W-P.l-P.r,H=o.H-P.t-P.b;
 var X=function(v){return P.l+(v-x0)/((x1-x0)||1)*W;},Y=function(v){return P.t+H-(v-y0)/((y1-y0)||1)*H;};
 g.font="11px system-ui,sans-serif";g.strokeStyle="#1e2a36";g.fillStyle="#7c8da0";g.lineWidth=1;
 nice(x0,x1,6).forEach(function(v){var x=X(v);g.beginPath();g.moveTo(x,P.t);g.lineTo(x,P.t+H);g.stroke();g.textAlign="center";g.fillText(fmt(v),x,P.t+H+14);});
 nice(y0,y1,4).forEach(function(v){var y=Y(v);g.beginPath();g.moveTo(P.l,y);g.lineTo(P.l+W,y);g.stroke();g.textAlign="right";g.fillText(fmt(v),P.l-6,y+4);});
 g.strokeStyle="#33475b";g.strokeRect(P.l,P.t,W,H);
 if(fig.title){g.fillStyle="#d7e2ee";g.textAlign="left";g.font="12px system-ui,sans-serif";g.fillText(fig.title,P.l,16);}
 if(fig.xlabel){g.fillStyle="#7c8da0";g.textAlign="center";g.fillText(fig.xlabel,P.l+W/2,o.H-4);}
 if(fig.ylabel){g.save();g.translate(12,P.t+H/2);g.rotate(-Math.PI/2);g.textAlign="center";g.fillStyle="#7c8da0";g.fillText(fig.ylabel,0,0);g.restore();}
 g.save();g.beginPath();g.rect(P.l,P.t,W,H);g.clip();return {X:X,Y:Y,P:P,W:W,H:H};}
function range(arrs,pad){var a=Infinity,b=-Infinity;arrs.forEach(function(v){for(var i=0;i<v.length;i++){if(v[i]<a)a=v[i];if(v[i]>b)b=v[i];}});if(!isFinite(a)){a=0;b=1;}if(a===b){a-=1;b+=1;}var p=(b-a)*(pad||0.06);return [a-p,b+p];}
function draw(fig,box){var k=fig.kind;
 if(k==="audio"){var raw=atob(fig.pcm),n=raw.length,buf=new ArrayBuffer(44+n),v=new DataView(buf),w=function(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
  w(0,"RIFF");v.setUint32(4,36+n,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,fig.fs,true);v.setUint32(28,fig.fs*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n,true);
  for(var i=0;i<n;i++)v.setUint8(44+i,raw.charCodeAt(i));var au=document.createElement("audio");au.controls=true;au.src=URL.createObjectURL(new Blob([buf],{type:"audio/wav"}));au.className="py-audio";box.appendChild(au);return;}
 if(k==="water"){var z=fig.z||[];if(!z.length)return;var o=canvasFor(box,240),rows=z.length,cols=z[0].length,mx=-Infinity;z.forEach(function(r){r.forEach(function(v){if(v>mx)mx=v;});});var mn=mx-50;
  var ax=axes(o,-fig.fs/2,fig.fs/2,0,rows,{title:fig.title,xlabel:"Hz"}),img=o.g.createImageData(cols,rows);
  for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){var t=Math.max(0,Math.min(1,(z[r][c]-mn)/(mx-mn))),i=(r*cols+c)*4;img.data[i]=Math.round(255*Math.min(1,Math.max(0,1.6*t-0.5)));img.data[i+1]=Math.round(255*Math.min(1,t*1.15));img.data[i+2]=Math.round(255*(0.25+0.6*(1-Math.abs(t-0.35)*1.6)));img.data[i+3]=255;}
  var tmp=document.createElement("canvas");tmp.width=cols;tmp.height=rows;tmp.getContext("2d").putImageData(img,0,0);o.g.imageSmoothingEnabled=false;o.g.drawImage(tmp,ax.P.l,ax.P.t,ax.W,ax.H);o.g.restore();return;}
 if(k==="const"){var s=fig.series[0],lim=0;s.x.forEach(function(v,i){lim=Math.max(lim,Math.abs(v),Math.abs(s.y[i]));});lim=(lim||1)*1.12;
  var o2=canvasFor(box,300,true),a2=axes(o2,-lim,lim,-lim,lim,{title:fig.title}),g2=o2.g;
  g2.strokeStyle="#33475b";g2.beginPath();g2.moveTo(a2.X(-lim),a2.Y(0));g2.lineTo(a2.X(lim),a2.Y(0));g2.moveTo(a2.X(0),a2.Y(-lim));g2.lineTo(a2.X(0),a2.Y(lim));g2.stroke();
  g2.fillStyle="rgba(79,195,247,.55)";for(var i2=0;i2<s.x.length;i2++)g2.fillRect(a2.X(s.x[i2])-1.2,a2.Y(s.y[i2])-1.2,2.4,2.4);
  if(fig.ref){g2.strokeStyle="#ffb74d";g2.lineWidth=2;fig.ref.x.forEach(function(v,i){g2.beginPath();g2.arc(a2.X(v),a2.Y(fig.ref.y[i]),6,0,7);g2.stroke();});}
  g2.restore();return;}
 var xs=[],ys=[];fig.series.forEach(function(s){xs.push(s.x);ys.push(s.y);});
 var xr=range(xs,0),yr=range(ys,0.08);if(k==="stem"){yr[0]=Math.min(yr[0],0);}
 var o3=canvasFor(box,k==="eye"?240:220),a3=axes(o3,xr[0],xr[1],yr[0],yr[1],fig),g3=o3.g;
 fig.series.forEach(function(s,si){var col=k==="eye"?"rgba(79,195,247,.28)":COL[si%COL.length];g3.strokeStyle=col;g3.lineWidth=k==="eye"?1:1.4;
  if(k==="stem"){g3.fillStyle=col;for(var j=0;j<s.x.length;j++){var x=a3.X(s.x[j]);g3.beginPath();g3.moveTo(x,a3.Y(0));g3.lineTo(x,a3.Y(s.y[j]));g3.stroke();g3.beginPath();g3.arc(x,a3.Y(s.y[j]),2.5,0,7);g3.fill();}return;}
  g3.beginPath();for(var j2=0;j2<s.x.length;j2++){var px=a3.X(s.x[j2]),py=a3.Y(s.y[j2]);if(j2)g3.lineTo(px,py);else g3.moveTo(px,py);}g3.stroke();
  if(fig.fill&&s.x.length){g3.lineTo(a3.X(s.x[s.x.length-1]),a3.P.t+a3.H);g3.lineTo(a3.X(s.x[0]),a3.P.t+a3.H);g3.closePath();g3.fillStyle="rgba(79,195,247,.12)";g3.fill();}});
 g3.restore();
 var labs=fig.series.filter(function(s){return s.label;});if(labs.length&&k==="line"){var g4=o3.g,x0=a3.P.l+a3.W-8;g4.font="11px system-ui,sans-serif";g4.textAlign="right";fig.series.forEach(function(s,si){if(!s.label)return;g4.fillStyle=COL[si%COL.length];g4.fillText("— "+s.label,x0,a3.P.t+14+si*14);});}}
PY.draw=draw;

/* ---------------- notebook ---------------- */
L.pynb=function(host){
 var key=host.dataset.book,B=(PY.BOOKS||{})[key];if(!B){host.textContent="book? "+key;return;}
 U.lab(host,B.title);host.classList.add("pynb");
 if(B.intro)el("p","note",B.intro,host);
 var SKEY="pynb:"+key,saved=ls(SKEY)||{};if(saved.v!==B.v)saved={v:B.v,code:{},solved:{}};saved.code=saved.code||{};saved.solved=saved.solved||{};
 function save(){ls(SKEY,saved);}
 var bar=el("div","py-bar",null,host),st=el("span","py-st","",bar);
 var bAll=btn(bar,"▶ Run all","btn primary"),bReset=btn(bar,"↺ Start over","btn"),bDl=btn(bar,"⬇ Jupyter notebook","btn");
 var prog=el("div","py-prog",null,host);
 PY.onStatus(function(t){st.textContent=t;});
 if(location.protocol==="file:"){el("div","warn py-file",'<b>⚠ The Python labs need The Academy to be opened through a web server.</b> Open it from the internal network or the published site, or run this inside The Academy\'s folder:<div class="code" dir="ltr">python3 -m http.server 8000</div>then open http://localhost:8000',host);}
 var ns=null,cells=[],busy=false;
 function nsReady(py){if(ns)return ns;ns=py.globals.get("dict")();py.runPython("from acad import *\nimport numpy as np\n"+(B.setup||""),{globals:ns});return ns;}
 function exCells(){return cells.filter(function(c){return c.d.checks;});}
 function progress(){var ex=exCells(),n=ex.filter(function(c){return saved.solved[c.i];}).length;
  prog.innerHTML=(B.stages?'<div class="py-stages">'+ex.map(function(c,k){return '<span class="'+(saved.solved[c.i]?"ok":"")+'">'+(saved.solved[c.i]?"✓ ":(k+1)+" · ")+esc(c.d.stage||c.d.title)+"</span>";}).join('<i>→</i>')+"</div>":"")+'<div class="py-pbar"><b style="width:'+(ex.length?n/ex.length*100:0)+'%"></b></div><span class="cap">Exercises solved: '+n+" / "+ex.length+"</span>";
  U.emit("pynb",{solved:n,total:ex.length,ran:cells.filter(function(c){return c.ran;}).length});}
 B.cells.forEach(function(d,i){
  if(d.md!=null){el("div","py-md",d.md,host);return;}
  var c={d:d,i:i,ran:false},w=el("div","py-cell"+(d.checks?" py-ex":""),null,host);c.w=w;
  var hd=el("div","py-hd",null,w);
  if(d.title)el("b",null,(d.checks?"🎯 ":"")+esc(d.title),hd);
  var tools=el("span","py-tools",null,hd);
  var bRun=btn(tools,"▶ Run","btn sm primary","Shift+Enter");
  var bHint=d.hint?btn(tools,"💡 Hint","btn sm"):null,bSol=d.solution?btn(tools,"🔑 Solution","btn sm"):null,bR=btn(tools,"↺","btn sm","Restore the original code");
  if(d.task)el("div","py-task",d.task,w);
  var ed=Editor(w,function(v){saved.code[i]=v;save();},function(){run(c);});
  ed.set(saved.code[i]!=null?saved.code[i]:d.code);c.ed=ed;
  var out=el("div","py-out",null,w);c.out=out;
  if(bHint)bHint.onclick=function(){var h=w.querySelector(".py-hint");if(h){h.remove();return;}var x=el("div","py-hint",d.hint,null);w.insertBefore(x,ed.el);};
  if(bSol)bSol.onclick=function(){if(!confirm("Showing the solution replaces the code in this cell. Continue?"))return;ed.set(d.solution);saved.code[i]=d.solution;save();};
  bR.onclick=function(){ed.set(d.code);delete saved.code[i];save();};
  bRun.onclick=function(){run(c);};
  if(saved.solved[i])w.classList.add("solved");
  cells.push(c);});
 function show(c,stdout,err,figs,chk){var o=c.out;o.innerHTML="";
  if(stdout)el("pre","py-stdout",esc(stdout),o);
  if(err)el("pre","py-err",esc(err),o);
  (figs||[]).forEach(function(f){var b=el("div","py-fig",null,o);try{draw(f,b);}catch(e){b.textContent="plot: "+e;}});
  if(chk)el("div","py-chk "+(chk.ok?"ok":"bad"),chk.html,o);}
 function cleanErr(e){var m=String(e&&e.message||e),ls2=m.split("\n"),k=-1;for(var j=0;j<ls2.length;j++)if(/File "<exec>"/.test(ls2[j]))k=j;var t=(k>=0?ls2.slice(k):ls2.slice(-4)).join("\n").trim();var line=/File "<exec>", line (\d+)/.exec(t);return {text:t,line:line?+line[1]:0};}
 function execCell(py,c){var buf=[];py.setStdout({batched:function(s){buf.push(s);}});py.setStderr({batched:function(s){buf.push(s);}});
  var err=null;try{py.runPython(c.ed.get(),{globals:ns});}catch(e){err=cleanErr(e);}
  var figs=[];try{figs=JSON.parse(py.runPython("import acad\nacad._take()"));}catch(e){}
  var chk=null;
  if(!err&&c.d.checks){var fails=[];c.d.checks.forEach(function(ck){if(fails.length)return;var ok=false;try{ns.set("__e",ck[0]);py.runPython("__r = bool(eval(__e))",{globals:ns});ok=ns.get("__r");}catch(e){ok=false;}if(!ok)fails.push(ck[1]);});
   chk=fails.length?{ok:false,html:"✗ "+fails[0]}:{ok:true,html:"✓ "+(c.d.done||"Excellent! Exercise solved.")};
   if(!fails.length&&!saved.solved[c.i]){saved.solved[c.i]=1;save();}
   c.w.classList.toggle("solved",!!saved.solved[c.i]);}
  c.ed.mark(err&&err.line?(function(){var m={};m[err.line]=1;return m;})():{});
  show(c,buf.join("\n"),err&&err.text,figs,chk);c.ran=!err;return !err;}
 function run(c,quiet){if(busy)return Promise.resolve();busy=true;c.out.innerHTML='<div class="cap">⏳ …</div>';
  return PY.load().then(function(py){nsReady(py);var k=cells.indexOf(c);
   for(var j=0;j<k;j++)if(!cells[j].ran){if(!execCell(py,cells[j])){c.out.innerHTML='<div class="py-chk bad">✗ An earlier cell has an error: fix it first.</div>';return;}}
   execCell(py,c);}).catch(function(e){c.out.innerHTML='<div class="py-chk bad">✗ '+(e&&e.message==="file"?"Open The Academy through a web server to run Python.":esc(e&&e.message||e))+"</div>";})
   .then(function(){busy=false;progress();});}
 bAll.onclick=function(){var p=Promise.resolve();cells.forEach(function(c){p=p.then(function(){return run(c);});});};
 bReset.onclick=function(){if(!confirm("Reset every cell to the start? You'll lose your changes."))return;saved={v:B.v,code:{},solved:{}};save();ns=null;cells.forEach(function(c){c.ed.set(c.d.code);c.out.innerHTML="";c.ran=false;c.w.classList.remove("solved");});progress();};
 bDl.onclick=function(){var nb={nbformat:4,nbformat_minor:5,metadata:{kernelspec:{name:"python3",display_name:"Python 3",language:"python"}},cells:[]};
  nb.cells.push({cell_type:"markdown",metadata:{},source:["# "+B.title+"\n","acad.py: "+BASE+"acad.py"]});
  nb.cells.push({cell_type:"code",metadata:{},execution_count:null,outputs:[],source:["from acad import *\nimport numpy as np\n"+(B.setup||"")]});
  B.cells.forEach(function(d,i){if(d.md!=null)nb.cells.push({cell_type:"markdown",metadata:{},source:[d.md.replace(/<[^>]+>/g,"")]});else{var cc=cells.filter(function(x){return x.i===i;})[0];nb.cells.push({cell_type:"code",metadata:{},execution_count:null,outputs:[],source:[(d.title?"# "+d.title+"\n":"")+cc.ed.get()]});}});
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(nb,null,1)],{type:"application/json"}));a.download=key+".ipynb";a.click();};
 /* resume ns on mutation: any edit after a run invalidates later cells */
 cells.forEach(function(c){c.ed.ta.addEventListener("input",function(){var k=cells.indexOf(c);for(var j=k;j<cells.length;j++)cells[j].ran=false;});});
 progress();
 if("IntersectionObserver" in window&&location.protocol!=="file:"){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting;})){io.disconnect();PY.load();}});io.observe(host);}
};
})();
