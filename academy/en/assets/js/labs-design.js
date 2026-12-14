(function(){
"use strict";
var L=window.LABS=window.LABS||{},U=window.U;
function hsl(h,s,l){return "hsl("+Math.round((h%360+360)%360)+" "+s+"% "+l+"%)";}
function hex2rgb(h){h=h.replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c;}).join("");var n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255];}
function lum(rgb){var a=rgb.map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2];}
function ratio(a,b){var l1=lum(hex2rgb(a)),l2=lum(hex2rgb(b));if(l1<l2){var t=l1;l1=l2;l2=t;}return (l1+0.05)/(l2+0.05);}
function hslHex(h,s,l){s/=100;l/=100;var k=function(n){return (n+h/30)%12;},a=s*Math.min(l,1-l),f=function(n){return l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));};return "#"+[f(0),f(8),f(4)].map(function(x){return Math.round(x*255).toString(16).padStart(2,"0");}).join("");}

/* ===== principles (contrast/hierarchy, alignment, proximity, repetition) ===== */
L.crap=function(el){U.lab(el,"Lab: fix the card one principle at a time");
 var ck=U.checks(el,[{id:"h",label:"Hierarchy: a clear heading and calmer text"},{id:"a",label:"Alignment: everything on one line"},{id:"p",label:"Proximity: group what's related and separate what isn't"},{id:"r",label:"Repetition: the same style for similar elements"}],draw);
 var m=U.el("div","mock",null,el);m.style.background="var(--surface)";m.style.maxWidth="460px";var note=U.el("div","note","",el);
 function draw(){var h=ck.v("h"),a=ck.v("a"),p=ck.v("p"),r=ck.v("r");
  var t='<div style="text-align:'+(a?"start":"center")+'">';
  t+='<div style="font-size:'+(h?"24px":"16px")+';font-weight:'+(h?800:400)+';font-family:var(--head);margin:'+(p?"0 0 4px":"0 0 14px")+'">Receiving station 3</div>';
  t+='<div style="color:'+(h?"var(--muted)":"var(--text)")+';font-size:'+(h?"14px":"16px")+';margin:'+(p?"0 0 22px":"0 0 14px")+(a?"":";padding-inline-start:30px")+'">Last contact: 2 minutes ago · temperature 52°</div>';
  var bt=function(lbl,i){var st=r?"background:var(--sig);color:#111;border:0;border-radius:10px;padding:8px 16px;font-weight:700":["background:#3a7;color:#fff;border-radius:2px;padding:4px 9px","background:none;color:var(--sig);border:2px dashed var(--sig);border-radius:20px;padding:10px 20px","background:#844;color:#fff;border-radius:0;padding:6px 12px;font-style:italic"][i];return '<button type="button" style="font:inherit;font-size:14px;margin-inline-end:'+(p?"8px":(i*14+4)+"px")+';'+st+'">'+lbl+'</button>';};
  t+='<div style="'+(a?"":"text-align:end")+'">'+bt("Open",0)+bt("Record",1)+bt("Restart",2)+'</div></div>';
  m.innerHTML=t;var n=[h,a,p,r].filter(Boolean).length;note.textContent=n===4?"✓ Now compare with the start: the same content, but it reads in a second.":"Turn on the principles one by one and notice what changes for your eye.";
  U.emit("crap",{n:n,h:h,a:a,p:p,r:r});}
 draw();};

/* ===== color schemes ===== */
L.color=function(el){U.lab(el,"Lab: building a harmonious color palette");var sch="comp";
 U.seg(el,[["mono","One color in shades"],["anal","Analogous"],["comp","Complementary"],["triad","Triadic"]],sch,function(v){sch=v;draw();},"scheme");
 var ct=U.controls(el,[{id:"h",label:"The base color",min:0,max:359,value:210,fmt:function(v){return v+"°";}},{id:"s",label:"Saturation",min:10,max:100,value:70,fmt:function(v){return v+"%";}}],draw);
 var wheel=U.svg(el,640,170),sw=U.el("div","swatches",null,el),prev=U.el("div","mock",null,el),note=U.el("div","note","",el);
 function draw(){var h=ct.v("h"),s=ct.v("s"),hs=sch==="mono"?[h,h,h]:sch==="anal"?[h,h+30,h-30]:sch==="comp"?[h,h+180,h+180]:[h,h+120,h+240];
  var cols=sch==="mono"?[hslHex(h,s,48),hslHex(h,s*0.5,75),hslHex(h,s,30)]:sch==="anal"?[hslHex(hs[0],s,48),hslHex(hs[1],s*0.8,55),hslHex(hs[2],s,42)]:sch==="comp"?[hslHex(h,s,48),hslHex(h,s*0.45,72),hslHex(h+180,Math.max(s,70),52)]:[hslHex(hs[0],s,48),hslHex(hs[1],s*0.7,50),hslHex(hs[2],s,52)];
  var g='',cx=320,cy=85,R=70;for(var a=0;a<360;a+=6){var r1=a*Math.PI/180,r2=(a+6)*Math.PI/180;g+='<path d="M'+cx+' '+cy+' L'+(cx+R*Math.cos(r1))+' '+(cy+R*Math.sin(r1))+' A'+R+' '+R+' 0 0 1 '+(cx+R*Math.cos(r2))+' '+(cy+R*Math.sin(r2))+'Z" fill="'+hsl(a,s,50)+'"/>';}
  g+='<circle cx="'+cx+'" cy="'+cy+'" r="30" fill="var(--surface)"/>';hs.forEach(function(hh,i){var rr=hh*Math.PI/180;g+='<circle cx="'+(cx+(R-12)*Math.cos(rr))+'" cy="'+(cy+(R-12)*Math.sin(rr))+'" r="'+(i?7:10)+'" fill="#fff" stroke="#000" stroke-width="2"/>';});wheel.innerHTML=g;
  sw.innerHTML=cols.map(function(c,i){return '<span style="background:'+c+';color:'+(lum(hex2rgb(c))>0.4?"#111":"#fff")+'">'+["60%","30%","10%"][i]+'<br>'+c+'</span>';}).join("");
  var bg=hslHex(hs[0],Math.min(s,25),96),dark=hslHex(hs[0],s*0.5,18);
  prev.style.background=bg;prev.innerHTML='<div style="background:'+cols[0]+';color:#fff;padding:10px 14px;border-radius:10px;font-weight:700">Station dashboard</div><div style="display:flex;gap:10px;margin-top:10px"><div style="flex:1;background:#fff;border-radius:10px;padding:10px;color:'+dark+'"><b style="color:'+cols[1]+'">12</b> new signals</div><div style="flex:1;background:#fff;border-radius:10px;padding:10px;color:'+dark+'"><b style="color:'+cols[1]+'">3</b> devices connected</div></div><button type="button" style="margin-top:10px;font:inherit;background:'+cols[2]+';color:'+(lum(hex2rgb(cols[2]))>0.4?"#111":"#fff")+';border:0;border-radius:10px;padding:8px 16px;font-weight:700">Start scan</button>';
  note.textContent={mono:"Calm, safe and elegant, but it can be dull without an accent color.",anal:"Harmonious and comfortable, suited to backgrounds and illustrations.",comp:"Strong contrast: the complementary color is excellent for the single most important action button only.",triad:"Vibrant and balanced, it needs discipline so it doesn't become loud."}[sch]+" The 60-30-10 rule: a dominant color, a secondary color, and a little accent color.";
  U.emit("color",{scheme:sch,h:h,s:s});}
 draw();};

/* ===== contrast checker ===== */
L.contrast=function(el){U.lab(el,"Lab: contrast checker");
 var row=U.el("div","seg pick",null,el),f=document.createElement("input"),b=document.createElement("input");f.type=b.type="color";f.value="#8a8a8a";b.value="#ffffff";
 U.el("span",null,"Text color",row);row.appendChild(f);U.el("span",null,"Background color",row);row.appendChild(b);
 var pre=U.el("div","seg",null,el);[["Gray on white","#9e9e9e","#ffffff"],["Yellow on white","#f5c518","#ffffff"],["Red on green","#d32f2f","#2e7d32"],["Amber on navy","#ffb02e","#0b1220"],["Black on white","#111111","#ffffff"]].forEach(function(p){var x=U.el("button",null,p[0],pre);x.type="button";x.onclick=function(){f.value=p[1];b.value=p[2];draw();};});
 var m=U.el("div","mock",null,el),cards=U.cards(el,[["r","The contrast ratio"],["n","Normal text (AA ≥ 4.5)"],["l","Large text (AA ≥ 3)"],["aaa","The top level AAA ≥ 7"]]);
 f.oninput=b.oninput=draw;
 function draw(){var r=ratio(f.value,b.value);m.style.background=b.value;m.style.color=f.value;m.innerHTML='<div style="font-size:26px;font-weight:800;font-family:var(--head)">A large heading</div><p style="margin:6px 0 0;font-size:15px">This is normal text in the monitoring dashboard. Can you read it easily from a meter away? And what about your colleague who sees colors differently?</p>';
  var ok=function(v){return v?"Pass ✓":"Fail ✗";},c=function(v){return v?"var(--ok)":"var(--bad)";};
  cards.set("r",r.toFixed(2)+" : 1");cards.set("n",ok(r>=4.5),c(r>=4.5));cards.set("l",ok(r>=3),c(r>=3));cards.set("aaa",ok(r>=7),c(r>=7));
  U.emit("contrast",{r:r,fg:f.value,bg:b.value});}
 draw();};

/* ===== type scale ===== */
L.type=function(el){U.lab(el,"Lab: type scale, line height and line length");var rt=1.25;
 U.seg(el,[["1.125","1.125 calm"],["1.25","1.25 balanced"],["1.333","1.333 clear"],["1.5","1.5 dramatic"]],"1.25",function(v){rt=+v;draw();},"ratio");
 var ct=U.controls(el,[{id:"b",label:"Base text size",min:12,max:22,value:16,fmt:function(v){return v+" px";}},{id:"lh",label:"Line height",min:1,max:2.4,step:0.05,value:1.3,fmt:function(v){return v.toFixed(2);}},{id:"w",label:"Maximum line length",min:25,max:120,value:110,fmt:function(v){return v+" characters";}}],draw);
 var m=U.el("div","mock",null,el),note=U.el("div","note","",el);m.style.background="var(--surface)";
 function draw(){var b=ct.v("b"),lh=ct.v("lh"),w=ct.v("w"),sz=[b*Math.pow(rt,3),b*Math.pow(rt,2),b*rt,b];
  m.innerHTML='<div style="max-width:'+w+'ch"><div style="font-family:var(--head);font-weight:800;font-size:'+sz[0].toFixed(1)+'px;line-height:1.3">The station operating guide</div><div style="font-family:var(--head);font-weight:700;font-size:'+sz[1].toFixed(1)+'px;margin-top:8px;line-height:1.35">Chapter one: daily operation</div><div style="font-weight:700;font-size:'+sz[2].toFixed(1)+'px;margin-top:6px">Before you start</div><p style="font-size:'+b+'px;line-height:'+lh+';margin:6px 0 0">Make sure the antennas are connected and the cables are sound, then switch on the receiver and wait until its temperature settles. Open the monitoring program and check that the noise floor is at its usual level; if it suddenly rises, look for a nearby source of interference before recording any signal. Arabic letters have dots and diacritics above and below them, so Arabic needs a slightly larger line height than Latin text.</p></div><p class="cap" style="font-family:var(--mono);direction:ltr;text-align:left;margin-top:10px">'+sz.map(function(s){return s.toFixed(1)+"px";}).join(" / ")+'</p>';
  var issues=[];if(lh<1.5)issues.push("The lines are cramped: Arabic dots collide. Try 1.6–1.9.");if(lh>2.1)issues.push("The lines are too far apart: the eye gets lost between one line and the next.");if(w>85)issues.push("The line is long: the eye tires returning to its start. Best is 45–75 characters.");if(w<35)issues.push("The line is too short: constant jumping breaks the reading.");if(b<14)issues.push("The text is small on screen.");
  note.textContent=issues.length?issues.join(" "):"✓ Comfortable to read.";U.emit("type",{b:b,lh:lh,w:w,ratio:rt,good:!issues.length});}
 draw();};

/* ===== grid ===== */
L.grid=function(el){U.lab(el,"Lab: the grid, columns and spacing");
 var ct=U.controls(el,[{id:"c",label:"Number of columns",min:1,max:12,value:12},{id:"g",label:"Gutter between columns",min:0,max:48,step:4,value:24,fmt:function(v){return v+" px";}},{id:"m",label:"Margin",min:0,max:64,step:8,value:32,fmt:function(v){return v+" px";}}],draw);
 var ck=U.checks(el,[{id:"show",label:"Show the grid",value:true},{id:"snap",label:"Snap spacing to multiples of 8",value:true}],draw);
 var box=U.el("div",null,null,el);box.style.cssText="position:relative;border:1px solid var(--border);border-radius:12px;overflow:hidden;background:var(--surface);margin:10px 0";var note=U.el("div","note","",el);
 function draw(){var c=ct.v("c"),g=ct.v("g"),m=ct.v("m"),snap=ck.v("snap"),sp=snap?16:13;
  var cols="";for(var i=0;i<c;i++)cols+='<div style="background:rgba(255,80,80,.12);border-inline:1px solid rgba(255,80,80,.3)"></div>';
  var span=function(n){return "grid-column:span "+Math.min(n,c);};
  box.innerHTML=(ck.v("show")?'<div style="position:absolute;inset:0 '+m+'px;display:grid;grid-template-columns:repeat('+c+',1fr);gap:'+g+'px;pointer-events:none">'+cols+'</div>':'')+
   '<div style="position:relative;padding:'+sp+'px '+m+'px;display:grid;grid-template-columns:repeat('+c+',1fr);gap:'+g+'px">'+
   '<div style="'+span(12)+';background:var(--accent-bg);border-radius:10px;padding:'+sp+'px;font-weight:700">Top bar</div>'+
   '<div style="'+span(c>=12?8:c)+';background:var(--surface2);border-radius:10px;padding:'+sp+'px;min-height:110px">Main waterfall</div>'+
   '<div style="'+span(c>=12?4:c)+';background:var(--surface2);border-radius:10px;padding:'+sp+'px">Signal list</div>'+
   [1,2,3].map(function(k){return '<div style="'+span(c>=12?4:c>=6?2:c)+';background:var(--surface2);border-radius:10px;padding:'+sp+'px">Card'+k+'</div>';}).join("")+'</div>';
  note.textContent=c===12?"12 columns divide by 2, 3, 4 and 6: great flexibility in layout.":c===1?"One column: ideal for a phone.":"Try 12 columns for desktop, 4 or 6 for a tablet, and one column for a phone.";
  U.emit("grid",{c:c,g:g,m:m,snap:snap});}
 draw();};

/* ===== UI problem finder ===== */
L.uifix=function(el){U.lab(el,"Game: what's wrong with this interface?");
 var R=[
  ['<div style="background:#fff;padding:14px;border-radius:10px;color:#bbb">Alert: device 3\'s temperature is high</div>',["The text is very faint on white","The font is large","There's no icon","The corners are rounded"],0,"Weak contrast: the most important alert became the hardest to read."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px">Delete all recordings?<div style="margin-top:10px"><button type="button" style="font:inherit;padding:6px 14px">Yes</button> <button type="button" style="font:inherit;padding:6px 14px">No</button></div></div>',["The buttons are close together","\"Yes\" and \"No\" don't state the action, and the dangerous one isn't distinct","The question is long","There's no heading"],1,"Write the action on the button: \"Delete 248 recordings\" in a warning color, with \"Cancel\" beside it."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#2e7d32"></span> Device 1 &nbsp; <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#c62828"></span> Device 2 &nbsp; <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#2e7d32"></span> Device 3</div>',["The dots are just small","Status by color alone: someone who can't tell red from green won't know","The order of the devices","Typeface"],1,"Add text or a shape: \"✓ Connected\" and \"✕ Disconnected\". About 8% of men have difficulty telling colors apart."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px"><input placeholder="Frequency in megahertz" style="font:inherit;padding:6px;width:60%"><br><br><input placeholder="Bandwidth" style="font:inherit;padding:6px;width:60%"></div>',["The fields are wide","Placeholder text inside the field instead of a fixed label: it disappears when you type","There's no button","The background is gray"],1,"Put a fixed label above every field; the placeholder disappears and the user gets lost."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px;font-size:11px">Station <span style="font-size:22px">3</span> <b style="font-size:17px">running</b> <i style="font-size:13px">for</i> <span style="font-size:19px;font-family:serif">4 hours</span></div>',["A chaos of sizes and typefaces with no logical hierarchy","There's no color","The text is short","The number 3"],0,"Pick only 3–4 sizes from a fixed scale, and one or two typefaces."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px">Settings <span style="float:left"><button type="button" style="font-size:9px;padding:0 3px">✎</button><button type="button" style="font-size:9px;padding:0 3px">✕</button></span></div>',["The heading is short","The touch targets are very small and cramped together","The icons are clear","The background"],1,"Make the touch area at least 44 px, and space \"Edit\" and \"Delete\" apart."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px"><div>Name <input style="font:inherit;width:40%"></div><div style="margin-top:8px">Port <input value="99999" style="font:inherit;width:40%"></div><div style="margin-top:30px;color:#e53935;font-size:12px">Input error</div></div>',["Too many fields","The error message is far away and vague: which field? And why?","The red color","There's no heading"],1,"Put the error directly under the field and explain the fix: \"The port must be between 1 and 65535\"."],
  ['<div style="background:var(--surface2);padding:14px;border-radius:10px"><button type="button" style="font:inherit;background:#1976d2;color:#fff;border:0;padding:8px 14px;border-radius:8px">Save</button> <button type="button" style="font:inherit;background:#1976d2;color:#fff;border:0;padding:8px 14px;border-radius:8px">Cancel</button> <button type="button" style="font:inherit;background:#1976d2;color:#fff;border:0;padding:8px 14px;border-radius:8px">Delete device</button></div>',["All the buttons are equal: no primary action, and the dangerous one isn't distinct","The buttons are colored","The text language","The corners"],0,"One prominent primary button, the rest secondary, and delete in a warning color and set apart."]];
 var order=R.map(function(x,i){return i;}).sort(function(){return Math.random()-.5;}),k=0,right=0,rounds=0;
 var m=U.el("div","mock",null,el),ops=U.el("div","seg",null,el),st=U.el("div","note","",el),nx=U.el("button","btn","Next",null);nx.type="button";
 function show(){var r=R[order[k%R.length]],done=false;m.innerHTML=r[0];ops.innerHTML="";st.textContent="";r[1].forEach(function(o,i){var b=U.el("button",null,o,ops);b.type="button";b.onclick=function(){if(done)return;done=true;rounds++;if(i===r[2]){right++;b.classList.add("on");}st.innerHTML=(i===r[2]?"✓ Correct.":"✗ The problem: <b>"+r[1][r[2]]+"</b>. ")+r[3]+" — "+right+"/"+rounds+" ";st.appendChild(nx);U.emit("uifix",{right:right,rounds:rounds});};});}
 nx.onclick=function(){k++;show();};show();};
})();
