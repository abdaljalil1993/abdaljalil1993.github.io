/* The Academy: Flutter track labs + page helpers (code copy buttons, OS tabs). */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function chk(p, label, on, cb) { var l = el("label", "vl-chk", null, p), i = el("input", null, null, l); i.type = "checkbox"; i.checked = !!on; el("span", null, label, l); i.onchange = function () { cb(i.checked, i); }; return i; }
function sel(p, label, list, v, cb) { var l = el("label", "vl-sel", "<span>" + label + "</span>", p), s = el("select", null, list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? " selected" : "") + ">" + x[1] + "</option>"; }).join(""), l); s.onchange = function () { cb(s.value); }; return s; }

/* ------------------------------------------------------------ page helpers */
function copyText(t, b) {
  var done = function () { var o = b.textContent; b.textContent = "✓ نُسخ"; setTimeout(function () { b.textContent = o; }, 1200); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  function fallback() { var ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} document.body.removeChild(ta); }
}
function enhance() {
  [].forEach.call(document.querySelectorAll(".code.cp"), function (c) {
    if (c.dataset.cpd) return; c.dataset.cpd = 1;
    var w = document.createElement("div"); w.className = "codewrap"; c.parentNode.insertBefore(w, c); w.appendChild(c);
    var b = btn(w, "نسخ", "cpbtn"); b.setAttribute("aria-label", "نسخ الكود");
    b.onclick = function () { copyText(c.innerText.replace(/\u00a0/g, " "), b); };
  });
  var plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  var mine = /mac/i.test(plat) ? "macOS" : /linux|x11/i.test(plat) && !/android/i.test(navigator.userAgent) ? "Linux" : "Windows";
  [].forEach.call(document.querySelectorAll(".ostabs"), function (box) {
    if (box.dataset.ok) return; box.dataset.ok = 1;
    var secs = [].filter.call(box.children, function (x) { return x.tagName === "SECTION"; });
    var bar = document.createElement("div"); bar.className = "seg ostab-bar"; box.insertBefore(bar, box.firstChild);
    var pick = 0; secs.forEach(function (s, i) { if (s.dataset.os === mine) pick = i; });
    secs.forEach(function (s, i) {
      var h = s.querySelector("h3"), b = btn(bar, h ? h.textContent : s.dataset.os, "btn");
      if (h) h.style.display = "none";
      b.onclick = function () { show(i); };
    });
    function show(i) { secs.forEach(function (s, j) { s.hidden = j !== i; bar.children[j].classList.toggle("primary", j === i); }); }
    show(pick);
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", enhance); else enhance();

/* ============================================================ F01: Flutter layers */
L.fl_layers = function (host) {
  U.lab(host, "رحلة حدث عبر طبقات Flutter");
  el("p", "note", "اختر حدثاً ثم اضغط «الخطوة التالية» لتتبع طريقه بين الطبقات. الطبقة المضيئة هي التي تعمل الآن.", host);
  var LAYERS = [["app", "🧑‍💻 كودك (Dart)", "الشاشات والمنطق"], ["fw", "🧩 إطار العمل Framework (Dart)", "Widgets، تخطيط، إيماءات، حركة"], ["eng", "⚙ المحرك Engine (C++)", "Impeller، النصوص، تشغيل Dart"], ["emb", "🪟 المضيف Embedder", "خاص بكل نظام: النافذة واللمس والإضافات"], ["os", "📱 النظام والعتاد", "Android أو iOS، الشاشة، الكاميرا"]];
  var SC = {
    tap: ["👆 المستخدم يلمس زراً", [
      ["os", "شاشة اللمس تسجّل إصبعاً عند نقطة معينة، والنظام يرسل الحدث إلى نافذة التطبيق."],
      ["emb", "المضيف يستقبل حدث اللمس من النظام بصيغته الخاصة، ويحوّله إلى صيغة موحدة يفهمها Flutter على كل الأنظمة."],
      ["eng", "المحرك يمرر الحدث إلى عالم Dart."],
      ["fw", "إطار العمل يحدد أي عنصر يقع تحت الإصبع (اختبار الإصابة Hit testing)، ويقرر أن هذه نقرة على الزر لا سحب."],
      ["app", "تُنفَّذ دالتك onPressed، فتغيّر الحالة بـ setState: مثلاً يزيد العداد واحداً."],
      ["fw", "إطار العمل يعيد بناء الجزء الذي تغيّر فقط، ثم يحسب التخطيط ويجهّز أوامر الرسم."],
      ["eng", "المحرك Impeller يحوّل أوامر الرسم إلى أوامر لمعالج الرسوميات GPU."],
      ["emb", "المضيف يعرض الإطار الجديد في نافذة التطبيق."],
      ["os", "الشاشة تُظهر الرقم الجديد. كل هذه الرحلة استغرقت أقل من 16 جزءاً من الألف من الثانية."]]],
    cam: ["📷 كودك يطلب فتح الكاميرا", [
      ["app", "تستدعي دالة من إضافة Plugin جاهزة مثل image_picker لتلتقط صورة."],
      ["fw", "الجزء المكتوب بـ Dart من الإضافة يجهّز رسالة: «افتح الكاميرا وأعد لي مسار الصورة»."],
      ["eng", "الرسالة تعبر قناة المنصة Platform channel: جسر رسائل بين Dart والكود الأصلي."],
      ["emb", "على الطرف الآخر ينتظر الجزء الأصلي من الإضافة، مكتوباً بـ Kotlin لـ Android أو Swift لـ iOS."],
      ["os", "الكود الأصلي يستدعي واجهة الكاميرا الخاصة بالنظام، ويطلب الإذن من المستخدم إن لزم."],
      ["emb", "بعد التقاط الصورة يعيد الكود الأصلي مسار الملف عبر القناة نفسها."],
      ["app", "تصلك النتيجة في كودك كقيمة Future، فتعرض الصورة. لهذا تحتاج إضافة لكل ميزة خاصة بالنظام."]]],
    reload: ["🔥 تحفظ الملف أثناء التطوير", [
      ["app", "عدّلت لون زر في كودك وضغطت حفظ."],
      ["eng", "أداة flutter تترجم الملفات المتغيرة فقط، وتحقنها في آلة Dart التي تعمل على الجهاز (وضع JIT)."],
      ["fw", "إطار العمل يعيد بناء شجرة الـ Widgets بالكود الجديد، مع الاحتفاظ بحالة الشاشة: العداد لم يرجع إلى الصفر."],
      ["eng", "المحرك يرسم الإطار الجديد."],
      ["os", "ترى التغيير خلال أقل من ثانية. هذا لا يحدث في وضع Release، لأن الكود هناك مترجم مسبقاً AOT."]]]
  };
  var S = {}, cur = null, i = 0;
  var bar = el("div", "seg", null, host);
  Object.keys(SC).forEach(function (k) { var b = btn(bar, SC[k][0]); b.onclick = function () { cur = k; i = 0; draw(); }; });
  var stack = el("div", "fll-stack", null, host), msg = el("div", "fll-msg", "اختر حدثاً من الأعلى.", host);
  var ctr = el("div", "seg", null, host), nx = btn(ctr, "▶ الخطوة التالية", "btn primary"), rs = btn(ctr, "↺ من البداية");
  var rows = {};
  LAYERS.forEach(function (l) { rows[l[0]] = el("div", "fll-row", "<b>" + l[1] + "</b><small>" + l[2] + "</small>", stack); });
  function draw() {
    Object.keys(rows).forEach(function (k) { rows[k].classList.remove("on"); rows[k].classList.remove("seen"); });
    nx.disabled = !cur;
    if (!cur) return;
    var st = SC[cur][1];
    for (var j = 0; j < i; j++) rows[st[j][0]].classList.add("seen");
    if (i > 0) { var s = st[i - 1]; rows[s[0]].classList.add("on"); msg.innerHTML = "<b>" + i + "/" + st.length + "</b> · " + s[1]; }
    else msg.innerHTML = SC[cur][0] + " — اضغط «الخطوة التالية».";
    if (i >= st.length) { nx.disabled = true; S[cur] = 1; U.emit("fl_layers", S); msg.innerHTML += '<div class="ck ok">✓ اكتملت الرحلة.</div>'; }
  }
  nx.onclick = function () { if (cur && i < SC[cur][1].length) { i++; draw(); } };
  rs.onclick = function () { i = 0; draw(); };
  draw();
};

/* ============================================================ F02: flutter doctor simulator */
L.fl_doctor = function (host) {
  U.lab(host, "مختبر flutter doctor: جهّز بيئتك وأصلح المشاكل");
  el("p", "note", "اختر نظامك والنظام الذي تريد البناء له، وحدد ما ثبّتّه. الطرفية تعرض ما سيطبعه الأمر الحقيقي، واللوحة تحتها تخبرك بما ينقص وكيف تصلحه.", host);
  var C = { os: "win", target: "android", git: true, sdk: true, path: false, studio: true, cmd: false, lic: false, chrome: true, vs: false, xcode: false, dev: false };
  var S = { android: 0, path: 0, web: 0, sawPath: 0 };
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "نظامك", [["win", "Windows"], ["mac", "macOS"], ["linux", "Linux"]], C.os, function (v) { C.os = v; render(); });
  sel(cfg, "تبني لـ", [["android", "Android"], ["web", "الويب"], ["ios", "iOS"], ["windows", "سطح مكتب Windows"]], C.target, function (v) { C.target = v; render(); });
  var boxes = el("div", "fld-boxes", null, host), inputs = {};
  var ITEMS = [["git", "Git مثبّت"], ["sdk", "Flutter منزّل"], ["path", "مجلد flutter/bin في المسار PATH"], ["studio", "Android Studio مع منصة API 36"], ["cmd", "Android SDK Command-line Tools"], ["lic", "وافقت على تراخيص Android"], ["dev", "محاكٍ يعمل أو هاتف متصل"], ["chrome", "Google Chrome"], ["vs", "Visual Studio مع Desktop development with C++"], ["xcode", "Xcode كاملاً ومُهيّأ"]];
  ITEMS.forEach(function (it) {
    inputs[it[0]] = chk(boxes, it[1], C[it[0]], function (v, inp) {
      if (it[0] === "lic" && v && !C.cmd) { inp.checked = false; warn.innerHTML = "⚠ لا يمكن قبول التراخيص قبل تثبيت Command-line Tools: الأمر flutter doctor --android-licenses يعتمد عليها."; return; }
      C[it[0]] = v; if (it[0] === "cmd" && !v) { C.lic = false; inputs.lic.checked = false; } warn.innerHTML = ""; render();
    });
  });
  var warn = el("div", "fld-warn", "", host);
  var term = el("div", "code", "", host); term.dir = "ltr";
  var verdict = el("div", "w3stats", "", host);
  function osName() { return C.os === "win" ? "Microsoft Windows 11" : C.os === "mac" ? "macOS 26 darwin-arm64" : "Ubuntu 24.04 LTS"; }
  function render() {
    inputs.vs.parentNode.style.display = C.os === "win" ? "" : "none";
    inputs.xcode.parentNode.style.display = C.os === "mac" ? "" : "none";
    var prompt = C.os === "win" ? "PS C:\\dev> " : "~ $ ";
    var out = prompt + "flutter doctor\n", issues = 0, need = [];
    if (!C.sdk || !C.path) {
      out += C.os === "win" ? "flutter : The term 'flutter' is not recognized as the name of a cmdlet, function, script file, or operable program." : C.os === "mac" ? "zsh: command not found: flutter" : "bash: flutter: command not found";
      S.sawPath = 1;
      need.push(!C.sdk ? "نزّل Flutter أولاً (الخطوة 2: من VS Code اختر Download SDK)." : "أضف مجلد flutter/bin إلى المسار PATH (Add SDK to PATH من VS Code، أو يدوياً)، ثم أغلق الطرفية وافتحها من جديد.");
      return show(out, need, false);
    }
    if (!C.git) { out += "Error: Unable to find git in your PATH."; need.push("ثبّت Git أولاً: Flutter يحتاجه لتشغيل نفسه وتحديثه."); return show(out, need, false); }
    out += "Doctor summary (to see all details, run flutter doctor -v):\n";
    out += "[✓] Flutter (Channel stable, 3.50.1, on " + osName() + ", locale ar)\n";
    if (C.os === "win") out += "[✓] Windows Version (11 Pro 64-bit)\n";
    var andOk = false;
    if (!C.studio) { out += "[✗] Android toolchain - develop for Android devices\n    ✗ Unable to locate Android SDK.\n      Install Android Studio from: https://developer.android.com/studio/index.html\n"; issues++; }
    else if (!C.cmd || !C.lic) {
      out += "[!] Android toolchain - develop for Android devices (Android SDK version 36.0.0)\n";
      if (!C.cmd) out += "    ✗ cmdline-tools component is missing.\n      Run `path/to/sdkmanager --install \"cmdline-tools;latest\"`\n";
      if (!C.lic) out += "    ✗ Android license status unknown.\n      Run `flutter doctor --android-licenses` to accept the SDK licenses.\n";
      issues++;
    } else { out += "[✓] Android toolchain - develop for Android devices (Android SDK version 36.0.0)\n"; andOk = true; }
    if (C.os === "mac") { if (C.xcode) out += "[✓] Xcode - develop for iOS and macOS\n"; else { out += "[✗] Xcode - develop for iOS and macOS\n    ✗ Xcode installation is incomplete; a full installation is necessary for iOS and macOS development.\n"; issues++; } }
    if (C.chrome) out += "[✓] Chrome - develop for the web\n"; else { out += "[✗] Chrome - develop for the web (Cannot find Chrome executable)\n    ! Cannot find Chrome. Try setting CHROME_EXECUTABLE to a Chrome executable.\n"; issues++; }
    if (C.os === "win") { if (C.vs) out += "[✓] Visual Studio - develop Windows apps\n"; else { out += "[✗] Visual Studio - develop Windows apps\n    ✗ Visual Studio not installed; this is necessary to develop Windows apps.\n"; issues++; } }
    out += C.studio ? "[✓] Android Studio\n" : "[!] Android Studio (not installed)\n"; if (!C.studio) issues++;
    out += "[✓] VS Code\n";
    var n = 1 + (C.chrome ? 1 : 0) + (C.dev && andOk ? 1 : 0);
    out += "[✓] Connected device (" + n + " available)\n[✓] Network resources\n\n";
    out += issues ? "! Doctor found issues in " + issues + " categor" + (issues > 1 ? "ies." : "y.") : "• No issues found!";
    // verdict for the chosen target
    var ready = true;
    if (C.target === "android") {
      if (!C.studio) { need.push("ثبّت Android Studio ثم منصة API 36 من SDK Manager."); ready = false; }
      if (C.studio && !C.cmd) { need.push("SDK Manager ← SDK Tools ← فعّل Android SDK Command-line Tools ← Apply."); ready = false; }
      if (C.cmd && !C.lic) { need.push("نفّذ: flutter doctor --android-licenses ثم وافق على كل ترخيص."); ready = false; }
      if (!C.dev) { need.push("شغّل محاكياً من Device Manager أو صِل هاتفاً فعّلت فيه USB debugging، ثم تحقق بـ flutter devices."); ready = false; }
      if (ready) { S.android = 1; }
    } else if (C.target === "web") {
      if (!C.chrome) { need.push("ثبّت Google Chrome، أو اضبط المتغير CHROME_EXECUTABLE على مسار متصفح Chromium."); ready = false; }
      if (ready) S.web = 1;
    } else if (C.target === "ios") {
      if (C.os !== "mac") { need.push("بناء تطبيقات iOS يتطلب جهاز Mac مع Xcode. على Windows و Linux ابنِ لـ Android والويب."); ready = false; }
      else if (!C.xcode) { need.push("ثبّت Xcode من App Store ثم: sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer و sudo xcodebuild -runFirstLaunch."); ready = false; }
    } else if (C.target === "windows") {
      if (C.os !== "win") { need.push("تطبيقات سطح مكتب Windows تُبنى على جهاز Windows."); ready = false; }
      else if (!C.vs) { need.push("ثبّت Visual Studio (وليس VS Code) واختر حمولة Desktop development with C++."); ready = false; }
    }
    if (S.sawPath) S.path = 1;
    show(out, need, ready);
  }
  function show(out, need, ready) {
    term.textContent = out;
    verdict.innerHTML = ready ? '<div class="ck ok">✅ بيئتك جاهزة للبناء لهذا الهدف. العلامات الحمراء الأخرى تخص أنظمة لا تستهدفها، فلا تقلق منها.</div>'
      : "<b>ما الذي ينقص لهذا الهدف؟</b><ol>" + need.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
    U.emit("fl_doctor", S);
  }
  render();
};
/* ============================================================ shared: tiny Dart highlighter for lab snippets */
var KW = /\b(abstract|as|async|await|base|break|case|catch|class|const|continue|default|do|else|enum|extends|extension|factory|false|final|for|get|if|implements|import|in|interface|is|late|mixin|new|null|on|required|return|sealed|set|static|super|switch|this|throw|true|try|var|void|when|while|with|yield)\b/;
function hl(src) {
  var re = /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")|(@\w+)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g, out = "", i = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(i, m.index)); i = re.lastIndex; var t = m[0];
    if (m[1]) out += '<span class="c">' + esc(t) + "</span>";
    else if (m[2]) out += '<span class="s">' + esc(t) + "</span>";
    else if (m[3]) out += '<span class="sc">' + t + "</span>";
    else if (m[4]) out += '<span class="n">' + t + "</span>";
    else if (KW.test(t) && t.match(KW)[0] === t) out += '<span class="k">' + t + "</span>";
    else if (/^[A-Z]/.test(t)) out += '<span class="t">' + t + "</span>";
    else out += esc(t);
  }
  return out + esc(src.slice(i));
}

/* ============================================================ F03: project explorer */
L.fl_project = function (host) {
  U.lab(host, "مستكشف مشروع Flutter: أين يوضع كل شيء؟");
  el("p", "note", "اضغط أي ملف أو مجلد لتقرأ وظيفته. ثم أجب عن الأسئلة تحت الشجرة بالضغط على الملف الصحيح.", host);
  var TREE = [
    ["station_monitor/", 0, "dir", "جذر المشروع. اسمه بحروف صغيرة وشرطة سفلية، لأنه أيضاً اسم الحزمة في Dart."],
    ["lib/", 1, "dir", "قلب المشروع: كل كود Dart الذي تكتبه يعيش هنا. ستقضي فيه معظم وقتك."],
    ["lib/main.dart", 2, "main", "نقطة البداية: فيه الدالة main التي تستدعي runApp."],
    ["test/", 1, "dir", "الاختبارات الآلية. يحتوي في البداية مثالاً لاختبار واجهة."],
    ["test/widget_test.dart", 2, "test", "مثال اختبار يتحقق أن العداد يزيد عند الضغط على الزر. يُشغَّل بالأمر flutter test."],
    ["android/", 1, "dir", "مشروع Android أصلي يغلّف تطبيقك. لا تعدّله إلا لإعدادات خاصة بـ Android."],
    ["android/app/build.gradle.kts", 2, "gradle", "إعدادات بناء تطبيق Android: معرّف التطبيق applicationId، وأقل نسخة Android مدعومة، والتوقيع عند النشر. مكتوب بلغة Kotlin."],
    ["android/app/src/main/AndroidManifest.xml", 2, "manifest", "بطاقة هوية تطبيق Android: اسمه الظاهر، وأيقونته، والصلاحيات التي يطلبها مثل الإنترنت والكاميرا."],
    ["ios/", 1, "dir", "مشروع Xcode أصلي لنظام iOS. يُفتح ويُبنى على جهاز Mac فقط."],
    ["ios/Runner/Info.plist", 2, "plist", "إعدادات تطبيق iOS، ومنها نصوص الشرح التي تظهر للمستخدم عند طلب الكاميرا أو الموقع."],
    ["web/  windows/  macos/  linux/", 1, "dir", "مجلدات بقية الأنظمة. تظهر فقط للأنظمة التي اخترتها عند الإنشاء."],
    ["pubspec.yaml", 1, "pubspec", "ملف المشروع الأهم بعد الكود: الاسم، والإصدار، والحزم التي يعتمد عليها، والصور والخطوط."],
    ["pubspec.lock", 1, "lock", "يسجّل الإصدار الدقيق لكل حزمة نزلت فعلاً، ليحصل كل الفريق على النسخ نفسها. لا تعدّله يدوياً، وارفعه إلى Git في التطبيقات."],
    ["analysis_options.yaml", 1, "lint", "قواعد المحلل Analyzer التي تنبهك للأخطاء وتفرض أسلوباً موحداً للكود."],
    [".dart_tool/", 1, "gen", "ملفات مؤقتة تولّدها أدوات Dart. تُعاد تلقائياً، ولا تُرفع إلى Git."],
    ["build/", 1, "gen", "مخرجات البناء: ملفات APK وغيرها. تُعاد تلقائياً، ولا تُرفع إلى Git."],
    [".gitignore", 1, "git", "قائمة الملفات التي يتجاهلها Git، وفيها build و .dart_tool مسبقاً."]
  ];
  var Q = [["أين تضيف مكتبة dio التي ستتصل بها بالخادم؟", "pubspec"], ["أين يبدأ تنفيذ التطبيق؟", "main"], ["أين تضيف صلاحية الإنترنت أو الكاميرا لـ Android؟", "manifest"], ["أين تغيّر معرّف التطبيق في Android قبل النشر؟", "gradle"], ["أين تكتب سبب طلب الكاميرا الذي يراه مستخدم iPhone؟", "plist"], ["أي مجلد يُولَّد تلقائياً عند البناء ولا يُرفع إلى Git؟", "gen"]];
  var S = { done: 0 }, qi = 0;
  var tree = el("div", "flp-tree", null, host), info = el("div", "flp-info", "اختر عنصراً من الشجرة.", host), qbox = el("div", "flp-q", "", host);
  TREE.forEach(function (t) {
    var r = el("div", "flp-row" + (t[2] === "dir" ? " dir" : ""), (t[2] === "dir" ? "📁 " : "📄 ") + esc(t[0].split("/").filter(Boolean).pop() || t[0]) + (t[0].indexOf("  ") > 0 ? "" : ""), tree);
    if (t[0].indexOf("  ") > 0) r.textContent = "📁 " + t[0];
    r.style.paddingInlineStart = (8 + t[1] * 22) + "px"; r.dir = "ltr";
    r.onclick = function () {
      [].forEach.call(tree.children, function (x) { x.classList.remove("on"); }); r.classList.add("on");
      info.innerHTML = "<code>" + esc(t[0]) + "</code><p>" + esc(t[3]) + "</p>";
      if (qi < Q.length) {
        if (t[2] === Q[qi][1]) { qi++; S.done = qi; info.innerHTML += '<div class="ck ok">✓ صحيح.</div>'; U.emit("fl_project", S); ask(); }
        else if (t[2] !== "dir") info.innerHTML += '<div class="ck bad">ليس هذا جواب السؤال الحالي. اقرأ الوظيفة وجرّب ملفاً آخر.</div>';
      }
    };
  });
  function ask() { qbox.innerHTML = qi < Q.length ? "<b>سؤال " + (qi + 1) + "/" + Q.length + ":</b> " + Q[qi][0] : '<div class="ck ok">🎉 أنهيت كل الأسئلة. أنت تعرف الآن أين يوضع كل شيء.</div>'; }
  ask();
};

/* ============================================================ F04: diagnose messages */
L.fl_errors = function (host) {
  U.lab(host, "اقرأ الرسالة واختر العلاج");
  el("p", "note", "رسائل حقيقية الشكل من المحلل Analyzer أو من التطبيق أثناء التشغيل. اختر التفسير والعلاج الصحيحين.", host);
  var CASES = [
    ["info", "Use 'const' with the constructor to improve performance. (prefer_const_constructors)", "child: Text('Hello'),", ["أضف const قبل Text لأن قيمته لا تتغير، فيُبنى مرة واحدة ويعاد استعماله", "احذف Text واستعمل print", "حوّل الصنف إلى StatefulWidget"], 0, "كلمة const تجعل Flutter يتجاوز إعادة بناء هذا الجزء. العلاج السريع: ضع المؤشر عليه واضغط Ctrl+. ثم اختر Add 'const'."],
    ["warning", "Don't use 'BuildContext's across async gaps. (use_build_context_synchronously)", "await api.save();\nNavigator.of(context).pop();", ["أضف if (!context.mounted) return; بعد await وقبل استعمال context", "احذف await", "استعمل context قبل إنشاء الشاشة"], 0, "أثناء الانتظار قد يغلق المستخدم الشاشة، فيصبح context غير صالح. افحص context.mounted قبل استعماله بعد أي await."],
    ["runtime", "setState() called after dispose(): _DashboardState#1a2b3(lifecycle state: defunct, not mounted)", "Timer.periodic(oneSecond, (_) => setState(() => n++));", ["ألغِ المؤقت في dispose، أو افحص mounted قبل setState", "استدعِ setState مرتين", "غيّر المؤقت إلى ثانيتين"], 0, "الشاشة أُغلقت لكن المؤقت بقي يعمل ويستدعي setState. احفظ المؤقت في متغير وألغِه في dispose."],
    ["error", "The argument type 'String?' can't be assigned to the parameter type 'String'.", "Text(user.nickname)", ["عالج احتمال القيمة الفارغة، مثلاً Text(user.nickname ?? 'بلا اسم')", "تجاهل الخطأ فهو مجرد تحذير", "حوّل Text إلى Image"], 0, "هذا خطأ ترجمة لا تحذير: المترجم يمنعك من تمرير قيمة قد تكون null إلى مكان لا يقبلها."],
    ["info", "Don't invoke 'print' in production code. (avoid_print)", "print('connected');", ["استعمل debugPrint أو log من dart:developer أو مكتبة تسجيل", "استعمل alert", "احذف كل السجلات من المشروع"], 0, "print يكتب في سجل النظام حتى في نسخة المتجر. debugPrint يحدّ من الإغراق، و log يعطيك مستويات وأسماء."],
    ["runtime", "Null check operator used on a null value", "#0 _DeviceCardState.build (package:station_monitor/devices/device_card.dart:42:31)", ["افتح أول سطر في الأثر يبدأ بـ package:station_monitor وابحث عن ! في ذلك السطر وعالج احتمال null", "أعد تثبيت Flutter", "الخطأ من Flutter نفسه ولا علاقة لكودك به"], 0, "أثر الاستدعاء Stack trace يقرأ من الأعلى: أول سطر يبدأ باسم حزمتك هو مكان المشكلة في كودك، وغالباً فيه عامل !."]
  ];
  var S = { n: 0 }, ok = {};
  CASES.forEach(function (c, i) {
    var d = el("div", "fle-case", null, host);
    el("div", "fle-msg " + c[0], "<b>" + ({ info: "ℹ info", warning: "⚠ warning", error: "⛔ error", runtime: "💥 runtime" })[c[0]] + "</b> <code>" + esc(c[1]) + "</code>", d);
    var cd = el("div", "code", hl(c[2]), d); cd.dir = "ltr";
    var opts = el("div", "fle-opts", null, d), res = el("div", "fle-res", "", d);
    c[3].forEach(function (o, j) {
      var b = btn(opts, o, "btn"); b.onclick = function () {
        [].forEach.call(opts.children, function (x) { x.disabled = true; });
        b.classList.add(j === c[4] ? "ok" : "bad");
        res.innerHTML = (j === c[4] ? "✓ " : "✗ الصحيح: " + esc(c[3][c[4]]) + ". ") + esc(c[5]);
        if (j === c[4] && !ok[i]) { ok[i] = 1; S.n++; U.emit("fl_errors", S); }
      };
    });
  });
};

/* ============================================================ F05: null safety explorer */
L.fl_null = function (host) {
  U.lab(host, "مختبر الأمان من القيم الفارغة");
  el("p", "note", "الدالة show تستقبل اسماً. اختر نوع المعامل والقيمة الممررة، ثم التعبير الذي تكتبه داخل الدالة. ستعرف هل يقبله المترجم، وماذا يطبع، أو كيف ينهار.", host);
  var C = { decl: "nn", expr: "len" }, S = {};
  var DECL = [["nn", "String name · القيمة 'Fadi'"], ["qv", "String? name · القيمة 'Fadi'"], ["qn", "String? name · القيمة null"]];
  var EXPR = [["len", "name.length"], ["safe", "name?.length"], ["bang", "name!.length"], ["def", "name ?? 'Unknown'"], ["safedef", "name?.length ?? 0"], ["guard", "if (name != null) name.length"]];
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "المعامل", DECL, C.decl, function (v) { C.decl = v; run(); });
  sel(cfg, "التعبير", EXPR, C.expr, function (v) { C.expr = v; run(); });
  var cd = el("div", "code", "", host); cd.dir = "ltr";
  var out = el("div", "fln-out", "", host);
  function run() {
    var type = C.decl === "nn" ? "String" : "String?", val = C.decl === "qn" ? "null" : "'Fadi'", e = EXPR.filter(function (x) { return x[0] === C.expr; })[0][1];
    var body = C.expr === "guard" ? "  if (name != null) {\n    print(name.length); // promoted to String here\n  }" : "  print(" + e + ");";
    cd.innerHTML = hl("void show(" + type + " name) {\n" + body + "\n}\n\nvoid main() => show(" + val + ");");
    var r;
    if (C.decl === "nn") {
      r = { len: ["ok", "4"], safe: ["warn", "4", "warning: The receiver can't be null, so the null-aware operator '?.' is unnecessary."], bang: ["warn", "4", "warning: The '!' will have no effect because the receiver can't be null."], def: ["warn", "Fadi", "warning: The left operand can't be null, so the right operand is never executed."], safedef: ["warn", "4", "warning: The receiver can't be null, so the null-aware operator '?.' is unnecessary."], guard: ["warn", "4", "warning: The operand can't be null, so the condition is always 'true'."] }[C.expr];
    } else if (C.decl === "qv") {
      r = { len: ["cerr", "", "error: The property 'length' can't be unconditionally accessed because the receiver can be 'null'."], safe: ["ok", "4"], bang: ["risk", "4"], def: ["ok", "Fadi"], safedef: ["ok", "4"], guard: ["ok", "4"] }[C.expr];
    } else {
      r = { len: ["cerr", "", "error: The property 'length' can't be unconditionally accessed because the receiver can be 'null'."], safe: ["ok", "null"], bang: ["rerr", "", "Unhandled exception: Null check operator used on a null value"], def: ["ok", "Unknown"], safedef: ["ok", "0"], guard: ["ok", "(لا شيء يُطبع)"] }[C.expr];
    }
    var T = { ok: "✅ يقبله المترجم ويعمل", warn: "🟡 يعمل، مع تحذير من المحلل", cerr: "⛔ خطأ ترجمة: لن يعمل التطبيق أصلاً", risk: "⚠ يعمل الآن، لكنه قنبلة موقوتة", rerr: "💥 ينهار أثناء التشغيل" }[r[0]];
    var why = {
      ok: "هذه طريقة آمنة: الكود يتعامل صراحة مع احتمال القيمة الفارغة.",
      warn: "النوع String لا يقبل null أصلاً، فالعامل الآمن هنا زائد. المحلل ينبهك لتنظيف الكود.",
      cerr: "المترجم لا يعرف قيمة name أثناء التشغيل، يعرف فقط أن نوعها String? قد يكون null، فيمنعك. لاحظ أن الخطأ نفسه يظهر سواء مررت 'Fadi' أو null.",
      risk: "العامل ! يقول للمترجم «ثق بي، ليست فارغة». نجح هنا لأن القيمة 'Fadi'، لكن يوم تصل null سينهار التطبيق كما في الحالة الثالثة.",
      rerr: "أنت وعدت المترجم بالعامل ! أن القيمة ليست فارغة، ثم وصلت null. هذا أشهر انهيار في تطبيقات Flutter."
    }[r[0]];
    if (r[0] === "cerr") S.cerr = 1; if (r[0] === "rerr") S.rerr = 1; if (C.decl === "qn" && (C.expr === "safedef" || C.expr === "def")) S.safe = 1; if (C.expr === "guard" && C.decl !== "nn") S.guard = 1;
    out.innerHTML = "<b>" + T + "</b>" + (r[1] ? '<div class="code" dir="ltr">' + esc(r[1]) + "</div>" : "") + (r[2] ? '<div class="code fln-msg" dir="ltr">' + esc(r[2]) + "</div>" : "") + "<p>" + why + "</p>";
    U.emit("fl_null", S);
  }
  run();
};

/* ============================================================ F05–F08: predict the output */
var DQ = {
  basics: [
    ["final a = 7 ~/ 2;\nfinal b = 7 / 2;\nprint('$a $b');", ["3 3.5", "3.5 3.5", "3 3", "4 3.5"], 0, "العامل ~/ قسمة صحيحة تُسقط الكسر، والعامل / يعطي دائماً double."],
    ["String? name;\nprint(name?.length ?? 0);\nname = 'Fadi';\nprint(name.length);", ["0 ثم 4", "null ثم 4", "خطأ ترجمة في السطر الأخير", "0 ثم 0"], 0, "في السطر الثاني name فارغة فيعطي ?. قيمة null ثم يستبدلها ?? بصفر. بعد إسناد 'Fadi' يعرف المترجم أن المتغير المحلي لم يعد فارغاً، فيسمح بـ name.length."],
    ["var count = 0;\nfor (var i = 0; i < 5; i++) {\n  if (i.isEven) continue;\n  count += i;\n}\nprint(count);", ["4", "6", "10", "9"], 0, "continue يتخطى الأرقام الزوجية 0 و 2 و 4، فيُجمع 1 + 3 = 4."],
    ["final now = DateTime.now();   // A\nconst start = DateTime.now(); // B", ["السطر B خطأ ترجمة", "السطر A خطأ ترجمة", "كلاهما صحيح", "كلاهما خطأ"], 0, "const يحتاج قيمة معروفة وقت الترجمة، والوقت الحالي لا يُعرف إلا أثناء التشغيل. final يكفيه أن يُسند مرة واحدة."]
  ],
  collections: [
    ["final temps = [21, 35, 28, 40];\nfinal hot = temps.where((t) => t > 30).map((t) => '$t°').toList();\nprint(hot);", ["[35°, 40°]", "[35, 40]", "[21°, 35°, 28°, 40°]", "(35°, 40°)"], 0, "where تُبقي ما فوق 30، ثم map تحوّل كل رقم إلى نص، ثم toList تجمعها في قائمة."],
    ["final total = [1, 2, 3, 4].fold(0, (sum, x) => sum + x);\nprint(total);", ["10", "0", "24", "[1, 3, 6, 10]"], 0, "fold تبدأ من القيمة الأولى 0 وتجمع كل عنصر إليها واحداً واحداً."],
    ["final isAdmin = false;\nfinal items = ['Home', if (isAdmin) 'Settings', ...['Help', 'About']];\nprint(items.length);", ["3", "4", "2", "خطأ ترجمة"], 0, "if داخل القائمة لا تضيف Settings لأن الشرط خاطئ، والعامل ... ينثر عنصري القائمة الأخرى."],
    ["final m = {'a': 1};\nprint(m['b']);\nprint(m['b'] ?? -1);", ["null ثم -1", "خطأ: المفتاح غير موجود", "0 ثم -1", "-1 ثم -1"], 0, "القراءة من Map بمفتاح غير موجود تعطي null ولا ترمي خطأ، لذلك نوعها دائماً قابل للفراغ."],
    ["print([1, 2] == [1, 2]);", ["false", "true", "خطأ ترجمة", "null"], 0, "== على القوائم يقارن هل هما الكائن نفسه في الذاكرة، لا المحتوى. لمقارنة المحتوى استعمل listEquals."],
    ["final ids = {3, 1, 3, 2, 1};\nprint(ids.length);", ["3", "5", "4", "2"], 0, "Set لا تحتفظ بالقيم المكررة: يبقى 3 و 1 و 2 فقط."]
  ],
  oop: [
    ["class Counter {\n  int _value = 0;\n  int get value => _value;\n  void increment() => _value++;\n}\n\nvoid main() {\n  final c = Counter()..increment()..increment();\n  print(c.value);\n}", ["2", "0", "1", "خطأ: increment لا تُرجع شيئاً"], 0, "العامل .. (Cascade) ينفّذ الاستدعاء ثم يعيد الكائن نفسه، لا نتيجة الاستدعاء. لذلك يمكن تسلسل استدعاءين على العداد نفسه."],
    ["class P {\n  final int x;\n  const P(this.x);\n}\n\nvoid main() {\n  print(P(1) == P(1));\n  print(const P(1) == const P(1));\n}", ["false ثم true", "true ثم true", "false ثم false", "true ثم false"], 0, "بلا const ينشئ كل استدعاء كائناً جديداً، و == الافتراضي يقارن الهوية. مع const ينشئ Dart الكائن مرة واحدة ويعيد استعماله، فيصبحان الكائن نفسه."],
    ["mixin Logger {\n  String log(String m) => '[LOG] $m';\n}\n\nclass Service with Logger {}\n\nvoid main() => print(Service().log('start'));", ["[LOG] start", "start", "خطأ: Service لا تحتوي log", "Logger: start"], 0, "with تخلط سلوك الـ mixin في الصنف، فيكتسب Service الدالة log دون وراثة."],
    ["extension on int {\n  int get doubled => this * 2;\n}\n\nvoid main() => print(5.doubled);", ["10", "5", "خطأ: int لا يملك doubled", "25"], 0, "الامتداد Extension يضيف خاصية إلى نوع موجود دون تعديله أو وراثته."],
    ["class Point(final int x, final int y);\n\nvoid main() {\n  final p = Point(2, 3);\n  print(p.x + p.y);\n}", ["5", "خطأ ترجمة في كل الإصدارات", "23", "null"], 0, "هذا المُنشئ الأساسي Primary constructor الذي صار متاحاً منذ Dart 3.13: كلمة final أمام المعامل تنشئ حقلاً بالاسم نفسه."]
  ],
  patterns: [
    ["String grade(int score) => switch (score) {\n  >= 90 => 'A',\n  >= 75 => 'B',\n  _ => 'C',\n};\n\nvoid main() => print(grade(80));", ["B", "A", "C", "خطأ ترجمة"], 0, "تعبير switch يجرب الأنماط بالترتيب: 80 ليست ≥ 90، لكنها ≥ 75، فيُرجع B. والشرطة السفلية _ تلتقط أي قيمة أخرى."],
    ["(int, String) info() => (3, 'online');\n\nvoid main() {\n  final (count, status) = info();\n  print('$status:$count');\n}", ["online:3", "3:online", "(3, online)", "خطأ ترجمة"], 0, "الدالة تعيد سجلاً Record من قيمتين، والتفكيك Destructuring يضع كلاً منهما في متغير."],
    ["final [first, ..., last] = [10, 20, 30, 40];\nprint(first + last);", ["50", "100", "30", "خطأ ترجمة"], 0, "نمط القائمة يأخذ الأول والأخير، و ... تعني «أي عدد من العناصر في الوسط»."],
    ["final json = {'name': 'Pi-07', 'temp': 41};\nif (json case {'name': String n, 'temp': int t} when t > 40) {\n  print('$n hot');\n} else {\n  print('ok');\n}", ["Pi-07 hot", "ok", "خطأ ترجمة", "hot"], 0, "if-case يتحقق من شكل الخريطة وأنواع قيمها، ويستخرجها في متغيرين، ثم يطبّق الشرط when."],
    ["sealed class Shape {}\nclass Circle extends Shape {}\nclass Square extends Shape {}\n\nString name(Shape s) => switch (s) {\n  Circle() => 'circle',\n};", ["خطأ ترجمة: switch لا يغطي Square", "يعمل ويعيد null للمربع", "يعمل وينهار عند المربع", "تحذير فقط"], 0, "مع الأصناف المختومة Sealed يعرف المترجم كل الأنواع الفرعية، فيرفض أي switch ينسى واحداً منها. هذا يحميك عند إضافة حالة جديدة لاحقاً."]
  ]
};
L.fl_dartq = function (host) {
  var set = host.dataset.set || "basics", Qs = DQ[set] || DQ.basics;
  U.lab(host, "توقّع المخرجات قبل أن تكشفها");
  el("p", "note", "اقرأ الكود، وتوقع ما سيطبعه أو هل يقبله المترجم، ثم اختر جوابك. الهدف أن تفكر كما يفكر المترجم.", host);
  var S = { n: 0, of: Qs.length }, ok = {};
  Qs.forEach(function (q, i) {
    var d = el("div", "fle-case", null, host);
    var cd = el("div", "code", hl(q[0]), d); cd.dir = "ltr";
    var opts = el("div", "fle-opts", null, d), res = el("div", "fle-res", "", d);
    q[1].forEach(function (o, j) {
      var b = btn(opts, esc(o), "btn"); b.dir = /[\u0600-\u06FF]/.test(o) ? "rtl" : "ltr";
      b.onclick = function () {
        [].forEach.call(opts.children, function (x) { x.disabled = true; });
        b.classList.add(j === q[2] ? "ok" : "bad");
        res.innerHTML = (j === q[2] ? "✓ " : "✗ الصحيح: " + esc(q[1][q[2]]) + ". ") + esc(q[3]);
        if (j === q[2] && !ok[i]) { ok[i] = 1; S.n++; }
        S.answered = (S.answered || 0) + 1; U.emit("fl_dartq_" + set, S);
      };
    });
  });
};
["basics", "collections", "oop", "patterns"].forEach(function (k) { L["fl_dartq_" + k] = function (h) { h.dataset.set = k; L.fl_dartq(h); }; });

/* ============================================================ F09: event loop */
L.fl_async = function (host) {
  U.lab(host, "حلقة الأحداث في Dart: من ينفَّذ أولاً؟");
  el("p", "note", "Dart تنفّذ كودك على خيط واحد. ما لا يُنفَّذ فوراً يُوضع في أحد طابورين: طابور المهام الصغرى Microtasks ويُخدم أولاً، ثم طابور الأحداث Events وفيه المؤقتات والشبكة واللمس. تابع البرنامج خطوة بخطوة.", host);
  var PROG = {
    order: ["void main() {\n  print('A');\n  Future(() => print('B'));\n  scheduleMicrotask(() => print('C'));\n  Future.value(1).then((_) => print('D'));\n  print('E');\n}", [
      [2, "main", [], [], ["A"], "يبدأ main وينفّذ print مباشرة."],
      [3, "main", [], ["B"], ["A"], "Future(...) لا ينفّذ الدالة الآن، بل يضعها في طابور الأحداث."],
      [4, "main", ["C"], ["B"], ["A"], "scheduleMicrotask يضع C في طابور المهام الصغرى."],
      [5, "main", ["C", "إكمال Future.value"], ["B"], ["A"], "Future.value يكتمل في مهمة صغرى قادمة، و then تسجّل D لتُنفَّذ عند اكتماله."],
      [6, "main", ["C", "إكمال Future.value"], ["B"], ["A", "E"], "print('E') يُنفَّذ فوراً، ثم ينتهي main ويفرغ المكدّس."],
      [4, "مهمة صغرى", ["إكمال Future.value"], ["B"], ["A", "E", "C"], "المكدّس فارغ، فتُخدم المهام الصغرى أولاً بترتيبها: C."],
      [5, "مهمة صغرى", [], ["B"], ["A", "E", "C", "D"], "يكتمل Future.value فيُستدعى then فوراً: D."],
      [3, "حدث", [], [], ["A", "E", "C", "D", "B"], "فرغت المهام الصغرى، فتأخذ الحلقة أول حدث: B. النتيجة A E C D B."]
    ]],
    await: ["Future<void> load() async {\n  print('2: load starts');\n  await Future.delayed(Duration.zero);\n  print('4: load resumes');\n}\n\nvoid main() async {\n  print('1: main');\n  final f = load();\n  print('3: main continues');\n  await f;\n  print('5: done');\n}", [
      [8, "main", [], [], ["1: main"], "يبدأ main."],
      [2, "load (من main)", [], [], ["1: main", "2: load starts"], "استدعاء دالة async ينفّذ جسمها فوراً وبشكل متزامن حتى أول await."],
      [3, "load", [], ["استئناف load"], ["1: main", "2: load starts"], "عند await تتوقف load وتعيد فوراً Future غير مكتمل، ويُسجَّل استئنافها حدثاً بعد انتهاء المؤقت."],
      [10, "main", [], ["استئناف load"], ["1: main", "2: load starts", "3: main continues"], "يعود التنفيذ إلى main التي لم تنتظر بعد."],
      [11, "main", [], ["استئناف load"], ["1: main", "2: load starts", "3: main continues"], "await f: تتوقف main حتى تكتمل load، ويفرغ المكدّس."],
      [4, "حدث: استئناف load", ["استئناف main"], [], ["1: main", "2: load starts", "3: main continues", "4: load resumes"], "ينتهي المؤقت فتُستأنف load وتطبع 4 ثم تكتمل، فيُجدوَل استئناف main مهمةً صغرى."],
      [12, "مهمة صغرى: main", [], [], ["1: main", "2: load starts", "3: main continues", "4: load resumes", "5: done"], "تُستأنف main وتطبع 5."]
    ]]
  };
  var S = {}, cur = "order", i = 0;
  var bar = el("div", "seg", null, host);
  [["order", "البرنامج 1: Future و Microtask"], ["await", "البرنامج 2: async و await"]].forEach(function (x) { var b = btn(bar, x[1]); b.onclick = function () { cur = x[0]; i = 0; draw(); }; });
  var grid = el("div", "fla-grid", null, host);
  var codeEl = el("div", "code fla-code", "", grid); codeEl.dir = "ltr";
  var side = el("div", "fla-side", null, grid);
  var stk = el("div", "fla-box", "", side), mq = el("div", "fla-box", "", side), eq = el("div", "fla-box", "", side), outp = el("div", "fla-box out", "", side);
  var msg = el("div", "fll-msg", "", host);
  var ctr = el("div", "seg", null, host), nx = btn(ctr, "▶ الخطوة التالية", "btn primary"), rs = btn(ctr, "↺ من البداية");
  function chips(a) { return a.length ? a.map(function (x) { return '<span class="fla-chip">' + esc(x) + "</span>"; }).join("") : '<span class="fla-empty">فارغ</span>'; }
  function draw() {
    var P = PROG[cur], st = P[1], lines = P[0].split("\n"), s = i > 0 ? st[i - 1] : null;
    codeEl.innerHTML = lines.map(function (l, k) { return '<span class="fla-ln' + (s && s[0] === k + 1 ? " cur" : "") + '">' + hl(l) + "</span>"; }).join("\n");
    stk.innerHTML = "<b>🧱 ما يُنفَّذ الآن</b><div>" + (s ? esc(s[1]) : "—") + "</div>";
    mq.innerHTML = "<b>⚡ طابور المهام الصغرى</b><div>" + chips(s ? s[2] : []) + "</div>";
    eq.innerHTML = "<b>📬 طابور الأحداث</b><div>" + chips(s ? s[3] : []) + "</div>";
    outp.innerHTML = "<b>🖨 المخرجات</b><div dir=\"ltr\">" + chips(s ? s[4] : []) + "</div>";
    msg.innerHTML = s ? "<b>" + i + "/" + st.length + "</b> · " + esc(s[5]) : "اضغط «الخطوة التالية» لتبدأ.";
    nx.disabled = i >= st.length;
    if (i >= st.length) { S[cur] = 1; U.emit("fl_async", S); }
  }
  nx.onclick = function () { i++; draw(); };
  rs.onclick = function () { i = 0; draw(); };
  draw();
};

/* ============================================================ F10: rebuild visualizer */
L.fl_tree = function (host) {
  U.lab(host, "من يُعاد بناؤه؟ شجرة الـ Widgets عند setState");
  el("p", "note", "شاشة فيها عنوان ثابت ورقم يتغير وقائمة طويلة. اختر أين تضع الحالة، وهل العنوان const، ثم اضغط «زِد الرقم». كل Widget يومض حين تُستدعى build الخاصة به، والعداد بجانبه يحسب مرات البناء.", host);
  var C = { place: "page", cst: false }, S = {}, counts = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "مكان الحالة", [["page", "في الشاشة كلها DashboardPage"], ["leaf", "في Widget صغير CounterText"]], C.place, function (v) { C.place = v; reset(); });
  chk(cfg, "العنوان const Header()", C.cst, function (v) { C.cst = v; reset(); });
  var NODES = [["MaterialApp", 0], ["DashboardPage", 1], ["Scaffold", 2], ["Header", 3], ["CounterText", 3], ["Text (الرقم)", 4], ["DeviceList (200 عنصر)", 3], ["IncrementButton", 3]];
  var tree = el("div", "flt-tree", null, host), rows = {};
  NODES.forEach(function (n) { var r = el("div", "flt-node", "<span>" + esc(n[0]) + '</span><em class="flt-c">0</em>', tree); r.style.marginInlineStart = (n[1] * 22) + "px"; rows[n[0]] = r; });
  var ctr = el("div", "seg", null, host), go = btn(ctr, "＋ زِد الرقم (setState)", "btn primary"), rs = btn(ctr, "↺ تصفير");
  var msg = el("div", "fll-msg", "", host);
  function reset() { counts = {}; NODES.forEach(function (n) { counts[n[0]] = 1; }); paint([]); msg.innerHTML = "البناء الأول: كل Widget بُني مرة واحدة. اضغط «زِد الرقم»."; }
  function paint(flash) {
    NODES.forEach(function (n) { var r = rows[n[0]]; r.querySelector(".flt-c").textContent = counts[n[0]]; r.classList.remove("flash"); r.classList.toggle("state", (C.place === "page" && n[0] === "DashboardPage") || (C.place === "leaf" && n[0] === "CounterText")); r.classList.toggle("cst", C.cst && n[0] === "Header"); });
    void tree.offsetWidth; flash.forEach(function (k) { rows[k].classList.add("flash"); });
  }
  go.onclick = function () {
    var rebuilt = C.place === "page" ? ["DashboardPage", "Scaffold", "CounterText", "Text (الرقم)", "DeviceList (200 عنصر)", "IncrementButton"].concat(C.cst ? [] : ["Header"]) : ["CounterText", "Text (الرقم)"];
    rebuilt.forEach(function (k) { counts[k]++; }); paint(rebuilt);
    var n = rebuilt.length;
    if (C.place === "page") msg.innerHTML = "setState في DashboardPage أعاد بناء " + n + " Widgets، ومنها القائمة الطويلة التي لم يتغير فيها شيء." + (C.cst ? " لاحظ أن Header تجاوزه Flutter لأنه const." : " حتى العنوان الثابت أعيد بناؤه.") + " جرّب نقل الحالة إلى CounterText.";
    else { msg.innerHTML = "الحالة صارت داخل CounterText، فأعاد setState بناء الجزء الصغير الذي يتغير فقط: " + n + " Widgets. هذا هو مبدأ «أنزل الحالة إلى أدنى مكان يحتاجها»."; S.leaf = 1; }
    if (C.place === "page" && C.cst) S.cst = 1;
    U.emit("fl_tree", S);
  };
  rs.onclick = reset; reset();
};

/* ============================================================ F11: State lifecycle */
L.fl_lifecycle = function (host) {
  U.lab(host, "دورة حياة StatefulWidget: متى تُستدعى كل دالة؟");
  el("p", "note", "نفّذ الأحداث بالترتيب الذي تريد، وراقب الدوال التي يستدعيها Flutter على كائن الحالة State، وما الذي يجب أن تفعله في كل منها.", host);
  var INFO = {
    createState: "يُنشئ Flutter كائن الحالة مرة واحدة. لا تفعل فيه شيئاً سوى إرجاع الكائن.",
    initState: "مرة واحدة عند الإنشاء: أنشئ المتحكمات Controllers، وابدأ الاشتراكات والمؤقتات، وابدأ التحميل. ابدأ دائماً بـ super.initState().",
    didChangeDependencies: "بعد initState، ثم كلما تغيّر شيء يقرؤه الـ Widget من الشجرة عبر context، مثل الثيم أو اللغة أو MediaQuery.",
    build: "تُستدعى كثيراً جداً: يجب أن تكون سريعة وبلا آثار جانبية. لا تبدأ طلبات شبكة هنا.",
    didUpdateWidget: "حين يعيد الأب بناءه ويمرر إعدادات جديدة للـ Widget نفسه. قارن oldWidget بـ widget وتصرّف إن تغيّر شيء مهم، كمعرّف الجهاز.",
    deactivate: "أُزيل من الشجرة، وقد يُعاد إدراجه في مكان آخر في الإطار نفسه. نادراً ما تحتاجها.",
    dispose: "أُزيل نهائياً: ألغِ المؤقتات والاشتراكات وتخلّص من المتحكمات. آخر سطر فيها super.dispose()."
  };
  var EV = [["open", "📲 افتح الشاشة", ["createState", "initState", "didChangeDependencies", "build"]], ["set", "🔁 setState", ["build"]], ["parent", "🧩 الأب يمرر deviceId جديداً", ["didUpdateWidget", "build"]], ["theme", "🌓 المستخدم يغيّر الوضع الليلي", ["didChangeDependencies", "build"]], ["close", "✖ أغلق الشاشة", ["deactivate", "dispose"]]];
  var S = { seen: {} }, alive = false;
  var bar = el("div", "seg", null, host), btns = {};
  EV.forEach(function (e) { btns[e[0]] = btn(bar, e[1]); btns[e[0]].onclick = function () { fire(e); }; });
  var log = el("div", "fll-log", "", host), tip = el("div", "fll-msg", "ابدأ بفتح الشاشة.", host);
  function sync() { Object.keys(btns).forEach(function (k) { btns[k].disabled = k === "open" ? alive : !alive; }); }
  function fire(e) {
    if (e[0] === "open") alive = true; if (e[0] === "close") alive = false;
    e[2].forEach(function (m, i) {
      setTimeout(function () {
        var r = el("div", "fll-item", "<code>" + m + "()</code> <span>" + esc(INFO[m]) + "</span>", log); log.scrollTop = log.scrollHeight;
        S.seen[m] = 1; S.count = Object.keys(S.seen).length; U.emit("fl_lifecycle", S);
      }, i * 260);
    });
    tip.innerHTML = e[0] === "close" ? "انتهت حياة كائن الحالة. إن فتحت الشاشة من جديد يُنشأ كائن جديد تماماً، وتضيع القيم القديمة." : e[0] === "set" ? "setState لا يستدعي initState من جديد، بل build فقط." : "";
    sync();
  }
  sync();
};

/* ============================================================ F12: constraints */
L.fl_constraints = function (host) {
  U.lab(host, "مختبر القيود: القيود تنزل، والأحجام تصعد، والأب يحدد المكان");
  el("p", "note", "اختر الأب وما يعطيه من قيود، ثم اختر الابن. سترى القيود النازلة إلى الابن، والحجم الذي يختاره، أو رسالة الخطأ الحقيقية إن كانت التركيبة مستحيلة.", host);
  var W = 360, H = 640;
  var PARENTS = [["screen", "الشاشة مباشرة (قيود محكمة)"], ["center", "Center (قيود مرنة)"], ["box150", "Center ثم ConstrainedBox(maxWidth: 150)"], ["row", "Row (عرض غير محدود)"], ["listcol", "Column داخل ListView (ارتفاع غير محدود)"]];
  var KIDS = [["c100", "Container(width: 100, height: 100)"], ["c300", "Container(width: 300, height: 60)"], ["cempty", "Container() فارغ بلا حجم"], ["tshort", "Text('Pi-07')"], ["tlong", "Text(نص طويل جداً)"], ["exp", "Expanded(child: Text(نص طويل))"], ["sbinf", "SizedBox(width: double.infinity, height: 50)"]];
  var C = { p: "row", k: "tlong" }, S = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "الأب", PARENTS, C.p, function (v) { C.p = v; run(); });
  sel(cfg, "الابن", KIDS, C.k, function (v) { C.k = v; run(); });
  var stage = el("div", "flc-stage", null, host), info = el("div", "flc-info", "", host), cd = el("div", "code", "", host); cd.dir = "ltr";
  function cons(p) {
    return { screen: [W, W, H, H], center: [0, W, 0, H], box150: [0, 150, 0, H], row: [0, Infinity, 0, H], listcol: [0, W, 0, Infinity] }[p];
  }
  function fmt(a, b) { return a === b ? "w = " + a : a + " ≤ w ≤ " + (b === Infinity ? "∞" : b); }
  function fmtH(a, b) { return a === b ? "h = " + a : a + " ≤ h ≤ " + (b === Infinity ? "∞" : b); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function run() {
    var c = cons(C.p), r = { w: 0, h: 0, err: null, note: "" }, textW = 48, longW = 820, lineH = 22;
    var minW = c[0], maxW = c[1], minH = c[2], maxH = c[3];
    if (C.k === "exp" && C.p !== "row" && C.p !== "listcol") r.err = "Incorrect use of ParentDataWidget.\nExpanded widgets must be placed inside Flex widgets (Row, Column, Flex).";
    else if (C.k === "exp" && C.p === "listcol") r.err = "RenderFlex children have non-zero flex but incoming height constraints are unbounded.";
    else if (C.k === "exp" && C.p === "row") { r.w = W; var lines = Math.ceil(longW / W); r.h = lines * lineH; r.note = "Expanded يعطي النص عرض المساحة المتبقية في Row بالضبط، فيلتف على عدة أسطر بدل أن يفيض."; S.fix = 1; }
    else if (C.k === "sbinf" && maxW === Infinity) r.err = "BoxConstraints forces an infinite width.\nThese invalid constraints were provided to RenderConstrainedBox's layout() function.";
    else {
      var want = { c100: [100, 100], c300: [300, 60], sbinf: [Infinity, 50], tshort: [textW, lineH] }[C.k];
      if (C.k === "cempty") {
        r.w = maxW === Infinity ? minW : maxW; r.h = maxH === Infinity ? minH : maxH;
        r.note = "Container الفارغ بلا حجم يحاول أن يكون أكبر ما يمكن، إلا إذا كانت القيود غير محدودة في اتجاه ما، فيصبح أصغر ما يمكن في ذلك الاتجاه.";
      } else if (C.k === "tlong") {
        if (maxW === Infinity) { r.w = longW; r.h = lineH; r.err = "A RenderFlex overflowed by " + (longW - W) + " pixels on the right."; r.note = "Row تعطي أبناءها غير المرنين عرضاً غير محدود ليختاروا حجمهم الطبيعي. النص اختار عرضه الكامل في سطر واحد، فتجاوز الشاشة. الحل: لفّه بـ Expanded أو Flexible."; S.overflow = 1; }
        else { var lw = maxW; r.w = clamp(Math.min(longW, lw), minW, maxW); r.h = clamp(Math.ceil(longW / lw) * lineH, minH, maxH); r.note = "العرض محدود، فالنص يلتف على عدة أسطر داخل الحد الأقصى."; }
      } else {
        r.w = clamp(want[0], minW, maxW); r.h = clamp(want[1], minH, maxH);
        if (r.w !== want[0] || r.h !== want[1]) r.note = "طلب الابن " + (want[0] === Infinity ? "∞" : want[0]) + " × " + want[1] + " لكن القيود أجبرته على " + r.w + " × " + r.h + ". الابن يختار حجمه داخل القيود فقط، ولا يستطيع تجاوزها.";
        else r.note = "الحجم المطلوب يقع داخل القيود، فحصل الابن عليه كما هو.";
      }
      if (C.p === "screen") r.note += " على الشاشة مباشرة القيود محكمة: الحد الأدنى يساوي الأقصى، فكل ابن يُجبر على حجم الشاشة كاملاً مهما طلب.";
      if (C.p === "listcol" && C.k === "cempty") S.unb = 1;
    }
    if (r.err && /unbounded|infinite/.test(r.err)) S.unb = 1;
    // draw
    var sc = 0.5;
    stage.innerHTML = '<div class="flc-screen" style="width:' + W * sc + "px;height:" + Math.min(H, 640) * sc + 'px"><div class="flc-child' + (r.err ? " err" : "") + '" style="width:' + Math.min(r.w, W * 3) * sc + "px;height:" + Math.min(r.h || 20, H) * sc + "px;" + (C.p === "center" || C.p === "box150" ? "margin:auto;" : "") + '"></div></div>';
    if (C.p === "center" || C.p === "box150") stage.firstChild.style.display = "flex";
    info.innerHTML = '<div class="flc-flow"><span>⬇ القيود إلى الابن: <code>' + fmt(minW, maxW) + "</code> · <code>" + fmtH(minH, maxH) + '</code></span><span>⬆ الحجم المختار: <code>' + (r.err && !r.w ? "—" : Math.round(r.w) + " × " + Math.round(r.h)) + "</code></span></div>" + (r.err ? '<div class="code fln-msg" dir="ltr">' + esc(r.err) + "</div>" : "") + "<p>" + esc(r.note) + "</p>";
    var parentCode = { screen: "%", center: "Center(child: %)", box150: "Center(\n  child: ConstrainedBox(\n    constraints: const BoxConstraints(maxWidth: 150),\n    child: %,\n  ),\n)", row: "Row(children: [%])", listcol: "ListView(children: [\n  Column(children: [%]),\n])" }[C.p];
    var kidCode = { c100: "Container(width: 100, height: 100, color: Colors.teal)", c300: "Container(width: 300, height: 60, color: Colors.teal)", cempty: "Container(color: Colors.teal)", tshort: "Text('Pi-07')", tlong: "Text('A very long status message from the station ...')", exp: "Expanded(child: Text('A very long status message ...'))", sbinf: "SizedBox(width: double.infinity, height: 50)" }[C.k];
    cd.innerHTML = hl(parentCode.replace("%", kidCode));
    U.emit("fl_constraints", S);
  }
  run();
};

/* ============================================================ F13: Row/Column playground */
L.fl_flex = function (host) {
  U.lab(host, "ملعب Row و Column");
  el("p", "note", "غيّر الخصائص وشاهد الترتيب فوراً، والكود المقابل يُكتب تحته. المحور الرئيسي هو اتجاه الصف أو العمود، والمحور العرضي متعامد عليه. التطبيق هنا عربي، فبداية Row هي اليمين.", host);
  var C = { dir: "row", main: "start", cross: "center", size: "max", f: ["none", "none", "none"] }, S = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "النوع", [["row", "Row"], ["column", "Column"]], C.dir, function (v) { C.dir = v; draw(); });
  sel(cfg, "mainAxisAlignment", [["start", "start"], ["center", "center"], ["end", "end"], ["spaceBetween", "spaceBetween"], ["spaceAround", "spaceAround"], ["spaceEvenly", "spaceEvenly"]], C.main, function (v) { C.main = v; draw(); });
  sel(cfg, "crossAxisAlignment", [["start", "start"], ["center", "center"], ["end", "end"], ["stretch", "stretch"]], C.cross, function (v) { C.cross = v; draw(); });
  sel(cfg, "mainAxisSize", [["max", "max"], ["min", "min"]], C.size, function (v) { C.size = v; draw(); });
  var fl = el("div", "vl-cfg r53-cfg", null, host);
  ["1", "2", "3"].forEach(function (n, i) { sel(fl, "الابن " + n, [["none", "حجمه الطبيعي"], ["e1", "Expanded(flex: 1)"], ["e2", "Expanded(flex: 2)"], ["f1", "Flexible(flex: 1)"]], "none", function (v) { C.f[i] = v; draw(); }); });
  var box = el("div", "flx-stage", null, host), cd = el("div", "code", "", host); cd.dir = "ltr";
  var J = { start: "flex-start", center: "center", end: "flex-end", spaceBetween: "space-between", spaceAround: "space-around", spaceEvenly: "space-evenly" }, A = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch" };
  var SZ = [[56, 40], [90, 64], [40, 28]];
  function draw() {
    var row = C.dir === "row";
    box.innerHTML = ""; var f = el("div", "flx-flex", null, box);
    f.style.flexDirection = row ? "row" : "column"; f.style.justifyContent = J[C.main]; f.style.alignItems = A[C.cross];
    f.style[row ? "width" : "height"] = C.size === "max" ? "100%" : "auto"; f.style[row ? "height" : "width"] = "100%";
    if (C.size === "min") { f.style.alignSelf = "center"; }
    ["1", "2", "3"].forEach(function (n, i) {
      var k = el("div", "flx-kid k" + i, n, f), fv = C.f[i];
      if (fv === "none") { k.style.flex = "0 0 auto"; k.style[row ? "width" : "height"] = SZ[i][0] + "px"; }
      else { k.style.flex = (fv === "e2" ? 2 : 1) + " " + (fv[0] === "f" ? "1" : "1") + " 0"; if (fv[0] === "f") { k.style.flex = "0 1 " + (SZ[i][0]) + "px"; } }
      if (C.cross !== "stretch") k.style[row ? "height" : "width"] = SZ[i][1] + "px";
    });
    var kids = C.f.map(function (fv, i) { var w = "Box(" + "'" + ["A", "B", "C"][i] + "')"; return fv === "none" ? w : fv === "f1" ? "Flexible(child: " + w + ")" : "Expanded(" + (fv === "e2" ? "flex: 2, " : "") + "child: " + w + ")"; });
    cd.innerHTML = hl((row ? "Row" : "Column") + "(\n  mainAxisAlignment: MainAxisAlignment." + C.main + ",\n  crossAxisAlignment: CrossAxisAlignment." + C.cross + ",\n" + (C.size === "min" ? "  mainAxisSize: MainAxisSize.min,\n" : "") + "  children: [\n    " + kids.join(",\n    ") + ",\n  ],\n)");
    if (C.main === "spaceBetween") S.between = 1; if (C.f.indexOf("e2") >= 0 && C.f.some(function (x) { return x === "e1"; })) S.ratio = 1; if (C.cross === "stretch") S.stretch = 1;
    U.emit("fl_flex", S);
  }
  draw();
};

/* ============================================================ F14: lazy lists + keys */
L.fl_lists = function (host) {
  U.lab(host, "القوائم: البناء الكسول والمفاتيح");
  var S = {}, tabs = el("div", "seg", null, host), body = el("div", null, null, host);
  var t1 = btn(tabs, "📜 ListView مقابل ListView.builder", "btn primary"), t2 = btn(tabs, "🔑 لماذا نحتاج المفاتيح Keys؟");
  t1.onclick = function () { t1.classList.add("primary"); t2.classList.remove("primary"); lazy(); };
  t2.onclick = function () { t2.classList.add("primary"); t1.classList.remove("primary"); keys(); };
  function lazy() {
    body.innerHTML = "";
    el("p", "note", "قائمة فيها 10,000 جهاز. اختر طريقة البناء ثم مرّر القائمة، وراقب كم عنصراً بُني فعلاً.", body);
    var C = { mode: "builder" }, N = 10000, ROW = 36, VIEW = 252, CACHE = 250;
    var cfg = el("div", "vl-cfg r53-cfg", null, body);
    sel(cfg, "الطريقة", [["builder", "ListView.builder (كسول)"], ["eager", "ListView(children: ...) (الكل دفعة واحدة)"]], C.mode, function (v) { C.mode = v; built = {}; first(); upd(); });
    var wrap = el("div", "fll-view", null, body); wrap.style.height = VIEW + "px";
    var inner = el("div", null, null, wrap); inner.style.height = N * ROW + "px"; inner.style.position = "relative";
    var stat = el("div", "w3stats", "", body), built = {}, maxBuilt = 0;
    function first() { if (C.mode === "eager") for (var i = 0; i < N; i++) built[i] = 1; }
    function upd() {
      var top = wrap.scrollTop, a = Math.max(0, Math.floor((top - CACHE) / ROW)), b = Math.min(N - 1, Math.ceil((top + VIEW + CACHE) / ROW));
      inner.innerHTML = "";
      for (var i = Math.max(0, Math.floor(top / ROW) - 2); i <= Math.min(N - 1, Math.ceil((top + VIEW) / ROW) + 2); i++) { var r = el("div", "fll-row", "📟 الجهاز pi-" + (i + 1), inner); r.style.top = i * ROW + "px"; r.style.height = ROW + "px"; }
      var alive;
      if (C.mode === "builder") { built = {}; for (var j = a; j <= b; j++) built[j] = 1; alive = b - a + 1; } else alive = N;
      maxBuilt = Math.max(maxBuilt, alive);
      stat.innerHTML = "عناصر مبنية الآن في الذاكرة: <b>" + alive.toLocaleString("en") + "</b> من " + N.toLocaleString("en") + (C.mode === "builder" ? " · الظاهر وهامش صغير فوقه وتحته فقط، والباقي يُبنى عند الوصول إليه." : " · كلها بُنيت قبل ظهور أول إطار: بطء في الفتح واستهلاك ذاكرة بلا داعٍ.");
      if (C.mode === "builder" && top > 3000) S.lazy = 1; U.emit("fl_lists", S);
    }
    wrap.onscroll = upd; first(); upd();
  }
  function keys() {
    body.innerHTML = "";
    el("p", "note", "كل بطاقة StatefulWidget تحفظ حالة «محدد» بداخلها. حدد البطاقة الأولى ثم احذفها، مرة بلا مفاتيح ومرة مع ValueKey، وقارن.", body);
    var C = { key: false }, items, sel_;
    var cfg = el("div", "vl-cfg r53-cfg", null, body); chk(cfg, "key: ValueKey(device.id)", false, function (v) { C.key = v; init(); });
    var list = el("div", "flk-list", null, body), ctr = el("div", "seg", null, body), del = btn(ctr, "🗑 احذف أول جهاز"), rs = btn(ctr, "↺ أعد القائمة");
    var msg = el("div", "fll-msg", "", body);
    function init() { items = ["pi-01", "pi-02", "pi-03"]; sel_ = [true, false, false]; draw(); msg.innerHTML = "البطاقة الأولى pi-01 محددة. احذفها."; }
    function draw() { list.innerHTML = ""; items.forEach(function (id, i) { el("div", "flk-card" + (sel_[i] ? " on" : ""), (sel_[i] ? "☑ " : "☐ ") + id, list); }); }
    del.onclick = function () {
      if (!items.length) return;
      items.shift();
      if (C.key) { sel_.shift(); msg.innerHTML = "✓ مع ValueKey طابق Flutter كل حالة بجهازها عبر المعرّف، فاختفت حالة pi-01 معها. القائمة صحيحة."; S.keyok = 1; }
      else { sel_.pop(); msg.innerHTML = "✗ بلا مفاتيح يطابق Flutter الحالات بالموقع: الحالة الأولى (محدد) بقيت في الموقع الأول، فصار pi-02 محدداً رغم أن المستخدم لم يحدده! والحالة الأخيرة هي التي حُذفت."; S.bug = 1; }
      draw(); U.emit("fl_lists", S);
    };
    rs.onclick = init; init();
  }
  lazy();
};

/* ============================================================ F15: form + validation */
L.fl_form = function (host) {
  U.lab(host, "نموذج إضافة جهاز: التحقق من المدخلات");
  el("p", "note", "املأ النموذج واضغط حفظ. جرّب وضعي التحقق: عند الإرسال فقط، أو أثناء الكتابة بعد أول تفاعل. الكود تحته هو ما يقابل هذا النموذج في Flutter.", host);
  var C = { mode: "submit" }, S = {}, touched = {}, submitted = false;
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "autovalidateMode", [["submit", "disabled (عند الحفظ فقط)"], ["user", "onUserInteraction"]], C.mode, function (v) { C.mode = v; check(); });
  var F = [["name", "اسم الجهاز", "مثلاً: محطة اللاذقية 1", "text"], ["ip", "عنوان IP", "192.168.1.20", "ltr"], ["port", "المنفذ", "50051", "ltr"]];
  var form = el("div", "flf-form", null, host), inputs = {}, errs = {};
  F.forEach(function (f) { var w = el("label", "flf-field", "<span>" + f[1] + "</span>", form), i = el("input", null, null, w); i.placeholder = f[2]; if (f[3] === "ltr") i.dir = "ltr"; var e = el("small", "flf-err", "", w); inputs[f[0]] = i; errs[f[0]] = e; i.oninput = function () { touched[f[0]] = 1; check(); }; });
  var ctr = el("div", "seg", null, host), save = btn(ctr, "💾 حفظ", "btn primary"), res = el("div", "w3stats", "", host);
  var V = {
    name: function (v) { return !v.trim() ? "الاسم مطلوب" : v.trim().length < 3 ? "3 أحرف على الأقل" : null; },
    ip: function (v) { var m = v.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); return !v.trim() ? "العنوان مطلوب" : !m || m.slice(1).some(function (x) { return +x > 255; }) ? "صيغة غير صحيحة، مثال: 192.168.1.20" : null; },
    port: function (v) { var n = parseInt(v, 10); return !v.trim() ? "المنفذ مطلوب" : !/^\d+$/.test(v.trim()) || n < 1 || n > 65535 ? "رقم بين 1 و 65535" : null; }
  };
  function check(force) {
    var ok = true;
    F.forEach(function (f) { var e = V[f[0]](inputs[f[0]].value), show = force || submitted || (C.mode === "user" && touched[f[0]]); errs[f[0]].textContent = show && e ? e : ""; inputs[f[0]].classList.toggle("bad", !!(show && e)); if (e) ok = false; });
    return ok;
  }
  save.onclick = function () { submitted = true; var ok = check(true); res.innerHTML = ok ? '<div class="ck ok">✓ النموذج صالح: validate() أعاد true، فيُحفظ الجهاز.</div>' : '<div class="ck bad">validate() أعاد false: أُظهرت الأخطاء ولم يُحفظ شيء.</div>'; if (ok) S.saved = 1; else S.blocked = 1; U.emit("fl_form", S); };
};

/* ============================================================ F16: Material 3 theme builder */
L.m3theme = function (host) {
  U.lab(host, "باني ثيم Material 3 من لون واحد");
  if (!window.M3C) { el("p", "note", "تعذر تحميل مكتبة الألوان.", host); return; }
  el("p", "note", "اختر لون البذرة Seed، فيولّد Material 3 نظام ألوان كاملاً بالخوارزمية نفسها التي تستعملها ColorScheme.fromSeed. بدّل الوضع الليلي والتباين، وشاهد المكونات تتلون بأدوارها.", host);
  var C = { seed: "#00796B", dark: false, contrast: 0 }, S = { seeds: {} };
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  var pl = el("label", "vl-sel", "<span>لون البذرة</span>", cfg), pick = el("input", null, null, pl); pick.type = "color"; pick.value = C.seed; pick.oninput = function () { C.seed = pick.value; draw(); };
  var pres = el("div", "seg m3-pres", null, cfg);
  ["#00796B", "#6750A4", "#1565C0", "#C62828", "#EF6C00", "#2E7D32", "#455A64"].forEach(function (h) { var b = btn(pres, "", "m3-dot"); b.style.background = h; b.title = h; b.onclick = function () { C.seed = h; pick.value = h; draw(); }; });
  chk(cfg, "الوضع الليلي", C.dark, function (v) { C.dark = v; draw(); });
  sel(cfg, "التباين", [["0", "عادي"], ["0.5", "متوسط"], ["1", "عالٍ"]], "0", function (v) { C.contrast = +v; draw(); });
  var grid = el("div", "m3-grid", null, host), phone = el("div", "m3-phone", null, grid), sw = el("div", "m3-sw", null, grid);
  var cd = el("div", "code", "", host); cd.dir = "ltr";
  function lum(hex) { var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function draw() {
    var s = window.M3C.scheme(C.seed, C.dark, C.contrast);
    phone.style.background = s.surface; phone.style.color = s.onSurface;
    phone.innerHTML =
      '<div class="m3-bar" style="background:' + s.surfaceContainer + ';color:' + s.onSurface + '"><b>المحطات</b><span>⋮</span></div>' +
      '<div class="m3-body">' +
      '<div class="m3-card" style="background:' + s.surfaceContainerLow + ';border-color:' + s.outlineVariant + '"><div><b>محطة اللاذقية 1</b><small style="color:' + s.onSurfaceVariant + '">آخر قراءة قبل دقيقة</small></div><span class="m3-chip" style="background:' + s.secondaryContainer + ';color:' + s.onSecondaryContainer + '">متصل</span></div>' +
      '<div class="m3-card" style="background:' + s.surfaceContainerLow + ';border-color:' + s.outlineVariant + '"><div><b>محطة جبلة</b><small style="color:' + s.onSurfaceVariant + '">انقطع قبل 12 دقيقة</small></div><span class="m3-chip" style="background:' + s.errorContainer + ';color:' + s.onErrorContainer + '">منقطع</span></div>' +
      '<div class="m3-field" style="border-color:' + s.outline + ';color:' + s.onSurfaceVariant + '">ابحث عن جهاز…</div>' +
      '<div class="m3-btns"><span class="m3-b" style="background:' + s.primary + ';color:' + s.onPrimary + '">FilledButton</span><span class="m3-b" style="background:' + s.secondaryContainer + ';color:' + s.onSecondaryContainer + '">Tonal</span><span class="m3-b" style="border:1px solid ' + s.outline + ';color:' + s.primary + '">Outlined</span><span class="m3-b" style="color:' + s.primary + '">Text</span></div>' +
      '<div class="m3-sw-row"><span class="m3-switch" style="background:' + s.primary + '"><i style="background:' + s.onPrimary + '"></i></span> تنبيهات الانقطاع</div>' +
      '</div><span class="m3-fab" style="background:' + s.primaryContainer + ';color:' + s.onPrimaryContainer + '">＋</span>' +
      '<div class="m3-nav" style="background:' + s.surfaceContainer + '"><span><i style="background:' + s.secondaryContainer + ';color:' + s.onSecondaryContainer + '">⌂</i><small>الرئيسية</small></span><span><i style="color:' + s.onSurfaceVariant + '">📟</i><small style="color:' + s.onSurfaceVariant + '">الأجهزة</small></span><span><i style="color:' + s.onSurfaceVariant + '">⚙</i><small style="color:' + s.onSurfaceVariant + '">الإعدادات</small></span></div>';
    var roles = [["primary", "onPrimary"], ["primaryContainer", "onPrimaryContainer"], ["secondary", "onSecondary"], ["secondaryContainer", "onSecondaryContainer"], ["tertiary", "onTertiary"], ["tertiaryContainer", "onTertiaryContainer"], ["error", "onError"], ["errorContainer", "onErrorContainer"], ["surface", "onSurface"], ["surfaceContainerHigh", "onSurface"], ["outline", "surface"], ["inverseSurface", "onInverseSurface"]];
    sw.innerHTML = roles.map(function (r) { var cr = ratio(s[r[0]], s[r[1]]); return '<div class="m3-role" style="background:' + s[r[0]] + ";color:" + s[r[1]] + '"><b dir="ltr">' + r[0] + '</b><small dir="ltr">' + s[r[0]].toUpperCase() + " · " + cr.toFixed(1) + ":1</small></div>"; }).join("");
    cd.innerHTML = hl("import 'package:material_ui/material_ui.dart';\n\nfinal lightTheme = ThemeData(\n  colorScheme: ColorScheme.fromSeed(\n    seedColor: const Color(0xFF" + C.seed.slice(1).toUpperCase() + "),\n    contrastLevel: " + C.contrast.toFixed(1) + ",\n  ),\n);\n\nfinal darkTheme = ThemeData(\n  colorScheme: ColorScheme.fromSeed(\n    seedColor: const Color(0xFF" + C.seed.slice(1).toUpperCase() + "),\n    brightness: Brightness.dark,\n    contrastLevel: " + C.contrast.toFixed(1) + ",\n  ),\n);\n\n// MaterialApp(theme: lightTheme, darkTheme: darkTheme, themeMode: ThemeMode.system)");
    S.seeds[C.seed] = 1; S.n = Object.keys(S.seeds).length; if (C.dark) S.dark = 1; if (C.contrast >= 1) S.hc = 1;
    U.emit("m3theme", S);
  }
  draw();
};

/* ============================================================ F17: which component? */
L.fl_pick = function (host) {
  U.lab(host, "أي مكوّن من Material 3 يناسب هذا الموقف؟");
  el("p", "note", "لكل مكوّن في Material 3 وظيفة محددة. اختيار المكوّن الخطأ يربك المستخدم حتى لو بدا جميلاً. اختر لكل موقف مكوّنه.", host);
  var Q = [
    ["المستخدم ضغط «حذف الجهاز»، والحذف لا يمكن التراجع عنه.", ["AlertDialog يطلب التأكيد", "SnackBar", "Tooltip", "Chip"], 0, "القرار مهم ولا رجعة فيه، فيستحق مقاطعة المستخدم بنافذة حوار فيها زرّا «إلغاء» و«حذف»."],
    ["تم حفظ الإعدادات بنجاح.", ["AlertDialog", "SnackBar قصير، ويمكن أن يحمل زر «تراجع»", "صفحة جديدة", "BottomSheet"], 1, "رسالة عابرة لا تحتاج قراراً: SnackBar يظهر أسفل الشاشة ويختفي وحده."],
    ["في التطبيق 4 أقسام رئيسية يتنقل بينها المستخدم دائماً، على الهاتف.", ["TabBar داخل كل صفحة", "NavigationBar أسفل الشاشة", "Drawer مخفي", "أزرار في الصفحة الرئيسية"], 1, "من 3 إلى 5 وجهات رئيسية على الهاتف: NavigationBar. وعلى الشاشات العريضة NavigationRail."],
    ["إجراء رئيسي واحد متكرر في شاشة قائمة الأجهزة: إضافة جهاز.", ["FloatingActionButton", "ثلاثة FilledButton", "IconButton صغير في الزاوية", "رابط نصي"], 0, "الزر العائم FAB للإجراء الأهم والأكثر تكراراً في الشاشة، وواحد فقط في كل شاشة."],
    ["تصفية قائمة الأجهزة: متصل، منقطع، يحتاج صيانة، ويمكن اختيار أكثر من واحد.", ["RadioButton", "FilterChip", "DropdownButton", "Switch"], 1, "رقائق التصفية FilterChip تُظهر الخيارات كلها وتسمح باختيار متعدد، وحالتها ظاهرة للمستخدم."],
    ["تشغيل أو إيقاف «تنبيهات الانقطاع» فوراً.", ["Checkbox", "Switch", "زرّا نعم و لا", "Slider"], 1, "Switch لتشغيل وإيقاف إعداد يطبَّق فوراً. و Checkbox لاختيار عنصر من قائمة أو لقبول شرط قبل الإرسال."],
    ["خيارات إضافية لجهاز معين: إعادة تشغيل، نسخ العنوان، المشاركة.", ["ModalBottomSheet أو قائمة منبثقة", "AlertDialog", "SnackBar", "صفحة كاملة"], 0, "مجموعة إجراءات ثانوية مرتبطة بعنصر: BottomSheet على الهاتف، أو MenuAnchor من زر ⋮."],
    ["زرّان في نافذة: «حفظ» الأهم، و«إلغاء».", ["FilledButton للحفظ و TextButton للإلغاء", "FilledButton للاثنين", "OutlinedButton للاثنين", "زرّان بلونين مختلفين"], 0, "تسلسل الأهمية: زر ممتلئ واحد للإجراء الرئيسي، وزر نصي أو محاط للثانوي. لا تجعل كل الأزرار متساوية في الأهمية البصرية."]
  ];
  var S = { n: 0 }, ok = {};
  Q.forEach(function (q, i) {
    var d = el("div", "fle-case", "<b>" + (i + 1) + ".</b> " + esc(q[0]), host), opts = el("div", "fle-opts", null, d), res = el("div", "fle-res", "", d);
    q[1].forEach(function (o, j) { var b = btn(opts, esc(o), "btn"); b.onclick = function () { [].forEach.call(opts.children, function (x) { x.disabled = true; }); b.classList.add(j === q[2] ? "ok" : "bad"); res.innerHTML = (j === q[2] ? "✓ " : "✗ الأنسب: " + esc(q[1][q[2]]) + ". ") + esc(q[3]); if (j === q[2] && !ok[i]) { ok[i] = 1; S.n++; U.emit("fl_pick", S); } }; });
  });
};

/* ============================================================ F18: responsive */
L.fl_resp = function (host) {
  U.lab(host, "نافذة تكبر وتصغر: كيف يتكيف التخطيط؟");
  el("p", "note", "اسحب المؤشر لتغيير عرض النافذة. فئات العرض هي المعتمدة في Material 3، والتخطيط يتبدل عند حدودها: شريط تنقل سفلي، ثم شريط جانبي، ثم قائمة وتفاصيل جنباً إلى جنب.", host);
  var S = {}, cfg = el("div", "vl-cfg r53-cfg", null, host);
  var l = el("label", "vl-sel", "<span>عرض النافذة</span>", cfg), r = el("input", null, null, l); r.type = "range"; r.min = 320; r.max = 1700; r.value = 390;
  var lab = el("b", null, "", cfg);
  var stage = el("div", "flr-stage", null, host), cd = el("div", "code", "", host); cd.dir = "ltr";
  function cls(w) { return w < 600 ? ["compact", "مضغوط"] : w < 840 ? ["medium", "متوسط"] : w < 1200 ? ["expanded", "موسّع"] : w < 1600 ? ["large", "كبير"] : ["extraLarge", "كبير جداً"]; }
  function draw() {
    var w = +r.value, c = cls(w), sc = Math.min(1, 860 / w);
    lab.innerHTML = w + "dp · <span dir='ltr'>" + c[0] + "</span> (" + c[1] + ")";
    var nav = c[0] === "compact" ? "bar" : (c[0] === "medium" || c[0] === "expanded") ? "rail" : "drawer", two = w >= 840;
    stage.innerHTML = '<div class="flr-win" style="width:' + w * sc + 'px">' + (nav !== "bar" ? '<div class="flr-side ' + nav + '">' + (nav === "rail" ? "⌂<br>📟<br>⚙" : "⌂ الرئيسية<br>📟 الأجهزة<br>⚙ الإعدادات") + "</div>" : "") +
      '<div class="flr-main"><div class="flr-list">📟 pi-01<br>📟 pi-02<br>📟 pi-03</div>' + (two ? '<div class="flr-detail">تفاصيل pi-01<br><small>الحرارة 41° · متصل</small></div>' : "") + "</div>" + (nav === "bar" ? '<div class="flr-bar">⌂ 📟 ⚙</div>' : "") + "</div>";
    cd.innerHTML = hl("LayoutBuilder(\n  builder: (context, constraints) {\n    final w = constraints.maxWidth;\n    if (w < 600) return const CompactLayout();   // NavigationBar, one pane\n    if (w < 840) return const MediumLayout();    // NavigationRail, one pane\n    return const ExpandedLayout();               // rail or drawer + list-detail\n  },\n)");
    S[c[0]] = 1; S.n = Object.keys(S).filter(function (k) { return k !== "n"; }).length; U.emit("fl_resp", S);
  }
  r.oninput = draw; draw();
};

/* ============================================================ F19: curves */
L.fl_curves = function (host) {
  U.lab(host, "منحنيات الحركة Curves");
  el("p", "note", "المنحنى يحدد كيف تتوزع الحركة على مدتها: هل تبدأ بطيئة؟ هل تتجاوز الهدف ثم ترتد؟ اختر منحنى ومدة، ثم شغّل.", host);
  function bez(x1, y1, x2, y2) { return function (t) { var lo = 0, hi = 1, u = t; for (var i = 0; i < 30; i++) { u = (lo + hi) / 2; var x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u; if (x < t) lo = u; else hi = u; } return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u; }; }
  function bounceOut(t) { if (t < 1 / 2.75) return 7.5625 * t * t; if (t < 2 / 2.75) { t -= 1.5 / 2.75; return 7.5625 * t * t + 0.75; } if (t < 2.5 / 2.75) { t -= 2.25 / 2.75; return 7.5625 * t * t + 0.9375; } t -= 2.625 / 2.75; return 7.5625 * t * t + 0.984375; }
  function elasticOut(t) { var p = 0.4, s = p / 4; return Math.pow(2, -10 * t) * Math.sin((t - s) * (Math.PI * 2) / p) + 1; }
  var CV = { linear: function (t) { return t; }, easeIn: bez(0.42, 0, 1, 1), easeOut: bez(0, 0, 0.58, 1), easeInOut: bez(0.42, 0, 0.58, 1), fastOutSlowIn: bez(0.4, 0, 0.2, 1), easeOutBack: bez(0.175, 0.885, 0.32, 1.275), bounceOut: bounceOut, elasticOut: elasticOut };
  var DESC = { linear: "سرعة ثابتة: تبدو آلية وغير طبيعية في الواجهات.", easeIn: "تبدأ بطيئة وتتسارع: مناسبة لعنصر يغادر الشاشة.", easeOut: "تبدأ سريعة وتتباطأ: مناسبة لعنصر يدخل الشاشة.", easeInOut: "بطء في البداية والنهاية: لحركة عنصر من مكان إلى آخر.", fastOutSlowIn: "منحنى Material القياسي: انطلاق سريع وتوقف ناعم.", easeOutBack: "تتجاوز الهدف قليلاً ثم تعود: حيوية خفيفة، لا تكثر منها.", bounceOut: "ارتداد كالكرة: مرح، ونادراً ما يناسب تطبيقات العمل.", elasticOut: "ارتداد مطاطي قوي: للفت الانتباه فقط." };
  var C = { c: "fastOutSlowIn", d: 300 }, S = { seen: {} };
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "Curves.", Object.keys(CV).map(function (k) { return [k, k]; }), C.c, function (v) { C.c = v; plot(); });
  sel(cfg, "المدة", [["150", "150ms"], ["300", "300ms"], ["600", "600ms"], ["1200", "1200ms"]], "300", function (v) { C.d = +v; });
  var go = btn(cfg, "▶ شغّل", "btn primary");
  var grid = el("div", "flv-grid", null, host), cv = el("canvas", "amd-cv", null, grid), track = el("div", "flv-track", '<div class="flv-ball"></div>', grid);
  cv.width = 300; cv.height = 220;
  var info = el("div", "fll-msg", "", host), cd = el("div", "code", "", host); cd.dir = "ltr";
  function plot() {
    var g = cv.getContext("2d"), f = CV[C.c]; g.clearRect(0, 0, 300, 220);
    var X = function (t) { return 20 + t * 260; }, Y = function (v) { return 180 - v * 140; };
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(1), Y(0)); g.moveTo(X(0), Y(1)); g.lineTo(X(1), Y(1)); g.stroke();
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2.5; g.beginPath(); for (var i = 0; i <= 100; i++) { var t = i / 100; if (i) g.lineTo(X(t), Y(f(t))); else g.moveTo(X(t), Y(f(t))); } g.stroke();
    g.fillStyle = "#94a3b8"; g.font = "11px sans-serif"; g.fillText("الزمن ←", 230, 205); g.fillText("القيمة", 4, 30);
    info.innerHTML = "<b dir='ltr'>Curves." + C.c + "</b> · " + DESC[C.c];
    cd.innerHTML = hl("AnimatedContainer(\n  duration: const Duration(milliseconds: " + C.d + "),\n  curve: Curves." + C.c + ",\n  width: expanded ? 240 : 80,\n  color: expanded ? scheme.primary : scheme.secondary,\n)");
  }
  go.onclick = function () {
    var ball = track.firstChild, f = CV[C.c], t0 = performance.now(), d = C.d;
    S.seen[C.c] = 1; S.n = Object.keys(S.seen).length; U.emit("fl_curves", S);
    (function step(now) { var t = Math.min(1, (now - t0) / d); ball.style.insetInlineStart = (f(t) * 82) + "%"; if (t < 1) requestAnimationFrame(step); })(t0);
  };
  plot();
};

/* ============================================================ F20: where does this file go? */
L.fl_arch = function (host) {
  U.lab(host, "رتّب الملفات في هيكلية المشروع");
  el("p", "note", "لكل ملف مكان واحد صحيح في هيكلية «الميزات أولاً مع الطبقات». اختر لكل ملف مجلده، واقرأ السبب.", host);
  var DIRS = [["pres", "features/devices/presentation"], ["dom", "features/devices/domain"], ["data", "features/devices/data"], ["core", "core/…"], ["shared", "shared/widgets"]];
  var FILES = [
    ["devices_screen.dart", "pres", "شاشة: جزء من طبقة العرض، تقرأ الحالة وتعرضها ولا تعرف شيئاً عن الشبكة."],
    ["devices_controller.dart", "pres", "مزوّد Riverpod (ViewModel) يجهّز حالة الشاشة ويستقبل أفعال المستخدم. يعيش مع الشاشة التي يخدمها."],
    ["device.dart|النموذج Device", "dom", "كيان الميزة الأساسي. لا يعتمد على Flutter ولا على شكل JSON، فيعيش في الطبقة الوسطى."],
    ["devices_repository.dart|الواجهة المجردة", "dom", "العقد الذي تعتمد عليه الشاشات: «أعطني الأجهزة». لا يذكر dio ولا قاعدة البيانات."],
    ["devices_repository_impl.dart", "data", "التنفيذ الفعلي للعقد: يجمع بين API والتخزين المحلي ويحوّل الأخطاء."],
    ["devices_api.dart|طلبات dio", "data", "يتحدث مع الخادم مباشرة. هذا الملف وحده يعرف عناوين الـ API."],
    ["device_dto.dart|شكل JSON", "data", "يمثل شكل البيانات كما يرسلها الخادم، ويُحوَّل إلى Device. إن غيّر الخادم اسم حقل، يتغير هذا الملف فقط."],
    ["device_card.dart", "pres", "Widget خاص بميزة الأجهزة يوضع في presentation/widgets. لو استعملته عدة ميزات لانتقل إلى shared."],
    ["empty_state.dart", "shared", "حالة فارغة عامة تستعملها كل الميزات، فمكانها المكونات المشتركة."],
    ["app_router.dart", "core", "التنقل يخص التطبيق كله، لا ميزة واحدة: core/router."],
    ["dio_client.dart", "core", "إعداد عميل الشبكة المشترك (العنوان الأساسي والمهلة والمعترضات) في core/network، وتستعمله طبقات data في كل الميزات."],
    ["app_theme.dart", "core", "الثيم للتطبيق كله: core/theme."]
  ];
  var S = { n: 0 }, ok = {};
  var tbl = el("div", "fla-files", null, host);
  FILES.forEach(function (f, i) {
    var row = el("div", "fle-case", "<code dir=\"ltr\">" + esc(f[0].split("|")[0]) + "</code>" + (f[0].indexOf("|") > 0 ? " <small class=\"muted\">— " + esc(f[0].split("|")[1]) + "</small>" : ""), tbl), opts = el("div", "fla-opts", null, row), res = el("div", "fle-res", "", row);
    DIRS.forEach(function (d) { var b = btn(opts, d[1], "btn"); b.dir = "ltr"; b.onclick = function () {
      [].forEach.call(opts.children, function (x) { x.disabled = true; });
      var good = d[0] === f[1]; b.classList.add(good ? "ok" : "bad");
      res.innerHTML = (good ? "✓ " : "✗ المكان الصحيح: <code dir='ltr'>" + DIRS.filter(function (x) { return x[0] === f[1]; })[0][1] + "</code>. ") + esc(f[2]);
      if (good && !ok[i]) { ok[i] = 1; S.n++; U.emit("fl_arch", S); }
    }; });
  });
};

/* ============================================================ F21: local or app state? */
L.fl_statekind = function (host) {
  U.lab(host, "حالة محلية أم حالة تطبيق؟");
  el("p", "note", "لكل معلومة، قرر: هل تخص Widget واحداً فتكفيها setState، أم تحتاجها عدة شاشات فمكانها إدارة الحالة؟", host);
  var Q = [["هل القائمة المنسدلة مفتوحة الآن؟", 0, "تخص هذا الـ Widget وحده، ولا يهتم بها أحد غيره، وتُنسى حين تُغلق الشاشة."],
    ["المستخدم المسجل الدخول وصلاحياته.", 1, "تحتاجها شاشات كثيرة: الرئيسية والإعدادات والتنقل الذي يمنع الدخول دون تسجيل."],
    ["النص المكتوب الآن في حقل البحث، قبل الضغط على بحث.", 0, "يخص الحقل نفسه. متحكم TextEditingController في State يكفي."],
    ["قائمة الأجهزة القادمة من الخادم.", 1, "تعرضها عدة شاشات، وتحتاج تحميلاً وخطأ وتحديثاً وتخزيناً مؤقتاً: هذا عمل إدارة الحالة."],
    ["التبويب المختار داخل شاشة تفاصيل جهاز واحدة.", 0, "لا يهم خارج الشاشة. حالة محلية."],
    ["الوضع الليلي واللغة اللذان اختارهما المستخدم.", 1, "يؤثران في التطبيق كله ويجب حفظهما: حالة تطبيق."],
    ["تقدّم حركة زر أثناء الضغط عليه.", 0, "تفصيل بصري داخلي بحت."],
    ["عدد التنبيهات غير المقروءة الظاهر في شريط التنقل.", 1, "يُعرض في شريط التنقل ويتغير من شاشة التنبيهات: معلومة مشتركة."]];
  var S = { n: 0 }, ok = {};
  Q.forEach(function (q, i) {
    var d = el("div", "fle-case", "<b>" + (i + 1) + ".</b> " + esc(q[0]), host), opts = el("div", "fla-opts", null, d), res = el("div", "fle-res", "", d);
    ["محلية: setState", "حالة تطبيق: Riverpod"].forEach(function (o, j) { var b = btn(opts, o, "btn"); b.onclick = function () { [].forEach.call(opts.children, function (x) { x.disabled = true; }); var g = j === q[1]; b.classList.add(g ? "ok" : "bad"); res.innerHTML = (g ? "✓ " : "✗ ") + esc(q[2]); if (g && !ok[i]) { ok[i] = 1; S.n++; U.emit("fl_statekind", S); } }; });
  });
};

/* ============================================================ F22: Riverpod graph */
L.fl_riverpod = function (host) {
  U.lab(host, "خريطة المزوّدات: من يُعاد بناؤه عند كل تغيير؟");
  el("p", "note", "أربعة مزوّدات وأربعة Widgets. نفّذ فعلاً وراقب: أي مزوّد يتغير، وأي مزوّد يُعاد حسابه لأنه يعتمد عليه، وأي Widget يُعاد بناؤه لأنه يراقبه بـ ref.watch.", host);
  var C = { headerRead: false }, S = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  chk(cfg, "خطأ شائع: Header يستعمل ref.read بدل ref.watch", false, function (v) { C.headerRead = v; reset(); });
  var g = el("div", "frp-graph", null, host);
  var colP = el("div", "frp-col", "<h5>المزوّدات Providers</h5>", g), colW = el("div", "frp-col", "<h5>الـ Widgets</h5>", g);
  var P = { filter: "filterProvider (Notifier)", devices: "devicesProvider (AsyncNotifier)", visible: "visibleDevicesProvider (Provider مشتق)", unit: "unitProvider (Notifier: °C أو °F)" };
  var W = { bar: ["FilterBar", ["filter"]], header: ["Header: «12 جهازاً»", ["visible"]], list: ["DeviceList", ["visible", "unit"]], settings: ["UnitSwitch", ["unit"]] };
  var pn = {}, wn = {}, counts = {};
  Object.keys(P).forEach(function (k) { pn[k] = el("div", "frp-node", "<span dir='ltr'>" + P[k] + "</span><em class='flt-c'>1</em>", colP); });
  Object.keys(W).forEach(function (k) { wn[k] = el("div", "frp-node", "<span>" + esc(W[k][0]) + "</span><small dir='ltr'>watch: " + W[k][1].join(", ") + "</small><em class='flt-c'>1</em>", colW); });
  var bar = el("div", "seg", null, host), msg = el("div", "fll-msg", "", host);
  var A = [["f", "🔎 غيّر الفلتر إلى «منقطع»"], ["u", "🌡 بدّل الوحدة إلى °F"], ["r", "🔄 حدّث الأجهزة من الخادم"]];
  A.forEach(function (a) { btn(bar, a[1]).onclick = function () { act(a[0]); }; });
  function reset() { Object.keys(P).concat(Object.keys(W)).forEach(function (k) { counts[k] = 1; }); paint([], []); msg.innerHTML = "نفّذ أحد الأفعال."; }
  function paint(ps, ws) {
    Object.keys(pn).forEach(function (k) { pn[k].classList.remove("flash"); pn[k].querySelector(".flt-c").textContent = counts[k]; });
    Object.keys(wn).forEach(function (k) { wn[k].classList.remove("flash"); wn[k].classList.toggle("bug", k === "header" && C.headerRead); wn[k].querySelector(".flt-c").textContent = counts[k]; });
    void g.offsetWidth; ps.forEach(function (k) { pn[k].classList.add("flash"); }); ws.forEach(function (k) { wn[k].classList.add("flash"); });
  }
  function act(a) {
    var ps = a === "f" ? ["filter", "visible"] : a === "u" ? ["unit"] : ["devices", "visible"];
    var ws = Object.keys(W).filter(function (k) { return W[k][1].some(function (p) { return ps.indexOf(p) >= 0; }) && !(k === "header" && C.headerRead); });
    ps.concat(ws).forEach(function (k) { counts[k]++; }); paint(ps, ws);
    var t = { f: "تغيّر filterProvider، فأعاد visibleDevicesProvider حساب نفسه لأنه يراقبه. أُعيد بناء FilterBar و DeviceList و Header فقط. UnitSwitch لم يتأثر.", u: "تغيّر unitProvider وحده: أُعيد بناء UnitSwitch و DeviceList التي تعرض الحرارة. Header والفلتر لم يتأثرا لأنهما لا يراقبان الوحدة.", r: "جلب devicesProvider بيانات جديدة، فأعاد المزوّد المشتق حساب القائمة المفلترة، فأُعيد بناء ما يراقبه." }[a];
    if (C.headerRead && a !== "u") { t += " ⚠ لاحظ أن Header لم يُعد بناؤه رغم أن عدد الأجهزة تغيّر! ref.read يقرأ القيمة مرة واحدة ولا يشترك في التغييرات، فيعرض رقماً قديماً. داخل build استعمل ref.watch دائماً."; S.bug = 1; }
    msg.innerHTML = t; S[a] = 1; U.emit("fl_riverpod", S);
  }
  reset();
};

/* ============================================================ F23: AsyncValue simulator */
L.fl_asyncvalue = function (host) {
  U.lab(host, "AsyncNotifier أمامك: تحميل، بيانات، خطأ، تحديث");
  el("p", "note", "مزوّد يجلب قائمة الأجهزة. اختر كيف سيتصرف الخادم في الطلب القادم، ثم نفّذ الأفعال وراقب قيمة AsyncValue وما تعرضه الشاشة.", host);
  var C = { next: "ok" }, st = { kind: "loading", value: null, error: null, refreshing: false }, S = {}, mounted = true, timer = null, retries = 0;
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "الطلب القادم", [["ok", "ينجح"], ["fail", "يفشل: انقطاع الشبكة"], ["slow", "ينجح بعد 3 ثوانٍ"]], C.next, function (v) { C.next = v; });
  var bar = el("div", "seg", null, host);
  var bR = btn(bar, "🔄 ref.refresh (أعد الجلب الآن وانتظر)"), bI = btn(bar, "♻ ref.invalidate (أعد البناء عند الحاجة)"), bL = btn(bar, "🚪 غادر الشاشة (autoDispose)"), bE = btn(bar, "📲 ادخل الشاشة");
  var grid = el("div", "fla-grid", null, host), stateBox = el("div", "code", "", grid), phone = el("div", "fav-phone", "", grid); stateBox.dir = "ltr";
  var msg = el("div", "fll-msg", "", host);
  function fetch(keep) {
    clearTimeout(timer);
    if (keep && st.value) { st.refreshing = true; } else { st = { kind: "loading", value: null, error: null, refreshing: false }; }
    draw();
    var ms = C.next === "slow" ? 3000 : 900, outcome = C.next;
    timer = setTimeout(function () {
      if (!mounted) return;
      if (outcome === "fail") {
        retries++;
        st = { kind: "error", value: st.value, error: "DioException: connection timeout", refreshing: false };
        msg.innerHTML = "فشل الطلب. لاحظ أن البيانات السابقة" + (st.value ? " ما زالت محفوظة في AsyncError، فيمكنك عرضها مع رسالة الخطأ." : " غير موجودة، فتعرض الشاشة الخطأ وزر إعادة المحاولة.") + " ويعيد Riverpod 3 محاولة المزوّد الفاشل تلقائياً بتأخير متزايد ما لم تعطّل ذلك.";
        S.err = 1;
      } else {
        st = { kind: "data", value: ["pi-01 · 41.5°", "pi-02 · 38.0°", "pi-03 · " + (36 + Math.round(Math.random() * 60) / 10) + "°"], error: null, refreshing: false };
        msg.innerHTML = keep ? "اكتمل التحديث. أثناءه بقيت القائمة القديمة ظاهرة مع مؤشر صغير، لأن Riverpod يحتفظ بالقيمة السابقة أثناء إعادة الجلب." : "وصلت البيانات: AsyncData. في الدخول الأول لا توجد قيمة سابقة، لذلك ظهر مؤشر التحميل الكامل.";
        S.data = 1; if (keep) S.refresh = 1;
      }
      draw(); U.emit("fl_asyncvalue", S);
    }, ms);
  }
  function draw() {
    var v = st.value ? "[" + st.value.map(function (x) { return "'" + x.split(" ·")[0] + "'"; }).join(", ") + "]" : "null";
    var code = st.kind === "loading" ? "AsyncLoading<List<Device>>()" : st.kind === "data" ? "AsyncData<List<Device>>(value: " + v + ")" : "AsyncError<List<Device>>(\n  error: " + st.error + ",\n  value: " + v + ")";
    if (st.refreshing) code = code + "\n// isRefreshing: true · isLoading: true · hasValue: true";
    if (!mounted) code = "// provider disposed: no state, no listeners";
    stateBox.innerHTML = hl(code);
    var ui;
    if (!mounted) ui = '<div class="fav-empty">الشاشة مغلقة</div>';
    else if (st.kind === "loading" && !st.value) ui = '<div class="fav-center"><span class="fav-spin"></span><small>جارٍ التحميل…</small></div>';
    else if (st.kind === "error" && !st.value) ui = '<div class="fav-center">⚠<b>تعذّر جلب الأجهزة</b><small dir="ltr">' + esc(st.error) + '</small><span class="fav-btn">إعادة المحاولة</span></div>';
    else ui = (st.refreshing ? '<div class="fav-bar"></div>' : "") + (st.kind === "error" ? '<div class="fav-banner">⚠ تعذّر التحديث، تُعرض آخر بيانات</div>' : "") + st.value.map(function (x) { return '<div class="fav-row">📟 ' + esc(x) + "</div>"; }).join("");
    phone.innerHTML = '<div class="fav-top">الأجهزة</div>' + ui;
    bE.disabled = mounted; bL.disabled = !mounted; bR.disabled = bI.disabled = !mounted;
  }
  bR.onclick = function () { fetch(true); };
  bI.onclick = function () { fetch(true); msg.innerHTML = "invalidate يعلّم المزوّد قديماً فيُعاد بناؤه عند القراءة التالية، والبيانات السابقة تبقى متاحة أثناء ذلك. الفرق عن refresh أن refresh يعيد البناء فوراً ويعيد القيمة الجديدة لتنتظرها، كما يحتاج RefreshIndicator."; };
  bL.onclick = function () { mounted = false; clearTimeout(timer); st = { kind: "loading", value: null }; draw(); msg.innerHTML = "لا أحد يراقب المزوّد الآن، فتخلص منه autoDispose وحرر ذاكرته. عند العودة سيجلب البيانات من جديد."; S.dispose = 1; U.emit("fl_asyncvalue", S); };
  bE.onclick = function () { mounted = true; fetch(false); };
  fetch(false);
};

/* ============================================================ F24: same feature, five ways */
L.fl_compare = function (host) {
  U.lab(host, "الميزة نفسها بخمس طرق");
  el("p", "note", "عدّاد أجهزة متصلة يزيد وينقص، مكتوب بكل طريقة. قارن طول الكود، وأين يعيش المنطق، وهل يمكن اختباره دون واجهة.", host);
  var IMPL = {
    setState: ["class _CounterState extends State<Counter> {\n  int _online = 0;\n\n  @override\n  Widget build(BuildContext context) => Row(children: [\n        Text('$_online online'),\n        IconButton(onPressed: () => setState(() => _online++), icon: const Icon(Icons.add)),\n      ]);\n}", "الأبسط والأسرع للحالة المحلية. لكن المنطق محبوس داخل الواجهة: لا تشاركه شاشة أخرى، ولا تختبره دون بناء Widget."],
    ValueNotifier: ["final online = ValueNotifier<int>(0);   // create once, dispose when done\n\nValueListenableBuilder<int>(\n  valueListenable: online,\n  builder: (context, value, _) => Text('$value online'),\n);\n\nonline.value++;", "مدمج في Flutter بلا حزم. ممتاز لقيمة واحدة بسيطة. لكن مع قيم كثيرة مترابطة وتحميل وأخطاء يصبح تنظيمه عليك وحدك."],
    Provider: ["class OnlineModel extends ChangeNotifier {\n  int _online = 0;\n  int get online => _online;\n  void add() { _online++; notifyListeners(); }\n}\n\n// ChangeNotifierProvider(create: (_) => OnlineModel(), child: App())\nfinal n = context.watch<OnlineModel>().online;\ncontext.read<OnlineModel>().add();", "كان الحل الموصى به سنوات، وما زال في مشاريع كثيرة. يعتمد على BuildContext للوصول، فلا تصل إلى الحالة خارج الشجرة، ويرمي خطأ وقت التشغيل إن نسيت المزوّد."],
    Riverpod: ["class Online extends Notifier<int> {\n  @override\n  int build() => 0;\n  void add() => state++;\n}\nfinal onlineProvider = NotifierProvider<Online, int>(Online.new);\n\n// in a ConsumerWidget:\nfinal n = ref.watch(onlineProvider);\nref.read(onlineProvider.notifier).add();", "مستقل عن BuildContext، ويكتشف أغلب الأخطاء وقت الترجمة، ويتولى التحميل والخطأ وإعادة المحاولة والتخلص الآلي، والاختبار سهل بالاستبدال overrides. هذا ما نعتمده في القسم."],
    Bloc: ["class OnlineCubit extends Cubit<int> {\n  OnlineCubit() : super(0);\n  void add() => emit(state + 1);\n}\n\n// BlocProvider(create: (_) => OnlineCubit(), child: ...)\nBlocBuilder<OnlineCubit, int>(builder: (context, n) => Text('$n online'));\ncontext.read<OnlineCubit>().add();", "منظم جداً ويفصل الأحداث عن الحالات بوضوح، ومحبوب في الفرق الكبيرة والشركات. الثمن: كود أكثر لكل ميزة، خصوصاً مع Bloc الكامل بالأحداث Events."]
  };
  var tabs = el("div", "seg", null, host), cd = el("div", "code", "", host), note = el("div", "fll-msg", "", host), S = { seen: {} }; cd.dir = "ltr";
  Object.keys(IMPL).forEach(function (k, i) { var b = btn(tabs, k, "btn"); b.dir = "ltr"; b.onclick = function () { [].forEach.call(tabs.children, function (x) { x.classList.remove("primary"); }); b.classList.add("primary"); cd.innerHTML = hl(IMPL[k][0]); note.innerHTML = "<b dir='ltr'>" + k + "</b> · " + IMPL[k][1] + "<br><small>عدد أسطر المثال: " + IMPL[k][0].split("\n").length + "</small>"; S.seen[k] = 1; S.n = Object.keys(S.seen).length; U.emit("fl_compare", S); }; if (!i) b.click(); });
};

/* ============================================================ F25: go_router stack */
L.fl_router = function (host) {
  U.lab(host, "مكدّس التنقل مع go_router");
  el("p", "note", "نفّذ أوامر التنقل وراقب عنوان الصفحة ومكدّس الشاشات. الفرق بين go و push هو أهم ما في هذا الفصل.", host);
  var S = {}, logged = false, stack = ["/"];
  var bar = el("div", "seg", null, host), bar2 = el("div", "seg", null, host);
  var url = el("div", "frt-url", "", host), grid = el("div", "frt-grid", null, host), stk = el("div", "frt-stack", "", grid), msg = el("div", "fll-msg", "", grid);
  var NAMES = { "/": "الرئيسية", "/devices": "الأجهزة", "/devices/pi-07": "تفاصيل pi-07", "/settings": "الإعدادات", "/login": "تسجيل الدخول" };
  function guard(loc) { if (!logged && loc !== "/login") { return "/login?from=" + encodeURIComponent(loc); } return null; }
  function name(loc) { return NAMES[loc.split("?")[0]] || loc; }
  function go(loc, why) { var r = guard(loc); if (r) { stack = [r]; msg.innerHTML = "<bdi dir='ltr'>redirect</bdi>: المستخدم غير مسجل، فحوّله الموجّه إلى <code dir='ltr'>" + r + "</code> وحفظ العنوان المطلوب في from."; S.redirect = 1; } else { stack = loc === "/devices/pi-07" ? ["/", "/devices", loc] : loc === "/devices" ? ["/", "/devices"] : loc === "/settings" ? ["/", "/settings"] : [loc]; msg.innerHTML = why || "context.go يستبدل المكدّس كله بالمسار المطلوب وآبائه المتداخلين. لا يمكن الرجوع إلى ما كان قبله."; } draw(); }
  function push(loc) { var r = guard(loc); if (r) return go(loc); stack.push(loc); msg.innerHTML = "context.push يضع الشاشة فوق المكدّس الحالي، فيعود زر الرجوع إلى الشاشة السابقة بالضبط."; S.push = 1; draw(); }
  btn(bar, "context.go('/devices')").onclick = function () { go("/devices"); S.go = 1; };
  btn(bar, "context.push('/devices/pi-07')").onclick = function () { push("/devices/pi-07"); };
  btn(bar, "context.push('/settings')").onclick = function () { push("/settings"); };
  btn(bar, "context.pop()").onclick = function () { if (stack.length > 1) { stack.pop(); msg.innerHTML = "pop يزيل الشاشة العليا فقط."; } else msg.innerHTML = "لا يوجد ما يُزال: هذه آخر شاشة في المكدّس، و pop هنا يغلق التطبيق على Android."; draw(); };
  btn(bar2, "🔗 رابط عميق: /devices/pi-07").onclick = function () { go("/devices/pi-07", "فُتح التطبيق من رابط مباشر. بفضل المسارات المتداخلة يبني go_router المكدّس كاملاً: الرئيسية ثم الأجهزة ثم التفاصيل، فيعمل زر الرجوع منطقياً."); S.deep = 1; };
  var lb = btn(bar2, "🔐 سجّل الدخول"); lb.onclick = function () { logged = !logged; lb.textContent = logged ? "🔓 سجّل الخروج" : "🔐 سجّل الدخول"; if (logged) { var top = stack[stack.length - 1], m = top.match(/from=([^&]+)/); if (m) { var dest = decodeURIComponent(m[1]); go(dest, "سُجّل الدخول، فقرأ الموجّه from وأعاد المستخدم إلى <code dir='ltr'>" + dest + "</code> التي طلبها أصلاً."); S.back = 1; } else { msg.innerHTML = "سُجّل الدخول."; draw(); } } else go("/", "سُجّل الخروج، فأعاد الموجّه تقييم redirect وحوّل إلى صفحة الدخول."); U.emit("fl_router", S); };
  function draw() {
    url.innerHTML = "<span dir='ltr'>📍 " + esc(stack[stack.length - 1]) + "</span>";
    stk.innerHTML = "<h5>المكدّس (الأعلى هو الظاهر)</h5>" + stack.slice().reverse().map(function (l, i) { return '<div class="frt-card' + (i === 0 ? " top" : "") + '"><b>' + esc(name(l)) + "</b><small dir='ltr'>" + esc(l) + "</small></div>"; }).join("");
    U.emit("fl_router", S);
  }
  go("/devices/pi-07");
};

/* ============================================================ shared: classify */
function classify(key, title, intro, OPTS, Q) {
  return function (host) {
    U.lab(host, title);
    el("p", "note", intro, host);
    var S = { n: 0 }, ok = {};
    Q.forEach(function (q, i) {
      var d = el("div", "fle-case", "<b>" + (i + 1) + ".</b> " + esc(q[0]), host), opts = el("div", "fla-opts", null, d), res = el("div", "fle-res", "", d);
      OPTS.forEach(function (o, j) {
        var b = btn(opts, o, "btn");
        b.onclick = function () {
          [].forEach.call(opts.children, function (x) { x.disabled = true; });
          var g = j === q[1]; b.classList.add(g ? "ok" : "bad");
          if (!g) opts.children[q[1]].classList.add("ok");
          res.innerHTML = (g ? "✓ " : "✗ الصحيح: " + esc(OPTS[q[1]]) + ". ") + esc(q[2]);
          if (!ok[i]) { ok[i] = 1; if (g) S.n++; S.done = Object.keys(ok).length; U.emit(key, S); }
        };
      });
    });
    var rs = btn(el("div", "vl-actions", null, host), "↺ أعد المحاولة");
    rs.onclick = function () { host.innerHTML = ""; L[key](host); };
  };
}

/* ============================================================ F26: JSON parsing */
L.fl_json = function (host) {
  U.lab(host, "ماذا يحدث حين يتغير شكل الاستجابة؟");
  el("p", "note", "النموذج ثابت، والخادم يرسل أشكالاً مختلفة. اختر كل استجابة وراقب: هل تنجح fromJson، أم يتوقف التطبيق بخطأ نوع؟", host);
  var MODEL = "class Device {\n  const Device({required this.id, required this.name, required this.temp, this.note});\n  final String id;\n  final String name;\n  final double temp;\n  final String? note;\n\n  factory Device.fromJson(Map<String, dynamic> j) => Device(\n        id: j['id'] as String,\n        name: j['name'] as String,\n        temp: (j['temp'] as num).toDouble(),\n        note: j['note'] as String?,\n      );\n}";
  var R = [
    ["سليمة", '{"id": "pi-01", "name": "Roof", "temp": 41.5}', 1, "Device(id: pi-01, name: Roof, temp: 41.5, note: null)", "الحقول كلها بأنواعها الصحيحة، و note غير موجود فأصبح null لأنه اختياري."],
    ["رقم صحيح بدل عشري", '{"id": "pi-02", "name": "Gate", "temp": 38}', 1, "Device(id: pi-02, name: Gate, temp: 38.0, note: null)", "38 تصل int لا double. لو كتبنا as double لانهار التطبيق، لكن (as num).toDouble() تقبل الاثنين. هذه أشهر مشكلة في تحويل JSON."],
    ["حقل إضافي", '{"id": "pi-03", "name": "Lab", "temp": 39.1, "fw": "2.4"}', 1, "Device(id: pi-03, name: Lab, temp: 39.1, note: null)", "الحقول الزائدة تُتجاهل. إضافة الخادم حقلاً جديداً لا تكسر التطبيق."],
    ["حقل إلزامي مفقود", '{"id": "pi-04", "temp": 40.0}', 0, "TypeError: type 'Null' is not a subtype of type 'String' in type cast", "name مفقود فقيمته null، و as String ترفض null. المستودع يجب أن يلتقط هذا ويحوّله إلى خطأ مفهوم، لا أن ينهار التطبيق."],
    ["نوع خاطئ", '{"id": "pi-05", "name": "Tower", "temp": "41.2"}', 0, "TypeError: type 'String' is not a subtype of type 'num' in type cast", "الخادم أرسل الرقم نصاً. لا تخمّن بصمت: سجّل الخطأ واعرض رسالة، وأبلغ فريق الخادم."],
    ["قيمة null لحقل اختياري", '{"id": "pi-06", "name": "Yard", "temp": 37.0, "note": null}', 1, "Device(id: pi-06, name: Yard, temp: 37.0, note: null)", "note من نوع String? فيقبل null. قرار أي الحقول اختياري يأتي من عقد الـ API لا من التخمين."]
  ];
  var S = { seen: {}, n: 0 };
  var bar = el("div", "fla-opts", null, host);
  var g = el("div", "flj-grid", null, host);
  var left = el("div", null, null, g), right = el("div", null, null, g);
  el("p", "codecap", "الاستجابة القادمة من الخادم", left);
  var js = el("div", "code", null, left); js.dir = "ltr";
  el("p", "codecap", "النتيجة", left);
  var out = el("div", "flj-out", "", left); out.dir = "ltr";
  var why = el("p", "flj-why", "", left);
  el("p", "codecap", "النموذج: lib/features/devices/data/device_dto.dart", right);
  var md = el("div", "code", null, right); md.dir = "ltr"; md.innerHTML = "<code>" + hl(MODEL) + "</code>";
  R.forEach(function (r, i) {
    var b = btn(bar, r[0], "btn");
    b.onclick = function () {
      [].forEach.call(bar.children, function (x) { x.classList.remove("primary"); }); b.classList.add("primary");
      js.innerHTML = "<code>" + esc(r[1]) + "</code>";
      out.className = "flj-out " + (r[2] ? "ok" : "bad"); out.textContent = (r[2] ? "✓ " : "✗ ") + r[3];
      why.textContent = r[4];
      S.seen[i] = 1; S.n = Object.keys(S.seen).length; if (!r[2]) S.crash = 1; U.emit("fl_json", S);
    };
    if (!i) b.click();
  });
};

/* ============================================================ F27: error mapping */
L.fl_result = function (host) {
  U.lab(host, "من استثناء تقني إلى رسالة يفهمها المستخدم");
  el("p", "note", "كل سيناريو يمر بثلاث محطات: ما يرميه dio، ثم ما يعيده المستودع كنوع Failure مختوم، ثم ما تعرضه الشاشة. لاحظ أن الشاشة لا ترى dio أبداً.", host);
  var SC = [
    ["نجاح", "200 OK", "Success(List<Device>[12])", "تُعرض القائمة.", 1],
    ["انتهت المهلة", "DioException.connectionTimeout", "Failure: NetworkFailure.timeout", "الخادم لا يستجيب. تحقق من اتصالك ثم أعد المحاولة.", 0],
    ["لا يوجد اتصال", "DioException.connectionError (SocketException)", "Failure: NetworkFailure.offline", "لا يوجد اتصال بالإنترنت. تُعرض آخر بيانات محفوظة.", 0],
    ["401 غير مصرح", "DioException.badResponse (401)", "Failure: AuthFailure.expired", "انتهت جلستك. سجّل الدخول من جديد. (والموجّه يحوّل إلى /login)", 0],
    ["404 غير موجود", "DioException.badResponse (404)", "Failure: NotFoundFailure", "هذا الجهاز لم يعد موجوداً.", 0],
    ["500 خطأ في الخادم", "DioException.badResponse (500)", "Failure: ServerFailure(500)", "حدث خطأ في الخادم. نعمل على إصلاحه، حاول لاحقاً.", 0],
    ["استجابة مشوهة", "TypeError في fromJson", "Failure: ParseFailure", "تعذّر قراءة البيانات. أُرسل تقرير بالمشكلة.", 0]
  ];
  var S = { seen: {}, n: 0 };
  var bar = el("div", "fla-opts", null, host);
  var flow = el("div", "flq-flow", null, host);
  function box(t) { var b = el("div", "flq-box", "<small>" + t + "</small><div></div>", flow); return b.lastChild; }
  var a = box("1. ما يحدث في data (dio)"); el("div", "flq-arr", "←", flow);
  var b2 = box("2. ما يعيده المستودع: Result"); el("div", "flq-arr", "←", flow);
  var c = box("3. ما يراه المستخدم");
  a.dir = b2.dir = "ltr";
  SC.forEach(function (sc, i) {
    var b = btn(bar, sc[0], "btn");
    b.onclick = function () {
      [].forEach.call(bar.children, function (x) { x.classList.remove("primary"); }); b.classList.add("primary");
      a.textContent = sc[1]; b2.textContent = sc[2]; c.textContent = sc[3];
      flow.className = "flq-flow " + (sc[4] ? "ok" : "bad");
      S.seen[i] = 1; S.n = Object.keys(S.seen).length; U.emit("fl_result", S);
    };
    if (!i) b.click();
  });
};

/* ============================================================ F28: storage pick */
L.fl_storagepick = classify("fl_storagepick", "أين تحفظ كل معلومة؟",
  "أربعة خيارات للتخزين المحلي، ولكل منها استعماله. اختر الأنسب لكل معلومة واقرأ السبب.",
  ["shared_preferences", "flutter_secure_storage", "drift (SQLite)", "ملف"],
  [["اختيار المستخدم للوضع الليلي واللغة.", 0, "قيم بسيطة صغيرة غير سرية: مفتاح وقيمة. هذا عمل shared_preferences."],
   ["رمز الدخول Access token ورمز التحديث Refresh token.", 1, "معلومات سرية: تُحفظ في Keychain على iOS ومشفرة بـ Keystore على Android. لا تضعها أبداً في shared_preferences."],
   ["آلاف القراءات من الأجهزة مع بحث وفرز وتصفية حسب التاريخ.", 2, "بيانات منظمة كثيرة تحتاج استعلامات: قاعدة بيانات SQLite عبر drift."],
   ["صورة التقطها المستخدم قبل رفعها.", 3, "بيانات ثنائية كبيرة: تُحفظ ملفاً في مجلد التطبيق، ويُحفظ مسارها فقط في قاعدة البيانات."],
   ["هل شاهد المستخدم شاشات الترحيب؟", 0, "قيمة منطقية واحدة: shared_preferences."],
   ["قائمة الأجهزة المخزنة لعرضها دون اتصال، مع تحديثها حين تتغير.", 2, "تحتاج استعلامات وتحديثات ومراقبة تغييرات، و drift تعطي Stream يتحدث تلقائياً."],
   ["رمز PIN محلي لقفل التطبيق.", 1, "سري: secure storage، والأفضل حفظ بصمته Hash لا الرمز نفسه."],
   ["ملف سجل Log للتشخيص يكبر مع الوقت.", 3, "نص متزايد يُكتب بالإضافة: ملف عادي."]]);

/* ============================================================ F29: offline outbox */
L.fl_sync = function (host) {
  U.lab(host, "صندوق الصادر: تعديلات دون اتصال تُزامن لاحقاً");
  el("p", "note", "التطبيق يقرأ ويكتب في قاعدة البيانات المحلية دائماً، فلا ينتظر الشبكة. كل تعديل يُسجل أيضاً في صندوق الصادر Outbox، ويُرسل إلى الخادم حين يعود الاتصال.", host);
  var S = {}, online = true, n = 0, outbox = [], dev = [["pi-01", "Roof"], ["pi-02", "Gate"], ["pi-03", "Lab"]], server = dev.map(function (d) { return d.slice(); });
  var bar = el("div", "fla-opts", null, host);
  var bNet = btn(bar, "📶 متصل", "btn"), bEdit = btn(bar, "✏️ أعد تسمية جهاز", "btn"), bSync = btn(bar, "🔁 زامن الآن", "btn"), bConf = btn(bar, "⚔ تعديل متزامن من جهاز آخر", "btn");
  var g = el("div", "fls-grid", null, host);
  var cL = el("div", "fls-col", "<h5>قاعدة البيانات المحلية (drift)</h5><div></div>", g).lastChild;
  var cO = el("div", "fls-col", "<h5>صندوق الصادر Outbox</h5><div></div>", g).lastChild;
  var cS = el("div", "fls-col", "<h5>الخادم</h5><div></div>", g).lastChild;
  var msg = el("p", "flj-why", "عدّل وأنت متصل، ثم اقطع الاتصال وعدّل مرة أخرى.", host);
  function rows(a) { return a.map(function (d) { return '<div class="fls-row" dir="ltr">' + esc(d[0]) + " · " + esc(d[1]) + "</div>"; }).join(""); }
  function draw() {
    cL.innerHTML = rows(dev); cS.innerHTML = rows(server);
    cO.innerHTML = outbox.length ? outbox.map(function (o) { return '<div class="fls-row q" dir="ltr">rename ' + esc(o.id) + " → " + esc(o.name) + "</div>"; }).join("") : '<span class="fla-empty">فارغ</span>';
    bNet.textContent = online ? "📶 متصل" : "✈ غير متصل"; bNet.classList.toggle("bad", !online);
  }
  function flush(auto) {
    if (!online) { msg.textContent = "لا اتصال: تبقى التعديلات في الصندوق، والتطبيق يعمل طبيعياً من البيانات المحلية."; return; }
    if (!outbox.length) { msg.textContent = "لا شيء للمزامنة."; return; }
    var conflicts = 0;
    outbox.forEach(function (o) { var sv = server.filter(function (d) { return d[0] === o.id; })[0]; if (sv[1] !== o.base) conflicts++; sv[1] = o.name; });
    var k = outbox.length; outbox = []; S.synced = 1;
    msg.textContent = (auto ? "عاد الاتصال، فأرسل التطبيق تلقائياً " : "أُرسل ") + k + " تعديلاً بالترتيب، وفُرّغ الصندوق." + (conflicts ? " تنبيه: الجهاز عُدّل على الخادم بعد آخر مزامنة، فطبقنا سياسة «آخر كتابة تفوز». في تطبيق حقيقي قد تحتاج دمجاً أو سؤال المستخدم." : "");
    if (conflicts) S.conflict = 1;
    draw(); U.emit("fl_sync", S);
  }
  bNet.onclick = function () { online = !online; draw(); if (online) flush(true); else msg.textContent = "انقطع الاتصال. جرّب التعديل الآن."; };
  bEdit.onclick = function () {
    var d = dev[n % 3]; n++; var base = d[1]; d[1] = d[1].replace(/ v\d+$/, "") + " v" + n;
    outbox.push({ id: d[0], name: d[1], base: server.filter(function (x) { return x[0] === d[0]; })[0][1] });
    if (!online) { S.queued = 1; msg.textContent = "حُفظ التعديل محلياً فوراً وظهر للمستخدم، وأُضيف إلى الصندوق ينتظر الاتصال."; draw(); U.emit("fl_sync", S); }
    else { draw(); flush(false); }
  };
  bSync.onclick = function () { flush(false); };
  bConf.onclick = function () { server[0][1] = "Roof (edited elsewhere)"; msg.textContent = "عدّل شخص آخر pi-01 على الخادم. اقطع الاتصال، وعدّل pi-01، ثم أعد الاتصال وشاهد التعارض."; n = 0; draw(); };
  draw();
};

/* ============================================================ F30: RTL + Arabic plurals */
L.fl_rtl = function (host) {
  U.lab(host, "الاتجاه والجمع في العربية");
  el("p", "note", "بدّل اللغة وراقب البطاقة. ثم فعّل الخطأ الشائع: حشوة ثابتة من اليسار بدل الحشوة الاتجاهية. وفي الأسفل حرّك العدد وشاهد صيغ الجمع العربية الست.", host);
  var C = { ar: true, bad: false }, S = { cats: {} };
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  var bL = btn(cfg, "🌐 العربية", "btn");
  chk(cfg, "خطأ شائع: EdgeInsets.only(left: 48) بدل EdgeInsetsDirectional.only(start: 48)", false, function (v) { C.bad = v; draw(); if (v) S.bad = 1; U.emit("fl_rtl", S); });
  var ph = el("div", "flr-phone", null, host);
  var code = el("div", "code", null, host); code.dir = "ltr";
  var note = el("p", "flj-why", "", host);
  function draw() {
    ph.dir = C.ar ? "rtl" : "ltr";
    var pad = C.bad ? "padding-left:48px;padding-right:12px" : "padding-inline-start:48px;padding-inline-end:12px";
    ph.innerHTML = '<div class="flr-card" style="' + pad + '"><span class="flr-ic">📡</span><b>' + (C.ar ? "جهاز السطح" : "Roof device") + "</b><small>" + (C.ar ? "متصل · 41.5°" : "Online · 41.5°") + '</small><span class="flr-chev">' + (C.ar ? "‹" : "›") + "</span></div>";
    bL.textContent = C.ar ? "🌐 العربية (RTL)" : "🌐 English (LTR)";
    code.innerHTML = "<code>" + hl(C.bad ? "padding: const EdgeInsets.only(left: 48),      // fixed side" : "padding: const EdgeInsetsDirectional.only(start: 48),   // follows text direction") + "</code>";
    note.textContent = C.bad ? (C.ar ? "في العربية بقيت المسافة على اليسار، بينما الأيقونة انتقلت إلى اليمين: النص يلتصق بالأيقونة والمسافة الفارغة في الجهة الخطأ." : "في الإنجليزية يبدو كل شيء صحيحاً، ولهذا لا يُكتشف هذا الخطأ إلا عند تجربة العربية.") : "start تعني اليسار في الإنجليزية واليمين في العربية، فتنقلب الحشوة مع الاتجاه تلقائياً.";
  }
  bL.onclick = function () { C.ar = !C.ar; S.flip = 1; draw(); U.emit("fl_rtl", S); };
  draw();
  el("h4", null, "صيغ الجمع العربية في ARB", host);
  var row = el("div", "vl-cfg", null, host);
  var rng = el("input", null, null, row); rng.type = "range"; rng.min = 0; rng.max = 105; rng.value = 3;
  var outP = el("div", "flr-plural", "", host);
  var arb = el("div", "code", null, host); arb.dir = "ltr";
  arb.innerHTML = "<code>" + esc('// app_ar.arb — split across lines here only for reading\n"devicesCount": "{count, plural,\n  =0{لا أجهزة}\n  =1{جهاز واحد}\n  =2{جهازان}\n  few{{count} أجهزة}\n  many{{count} جهازاً}\n  other{{count} جهاز}}"') + "</code>";
  function cat(n) { var m = n % 100; return n === 0 ? "zero" : n === 1 ? "one" : n === 2 ? "two" : (m >= 3 && m <= 10) ? "few" : (m >= 11 && m <= 99) ? "many" : "other"; }
  function txt(n, c) { return c === "zero" ? "لا أجهزة" : c === "one" ? "جهاز واحد" : c === "two" ? "جهازان" : c === "few" ? n + " أجهزة" : c === "many" ? n + " جهازاً" : n + " جهاز"; }
  rng.oninput = function () { var n = +rng.value, c = cat(n); outP.innerHTML = esc(txt(n, c)) + ' <small class="muted">· <bdi dir="ltr">count = ' + n + ' → ' + c + "</bdi></small>"; S.cats[c] = 1; S.plural = Object.keys(S.cats).length; U.emit("fl_rtl", S); };
  rng.oninput();
};

/* ============================================================ F31: permissions */
L.fl_perm = function (host) {
  U.lab(host, "رحلة إذن الكاميرا");
  el("p", "note", "الإذن ليس «نعم أو لا». تتبّع الحالات كما يعيدها permission_handler، وقرر ماذا يجب أن يعرض التطبيق في كل منها. جرّب الرفض مرتين.", host);
  var S = {}, st = "denied", denies = 0;
  var g = el("div", "fls-grid two", null, host);
  var ph = el("div", "fav-phone", null, g), side = el("div", null, null, g);
  var stv = el("div", "frt-url", "", side);
  var acts = el("div", "fla-opts", null, side);
  var why = el("p", "flj-why", "", side);
  function screen(title, body, btns) {
    ph.innerHTML = '<div class="fav-top">' + title + '</div><div class="fav-center">' + body + "</div>";
    acts.innerHTML = ""; btns.forEach(function (b) { var x = btn(acts, b[0], "btn"); x.onclick = b[1]; });
  }
  function dialog() {
    screen("نافذة النظام", "<b>السماح للتطبيق باستعمال الكاميرا؟</b><small>هذه نافذة نظام التشغيل، لا يمكن تخصيص شكلها.</small>", [
      ["سماح", function () { st = "granted"; S.granted = 1; draw(); }],
      ["عدم السماح", function () { denies++; st = denies >= 2 ? "permanentlyDenied" : "denied"; draw(); }]]);
    why.textContent = "تظهر عند استدعاء Permission.camera.request(). على Android، بعد رفضين متتاليين لا تظهر النافذة مجدداً.";
  }
  function draw() {
    stv.textContent = "await Permission.camera.status  →  PermissionStatus." + st;
    if (st === "denied") screen("مسح رمز الجهاز", "<b>📷 نحتاج الكاميرا لمسح رمز QR على الجهاز.</b><small>اشرح الفائدة قبل الطلب، فهذا يرفع نسبة الموافقة.</small>", [["اسمح بالكاميرا", dialog]]);
    if (st === "granted") screen("مسح رمز الجهاز", "<b>✓ الكاميرا تعمل</b><small>[معاينة الكاميرا]</small>", [["ابدأ من جديد", function () { st = "denied"; denies = 0; draw(); }]]);
    if (st === "permanentlyDenied") { screen("مسح رمز الجهاز", "<b>الكاميرا مرفوضة</b><small>لا يمكن طلبها من التطبيق بعد الآن. وجّه المستخدم إلى الإعدادات، ووفّر بديلاً: إدخال الرمز يدوياً.</small>", [["افتح الإعدادات openAppSettings()", function () { S.perm = 1; st = "granted"; S.granted = 1; draw(); why.textContent = "فعّل المستخدم الإذن من إعدادات النظام ثم عاد. أعد فحص الحالة عند عودة التطبيق إلى الواجهة، عبر AppLifecycleListener."; U.emit("fl_perm", S); }], ["أدخل الرمز يدوياً", function () { why.textContent = "البديل اليدوي يمنع أن يصبح الرفض طريقاً مسدوداً."; }]]); }
    if (st !== "permanentlyDenied") why.textContent = st === "denied" ? (denies ? "رفض المستخدم مرة. ما زال يمكن الطلب مجدداً، لكن اشرح السبب بوضوح أكبر." : "الحالة الابتدائية: لم يُطلب الإذن بعد.") : "منح المستخدم الإذن.";
    else if (!S.perm) why.textContent = "رُفض نهائياً: request() تعيد الرفض فوراً دون نافذة.";
    U.emit("fl_perm", S);
  }
  draw();
};

/* ============================================================ F32: native pick */
L.fl_nativepick = classify("fl_nativepick", "كيف تصل إلى الكود الأصلي؟",
  "أربع طرق للوصول إلى قدرات خارج Dart. اختر الأنسب لكل حالة.",
  ["إضافة Plugin جاهزة", "MethodChannel", "Pigeon", "FFI"],
  [["التقاط صورة بالكاميرا أو اختيارها من المعرض.", 0, "حاجة شائعة جداً لها إضافة رسمية مختبرة هي image_picker. لا تكتب كوداً أصلياً لما هو موجود."],
   ["استدعاء واحد بسيط لقراءة رقم إصدار نظام خاص من SDK داخلي للشركة.", 1, "استدعاء واحد صغير: MethodChannel يكفي دون أدوات إضافية."],
   ["SDK أصلي لجهاز مراقبة فيه عشرون دالة وأنواع بيانات مركبة على Android و iOS.", 2, "واجهة كبيرة: Pigeon يولّد كود Dart و Kotlin و Swift الآمن من ملف تعريف واحد، فلا أسماء دوال نصية ولا تحويلات يدوية."],
   ["مكتبة C لمعالجة إشارات سريعة تُستدعى آلاف المرات في الثانية.", 3, "FFI يستدعي دوال C مباشرة وبشكل متزامن، دون رسائل بين طبقتين، فهو الأسرع. ومع build hooks تُبنى المكتبة وتُرفق تلقائياً."],
   ["الإشعارات المحلية المجدولة.", 0, "flutter_local_notifications إضافة ناضجة. ابحث في pub.dev أولاً دائماً."],
   ["استعمال مكتبة Rust موجودة لضغط البيانات.", 3, "Rust تُصدّر واجهة C، فتستدعيها بـ FFI."]]);

/* ============================================================ F33: test kinds */
L.fl_testkind = classify("fl_testkind", "أي نوع اختبار يناسب؟",
  "ثلاثة مستويات للاختبار في Flutter. اختر المستوى المناسب لكل ما نريد التحقق منه.",
  ["Unit", "Widget", "Integration"],
  [["دالة تحويل درجة الحرارة من مئوي إلى فهرنهايت.", 0, "منطق خالص لا واجهة فيه: اختبار وحدة، يعمل في أجزاء من الثانية."],
   ["أن شاشة الأجهزة تعرض رسالة «لا توجد أجهزة» حين تكون القائمة فارغة.", 1, "Widget واحد أو شاشة مع مستودع وهمي: testWidgets يبنيها في بيئة اختبار دون جهاز."],
   ["رحلة كاملة: تسجيل الدخول ثم فتح جهاز ثم إعادة تسميته على جهاز حقيقي.", 2, "تدفق كامل عبر عدة شاشات على محاكٍ أو جهاز: اختبار تكامل."],
   ["أن DevicesController يحوّل خطأ المستودع إلى AsyncError.", 0, "منطق المزوّد مع ProviderContainer.test: اختبار وحدة."],
   ["أن زر الحفظ يُعطَّل حين يكون حقل الاسم فارغاً.", 1, "تفاعل مع واجهة: تكتب في الحقل بـ tester.enterText وتتحقق من حالة الزر."],
   ["أن طلب إذن الكاميرا يعمل فعلاً على Android 16.", 2, "يتطلب نظام تشغيل حقيقياً: اختبار تكامل على جهاز أو محاكٍ."]]);

/* ============================================================ F34: jank */
L.fl_jank = function (host) {
  U.lab(host, "ميزانية الإطار: 16 ملي ثانية");
  el("p", "note", "عند 60 إطاراً في الثانية لكل إطار نحو 16.7 ملي ثانية. كل عمود إطار، والأحمر تجاوز الميزانية فيشعر المستخدم بالتقطع Jank. أصلح المشاكل الأربع واحدة واحدة.", host);
  var F = [["parse", "تحويل JSON ضخم داخل build", "Isolate.run لتحويل JSON في خيط منفصل", 22, "التحويل الثقيل يحجز الخيط الرئيسي الذي يرسم الواجهة. Isolate.run ينقله إلى خيط آخر."],
           ["list", "ListView(children: 2000 عنصر)", "ListView.builder يبني الظاهر فقط", 9, "بناء ألفي عنصر دفعة واحدة مكلف. builder يبني ما يظهر على الشاشة فقط."],
           ["img", "صور 4000×3000 تُعرض بحجم 64×64", "cacheWidth: 128 لفك الصورة بحجمها المعروض", 6, "فك صورة كاملة الدقة لعرضها صغيرة يستهلك الوقت والذاكرة."],
           ["rebuild", "setState في أعلى الشاشة لكل حرف في البحث", "حالة البحث في Widget صغير + const للباقي", 5, "إعادة بناء الشاشة كلها مع كل حرف. حصر الحالة في أصغر Widget يقلل العمل."]];
  var C = {}, S = {};
  var cfg = el("div", "fla-opts col", null, host);
  var chart = el("div", "flb-chart", null, host);
  var info = el("p", "flj-why", "", host);
  F.forEach(function (f) { var b = btn(cfg, "✗ " + f[1], "btn bad"); b.onclick = function () { C[f[0]] = !C[f[0]]; b.className = "btn " + (C[f[0]] ? "ok" : "bad"); b.textContent = (C[f[0]] ? "✓ " + f[2] : "✗ " + f[1]); info.textContent = f[4]; draw(); }; });
  function draw() {
    var base = 6, h = "", bad = 0;
    for (var i = 0; i < 40; i++) {
      var t = base + (i % 7) * 0.4;
      F.forEach(function (f, k) { if (!C[f[0]]) { if (f[0] === "parse" && i % 10 === 3) t += f[3]; else if (f[0] !== "parse") t += f[3] * (0.6 + ((i * (k + 3)) % 5) / 10); } });
      if (t > 16.7) bad++;
      h += '<i class="' + (t > 16.7 ? "over" : "") + '" style="height:' + Math.min(100, t * 2.4) + '%" title="' + t.toFixed(1) + ' ms"></i>';
    }
    chart.innerHTML = '<span class="flb-line"><small dir="ltr">16.7 ms</small></span>' + h;
    S.bad = bad; S.fix = bad === 0 ? 1 : 0; U.emit("fl_jank", S);
    if (!bad) info.textContent = "كل الإطارات داخل الميزانية. هكذا يبدو التطبيق السلس في DevTools: أعمدة خضراء تحت الخط.";
  }
  draw(); info.textContent = "ابدأ بأي مشكلة. القياس الحقيقي يكون في وضع profile على جهاز فعلي، لا في وضع debug.";
};

/* ============================================================ F35: flavors */
L.fl_flavor = function (host) {
  U.lab(host, "نسخة واحدة من الكود، ثلاث بيئات");
  el("p", "note", "اختر البيئة وراقب ما يتغير: الأمر، واسم التطبيق، والمعرّف، وعنوان الـ API، ومستوى السجلات. الكود نفسه لم يتغير.", host);
  var E = { dev: ["Devices DEV", "com.company.devices.dev", "https://dev-api.company.com", "verbose", "#f59e0b", "DEV"], staging: ["Devices STG", "com.company.devices.stg", "https://staging-api.company.com", "info", "#3b82f6", "STG"], prod: ["Devices", "com.company.devices", "https://api.company.com", "errors only", "", ""] };
  var S = { seen: {}, n: 0 };
  var bar = el("div", "fla-opts", null, host);
  var g = el("div", "fls-grid two", null, host);
  var ic = el("div", "flv-icon", null, g), tb = el("div", null, null, g);
  var cmd = el("div", "code", null, host); cmd.dir = "ltr";
  Object.keys(E).forEach(function (k, i) {
    var b = btn(bar, k, "btn"); b.dir = "ltr";
    b.onclick = function () {
      [].forEach.call(bar.children, function (x) { x.classList.remove("primary"); }); b.classList.add("primary");
      var e = E[k];
      ic.innerHTML = '<div class="flv-app">📡' + (e[5] ? '<span style="background:' + e[4] + '">' + e[5] + "</span>" : "") + "</div><small>" + e[0] + "</small>";
      tb.innerHTML = '<table class="tbl"><tr><th>اسم التطبيق</th><td dir="ltr">' + e[0] + '</td></tr><tr><th>المعرّف applicationId</th><td dir="ltr">' + e[1] + '</td></tr><tr><th>عنوان الـ API</th><td dir="ltr">' + e[2] + '</td></tr><tr><th>السجلات</th><td dir="ltr">' + e[3] + "</td></tr></table>";
      cmd.innerHTML = "<code>" + esc("flutter run --flavor " + k + " --dart-define-from-file=config/" + k + ".json") + "</code>";
      S.seen[k] = 1; S.n = Object.keys(S.seen).length; U.emit("fl_flavor", S);
    };
    if (!i) b.click();
  });
};

/* ============================================================ F36: release order */
L.fl_release = function (host) {
  U.lab(host, "رتّب خطوات النشر على Google Play");
  el("p", "note", "اضغط الخطوات بالترتيب الصحيح. الخطأ يعيدك إلى البداية مع شرح.", host);
  var ST = [["إنشاء مفتاح الرفع Upload key بـ keytool وحفظه في مكان آمن", "المفتاح أولاً، لأن كل ما بعده يُوقَّع به."],
            ["ربط المفتاح بالمشروع عبر key.properties و signingConfigs في Gradle", "لا يمكن بناء نسخة موقعة قبل أن يعرف Gradle المفتاح."],
            ["رفع رقم الإصدار version: 1.2.0+12 في pubspec.yaml", "كل رفع يحتاج رقم بناء أكبر من السابق، وإلا رفضه المتجر."],
            ["flutter build appbundle --obfuscate --split-debug-info=build/symbols", "يبني ملف AAB الموقّع. والتعتيم يصعّب الهندسة العكسية، ورموز التشخيص تُحفظ لفك تقارير الأعطال."],
            ["رفع AAB إلى مسار الاختبار الداخلي Internal testing", "جرّبه مع فريقك قبل أي مستخدم حقيقي."],
            ["الترقية إلى الإنتاج بنشر تدريجي Staged rollout", "انشر لنسبة صغيرة أولاً، وراقب الأعطال، ثم وسّع."]];
  var order = ST.map(function (_, i) { return i; }).sort(function (a, b) { return ((a * 7 + 3) % 6) - ((b * 7 + 3) % 6); });
  var S = {}, next = 0;
  var list = el("div", "fla-opts col", null, host), done = el("ol", "stp", null, host), msg = el("p", "flj-why", "", host);
  function reset() { next = 0; done.innerHTML = ""; [].forEach.call(list.children, function (b) { b.disabled = false; b.className = "btn"; }); }
  order.forEach(function (i) {
    var b = btn(list, ST[i][0], "btn");
    b.onclick = function () {
      if (i === next) { b.disabled = true; b.className = "btn ok"; el("li", null, "<b>" + esc(ST[i][0]) + "</b><p>" + esc(ST[i][1]) + "</p>", done); next++; msg.textContent = next === ST.length ? "🎉 ترتيب صحيح كامل. هذه هي الرحلة نفسها في كل إصدار." : "صحيح. ما الخطوة التالية؟"; if (next === ST.length) { S.done = 1; U.emit("fl_release", S); } }
      else { msg.textContent = "ليست هذه الخطوة التالية. تلميح: " + ST[next][1]; b.classList.add("bad"); setTimeout(reset, 900); }
    };
  });
};

/* ============================================================ F37: CI pipeline */
L.fl_pipeline = function (host) {
  U.lab(host, "خط التكامل المستمر: كل دفع يُفحص آلياً");
  el("p", "note", "عند كل Push أو Pull request يشغّل GitHub Actions هذه المراحل بالترتيب. أدخل خطأ وشغّل الخط وشاهد أين يتوقف، ولماذا يحمي ذلك الفرع الرئيسي.", host);
  var C = { fmt: false, an: false, test: false }, S = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  chk(cfg, "كود غير منسق", false, function (v) { C.fmt = v; });
  chk(cfg, "تحذير من المحلل (متغير غير مستعمل)", false, function (v) { C.an = v; });
  chk(cfg, "اختبار فاشل", false, function (v) { C.test = v; });
  var run = btn(el("div", "vl-actions", null, host), "▶ شغّل الخط", "btn primary");
  var P = [["checkout", "actions/checkout"], ["setup", "subosito/flutter-action (stable)"], ["deps", "flutter pub get"], ["format", "dart format --output=none --set-exit-if-changed ."], ["analyze", "flutter analyze"], ["test", "flutter test --coverage"], ["build", "flutter build appbundle"]];
  var pl = el("div", "flp-pipe", null, host), msg = el("p", "flj-why", "", host);
  P.forEach(function (p) { el("div", "flp-st", "<b dir='ltr'>" + p[0] + "</b><code dir='ltr'>" + esc(p[1]) + "</code>", pl); });
  run.onclick = function () {
    var fail = C.fmt ? 3 : C.an ? 4 : C.test ? 5 : -1, i = 0;
    [].forEach.call(pl.children, function (x) { x.className = "flp-st"; });
    run.disabled = true; msg.textContent = "يعمل…";
    (function step() {
      if (i >= P.length) { run.disabled = false; S.ok = 1; msg.textContent = "✓ نجحت كل المراحل: يمكن دمج الطلب، وملف AAB جاهز كـ Artifact."; U.emit("fl_pipeline", S); return; }
      var x = pl.children[i]; x.className = "flp-st run";
      setTimeout(function () {
        if (i === fail) { x.className = "flp-st bad"; run.disabled = false; S.fail = 1; msg.textContent = "✗ توقف الخط عند " + P[i][0] + ". المراحل التالية لم تعمل، والطلب لا يُدمج حتى يُصلح. " + (i === 3 ? "شغّل dart format . محلياً قبل الدفع." : i === 4 ? "احذف المتغير أو استعمله. المحلل يلتقط الأخطاء قبل أن تصل إلى المستخدم." : "اختبار فاشل يعني سلوكاً تغيّر. أصلح الكود أو حدّث الاختبار إن كان التغيير مقصوداً."); U.emit("fl_pipeline", S); return; }
        x.className = "flp-st ok"; i++; step();
      }, 280);
    })();
  };
};

/* ============================================================ F38: capstone checklist */
L.fl_capstone = function (host) {
  U.lab(host, "قائمة إنجاز المشروع النهائي");
  el("p", "note", "علّم كل بند حين تنجزه في مشروعك. يُحفظ تقدمك في هذا المتصفح.", host);
  var K = "fl_capstone_v1", saved = {};
  try { saved = JSON.parse(localStorage.getItem(K) || "{}"); } catch (e) {}
  var I = ["F20|هيكلية feature-first بثلاث طبقات وقاعدة اعتماد محترمة", "F22–F23|Riverpod: مزوّد مستودع، و AsyncNotifier للأجهزة، ومزوّد مشتق للتصفية", "F25|go_router مع شريط تنقل StatefulShellRoute وحماية بتسجيل الدخول", "F26|طبقة شبكة dio مع معترض للرمز ونماذج freezed", "F27|مستودع يعيد Result مختوماً، ورسائل خطأ مفهومة", "F28|تخزين: الإعدادات في shared_preferences، والرمز في secure storage، والأجهزة في drift", "F29|العمل دون اتصال مع صندوق صادر", "F30|العربية والإنجليزية مع RTL صحيح وصيغ جمع", "F16|ثيم Material 3 فاتح وداكن من لون واحد", "F18|تخطيط متجاوب للهاتف والجهاز اللوحي", "F33|اختبارات وحدة و Widget لأهم المنطق", "F35|ثلاث بيئات dev و staging و prod", "F37|خط CI يفحص التنسيق والمحلل والاختبارات", "F36|نسخة موقعة مرفوعة على مسار الاختبار الداخلي"];
  var S = { n: 0 }, bar = el("div", "flc-prog", "<i></i><span></span>", host), list = el("div", "flc-list", null, host);
  function upd() { S.n = I.filter(function (_, i) { return saved[i]; }).length; bar.firstChild.style.width = (100 * S.n / I.length) + "%"; bar.lastChild.textContent = S.n + " / " + I.length; bar.lastChild.dir = "ltr"; try { localStorage.setItem(K, JSON.stringify(saved)); } catch (e) {} U.emit("fl_capstone", S); }
  I.forEach(function (t, i) { var pr = t.split("|"); chk(list, "<bdi dir=\"ltr\" class=\"muted\">" + pr[0] + "</bdi> · " + pr[1], !!saved[i], function (v) { saved[i] = v ? 1 : 0; upd(); }); });
  upd();
};

})();
