(function(){var m=document.querySelector('meta[name="alt-lang"]');if(!m)return;var en=document.documentElement.lang==="en";
function add(){var t=document.getElementById("themeBtn");if(!t){return setTimeout(add,60);}if(document.getElementById("langBtn"))return;
var a=document.createElement("a");a.id="langBtn";a.className="iconbtn langbtn";a.href=m.content+location.search+location.hash;a.hreflang=en?"ar":"en";a.lang=en?"ar":"en";
a.textContent=en?"ع":"EN";a.title=en?"العربية":"English";a.setAttribute("aria-label",a.title);t.parentNode.insertBefore(a,t);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add();})();