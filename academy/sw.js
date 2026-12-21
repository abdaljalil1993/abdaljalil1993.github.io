/* Academy service worker: works offline after first visit */
var V = "dd2fe2e9fc", VV = "af2cdcbb27";
var CORE = "sa-core-" + V, VEN = "sa-vendor-" + VV;
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("sa-") === 0 && k !== CORE && k !== VEN; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(c, req, res) { if (res && res.ok && res.type === "basic") caches.open(c).then(function (ca) { ca.put(req, res); }); return res; }
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || r.headers.has("range")) return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.indexOf("/assets/vendor/") >= 0) {
    e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (m) {
      return m || fetch(r).then(function (res) { put(VEN, r, res.clone()); return res; });
    }));
    return;
  }
  var page = r.mode === "navigate" || /\.html$|\/$/.test(u.pathname);
  if (page) {
    e.respondWith(fetch(r).then(function (res) { put(CORE, r, res.clone()); return res; }).catch(function () {
      return caches.match(r, { ignoreSearch: true }).then(function (m) {
        return m || new Response("<meta charset=utf-8><h2 style='font-family:sans-serif;text-align:center;margin-top:20vh'>⚠ offline</h2>", { headers: { "Content-Type": "text/html; charset=utf-8" } });
      });
    }));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (m) {
    var net = fetch(r).then(function (res) { put(CORE, r, res.clone()); return res; });
    if (m) { net.catch(function () {}); return m; }
    return net;
  }));
});
self.addEventListener("message", function (e) {
  var d = e.data || {}, port = e.ports && e.ports[0];
  if (d.type !== "cacheAll" || !port) return;
  var list = d.list || [], done = 0, fail = 0, i = 0, live = 4;
  function next() {
    if (i >= list.length) { if (--live === 0) port.postMessage({ done: done, fail: fail, total: list.length, end: true }); return; }
    var url = list[i++], c = url.indexOf("/assets/vendor/") >= 0 ? VEN : CORE;
    return caches.open(c).then(function (ca) {
      return ca.match(url).then(function (m) {
        if (m && c === VEN) return;
        return fetch(url, { cache: "no-cache" }).then(function (res) { if (!res.ok) throw 0; return ca.put(url, res); });
      });
    }).then(function () { done++; }, function () { fail++; }).then(function () {
      port.postMessage({ done: done, fail: fail, total: list.length });
      return next();
    });
  }
  for (var w = 0; w < 4; w++) next();
});
