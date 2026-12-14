/* Web track engine: an in-browser "Node.js" runtime for TypeScript projects.
   Modules: express, fastify, @nestjs/*, better-sqlite3, pg, @prisma/client, typeorm, drizzle-orm,
   zod (real), jsonwebtoken, bcrypt, cookie-parser, cors, helmet, express-rate-limit, morgan, dotenv,
   crypto, uuid, socket.io, supertest, vitest. Everything runs locally on sql.js. */
(function(){
"use strict";
var U=window.U,W=window.WEB={};
function root(){return document.body.dataset.root||"";}
var LOADED={};
function loadScript(src){if(LOADED[src])return LOADED[src];LOADED[src]=new Promise(function(res,rej){var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=function(){delete LOADED[src];rej(new Error("load "+src));};document.head.appendChild(s);});return LOADED[src];}
W.vendor=function(names){return Promise.all(names.map(function(n){return loadScript(root()+"assets/vendor/"+n);}));};
W.tsReady=function(){return W.vendor(["ts-libs.js"]).then(function(){return W.vendor(["typescript.min.js"]);});};

/* ---------------- bytes, sha256, hmac, base64 ---------------- */
var TE=new TextEncoder(),TD=new TextDecoder();
function utf8(s){return TE.encode(String(s));}
var K=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];
function sha256(b){var l=b.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n);m.set(b);m[l]=0x80;var bl=l*8;for(var i=0;i<4;i++)m[n-1-i]=(bl>>>(8*i))&255;m[n-5]=Math.floor(l/536870912)&255;
 var h=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],w=new Array(64);
 for(var o=0;o<n;o+=64){for(i=0;i<16;i++)w[i]=(m[o+4*i]<<24)|(m[o+4*i+1]<<16)|(m[o+4*i+2]<<8)|m[o+4*i+3];
  for(i=16;i<64;i++){var a=w[i-15],c=w[i-2];var s0=((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3),s1=((c>>>17)|(c<<15))^((c>>>19)|(c<<13))^(c>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0;}
  var A=h[0],B=h[1],C=h[2],D=h[3],E=h[4],F=h[5],G=h[6],H=h[7];
  for(i=0;i<64;i++){var S1=((E>>>6)|(E<<26))^((E>>>11)|(E<<21))^((E>>>25)|(E<<7)),ch=(E&F)^(~E&G),t1=(H+S1+ch+K[i]+w[i])|0,S0=((A>>>2)|(A<<30))^((A>>>13)|(A<<19))^((A>>>22)|(A<<10)),mj=(A&B)^(A&C)^(B&C),t2=(S0+mj)|0;H=G;G=F;F=E;E=(D+t1)|0;D=C;C=B;B=A;A=(t1+t2)|0;}
  h[0]=(h[0]+A)|0;h[1]=(h[1]+B)|0;h[2]=(h[2]+C)|0;h[3]=(h[3]+D)|0;h[4]=(h[4]+E)|0;h[5]=(h[5]+F)|0;h[6]=(h[6]+G)|0;h[7]=(h[7]+H)|0;}
 var out=new Uint8Array(32);for(i=0;i<8;i++){out[4*i]=h[i]>>>24;out[4*i+1]=(h[i]>>>16)&255;out[4*i+2]=(h[i]>>>8)&255;out[4*i+3]=h[i]&255;}return out;}
function cat(a,b){var r=new Uint8Array(a.length+b.length);r.set(a);r.set(b,a.length);return r;}
function hmac(key,msg){if(typeof key==="string")key=utf8(key);if(typeof msg==="string")msg=utf8(msg);if(key.length>64)key=sha256(key);var k=new Uint8Array(64);k.set(key);var ip=new Uint8Array(64),op=new Uint8Array(64);for(var i=0;i<64;i++){ip[i]=k[i]^0x36;op[i]=k[i]^0x5c;}return sha256(cat(op,sha256(cat(ip,msg))));}
function hex(b){var s="";for(var i=0;i<b.length;i++)s+=(b[i]<16?"0":"")+b[i].toString(16);return s;}
function b64(b){var s="";for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s);}
function b64url(b){if(typeof b==="string")b=utf8(b);return b64(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function unb64(s){s=String(s).replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";var r=atob(s),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o;}
function rand(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a;}
W.sha256hex=function(s){return hex(sha256(utf8(s)));};W.hmac=hmac;W.hex=hex;W.b64url=b64url;W.unb64=unb64;W.utf8=utf8;W.TD=TD;
function uuid(){if(crypto.randomUUID)return crypto.randomUUID();var b=rand(16);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;var h=hex(b);return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);}

/* ---------------- Buffer (just enough) ---------------- */
function Buf(bytes){this.bytes=bytes;this.length=bytes.length;}
Buf.prototype.toString=function(enc){enc=enc||"utf8";if(enc==="hex")return hex(this.bytes);if(enc==="base64")return b64(this.bytes);if(enc==="base64url")return b64url(this.bytes);return TD.decode(this.bytes);};
Buf.prototype.toJSON=function(){return {type:"Buffer",data:Array.prototype.slice.call(this.bytes)};};
var Buffer={from:function(x,enc){if(x instanceof Buf)return new Buf(x.bytes.slice());if(Array.isArray(x)||x instanceof Uint8Array)return new Buf(new Uint8Array(x));enc=enc||"utf8";if(enc==="hex"){var o=new Uint8Array(x.length/2);for(var i=0;i<o.length;i++)o[i]=parseInt(x.substr(2*i,2),16);return new Buf(o);}if(enc==="base64"||enc==="base64url")return new Buf(unb64(x));return new Buf(utf8(x));},
 byteLength:function(s){return utf8(s).length;},isBuffer:function(b){return b instanceof Buf;},alloc:function(n){return new Buf(new Uint8Array(n));},concat:function(l){var t=[];l.forEach(function(b){t=t.concat(Array.prototype.slice.call(b.bytes));});return new Buf(new Uint8Array(t));}};

/* ---------------- pretty printing (Node-like inspect) ---------------- */
function inspect(v,d){d=d||0;if(v===null)return "null";if(v===undefined)return "undefined";var t=typeof v;
 if(t==="string")return d?"'"+v+"'":v;if(t==="number"||t==="boolean"||t==="bigint")return String(v);if(t==="function")return "[Function: "+(v.name||"anonymous")+"]";if(t==="symbol")return v.toString();
 if(v instanceof Error)return (v.name||"Error")+": "+v.message+(v.code?" { code: '"+v.code+"' }":"");if(v instanceof Date)return v.toISOString();if(v instanceof Buf)return "<Buffer "+hex(v.bytes.slice(0,20)).replace(/(..)/g,"$1 ").trim()+(v.length>20?" ...":"")+">";
 if(v instanceof Map)return "Map("+v.size+") {"+Array.from(v.entries()).map(function(e){return " "+inspect(e[0],d+1)+" => "+inspect(e[1],d+1);}).join(",")+" }";
 if(v instanceof Set)return "Set("+v.size+") {"+Array.from(v).map(function(e){return " "+inspect(e,d+1);}).join(",")+" }";
 if(d>3)return Array.isArray(v)?"[Array]":"[Object]";
 if(Array.isArray(v)){if(!v.length)return "[]";var a=v.map(function(x){return inspect(x,d+1);});var one="[ "+a.join(", ")+" ]";return one.length<72?one:"[\n"+a.map(function(x){return pad(d+1)+x;}).join(",\n")+"\n"+pad(d)+"]";}
 var ks=Object.keys(v);var nm=v.constructor&&v.constructor!==Object&&v.constructor.name?v.constructor.name+" ":"";if(!ks.length)return nm+"{}";
 var p=ks.map(function(k){return (/^[A-Za-z_$][\w$]*$/.test(k)?k:"'"+k+"'")+": "+inspect(v[k],d+1);});var s=nm+"{ "+p.join(", ")+" }";return s.length<72?s:nm+"{\n"+p.map(function(x){return pad(d+1)+x;}).join(",\n")+"\n"+pad(d)+"}";}
function pad(n){return new Array(n+1).join("  ");}
W.inspect=inspect;

/* ---------------- HTTP helpers ---------------- */
var STATUS={100:"Continue",101:"Switching Protocols",200:"OK",201:"Created",202:"Accepted",204:"No Content",301:"Moved Permanently",302:"Found",304:"Not Modified",400:"Bad Request",401:"Unauthorized",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",409:"Conflict",413:"Payload Too Large",415:"Unsupported Media Type",422:"Unprocessable Entity",429:"Too Many Requests",500:"Internal Server Error",502:"Bad Gateway",503:"Service Unavailable"};
W.STATUS=STATUS;
function parseQuery(q){var o={};if(!q)return o;q.split("&").forEach(function(p){if(!p)return;var i=p.indexOf("="),k=decodeURIComponent((i<0?p:p.slice(0,i)).replace(/\+/g," ")),v=i<0?"":decodeURIComponent(p.slice(i+1).replace(/\+/g," "));
 var m=/^([^\[]+)\[([^\]]*)\]$/.exec(k);if(m){o[m[1]]=o[m[1]]||{};if(m[2]==="")o[m[1]]=[].concat(Array.isArray(o[m[1]])?o[m[1]]:[],v);else o[m[1]][m[2]]=v;return;}
 if(k in o)o[k]=[].concat(o[k],v);else o[k]=v;});return o;}
function parseCookies(h){var o={};(h||"").split(/;\s*/).forEach(function(p){var i=p.indexOf("=");if(i>0){var k=p.slice(0,i).trim(),v=p.slice(i+1).trim();try{v=decodeURIComponent(v);}catch(e){}if(!(k in o))o[k]=v;}});return o;}
function serializeCookie(name,val,o){o=o||{};var s=name+"="+encodeURIComponent(val);if(o.maxAge!=null){s+="; Max-Age="+Math.floor(o.maxAge/1000);o.expires=o.expires||new Date(Date.now()+o.maxAge);}
 s+="; Path="+(o.path||"/");if(o.domain)s+="; Domain="+o.domain;if(o.expires)s+="; Expires="+new Date(o.expires).toUTCString();if(o.httpOnly)s+="; HttpOnly";if(o.secure)s+="; Secure";if(o.sameSite)s+="; SameSite="+(o.sameSite===true?"Strict":String(o.sameSite).charAt(0).toUpperCase()+String(o.sameSite).slice(1).toLowerCase());if(o.partitioned)s+="; Partitioned";return s;}
W.parseCookies=parseCookies;W.serializeCookie=serializeCookie;
function signCookie(v,secret){return "s:"+v+"."+b64(hmac(secret,v)).replace(/=+$/,"");}
function unsignCookie(v,secret){if(typeof v!=="string"||v.slice(0,2)!=="s:")return undefined;var i=v.lastIndexOf("."),val=v.slice(2,i);return signCookie(val,secret)===v?val:false;}
function httpError(status,msg,extra){var e=new Error(msg||STATUS[status]);e.status=e.statusCode=status;if(extra)for(var k in extra)e[k]=extra[k];return e;}

/* =================================================================== RUNTIME */
function Runtime(o){o=o||{};this.files=o.files||{};this.out=o.out||function(){};this.db=o.db||null;this.server=null;this.port=null;this.timers=[];this.sql=[];this.cache={};this.env={};this.reqLog=o.reqLog||null;this.io=null;this.apps=[];this.tests=null;this.decorTS=false;}
W.Runtime=Runtime;
Runtime.prototype.log=function(kind){var a=Array.prototype.slice.call(arguments,1);var fmt=a.map(function(x){return typeof x==="string"?x:inspect(x);});
 if(typeof a[0]==="string"&&/%[sdoOji]/.test(a[0])){var f=a[0],rest=a.slice(1);f=f.replace(/%[sdoOji]/g,function(m){if(!rest.length)return m;var v=rest.shift();return m==="%d"||m==="%i"?String(parseInt(v)):m==="%s"?String(v):inspect(v);});fmt=[f].concat(rest.map(function(x){return typeof x==="string"?x:inspect(x);}));}
 this.out(kind,fmt.join(" "));};
Runtime.prototype.console=function(){var rt=this,c={};["log","info","debug"].forEach(function(k){c[k]=function(){rt.log.apply(rt,["log"].concat([].slice.call(arguments)));};});
 c.warn=function(){rt.log.apply(rt,["warn"].concat([].slice.call(arguments)));};c.error=function(){rt.log.apply(rt,["error"].concat([].slice.call(arguments)));};
 c.table=function(d){if(!d||typeof d!=="object"){c.log(d);return;}var rows=Array.isArray(d)?d:Object.keys(d).map(function(k){return d[k];}),cols=[];rows.forEach(function(r){Object.keys(r||{}).forEach(function(k){if(cols.indexOf(k)<0)cols.push(k);});});
  var all=[["(index)"].concat(cols)].concat(rows.map(function(r,i){return [String(i)].concat(cols.map(function(k){return r&&r[k]!==undefined?inspect(r[k],1):"";}));})),wd=all[0].map(function(_,j){return Math.max.apply(null,all.map(function(r){return String(r[j]).length;}));});
  function line(l,m,r){return l+wd.map(function(w){return new Array(w+3).join("─");}).join(m)+r;}
  rt.out("log",[line("┌","┬","┐")].concat(all.map(function(r,i){var s="│"+r.map(function(x,j){x=String(x);return " "+x+new Array(wd[j]-x.length+2).join(" ");}).join("│")+"│";return i===0?s+"\n"+line("├","┼","┤"):s;})).concat([line("└","┴","┘")]).join("\n"));};
 c.time=function(l){c["_t"+l]=performance.now();};c.timeEnd=function(l){c.log((l||"default")+": "+(performance.now()-(c["_t"+l]||0)).toFixed(3)+"ms");};c.dir=function(o){c.log(o);};c.assert=function(v,m){if(!v)c.error("Assertion failed: "+(m||""));};return c;};
Runtime.prototype.timerApi=function(){var rt=this;return {
 setTimeout:function(f,ms){var a=[].slice.call(arguments,2);var id=setTimeout(function(){rt.guard(function(){f.apply(null,a);});},ms);rt.timers.push(["t",id]);return id;},
 setInterval:function(f,ms){var a=[].slice.call(arguments,2);var id=setInterval(function(){rt.guard(function(){f.apply(null,a);});},Math.max(ms||0,50));rt.timers.push(["i",id]);return id;},
 clearTimeout:function(id){clearTimeout(id);},clearInterval:function(id){clearInterval(id);}};};
Runtime.prototype.guard=function(f){try{var r=f();if(r&&r.then)r.then(null,this.crash.bind(this));}catch(e){this.crash(e);}};
Runtime.prototype.crash=function(e){this.out("error",this.fmtErr(e));};
Runtime.prototype.fmtErr=function(e){if(!e)return "Error";var s=(e.name||"Error")+": "+(e.message||String(e));if(e.code&&typeof e.code==="string")s+=" (code: "+e.code+")";
 var loc=/vfs:\/\/\/([^\s:)]+):(\d+)/.exec(e.stack||"");if(loc)s+="\n    at "+loc[1]+":"+loc[2];return s;};
Runtime.prototype.stop=function(){this.timers.forEach(function(t){t[0]==="t"?clearTimeout(t[1]):clearInterval(t[1]);});this.timers=[];this.server=null;this.port=null;if(this.io)this.io._shutdown();this.io=null;this.dead=true;};
Runtime.prototype.process=function(){var rt=this;if(this._proc)return this._proc;var h={};this._proc={env:this.env,argv:["node","/app/src/server.ts"],pid:4242,version:"v22.12.0",versions:{node:"22.12.0"},platform:"linux",arch:"x64",
 cwd:function(){return "/app";},exit:function(c){rt.out("info","process.exit("+(c||0)+")");throw new ExitSignal(c);},on:function(ev,f){h[ev]=f;return this;},once:function(ev,f){h[ev]=f;return this;},emit:function(){},
 nextTick:function(f){var a=[].slice.call(arguments,1);Promise.resolve().then(function(){f.apply(null,a);});},uptime:function(){return performance.now()/1000;},hrtime:{bigint:function(){return BigInt(Math.round(performance.now()*1e6));}},
 memoryUsage:function(){return {rss:52428800,heapTotal:20971520,heapUsed:12582912,external:1048576};},stdout:{write:function(s){rt.out("log",String(s).replace(/\n$/,""));}},stderr:{write:function(s){rt.out("error",String(s).replace(/\n$/,""));}}};return this._proc;};
function ExitSignal(c){this.code=c;this.message="process.exit("+c+")";}

Runtime.prototype.resolve=function(spec,from){var base=from.split("/").slice(0,-1);var p;
 if(spec.slice(0,2)==="@/")p=("src/"+spec.slice(2)).split("/");else if(spec.charAt(0)==="/")p=spec.slice(1).split("/");else p=base.concat(spec.split("/"));
 var st=[];p.forEach(function(s){if(s===""||s===".")return;if(s==="..")st.pop();else st.push(s);});var b=st.join("/");
 var c=[b,b+".ts",b+".js",b+".vue",b+".json",b+"/index.ts",b+"/index.js"];if(/\.js$/.test(b))c.splice(1,0,b.replace(/\.js$/,".ts"));
 for(var i=0;i<c.length;i++)if(this.files[c[i]]!=null)return c[i];return null;};
Runtime.prototype.compile=function(path,src){
 if(/\.json$/.test(path))return "module.exports="+src+";";
 if(this.compilers&&this.compilers[path.split(".").pop()])return this.compilers[path.split(".").pop()](path,src,this);
 if(/^\s*@[A-Za-z]/m.test(src)&&window.ts){var r=window.ts.transpileModule(src,{fileName:path,reportDiagnostics:false,compilerOptions:{module:1,target:6,experimentalDecorators:true,emitDecoratorMetadata:true,esModuleInterop:true}});return r.outputText;}
 return window.Sucrase.transform(src,{transforms:["typescript","imports"],filePath:path,production:true}).code;};
Runtime.prototype.require=function(spec,from){var b=spec.replace(/^node:/,"");
 if(this.builtins[b]){if(!this.cache["@"+b])this.cache["@"+b]={exports:this.builtins[b].call(this)};return this.cache["@"+b].exports;}
 if(this.extern&&this.extern[spec])return this.extern[spec];
 var p=this.resolve(spec,from||"src/index.ts");if(!p){var e=new Error("Cannot find module '"+spec+"'"+(from?" imported from "+from:""));e.code="MODULE_NOT_FOUND";throw e;}
 if(this.cache[p])return this.cache[p].exports;var m={exports:{},id:p};this.cache[p]=m;
 var code;try{code=this.compile(p,this.files[p]);}catch(e){delete this.cache[p];var se=new SyntaxError((e.message||String(e)).replace(/^.*?:\s*/,"")+"  ("+p+")");se.file=p;throw se;}
 var rt=this,tm=this.timerApi(),self=this;
 var fn=new Function("require","module","exports","__filename","__dirname","process","console","Buffer","setTimeout","setInterval","clearTimeout","clearInterval","fetch","localStorage","sessionStorage",code+"\n//# sourceURL=vfs:///"+p);
 fn.call(m.exports,function(s){return self.require(s,p);},m,m.exports,"/app/"+p,"/app/"+p.split("/").slice(0,-1).join("/"),this.process(),this.con||(this.con=this.console()),Buffer,tm.setTimeout,tm.setInterval,tm.clearTimeout,tm.clearInterval,this.fetch||function(){return Promise.reject(new Error("fetch is not available in this lab"));},this.localStorage||null,this.sessionStorage||null);
 return m.exports;};
Runtime.prototype.loadEnv=function(){var e=this.files[".env"];if(!e)return 0;var n=0,env=this.env;e.split("\n").forEach(function(l){var m=/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(l);if(m&&!/^\s*#/.test(l)){var v=m[2].replace(/\s+#.*$/,"");if(/^(["']).*\1$/.test(v))v=v.slice(1,-1);if(!(m[1] in env)){env[m[1]]=v;n++;}}});return n;};
Runtime.prototype.start=function(main){var rt=this;this.out("cmd","$ npm run dev");this.out("dim","> tsx watch "+main);
 try{this.require("./"+main,"index.ts");}catch(e){if(e instanceof ExitSignal)return;this.out("error",this.fmtErr(e));return false;}return true;};

/* ---- request dispatch (to whatever listen()ed) ---- */
Runtime.prototype.request=function(r){var rt=this;var t0=performance.now();
 if(!this.server)return Promise.resolve({status:0,error:"ECONNREFUSED",headers:{},body:"",ms:0});
 this.sql=[];var u=r.url||"/";if(/^https?:\/\//.test(u))u=u.replace(/^https?:\/\/[^\/]+/,"")||"/";
 var hd={};Object.keys(r.headers||{}).forEach(function(k){hd[k.toLowerCase()]=String(r.headers[k]);});if(!hd.host)hd.host="localhost:"+(this.port||3000);if(!hd["user-agent"])hd["user-agent"]="academy-client/1.0";
 var body=r.body==null?"":typeof r.body==="string"?r.body:JSON.stringify(r.body);if(body&&!hd["content-type"])hd["content-type"]="application/json";if(body)hd["content-length"]=String(utf8(body).length);
 return new Promise(function(res){var done=false;var to=setTimeout(function(){if(done)return;done=true;rt.out("warn","⏳ "+r.method+" "+u+": no response after 4 s. The request is hanging. Did you forget res.send() / return, or next()?");res({status:0,error:"TIMEOUT",headers:{},body:"",ms:4000});},4000);
  try{rt.server({method:(r.method||"GET").toUpperCase(),url:u,headers:hd,body:body},function(out){if(done)return;done=true;clearTimeout(to);out.ms=Math.max(1,Math.round(performance.now()-t0));out.sql=rt.sql.slice();res(out);});}
  catch(e){done=true;clearTimeout(to);rt.crash(e);res({status:0,error:String(e.message),headers:{},body:"",ms:0});}});};

/* =================================================================== EXPRESS */
function pathRe(p,end){var keys=[];if(p instanceof RegExp)return {re:p,keys:keys};if(p==="*"||p==="/*"||p==="/*splat"||p==="{*splat}")return {re:/^.*/,keys:keys};
 var s=String(p).replace(/\/$/,"");var r=s.split("/").map(function(seg,i){if(i===0&&seg==="")return "";if(seg.charAt(0)===":"){var opt=/\?$/.test(seg);keys.push(seg.slice(1).replace(/\?$/,""));return opt?"(?:/([^/]+))?":"/([^/]+)";}
  if(seg.charAt(0)==="*"){keys.push(seg.slice(1)||"0");return "/(.*)";}if(/^\{\*\w+\}$/.test(seg)){keys.push(seg.slice(2,-1));return "(?:/(.*))?";}return "/"+seg.replace(/[.+?^${}()|[\]\\]/g,"\\$&");}).join("");
 return {re:new RegExp("^"+r+(end?"/?$":"(?=/|$)"),"i"),keys:keys};}
function mkReq(r,app){var q=r.url.indexOf("?"),path=q<0?r.url:r.url.slice(0,q);
 var req={method:r.method,url:r.url,originalUrl:r.url,path:path||"/",query:parseQuery(q<0?"":r.url.slice(q+1)),headers:r.headers,params:{},baseUrl:"",body:undefined,rawBody:r.body,ip:"127.0.0.1",ips:[],protocol:"http",secure:false,hostname:"localhost",app:app,
  get:function(h){h=h.toLowerCase();if(h==="referer"||h==="referrer")return this.headers.referer||this.headers.referrer;return this.headers[h];},
  is:function(t){var ct=this.headers["content-type"]||"";return ct.indexOf(t==="json"?"json":t)>=0?t:false;},accepts:function(t){return t;}};
 req.header=req.get;return req;}
function mkRes(req,done,rt){var res={statusCode:200,_h:{"x-powered-by":"Express"},_cookies:[],locals:{},finished:false,req:req,
 get headersSent(){return this.finished;},
 status:function(c){this.statusCode=c;return this;},
 set:function(k,v){if(typeof k==="object"){for(var x in k)this.set(x,k[x]);return this;}if(this.finished){headersSent(rt);return this;}if(k.toLowerCase()==="set-cookie"){this._cookies=this._cookies.concat(v);return this;}this._h[k.toLowerCase()]=Array.isArray(v)?v.join(", "):String(v);return this;},
 header:function(k,v){return this.set(k,v);},setHeader:function(k,v){return this.set(k,v);},get:function(k){return this._h[k.toLowerCase()];},getHeader:function(k){return this._h[k.toLowerCase()];},removeHeader:function(k){delete this._h[k.toLowerCase()];},
 append:function(k,v){var o=this.get(k);return this.set(k,o?o+", "+v:v);},
 type:function(t){var m={json:"application/json; charset=utf-8",html:"text/html; charset=utf-8",text:"text/plain; charset=utf-8",txt:"text/plain; charset=utf-8"};return this.set("content-type",m[t]||t);},
 cookie:function(n,v,o){o=o||{};var val=typeof v==="object"?"j:"+JSON.stringify(v):String(v);if(o.signed){var sec=req.secret;if(!sec)throw new Error('cookieParser("secret") required for signed cookies');val=signCookie(val,sec);}this._cookies.push(serializeCookie(n,val,o));return this;},
 clearCookie:function(n,o){var c=Object.assign({},o||{});delete c.maxAge;c.expires=new Date(1);this._cookies.push(serializeCookie(n,"",c));return this;},
 json:function(o){if(!this._h["content-type"])this.type("json");return this.send(JSON.stringify(o===undefined?null:o));},
 send:function(b){if(b===undefined||b===null){return this.end("");}if(typeof b==="object"&&!(b instanceof Buf))return this.json(b);if(typeof b==="number"){this.statusCode=b;b=STATUS[b]||String(b);}
  if(typeof b==="string"&&!this._h["content-type"])this.type("html");return this.end(b instanceof Buf?b.toString():b);},
 sendStatus:function(c){this.statusCode=c;this.type("text");return this.end(STATUS[c]||String(c));},
 redirect:function(a,b){var u=b===undefined?a:b,c=b===undefined?302:a;this.statusCode=c;this.set("location",u);return this.end("Found. Redirecting to "+u);},
 location:function(u){return this.set("location",u);},
 end:function(b){if(this.finished){headersSent(rt);return this;}this.finished=true;var body=b==null?"":String(b);if(this.statusCode===204||this.statusCode===304)body="";
  var h=Object.assign({},this._h);if(body&&!h["content-length"])h["content-length"]=String(utf8(body).length);if(this._cookies.length)h["set-cookie"]=this._cookies.slice();
  if(this._onEnd)this._onEnd.forEach(function(f){try{f();}catch(e){}});done({status:this.statusCode,statusText:STATUS[this.statusCode]||"",headers:h,body:body});return this;},
 on:function(ev,f){if(ev==="finish"){(this._onEnd=this._onEnd||[]).push(f);}return this;},writeHead:function(c,h){this.statusCode=c;if(h)this.set(h);return this;},write:function(s){this._buf=(this._buf||"")+s;return true;}};
 return res;}
function headersSent(rt){var e=new Error("Cannot set headers after they are sent to the client");e.code="ERR_HTTP_HEADERS_SENT";rt.out("error","Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client\n    (you sent a response twice: check for a missing return after res.json / res.send)");}
var METHODS=["get","post","put","patch","delete","options","head","all"];
function mkRouter(rt,opts){opts=opts||{};var gid=0;
 function router(req,res,next){router.handle(req,res,next);}
 router.stack=[];router._isRouter=true;router.mergeParams=!!opts.mergeParams;
 router.use=function(){var a=[].slice.call(arguments),path="/";if(typeof a[0]==="string"||a[0] instanceof RegExp||(Array.isArray(a[0])&&typeof a[0][0]==="string"))path=a.shift();
  flat(a).forEach(function(fn){if(typeof fn!=="function")throw new TypeError("app.use() requires a middleware function but got a "+(fn===undefined?"undefined":typeof fn));var pr=pathRe(path,false);router.stack.push({re:pr.re,keys:pr.keys,fn:fn,path:path});});return router;};
 METHODS.forEach(function(m){router[m]=function(path){if(m==="get"&&arguments.length===1&&typeof path==="string"&&router._settings)return router._settings[path];var fns=flat([].slice.call(arguments,1));if(!fns.length)throw new Error("Route."+m+"() requires a callback function");
  var pr=pathRe(path,true),g=++gid;fns.forEach(function(fn){if(typeof fn!=="function")throw new TypeError("Route."+m+"() requires a callback function but got a "+typeof fn);router.stack.push({re:pr.re,keys:pr.keys,fn:fn,method:m.toUpperCase(),g:g,path:path});});return router;};});
 router.route=function(path){var o={};METHODS.forEach(function(m){o[m]=function(){router[m].apply(null,[path].concat([].slice.call(arguments)));return o;};});return o;};
 router.param=function(name,fn){(router._params=router._params||{})[name]=fn;return router;};
 router.handle=function(req,res,out){var i=0,stack=router.stack,sp=req.path,sb=req.baseUrl,spar=req.params,skipG=null;
  function next(err){if(err==="route"){skipG=lastG;err=null;}else skipG=null;if(err==="router"){err=null;i=stack.length;}
   req.path=sp;req.baseUrl=sb;req.params=spar;if(res.finished&&!err)return;
   while(i<stack.length){var L=stack[i++];if(skipG&&L.g===skipG)continue;var m=L.re.exec(req.path);if(!m)continue;
    if(L.method&&L.method!=="ALL"&&L.method!==req.method&&!(L.method==="GET"&&req.method==="HEAD"))continue;
    var p={};L.keys.forEach(function(k,j){if(m[j+1]!==undefined)p[k]=decodeURIComponent(m[j+1]);});
    if(L.method){req.params=Object.assign({},router.mergeParams?spar:{},p);lastG=L.g;}else{req.params=Object.assign({},router.mergeParams||!L.fn._isRouter?spar:{},p);if(L.fn._isRouter&&L.fn.mergeParams)req.params=Object.assign({},spar,p);var mt=m[0];if(mt&&mt!=="/"){req.baseUrl=sb+mt;req.path=req.path.slice(mt.length)||"/";}}
    return call(L.fn,err);}
   req.path=sp;req.baseUrl=sb;req.params=spar;if(out)out(err);}
  var lastG=null;
  function call(fn,err){var arity=fn.length;try{var r;if(err){if(arity===4)r=fn(err,req,res,next);else return next(err);}else{if(arity===4)return next();r=fn(req,res,next);}
    if(r&&typeof r.then==="function")r.then(null,function(e){next(e||new Error("Rejected promise"));});}catch(e){next(e);}}
  next();};
 return router;}
function flat(a){var o=[];a.forEach(function(x){if(Array.isArray(x))o=o.concat(flat(x));else o.push(x);});return o;}
function mkExpress(rt){
 function express(){var app=mkRouter(rt);app._settings={env:"development","x-powered-by":true};app.locals={};
  app.set=function(k,v){app._settings[k]=v;return app;};app.enable=function(k){app._settings[k]=true;return app;};app.disable=function(k){app._settings[k]=false;return app;};app.enabled=function(k){return !!app._settings[k];};app.disabled=function(k){return !app._settings[k];};
  app._dispatch=function(r){return new Promise(function(done){var req=mkReq(r,app),res=mkRes(req,done,rt);req.res=res;res.app=app;if(app._settings["x-powered-by"]===false)delete res._h["x-powered-by"];
   app.handle(req,res,function(err){if(res.finished){if(err)rt.out("error",rt.fmtErr(err));return;}
    if(err){var st=err.status||err.statusCode||500;if(st<400||st>599)st=500;if(st>=500)rt.out("error",rt.fmtErr(err));res.statusCode=st;res.type("html");res.end("<!DOCTYPE html>\n<html><body><pre>"+(st>=500?(err.name||"Error")+": "+err.message:(STATUS[st]||err.message))+"</pre></body></html>");}
    else{res.statusCode=404;res.type("html");res.end("<!DOCTYPE html>\n<html><body><pre>Cannot "+req.method+" "+req.path+"</pre></body></html>");}});});};
  app.listen=function(port,host,cb){if(typeof port==="function"){cb=port;port=3000;}if(typeof host==="function")cb=host;port=+port||3000;rt.port=port;rt.server=function(r,done){app._dispatch(r).then(done);};rt.apps.push(app);
   var srv={address:function(){return {port:port,address:"::",family:"IPv6"};},close:function(f){rt.server=null;if(f)f();},on:function(){return srv;},_dispatch:app._dispatch};app._srv=srv;if(rt.io&&rt.io._pending)rt.io._attach(srv);
   if(cb)rt.guard(function(){cb();});return srv;};
  return app;}
 express.Router=function(o){return mkRouter(rt,o);};
 express.json=function(o){o=o||{};var lim=/^(\d+)kb$/i.exec(o.limit||"100kb"),max=lim?+lim[1]*1024:102400;return function jsonParser(req,res,next){var ct=req.headers["content-type"]||"";
  if(req.body!==undefined||ct.indexOf("json")<0||!req.rawBody){return next();}if(utf8(req.rawBody).length>max)return next(httpError(413,"request entity too large",{type:"entity.too.large"}));
  try{req.body=JSON.parse(req.rawBody);}catch(e){return next(httpError(400,"Unexpected token in JSON: "+e.message,{type:"entity.parse.failed",body:req.rawBody}));}next();};};
 express.urlencoded=function(){return function urlencodedParser(req,res,next){var ct=req.headers["content-type"]||"";if(req.body===undefined&&ct.indexOf("urlencoded")>=0)req.body=parseQuery(req.rawBody||"");next();};};
 express.text=function(){return function(req,res,next){if(req.body===undefined&&(req.headers["content-type"]||"").indexOf("text/")===0)req.body=req.rawBody;next();};};
 express.static=function(dir){return function serveStatic(req,res,next){var f=(dir.replace(/^\.?\/?/,"")+req.path).replace(/\/$/,"/index.html");if(req.method==="GET"&&rt.files[f]!=null){res.type(/\.css$/.test(f)?"text/css":/\.js$/.test(f)?"application/javascript":"html").send(rt.files[f]);}else next();};};
 return express;}

/* =================================================================== small middleware libs */
function mkCookieParser(rt){return function cookieParser(secret){return function cookieParser(req,res,next){req.secret=secret;var c=parseCookies(req.headers.cookie);req.cookies={};req.signedCookies={};
 Object.keys(c).forEach(function(k){var v=c[k];if(secret&&v.slice(0,2)==="s:"){var u=unsignCookie(v,secret);req.signedCookies[k]=u;return;}if(v.slice(0,2)==="j:"){try{v=JSON.parse(v.slice(2));}catch(e){}}req.cookies[k]=v;});next();};};}
function mkCors(rt){return function cors(o){o=o||{};return function corsMiddleware(req,res,next){var origin=req.headers.origin,allow=o.origin===undefined?"*":o.origin;
 function ok(a){if(a===true)return origin;if(a==="*")return "*";if(typeof a==="string")return a===origin?a:a;if(a instanceof RegExp)return a.test(origin||"")?origin:false;if(Array.isArray(a))return a.indexOf(origin)>=0?origin:false;if(typeof a==="function")return a(origin)?origin:false;return false;}
 var v=ok(allow);if(v){res.set("access-control-allow-origin",v);if(v!=="*")res.set("vary","Origin");}if(o.credentials)res.set("access-control-allow-credentials","true");if(o.exposedHeaders)res.set("access-control-expose-headers",[].concat(o.exposedHeaders).join(","));
 if(req.method==="OPTIONS"){res.set("access-control-allow-methods",[].concat(o.methods||"GET,HEAD,PUT,PATCH,POST,DELETE").join(","));res.set("access-control-allow-headers",[].concat(o.allowedHeaders||req.headers["access-control-request-headers"]||"Content-Type,Authorization").join(","));if(o.maxAge)res.set("access-control-max-age",String(o.maxAge));res.statusCode=o.optionsSuccessStatus||204;return res.end("");}next();};};}
function mkHelmet(rt){return function helmet(){return function helmet(req,res,next){res.set({"content-security-policy":"default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests","cross-origin-opener-policy":"same-origin","cross-origin-resource-policy":"same-origin","origin-agent-cluster":"?1","referrer-policy":"no-referrer","strict-transport-security":"max-age=31536000; includeSubDomains","x-content-type-options":"nosniff","x-dns-prefetch-control":"off","x-download-options":"noopen","x-frame-options":"SAMEORIGIN","x-permitted-cross-domain-policies":"none","x-xss-protection":"0"});res.removeHeader("x-powered-by");next();};};}
function mkRateLimit(rt){var f=function rateLimit(o){o=o||{};var win=o.windowMs||60000,max=o.limit||o.max||5,hits={};var mw=function(req,res,next){var key=o.keyGenerator?o.keyGenerator(req):req.ip,now=Date.now(),h=hits[key];if(!h||now>h.reset)h=hits[key]={n:0,reset:now+win};h.n++;
 if(o.standardHeaders!==false){res.set("ratelimit-policy",max+";w="+Math.round(win/1000));res.set("ratelimit",'limit='+max+', remaining='+Math.max(0,max-h.n)+', reset='+Math.ceil((h.reset-now)/1000));}
 if(h.n>max){res.set("retry-after",String(Math.ceil((h.reset-now)/1000)));res.status(o.statusCode||429);var m=o.message||"Too many requests, please try again later.";return typeof m==="object"?res.json(m):res.send(m);}next();};mw.resetKey=function(k){delete hits[k];};return mw;};f.rateLimit=f;f.default=f;return f;}
function mkMorgan(rt){return function morgan(fmt){return function logger(req,res,next){var t0=performance.now(),m=req.method,u=req.originalUrl;res.on("finish",function(){var ms=(performance.now()-t0).toFixed(3),s=res.statusCode;rt.out(s>=500?"error":s>=400?"warn":"dim",fmt==="combined"?'127.0.0.1 - - ['+new Date().toUTCString()+'] "'+m+" "+u+' HTTP/1.1" '+s+" "+(res._h["content-length"]||"-"):m+" "+u+" "+s+" "+ms+" ms - "+(res._h["content-length"]||"-"));});next();};};}

/* =================================================================== auth libs */
function parseDur(x){if(typeof x==="number")return x;var m=/^(\d+(?:\.\d+)?)\s*(ms|s|m|h|d|w|y)?$/i.exec(String(x).trim());if(!m)throw new Error('"expiresIn" should be a number of seconds or string representing a timespan');var n=+m[1],u=(m[2]||"s").toLowerCase();return u==="ms"?n/1000:n*{s:1,m:60,h:3600,d:86400,w:604800,y:31557600}[u];}
function JWTErr(name,msg,extra){var e=new Error(msg);e.name=name;if(extra)for(var k in extra)e[k]=extra[k];return e;}
var JWT={
 sign:function(payload,secret,opts,cb){if(typeof opts==="function"){cb=opts;opts={};}opts=opts||{};if(secret==null||secret==="")throw new Error("secretOrPrivateKey must have a value");
  var alg=opts.algorithm||"HS256";if(alg!=="HS256")throw new Error('only "HS256" is available in this lab (RS256 is explained in the lesson)');
  var now=Math.floor(Date.now()/1000),p=typeof payload==="object"?Object.assign({},payload):payload;if(typeof p==="object"){if(!opts.noTimestamp&&p.iat==null)p.iat=now;if(opts.expiresIn!=null)p.exp=p.iat+Math.round(parseDur(opts.expiresIn));if(opts.subject)p.sub=String(opts.subject);if(opts.issuer)p.iss=opts.issuer;if(opts.audience)p.aud=opts.audience;if(opts.jwtid)p.jti=opts.jwtid;}
  var h=Object.assign({alg:alg,typ:"JWT"},opts.header||{}),data=b64url(JSON.stringify(h))+"."+b64url(typeof p==="string"?p:JSON.stringify(p)),tok=data+"."+b64url(hmac(secret,data));if(cb){setTimeout(function(){cb(null,tok);});return;}return tok;},
 decode:function(t,o){try{var p=String(t).split(".");var pl=JSON.parse(TD.decode(unb64(p[1])));return o&&o.complete?{header:JSON.parse(TD.decode(unb64(p[0]))),payload:pl,signature:p[2]}:pl;}catch(e){return null;}},
 verify:function(t,secret,opts,cb){if(typeof opts==="function"){cb=opts;opts={};}opts=opts||{};try{var r=JWT._verify(t,secret,opts);if(cb){cb(null,r);return;}return r;}catch(e){if(cb){cb(e);return;}throw e;}},
 _verify:function(t,secret,opts){if(!t)throw JWTErr("JsonWebTokenError","jwt must be provided");var p=String(t).split(".");if(p.length!==3)throw JWTErr("JsonWebTokenError","jwt malformed");var h;try{h=JSON.parse(TD.decode(unb64(p[0])));}catch(e){throw JWTErr("JsonWebTokenError","invalid token");}
  if(h.alg==="none")throw JWTErr("JsonWebTokenError","jwt signature is required");if(opts.algorithms&&opts.algorithms.indexOf(h.alg)<0)throw JWTErr("JsonWebTokenError","invalid algorithm");
  if(b64url(hmac(secret,p[0]+"."+p[1]))!==p[2])throw JWTErr("JsonWebTokenError","invalid signature");var pl=JSON.parse(TD.decode(unb64(p[1]))),now=Math.floor(Date.now()/1000);
  if(pl.nbf&&now<pl.nbf)throw JWTErr("NotBeforeError","jwt not active",{date:new Date(pl.nbf*1000)});if(pl.exp&&!opts.ignoreExpiration&&now>=pl.exp)throw JWTErr("TokenExpiredError","jwt expired",{expiredAt:new Date(pl.exp*1000)});
  if(opts.issuer&&pl.iss!==opts.issuer)throw JWTErr("JsonWebTokenError","jwt issuer invalid. expected: "+opts.issuer);if(opts.audience&&pl.aud!==opts.audience)throw JWTErr("JsonWebTokenError","jwt audience invalid. expected: "+opts.audience);return pl;}};
["JsonWebTokenError","TokenExpiredError","NotBeforeError"].forEach(function(n){var C=function(m){return JWTErr(n,m);};Object.defineProperty(C,Symbol.hasInstance,{value:function(e){return !!e&&(e.name===n||(n==="JsonWebTokenError"&&(e.name==="TokenExpiredError"||e.name==="NotBeforeError")));}});JWT[n]=C;});
W.JWT=JWT;
var B64B="./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function bcb64(b,n){var s="";for(var i=0;i<b.length;i++)s+=B64B[b[i]&63];return s.slice(0,n);}
function bcryptCore(pw,salt,rounds){var h=utf8(salt+pw),n=Math.pow(2,Math.min(rounds,14));for(var i=0;i<n;i++)h=sha256(cat(h,utf8(pw)));return bcb64(h,31);}
var BCRYPT={genSaltSync:function(r){r=r||10;return "$2b$"+(r<10?"0":"")+r+"$"+bcb64(rand(22),22);},
 hashSync:function(pw,salt){if(pw==null)throw new Error("data and salt arguments required");if(typeof salt==="number"||salt==null)salt=BCRYPT.genSaltSync(salt);var r=+salt.slice(4,6),s=salt.slice(7,29);return salt.slice(0,29)+bcryptCore(String(pw),s,r);},
 compareSync:function(pw,hash){if(typeof hash!=="string"||hash.length!==60)return false;return BCRYPT.hashSync(pw,hash.slice(0,29))===hash;},
 getRounds:function(h){return +h.slice(4,6);}};
BCRYPT.genSalt=function(r){return new Promise(function(res){setTimeout(function(){res(BCRYPT.genSaltSync(r));},5);});};
BCRYPT.hash=function(pw,s){return new Promise(function(res,rej){setTimeout(function(){try{res(BCRYPT.hashSync(pw,s));}catch(e){rej(e);}},20);});};
BCRYPT.compare=function(pw,h){return new Promise(function(res){setTimeout(function(){res(BCRYPT.compareSync(pw,h));},20);});};
W.BCRYPT=BCRYPT;

/* =================================================================== DATABASE drivers */
function SqlErr(e,sql){var m=String(e&&e.message||e);var err=new Error(m);err.name="SqliteError";
 err.code=/UNIQUE constraint/.test(m)?"SQLITE_CONSTRAINT_UNIQUE":/FOREIGN KEY/.test(m)?"SQLITE_CONSTRAINT_FOREIGNKEY":/NOT NULL constraint/.test(m)?"SQLITE_CONSTRAINT_NOTNULL":/CHECK constraint/.test(m)?"SQLITE_CONSTRAINT_CHECK":/no such table/.test(m)?"SQLITE_ERROR":/syntax error/.test(m)?"SQLITE_ERROR":"SQLITE_ERROR";err.sql=sql;return err;}
W.SqlErr=SqlErr;
function bindNamed(sql,obj){var o={};var re=/([@:$])([A-Za-z_]\w*)/g,m;while((m=re.exec(sql))){var k=m[2];if(k in obj)o[m[1]+k]=obj[k];}return o;}
function normVal(v){if(v===undefined)return null;if(typeof v==="boolean")return v?1:0;if(v instanceof Date)return v.toISOString();if(v!==null&&typeof v==="object")return JSON.stringify(v);return v;}
Runtime.prototype.q=function(sql,params,mode,tag){var db=this.db;if(!db)throw new Error("no database");params=params||[];
 var bp=params.length===1&&params[0]&&typeof params[0]==="object"&&!Array.isArray(params[0])?bindNamed(sql,params[0]):params.map(normVal);if(!Array.isArray(bp))Object.keys(bp).forEach(function(k){bp[k]=normVal(bp[k]);});
 this.sql.push({sql:sql.trim(),params:Array.isArray(bp)?bp:Object.values(bp),tag:tag});
 var st;try{st=db.prepare(sql);}catch(e){throw SqlErr(e,sql);}
 try{st.bind(bp);var rows=[];if(mode==="run"){st.step();st.free();return {changes:db.getRowsModified(),lastInsertRowid:db.exec("SELECT last_insert_rowid()")[0].values[0][0]};}
  while(st.step()){rows.push(st.getAsObject());if(mode==="get")break;}st.free();return mode==="get"?rows[0]:rows;}catch(e){try{st.free();}catch(x){}throw SqlErr(e,sql);}};
Runtime.prototype.exec=function(sql,tag){this.sql.push({sql:sql.trim(),params:[],tag:tag});try{this.db.exec(sql);}catch(e){throw SqlErr(e,sql);}};
function mkBetterSqlite(rt){function Database(file,o){if(!(this instanceof Database))return new Database(file,o);this.name=file||":memory:";this.open=true;this.inTransaction=false;if(o&&o.verbose)rt._verbose=o.verbose;}
 Database.prototype.prepare=function(sql){var self=this;if(typeof sql!=="string")throw new TypeError("Expected first argument to be a string");try{rt.db.prepare(sql).free();}catch(e){throw SqlErr(e,sql);}
  var raw=false,pluck=false;var st={source:sql,reader:/^\s*(SELECT|PRAGMA|WITH)|RETURNING/i.test(sql),
  all:function(){var r=rt.q(sql,[].slice.call(arguments),"all");return pluck?r.map(function(x){return x[Object.keys(x)[0]];}):raw?r.map(function(x){return Object.values(x);}):r;},
  get:function(){var r=rt.q(sql,[].slice.call(arguments),"get");return r&&pluck?r[Object.keys(r)[0]]:r;},
  run:function(){if(/RETURNING/i.test(sql)){var r=rt.q(sql,[].slice.call(arguments),"all");return {changes:r.length,lastInsertRowid:r[0]&&(r[0].id||0)};}return rt.q(sql,[].slice.call(arguments),"run");},
  iterate:function(){return st.all.apply(null,arguments)[Symbol.iterator]();},pluck:function(v){pluck=v!==false;return st;},raw:function(v){raw=v!==false;return st;},bind:function(){return st;}};return st;};
 Database.prototype.exec=function(sql){rt.exec(sql);return this;};
 Database.prototype.pragma=function(s){var m=/^(\w+)\s*=\s*(\w+)/.exec(s);if(m){rt.exec("PRAGMA "+s);return [];}try{return rt.q("PRAGMA "+s,[],"all");}catch(e){return [];}};
 Database.prototype.transaction=function(fn){var self=this;var t=function(){rt.exec("BEGIN");self.inTransaction=true;try{var r=fn.apply(null,arguments);rt.exec("COMMIT");self.inTransaction=false;return r;}catch(e){rt.exec("ROLLBACK");self.inTransaction=false;throw e;}};return t;};
 Database.prototype.close=function(){this.open=false;return this;};Database.prototype.function=function(){return this;};
 Database.default=Database;return Database;}
function pgSql(t){return t.replace(/\$(\d+)/g,"?$1").replace(/\bNOW\(\)/gi,"datetime('now')").replace(/\bILIKE\b/gi,"LIKE").replace(/::\w+/g,"");}
function mkPg(rt){function result(sql,params){var isSel=/^\s*(SELECT|WITH)|RETURNING/i.test(sql),rows=isSel?rt.q(pgSql(sql),params||[],"all","pg"):[];var cmd=(/^\s*(\w+)/.exec(sql)||[,"SELECT"])[1].toUpperCase();if(!isSel){var r=rt.q(pgSql(sql),params||[],"run","pg");return {rows:[],rowCount:r.changes,command:cmd};}return {rows:rows,rowCount:rows.length,command:cmd,fields:rows[0]?Object.keys(rows[0]).map(function(n){return {name:n};}):[]};}
 function Client(o){this.o=o;}Client.prototype.connect=function(){rt.out("dim","pg: connected to "+String((this.o&&this.o.connectionString)||"postgres://localhost:5432/app").replace(/:[^:@\/]+@/,":****@"));return Promise.resolve(this);};
 Client.prototype.query=function(t,p){var q=typeof t==="object"?t:{text:t,values:p};return new Promise(function(res,rej){setTimeout(function(){try{res(result(q.text,q.values));}catch(e){e.name="DatabaseError";if(/UNIQUE/.test(e.message))e.code="23505";else if(/FOREIGN/.test(e.message))e.code="23503";else if(/NOT NULL/.test(e.message))e.code="23502";else e.code="42601";rej(e);}},3);});};
 Client.prototype.release=function(){};Client.prototype.end=function(){return Promise.resolve();};
 function Pool(o){Client.call(this,o);this.totalCount=0;this.idleCount=0;this.waitingCount=0;}Pool.prototype=Object.create(Client.prototype);Pool.prototype.connect=function(){var c=new Client(this.o);return Promise.resolve(c);};Pool.prototype.on=function(){return this;};
 return {Pool:Pool,Client:Client,default:{Pool:Pool,Client:Client}};}

/* =================================================================== PRISMA (mini, schema-driven) */
var PTYPE={Int:"INTEGER",BigInt:"INTEGER",String:"TEXT",Boolean:"BOOLEAN",DateTime:"DATETIME",Float:"REAL",Decimal:"DECIMAL",Json:"TEXT"};
function parsePrisma(src){var models={},enums={};src=String(src||"").replace(/\/\/.*$/gm,"");var re=/(model|enum)\s+(\w+)\s*\{([^}]*)\}/g,m;
 while((m=re.exec(src))){if(m[1]==="enum"){enums[m[2]]=m[3].trim().split(/\s+/);continue;}var md={name:m[2],table:m[2],fields:[],ids:[],uniques:[]};
  m[3].split("\n").forEach(function(l){l=l.trim();if(!l)return;var mm=/^@@map\("([^"]+)"\)/.exec(l);if(mm){md.table=mm[1];return;}mm=/^@@unique\(\[([^\]]+)\]/.exec(l);if(mm){md.uniques.push(mm[1].split(/\s*,\s*/));return;}mm=/^@@id\(\[([^\]]+)\]/.exec(l);if(mm){md.ids=mm[1].split(/\s*,\s*/);return;}if(/^@@/.test(l))return;
   var f=/^(\w+)\s+(\w+)(\[\])?(\?)?\s*(.*)$/.exec(l);if(!f)return;var a=f[5]||"",fd={name:f[1],type:f[2],list:!!f[3],optional:!!f[4],col:f[1],attrs:a};
   var mp=/@map\("([^"]+)"\)/.exec(a);if(mp)fd.col=mp[1];if(/@id\b/.test(a)){fd.id=true;md.ids=[f[1]];}if(/@unique\b/.test(a))fd.unique=true;
   var df=/@default\((.*?)\)(?=\s|$)/.exec(a);if(df){var d=df[1];fd.def=d==="autoincrement()"?"auto":d==="now()"?"now":d==="uuid()"||d==="cuid()"?"uuid":d;}if(/@updatedAt/.test(a))fd.updatedAt=true;
   var rl=/@relation\((?:"[^"]*",\s*)?(?:name:\s*"[^"]*",\s*)?fields:\s*\[([^\]]+)\],\s*references:\s*\[([^\]]+)\]/.exec(a);if(rl){fd.rel={fields:rl[1].split(/\s*,\s*/),refs:rl[2].split(/\s*,\s*/)};}
   md.fields.push(fd);});models[md.name]=md;}
 Object.keys(models).forEach(function(n){models[n].fields.forEach(function(f){if(models[f.type])f.model=f.type;else if(enums[f.type])f.enumOf=enums[f.type];});});return {models:models,enums:enums};}
W.parsePrisma=parsePrisma;
function prismaDDL(s){var out=[];Object.keys(s.models).forEach(function(n){var md=s.models[n],cols=[],fks=[];md.fields.forEach(function(f){if(f.model)return;var t=f.enumOf?"TEXT":PTYPE[f.type]||"TEXT",c='"'+f.col+'" '+t;
  if(f.id&&md.ids.length===1)c+=" NOT NULL PRIMARY KEY"+(f.def==="auto"?" AUTOINCREMENT":"");else if(!f.optional)c+=" NOT NULL";if(f.def&&f.def!=="auto"&&f.def!=="uuid")c+=" DEFAULT "+(f.def==="now"?"CURRENT_TIMESTAMP":f.def==="true"?"true":f.def==="false"?"false":f.def);cols.push(c);});
  md.fields.forEach(function(f){if(f.rel){var tm=s.models[f.model];fks.push('CONSTRAINT "'+md.table+"_"+f.rel.fields.join("_")+'_fkey" FOREIGN KEY ('+f.rel.fields.map(function(x){return '"'+col(md,x)+'"';}).join(", ")+') REFERENCES "'+tm.table+'" ('+f.rel.refs.map(function(x){return '"'+col(tm,x)+'"';}).join(", ")+") ON DELETE "+(f.optional?"SET NULL":"RESTRICT")+" ON UPDATE CASCADE");}});
  if(md.ids.length>1)cols.push("PRIMARY KEY ("+md.ids.map(function(x){return '"'+col(md,x)+'"';}).join(", ")+")");
  out.push('-- CreateTable\nCREATE TABLE "'+md.table+'" (\n    '+cols.concat(fks).join(",\n    ")+"\n);");
  md.fields.forEach(function(f){if(f.unique)out.push('-- CreateIndex\nCREATE UNIQUE INDEX "'+md.table+"_"+f.col+'_key" ON "'+md.table+'"("'+f.col+'");');});
  md.uniques.forEach(function(u){out.push('-- CreateIndex\nCREATE UNIQUE INDEX "'+md.table+"_"+u.join("_")+'_key" ON "'+md.table+'"('+u.map(function(x){return '"'+col(md,x)+'"';}).join(", ")+");");});});return out.join("\n\n");}
W.prismaDDL=prismaDDL;
function col(md,f){var x=md.fields.filter(function(y){return y.name===f;})[0];return x?x.col:f;}
function PErr(code,msg,meta){var e=new Error(msg);e.name="PrismaClientKnownRequestError";e.code=code;e.meta=meta||{};e.clientVersion="6.1.0";return e;}
function mkPrisma(rt){
 function schema(){var f=rt.files["prisma/schema.prisma"];return parsePrisma(f||W.DEFAULT_PRISMA);}
 function PrismaClient(o){var s=schema(),self=this;this._log=o&&o.log;Object.keys(s.models).forEach(function(n){self[n.charAt(0).toLowerCase()+n.slice(1)]=delegate(s,s.models[n]);});
  this.$connect=function(){return Promise.resolve();};this.$disconnect=function(){return Promise.resolve();};
  this.$transaction=function(x){if(Array.isArray(x)){rt.exec("BEGIN","prisma");return Promise.all(x).then(function(r){rt.exec("COMMIT","prisma");return r;},function(e){rt.exec("ROLLBACK","prisma");throw e;});}
   rt.exec("BEGIN","prisma");return Promise.resolve().then(function(){return x(self);}).then(function(r){rt.exec("COMMIT","prisma");return r;},function(e){rt.exec("ROLLBACK","prisma");throw e;});};
  this.$queryRaw=function(strs){var vals=[].slice.call(arguments,1);var sql=strs.map(function(s,i){return s+(i<vals.length?"?":"");}).join("");return later(function(){return rt.q(sql,vals,"all","prisma");});};
  this.$queryRawUnsafe=function(sql){var p=[].slice.call(arguments,1);return later(function(){return rt.q(sql,p,"all","prisma");});};
  this.$executeRaw=function(strs){var vals=[].slice.call(arguments,1);var sql=strs.map(function(s,i){return s+(i<vals.length?"?":"");}).join("");return later(function(){return rt.q(sql,vals,"run","prisma").changes;});};}
 function later(f){return new Promise(function(res,rej){setTimeout(function(){try{res(f());}catch(e){rej(e);}},2);});}
 function delegate(s,md){var T='"'+md.table+'"';
  function fld(n){var f=md.fields.filter(function(x){return x.name===n;})[0];if(!f)throw new Error("Unknown argument `"+n+"`. Available options are listed in green: "+md.fields.filter(function(x){return !x.model;}).map(function(x){return x.name;}).join(", "));return f;}
  function where(w,p,alias){if(!w)return "";var parts=[];Object.keys(w).forEach(function(k){var v=w[k];
   if(k==="AND"||k==="OR"){var sub=[].concat(v).map(function(x){return "("+where(x,p,alias)+")";}).filter(function(x){return x!=="()";});if(sub.length)parts.push("("+sub.join(k==="AND"?" AND ":" OR ")+")");return;}
   if(k==="NOT"){parts.push("NOT ("+where(v,p,alias)+")");return;}
   var f=fld(k);if(f.model){var tm=s.models[f.model];if(f.list&&v&&(v.some||v.none||v.every)){var back=tm.fields.filter(function(x){return x.rel&&x.model===md.name;})[0];var sub=v.some||v.none||v.every;var p2=[];var ws=where(sub,p2,"t2");[].push.apply(p,p2);parts.push((v.none?"NOT ":"")+'EXISTS (SELECT 1 FROM "'+tm.table+'" t2 WHERE t2."'+col(tm,back.rel.fields[0])+'" = '+T+'."id"'+(ws?" AND "+ws:"")+")");}return;}
   var c=(alias?alias+".":T+".")+'"'+f.col+'"';
   if(v===null){parts.push(c+" IS NULL");return;}if(typeof v!=="object"||v instanceof Date){parts.push(c+" = ?");p.push(v);return;}
   Object.keys(v).forEach(function(op){var x=v[op];if(op==="mode")return;var ci=v.mode==="insensitive";
    if(op==="equals"){if(x===null)parts.push(c+" IS NULL");else{parts.push(c+" = ?");p.push(x);}}else if(op==="not"){if(x===null)parts.push(c+" IS NOT NULL");else{parts.push(c+" <> ?");p.push(x);}}
    else if(op==="in"||op==="notIn"){parts.push(c+(op==="in"?" IN (":" NOT IN (")+x.map(function(){return "?";}).join(",")+")");[].push.apply(p,x);}
    else if({lt:1,lte:1,gt:1,gte:1}[op]){parts.push(c+" "+{lt:"<",lte:"<=",gt:">",gte:">="}[op]+" ?");p.push(x);}
    else if(op==="contains"||op==="startsWith"||op==="endsWith"){parts.push(c+" LIKE ?");p.push((op==="startsWith"?"":"%")+x+(op==="endsWith"?"":"%"));}
    else throw new Error("Unknown argument `"+op+"`");});});return parts.join(" AND ");}
  function cols(sel){var f=md.fields.filter(function(x){return !x.model&&(!sel||sel[x.name]);});return f.map(function(x){return T+'."'+x.col+'"'+(x.col!==x.name?' AS "'+x.name+'"':"");}).join(", ");}
  function orderBy(o){if(!o)return "";return " ORDER BY "+[].concat(o).map(function(x){var k=Object.keys(x)[0];return T+'."'+fld(k).col+'" '+String(x[k]).toUpperCase();}).join(", ");}
  function conv(r){if(!r)return r;md.fields.forEach(function(f){if(f.type==="Boolean"&&r[f.name]!=null)r[f.name]=!!r[f.name];if(f.type==="DateTime"&&r[f.name]!=null)r[f.name]=new Date(String(r[f.name]).replace(" ","T")+(/Z|[+-]\d\d:?\d\d$/.test(r[f.name])?"":"Z"));});return r;}
  function include(rows,inc,sel){if(!rows.length)return rows;Object.keys(inc||{}).forEach(function(k){if(!inc[k])return;var f=fld(k),tm=s.models[f.model],sub=inc[k]===true?{}:inc[k],dd=delegate(s,tm);
    if(f.rel){var ids=rows.map(function(r){return r[f.rel.fields[0]];}).filter(function(x){return x!=null;});var w={};w[f.rel.refs[0]]={in:Array.from(new Set(ids))};var got=ids.length?dd._find(Object.assign({},sub,{where:Object.assign(w,sub.where||{})})):[];rows.forEach(function(r){r[k]=got.filter(function(g){return g[f.rel.refs[0]]===r[f.rel.fields[0]];})[0]||null;});}
    else{var back=tm.fields.filter(function(x){return x.rel&&x.model===md.name;})[0],fk=back.rel.fields[0],w2={};w2[fk]={in:rows.map(function(r){return r.id;})};var sub2=Object.assign({},sub,{where:Object.assign(w2,sub.where||{})}),strip=false;if(sub.select&&!sub.select[fk]){sub2.select=Object.assign({},sub.select);sub2.select[fk]=true;strip=true;}var got2=dd._find(sub2);rows.forEach(function(r){r[k]=got2.filter(function(g){return g[fk]===r.id;}).map(function(g){if(strip){g=Object.assign({},g);delete g[fk];}return g;});});}});
   if(sel){var keys=Object.keys(sel).filter(function(k){return sel[k];});rows.forEach(function(r){Object.keys(r).forEach(function(k){if(keys.indexOf(k)<0&&!(inc&&inc[k]))delete r[k];});});}return rows;}
  var d={_find:function(a){a=a||{};var p=[],w=where(a.where,p),sel=a.select,inc=a.include;if(sel){Object.keys(sel).forEach(function(k){var f=fld(k);if(f.model){inc=inc||{};inc[k]=sel[k];}});}
    var need=sel?Object.assign({},sel):null;if(need){md.fields.forEach(function(f){if(f.rel&&inc&&inc[f.name])f.rel.fields.forEach(function(x){need[x]=true;});});if(inc)need.id=true;}
    var sql="SELECT "+cols(need)+" FROM "+T+(w?" WHERE "+w:"")+orderBy(a.orderBy)+(a.take!=null?" LIMIT "+(+a.take):a.skip?" LIMIT -1":"")+(a.skip?" OFFSET "+(+a.skip):"");
    var rows=rt.q(sql,p,"all","prisma").map(conv);return include(rows,inc,sel);},
   findMany:function(a){return later(function(){return d._find(a);});},
   findFirst:function(a){return later(function(){return d._find(Object.assign({},a,{take:1}))[0]||null;});},
   findUnique:function(a){if(!a||!a.where)throw new Error("Argument `where` is missing.");return later(function(){return d._find(Object.assign({},a,{take:1}))[0]||null;});},
   findUniqueOrThrow:function(a){return d.findUnique(a).then(function(r){if(!r)throw PErr("P2025","No "+md.name+" found");return r;});},
   findFirstOrThrow:function(a){return d.findFirst(a).then(function(r){if(!r)throw PErr("P2025","No "+md.name+" found");return r;});},
   count:function(a){return later(function(){var p=[],w=where(a&&a.where,p);return rt.q("SELECT COUNT(*) AS c FROM "+T+(w?" WHERE "+w:""),p,"get","prisma").c;});},
   create:function(a){return later(function(){var data=Object.assign({},a.data),ks=[],vs=[];
     Object.keys(data).forEach(function(k){var f=fld(k);if(f.model){var c=data[k]&&data[k].connect;if(c&&f.rel){ks.push('"'+col(md,f.rel.fields[0])+'"');vs.push(c[f.rel.refs[0]]);}return;}ks.push('"'+f.col+'"');vs.push(data[k]);});
     md.fields.forEach(function(f){if(f.def==="uuid"&&!(f.name in data)){ks.push('"'+f.col+'"');vs.push(uuid());}if(f.updatedAt&&!(f.name in data)){ks.push('"'+f.col+'"');vs.push(new Date().toISOString());}});
     try{var r=rt.q("INSERT INTO "+T+" ("+ks.join(", ")+") VALUES ("+vs.map(function(){return "?";}).join(", ")+") RETURNING "+cols(null),vs,"all","prisma");}catch(e){throw pmap(e,md);}var row=conv(r[0]);return a.include?include([row],a.include)[0]:a.select?include([row],null,a.select)[0]:row;});},
   createMany:function(a){return later(function(){var n=0;[].concat(a.data).forEach(function(x){var ks=Object.keys(x);try{rt.q("INSERT INTO "+T+" ("+ks.map(function(k){return '"'+fld(k).col+'"';}).join(", ")+") VALUES ("+ks.map(function(){return "?";}).join(", ")+")",ks.map(function(k){return x[k];}),"run","prisma");n++;}catch(e){if(!a.skipDuplicates)throw pmap(e,md);}});return {count:n};});},
   update:function(a){return later(function(){var p=[],set=[];Object.keys(a.data).forEach(function(k){var f=fld(k),v=a.data[k];if(v&&typeof v==="object"&&!(v instanceof Date)){if("increment" in v){set.push('"'+f.col+'" = "'+f.col+'" + ?');p.push(v.increment);return;}if("decrement" in v){set.push('"'+f.col+'" = "'+f.col+'" - ?');p.push(v.decrement);return;}if("set" in v)v=v.set;}set.push('"'+f.col+'" = ?');p.push(v);});
     md.fields.forEach(function(f){if(f.updatedAt&&!(f.name in a.data)){set.push('"'+f.col+'" = ?');p.push(new Date().toISOString());}});
     var wp=[],w=where(a.where,wp);var r;try{r=rt.q("UPDATE "+T+" SET "+set.join(", ")+" WHERE "+w+" RETURNING "+cols(null),p.concat(wp),"all","prisma");}catch(e){throw pmap(e,md);}if(!r.length)throw PErr("P2025","An operation failed because it depends on one or more records that were required but not found. Record to update not found.",{modelName:md.name,cause:"Record to update not found."});return conv(r[0]);});},
   updateMany:function(a){return later(function(){var p=[],set=Object.keys(a.data).map(function(k){p.push(a.data[k]);return '"'+fld(k).col+'" = ?';});var wp=[],w=where(a.where,wp);return {count:rt.q("UPDATE "+T+" SET "+set.join(", ")+(w?" WHERE "+w:""),p.concat(wp),"run","prisma").changes};});},
   upsert:function(a){return d.findUnique({where:a.where}).then(function(r){return r?d.update({where:a.where,data:a.update}):d.create({data:a.create});});},
   delete:function(a){return later(function(){var p=[],w=where(a.where,p);var r;try{r=rt.q("DELETE FROM "+T+" WHERE "+w+" RETURNING "+cols(null),p,"all","prisma");}catch(e){throw pmap(e,md);}if(!r.length)throw PErr("P2025","An operation failed because it depends on one or more records that were required but not found. Record to delete does not exist.",{modelName:md.name,cause:"Record to delete does not exist."});return conv(r[0]);});},
   deleteMany:function(a){return later(function(){var p=[],w=where(a&&a.where,p);return {count:rt.q("DELETE FROM "+T+(w?" WHERE "+w:""),p,"run","prisma").changes};});},
   aggregate:function(a){return later(function(){var p=[],w=where(a.where,p),sel=[],out={};["_avg","_sum","_min","_max"].forEach(function(fn){if(a[fn])Object.keys(a[fn]).forEach(function(k){sel.push(fn.slice(1).toUpperCase()+'("'+fld(k).col+'") AS "'+fn+"."+k+'"');});});if(a._count)sel.push('COUNT(*) AS "_count._all"');
     var r=rt.q("SELECT "+sel.join(", ")+" FROM "+T+(w?" WHERE "+w:""),p,"get","prisma");Object.keys(r).forEach(function(k){var x=k.split(".");(out[x[0]]=out[x[0]]||{})[x[1]]=r[k];});if(out._count&&a._count===true)out._count=out._count._all;return out;});},
   groupBy:function(a){return later(function(){var by=[].concat(a.by),p=[],w=where(a.where,p),sel=by.map(function(k){return '"'+fld(k).col+'" AS "'+k+'"';});if(a._count)sel.push('COUNT(*) AS "_count"');["_avg","_sum","_min","_max"].forEach(function(fn){if(a[fn])Object.keys(a[fn]).forEach(function(k){sel.push(fn.slice(1).toUpperCase()+'("'+fld(k).col+'") AS "'+fn+"."+k+'"');});});
     var rows=rt.q("SELECT "+sel.join(", ")+" FROM "+T+(w?" WHERE "+w:"")+" GROUP BY "+by.map(function(k){return '"'+fld(k).col+'"';}).join(", "),p,"all","prisma");return rows.map(function(r){var o={};Object.keys(r).forEach(function(k){var x=k.split(".");if(x.length>1)(o[x[0]]=o[x[0]]||{})[x[1]]=r[k];else if(k==="_count")o._count={_all:r[k]};else o[k]=r[k];});return o;});});}};
  return d;}
 function pmap(e,md){if(e.code==="SQLITE_CONSTRAINT_UNIQUE"){var f=(/\.(\w+)$/.exec(e.message)||[])[1];return PErr("P2002","Unique constraint failed on the fields: (`"+f+"`)",{target:[f],modelName:md.name});}if(e.code==="SQLITE_CONSTRAINT_FOREIGNKEY")return PErr("P2003","Foreign key constraint violated on the foreign key",{modelName:md.name});if(e.code==="SQLITE_CONSTRAINT_NOTNULL"){var e2=new Error("Argument `"+((/\.(\w+)$/.exec(e.message)||[])[1])+"` is missing.");e2.name="PrismaClientValidationError";return e2;}return e;}
 var Prisma={PrismaClientKnownRequestError:function(){},PrismaClientValidationError:function(){}};
 Object.defineProperty(Prisma.PrismaClientKnownRequestError,Symbol.hasInstance,{value:function(e){return e&&e.name==="PrismaClientKnownRequestError";}});
 Object.defineProperty(Prisma.PrismaClientValidationError,Symbol.hasInstance,{value:function(e){return e&&e.name==="PrismaClientValidationError";}});
 return {PrismaClient:PrismaClient,Prisma:Prisma};}
W.DEFAULT_PRISMA='model Department {\n  id      Int        @id @default(autoincrement())\n  name    String\n  city    String?\n  devices Device[]\n  @@map("departments")\n}\n\nmodel Device {\n  id        Int         @id @default(autoincrement())\n  name      String\n  type      String?\n  deptId    Int?        @map("dept_id")\n  dept      Department? @relation(fields: [deptId], references: [id])\n  ip        String?     @unique\n  status    String?     @default("online")\n  installed String?\n  tickets   Ticket[]\n  @@map("devices")\n}\n\nmodel Ticket {\n  id         Int     @id @default(autoincrement())\n  deviceId   Int?    @map("device_id")\n  device     Device? @relation(fields: [deviceId], references: [id])\n  employeeId Int?    @map("employee_id")\n  opened     String?\n  priority   String?\n  status     String?\n  title      String?\n  @@map("tickets")\n}\n';
W.mkPrisma=mkPrisma;

/* =================================================================== DRIZZLE (mini) */
function mkDrizzle(rt){var SQLK={};
 function colB(name,type){var c={_col:true,name:name,type:type,notNull:false,pk:false,ai:false,uniq:false,def:undefined,mode:null,
  primaryKey:function(o){c.pk=true;c.notNull=true;if(o&&o.autoIncrement)c.ai=true;return c;},notNull:function(){c.notNull=true;return c;},unique:function(){c.uniq=true;return c;},default:function(v){c.def=v;return c;},$defaultFn:function(f){c.defFn=f;return c;},references:function(f){c.ref=f;return c;}};return c;}
 function sqliteTable(name,cols){var t={_table:name,_cols:cols};Object.keys(cols).forEach(function(k){cols[k].key=k;cols[k].table=t;t[k]=cols[k];});return t;}
 var core={sqliteTable:sqliteTable,integer:function(n,o){var c=colB(n,"integer");if(o&&o.mode)c.mode=o.mode;return c;},text:function(n,o){var c=colB(n,"text");if(o&&o.enum)c.enum=o.enum;return c;},real:function(n){return colB(n,"real");},blob:function(n){return colB(n,"blob");}};
 function cref(c){return '"'+c.table._table+'"."'+c.name+'"';}
 function cond(op){return function(a,b){return {_c:true,build:function(p){if(op==="isNull")return cref(a)+" IS NULL";if(op==="isNotNull")return cref(a)+" IS NOT NULL";if(op==="in"){[].push.apply(p,b);return cref(a)+" IN ("+b.map(function(){return "?";}).join(", ")+")";}
   if(b&&b._col)return cref(a)+" "+op+" "+cref(b);p.push(b instanceof Date?b.toISOString():typeof b==="boolean"?(b?1:0):b);return cref(a)+" "+op+" ?";}};};}
 var ops={eq:cond("="),ne:cond("<>"),gt:cond(">"),gte:cond(">="),lt:cond("<"),lte:cond("<="),like:cond("like"),isNull:cond("isNull"),isNotNull:cond("isNotNull"),inArray:cond("in"),
  and:function(){var a=[].slice.call(arguments).filter(Boolean);return {_c:true,build:function(p){return "("+a.map(function(x){return x.build(p);}).join(" and ")+")";}};},
  or:function(){var a=[].slice.call(arguments).filter(Boolean);return {_c:true,build:function(p){return "("+a.map(function(x){return x.build(p);}).join(" or ")+")";}};},
  not:function(x){return {_c:true,build:function(p){return "not "+x.build(p);}};},asc:function(c){return {o:cref(c)+" asc"};},desc:function(c){return {o:cref(c)+" desc"};},
  count:function(){return {_agg:"count(*)"};},sql:function(strs){var v=[].slice.call(arguments,1);return {_c:true,_agg:null,build:function(p){return strs.map(function(s,i){if(i<v.length){var x=v[i];if(x&&x._col)return s+cref(x);p.push(x);return s+"?";}return s;}).join("");}};}};
 function conv(t,r){var o={};Object.keys(t._cols).forEach(function(k){var c=t._cols[k];var v=r[c.name];if(c.mode==="boolean"&&v!=null)v=!!v;if(c.mode==="timestamp"&&v!=null)v=new Date(typeof v==="number"?v*1000:v);o[k]=v;});return o;}
 function dbFactory(){function q(sql,p,mode){return rt.q(sql,p,mode,"drizzle");}
  function thenable(run){var b={then:function(a,c){return Promise.resolve().then(run).then(a,c);},catch:function(c){return b.then(null,c);},all:function(){return run();},get:function(){var r=run();return Array.isArray(r)?r[0]:r;},run:function(){return run();},execute:function(){return Promise.resolve().then(run);},toSQL:function(){return b._sql();}};return b;}
  var db={select:function(fields){var st={fields:fields,joins:[],where:null,order:[],lim:null,off:null,grp:[]};var b=thenable(function(){return exec();});
    function build(p){var t=st.from,sel;if(st.fields){sel=Object.keys(st.fields).map(function(k){var f=st.fields[k];if(f._col)return cref(f)+' as "'+k+'"';if(f._agg)return f._agg+' as "'+k+'"';return f.build(p)+' as "'+k+'"';}).join(", ");}
     else{var ts=[t].concat(st.joins.map(function(j){return j.t;}));sel=ts.map(function(tt){return Object.keys(tt._cols).map(function(k){return cref(tt._cols[k])+(st.joins.length?' as "'+tt._table+"__"+k+'"':"");}).join(", ");}).join(", ");}
     var s="select "+sel+' from "'+t._table+'"'+st.joins.map(function(j){return " "+j.kind+' join "'+j.t._table+'" on '+j.on.build(p);}).join("");if(st.where)s+=" where "+st.where.build(p);if(st.grp.length)s+=" group by "+st.grp.map(cref).join(", ");if(st.order.length)s+=" order by "+st.order.map(function(o){return o.o||cref(o)+"";}).join(", ");if(st.lim!=null)s+=" limit ?";if(st.off!=null)s+=" offset ?";if(st.lim!=null)p.push(st.lim);if(st.off!=null)p.push(st.off);return s;}
    function exec(){var p=[],s=build(p),rows=q(s,p,"all");if(st.fields)return rows;if(!st.joins.length)return rows.map(function(r){return conv(st.from,r);});
     return rows.map(function(r){var o={};[st.from].concat(st.joins.map(function(j){return j.t;})).forEach(function(tt){var x={},any=false;Object.keys(tt._cols).forEach(function(k){x[k]=r[tt._table+"__"+k];if(x[k]!=null)any=true;});o[tt._table]=any?x:null;});return o;});}
    b.from=function(t){st.from=t;return b;};b.where=function(c){st.where=c;return b;};b.orderBy=function(){st.order=[].slice.call(arguments);return b;};b.limit=function(n){st.lim=n;return b;};b.offset=function(n){st.off=n;return b;};b.groupBy=function(){st.grp=[].slice.call(arguments);return b;};
    ["leftJoin","innerJoin","rightJoin"].forEach(function(k){b[k]=function(t,on){st.joins.push({t:t,on:on,kind:k.replace("Join","")});return b;};});b._sql=function(){var p=[];return {sql:build(p),params:p};};return b;},
   insert:function(t){var st={vals:[],ret:null};var b=thenable(function(){return exec();});b.values=function(v){st.vals=[].concat(v);return b;};b.returning=function(f){st.ret=f||true;return b;};b.onConflictDoNothing=function(){st.ign=true;return b;};
    function build(v,p){var ks=Object.keys(t._cols).filter(function(k){return k in v||t._cols[k].defFn;});ks.forEach(function(k){var c=t._cols[k];var x=k in v?v[k]:c.defFn();p.push(c.mode==="boolean"?(x?1:0):x instanceof Date?Math.floor(x/1000):x);});return "insert"+(st.ign?" or ignore":"")+' into "'+t._table+'" ('+ks.map(function(k){return '"'+t._cols[k].name+'"';}).join(", ")+") values ("+ks.map(function(){return "?";}).join(", ")+")"+(st.ret?" returning "+Object.keys(t._cols).map(function(k){return '"'+t._cols[k].name+'"';}).join(", "):"");}
    function exec(){var out=[];st.vals.forEach(function(v){var p=[],s=build(v,p);if(st.ret)out=out.concat(q(s,p,"all").map(function(r){return conv(t,r);}));else out.push(q(s,p,"run"));});return st.ret?out:{changes:out.length,lastInsertRowid:out.length?out[out.length-1].lastInsertRowid:0};}b._sql=function(){var p=[];return {sql:build(st.vals[0]||{},p),params:p};};return b;},
   update:function(t){var st={};var b=thenable(function(){var p=[],s=build(p);return st.ret?q(s,p,"all").map(function(r){return conv(t,r);}):q(s,p,"run");});b.set=function(v){st.set=v;return b;};b.where=function(c){st.where=c;return b;};b.returning=function(){st.ret=true;return b;};
    function build(p){var s='update "'+t._table+'" set '+Object.keys(st.set).map(function(k){var v=st.set[k];p.push(typeof v==="boolean"?(v?1:0):v);return '"'+t._cols[k].name+'" = ?';}).join(", ");if(st.where)s+=" where "+st.where.build(p);if(st.ret)s+=" returning *";return s;}b._sql=function(){var p=[];return {sql:build(p),params:p};};return b;},
   delete:function(t){var st={};var b=thenable(function(){var p=[],s=build(p);return st.ret?q(s,p,"all").map(function(r){return conv(t,r);}):q(s,p,"run");});b.where=function(c){st.where=c;return b;};b.returning=function(){st.ret=true;return b;};
    function build(p){return 'delete from "'+t._table+'"'+(st.where?" where "+st.where.build(p):"")+(st.ret?" returning *":"");}b._sql=function(){var p=[];return {sql:build(p),params:p};};return b;},
   run:function(x){var p=[];return q(x.build(p),p,"run");},all:function(x){var p=[];return q(x.build(p),p,"all");},
   transaction:function(f){rt.exec("BEGIN","drizzle");try{var r=f(db);if(r&&r.then)return r.then(function(v){rt.exec("COMMIT","drizzle");return v;},function(e){rt.exec("ROLLBACK","drizzle");throw e;});rt.exec("COMMIT","drizzle");return r;}catch(e){rt.exec("ROLLBACK","drizzle");throw e;}}};return db;}
 return {core:core,ops:ops,drizzle:function(){return dbFactory();}};}

/* =================================================================== TYPEORM (mini, decorators) */
function mkTypeorm(rt){var ENT=new Map();function meta(c){if(!ENT.has(c))ENT.set(c,{cls:c,table:null,cols:[],rels:[]});return ENT.get(c);}
 function Entity(n){return function(c){var m=meta(c);m.table=typeof n==="string"?n:(n&&n.name)||c.name.toLowerCase();};}
 function addCol(o,extra){return function(t,k){var m=meta(t.constructor);var x=Object.assign({prop:k,name:(o&&o.name)||k},o||{},extra||{});m.cols=m.cols.filter(function(c){return c.prop!==k;});m.cols.push(x);};}
 function Column(o){if(typeof o==="string")o={type:o};return addCol(o);}
 function rel(kind){return function(tf,inv,o){return function(t,k){meta(t.constructor).rels.push({prop:k,kind:kind,target:tf,inv:inv,opts:o||{}});};};}
 function JoinColumn(o){return function(t,k){var m=meta(t.constructor);var r=m.rels.filter(function(x){return x.prop===k;})[0];var fn=(o&&o.name)||k+"Id";if(r)r.join=fn;else (m._pendingJoin=m._pendingJoin||{})[k]=fn;};}
 function fin(m){if(m._pendingJoin){m.rels.forEach(function(r){if(m._pendingJoin[r.prop])r.join=m._pendingJoin[r.prop];});delete m._pendingJoin;}m.rels.forEach(function(r){if(r.kind==="ManyToOne"&&!r.join)r.join=r.prop+"Id";});return m;}
 function qn(s){return '"'+s+'"';}
 function Repo(cls){var m=fin(meta(cls));if(!m.table)throw new Error('No metadata for "'+cls.name+'" was found. (Did you forget @Entity()?)');var T=qn(m.table);
  function colOf(p){var c=m.cols.filter(function(x){return x.prop===p;})[0];if(c)return c.name;var r=m.rels.filter(function(x){return x.prop===p;})[0];if(r&&r.join)return r.join;throw new Error('Property "'+p+'" was not found in "'+cls.name+'". Make sure your query is correct.');}
  function where(w,p,a){if(!w)return "";if(Array.isArray(w))return "("+w.map(function(x){return "("+where(x,p,a)+")";}).join(" OR ")+")";return Object.keys(w).map(function(k){var v=w[k],c=(a||T)+"."+qn(colOf(k));if(v===null||(v&&v._op==="IsNull"))return c+" IS NULL";if(v&&v._op){if(v._op==="In"){[].push.apply(p,v.v);return c+" IN ("+v.v.map(function(){return "?";}).join(", ")+")";}if(v._op==="Not"){p.push(v.v);return c+" != ?";}if(v._op==="Between"){p.push(v.v[0],v.v[1]);return c+" BETWEEN ? AND ?";}p.push(v.v);return c+" "+v._op+" ?";}p.push(v);return c+" = ?";}).join(" AND ");}
  function load(row){var o=Object.create(cls.prototype);m.cols.forEach(function(c){if(!(c.name in row))return;var v=row[c.name];if(c.type==="boolean"&&v!=null)v=!!v;o[c.prop]=v;});m.rels.forEach(function(r){if(r.join&&row[r.join]!==undefined)Object.defineProperty(o,"__fk_"+r.prop,{value:row[r.join],enumerable:false});});return o;}
  function rels(list,names){names=Array.isArray(names)?names:Object.keys(names||{}).filter(function(k){return names[k];});names.forEach(function(n){var r=m.rels.filter(function(x){return x.prop===n;})[0];if(!r)throw new Error('Relation with property path '+n+' in entity was not found.');var tc=r.target(),tr=Repo(tc),tm=fin(meta(tc));
    if(r.kind==="ManyToOne"){list.forEach(function(o){var id=o["__fk_"+n];o[n]=id==null?null:tr._find({where:{id:id}})[0]||null;});}
    else{var back=tm.rels.filter(function(x){return x.kind==="ManyToOne"&&x.target()===cls;})[0];list.forEach(function(o){var w={};w[back.prop]=o.id;o[n]=tr._find({where:w,_rawfk:back.join});});}});return list;}
  var repo={metadata:{tableName:m.table,columns:m.cols},_find:function(o){o=o||{};var p=[];var w=o._rawfk?T+"."+qn(o._rawfk)+" = ?":where(o.where,p);if(o._rawfk)p.push(o.where[Object.keys(o.where)[0]]);
    var sel=m.cols.filter(function(c){return !o.select||(Array.isArray(o.select)?o.select.indexOf(c.prop)>=0:o.select[c.prop]);}).map(function(c){return T+"."+qn(c.name)+" AS "+qn(m.table+"_"+c.prop);}).concat(m.rels.filter(function(r){return r.join;}).map(function(r){return T+"."+qn(r.join)+" AS "+qn(m.table+"_"+r.join);}));
    var ord=o.order?" ORDER BY "+Object.keys(o.order).map(function(k){return T+"."+qn(colOf(k))+" "+String(o.order[k]).toUpperCase();}).join(", "):"";
    var sql="SELECT "+sel.join(", ")+" FROM "+T+(w?" WHERE "+w:"")+ord+(o.take!=null?" LIMIT "+(+o.take):o.skip?" LIMIT -1":"")+(o.skip?" OFFSET "+(+o.skip):"");
    var rows=rt.q(sql,p,"all","typeorm").map(function(r){var x={};Object.keys(r).forEach(function(k){x[k.slice(m.table.length+1)]=r[k];});m.cols.forEach(function(c){if(c.prop!==c.name){x[c.name]=x[c.prop];}});return load(x);});return o.relations?rels(rows,o.relations):rows;},
   find:function(o){return Promise.resolve().then(function(){return repo._find(o);});},findBy:function(w){return repo.find({where:w});},
   findOne:function(o){return repo.find(Object.assign({},o,{take:1})).then(function(r){return r[0]||null;});},findOneBy:function(w){return repo.findOne({where:w});},
   findOneOrFail:function(o){return repo.findOne(o).then(function(r){if(!r){var e=new Error('Could not find any entity of type "'+cls.name+'" matching: '+JSON.stringify(o.where||o));e.name="EntityNotFoundError";throw e;}return r;});},
   count:function(o){return Promise.resolve().then(function(){var p=[],w=where(o&&o.where,p);return rt.q("SELECT COUNT(*) AS c FROM "+T+(w?" WHERE "+w:""),p,"get","typeorm").c;});},
   create:function(x){var o=Object.create(cls.prototype);Object.assign(o,x||{});return o;},
   save:function(x){return Promise.resolve().then(function(){var list=[].concat(x);list.forEach(function(o){var data={};m.cols.forEach(function(c){if(o[c.prop]!==undefined&&!(c.generated&&o[c.prop]==null))data[c.name]=o[c.prop];});m.rels.forEach(function(r){if(r.join&&o[r.prop]!==undefined)data[r.join]=o[r.prop]&&typeof o[r.prop]==="object"?o[r.prop].id:o[r.prop];});
     m.cols.forEach(function(c){if(c.createDate&&o.id==null)data[c.name]=new Date().toISOString();if(c.updateDate)data[c.name]=new Date().toISOString();});var ks=Object.keys(data).filter(function(k){return k!=="id";});
     if(o.id!=null&&rt.q("SELECT 1 AS x FROM "+T+" WHERE \"id\" = ?",[o.id],"get","typeorm")){rt.q("UPDATE "+T+" SET "+ks.map(function(k){return qn(k)+" = ?";}).join(", ")+' WHERE "id" = ?',ks.map(function(k){return data[k];}).concat([o.id]),"run","typeorm");}
     else{var r=rt.q("INSERT INTO "+T+"("+ks.map(qn).join(", ")+") VALUES ("+ks.map(function(){return "?";}).join(", ")+")",ks.map(function(k){return data[k];}),"run","typeorm");o.id=r.lastInsertRowid;m.cols.forEach(function(c){if(c.def!==undefined&&o[c.prop]===undefined)o[c.prop]=c.def;});}});return x;}).catch(function(e){e.name="QueryFailedError";e.driverError={code:e.code};throw e;});},
   insert:function(x){return repo.save(repo.create(x)).then(function(o){return {identifiers:[{id:o.id}],raw:o.id};});},
   update:function(crit,part){return Promise.resolve().then(function(){var w=typeof crit==="object"?crit:{id:crit};var p=[],ks=Object.keys(part);var set=ks.map(function(k){p.push(part[k]);return qn(colOf(k))+" = ?";}).join(", ");var wp=[];var r=rt.q("UPDATE "+T+" SET "+set+" WHERE "+where(w,wp),p.concat(wp),"run","typeorm");return {affected:r.changes,raw:[],generatedMaps:[]};});},
   delete:function(crit){return Promise.resolve().then(function(){var w=typeof crit==="object"&&!Array.isArray(crit)?crit:{id:Array.isArray(crit)?{_op:"In",v:crit}:crit};var p=[];var r=rt.q("DELETE FROM "+T+" WHERE "+where(w,p),p,"run","typeorm");return {affected:r.changes,raw:[]};});},
   remove:function(o){return repo.delete({id:o.id}).then(function(){return o;});},
   createQueryBuilder:function(alias){var st={w:[],p:{},o:[],j:[],lim:null,off:null},a=alias||m.table;var qb={where:function(s,p){st.w=[s];Object.assign(st.p,p||{});return qb;},andWhere:function(s,p){st.w.push(s);Object.assign(st.p,p||{});return qb;},orderBy:function(c,d){st.o=[[c,d||"ASC"]];return qb;},addOrderBy:function(c,d){st.o.push([c,d||"ASC"]);return qb;},take:function(n){st.lim=n;return qb;},skip:function(n){st.off=n;return qb;},limit:function(n){st.lim=n;return qb;},offset:function(n){st.off=n;return qb;},
     leftJoinAndSelect:function(path){st.j.push(path.split(".")[1]);return qb;},
     _sql:function(){var p=[];var fix=function(s){return s.replace(new RegExp("\\b"+a+"\\.(\\w+)","g"),function(_,pr){return qn(a)+"."+qn(colOf(pr));}).replace(/:(\w+)/g,function(_,k){p.push(st.p[k]);return "?";});};
      var sql="SELECT "+m.cols.map(function(c){return qn(a)+"."+qn(c.name)+" AS "+qn(a+"_"+c.prop);}).concat(m.rels.filter(function(r){return r.join;}).map(function(r){return qn(a)+"."+qn(r.join)+" AS "+qn(a+"_"+r.join);})).join(", ")+" FROM "+T+" "+qn(a)+(st.w.length?" WHERE "+st.w.map(fix).join(" AND "):"")+(st.o.length?" ORDER BY "+st.o.map(function(o){return fix(o[0])+" "+o[1];}).join(", "):"")+(st.lim!=null?" LIMIT "+st.lim:"")+(st.off!=null?" OFFSET "+st.off:"");return {sql:sql,p:p};},
     getSql:function(){return qb._sql().sql;},getMany:function(){return Promise.resolve().then(function(){var s=qb._sql();var rows=rt.q(s.sql,s.p,"all","typeorm").map(function(r){var x={};Object.keys(r).forEach(function(k){x[k.slice(a.length+1)]=r[k];});m.cols.forEach(function(c){x[c.name]=x[c.prop];});return load(x);});return st.j.length?rels(rows,st.j):rows;});},
     getOne:function(){st.lim=1;return qb.getMany().then(function(r){return r[0]||null;});},getCount:function(){return qb.getMany().then(function(r){return r.length;});}};return qb;}};return repo;}
 function DataSource(o){this.options=o;this.isInitialized=false;var self=this;this.manager={getRepository:function(c){return Repo(c);},transaction:function(f){return self.transaction(f);}};}
 DataSource.prototype.initialize=function(){var self=this;return Promise.resolve().then(function(){if(self.options.synchronize)(self.options.entities||[]).forEach(function(c){var m=fin(meta(c));if(!m.table)return;var cols=m.cols.map(function(x){var t=x.type==="int"||x.type==="integer"||x.generated?"INTEGER":x.type==="boolean"?"BOOLEAN":x.type==="float"||x.type==="real"?"REAL":x.type==="datetime"?"DATETIME":"TEXT";
   return qn(x.name)+" "+t+(x.generated?" PRIMARY KEY AUTOINCREMENT":x.primary?" PRIMARY KEY":"")+(x.nullable||x.generated?"":" NOT NULL")+(x.unique?" UNIQUE":"")+(x.def!==undefined?" DEFAULT "+(typeof x.def==="string"?"'"+x.def+"'":x.def):"");});m.rels.forEach(function(r){if(r.join)cols.push(qn(r.join)+" INTEGER");});rt.exec("CREATE TABLE IF NOT EXISTS "+qn(m.table)+" ("+cols.join(", ")+")","typeorm");});self.isInitialized=true;if(self.options.logging)rt.out("dim","typeorm: DataSource initialized ("+self.options.type+")");return self;});};
 DataSource.prototype.getRepository=function(c){return Repo(c);};
 DataSource.prototype.transaction=function(f){var self=this;rt.exec("BEGIN TRANSACTION","typeorm");return Promise.resolve().then(function(){return f(self.manager);}).then(function(r){rt.exec("COMMIT","typeorm");return r;},function(e){rt.exec("ROLLBACK","typeorm");throw e;});};
 DataSource.prototype.query=function(s,p){return Promise.resolve().then(function(){return rt.q(s,p||[],/^\s*select/i.test(s)?"all":"run","typeorm");});};
 DataSource.prototype.destroy=function(){return Promise.resolve();};
 function op(n){return function(v){return {_op:n,v:v};};}
 return {Entity:Entity,Column:Column,PrimaryGeneratedColumn:function(){return addCol({},{generated:true,type:"integer",primary:true});},PrimaryColumn:function(o){return addCol(o,{primary:true});},
  CreateDateColumn:function(o){return addCol(o,{createDate:true,type:"datetime",nullable:true});},UpdateDateColumn:function(o){return addCol(o,{updateDate:true,type:"datetime",nullable:true});},
  ManyToOne:rel("ManyToOne"),OneToMany:rel("OneToMany"),OneToOne:rel("OneToOne"),JoinColumn:JoinColumn,Index:function(){return function(){};},Unique:function(){return function(){};},
  DataSource:DataSource,Repository:function(){},In:op("In"),Not:op("Not"),LessThan:op("<"),MoreThan:op(">"),LessThanOrEqual:op("<="),MoreThanOrEqual:op(">="),Like:op("LIKE"),Between:function(a,b){return {_op:"Between",v:[a,b]};},IsNull:function(){return {_op:"IsNull"};}};}

/* =================================================================== Reflect metadata (for Nest / TypeORM decorators) */
(function(){var MD=new WeakMap();function store(t,p){if(!MD.has(t))MD.set(t,{});var o=MD.get(t),k=p===undefined?"__":String(p);return o[k]=o[k]||{};}
 if(!Reflect.defineMetadata){Reflect.defineMetadata=function(k,v,t,p){store(t,p)[k]=v;};Reflect.getOwnMetadata=function(k,t,p){return MD.has(t)?(MD.get(t)[p===undefined?"__":String(p)]||{})[k]:undefined;};
  Reflect.getMetadata=function(k,t,p){while(t){var v=Reflect.getOwnMetadata(k,t,p);if(v!==undefined)return v;t=Object.getPrototypeOf(t);}return undefined;};Reflect.hasMetadata=function(k,t,p){return Reflect.getMetadata(k,t,p)!==undefined;};
  Reflect.metadata=function(k,v){return function(t,p){Reflect.defineMetadata(k,v,t,p);};};}})();

/* =================================================================== NESTJS (mini) */
function mkNest(rt){var ROUTES="__routes",PARAMS="__params",GUARDS="__guards",PIPES="__pipes",CODE="__code",META="__custom";
 function push(t,k,v){var a=Reflect.getOwnMetadata(k,t)||[];a=a.concat([v]);Reflect.defineMetadata(k,a,t);}
 function route(m){return function(path){return function(t,key){push(t.constructor,ROUTES,{m:m,path:path||"",key:key});};};}
 function param(type){return function(prop){var pipes=[].slice.call(arguments,1);if(typeof prop!=="string"&&prop!==undefined){pipes.unshift(prop);prop=undefined;}return function(t,key,idx){push(t.constructor,PARAMS+":"+key,{idx:idx,type:type,prop:prop,pipes:pipes});};};}
 function HttpException(resp,status){var msg=typeof resp==="string"?resp:resp&&resp.message||"Http Exception";var e=new Error(msg);e.name="HttpException";e.response=resp;e.status=status;e.getStatus=function(){return status;};e.getResponse=function(){return typeof resp==="string"?{statusCode:status,message:resp}:resp;};return e;}
 function exc(status,name,def){var C=function(m,o){var r=m&&typeof m==="object"&&!Array.isArray(m)?m:{message:m||def,error:def,statusCode:status};if(m&&typeof m==="string")r={message:m,error:def,statusCode:status};if(Array.isArray(m))r={message:m,error:def,statusCode:status};var e=HttpException(r,status);e.name=name;Object.setPrototypeOf(e,C.prototype);return e;};C.prototype=Object.create(Error.prototype);C.prototype.name=name;return C;}
 var NotFoundException=exc(404,"NotFoundException","Not Found"),BadRequestException=exc(400,"BadRequestException","Bad Request"),UnauthorizedException=exc(401,"UnauthorizedException","Unauthorized"),ForbiddenException=exc(403,"ForbiddenException","Forbidden"),ConflictException=exc(409,"ConflictException","Conflict"),UnprocessableEntityException=exc(422,"UnprocessableEntityException","Unprocessable Entity"),InternalServerErrorException=exc(500,"InternalServerErrorException","Internal Server Error");
 function ParseIntPipe(){}ParseIntPipe.prototype.transform=function(v){if(!/^-?\d+$/.test(String(v)))throw BadRequestException("Validation failed (numeric string is expected)");return parseInt(v,10);};
 function DefaultValuePipe(d){this.d=d;}DefaultValuePipe.prototype.transform=function(v){return v===undefined||v===""?this.d:v;};
 function Reflector(){}Reflector.prototype.get=function(k,t){return Reflect.getMetadata(META+k,t);};Reflector.prototype.getAllAndOverride=function(k,ts){for(var i=0;i<ts.length;i++){var v=Reflect.getMetadata(META+k,ts[i]);if(v!==undefined)return v;}};
 function Logger(ctx){this.ctx=ctx;}["log","warn","error","debug"].forEach(function(l){Logger.prototype[l]=function(m){rt.out(l==="error"?"error":l==="warn"?"warn":"nest",nestLine(this.ctx||"App",m,l.toUpperCase()));};Logger[l]=function(m,c){rt.out(l==="error"?"error":"nest",nestLine(c||"App",m,l.toUpperCase()));};});
 function nestLine(ctx,msg,lvl){var d=new Date();return "[Nest] 4242  - "+d.toLocaleDateString("en-US")+", "+d.toLocaleTimeString("en-US")+"     "+(lvl||"LOG")+" ["+ctx+"] "+msg;}
 var common={Controller:function(p){return function(c){Reflect.defineMetadata("__path",typeof p==="string"?p:(p&&p.path)||"",c);};},Injectable:function(){return function(c){Reflect.defineMetadata("__injectable",true,c);};},
  Module:function(m){return function(c){Reflect.defineMetadata("__module",m,c);};},Global:function(){return function(c){Reflect.defineMetadata("__global",true,c);};},
  Get:route("GET"),Post:route("POST"),Put:route("PUT"),Patch:route("PATCH"),Delete:route("DELETE"),All:route("ALL"),
  Body:param("body"),Param:param("param"),Query:param("query"),Headers:param("headers"),Req:param("req"),Request:param("req"),Res:param("res"),Ip:param("ip"),
  Inject:function(tok){return function(t,k,i){var a=Reflect.getOwnMetadata("__inject",t)||{};a[i]=tok;Reflect.defineMetadata("__inject",a,t);};},
  UseGuards:function(){var g=[].slice.call(arguments);return function(t,k){if(k)Reflect.defineMetadata(GUARDS,g,t,k);else Reflect.defineMetadata(GUARDS,g,t);};},
  UsePipes:function(){var g=[].slice.call(arguments);return function(t,k){if(k)Reflect.defineMetadata(PIPES,g,t,k);else Reflect.defineMetadata(PIPES,g,t);};},
  HttpCode:function(c){return function(t,k){Reflect.defineMetadata(CODE,c,t,k);};},Header:function(n,v){return function(t,k){push(t.constructor,"__hdr:"+k,[n,v]);};},
  SetMetadata:function(k,v){return function(t,key,d){if(key)Reflect.defineMetadata(META+k,v,d?d.value:t[key]);else Reflect.defineMetadata(META+k,v,t);};},
  HttpException:HttpException,HttpStatus:{OK:200,CREATED:201,NO_CONTENT:204,BAD_REQUEST:400,UNAUTHORIZED:401,FORBIDDEN:403,NOT_FOUND:404,CONFLICT:409,UNPROCESSABLE_ENTITY:422,TOO_MANY_REQUESTS:429,INTERNAL_SERVER_ERROR:500},
  NotFoundException:NotFoundException,BadRequestException:BadRequestException,UnauthorizedException:UnauthorizedException,ForbiddenException:ForbiddenException,ConflictException:ConflictException,UnprocessableEntityException:UnprocessableEntityException,InternalServerErrorException:InternalServerErrorException,
  ParseIntPipe:ParseIntPipe,DefaultValuePipe:DefaultValuePipe,ValidationPipe:function(){this.transform=function(v){return v;};},Logger:Logger,Scope:{DEFAULT:0,REQUEST:1}};
 var core={Reflector:Reflector,NestFactory:{create:function(AppModule,opts){return Promise.resolve().then(function(){return createApp(AppModule,opts);});}}};
 function createApp(AppModule){var L=function(c,m){rt.out("nest",nestLine(c,m));};L("NestFactory","Starting Nest application...");
  var inst=new Map(),mods=[],ctrls=[],globalPipes=[],globalGuards=[],prefix="",reflector=new Reflector();inst.set(Reflector,reflector);
  function walk(M,seen){if(seen.indexOf(M)>=0)return;seen.push(M);var m=Reflect.getMetadata("__module",M);if(!m)throw new Error("Nest cannot export/import a provider that is not a module: "+(M&&M.name));(m.imports||[]).forEach(function(x){walk(x,seen);});mods.push({cls:M,meta:m});}
  walk(AppModule,[]);
  function token(p){return typeof p==="function"?p:p.provide;}
  function visible(mod){var set=[];(mod.meta.providers||[]).forEach(function(p){set.push(token(p));});(mod.meta.imports||[]).forEach(function(im){var mm=Reflect.getMetadata("__module",im);(mm.exports||[]).forEach(function(e){set.push(token(e));});});mods.forEach(function(o){if(Reflect.getMetadata("__global",o.cls))(o.meta.exports||[]).forEach(function(e){set.push(token(e));});});set.push(Reflector);return set;}
  function provDef(tok){for(var i=0;i<mods.length;i++){var ps=mods[i].meta.providers||[];for(var j=0;j<ps.length;j++)if(token(ps[j])===tok)return ps[j];}return null;}
  function make(tok,mod,chain){if(inst.has(tok))return inst.get(tok);var def=provDef(tok)||tok,vis=visible(mod);
   if(typeof def==="object"&&def.useValue!==undefined){inst.set(tok,def.useValue);return def.useValue;}
   if(typeof def==="object"&&def.useFactory){var v=def.useFactory.apply(null,(def.inject||[]).map(function(t){return make(t,mod,chain);}));inst.set(tok,v);return v;}
   var C=typeof def==="object"?def.useClass:def;var deps=Reflect.getMetadata("design:paramtypes",C)||[],inj=Reflect.getOwnMetadata("__inject",C)||{};
   var args=deps.map(function(d,i){var t=inj[i]||d;if(!t||t===Object||vis.indexOf(t)<0&&!(provDef(t)&&mods.some(function(mm){return (mm.meta.exports||[]).indexOf(t)>=0&&Reflect.getMetadata("__global",mm.cls);}))){var names=deps.map(function(x,j){return j===i?"?":(inj[j]||x||{}).name||String(inj[j]||"");});
     throw new Error("Nest can't resolve dependencies of the "+C.name+" ("+names.join(", ")+"). Please make sure that the argument "+((t&&t.name)||String(t))+" at index ["+i+"] is available in the "+mod.cls.name+" context.\n\nPotential solutions:\n- If "+((t&&t.name)||t)+" is a provider, is it part of the current "+mod.cls.name+"?\n- If "+((t&&t.name)||t)+" is exported from a separate @Module, is that module imported within "+mod.cls.name+"?");}
    return make(t,mod,chain);});var o=new (Function.prototype.bind.apply(C,[null].concat(args)))();inst.set(tok,o);return o;}
  mods.forEach(function(m){(m.meta.providers||[]).forEach(function(p){make(token(p),m,[]);});L("InstanceLoader",m.cls.name+" dependencies initialized");});
  var routes=[];mods.forEach(function(m){(m.meta.controllers||[]).forEach(function(C){var o=make(C,m,[]);ctrls.push(o);});});
  var app={_routes:routes,setGlobalPrefix:function(p){prefix="/"+String(p).replace(/^\/|\/$/g,"");return app;},useGlobalPipes:function(){globalPipes=globalPipes.concat([].slice.call(arguments));return app;},useGlobalGuards:function(){globalGuards=globalGuards.concat([].slice.call(arguments));return app;},
   useGlobalFilters:function(){return app;},useGlobalInterceptors:function(){return app;},enableCors:function(o){app._cors=mkCors(rt)(o||{});return app;},use:function(f){(app._mw=app._mw||[]).push(f);return app;},get:function(t){return inst.get(t)||make(t,mods[mods.length-1],[]);},
   init:function(){build();return Promise.resolve(app);},getHttpServer:function(){build();return {_dispatch:dispatch};},getUrl:function(){return Promise.resolve("http://[::1]:"+(rt.port||3000));},close:function(){rt.server=null;return Promise.resolve();},
   listen:function(port){build();rt.port=+port||3000;rt.server=function(r,done){dispatch(r).then(done);};L("NestApplication","Nest application successfully started");return Promise.resolve();}};
  var built=false;function build(){if(built)return;built=true;ctrls.forEach(function(o){var C=o.constructor,base=Reflect.getMetadata("__path",C)||"";L("RoutesResolver",C.name+" {"+norm(prefix+"/"+base)+"}:");
   (Reflect.getOwnMetadata(ROUTES,C)||[]).forEach(function(r){var full=norm(prefix+"/"+base+"/"+r.path);routes.push({m:r.m,path:full,re:pathRe(full,true),ctrl:o,C:C,key:r.key});L("RouterExplorer","Mapped {"+full+", "+r.m+"} route");});});}
  function norm(p){return ("/"+p).replace(/\/+/g,"/").replace(/(.)\/$/,"$1");}
  function dispatch(r){var req=mkReq(r,app);return new Promise(function(done){var res=mkRes(req,done,rt);delete res._h["x-powered-by"];res._h["x-powered-by"]="Express";
   function fail(e){if(res.finished)return;var st=e&&e.getStatus?e.getStatus():500;var body=e&&e.getResponse?e.getResponse():{statusCode:500,message:"Internal server error"};if(st>=500&&!(e&&e.getStatus))rt.out("error",nestLine("ExceptionsHandler",(e&&e.message)||String(e),"ERROR")+(e&&e.stack&&/vfs:\/\/\/([^\s:)]+):(\d+)/.exec(e.stack)?"\n    at "+/vfs:\/\/\/([^\s:)]+):(\d+)/.exec(e.stack).slice(1).join(":"):""));res.status(st).json(body);}
   var pre=(app._cors?[app._cors]:[]).concat(app._mw||[]);var i=0;function nextMw(err){if(err)return fail(err);if(res.finished)return;if(i<pre.length){var f=pre[i++];try{f(req,res,nextMw);}catch(e){fail(e);}return;}go();}
   function go(){var q=req.path.replace(/(.)\/$/,"$1"),hit=null,m;for(var k=0;k<routes.length;k++){var R=routes[k];if(R.m!=="ALL"&&R.m!==req.method)continue;m=R.re.re.exec(q);if(m){hit=R;break;}}
    if(!hit){res.status(404).json({message:"Cannot "+req.method+" "+req.path,error:"Not Found",statusCode:404});return;}
    hit.re.keys.forEach(function(k,j){req.params[k]=m[j+1]!==undefined?decodeURIComponent(m[j+1]):undefined;});
    var ct=(req.headers["content-type"]||"");if(req.rawBody&&ct.indexOf("json")>=0){try{req.body=JSON.parse(req.rawBody);}catch(e){return fail(BadRequestException("Unexpected token in JSON at position 0"));}}else req.body=req.body||{};
    var handler=hit.ctrl[hit.key],ctx={switchToHttp:function(){return {getRequest:function(){return req;},getResponse:function(){return res;}};},getHandler:function(){return handler;},getClass:function(){return hit.C;},getArgs:function(){return [req,res];},getType:function(){return "http";}};
    var guards=globalGuards.concat(Reflect.getMetadata(GUARDS,hit.C)||[],Reflect.getMetadata(GUARDS,hit.C.prototype,hit.key)||[]).map(function(g){return typeof g==="function"?(inst.get(g)||make(g,mods[mods.length-1],[])):g;});
    var chain=Promise.resolve(true);guards.forEach(function(g){chain=chain.then(function(ok){if(!ok)return false;return g.canActivate(ctx);});});
    chain.then(function(ok){if(!ok)throw ForbiddenException("Forbidden resource");
     var ps=(Reflect.getOwnMetadata(PARAMS+":"+hit.key,hit.C)||[]).slice().sort(function(a,b){return a.idx-b.idx;}),args=[];var types=Reflect.getMetadata("design:paramtypes",hit.C.prototype,hit.key)||[];
     var mPipes=globalPipes.concat(Reflect.getMetadata(PIPES,hit.C)||[],Reflect.getMetadata(PIPES,hit.C.prototype,hit.key)||[]);
     ps.forEach(function(p){var v=p.type==="body"?(p.prop?req.body[p.prop]:req.body):p.type==="param"?(p.prop?req.params[p.prop]:req.params):p.type==="query"?(p.prop?req.query[p.prop]:req.query):p.type==="headers"?(p.prop?req.headers[p.prop.toLowerCase()]:req.headers):p.type==="req"?req:p.type==="res"?res:p.type==="ip"?req.ip:undefined;
      (["body","param","query"].indexOf(p.type)>=0?mPipes:[]).concat(p.pipes).forEach(function(pp){var P=typeof pp==="function"?new pp():pp;v=P.transform(v,{type:p.type,data:p.prop,metatype:types[p.idx]});});args[p.idx]=v;});
     return handler.apply(hit.ctrl,args);}).then(function(out){if(res.finished)return;var code=Reflect.getMetadata(CODE,hit.C.prototype,hit.key)||(req.method==="POST"?201:200);(Reflect.getOwnMetadata("__hdr:"+hit.key,hit.C)||[]).forEach(function(h){res.set(h[0],h[1]);});res.status(code);
      if(out===undefined||out===null)res.end("");else if(typeof out==="object")res.json(out);else{res.type("html");res.send(String(out));}},fail);}
   nextMw();});}
  return app;}
 return {common:common,core:core};}

/* =================================================================== FASTIFY (mini) */
function validate(schema,v,path,errs,coerce,parent,key){if(!schema||errs.length)return v;var t=schema.type;
 if(v===undefined){return v;}
 if(coerce&&t&&typeof v==="string"){if((t==="integer"||t==="number")&&v!==""&&!isNaN(+v))v=+v;else if(t==="boolean"&&(v==="true"||v==="false"))v=v==="true";if(parent)parent[key]=v;}
 var tt=Array.isArray(v)?"array":v===null?"null":typeof v;if(t){var ok=[].concat(t).some(function(x){return x===tt||(x==="integer"&&tt==="number"&&Number.isInteger(v))||(x==="number"&&tt==="number");});if(!ok){errs.push(path+" must be "+[].concat(t).join(","));return v;}if(t==="integer"&&!Number.isInteger(v)){errs.push(path+" must be integer");return v;}}
 if(schema.enum&&schema.enum.indexOf(v)<0)errs.push(path+" must be equal to one of the allowed values");
 if(typeof v==="string"){if(schema.minLength!=null&&v.length<schema.minLength)errs.push(path+" must NOT have fewer than "+schema.minLength+" characters");if(schema.maxLength!=null&&v.length>schema.maxLength)errs.push(path+" must NOT have more than "+schema.maxLength+" characters");if(schema.pattern&&!new RegExp(schema.pattern).test(v))errs.push(path+' must match pattern "'+schema.pattern+'"');
  if(schema.format==="email"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))errs.push(path+' must match format "email"');if(schema.format==="ipv4"&&!(/^(\d{1,3}\.){3}\d{1,3}$/.test(v)&&v.split(".").every(function(x){return +x<=255;})))errs.push(path+' must match format "ipv4"');}
 if(typeof v==="number"){if(schema.minimum!=null&&v<schema.minimum)errs.push(path+" must be >= "+schema.minimum);if(schema.maximum!=null&&v>schema.maximum)errs.push(path+" must be <= "+schema.maximum);}
 if(tt==="object"){(schema.required||[]).forEach(function(r){if(!(r in v)&&!errs.length)errs.push(path+" must have required property '"+r+"'");});if(schema.properties)Object.keys(schema.properties).forEach(function(k){if(k in v)validate(schema.properties[k],v[k],path+"/"+k,errs,coerce,v,k);});if(schema.additionalProperties===false&&schema.properties)Object.keys(v).forEach(function(k){if(!(k in schema.properties)&&!errs.length)errs.push(path+" must NOT have additional properties");});}
 if(tt==="array"){if(schema.minItems!=null&&v.length<schema.minItems)errs.push(path+" must NOT have fewer than "+schema.minItems+" items");if(schema.items)v.forEach(function(x,i){validate(schema.items,x,path+"/"+i,errs,coerce,v,i);});}return v;}
W.validateSchema=validate;
function serialize(schema,v){if(!schema||v==null)return v;if(schema.type==="array"&&Array.isArray(v))return v.map(function(x){return serialize(schema.items,x);});if(schema.type==="object"&&schema.properties&&typeof v==="object"){var o={};Object.keys(schema.properties).forEach(function(k){if(v[k]!==undefined)o[k]=serialize(schema.properties[k],v[k]);});return o;}return v;}
function mkFastify(rt){return function fastify(opts){opts=opts||{};var routes=[],hooksRoot={onRequest:[],preHandler:[],onSend:[],onResponse:[]},errH=null,nfH=null,decos={},reqDecos={},plugins=[],reqId=0,ready=null;
 var log={info:function(o,m){if(!opts.logger)return;rt.out("dim",JSON.stringify(Object.assign({level:30,time:Date.now(),pid:4242,hostname:"academy"},typeof o==="object"?o:{msg:o},m?{msg:m}:{})));},error:function(o,m){rt.out("error",JSON.stringify(Object.assign({level:50,time:Date.now()},typeof o==="object"&&!(o instanceof Error)?o:{err:{type:o&&o.name,message:o&&o.message}},m?{msg:m}:{})));},warn:function(o){rt.out("warn",JSON.stringify({level:40,msg:o}));},debug:function(){}};
 function instance(prefix,hooks){var I={log:log,prefix:prefix,_hooks:hooks};
  METHODS.concat(["route"]).forEach(function(m){if(m==="route"){I.route=function(o){add(o.method,o.url,o,o.handler);return I;};return;}I[m]=function(url,o,h){if(typeof o==="function"){h=o;o={};}add(m.toUpperCase(),url,o||{},h);return I;};});
  function add(m,url,o,h){[].concat(m).forEach(function(mm){var full=(prefix+(url==="/"&&prefix?"":url))||"/";routes.push({m:String(mm).toUpperCase(),url:full,re:pathRe(full,true),o:o,h:h||o.handler,hooks:{onRequest:hooks.onRequest.concat([].concat(o.onRequest||[])),preHandler:hooks.preHandler.concat([].concat(o.preHandler||[])),onSend:hooks.onSend.slice(),onResponse:hooks.onResponse.slice()}});});}
  I.addHook=function(n,f){if(!hooks[n])hooks[n]=[];hooks[n].push(f);return I;};
  I.register=function(p,o){o=o||{};var child=instance(prefix+(o.prefix||""),p[Symbol.for("skip-override")]||p["@@skip"]?hooks:{onRequest:hooks.onRequest.slice(),preHandler:hooks.preHandler.slice(),onSend:hooks.onSend.slice(),onResponse:hooks.onResponse.slice()});
   Object.keys(decos).forEach(function(k){child[k]=decos[k];});plugins.push(new Promise(function(res,rej){try{var r=p(child,o,function(e){e?rej(e):res();});if(r&&r.then)r.then(res,rej);else if(p.length<3)res();}catch(e){rej(e);}}));return I;};
  I.decorate=function(n,v){decos[n]=v;I[n]=v;root[n]=v;return I;};I.decorateRequest=function(n,v){reqDecos[n]=v;return I;};I.decorateReply=function(){return I;};I.hasDecorator=function(n){return n in decos;};
  I.setErrorHandler=function(f){errH=f;return I;};I.setNotFoundHandler=function(f){nfH=f;return I;};I.after=function(){return Promise.all(plugins);};
  I.ready=function(){return ready||(ready=Promise.all(plugins).then(function(){return I;}));};
  I.inject=function(o){return I.ready().then(function(){return dispatch({method:(o.method||"GET").toUpperCase(),url:o.url||o.path||"/",headers:Object.assign({},o.payload&&typeof o.payload==="object"?{"content-type":"application/json"}:{},o.headers||{}),body:o.payload==null?"":typeof o.payload==="string"?o.payload:JSON.stringify(o.payload)});}).then(function(r){r.statusCode=r.status;r.payload=r.body;r.json=function(){return JSON.parse(r.body);};return r;});};
  I.listen=function(o,cb){var port=typeof o==="object"?o.port:o;if(typeof o==="function")cb=o;return I.ready().then(function(){rt.port=+port||3000;rt.server=function(r,done){dispatch(r).then(done);};var addr="http://127.0.0.1:"+rt.port;log.info({},"Server listening at "+addr);if(!opts.logger)rt.out("dim","Server listening at "+addr);if(cb)cb(null,addr);return addr;});};
  I.close=function(){rt.server=null;return Promise.resolve();};I.server={_dispatch:function(r){return dispatch(r);}};I.printRoutes=function(){return routes.map(function(r){return r.m+" "+r.url;}).join("\n");};
  Object.keys(decos).forEach(function(k){I[k]=decos[k];});return I;}
 var root=instance("",hooksRoot);
 function dispatch(r){return new Promise(function(done){var t0=performance.now(),q=r.url.indexOf("?"),path=q<0?r.url:r.url.slice(0,q);var id="req-"+(++reqId);
  var request={id:id,method:r.method,url:r.url,routeOptions:{},headers:r.headers,query:parseQuery(q<0?"":r.url.slice(q+1)),params:{},body:undefined,ip:"127.0.0.1",hostname:"localhost:"+(rt.port||3000),log:log,raw:{}};Object.keys(reqDecos).forEach(function(k){request[k]=typeof reqDecos[k]==="object"&&reqDecos[k]!==null?null:reqDecos[k];});
  var h={"content-type":"application/json; charset=utf-8"},cookies=[],sent=false;
  var reply={statusCode:200,sent:false,request:request,log:log,code:function(c){this.statusCode=c;return this;},status:function(c){this.statusCode=c;return this;},header:function(k,v){h[k.toLowerCase()]=String(v);return this;},headers:function(o){for(var k in o)this.header(k,o[k]);return this;},getHeader:function(k){return h[k.toLowerCase()];},type:function(t){h["content-type"]=t;return this;},
   setCookie:function(n,v,o){cookies.push(serializeCookie(n,v,o));return this;},clearCookie:function(n,o){cookies.push(serializeCookie(n,"",Object.assign({},o,{expires:new Date(1)})));return this;},redirect:function(u,c){if(typeof u==="number"){var x=u;u=c;c=x;}this.statusCode=c||302;h.location=u;return this.send("");},
   send:function(p){if(sent){log.warn("Reply was already sent, did you forget to \"return reply\" in the \""+request.url+"\" route?");rt.out("warn","FST_ERR_REP_ALREADY_SENT: Reply was already sent");return this;}sent=true;this.sent=true;var body=p;
    if(hit&&hit.o.schema&&hit.o.schema.response){var rs=hit.o.schema.response[this.statusCode]||hit.o.schema.response[String(this.statusCode).charAt(0)+"xx"];if(rs)body=serialize(rs,body);}
    if(body!==undefined&&body!==null&&typeof body==="object"&&!(body instanceof Buf))body=JSON.stringify(body);else if(typeof body==="string"&&h["content-type"].indexOf("json")>=0&&!/^\s*[\{\[\"]/.test(body))h["content-type"]="text/plain; charset=utf-8";
    var out=Object.assign({},h);if(body==null)body="";if(cookies.length)out["set-cookie"]=cookies.slice();out["content-length"]=String(utf8(String(body)).length);
    log.info({reqId:id,res:{statusCode:this.statusCode},responseTime:+(performance.now()-t0).toFixed(3)},"request completed");done({status:this.statusCode,statusText:STATUS[this.statusCode]||"",headers:out,body:String(body)});return this;},
   then:undefined};
  log.info({reqId:id,req:{method:r.method,url:r.url,hostname:request.hostname,remoteAddress:"127.0.0.1"}},"incoming request");
  function fail(e){if(sent)return;var st=e.statusCode||e.status||500;if(errH&&!e._handled){e._handled=true;try{var x=errH(e,request,reply);if(x&&x.then)x.then(function(v){if(v!==undefined&&!sent)reply.send(v);},fail);else if(x!==undefined&&!sent)reply.send(x);}catch(e2){fail(e2);}return;}
   if(st>=500)log.error(e);if(st>=500&&!opts.logger)rt.out("error",rt.fmtErr(e));reply.code(st).send({statusCode:st,code:e.code,error:STATUS[st]||"Error",message:e.message});}
  var m,hit=null;for(var k=0;k<routes.length;k++){var R=routes[k];if(R.m!==r.method&&!(R.m==="GET"&&r.method==="HEAD"))continue;m=R.re.re.exec(path.replace(/(.)\/$/,"$1"));if(m){hit=R;break;}}
  if(!hit){if(nfH){var x=nfH(request,reply);if(x&&x.then)x.then(function(v){if(v!==undefined&&!sent)reply.send(v);});return;}reply.code(404).send({message:"Route "+r.method+":"+path+" not found",error:"Not Found",statusCode:404});return;}
  request.routeOptions={url:hit.url,method:hit.m,config:hit.o.config||{}};request.routerPath=hit.url;hit.re.keys.forEach(function(k,j){request.params[k]=m[j+1]!==undefined?decodeURIComponent(m[j+1]):undefined;});
  var ct=r.headers["content-type"]||"";if(r.body){if(ct.indexOf("json")>=0){try{request.body=JSON.parse(r.body);}catch(e){var er=httpError(400,"Body is not valid JSON but content-type is set to 'application/json'");er.code="FST_ERR_CTP_INVALID_JSON_BODY";return fail(er);}}else if(ct.indexOf("text/")===0)request.body=r.body;else{var e415=httpError(415,"Unsupported Media Type: "+ct);e415.code="FST_ERR_CTP_INVALID_MEDIA_TYPE";return fail(e415);}}
  function runHooks(list,i,cb){if(sent)return;if(i>=list.length)return cb();var f=list[i];var called=false;function nx(e){if(called)return;called=true;if(e)return fail(e);runHooks(list,i+1,cb);}try{var x=f.length>=3?f(request,reply,nx):f(request,reply);if(f.length<3){if(x&&x.then)x.then(function(){if(!sent)nx();},fail);else nx();}}catch(e){fail(e);}}
  runHooks(hit.hooks.onRequest,0,function(){var sc=hit.o.schema||{},errs=[];
   if(sc.params)validate(sc.params,request.params,"params",errs,true);if(!errs.length&&sc.querystring)validate(sc.querystring,request.query,"querystring",errs,true);
   if(!errs.length&&sc.body){if(request.body===undefined&&sc.body.type==="object")errs.push("body must be object");else validate(sc.body,request.body,"body",errs,false);}
   if(errs.length){var ve=httpError(400,errs[0]);ve.code="FST_ERR_VALIDATION";ve.validation=errs;return fail(ve);}
   runHooks(hit.hooks.preHandler,0,function(){try{var x=hit.h.call(root,request,reply);if(x&&typeof x.then==="function")x.then(function(v){if(v!==undefined&&!sent)reply.send(v);else if(v===undefined&&!sent&&x!==reply){}},fail);else if(x!==undefined&&x!==reply&&!sent)reply.send(x);}catch(e){fail(e);}});});});}
 return root;};}

/* =================================================================== SOCKET.IO (mini) */
function mkSocketIO(rt){function Server(srv,opts){if(!(this instanceof Server))return new Server(srv,opts);var io=this;io.sockets={sockets:new Map(),adapter:{rooms:new Map()}};io._h={};io._mw=[];io._pending=true;io.engine={clientsCount:0};rt.io=io;rt.out("dim","socket.io: server attached");}
 Server.prototype.on=function(ev,f){(this._h[ev]=this._h[ev]||[]).push(f);return this;};
 Server.prototype.use=function(f){this._mw.push(f);return this;};
 Server.prototype._rooms=function(){var m=new Map();this.sockets.sockets.forEach(function(s){s.rooms.forEach(function(r){if(!m.has(r))m.set(r,new Set());m.get(r).add(s.id);});});this.sockets.adapter.rooms=m;return m;};
 function bcast(io,rooms,except){return {emit:function(ev){var a=[].slice.call(arguments,1);io.sockets.sockets.forEach(function(s){if(except&&except.has(s.id))return;if(rooms.length&&!rooms.some(function(r){return s.rooms.has(r);}))return;s._client._recv(ev,a);});io._log("server","→ "+(rooms.length?"room["+rooms.join(",")+"]":"all")+(except?" (except sender)":""),ev,a);return true;},to:function(r){return bcast(io,rooms.concat([r]),except);},in:function(r){return bcast(io,rooms.concat([r]),except);},except:function(id){var e=new Set(except||[]);e.add(id);return bcast(io,rooms,e);}};}
 Server.prototype.emit=function(){var b=bcast(this,[]);return b.emit.apply(b,arguments);};Server.prototype.to=function(r){return bcast(this,[r]);};Server.prototype.in=Server.prototype.to;Server.prototype.except=function(id){return bcast(this,[],new Set([id]));};
 Server.prototype.fetchSockets=function(){return Promise.resolve(Array.from(this.sockets.sockets.values()));};
 Server.prototype._attach=function(){this._pending=false;};Server.prototype._shutdown=function(){this.sockets.sockets.forEach(function(s){s._client.connected=false;});};
 Server.prototype._log=function(who,what,ev,a){if(rt.onSocket)rt.onSocket({who:who,what:what,ev:ev,args:a});};
 Server.prototype.close=function(){this._shutdown();};
 Server.prototype._connect=function(client){var io=this,id=b64url(rand(15)).slice(0,20);var s={id:id,rooms:new Set([id]),data:{},handshake:{auth:client.auth||{},headers:{origin:"http://localhost:5173"},query:{},time:new Date().toString(),address:"127.0.0.1"},connected:true,_h:{},_client:client,nsp:{name:"/"},conn:{transport:{name:"websocket"}},
  on:function(ev,f){(s._h[ev]=s._h[ev]||[]).push(f);return s;},once:function(ev,f){return s.on(ev,f);},off:function(ev){delete s._h[ev];return s;},
  emit:function(ev){var a=[].slice.call(arguments,1);client._recv(ev,a);io._log("server","→ "+client.name,ev,a);return true;},
  join:function(r){[].concat(r).forEach(function(x){s.rooms.add(x);});io._rooms();io._log("server","join",String(r),[client.name]);},leave:function(r){s.rooms.delete(r);io._rooms();},
  to:function(r){return bcast(io,[r],new Set([id]));},in:function(r){return bcast(io,[r],new Set([id]));},get broadcast(){return bcast(io,[],new Set([id]));},
  disconnect:function(){if(!s.connected)return s;s.connected=false;io.sockets.sockets.delete(id);io.engine.clientsCount--;(s._h.disconnect||[]).forEach(function(f){rt.guard(function(){f("server namespace disconnect");});});client._down("io server disconnect");io._rooms();return s;},
  _recv:function(ev,a,ack){(s._h[ev]||[]).forEach(function(f){rt.guard(function(){return f.apply(s,ack?a.concat([ack]):a);});});if(!(s._h[ev]||[]).length&&ev!=="disconnect")io._log("server","(no handler)",ev,a);}};
  var i=0;function next(err){if(err){client._error(err);return;}if(i<io._mw.length){var f=io._mw[i++];try{f(s,next);}catch(e){next(e);}return;}
   io.sockets.sockets.set(id,s);io.engine.clientsCount++;client._up(s);(io._h.connection||[]).concat(io._h.connect||[]).forEach(function(f){rt.guard(function(){return f(s);});});io._rooms();}
  next();return s;};
 return {Server:Server,default:Server};}
/* client used by the lab panels and by Vue code: io(url, {auth}) */
function mkSocketClient(rt){return {io:function(url,o){if(typeof url==="object"){o=url;}o=o||{};return W.socketClient(rt,o.name||"vue",o.auth);}};}
W.socketClient=function(rt,name,auth){var c={name:name,auth:auth||{},connected:false,id:undefined,_h:{},
 on:function(ev,f){(c._h[ev]=c._h[ev]||[]).push(f);return c;},off:function(ev,f){if(!f)delete c._h[ev];else c._h[ev]=(c._h[ev]||[]).filter(function(x){return x!==f;});return c;},
 emit:function(ev){var a=[].slice.call(arguments,1),ack=null;if(typeof a[a.length-1]==="function")ack=a.pop();if(!c.connected||!c._s){c._fire("_local",["(not connected) "+ev]);return c;}if(rt.io)rt.io._log(name,"emit →",ev,a);var s=c._s;setTimeout(function(){s._recv(ev,JSON.parse(JSON.stringify(a)),ack?function(){var r=[].slice.call(arguments);setTimeout(function(){ack.apply(null,r);if(rt.io)rt.io._log("server","ack → "+name,ev,r);},5);}:null);},5);return c;},
 connect:function(){if(c.connected)return c;if(!rt.io){c._fire("connect_error",[new Error("xhr poll error (no socket.io server running)")]);return c;}rt.io._connect(c);return c;},
 disconnect:function(){if(c._s)c._s.disconnect();return c;},
 _up:function(s){c._s=s;c.connected=true;c.id=s.id;c._fire("connect",[]);},_down:function(r){c.connected=false;c._s=null;c._fire("disconnect",[r]);},_error:function(e){c._fire("connect_error",[e instanceof Error?e:new Error(String(e))]);},
 _recv:function(ev,a){var x=JSON.parse(JSON.stringify(a));setTimeout(function(){c._fire(ev,x);},5);},_fire:function(ev,a){(c._h[ev]||[]).forEach(function(f){try{f.apply(null,a);}catch(e){rt.crash(e);}});if(c._any)c._any(ev,a);}};
 setTimeout(function(){if(!c.connected&&!c._noauto)c.connect();},10);return c;};

/* =================================================================== TEST RUNNER (vitest/jest + supertest) */
function deepEq(a,b){if(a===b)return true;if(a instanceof Date&&b instanceof Date)return +a===+b;if(typeof a!=="object"||typeof b!=="object"||!a||!b)return a!==a&&b!==b;if(Array.isArray(a)!==Array.isArray(b))return false;var ka=Object.keys(a).filter(function(k){return a[k]!==undefined;}),kb=Object.keys(b).filter(function(k){return b[k]!==undefined;});if(ka.length!==kb.length)return false;return ka.every(function(k){return deepEq(a[k],b[k]);});}
function matchObj(a,b){if(typeof b!=="object"||b===null)return deepEq(a,b);if(typeof a!=="object"||a===null)return false;if(Array.isArray(b))return Array.isArray(a)&&a.length===b.length&&b.every(function(x,i){return matchObj(a[i],x);});return Object.keys(b).every(function(k){return matchObj(a[k],b[k]);});}
function mkFn(impl){var once=[],retQ=[],calls=[],results=[];var f=function(){var a=[].slice.call(arguments);calls.push(a);var r;if(once.length)r=once.shift().apply(this,a);else if(retQ.length)r=retQ.shift();else r=impl?impl.apply(this,a):f._ret;results.push({type:"return",value:r});return r;};
 f._isMock=true;f.mock={calls:calls,results:results,get lastCall(){return calls[calls.length-1];}};f.mockReturnValue=function(v){f._ret=v;impl=null;return f;};f.mockReturnValueOnce=function(v){retQ.push(v);return f;};f.mockResolvedValue=function(v){impl=function(){return Promise.resolve(v);};return f;};f.mockResolvedValueOnce=function(v){once.push(function(){return Promise.resolve(v);});return f;};
 f.mockRejectedValue=function(v){impl=function(){return Promise.reject(v);};return f;};f.mockImplementation=function(g){impl=g;return f;};f.mockImplementationOnce=function(g){once.push(g);return f;};f.mockClear=function(){calls.length=0;results.length=0;return f;};f.mockReset=function(){f.mockClear();impl=null;f._ret=undefined;return f;};f.getMockName=function(){return "vi.fn()";};return f;}
function AssertErr(m){var e=new Error(m);e.name="AssertionError";return e;}
function expectFn(actual,not,mod){var api={};var fmt=function(x){return inspect(x,1);};
 function check(pass,msg,msgNot){if(not)pass=!pass;if(!pass)throw AssertErr(not?(msgNot||"expected not: "+msg):msg);}
 var M={toBe:function(e){check(Object.is(actual,e),"expected "+fmt(actual)+" to be "+fmt(e)+" // Object.is equality");},toEqual:function(e){check(deepEq(actual,e),"expected "+fmt(actual)+" to deeply equal "+fmt(e));},toStrictEqual:function(e){check(deepEq(actual,e),"expected "+fmt(actual)+" to strictly equal "+fmt(e));},
  toBeTruthy:function(){check(!!actual,"expected "+fmt(actual)+" to be truthy");},toBeFalsy:function(){check(!actual,"expected "+fmt(actual)+" to be falsy");},toBeNull:function(){check(actual===null,"expected "+fmt(actual)+" to be null");},toBeUndefined:function(){check(actual===undefined,"expected "+fmt(actual)+" to be undefined");},toBeDefined:function(){check(actual!==undefined,"expected value to be defined");},
  toContain:function(e){check(actual!=null&&actual.indexOf(e)>=0,"expected "+fmt(actual)+" to contain "+fmt(e));},toContainEqual:function(e){check(Array.isArray(actual)&&actual.some(function(x){return deepEq(x,e);}),"expected "+fmt(actual)+" to contain equal "+fmt(e));},
  toHaveLength:function(n){check(actual!=null&&actual.length===n,"expected "+fmt(actual)+" to have length "+n+" but got "+(actual&&actual.length));},
  toHaveProperty:function(p,v){var o=actual,ok=true;String(p).split(".").forEach(function(k){if(o!=null&&k in Object(o))o=o[k];else ok=false;});if(ok&&arguments.length>1)ok=deepEq(o,v);check(ok,"expected "+fmt(actual)+" to have property \""+p+"\""+(arguments.length>1?" with value "+fmt(v):""));},
  toMatchObject:function(e){check(matchObj(actual,e),"expected "+fmt(actual)+" to match object "+fmt(e));},toBeGreaterThan:function(n){check(actual>n,"expected "+fmt(actual)+" to be greater than "+n);},toBeGreaterThanOrEqual:function(n){check(actual>=n,"expected "+fmt(actual)+" to be >= "+n);},toBeLessThan:function(n){check(actual<n,"expected "+fmt(actual)+" to be less than "+n);},toBeLessThanOrEqual:function(n){check(actual<=n,"expected "+fmt(actual)+" to be <= "+n);},
  toMatch:function(r){check(typeof r==="string"?String(actual).indexOf(r)>=0:r.test(String(actual)),"expected "+fmt(actual)+" to match "+r);},toBeInstanceOf:function(C){check(actual instanceof C,"expected value to be an instance of "+C.name);},toBeTypeOf:function(t){check(typeof actual===t,"expected "+fmt(actual)+" to be type of "+t);},
  toThrow:function(m){var threw=false,err;try{actual();}catch(e){threw=true;err=e;}var ok=threw&&(m===undefined||(m instanceof RegExp?m.test(err.message):typeof m==="function"?err instanceof m:String(err.message).indexOf(m)>=0));check(ok,threw?"expected error matching "+m+" but got \""+(err&&err.message)+"\"":"expected function to throw");},
  toHaveBeenCalled:function(){check(actual&&actual.mock&&actual.mock.calls.length>0,"expected spy to be called at least once");},toHaveBeenCalledTimes:function(n){check(actual.mock.calls.length===n,"expected spy to be called "+n+" times, but got "+actual.mock.calls.length+" times");},
  toHaveBeenCalledWith:function(){var a=[].slice.call(arguments);check(actual.mock.calls.some(function(c){return matchObj(c,a)||deepEq(c,a);}),"expected spy to be called with "+fmt(a)+"\nReceived calls: "+fmt(actual.mock.calls));}};
 M.toThrowError=M.toThrow;M.toBeCalled=M.toHaveBeenCalled;M.toBeCalledWith=M.toHaveBeenCalledWith;M.toHaveBeenLastCalledWith=function(){var a=[].slice.call(arguments);check(deepEq(actual.mock.calls[actual.mock.calls.length-1],a),"expected last call "+fmt(a));};
 Object.keys(M).forEach(function(k){api[k]=mod?function(){var args=arguments;return Promise.resolve(actual).then(function(v){if(mod==="rejects")throw AssertErr("promise resolved \""+fmt(v)+"\" instead of rejecting");return expectFn(v,not)[k].apply(null,args);},function(e){if(mod==="resolves")throw AssertErr("promise rejected \""+(e&&e.message)+"\" instead of resolving");return expectFn(e,not)[k].apply(null,args);});}:M[k];});
 if(!not&&!mod){Object.defineProperty(api,"not",{get:function(){return expectFn(actual,true);}});Object.defineProperty(api,"resolves",{get:function(){return expectFn(actual,false,"resolves");}});Object.defineProperty(api,"rejects",{get:function(){return expectFn(actual,false,"rejects");}});}
 return api;}
function mkTestApi(rt){var T=rt.tests={root:{name:"",tests:[],suites:[],before:[],after:[],beforeAll:[],afterAll:[]},cur:null};T.cur=T.root;
 function suite(name,fn){var s={name:name,tests:[],suites:[],before:[],after:[],beforeAll:[],afterAll:[],parent:T.cur};T.cur.suites.push(s);var p=T.cur;T.cur=s;try{fn();}finally{T.cur=p;}}
 function test(name,fn,to){T.cur.tests.push({name:name,fn:fn,file:T.file});}
 var ex=function(a){return expectFn(a);};ex.any=function(C){return {asymmetric:true,C:C};};
 var vi={fn:mkFn,spyOn:function(o,k){var orig=o[k],f=mkFn(function(){return orig.apply(this,arguments);});f.mockRestore=function(){o[k]=orig;};o[k]=f;return f;},clearAllMocks:function(){},restoreAllMocks:function(){},useFakeTimers:function(){},useRealTimers:function(){},mock:function(){}};
 var api={describe:suite,it:test,test:test,expect:ex,vi:vi,jest:vi,beforeEach:function(f){T.cur.before.push(f);},afterEach:function(f){T.cur.after.push(f);},beforeAll:function(f){T.cur.beforeAll.push(f);},afterAll:function(f){T.cur.afterAll.push(f);}};
 api.describe.skip=function(){};api.it.skip=api.test.skip=function(n){T.cur.tests.push({name:n,skip:true,file:T.file});};api.it.todo=api.test.todo=function(n){T.cur.tests.push({name:n,skip:true,todo:true,file:T.file});};api.it.only=api.test.only=test;api.it.each=function(rows){return function(name,fn){rows.forEach(function(r){test(name.replace(/%[sdo]/,function(){return inspect(Array.isArray(r)?r[0]:r);}),function(){return fn.apply(null,Array.isArray(r)?r:[r]);});});};};api.test.each=api.it.each;
 return api;}
Runtime.prototype.runTests=function(files,report){var rt=this;rt.tests=null;var api=mkTestApi(rt),T=rt.tests,results=[];rt._testApi=api;delete rt.cache["@vitest"];delete rt.cache["@@jest/globals"];
 files.forEach(function(f){T.file=f;try{rt.require("./"+f,"index.ts");}catch(e){results.push({file:f,name:"(file failed to load)",ok:false,err:rt.fmtErr(e)});}});
 function flatten(s,trail,hooks){var out=[];var h={before:hooks.before.concat(s.before),after:s.after.concat(hooks.after)};
  if(s.beforeAll.length||s.afterAll.length)out.push({hook:true,fns:s.beforeAll});
  s.tests.forEach(function(t){out.push({t:t,path:trail.concat([t.name]),before:h.before,after:h.after});});s.suites.forEach(function(x){out=out.concat(flatten(x,trail.concat([x.name]),h));});if(s.afterAll.length)out.push({hook:true,fns:s.afterAll});return out;}
 var list=flatten(T.root,[],{before:[],after:[]}),i=0,t0=performance.now();
 function runFn(f){return new Promise(function(res,rej){var to=setTimeout(function(){rej(AssertErr("Test timed out in 5000ms."));},5000);try{var r=f.length?new Promise(function(d){f(d);}):f();Promise.resolve(r).then(function(v){clearTimeout(to);res(v);},function(e){clearTimeout(to);rej(e);});}catch(e){clearTimeout(to);rej(e);}});}
 function seq(fns){return fns.reduce(function(p,f){return p.then(function(){return runFn(f);});},Promise.resolve());}
 return new Promise(function(done){function step(){if(i>=list.length){done(results.concat([]),performance.now()-t0);return;}var it=list[i++];
   if(it.hook){seq(it.fns).then(step,function(e){results.push({file:"",name:"hook",ok:false,err:e.message});step();});return;}
   if(it.t.skip){results.push({file:it.t.file,name:it.path.join(" > "),skip:true,todo:it.t.todo});report&&report(results[results.length-1]);step();return;}
   var s=performance.now();seq(it.before).then(function(){return runFn(it.t.fn);}).then(function(){return seq(it.after);}).then(function(){results.push({file:it.t.file,name:it.path.join(" > "),ok:true,ms:Math.round(performance.now()-s)});},function(e){results.push({file:it.t.file,name:it.path.join(" > "),ok:false,err:(e&&e.name==="AssertionError"?"AssertionError: "+e.message:rt.fmtErr(e)),ms:Math.round(performance.now()-s)});}).then(function(){report&&report(results[results.length-1]);step();});}
  step();}).then(function(r){return r;});};
function mkSupertest(rt){function agent(app,keep){var jar={};function target(){if(app&&app._dispatch)return app._dispatch;if(app&&app.getHttpServer)return app.getHttpServer()._dispatch;if(app&&app.server&&app.server._dispatch)return app.server._dispatch;if(app&&app.inject)return function(r){return app.inject({method:r.method,url:r.url,headers:r.headers,payload:r.body}).then(function(x){return {status:x.status,headers:x.headers,body:x.body};});};throw new Error("supertest: pass the app (not the server)");}
 function mk(method,url){var hd={},body=null,exp=[];var b={set:function(k,v){if(typeof k==="object")Object.assign(hd,k);else hd[k]=v;return b;},send:function(x){body=x;return b;},query:function(q){url+=(url.indexOf("?")<0?"?":"&")+Object.keys(q).map(function(k){return encodeURIComponent(k)+"="+encodeURIComponent(q[k]);}).join("&");return b;},auth:function(t,o){hd.authorization=o&&o.type==="bearer"?"Bearer "+t:"Basic "+btoa(t+":"+o);return b;},
  expect:function(a,c){exp.push([a,c]);return b;},then:function(ok,ko){return run().then(ok,ko);},catch:function(ko){return run().then(null,ko);}};
  function run(){var h={};Object.keys(hd).forEach(function(k){h[k.toLowerCase()]=hd[k];});if(body!=null&&typeof body==="object"&&!h["content-type"])h["content-type"]="application/json";if(keep){var ck=Object.keys(jar).map(function(k){return k+"="+jar[k];}).join("; ");if(ck)h.cookie=ck;}
   return target()({method:method,url:url,headers:h,body:body==null?"":typeof body==="string"?body:JSON.stringify(body)}).then(function(r){var res={status:r.status,statusCode:r.status,headers:r.headers,header:r.headers,text:r.body,body:{}};try{res.body=r.body?JSON.parse(r.body):{};}catch(e){res.body={};}
    if(keep)[].concat(r.headers["set-cookie"]||[]).forEach(function(c){var m=/^([^=]+)=([^;]*)/.exec(c);if(m)jar[m[1]]=m[2];});
    exp.forEach(function(e){var a=e[0];if(typeof a==="number"){if(res.status!==a)throw AssertErr("expected "+a+' "'+(STATUS[a]||"")+'", got '+res.status+' "'+(STATUS[res.status]||"")+'"');}else if(typeof a==="string"){var v=res.headers[a.toLowerCase()];if(!(e[1] instanceof RegExp?e[1].test(v):v===e[1]))throw AssertErr('expected "'+a+'" header '+e[1]+', got '+v);}else if(typeof a==="function")a(res);});return res;});}
  return b;}
 var o={};["get","post","put","patch","delete","options","head"].forEach(function(m){o[m]=function(u){return mk(m.toUpperCase(),u);};});return o;}
 var st=function(app){return agent(app,false);};st.agent=function(app){return agent(app,true);};st.default=st;return st;}

/* =================================================================== builtins registry */
Runtime.prototype.builtins={
 express:function(){return mkExpress(this);},
 "cookie-parser":function(){return mkCookieParser(this);},cors:function(){return mkCors(this);},helmet:function(){return mkHelmet(this);},"express-rate-limit":function(){return mkRateLimit(this);},morgan:function(){return mkMorgan(this);},
 fastify:function(){var f=mkFastify(this);f.default=f;f.fastify=f;return f;},"fastify-plugin":function(){var fp=function(p){p[Symbol.for("skip-override")]=true;return p;};fp.default=fp;return fp;},
 "@fastify/cors":function(){var rt=this;var p=function(app,o,done){var c=mkCors(rt)(o);app.addHook("onRequest",function(req,reply,next){var fake={headers:req.headers,method:req.method},res={set:function(k,v){reply.header(k,v);return res;},end:function(){reply.code(204).send("");},statusCode:204};c(fake,res,next);});done();};p[Symbol.for("skip-override")]=true;return p;},
 "@nestjs/common":function(){return (this._nest||(this._nest=mkNest(this))).common;},"@nestjs/core":function(){return (this._nest||(this._nest=mkNest(this))).core;},"reflect-metadata":function(){return {};},
 "better-sqlite3":function(){return mkBetterSqlite(this);},pg:function(){return mkPg(this);},
 "@prisma/client":function(){return mkPrisma(this);},
 "drizzle-orm":function(){return (this._dz||(this._dz=mkDrizzle(this))).ops;},"drizzle-orm/sqlite-core":function(){return (this._dz||(this._dz=mkDrizzle(this))).core;},"drizzle-orm/better-sqlite3":function(){var d=this._dz||(this._dz=mkDrizzle(this));return {drizzle:d.drizzle};},
 typeorm:function(){return mkTypeorm(this);},
 zod:function(){var z=window.Zod;if(!z)throw new Error("zod not loaded");return z;},
 jsonwebtoken:function(){var j=Object.assign({},JWT);j.default=j;return j;},bcrypt:function(){var b=Object.assign({},BCRYPT);b.default=b;return b;},bcryptjs:function(){var b=Object.assign({},BCRYPT);b.default=b;return b;},
 dotenv:function(){var rt=this;var d={config:function(){var n=rt.loadEnv();rt.out("dim","[dotenv@16.4.7] injecting env ("+n+") from .env");return {parsed:Object.assign({},rt.env)};}};d.default=d;return d;},"dotenv/config":function(){var n=this.loadEnv();this.out("dim","[dotenv@16.4.7] injecting env ("+n+") from .env");return {};},
 uuid:function(){return {v4:uuid,validate:function(s){return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s);}};},
 crypto:function(){return {randomUUID:uuid,randomBytes:function(n){return new Buf(rand(n));},randomInt:function(a,b){if(b===undefined){b=a;a=0;}return a+Math.floor(Math.random()*(b-a));},
  createHash:function(alg){if(alg!=="sha256")throw new Error("Digest method not supported in this lab: "+alg);var d=new Uint8Array(0);var h={update:function(x){d=cat(d,typeof x==="string"?utf8(x):x.bytes||x);return h;},digest:function(enc){var r=sha256(d);return enc?new Buf(r).toString(enc):new Buf(r);}};return h;},
  createHmac:function(alg,key){var d=new Uint8Array(0);var h={update:function(x){d=cat(d,typeof x==="string"?utf8(x):x.bytes||x);return h;},digest:function(enc){var r=hmac(typeof key==="string"?utf8(key):key.bytes||key,d);return enc?new Buf(r).toString(enc):new Buf(r);}};return h;},
  timingSafeEqual:function(a,b){a=a.bytes||a;b=b.bytes||b;if(a.length!==b.length)throw new RangeError("Input buffers must have the same byte length");var r=0;for(var i=0;i<a.length;i++)r|=a[i]^b[i];return r===0;},
  scryptSync:function(pw,salt,len){var h=sha256(utf8(pw+":"+salt));for(var i=0;i<2000;i++)h=sha256(h);return new Buf(h.slice(0,len||32));},webcrypto:window.crypto};},
 path:function(){var P={sep:"/",join:function(){return [].slice.call(arguments).join("/").replace(/\/+/g,"/");},resolve:function(){return "/app/"+[].slice.call(arguments).join("/").replace(/^\/app\//,"");},basename:function(p,e){var b=String(p).split("/").pop();return e&&b.slice(-e.length)===e?b.slice(0,-e.length):b;},dirname:function(p){return String(p).split("/").slice(0,-1).join("/")||"/";},extname:function(p){var m=/\.[^.\/]*$/.exec(p);return m?m[0]:"";}};P.default=P;return P;},
 fs:function(){var rt=this;var f={existsSync:function(p){return rt.files[String(p).replace(/^\/app\/|^\.\//,"")]!=null;},readFileSync:function(p){var k=String(p).replace(/^\/app\/|^\.\//,"");if(rt.files[k]==null){var e=new Error("ENOENT: no such file or directory, open '"+p+"'");e.code="ENOENT";throw e;}return rt.files[k];},writeFileSync:function(p,d){rt.files[String(p).replace(/^\/app\/|^\.\//,"")]=String(d);},readdirSync:function(p){var k=String(p).replace(/^\/app\/|^\.\/|\/$/g,"")+"/";return Object.keys(rt.files).filter(function(x){return x.indexOf(k)===0;}).map(function(x){return x.slice(k.length).split("/")[0];}).filter(function(x,i,a){return a.indexOf(x)===i;});},mkdirSync:function(){}};f.promises={readFile:function(p){return Promise.resolve().then(function(){return f.readFileSync(p);});},writeFile:function(p,d){return Promise.resolve().then(function(){f.writeFileSync(p,d);});}};f.default=f;return f;},
 "fs/promises":function(){return this.builtins.fs.call(this).promises;},
 events:function(){function EE(){this._e={};}EE.prototype.on=function(n,f){(this._e[n]=this._e[n]||[]).push(f);return this;};EE.prototype.addListener=EE.prototype.on;EE.prototype.once=function(n,f){var s=this;function g(){s.off(n,g);f.apply(s,arguments);}return this.on(n,g);};EE.prototype.off=function(n,f){this._e[n]=(this._e[n]||[]).filter(function(x){return x!==f;});return this;};EE.prototype.removeListener=EE.prototype.off;EE.prototype.emit=function(n){var a=[].slice.call(arguments,1),s=this;var l=(this._e[n]||[]).slice();l.forEach(function(f){f.apply(s,a);});return l.length>0;};EE.prototype.listenerCount=function(n){return (this._e[n]||[]).length;};EE.EventEmitter=EE;EE.default=EE;return EE;},
 http:function(){var rt=this;var h={createServer:function(handler){var srv={_h:handler,listen:function(port,cb){if(typeof port==="function"){cb=port;port=3000;}rt.port=+port||3000;var disp=handler&&handler._dispatch?handler._dispatch:function(r){return new Promise(function(done){var req=mkReq(r),res=mkRes(req,done,rt);handler(req,res);});};srv._dispatch=disp;rt.server=function(r,done){disp(r).then(done);};if(rt.io)rt.io._attach(srv);if(cb)rt.guard(cb);return srv;},on:function(){return srv;},close:function(f){rt.server=null;if(f)f();},address:function(){return {port:rt.port};}};return srv;},STATUS_CODES:STATUS};h.default=h;return h;},
 util:function(){return {inspect:inspect,promisify:function(f){return function(){var a=[].slice.call(arguments);return new Promise(function(res,rej){f.apply(null,a.concat([function(e,v){e?rej(e):res(v);}]));});};},format:function(){var c=[];this.console?0:0;return [].slice.call(arguments).map(function(x){return typeof x==="string"?x:inspect(x);}).join(" ");}};},
 "socket.io":function(){return mkSocketIO(this);},"socket.io-client":function(){return mkSocketClient(this);},
 supertest:function(){return mkSupertest(this);},vitest:function(){return this._testApi||(this._testApi=mkTestApi(this));},"@jest/globals":function(){return this._testApi||(this._testApi=mkTestApi(this));}};
W.builtinNames=Object.keys(Runtime.prototype.builtins);
})();
