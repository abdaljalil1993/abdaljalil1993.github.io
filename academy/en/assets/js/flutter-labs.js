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
  var done = function () { var o = b.textContent; b.textContent = "✓ Copied"; setTimeout(function () { b.textContent = o; }, 1200); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  function fallback() { var ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} document.body.removeChild(ta); }
}
function enhance() {
  [].forEach.call(document.querySelectorAll(".code.cp"), function (c) {
    if (c.dataset.cpd) return; c.dataset.cpd = 1;
    var w = document.createElement("div"); w.className = "codewrap"; c.parentNode.insertBefore(w, c); w.appendChild(c);
    var b = btn(w, "Copy", "cpbtn"); b.setAttribute("aria-label", "Copy code");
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
  U.lab(host, "An event's journey through Flutter's layers");
  el("p", "note", "Choose an event, then press \"Next step\" to follow its path between the layers. The highlighted layer is the one working now.", host);
  var LAYERS = [["app", "🧑‍💻 Your code (Dart)", "Screens and logic"], ["fw", "🧩 The Framework (Dart)", "Widgets, layout, gestures, animation"], ["eng", "⚙ The Engine (C++)", "Impeller, text, running Dart"], ["emb", "🪟 The Embedder", "Specific to each system: the window, touch and plugins"], ["os", "📱 The system and hardware", "Android or iOS, the screen, the camera"]];
  var SC = {
    tap: ["👆 The user taps a button", [
      ["os", "The touchscreen registers a finger at a certain point, and the system sends the event to the app's window."],
      ["emb", "The embedder receives the touch event from the system in its own format and converts it into a unified format Flutter understands on every system."],
      ["eng", "The engine passes the event into the Dart world."],
      ["fw", "The framework determines which element is under the finger (hit testing), and decides this is a tap on the button, not a drag."],
      ["app", "Your onPressed function runs and changes the state with setState: for example, the counter increases by one."],
      ["fw", "The framework rebuilds only the part that changed, then computes the layout and prepares the draw commands."],
      ["eng", "The Impeller engine turns the draw commands into commands for the GPU."],
      ["emb", "The embedder shows the new frame in the app's window."],
      ["os", "The screen shows the new number. This whole journey took less than 16 milliseconds."]]],
    cam: ["📷 Your code asks to open the camera", [
      ["app", "You call a function from a ready-made plugin such as image_picker to take a photo."],
      ["fw", "The Dart part of the plugin prepares a message: \"open the camera and give me back the photo's path\"."],
      ["eng", "The message crosses the platform channel: a message bridge between Dart and native code."],
      ["emb", "On the other side, the native part of the plugin is waiting, written in Kotlin for Android or Swift for iOS."],
      ["os", "The native code calls the system's camera API, and asks the user for permission if needed."],
      ["emb", "After the photo is taken, the native code returns the file path through the same channel."],
      ["app", "The result reaches your code as a Future value, and you show the photo. That is why you need a plugin for every system-specific feature."]]],
    reload: ["🔥 You save the file during development", [
      ["app", "You changed a button's color in your code and pressed save."],
      ["eng", "The flutter tool compiles only the changed files and injects them into the Dart VM running on the device (JIT mode)."],
      ["fw", "The framework rebuilds the widget tree with the new code, keeping the screen's state: the counter did not reset to zero."],
      ["eng", "The engine draws the new frame."],
      ["os", "You see the change in under a second. This does not happen in Release mode, because there the code is compiled ahead of time (AOT)."]]]
  };
  var S = {}, cur = null, i = 0;
  var bar = el("div", "seg", null, host);
  Object.keys(SC).forEach(function (k) { var b = btn(bar, SC[k][0]); b.onclick = function () { cur = k; i = 0; draw(); }; });
  var stack = el("div", "fll-stack", null, host), msg = el("div", "fll-msg", "Choose an event above.", host);
  var ctr = el("div", "seg", null, host), nx = btn(ctr, "▶ Next step", "btn primary"), rs = btn(ctr, "↺ From the start");
  var rows = {};
  LAYERS.forEach(function (l) { rows[l[0]] = el("div", "fll-row", "<b>" + l[1] + "</b><small>" + l[2] + "</small>", stack); });
  function draw() {
    Object.keys(rows).forEach(function (k) { rows[k].classList.remove("on"); rows[k].classList.remove("seen"); });
    nx.disabled = !cur;
    if (!cur) return;
    var st = SC[cur][1];
    for (var j = 0; j < i; j++) rows[st[j][0]].classList.add("seen");
    if (i > 0) { var s = st[i - 1]; rows[s[0]].classList.add("on"); msg.innerHTML = "<b>" + i + "/" + st.length + "</b> · " + s[1]; }
    else msg.innerHTML = SC[cur][0] + " — press \"Next step\".";
    if (i >= st.length) { nx.disabled = true; S[cur] = 1; U.emit("fl_layers", S); msg.innerHTML += '<div class="ck ok">✓ The journey is complete.</div>'; }
  }
  nx.onclick = function () { if (cur && i < SC[cur][1].length) { i++; draw(); } };
  rs.onclick = function () { i = 0; draw(); };
  draw();
};

/* ============================================================ F02: flutter doctor simulator */
L.fl_doctor = function (host) {
  U.lab(host, "flutter doctor lab: set up your environment and fix the problems");
  el("p", "note", "Choose your system and the platform you want to build for, and tick what you have installed. The terminal shows what the real command would print, and the panel below tells you what is missing and how to fix it.", host);
  var C = { os: "win", target: "android", git: true, sdk: true, path: false, studio: true, cmd: false, lic: false, chrome: true, vs: false, xcode: false, dev: false };
  var S = { android: 0, path: 0, web: 0, sawPath: 0 };
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "Your system", [["win", "Windows"], ["mac", "macOS"], ["linux", "Linux"]], C.os, function (v) { C.os = v; render(); });
  sel(cfg, "Building for", [["android", "Android"], ["web", "Web"], ["ios", "iOS"], ["windows", "Windows desktop"]], C.target, function (v) { C.target = v; render(); });
  var boxes = el("div", "fld-boxes", null, host), inputs = {};
  var ITEMS = [["git", "Git installed"], ["sdk", "Flutter downloaded"], ["path", "The flutter/bin folder on the PATH"], ["studio", "Android Studio with the API 36 platform"], ["cmd", "Android SDK Command-line Tools"], ["lic", "Accepted the Android licences"], ["dev", "A running emulator or a connected phone"], ["chrome", "Google Chrome"], ["vs", "Visual Studio with Desktop development with C++"], ["xcode", "Xcode, complete and set up"]];
  ITEMS.forEach(function (it) {
    inputs[it[0]] = chk(boxes, it[1], C[it[0]], function (v, inp) {
      if (it[0] === "lic" && v && !C.cmd) { inp.checked = false; warn.innerHTML = "⚠ The licences cannot be accepted before installing the Command-line Tools: the flutter doctor --android-licenses command depends on them."; return; }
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
      need.push(!C.sdk ? "Download Flutter first (step 2: in VS Code choose Download SDK)." : "Add the flutter/bin folder to the PATH (Add SDK to PATH in VS Code, or manually), then close the terminal and open it again.");
      return show(out, need, false);
    }
    if (!C.git) { out += "Error: Unable to find git in your PATH."; need.push("Install Git first: Flutter needs it to run and update itself."); return show(out, need, false); }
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
      if (!C.studio) { need.push("Install Android Studio, then the API 36 platform from the SDK Manager."); ready = false; }
      if (C.studio && !C.cmd) { need.push("SDK Manager → SDK Tools → enable Android SDK Command-line Tools → Apply."); ready = false; }
      if (C.cmd && !C.lic) { need.push("Run: flutter doctor --android-licenses, then accept every licence."); ready = false; }
      if (!C.dev) { need.push("Start an emulator from the Device Manager or connect a phone with USB debugging enabled, then check with flutter devices."); ready = false; }
      if (ready) { S.android = 1; }
    } else if (C.target === "web") {
      if (!C.chrome) { need.push("Install Google Chrome, or set the CHROME_EXECUTABLE variable to the path of a Chromium browser."); ready = false; }
      if (ready) S.web = 1;
    } else if (C.target === "ios") {
      if (C.os !== "mac") { need.push("Building iOS apps requires a Mac with Xcode. On Windows and Linux, build for Android and the web."); ready = false; }
      else if (!C.xcode) { need.push("Install Xcode from the App Store, then: sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer and sudo xcodebuild -runFirstLaunch."); ready = false; }
    } else if (C.target === "windows") {
      if (C.os !== "win") { need.push("Windows desktop apps are built on a Windows machine."); ready = false; }
      else if (!C.vs) { need.push("Install Visual Studio (not VS Code) and choose the Desktop development with C++ workload."); ready = false; }
    }
    if (S.sawPath) S.path = 1;
    show(out, need, ready);
  }
  function show(out, need, ready) {
    term.textContent = out;
    verdict.innerHTML = ready ? '<div class="ck ok">✅ Your environment is ready to build for this target. The other red marks concern platforms you are not targeting, so do not worry about them.</div>'
      : "<b>What is missing for this target?</b><ol>" + need.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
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
  U.lab(host, "Flutter project explorer: where does everything go?");
  el("p", "note", "Click any file or folder to read what it does. Then answer the questions below the tree by clicking the right file.", host);
  var TREE = [
    ["station_monitor/", 0, "dir", "The project root. Its name uses lowercase letters and underscores, because it is also the Dart package name."],
    ["lib/", 1, "dir", "The heart of the project: all the Dart code you write lives here. You will spend most of your time in it."],
    ["lib/main.dart", 2, "main", "The entry point: it contains the main function that calls runApp."],
    ["test/", 1, "dir", "Automated tests. At first it contains an example widget test."],
    ["test/widget_test.dart", 2, "test", "An example test that checks the counter increases when the button is pressed. Run it with flutter test."],
    ["android/", 1, "dir", "A native Android project that wraps your app. Only edit it for Android-specific settings."],
    ["android/app/build.gradle.kts", 2, "gradle", "Android build settings: the applicationId, the minimum supported Android version, and signing for release. Written in Kotlin."],
    ["android/app/src/main/AndroidManifest.xml", 2, "manifest", "The Android app's ID card: its display name, its icon, and the permissions it requests, such as internet and camera."],
    ["ios/", 1, "dir", "A native Xcode project for iOS. It is opened and built on a Mac only."],
    ["ios/Runner/Info.plist", 2, "plist", "The iOS app's settings, including the explanation texts shown to the user when requesting the camera or location."],
    ["web/  windows/  macos/  linux/", 1, "dir", "Folders for the other platforms. They appear only for the platforms you chose at creation."],
    ["pubspec.yaml", 1, "pubspec", "The most important project file after the code: the name, the version, the packages it depends on, and the images and fonts."],
    ["pubspec.lock", 1, "lock", "Records the exact version of every package actually downloaded, so the whole team gets the same versions. Do not edit it by hand, and commit it to Git for apps."],
    ["analysis_options.yaml", 1, "lint", "The analyzer rules that warn you about mistakes and enforce a consistent code style."],
    [".dart_tool/", 1, "gen", "Temporary files generated by the Dart tools. They are recreated automatically and not committed to Git."],
    ["build/", 1, "gen", "Build outputs: APK files and others. They are recreated automatically and not committed to Git."],
    [".gitignore", 1, "git", "The list of files Git ignores, which already includes build and .dart_tool."]
  ];
  var Q = [["Where do you add the dio library you will use to talk to the server?", "pubspec"], ["Where does the app start running?", "main"], ["Where do you add the internet or camera permission for Android?", "manifest"], ["Where do you change the Android app identifier before publishing?", "gradle"], ["Where do you write the camera request reason an iPhone user sees?", "plist"], ["Which folder is generated automatically on build and not committed to Git?", "gen"]];
  var S = { done: 0 }, qi = 0;
  var tree = el("div", "flp-tree", null, host), info = el("div", "flp-info", "Choose an item from the tree.", host), qbox = el("div", "flp-q", "", host);
  TREE.forEach(function (t) {
    var r = el("div", "flp-row" + (t[2] === "dir" ? " dir" : ""), (t[2] === "dir" ? "📁 " : "📄 ") + esc(t[0].split("/").filter(Boolean).pop() || t[0]) + (t[0].indexOf("  ") > 0 ? "" : ""), tree);
    if (t[0].indexOf("  ") > 0) r.textContent = "📁 " + t[0];
    r.style.paddingInlineStart = (8 + t[1] * 22) + "px"; r.dir = "ltr";
    r.onclick = function () {
      [].forEach.call(tree.children, function (x) { x.classList.remove("on"); }); r.classList.add("on");
      info.innerHTML = "<code>" + esc(t[0]) + "</code><p>" + esc(t[3]) + "</p>";
      if (qi < Q.length) {
        if (t[2] === Q[qi][1]) { qi++; S.done = qi; info.innerHTML += '<div class="ck ok">✓ Correct.</div>'; U.emit("fl_project", S); ask(); }
        else if (t[2] !== "dir") info.innerHTML += '<div class="ck bad">That is not the answer to the current question. Read what it does and try another file.</div>';
      }
    };
  });
  function ask() { qbox.innerHTML = qi < Q.length ? "<b>Question " + (qi + 1) + "/" + Q.length + ":</b> " + Q[qi][0] : '<div class="ck ok">🎉 You have finished all the questions. You now know where everything goes.</div>'; }
  ask();
};

/* ============================================================ F04: diagnose messages */
L.fl_errors = function (host) {
  U.lab(host, "Read the message and choose the fix");
  el("p", "note", "Realistic messages from the analyzer or from the running app. Choose the correct explanation and fix.", host);
  var CASES = [
    ["info", "Use 'const' with the constructor to improve performance. (prefer_const_constructors)", "child: Text('Hello'),", ["Add const before Text because its value does not change, so it is built once and reused", "Delete Text and use print", "Convert the class to a StatefulWidget"], 0, "The const keyword lets Flutter skip rebuilding this part. The quick fix: put the cursor on it, press Ctrl+. and choose Add 'const'."],
    ["warning", "Don't use 'BuildContext's across async gaps. (use_build_context_synchronously)", "await api.save();\nNavigator.of(context).pop();", ["Add if (!context.mounted) return; after the await and before using context", "Delete the await", "Use context before the screen is created"], 0, "While waiting, the user may close the screen, so context becomes invalid. Check context.mounted before using it after any await."],
    ["runtime", "setState() called after dispose(): _DashboardState#1a2b3(lifecycle state: defunct, not mounted)", "Timer.periodic(oneSecond, (_) => setState(() => n++));", ["Cancel the timer in dispose, or check mounted before setState", "Call setState twice", "Change the timer to two seconds"], 0, "The screen was closed but the timer kept running and calling setState. Store the timer in a variable and cancel it in dispose."],
    ["error", "The argument type 'String?' can't be assigned to the parameter type 'String'.", "Text(user.nickname)", ["Handle the possible null value, for example Text(user.nickname ?? 'No name')", "Ignore the error; it is just a warning", "Turn the Text into an Image"], 0, "This is a compile error, not a warning: the compiler stops you from passing a value that may be null to a place that does not accept it."],
    ["info", "Don't invoke 'print' in production code. (avoid_print)", "print('connected');", ["Use debugPrint, or log from dart:developer, or a logging library", "Use alert", "Delete all logs from the project"], 0, "print writes to the system log even in the store build. debugPrint limits flooding, and log gives you levels and names."],
    ["runtime", "Null check operator used on a null value", "#0 _DeviceCardState.build (package:station_monitor/devices/device_card.dart:42:31)", ["Open the first line in the trace that starts with package:station_monitor, look for ! on that line, and handle the possible null", "Reinstall Flutter", "The error comes from Flutter itself and has nothing to do with your code"], 0, "A stack trace is read from the top: the first line starting with your package name is where the problem is in your code, and it usually contains a ! operator."]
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
        res.innerHTML = (j === c[4] ? "✓ " : "✗ Correct:" + esc(c[3][c[4]]) + ". ") + esc(c[5]);
        if (j === c[4] && !ok[i]) { ok[i] = 1; S.n++; U.emit("fl_errors", S); }
      };
    });
  });
};

/* ============================================================ F05: null safety explorer */
L.fl_null = function (host) {
  U.lab(host, "Null safety lab");
  el("p", "note", "The show function takes a name. Choose the parameter type and the value passed, then the expression you write inside the function. You will see whether the compiler accepts it, what it prints, or how it crashes.", host);
  var C = { decl: "nn", expr: "len" }, S = {};
  var DECL = [["nn", "String name · value 'Fadi'"], ["qv", "String? name · value 'Fadi'"], ["qn", "String? name · value null"]];
  var EXPR = [["len", "name.length"], ["safe", "name?.length"], ["bang", "name!.length"], ["def", "name ?? 'Unknown'"], ["safedef", "name?.length ?? 0"], ["guard", "if (name != null) name.length"]];
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "Parameter", DECL, C.decl, function (v) { C.decl = v; run(); });
  sel(cfg, "Expression", EXPR, C.expr, function (v) { C.expr = v; run(); });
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
      r = { len: ["cerr", "", "error: The property 'length' can't be unconditionally accessed because the receiver can be 'null'."], safe: ["ok", "null"], bang: ["rerr", "", "Unhandled exception: Null check operator used on a null value"], def: ["ok", "Unknown"], safedef: ["ok", "0"], guard: ["ok", "(nothing is printed)"] }[C.expr];
    }
    var T = { ok: "✅ The compiler accepts it and it works", warn: "🟡 It works, with a warning from the analyzer", cerr: "⛔ Compile error: the app will not run at all", risk: "⚠ It works now, but it is a time bomb", rerr: "💥 It crashes at run time" }[r[0]];
    var why = {
      ok: "This is a safe approach: the code explicitly handles the possibility of a null value.",
      warn: "The type String does not accept null at all, so the safe operator here is redundant. The analyzer reminds you to clean up the code.",
      cerr: "The compiler does not know name's value at run time; it only knows its type is String?, which may be null, so it stops you. Notice the same error appears whether you pass 'Fadi' or null.",
      risk: "The ! operator tells the compiler \"trust me, it is not null\". It worked here because the value is 'Fadi', but the day null arrives the app will crash, as in the third case.",
      rerr: "You promised the compiler with the ! operator that the value is not null, and then null arrived. This is the most famous crash in Flutter apps."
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
    ["final a = 7 ~/ 2;\nfinal b = 7 / 2;\nprint('$a $b');", ["3 3.5", "3.5 3.5", "3 3", "4 3.5"], 0, "The ~/ operator is integer division that drops the fraction, and the / operator always gives a double."],
    ["String? name;\nprint(name?.length ?? 0);\nname = 'Fadi';\nprint(name.length);", ["0 then 4", "null then 4", "A compile error on the last line", "0 then 0"], 0, "On the second line name is null, so ?. gives null and ?? replaces it with zero. After assigning 'Fadi', the compiler knows the local variable is no longer null, so it allows name.length."],
    ["var count = 0;\nfor (var i = 0; i < 5; i++) {\n  if (i.isEven) continue;\n  count += i;\n}\nprint(count);", ["4", "6", "10", "9"], 0, "continue skips the even numbers 0, 2 and 4, so 1 + 3 = 4 is summed."],
    ["final now = DateTime.now();   // A\nconst start = DateTime.now(); // B", ["Line B is a compile error", "Line A is a compile error", "Both are correct", "Both are wrong"], 0, "const needs a value known at compile time, and the current time is only known at run time. final only needs to be assigned once."]
  ],
  collections: [
    ["final temps = [21, 35, 28, 40];\nfinal hot = temps.where((t) => t > 30).map((t) => '$t°').toList();\nprint(hot);", ["[35°, 40°]", "[35, 40]", "[21°, 35°, 28°, 40°]", "(35°, 40°)"], 0, "where keeps what is above 30, then map turns each number into a string, then toList collects them into a list."],
    ["final total = [1, 2, 3, 4].fold(0, (sum, x) => sum + x);\nprint(total);", ["10", "0", "24", "[1, 3, 6, 10]"], 0, "fold starts from the initial value 0 and adds each element to it one by one."],
    ["final isAdmin = false;\nfinal items = ['Home', if (isAdmin) 'Settings', ...['Help', 'About']];\nprint(items.length);", ["3", "4", "2", "A compile error"], 0, "The if inside the list does not add Settings because the condition is false, and the ... operator spreads the two elements of the other list."],
    ["final m = {'a': 1};\nprint(m['b']);\nprint(m['b'] ?? -1);", ["null then -1", "Error: the key does not exist", "0 then -1", "-1 then -1"], 0, "Reading from a Map with a key that does not exist gives null and does not throw, which is why its type is always nullable."],
    ["print([1, 2] == [1, 2]);", ["false", "true", "A compile error", "null"], 0, "== on lists checks whether they are the same object in memory, not the content. To compare content, use listEquals."],
    ["final ids = {3, 1, 3, 2, 1};\nprint(ids.length);", ["3", "5", "4", "2"], 0, "A Set does not keep duplicate values: only 3, 1 and 2 remain."]
  ],
  oop: [
    ["class Counter {\n  int _value = 0;\n  int get value => _value;\n  void increment() => _value++;\n}\n\nvoid main() {\n  final c = Counter()..increment()..increment();\n  print(c.value);\n}", ["2", "0", "1", "Error: increment returns nothing"], 0, "The .. (cascade) operator runs the call and then returns the object itself, not the call's result. That is why two calls can be chained on the same counter."],
    ["class P {\n  final int x;\n  const P(this.x);\n}\n\nvoid main() {\n  print(P(1) == P(1));\n  print(const P(1) == const P(1));\n}", ["false then true", "true then true", "false then false", "true then false"], 0, "Without const each call creates a new object, and the default == compares identity. With const, Dart creates the object once and reuses it, so they become the same object."],
    ["mixin Logger {\n  String log(String m) => '[LOG] $m';\n}\n\nclass Service with Logger {}\n\nvoid main() => print(Service().log('start'));", ["[LOG] start", "start", "Error: Service has no log", "Logger: start"], 0, "with mixes the mixin's behaviour into the class, so Service gains the log method without inheritance."],
    ["extension on int {\n  int get doubled => this * 2;\n}\n\nvoid main() => print(5.doubled);", ["10", "5", "Error: int has no doubled", "25"], 0, "An extension adds a property to an existing type without modifying or subclassing it."],
    ["class Point(final int x, final int y);\n\nvoid main() {\n  final p = Point(2, 3);\n  print(p.x + p.y);\n}", ["5", "A compile error in every version", "23", "null"], 0, "This is the primary constructor, available since Dart 3.13: the keyword final before a parameter creates a field with the same name."]
  ],
  patterns: [
    ["String grade(int score) => switch (score) {\n  >= 90 => 'A',\n  >= 75 => 'B',\n  _ => 'C',\n};\n\nvoid main() => print(grade(80));", ["B", "A", "C", "A compile error"], 0, "A switch expression tries the patterns in order: 80 is not ≥ 90, but it is ≥ 75, so it returns B. The underscore _ catches any other value."],
    ["(int, String) info() => (3, 'online');\n\nvoid main() {\n  final (count, status) = info();\n  print('$status:$count');\n}", ["online:3", "3:online", "(3, online)", "A compile error"], 0, "The function returns a record of two values, and destructuring puts each into a variable."],
    ["final [first, ..., last] = [10, 20, 30, 40];\nprint(first + last);", ["50", "100", "30", "A compile error"], 0, "The list pattern takes the first and last, and ... means \"any number of elements in the middle\"."],
    ["final json = {'name': 'Pi-07', 'temp': 41};\nif (json case {'name': String n, 'temp': int t} when t > 40) {\n  print('$n hot');\n} else {\n  print('ok');\n}", ["Pi-07 hot", "ok", "A compile error", "hot"], 0, "if-case checks the map's shape and the types of its values, extracts them into two variables, then applies the when condition."],
    ["sealed class Shape {}\nclass Circle extends Shape {}\nclass Square extends Shape {}\n\nString name(Shape s) => switch (s) {\n  Circle() => 'circle',\n};", ["Compile error: the switch does not cover Square", "It runs and returns null for the square", "It runs and crashes on the square", "Only a warning"], 0, "With sealed classes the compiler knows all the subtypes, so it rejects any switch that forgets one of them. This protects you when you add a new case later."]
  ]
};
L.fl_dartq = function (host) {
  var set = host.dataset.set || "basics", Qs = DQ[set] || DQ.basics;
  U.lab(host, "Predict the output before revealing it");
  el("p", "note", "Read the code, predict what it will print or whether the compiler accepts it, then choose your answer. The goal is to think the way the compiler thinks.", host);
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
        res.innerHTML = (j === q[2] ? "✓ " : "✗ Correct:" + esc(q[1][q[2]]) + ". ") + esc(q[3]);
        if (j === q[2] && !ok[i]) { ok[i] = 1; S.n++; }
        S.answered = (S.answered || 0) + 1; U.emit("fl_dartq_" + set, S);
      };
    });
  });
};
["basics", "collections", "oop", "patterns"].forEach(function (k) { L["fl_dartq_" + k] = function (h) { h.dataset.set = k; L.fl_dartq(h); }; });

/* ============================================================ F09: event loop */
L.fl_async = function (host) {
  U.lab(host, "The Dart event loop: what runs first?");
  el("p", "note", "Dart runs your code on a single thread. Whatever is not run immediately goes into one of two queues: the microtask queue, served first, then the event queue, which holds timers, network and touch. Follow the program step by step.", host);
  var PROG = {
    order: ["void main() {\n  print('A');\n  Future(() => print('B'));\n  scheduleMicrotask(() => print('C'));\n  Future.value(1).then((_) => print('D'));\n  print('E');\n}", [
      [2, "main", [], [], ["A"], "main starts and runs print directly."],
      [3, "main", [], ["B"], ["A"], "Future(...) does not run the function now; it puts it in the event queue."],
      [4, "main", ["C"], ["B"], ["A"], "scheduleMicrotask puts C in the microtask queue."],
      [5, "main", ["C", "Completing Future.value"], ["B"], ["A"], "Future.value completes in an upcoming microtask, and then registers D to run when it completes."],
      [6, "main", ["C", "Completing Future.value"], ["B"], ["A", "E"], "print('E') runs immediately, then main ends and the stack empties."],
      [4, "Microtask", ["Completing Future.value"], ["B"], ["A", "E", "C"], "The stack is empty, so microtasks are served first, in order: C."],
      [5, "Microtask", [], ["B"], ["A", "E", "C", "D"], "Future.value completes, so then is called immediately: D."],
      [3, "Event", [], [], ["A", "E", "C", "D", "B"], "The microtasks are done, so the loop takes the first event: B. The result is A E C D B."]
    ]],
    await: ["Future<void> load() async {\n  print('2: load starts');\n  await Future.delayed(Duration.zero);\n  print('4: load resumes');\n}\n\nvoid main() async {\n  print('1: main');\n  final f = load();\n  print('3: main continues');\n  await f;\n  print('5: done');\n}", [
      [8, "main", [], [], ["1: main"], "main starts."],
      [2, "load (from main)", [], [], ["1: main", "2: load starts"], "Calling an async function runs its body immediately and synchronously up to the first await."],
      [3, "load", [], ["Resuming load"], ["1: main", "2: load starts"], "At await, load pauses and immediately returns an incomplete Future, and its resumption is registered as an event after the timer ends."],
      [10, "main", [], ["Resuming load"], ["1: main", "2: load starts", "3: main continues"], "Execution returns to main, which has not waited yet."],
      [11, "main", [], ["Resuming load"], ["1: main", "2: load starts", "3: main continues"], "await f: main pauses until load completes, and the stack empties."],
      [4, "Event: resume load", ["Resuming main"], [], ["1: main", "2: load starts", "3: main continues", "4: load resumes"], "The timer ends, so load resumes, prints 4 and completes, and main's resumption is scheduled as a microtask."],
      [12, "Microtask: main", [], [], ["1: main", "2: load starts", "3: main continues", "4: load resumes", "5: done"], "main resumes and prints 5."]
    ]]
  };
  var S = {}, cur = "order", i = 0;
  var bar = el("div", "seg", null, host);
  [["order", "Program 1: Future and Microtask"], ["await", "Program 2: async and await"]].forEach(function (x) { var b = btn(bar, x[1]); b.onclick = function () { cur = x[0]; i = 0; draw(); }; });
  var grid = el("div", "fla-grid", null, host);
  var codeEl = el("div", "code fla-code", "", grid); codeEl.dir = "ltr";
  var side = el("div", "fla-side", null, grid);
  var stk = el("div", "fla-box", "", side), mq = el("div", "fla-box", "", side), eq = el("div", "fla-box", "", side), outp = el("div", "fla-box out", "", side);
  var msg = el("div", "fll-msg", "", host);
  var ctr = el("div", "seg", null, host), nx = btn(ctr, "▶ Next step", "btn primary"), rs = btn(ctr, "↺ From the start");
  function chips(a) { return a.length ? a.map(function (x) { return '<span class="fla-chip">' + esc(x) + "</span>"; }).join("") : '<span class="fla-empty">Empty</span>'; }
  function draw() {
    var P = PROG[cur], st = P[1], lines = P[0].split("\n"), s = i > 0 ? st[i - 1] : null;
    codeEl.innerHTML = lines.map(function (l, k) { return '<span class="fla-ln' + (s && s[0] === k + 1 ? " cur" : "") + '">' + hl(l) + "</span>"; }).join("\n");
    stk.innerHTML = "<b>🧱 Running now</b><div>" + (s ? esc(s[1]) : "—") + "</div>";
    mq.innerHTML = "<b>⚡ Microtask queue</b><div>" + chips(s ? s[2] : []) + "</div>";
    eq.innerHTML = "<b>📬 Event queue</b><div>" + chips(s ? s[3] : []) + "</div>";
    outp.innerHTML = "<b>🖨 Output</b><div dir=\"ltr\">" + chips(s ? s[4] : []) + "</div>";
    msg.innerHTML = s ? "<b>" + i + "/" + st.length + "</b> · " + esc(s[5]) : "Press \"Next step\" to begin.";
    nx.disabled = i >= st.length;
    if (i >= st.length) { S[cur] = 1; U.emit("fl_async", S); }
  }
  nx.onclick = function () { i++; draw(); };
  rs.onclick = function () { i = 0; draw(); };
  draw();
};

/* ============================================================ F10: rebuild visualizer */
L.fl_tree = function (host) {
  U.lab(host, "What gets rebuilt? The widget tree on setState");
  el("p", "note", "A screen with a fixed title, a changing number and a long list. Choose where to put the state and whether the title is const, then press \"Increment\". Each widget flashes when its build is called, and the counter beside it counts the builds.", host);
  var C = { place: "page", cst: false }, S = {}, counts = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "Where the state lives", [["page", "In the whole screen, DashboardPage"], ["leaf", "In a small widget, CounterText"]], C.place, function (v) { C.place = v; reset(); });
  chk(cfg, "The title const Header()", C.cst, function (v) { C.cst = v; reset(); });
  var NODES = [["MaterialApp", 0], ["DashboardPage", 1], ["Scaffold", 2], ["Header", 3], ["CounterText", 3], ["Text (the number)", 4], ["DeviceList (200 items)", 3], ["IncrementButton", 3]];
  var tree = el("div", "flt-tree", null, host), rows = {};
  NODES.forEach(function (n) { var r = el("div", "flt-node", "<span>" + esc(n[0]) + '</span><em class="flt-c">0</em>', tree); r.style.marginInlineStart = (n[1] * 22) + "px"; rows[n[0]] = r; });
  var ctr = el("div", "seg", null, host), go = btn(ctr, "＋ Increment (setState)", "btn primary"), rs = btn(ctr, "↺ Reset");
  var msg = el("div", "fll-msg", "", host);
  function reset() { counts = {}; NODES.forEach(function (n) { counts[n[0]] = 1; }); paint([]); msg.innerHTML = "The first build: every widget was built once. Press \"Increment\"."; }
  function paint(flash) {
    NODES.forEach(function (n) { var r = rows[n[0]]; r.querySelector(".flt-c").textContent = counts[n[0]]; r.classList.remove("flash"); r.classList.toggle("state", (C.place === "page" && n[0] === "DashboardPage") || (C.place === "leaf" && n[0] === "CounterText")); r.classList.toggle("cst", C.cst && n[0] === "Header"); });
    void tree.offsetWidth; flash.forEach(function (k) { rows[k].classList.add("flash"); });
  }
  go.onclick = function () {
    var rebuilt = C.place === "page" ? ["DashboardPage", "Scaffold", "CounterText", "Text (the number)", "DeviceList (200 items)", "IncrementButton"].concat(C.cst ? [] : ["Header"]) : ["CounterText", "Text (the number)"];
    rebuilt.forEach(function (k) { counts[k]++; }); paint(rebuilt);
    var n = rebuilt.length;
    if (C.place === "page") msg.innerHTML = "setState in DashboardPage rebuilt " + n + " widgets, including the long list in which nothing changed." + (C.cst ? " Notice that Flutter skipped Header because it is const." : " Even the fixed title was rebuilt.") + " Try moving the state into CounterText.";
    else { msg.innerHTML = "The state is now inside CounterText, so setState rebuilt only the small part that changes: " + n + " widgets. This is the principle of \"push state down to the lowest place that needs it\"."; S.leaf = 1; }
    if (C.place === "page" && C.cst) S.cst = 1;
    U.emit("fl_tree", S);
  };
  rs.onclick = reset; reset();
};

/* ============================================================ F11: State lifecycle */
L.fl_lifecycle = function (host) {
  U.lab(host, "The StatefulWidget lifecycle: when is each method called?");
  el("p", "note", "Trigger the events in any order you like, and watch the methods Flutter calls on the State object, and what you should do in each.", host);
  var INFO = {
    createState: "Flutter creates the State object once. Do nothing in it except return the object.",
    initState: "Once, on creation: create controllers, start subscriptions and timers, and start loading. Always begin with super.initState().",
    didChangeDependencies: "After initState, then whenever something the widget reads from the tree through context changes, such as the theme, the language or MediaQuery.",
    build: "Called very often: it must be fast and free of side effects. Do not start network requests here.",
    didUpdateWidget: "When the parent rebuilds and passes new configuration to the same widget. Compare oldWidget with widget and act if something important changed, such as the device id.",
    deactivate: "Removed from the tree, and may be reinserted elsewhere in the same frame. You rarely need it.",
    dispose: "Removed for good: cancel timers and subscriptions and dispose of controllers. Its last line is super.dispose()."
  };
  var EV = [["open", "📲 Open the screen", ["createState", "initState", "didChangeDependencies", "build"]], ["set", "🔁 setState", ["build"]], ["parent", "🧩 The parent passes a new deviceId", ["didUpdateWidget", "build"]], ["theme", "🌓 The user switches dark mode", ["didChangeDependencies", "build"]], ["close", "✖ Close the screen", ["deactivate", "dispose"]]];
  var S = { seen: {} }, alive = false;
  var bar = el("div", "seg", null, host), btns = {};
  EV.forEach(function (e) { btns[e[0]] = btn(bar, e[1]); btns[e[0]].onclick = function () { fire(e); }; });
  var log = el("div", "fll-log", "", host), tip = el("div", "fll-msg", "Start by opening the screen.", host);
  function sync() { Object.keys(btns).forEach(function (k) { btns[k].disabled = k === "open" ? alive : !alive; }); }
  function fire(e) {
    if (e[0] === "open") alive = true; if (e[0] === "close") alive = false;
    e[2].forEach(function (m, i) {
      setTimeout(function () {
        var r = el("div", "fll-item", "<code>" + m + "()</code> <span>" + esc(INFO[m]) + "</span>", log); log.scrollTop = log.scrollHeight;
        S.seen[m] = 1; S.count = Object.keys(S.seen).length; U.emit("fl_lifecycle", S);
      }, i * 260);
    });
    tip.innerHTML = e[0] === "close" ? "The State object's life is over. If you open the screen again, a brand-new object is created and the old values are lost." : e[0] === "set" ? "setState does not call initState again, only build." : "";
    sync();
  }
  sync();
};

/* ============================================================ F12: constraints */
L.fl_constraints = function (host) {
  U.lab(host, "Constraints lab: constraints go down, sizes go up, and the parent sets the position");
  el("p", "note", "Choose the parent and the constraints it gives, then choose the child. You will see the constraints passed down to the child and the size it picks, or the real error message if the combination is impossible.", host);
  var W = 360, H = 640;
  var PARENTS = [["screen", "The screen directly (tight constraints)"], ["center", "Center (loose constraints)"], ["box150", "Center, then ConstrainedBox(maxWidth: 150)"], ["row", "Row (unbounded width)"], ["listcol", "Column inside a ListView (unbounded height)"]];
  var KIDS = [["c100", "Container(width: 100, height: 100)"], ["c300", "Container(width: 300, height: 60)"], ["cempty", "An empty Container() with no size"], ["tshort", "Text('Pi-07')"], ["tlong", "Text(very long text)"], ["exp", "Expanded(child: Text(long text))"], ["sbinf", "SizedBox(width: double.infinity, height: 50)"]];
  var C = { p: "row", k: "tlong" }, S = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "Parent", PARENTS, C.p, function (v) { C.p = v; run(); });
  sel(cfg, "Child", KIDS, C.k, function (v) { C.k = v; run(); });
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
    else if (C.k === "exp" && C.p === "row") { r.w = W; var lines = Math.ceil(longW / W); r.h = lines * lineH; r.note = "Expanded gives the text exactly the remaining width in the Row, so it wraps onto several lines instead of overflowing."; S.fix = 1; }
    else if (C.k === "sbinf" && maxW === Infinity) r.err = "BoxConstraints forces an infinite width.\nThese invalid constraints were provided to RenderConstrainedBox's layout() function.";
    else {
      var want = { c100: [100, 100], c300: [300, 60], sbinf: [Infinity, 50], tshort: [textW, lineH] }[C.k];
      if (C.k === "cempty") {
        r.w = maxW === Infinity ? minW : maxW; r.h = maxH === Infinity ? minH : maxH;
        r.note = "An empty Container with no size tries to be as large as possible, unless the constraints are unbounded in some direction, in which case it becomes as small as possible in that direction.";
      } else if (C.k === "tlong") {
        if (maxW === Infinity) { r.w = longW; r.h = lineH; r.err = "A RenderFlex overflowed by " + (longW - W) + " pixels on the right."; r.note = "A Row gives its non-flexible children unbounded width so they can pick their natural size. The text picked its full width on one line, so it went past the screen. The fix: wrap it in Expanded or Flexible."; S.overflow = 1; }
        else { var lw = maxW; r.w = clamp(Math.min(longW, lw), minW, maxW); r.h = clamp(Math.ceil(longW / lw) * lineH, minH, maxH); r.note = "The width is bounded, so the text wraps onto several lines within the maximum."; }
      } else {
        r.w = clamp(want[0], minW, maxW); r.h = clamp(want[1], minH, maxH);
        if (r.w !== want[0] || r.h !== want[1]) r.note = "The child asked for " + (want[0] === Infinity ? "∞" : want[0]) + " × " + want[1] + " but the constraints forced it to " + r.w + " × " + r.h + ". The child picks its size within the constraints only, and cannot exceed them.";
        else r.note = "The requested size is within the constraints, so the child got it as is.";
      }
      if (C.p === "screen") r.note += " Directly on the screen the constraints are tight: the minimum equals the maximum, so every child is forced to the full screen size whatever it asks for.";
      if (C.p === "listcol" && C.k === "cempty") S.unb = 1;
    }
    if (r.err && /unbounded|infinite/.test(r.err)) S.unb = 1;
    // draw
    var sc = 0.5;
    stage.innerHTML = '<div class="flc-screen" style="width:' + W * sc + "px;height:" + Math.min(H, 640) * sc + 'px"><div class="flc-child' + (r.err ? " err" : "") + '" style="width:' + Math.min(r.w, W * 3) * sc + "px;height:" + Math.min(r.h || 20, H) * sc + "px;" + (C.p === "center" || C.p === "box150" ? "margin:auto;" : "") + '"></div></div>';
    if (C.p === "center" || C.p === "box150") stage.firstChild.style.display = "flex";
    info.innerHTML = '<div class="flc-flow"><span>⬇ Constraints to the child: <code>' + fmt(minW, maxW) + "</code> · <code>" + fmtH(minH, maxH) + '</code></span><span>⬆ Chosen size: <code>' + (r.err && !r.w ? "—" : Math.round(r.w) + " × " + Math.round(r.h)) + "</code></span></div>" + (r.err ? '<div class="code fln-msg" dir="ltr">' + esc(r.err) + "</div>" : "") + "<p>" + esc(r.note) + "</p>";
    var parentCode = { screen: "%", center: "Center(child: %)", box150: "Center(\n  child: ConstrainedBox(\n    constraints: const BoxConstraints(maxWidth: 150),\n    child: %,\n  ),\n)", row: "Row(children: [%])", listcol: "ListView(children: [\n  Column(children: [%]),\n])" }[C.p];
    var kidCode = { c100: "Container(width: 100, height: 100, color: Colors.teal)", c300: "Container(width: 300, height: 60, color: Colors.teal)", cempty: "Container(color: Colors.teal)", tshort: "Text('Pi-07')", tlong: "Text('A very long status message from the station ...')", exp: "Expanded(child: Text('A very long status message ...'))", sbinf: "SizedBox(width: double.infinity, height: 50)" }[C.k];
    cd.innerHTML = hl(parentCode.replace("%", kidCode));
    U.emit("fl_constraints", S);
  }
  run();
};

/* ============================================================ F13: Row/Column playground */
L.fl_flex = function (host) {
  U.lab(host, "Row and Column playground");
  el("p", "note", "Change the properties and see the arrangement instantly, with the matching code written below. The main axis is the direction of the row or column, and the cross axis is perpendicular to it. The app here is Arabic, so a Row starts on the right.", host);
  var C = { dir: "row", main: "start", cross: "center", size: "max", f: ["none", "none", "none"] }, S = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "Type", [["row", "Row"], ["column", "Column"]], C.dir, function (v) { C.dir = v; draw(); });
  sel(cfg, "mainAxisAlignment", [["start", "start"], ["center", "center"], ["end", "end"], ["spaceBetween", "spaceBetween"], ["spaceAround", "spaceAround"], ["spaceEvenly", "spaceEvenly"]], C.main, function (v) { C.main = v; draw(); });
  sel(cfg, "crossAxisAlignment", [["start", "start"], ["center", "center"], ["end", "end"], ["stretch", "stretch"]], C.cross, function (v) { C.cross = v; draw(); });
  sel(cfg, "mainAxisSize", [["max", "max"], ["min", "min"]], C.size, function (v) { C.size = v; draw(); });
  var fl = el("div", "vl-cfg r53-cfg", null, host);
  ["1", "2", "3"].forEach(function (n, i) { sel(fl, "Child " + n, [["none", "Its natural size"], ["e1", "Expanded(flex: 1)"], ["e2", "Expanded(flex: 2)"], ["f1", "Flexible(flex: 1)"]], "none", function (v) { C.f[i] = v; draw(); }); });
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
  U.lab(host, "Lists: lazy building and keys");
  var S = {}, tabs = el("div", "seg", null, host), body = el("div", null, null, host);
  var t1 = btn(tabs, "📜 ListView vs ListView.builder", "btn primary"), t2 = btn(tabs, "🔑 Why do we need Keys?");
  t1.onclick = function () { t1.classList.add("primary"); t2.classList.remove("primary"); lazy(); };
  t2.onclick = function () { t2.classList.add("primary"); t1.classList.remove("primary"); keys(); };
  function lazy() {
    body.innerHTML = "";
    el("p", "note", "A list with 10,000 devices. Choose the building method, then scroll the list and watch how many items were actually built.", body);
    var C = { mode: "builder" }, N = 10000, ROW = 36, VIEW = 252, CACHE = 250;
    var cfg = el("div", "vl-cfg r53-cfg", null, body);
    sel(cfg, "Mode", [["builder", "ListView.builder (lazy)"], ["eager", "ListView(children: ...) (all at once)"]], C.mode, function (v) { C.mode = v; built = {}; first(); upd(); });
    var wrap = el("div", "fll-view", null, body); wrap.style.height = VIEW + "px";
    var inner = el("div", null, null, wrap); inner.style.height = N * ROW + "px"; inner.style.position = "relative";
    var stat = el("div", "w3stats", "", body), built = {}, maxBuilt = 0;
    function first() { if (C.mode === "eager") for (var i = 0; i < N; i++) built[i] = 1; }
    function upd() {
      var top = wrap.scrollTop, a = Math.max(0, Math.floor((top - CACHE) / ROW)), b = Math.min(N - 1, Math.ceil((top + VIEW + CACHE) / ROW));
      inner.innerHTML = "";
      for (var i = Math.max(0, Math.floor(top / ROW) - 2); i <= Math.min(N - 1, Math.ceil((top + VIEW) / ROW) + 2); i++) { var r = el("div", "fll-row", "📟 Device pi-" + (i + 1), inner); r.style.top = i * ROW + "px"; r.style.height = ROW + "px"; }
      var alive;
      if (C.mode === "builder") { built = {}; for (var j = a; j <= b; j++) built[j] = 1; alive = b - a + 1; } else alive = N;
      maxBuilt = Math.max(maxBuilt, alive);
      stat.innerHTML = "Items currently built in memory: <b>" + alive.toLocaleString("en") + "</b> of " + N.toLocaleString("en") + (C.mode === "builder" ? " · only the visible ones plus a small margin above and below; the rest are built when reached." : " · all built before the first frame appeared: a slow start and wasted memory.");
      if (C.mode === "builder" && top > 3000) S.lazy = 1; U.emit("fl_lists", S);
    }
    wrap.onscroll = upd; first(); upd();
  }
  function keys() {
    body.innerHTML = "";
    el("p", "note", "Each card is a StatefulWidget holding a \"selected\" state inside it. Select the first card, then delete it, once without keys and once with ValueKey, and compare.", body);
    var C = { key: false }, items, sel_;
    var cfg = el("div", "vl-cfg r53-cfg", null, body); chk(cfg, "key: ValueKey(device.id)", false, function (v) { C.key = v; init(); });
    var list = el("div", "flk-list", null, body), ctr = el("div", "seg", null, body), del = btn(ctr, "🗑 Delete the first device"), rs = btn(ctr, "↺ Restore the list");
    var msg = el("div", "fll-msg", "", body);
    function init() { items = ["pi-01", "pi-02", "pi-03"]; sel_ = [true, false, false]; draw(); msg.innerHTML = "The first card, pi-01, is selected. Delete it."; }
    function draw() { list.innerHTML = ""; items.forEach(function (id, i) { el("div", "flk-card" + (sel_[i] ? " on" : ""), (sel_[i] ? "☑ " : "☐ ") + id, list); }); }
    del.onclick = function () {
      if (!items.length) return;
      items.shift();
      if (C.key) { sel_.shift(); msg.innerHTML = "✓ With ValueKey, Flutter matched each state to its device by id, so pi-01's state disappeared with it. The list is correct."; S.keyok = 1; }
      else { sel_.pop(); msg.innerHTML = "✗ Without keys, Flutter matches states by position: the first state (selected) stayed in the first position, so pi-02 became selected even though the user never selected it! And the last state was the one deleted."; S.bug = 1; }
      draw(); U.emit("fl_lists", S);
    };
    rs.onclick = init; init();
  }
  lazy();
};

/* ============================================================ F15: form + validation */
L.fl_form = function (host) {
  U.lab(host, "Add-device form: validating input");
  el("p", "note", "Fill in the form and press save. Try the two validation modes: on submit only, or while typing after the first interaction. The code below is what this form looks like in Flutter.", host);
  var C = { mode: "submit" }, S = {}, touched = {}, submitted = false;
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "autovalidateMode", [["submit", "disabled (on save only)"], ["user", "onUserInteraction"]], C.mode, function (v) { C.mode = v; check(); });
  var F = [["name", "Device name", "For example: Latakia station 1", "text"], ["ip", "IP address", "192.168.1.20", "ltr"], ["port", "Port", "50051", "ltr"]];
  var form = el("div", "flf-form", null, host), inputs = {}, errs = {};
  F.forEach(function (f) { var w = el("label", "flf-field", "<span>" + f[1] + "</span>", form), i = el("input", null, null, w); i.placeholder = f[2]; if (f[3] === "ltr") i.dir = "ltr"; var e = el("small", "flf-err", "", w); inputs[f[0]] = i; errs[f[0]] = e; i.oninput = function () { touched[f[0]] = 1; check(); }; });
  var ctr = el("div", "seg", null, host), save = btn(ctr, "💾 Save", "btn primary"), res = el("div", "w3stats", "", host);
  var V = {
    name: function (v) { return !v.trim() ? "The name is required" : v.trim().length < 3 ? "At least 3 characters" : null; },
    ip: function (v) { var m = v.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); return !v.trim() ? "The address is required" : !m || m.slice(1).some(function (x) { return +x > 255; }) ? "Invalid format, for example: 192.168.1.20" : null; },
    port: function (v) { var n = parseInt(v, 10); return !v.trim() ? "The port is required" : !/^\d+$/.test(v.trim()) || n < 1 || n > 65535 ? "A number between 1 and 65535" : null; }
  };
  function check(force) {
    var ok = true;
    F.forEach(function (f) { var e = V[f[0]](inputs[f[0]].value), show = force || submitted || (C.mode === "user" && touched[f[0]]); errs[f[0]].textContent = show && e ? e : ""; inputs[f[0]].classList.toggle("bad", !!(show && e)); if (e) ok = false; });
    return ok;
  }
  save.onclick = function () { submitted = true; var ok = check(true); res.innerHTML = ok ? '<div class="ck ok">✓ The form is valid: validate() returned true, so the device is saved.</div>' : '<div class="ck bad">validate() returned false: the errors were shown and nothing was saved.</div>'; if (ok) S.saved = 1; else S.blocked = 1; U.emit("fl_form", S); };
};

/* ============================================================ F16: Material 3 theme builder */
L.m3theme = function (host) {
  U.lab(host, "A Material 3 theme builder from one color");
  if (!window.M3C) { el("p", "note", "Could not load the color library.", host); return; }
  el("p", "note", "Choose the seed color, and Material 3 generates a complete color system with the same algorithm ColorScheme.fromSeed uses. Toggle dark mode and contrast, and watch the components take on their role colors.", host);
  var C = { seed: "#00796B", dark: false, contrast: 0 }, S = { seeds: {} };
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  var pl = el("label", "vl-sel", "<span>Seed color</span>", cfg), pick = el("input", null, null, pl); pick.type = "color"; pick.value = C.seed; pick.oninput = function () { C.seed = pick.value; draw(); };
  var pres = el("div", "seg m3-pres", null, cfg);
  ["#00796B", "#6750A4", "#1565C0", "#C62828", "#EF6C00", "#2E7D32", "#455A64"].forEach(function (h) { var b = btn(pres, "", "m3-dot"); b.style.background = h; b.title = h; b.onclick = function () { C.seed = h; pick.value = h; draw(); }; });
  chk(cfg, "Dark mode", C.dark, function (v) { C.dark = v; draw(); });
  sel(cfg, "Contrast", [["0", "Standard"], ["0.5", "Medium"], ["1", "High"]], "0", function (v) { C.contrast = +v; draw(); });
  var grid = el("div", "m3-grid", null, host), phone = el("div", "m3-phone", null, grid), sw = el("div", "m3-sw", null, grid);
  var cd = el("div", "code", "", host); cd.dir = "ltr";
  function lum(hex) { var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function draw() {
    var s = window.M3C.scheme(C.seed, C.dark, C.contrast);
    phone.style.background = s.surface; phone.style.color = s.onSurface;
    phone.innerHTML =
      '<div class="m3-bar" style="background:' + s.surfaceContainer + ';color:' + s.onSurface + '"><b>Stations</b><span>⋮</span></div>' +
      '<div class="m3-body">' +
      '<div class="m3-card" style="background:' + s.surfaceContainerLow + ';border-color:' + s.outlineVariant + '"><div><b>Latakia station 1</b><small style="color:' + s.onSurfaceVariant + '">Last reading a minute ago</small></div><span class="m3-chip" style="background:' + s.secondaryContainer + ';color:' + s.onSecondaryContainer + '">Online</span></div>' +
      '<div class="m3-card" style="background:' + s.surfaceContainerLow + ';border-color:' + s.outlineVariant + '"><div><b>Jableh station</b><small style="color:' + s.onSurfaceVariant + '">Disconnected 12 minutes ago</small></div><span class="m3-chip" style="background:' + s.errorContainer + ';color:' + s.onErrorContainer + '">Offline</span></div>' +
      '<div class="m3-field" style="border-color:' + s.outline + ';color:' + s.onSurfaceVariant + '">Search for a device…</div>' +
      '<div class="m3-btns"><span class="m3-b" style="background:' + s.primary + ';color:' + s.onPrimary + '">FilledButton</span><span class="m3-b" style="background:' + s.secondaryContainer + ';color:' + s.onSecondaryContainer + '">Tonal</span><span class="m3-b" style="border:1px solid ' + s.outline + ';color:' + s.primary + '">Outlined</span><span class="m3-b" style="color:' + s.primary + '">Text</span></div>' +
      '<div class="m3-sw-row"><span class="m3-switch" style="background:' + s.primary + '"><i style="background:' + s.onPrimary + '"></i></span> Disconnection alerts</div>' +
      '</div><span class="m3-fab" style="background:' + s.primaryContainer + ';color:' + s.onPrimaryContainer + '">＋</span>' +
      '<div class="m3-nav" style="background:' + s.surfaceContainer + '"><span><i style="background:' + s.secondaryContainer + ';color:' + s.onSecondaryContainer + '">⌂</i><small>Home</small></span><span><i style="color:' + s.onSurfaceVariant + '">📟</i><small style="color:' + s.onSurfaceVariant + '">Devices</small></span><span><i style="color:' + s.onSurfaceVariant + '">⚙</i><small style="color:' + s.onSurfaceVariant + '">Settings</small></span></div>';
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
  U.lab(host, "Which Material 3 component fits this situation?");
  el("p", "note", "Every Material 3 component has a specific job. Choosing the wrong one confuses the user even if it looks nice. Choose the component for each situation.", host);
  var Q = [
    ["The user pressed \"Delete device\", and deleting cannot be undone.", ["An AlertDialog asking for confirmation", "SnackBar", "Tooltip", "Chip"], 0, "The decision is important and irreversible, so it deserves interrupting the user with a dialog with \"Cancel\" and \"Delete\" buttons."],
    ["The settings were saved successfully.", ["AlertDialog", "A short SnackBar, which can carry an \"Undo\" button", "A new page", "BottomSheet"], 1, "A passing message that needs no decision: a SnackBar appears at the bottom of the screen and disappears by itself."],
    ["The app has 4 main sections the user moves between constantly, on a phone.", ["A TabBar inside each page", "A NavigationBar at the bottom of the screen", "A hidden Drawer", "Buttons on the home page"], 1, "Three to five main destinations on a phone: NavigationBar. On wide screens, NavigationRail."],
    ["One main, frequent action on the device list screen: adding a device.", ["FloatingActionButton", "Three FilledButtons", "A small IconButton in the corner", "A text link"], 0, "The floating action button (FAB) is for the most important and most frequent action on the screen, and only one per screen."],
    ["Filtering the device list: online, offline, needs maintenance, with more than one selectable.", ["RadioButton", "FilterChip", "DropdownButton", "Switch"], 1, "FilterChips show all the options and allow multiple selection, with their state visible to the user."],
    ["Turning \"disconnection alerts\" on or off immediately.", ["Checkbox", "Switch", "Yes and No buttons", "Slider"], 1, "A Switch for turning a setting on and off that applies immediately. A Checkbox for selecting an item from a list or accepting a condition before submitting."],
    ["Extra options for a specific device: restart, copy the address, share.", ["A ModalBottomSheet or a popup menu", "AlertDialog", "SnackBar", "A full page"], 0, "A group of secondary actions tied to an item: a BottomSheet on a phone, or a MenuAnchor from a ⋮ button."],
    ["Two buttons in a dialog: \"Save\" is the important one, plus \"Cancel\".", ["FilledButton for save and TextButton for cancel", "FilledButton for both", "OutlinedButton for both", "Two buttons in different colors"], 0, "Hierarchy of importance: one filled button for the main action, and a text or outlined button for the secondary one. Do not make all buttons visually equal in importance."]
  ];
  var S = { n: 0 }, ok = {};
  Q.forEach(function (q, i) {
    var d = el("div", "fle-case", "<b>" + (i + 1) + ".</b> " + esc(q[0]), host), opts = el("div", "fle-opts", null, d), res = el("div", "fle-res", "", d);
    q[1].forEach(function (o, j) { var b = btn(opts, esc(o), "btn"); b.onclick = function () { [].forEach.call(opts.children, function (x) { x.disabled = true; }); b.classList.add(j === q[2] ? "ok" : "bad"); res.innerHTML = (j === q[2] ? "✓ " : "✗ The best fit: " + esc(q[1][q[2]]) + ". ") + esc(q[3]); if (j === q[2] && !ok[i]) { ok[i] = 1; S.n++; U.emit("fl_pick", S); } }; });
  });
};

/* ============================================================ F18: responsive */
L.fl_resp = function (host) {
  U.lab(host, "A window that grows and shrinks: how does the layout adapt?");
  el("p", "note", "Drag the slider to change the window width. The size classes are the standard Material 3 ones, and the layout switches at their boundaries: a bottom navigation bar, then a side rail, then a list and details side by side.", host);
  var S = {}, cfg = el("div", "vl-cfg r53-cfg", null, host);
  var l = el("label", "vl-sel", "<span>Window width</span>", cfg), r = el("input", null, null, l); r.type = "range"; r.min = 320; r.max = 1700; r.value = 390;
  var lab = el("b", null, "", cfg);
  var stage = el("div", "flr-stage", null, host), cd = el("div", "code", "", host); cd.dir = "ltr";
  function cls(w) { return w < 600 ? ["compact", "Pressed"] : w < 840 ? ["medium", "Medium"] : w < 1200 ? ["expanded", "Expanded"] : w < 1600 ? ["large", "Large"] : ["extraLarge", "Extra-large"]; }
  function draw() {
    var w = +r.value, c = cls(w), sc = Math.min(1, 860 / w);
    lab.innerHTML = w + "dp · <span dir='ltr'>" + c[0] + "</span> (" + c[1] + ")";
    var nav = c[0] === "compact" ? "bar" : (c[0] === "medium" || c[0] === "expanded") ? "rail" : "drawer", two = w >= 840;
    stage.innerHTML = '<div class="flr-win" style="width:' + w * sc + 'px">' + (nav !== "bar" ? '<div class="flr-side ' + nav + '">' + (nav === "rail" ? "⌂<br>📟<br>⚙" : "⌂ Home<br>📟 Devices<br>⚙ Settings") + "</div>" : "") +
      '<div class="flr-main"><div class="flr-list">📟 pi-01<br>📟 pi-02<br>📟 pi-03</div>' + (two ? '<div class="flr-detail">Details for pi-01<br><small>Temperature 41° · online</small></div>' : "") + "</div>" + (nav === "bar" ? '<div class="flr-bar">⌂ 📟 ⚙</div>' : "") + "</div>";
    cd.innerHTML = hl("LayoutBuilder(\n  builder: (context, constraints) {\n    final w = constraints.maxWidth;\n    if (w < 600) return const CompactLayout();   // NavigationBar, one pane\n    if (w < 840) return const MediumLayout();    // NavigationRail, one pane\n    return const ExpandedLayout();               // rail or drawer + list-detail\n  },\n)");
    S[c[0]] = 1; S.n = Object.keys(S).filter(function (k) { return k !== "n"; }).length; U.emit("fl_resp", S);
  }
  r.oninput = draw; draw();
};

/* ============================================================ F19: curves */
L.fl_curves = function (host) {
  U.lab(host, "Animation curves");
  el("p", "note", "The curve decides how the motion is spread over its duration: does it start slowly? Does it overshoot the target and bounce back? Choose a curve and a duration, then play.", host);
  function bez(x1, y1, x2, y2) { return function (t) { var lo = 0, hi = 1, u = t; for (var i = 0; i < 30; i++) { u = (lo + hi) / 2; var x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u; if (x < t) lo = u; else hi = u; } return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u; }; }
  function bounceOut(t) { if (t < 1 / 2.75) return 7.5625 * t * t; if (t < 2 / 2.75) { t -= 1.5 / 2.75; return 7.5625 * t * t + 0.75; } if (t < 2.5 / 2.75) { t -= 2.25 / 2.75; return 7.5625 * t * t + 0.9375; } t -= 2.625 / 2.75; return 7.5625 * t * t + 0.984375; }
  function elasticOut(t) { var p = 0.4, s = p / 4; return Math.pow(2, -10 * t) * Math.sin((t - s) * (Math.PI * 2) / p) + 1; }
  var CV = { linear: function (t) { return t; }, easeIn: bez(0.42, 0, 1, 1), easeOut: bez(0, 0, 0.58, 1), easeInOut: bez(0.42, 0, 0.58, 1), fastOutSlowIn: bez(0.4, 0, 0.2, 1), easeOutBack: bez(0.175, 0.885, 0.32, 1.275), bounceOut: bounceOut, elasticOut: elasticOut };
  var DESC = { linear: "Constant speed: looks mechanical and unnatural in interfaces.", easeIn: "Starts slow and speeds up: suits an element leaving the screen.", easeOut: "Starts fast and slows down: suits an element entering the screen.", easeInOut: "Slow at the start and end: for moving an element from one place to another.", fastOutSlowIn: "The standard Material curve: a fast start and a soft stop.", easeOutBack: "Overshoots the target slightly and comes back: a little liveliness; do not overuse it.", bounceOut: "Bounces like a ball: playful, and rarely suits business apps.", elasticOut: "A strong elastic bounce: only for drawing attention." };
  var C = { c: "fastOutSlowIn", d: 300 }, S = { seen: {} };
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "Curves.", Object.keys(CV).map(function (k) { return [k, k]; }), C.c, function (v) { C.c = v; plot(); });
  sel(cfg, "Duration", [["150", "150ms"], ["300", "300ms"], ["600", "600ms"], ["1200", "1200ms"]], "300", function (v) { C.d = +v; });
  var go = btn(cfg, "▶ Run", "btn primary");
  var grid = el("div", "flv-grid", null, host), cv = el("canvas", "amd-cv", null, grid), track = el("div", "flv-track", '<div class="flv-ball"></div>', grid);
  cv.width = 300; cv.height = 220;
  var info = el("div", "fll-msg", "", host), cd = el("div", "code", "", host); cd.dir = "ltr";
  function plot() {
    var g = cv.getContext("2d"), f = CV[C.c]; g.clearRect(0, 0, 300, 220);
    var X = function (t) { return 20 + t * 260; }, Y = function (v) { return 180 - v * 140; };
    g.strokeStyle = "rgba(148,163,184,.4)"; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(1), Y(0)); g.moveTo(X(0), Y(1)); g.lineTo(X(1), Y(1)); g.stroke();
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2.5; g.beginPath(); for (var i = 0; i <= 100; i++) { var t = i / 100; if (i) g.lineTo(X(t), Y(f(t))); else g.moveTo(X(t), Y(f(t))); } g.stroke();
    g.fillStyle = "#94a3b8"; g.font = "11px sans-serif"; g.fillText("Time →", 230, 205); g.fillText("Value", 4, 30);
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
  U.lab(host, "Arrange the files in the project structure");
  el("p", "note", "Each file has one correct place in the \"features first, with layers\" structure. Choose a folder for each file, and read why.", host);
  var DIRS = [["pres", "features/devices/presentation"], ["dom", "features/devices/domain"], ["data", "features/devices/data"], ["core", "core/…"], ["shared", "shared/widgets"]];
  var FILES = [
    ["devices_screen.dart", "pres", "A screen: part of the presentation layer; it reads the state and displays it, and knows nothing about the network."],
    ["devices_controller.dart", "pres", "A Riverpod provider (ViewModel) that prepares the screen's state and receives the user's actions. It lives with the screen it serves."],
    ["device.dart|the Device model", "dom", "The feature's core entity. It depends neither on Flutter nor on the JSON shape, so it lives in the middle layer."],
    ["devices_repository.dart|the abstract interface", "dom", "The contract the screens depend on: \"give me the devices\". It mentions neither dio nor the database."],
    ["devices_repository_impl.dart", "data", "The actual implementation of the contract: it combines the API and local storage and converts errors."],
    ["devices_api.dart|dio requests", "data", "Talks to the server directly. Only this file knows the API URLs."],
    ["device_dto.dart|the JSON shape", "data", "Represents the data's shape as the server sends it, and is converted into Device. If the server renames a field, only this file changes."],
    ["device_card.dart", "pres", "A widget specific to the devices feature, placed in presentation/widgets. If several features used it, it would move to shared."],
    ["empty_state.dart", "shared", "A generic empty state used by every feature, so it belongs with the shared components."],
    ["app_router.dart", "core", "Navigation belongs to the whole app, not one feature: core/router."],
    ["dio_client.dart", "core", "The shared network client setup (base URL, timeouts and interceptors) in core/network, used by the data layers of every feature."],
    ["app_theme.dart", "core", "The theme for the whole app: core/theme."]
  ];
  var S = { n: 0 }, ok = {};
  var tbl = el("div", "fla-files", null, host);
  FILES.forEach(function (f, i) {
    var row = el("div", "fle-case", "<code dir=\"ltr\">" + esc(f[0].split("|")[0]) + "</code>" + (f[0].indexOf("|") > 0 ? " <small class=\"muted\">— " + esc(f[0].split("|")[1]) + "</small>" : ""), tbl), opts = el("div", "fla-opts", null, row), res = el("div", "fle-res", "", row);
    DIRS.forEach(function (d) { var b = btn(opts, d[1], "btn"); b.dir = "ltr"; b.onclick = function () {
      [].forEach.call(opts.children, function (x) { x.disabled = true; });
      var good = d[0] === f[1]; b.classList.add(good ? "ok" : "bad");
      res.innerHTML = (good ? "✓ " : "✗ The correct place: <code dir='ltr'>" + DIRS.filter(function (x) { return x[0] === f[1]; })[0][1] + "</code>. ") + esc(f[2]);
      if (good && !ok[i]) { ok[i] = 1; S.n++; U.emit("fl_arch", S); }
    }; });
  });
};

/* ============================================================ F21: local or app state? */
L.fl_statekind = function (host) {
  U.lab(host, "Local state or app state?");
  el("p", "note", "For each piece of information, decide: does it belong to one widget, so setState is enough, or do several screens need it, so it belongs in state management?", host);
  var Q = [["Is the dropdown open right now?", 0, "It belongs to this widget alone, nobody else cares about it, and it is forgotten when the screen closes."],
    ["The logged-in user and their permissions.", 1, "Many screens need it: home, settings, and the navigation that blocks entry without logging in."],
    ["The text currently typed in the search field, before pressing search.", 0, "It belongs to the field itself. A TextEditingController in the State is enough."],
    ["The list of devices coming from the server.", 1, "Several screens show it, and it needs loading, errors, refreshing and caching: that is the job of state management."],
    ["The selected tab inside a single device details screen.", 0, "It does not matter outside the screen. Local state."],
    ["The dark mode and language the user chose.", 1, "They affect the whole app and must be saved: app state."],
    ["The progress of a button's animation while it is pressed.", 0, "A purely internal visual detail."],
    ["The number of unread alerts shown in the navigation bar.", 1, "Shown in the navigation bar and changed from the alerts screen: shared information."]];
  var S = { n: 0 }, ok = {};
  Q.forEach(function (q, i) {
    var d = el("div", "fle-case", "<b>" + (i + 1) + ".</b> " + esc(q[0]), host), opts = el("div", "fla-opts", null, d), res = el("div", "fle-res", "", d);
    ["Local: setState", "App state: Riverpod"].forEach(function (o, j) { var b = btn(opts, o, "btn"); b.onclick = function () { [].forEach.call(opts.children, function (x) { x.disabled = true; }); var g = j === q[1]; b.classList.add(g ? "ok" : "bad"); res.innerHTML = (g ? "✓ " : "✗ ") + esc(q[2]); if (g && !ok[i]) { ok[i] = 1; S.n++; U.emit("fl_statekind", S); } }; });
  });
};

/* ============================================================ F22: Riverpod graph */
L.fl_riverpod = function (host) {
  U.lab(host, "Provider map: what gets rebuilt on each change?");
  el("p", "note", "Four providers and four widgets. Perform an action and watch: which provider changes, which provider is recomputed because it depends on it, and which widget is rebuilt because it watches it with ref.watch.", host);
  var C = { headerRead: false }, S = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  chk(cfg, "Common mistake: Header uses ref.read instead of ref.watch", false, function (v) { C.headerRead = v; reset(); });
  var g = el("div", "frp-graph", null, host);
  var colP = el("div", "frp-col", "<h5>Providers</h5>", g), colW = el("div", "frp-col", "<h5>Widgets</h5>", g);
  var P = { filter: "filterProvider (Notifier)", devices: "devicesProvider (AsyncNotifier)", visible: "visibleDevicesProvider (derived Provider)", unit: "unitProvider (Notifier: °C or °F)" };
  var W = { bar: ["FilterBar", ["filter"]], header: ["Header: \"12 devices\"", ["visible"]], list: ["DeviceList", ["visible", "unit"]], settings: ["UnitSwitch", ["unit"]] };
  var pn = {}, wn = {}, counts = {};
  Object.keys(P).forEach(function (k) { pn[k] = el("div", "frp-node", "<span dir='ltr'>" + P[k] + "</span><em class='flt-c'>1</em>", colP); });
  Object.keys(W).forEach(function (k) { wn[k] = el("div", "frp-node", "<span>" + esc(W[k][0]) + "</span><small dir='ltr'>watch: " + W[k][1].join(", ") + "</small><em class='flt-c'>1</em>", colW); });
  var bar = el("div", "seg", null, host), msg = el("div", "fll-msg", "", host);
  var A = [["f", "🔎 Change the filter to \"offline\""], ["u", "🌡 Switch the unit to °F"], ["r", "🔄 Refresh the devices from the server"]];
  A.forEach(function (a) { btn(bar, a[1]).onclick = function () { act(a[0]); }; });
  function reset() { Object.keys(P).concat(Object.keys(W)).forEach(function (k) { counts[k] = 1; }); paint([], []); msg.innerHTML = "Perform one of the actions."; }
  function paint(ps, ws) {
    Object.keys(pn).forEach(function (k) { pn[k].classList.remove("flash"); pn[k].querySelector(".flt-c").textContent = counts[k]; });
    Object.keys(wn).forEach(function (k) { wn[k].classList.remove("flash"); wn[k].classList.toggle("bug", k === "header" && C.headerRead); wn[k].querySelector(".flt-c").textContent = counts[k]; });
    void g.offsetWidth; ps.forEach(function (k) { pn[k].classList.add("flash"); }); ws.forEach(function (k) { wn[k].classList.add("flash"); });
  }
  function act(a) {
    var ps = a === "f" ? ["filter", "visible"] : a === "u" ? ["unit"] : ["devices", "visible"];
    var ws = Object.keys(W).filter(function (k) { return W[k][1].some(function (p) { return ps.indexOf(p) >= 0; }) && !(k === "header" && C.headerRead); });
    ps.concat(ws).forEach(function (k) { counts[k]++; }); paint(ps, ws);
    var t = { f: "filterProvider changed, so visibleDevicesProvider recomputed itself because it watches it. Only FilterBar, DeviceList and Header were rebuilt. UnitSwitch was not affected.", u: "Only unitProvider changed: UnitSwitch and DeviceList, which shows the temperature, were rebuilt. Header and the filter were not affected because they do not watch the unit.", r: "devicesProvider fetched new data, so the derived provider recomputed the filtered list, and what watches it was rebuilt." }[a];
    if (C.headerRead && a !== "u") { t += " ⚠ Notice that Header was not rebuilt even though the number of devices changed! ref.read reads the value once and does not subscribe to changes, so it shows a stale number. Inside build, always use ref.watch."; S.bug = 1; }
    msg.innerHTML = t; S[a] = 1; U.emit("fl_riverpod", S);
  }
  reset();
};

/* ============================================================ F23: AsyncValue simulator */
L.fl_asyncvalue = function (host) {
  U.lab(host, "An AsyncNotifier in front of you: loading, data, error, refresh");
  el("p", "note", "A provider that fetches the device list. Choose how the server will behave on the next request, then perform the actions and watch the AsyncValue and what the screen shows.", host);
  var C = { next: "ok" }, st = { kind: "loading", value: null, error: null, refreshing: false }, S = {}, mounted = true, timer = null, retries = 0;
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  sel(cfg, "Next request", [["ok", "Passes"], ["fail", "Fails: network down"], ["slow", "Succeeds after 3 seconds"]], C.next, function (v) { C.next = v; });
  var bar = el("div", "seg", null, host);
  var bR = btn(bar, "🔄 ref.refresh (refetch now and wait)"), bI = btn(bar, "♻ ref.invalidate (rebuild when needed)"), bL = btn(bar, "🚪 Leave the screen (autoDispose)"), bE = btn(bar, "📲 Enter the screen");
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
        msg.innerHTML = "The request failed. Notice that the previous data" + (st.value ? " is still kept in the AsyncError, so you can show it alongside the error message." : " does not exist, so the screen shows the error and a retry button.") + " Riverpod 3 also retries the failed provider automatically with increasing delays, unless you disable it.";
        S.err = 1;
      } else {
        st = { kind: "data", value: ["pi-01 · 41.5°", "pi-02 · 38.0°", "pi-03 · " + (36 + Math.round(Math.random() * 60) / 10) + "°"], error: null, refreshing: false };
        msg.innerHTML = keep ? "The refresh completed. During it the old list stayed visible with a small indicator, because Riverpod keeps the previous value while refetching." : "The data arrived: AsyncData. On first entry there is no previous value, so the full loading indicator appeared.";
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
    if (!mounted) ui = '<div class="fav-empty">The screen is closed</div>';
    else if (st.kind === "loading" && !st.value) ui = '<div class="fav-center"><span class="fav-spin"></span><small>Loading…</small></div>';
    else if (st.kind === "error" && !st.value) ui = '<div class="fav-center">⚠<b>Could not fetch the devices</b><small dir="ltr">' + esc(st.error) + '</small><span class="fav-btn">Retry</span></div>';
    else ui = (st.refreshing ? '<div class="fav-bar"></div>' : "") + (st.kind === "error" ? '<div class="fav-banner">⚠ Could not refresh; showing the last data</div>' : "") + st.value.map(function (x) { return '<div class="fav-row">📟 ' + esc(x) + "</div>"; }).join("");
    phone.innerHTML = '<div class="fav-top">Devices</div>' + ui;
    bE.disabled = mounted; bL.disabled = !mounted; bR.disabled = bI.disabled = !mounted;
  }
  bR.onclick = function () { fetch(true); };
  bI.onclick = function () { fetch(true); msg.innerHTML = "invalidate marks the provider as stale so it is rebuilt on the next read, and the previous data stays available meanwhile. The difference from refresh is that refresh rebuilds immediately and returns the new value for you to await, as RefreshIndicator needs."; };
  bL.onclick = function () { mounted = false; clearTimeout(timer); st = { kind: "loading", value: null }; draw(); msg.innerHTML = "Nobody is watching the provider now, so autoDispose disposed of it and freed its memory. On return it will fetch the data again."; S.dispose = 1; U.emit("fl_asyncvalue", S); };
  bE.onclick = function () { mounted = true; fetch(false); };
  fetch(false);
};

/* ============================================================ F24: same feature, five ways */
L.fl_compare = function (host) {
  U.lab(host, "The same feature, five ways");
  el("p", "note", "An online-devices counter that increases and decreases, written in each way. Compare the length of the code, where the logic lives, and whether it can be tested without a UI.", host);
  var IMPL = {
    setState: ["class _CounterState extends State<Counter> {\n  int _online = 0;\n\n  @override\n  Widget build(BuildContext context) => Row(children: [\n        Text('$_online online'),\n        IconButton(onPressed: () => setState(() => _online++), icon: const Icon(Icons.add)),\n      ]);\n}", "The simplest and fastest for local state. But the logic is locked inside the UI: no other screen can share it, and you cannot test it without building a widget."],
    ValueNotifier: ["final online = ValueNotifier<int>(0);   // create once, dispose when done\n\nValueListenableBuilder<int>(\n  valueListenable: online,\n  builder: (context, value, _) => Text('$value online'),\n);\n\nonline.value++;", "Built into Flutter with no packages. Excellent for one simple value. But with many related values, loading and errors, organising it is entirely up to you."],
    Provider: ["class OnlineModel extends ChangeNotifier {\n  int _online = 0;\n  int get online => _online;\n  void add() { _online++; notifyListeners(); }\n}\n\n// ChangeNotifierProvider(create: (_) => OnlineModel(), child: App())\nfinal n = context.watch<OnlineModel>().online;\ncontext.read<OnlineModel>().add();", "It was the recommended solution for years, and is still in many projects. It depends on BuildContext for access, so you cannot reach the state outside the tree, and it throws a run-time error if you forget the provider."],
    Riverpod: ["class Online extends Notifier<int> {\n  @override\n  int build() => 0;\n  void add() => state++;\n}\nfinal onlineProvider = NotifierProvider<Online, int>(Online.new);\n\n// in a ConsumerWidget:\nfinal n = ref.watch(onlineProvider);\nref.read(onlineProvider.notifier).add();", "Independent of BuildContext, it catches most errors at compile time, handles loading, errors, retries and automatic disposal, and testing is easy with overrides. This is what we use in this track."],
    Bloc: ["class OnlineCubit extends Cubit<int> {\n  OnlineCubit() : super(0);\n  void add() => emit(state + 1);\n}\n\n// BlocProvider(create: (_) => OnlineCubit(), child: ...)\nBlocBuilder<OnlineCubit, int>(builder: (context, n) => Text('$n online'));\ncontext.read<OnlineCubit>().add();", "Highly structured, with a clear separation of events and states, and popular with large teams and companies. The price: more code per feature, especially with a full Bloc using events."]
  };
  var tabs = el("div", "seg", null, host), cd = el("div", "code", "", host), note = el("div", "fll-msg", "", host), S = { seen: {} }; cd.dir = "ltr";
  Object.keys(IMPL).forEach(function (k, i) { var b = btn(tabs, k, "btn"); b.dir = "ltr"; b.onclick = function () { [].forEach.call(tabs.children, function (x) { x.classList.remove("primary"); }); b.classList.add("primary"); cd.innerHTML = hl(IMPL[k][0]); note.innerHTML = "<b dir='ltr'>" + k + "</b> · " + IMPL[k][1] + "<br><small>Lines in the example: " + IMPL[k][0].split("\n").length + "</small>"; S.seen[k] = 1; S.n = Object.keys(S.seen).length; U.emit("fl_compare", S); }; if (!i) b.click(); });
};

/* ============================================================ F25: go_router stack */
L.fl_router = function (host) {
  U.lab(host, "The navigation stack with go_router");
  el("p", "note", "Run navigation commands and watch the page URL and the screen stack. The difference between go and push is the most important thing in this chapter.", host);
  var S = {}, logged = false, stack = ["/"];
  var bar = el("div", "seg", null, host), bar2 = el("div", "seg", null, host);
  var url = el("div", "frt-url", "", host), grid = el("div", "frt-grid", null, host), stk = el("div", "frt-stack", "", grid), msg = el("div", "fll-msg", "", grid);
  var NAMES = { "/": "Home", "/devices": "Devices", "/devices/pi-07": "Details for pi-07", "/settings": "Settings", "/login": "Log in" };
  function guard(loc) { if (!logged && loc !== "/login") { return "/login?from=" + encodeURIComponent(loc); } return null; }
  function name(loc) { return NAMES[loc.split("?")[0]] || loc; }
  function go(loc, why) { var r = guard(loc); if (r) { stack = [r]; msg.innerHTML = "<bdi dir='ltr'>redirect</bdi>: the user is not logged in, so the router redirected them to <code dir='ltr'>" + r + "</code> and saved the requested URL in from."; S.redirect = 1; } else { stack = loc === "/devices/pi-07" ? ["/", "/devices", loc] : loc === "/devices" ? ["/", "/devices"] : loc === "/settings" ? ["/", "/settings"] : [loc]; msg.innerHTML = why || "context.go replaces the whole stack with the requested path and its nested parents. You cannot go back to what was there before."; } draw(); }
  function push(loc) { var r = guard(loc); if (r) return go(loc); stack.push(loc); msg.innerHTML = "context.push puts the screen on top of the current stack, so the back button returns to exactly the previous screen."; S.push = 1; draw(); }
  btn(bar, "context.go('/devices')").onclick = function () { go("/devices"); S.go = 1; };
  btn(bar, "context.push('/devices/pi-07')").onclick = function () { push("/devices/pi-07"); };
  btn(bar, "context.push('/settings')").onclick = function () { push("/settings"); };
  btn(bar, "context.pop()").onclick = function () { if (stack.length > 1) { stack.pop(); msg.innerHTML = "pop removes only the top screen."; } else msg.innerHTML = "There is nothing to remove: this is the last screen in the stack, and pop here closes the app on Android."; draw(); };
  btn(bar2, "🔗 Deep link: /devices/pi-07").onclick = function () { go("/devices/pi-07", "The app was opened from a direct link. Thanks to the nested routes, go_router builds the whole stack: home, then devices, then details, so the back button works logically."); S.deep = 1; };
  var lb = btn(bar2, "🔐 Log in"); lb.onclick = function () { logged = !logged; lb.textContent = logged ? "🔓 Log out" : "🔐 Log in"; if (logged) { var top = stack[stack.length - 1], m = top.match(/from=([^&]+)/); if (m) { var dest = decodeURIComponent(m[1]); go(dest, "Logged in, so the router read from and returned the user to <code dir='ltr'>" + dest + "</code>, which they originally requested."); S.back = 1; } else { msg.innerHTML = "Logged in."; draw(); } } else go("/", "Logged out, so the router re-evaluated redirect and sent the user to the login page."); U.emit("fl_router", S); };
  function draw() {
    url.innerHTML = "<span dir='ltr'>📍 " + esc(stack[stack.length - 1]) + "</span>";
    stk.innerHTML = "<h5>The stack (the top is visible)</h5>" + stack.slice().reverse().map(function (l, i) { return '<div class="frt-card' + (i === 0 ? " top" : "") + '"><b>' + esc(name(l)) + "</b><small dir='ltr'>" + esc(l) + "</small></div>"; }).join("");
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
          res.innerHTML = (g ? "✓ " : "✗ Correct:" + esc(OPTS[q[1]]) + ". ") + esc(q[2]);
          if (!ok[i]) { ok[i] = 1; if (g) S.n++; S.done = Object.keys(ok).length; U.emit(key, S); }
        };
      });
    });
    var rs = btn(el("div", "vl-actions", null, host), "↺ Try again");
    rs.onclick = function () { host.innerHTML = ""; L[key](host); };
  };
}

/* ============================================================ F26: JSON parsing */
L.fl_json = function (host) {
  U.lab(host, "What happens when the response shape changes?");
  el("p", "note", "The model is fixed, and the server sends different shapes. Choose each response and watch: does fromJson succeed, or does the app stop with a type error?", host);
  var MODEL = "class Device {\n  const Device({required this.id, required this.name, required this.temp, this.note});\n  final String id;\n  final String name;\n  final double temp;\n  final String? note;\n\n  factory Device.fromJson(Map<String, dynamic> j) => Device(\n        id: j['id'] as String,\n        name: j['name'] as String,\n        temp: (j['temp'] as num).toDouble(),\n        note: j['note'] as String?,\n      );\n}";
  var R = [
    ["Valid", '{"id": "pi-01", "name": "Roof", "temp": 41.5}', 1, "Device(id: pi-01, name: Roof, temp: 41.5, note: null)", "All the fields have the correct types, and note is missing, so it became null because it is optional."],
    ["An integer instead of a decimal", '{"id": "pi-02", "name": "Gate", "temp": 38}', 1, "Device(id: pi-02, name: Gate, temp: 38.0, note: null)", "38 arrives as an int, not a double. Had we written as double, the app would crash, but (as num).toDouble() accepts both. This is the most common JSON parsing problem."],
    ["An extra field", '{"id": "pi-03", "name": "Lab", "temp": 39.1, "fw": "2.4"}', 1, "Device(id: pi-03, name: Lab, temp: 39.1, note: null)", "Extra fields are ignored. The server adding a new field does not break the app."],
    ["A missing required field", '{"id": "pi-04", "temp": 40.0}', 0, "TypeError: type 'Null' is not a subtype of type 'String' in type cast", "name is missing so its value is null, and as String rejects null. The repository should catch this and turn it into an understandable error, not let the app crash."],
    ["A wrong type", '{"id": "pi-05", "name": "Tower", "temp": "41.2"}', 0, "TypeError: type 'String' is not a subtype of type 'num' in type cast", "The server sent the number as a string. Do not silently guess: log the error, show a message, and tell the server team."],
    ["A null value for an optional field", '{"id": "pi-06", "name": "Yard", "temp": 37.0, "note": null}', 1, "Device(id: pi-06, name: Yard, temp: 37.0, note: null)", "note is a String?, so it accepts null. Which fields are optional is decided by the API contract, not by guessing."]
  ];
  var S = { seen: {}, n: 0 };
  var bar = el("div", "fla-opts", null, host);
  var g = el("div", "flj-grid", null, host);
  var left = el("div", null, null, g), right = el("div", null, null, g);
  el("p", "codecap", "The response from the server", left);
  var js = el("div", "code", null, left); js.dir = "ltr";
  el("p", "codecap", "The result", left);
  var out = el("div", "flj-out", "", left); out.dir = "ltr";
  var why = el("p", "flj-why", "", left);
  el("p", "codecap", "The model: lib/features/devices/data/device_dto.dart", right);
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
  U.lab(host, "From a technical exception to a message the user understands");
  el("p", "note", "Each scenario passes through three stations: what dio throws, then what the repository returns as a sealed Failure type, then what the screen shows. Notice the screen never sees dio.", host);
  var SC = [
    ["Success", "200 OK", "Success(List<Device>[12])", "The list is shown.", 1],
    ["Timed out", "DioException.connectionTimeout", "Failure: NetworkFailure.timeout", "The server is not responding. Check your connection, then try again.", 0],
    ["No connection", "DioException.connectionError (SocketException)", "Failure: NetworkFailure.offline", "No internet connection. Showing the last saved data.", 0],
    ["401 Unauthorized", "DioException.badResponse (401)", "Failure: AuthFailure.expired", "Your session has expired. Please log in again. (And the router redirects to /login)", 0],
    ["404 Not found", "DioException.badResponse (404)", "Failure: NotFoundFailure", "This device no longer exists.", 0],
    ["500 Server error", "DioException.badResponse (500)", "Failure: ServerFailure(500)", "A server error occurred. We are working on it; please try later.", 0],
    ["A malformed response", "TypeError in fromJson", "Failure: ParseFailure", "Could not read the data. A problem report was sent.", 0]
  ];
  var S = { seen: {}, n: 0 };
  var bar = el("div", "fla-opts", null, host);
  var flow = el("div", "flq-flow", null, host);
  function box(t) { var b = el("div", "flq-box", "<small>" + t + "</small><div></div>", flow); return b.lastChild; }
  var a = box("1. What happens in data (dio)"); el("div", "flq-arr", "←", flow);
  var b2 = box("2. What the repository returns: Result"); el("div", "flq-arr", "←", flow);
  var c = box("3. What the user sees");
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
L.fl_storagepick = classify("fl_storagepick", "Where do you store each piece of information?",
  "Four local storage options, each with its use. Choose the best fit for each piece of information and read why.",
  ["shared_preferences", "flutter_secure_storage", "drift (SQLite)", "A file"],
  [["The user's choice of dark mode and language.", 0, "Small, simple, non-secret values: key and value. This is the job of shared_preferences."],
   ["The access token and the refresh token.", 1, "Secret information: stored in the Keychain on iOS and encrypted with the Keystore on Android. Never put it in shared_preferences."],
   ["Thousands of device readings with searching, sorting and filtering by date.", 2, "Lots of structured data that needs queries: a SQLite database through drift."],
   ["A photo the user took before uploading it.", 3, "Large binary data: saved as a file in the app's folder, with only its path saved in the database."],
   ["Has the user seen the welcome screens?", 0, "A single boolean: shared_preferences."],
   ["The stored device list for showing offline, updated when it changes.", 2, "It needs queries, updates and change watching, and drift gives a Stream that updates automatically."],
   ["A local PIN for locking the app.", 1, "Secret: secure storage, and better still store its hash, not the code itself."],
   ["A diagnostic log file that grows over time.", 3, "Growing text written by appending: an ordinary file."]]);

/* ============================================================ F29: offline outbox */
L.fl_sync = function (host) {
  U.lab(host, "The outbox: offline changes synced later");
  el("p", "note", "The app always reads from and writes to the local database, so it never waits for the network. Every change is also recorded in the outbox and sent to the server when the connection returns.", host);
  var S = {}, online = true, n = 0, outbox = [], dev = [["pi-01", "Roof"], ["pi-02", "Gate"], ["pi-03", "Lab"]], server = dev.map(function (d) { return d.slice(); });
  var bar = el("div", "fla-opts", null, host);
  var bNet = btn(bar, "📶 Online", "btn"), bEdit = btn(bar, "✏️ Rename a device", "btn"), bSync = btn(bar, "🔁 Sync now", "btn"), bConf = btn(bar, "⚔ A concurrent edit from another device", "btn");
  var g = el("div", "fls-grid", null, host);
  var cL = el("div", "fls-col", "<h5>Local database (drift)</h5><div></div>", g).lastChild;
  var cO = el("div", "fls-col", "<h5>Outbox</h5><div></div>", g).lastChild;
  var cS = el("div", "fls-col", "<h5>Server</h5><div></div>", g).lastChild;
  var msg = el("p", "flj-why", "Make a change while online, then disconnect and change something again.", host);
  function rows(a) { return a.map(function (d) { return '<div class="fls-row" dir="ltr">' + esc(d[0]) + " · " + esc(d[1]) + "</div>"; }).join(""); }
  function draw() {
    cL.innerHTML = rows(dev); cS.innerHTML = rows(server);
    cO.innerHTML = outbox.length ? outbox.map(function (o) { return '<div class="fls-row q" dir="ltr">rename ' + esc(o.id) + " → " + esc(o.name) + "</div>"; }).join("") : '<span class="fla-empty">Empty</span>';
    bNet.textContent = online ? "📶 Online" : "✈ Offline"; bNet.classList.toggle("bad", !online);
  }
  function flush(auto) {
    if (!online) { msg.textContent = "No connection: the changes stay in the outbox, and the app works normally from local data."; return; }
    if (!outbox.length) { msg.textContent = "Nothing to sync."; return; }
    var conflicts = 0;
    outbox.forEach(function (o) { var sv = server.filter(function (d) { return d[0] === o.id; })[0]; if (sv[1] !== o.base) conflicts++; sv[1] = o.name; });
    var k = outbox.length; outbox = []; S.synced = 1;
    msg.textContent = (auto ? "The connection returned, so the app automatically sent " : "Sent ") + k + " changes in order, and the outbox was emptied." + (conflicts ? " Note: the device was changed on the server after the last sync, so we applied a \"last write wins\" policy. In a real app you might need to merge or ask the user." : "");
    if (conflicts) S.conflict = 1;
    draw(); U.emit("fl_sync", S);
  }
  bNet.onclick = function () { online = !online; draw(); if (online) flush(true); else msg.textContent = "Disconnected. Try making a change now."; };
  bEdit.onclick = function () {
    var d = dev[n % 3]; n++; var base = d[1]; d[1] = d[1].replace(/ v\d+$/, "") + " v" + n;
    outbox.push({ id: d[0], name: d[1], base: server.filter(function (x) { return x[0] === d[0]; })[0][1] });
    if (!online) { S.queued = 1; msg.textContent = "The change was saved locally immediately and shown to the user, and added to the outbox to wait for a connection."; draw(); U.emit("fl_sync", S); }
    else { draw(); flush(false); }
  };
  bSync.onclick = function () { flush(false); };
  bConf.onclick = function () { server[0][1] = "Roof (edited elsewhere)"; msg.textContent = "Someone else changed pi-01 on the server. Disconnect, change pi-01, then reconnect and watch the conflict."; n = 0; draw(); };
  draw();
};

/* ============================================================ F30: RTL + Arabic plurals */
L.fl_rtl = function (host) {
  U.lab(host, "Direction and plurals in Arabic");
  el("p", "note", "Switch the language and watch the card. Then turn on the common mistake: fixed left padding instead of directional padding. Below, move the count and see the six Arabic plural forms.", host);
  var C = { ar: true, bad: false }, S = { cats: {} };
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  var bL = btn(cfg, "🌐 Arabic", "btn");
  chk(cfg, "Common mistake: EdgeInsets.only(left: 48) instead of EdgeInsetsDirectional.only(start: 48)", false, function (v) { C.bad = v; draw(); if (v) S.bad = 1; U.emit("fl_rtl", S); });
  var ph = el("div", "flr-phone", null, host);
  var code = el("div", "code", null, host); code.dir = "ltr";
  var note = el("p", "flj-why", "", host);
  function draw() {
    ph.dir = C.ar ? "rtl" : "ltr";
    var pad = C.bad ? "padding-left:48px;padding-right:12px" : "padding-inline-start:48px;padding-inline-end:12px";
    ph.innerHTML = '<div class="flr-card" style="' + pad + '"><span class="flr-ic">📡</span><b>' + (C.ar ? "جهاز السطح" : "Roof device") + "</b><small>" + (C.ar ? "متصل · 41.5°" : "Online · 41.5°") + '</small><span class="flr-chev">' + (C.ar ? "‹" : "›") + "</span></div>";
    bL.textContent = C.ar ? "🌐 Arabic (RTL)" : "🌐 English (LTR)";
    code.innerHTML = "<code>" + hl(C.bad ? "padding: const EdgeInsets.only(left: 48),      // fixed side" : "padding: const EdgeInsetsDirectional.only(start: 48),   // follows text direction") + "</code>";
    note.textContent = C.bad ? (C.ar ? "In Arabic the gap stayed on the left while the icon moved to the right: the text sticks to the icon and the empty space is on the wrong side." : "In English everything looks correct, which is why this mistake is only discovered when you try Arabic.") : "start means left in English and right in Arabic, so the padding flips with the direction automatically.";
  }
  bL.onclick = function () { C.ar = !C.ar; S.flip = 1; draw(); U.emit("fl_rtl", S); };
  draw();
  el("h4", null, "Arabic plural forms in ARB", host);
  var row = el("div", "vl-cfg", null, host);
  var rng = el("input", null, null, row); rng.type = "range"; rng.min = 0; rng.max = 105; rng.value = 3;
  var outP = el("div", "flr-plural", "", host);
  var arb = el("div", "code", null, host); arb.dir = "ltr";
  arb.innerHTML = "<code>" + esc('// app_ar.arb — split across lines here only for reading\n"devicesCount": "{count, plural,\n  =0{لا أجهزة}\n  =1{جهاز واحد}\n  =2{جهازان}\n  few{{count} أجهزة}\n  many{{count} جهازاً}\n  other{{count} جهاز}}"') + "</code>";
  function cat(n) { var m = n % 100; return n === 0 ? "zero" : n === 1 ? "one" : n === 2 ? "two" : (m >= 3 && m <= 10) ? "few" : (m >= 11 && m <= 99) ? "many" : "other"; }
  function txt(n, c) { return c === "zero" ? "No devices" : c === "one" ? "One device" : c === "two" ? "Two devices" : c === "few" ? n + " devices" : c === "many" ? n + " devices" : n + " devices"; }
  rng.oninput = function () { var n = +rng.value, c = cat(n); outP.innerHTML = esc(txt(n, c)) + ' <small class="muted">· <bdi dir="ltr">count = ' + n + ' → ' + c + "</bdi></small>"; S.cats[c] = 1; S.plural = Object.keys(S.cats).length; U.emit("fl_rtl", S); };
  rng.oninput();
};

/* ============================================================ F31: permissions */
L.fl_perm = function (host) {
  U.lab(host, "The camera permission journey");
  el("p", "note", "A permission is not just \"yes or no\". Follow the states as permission_handler returns them, and decide what the app should show in each. Try denying twice.", host);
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
    screen("System dialog", "<b>Allow the app to use the camera?</b><small>This is the operating system's dialog; its look cannot be customised.</small>", [
      ["Allow", function () { st = "granted"; S.granted = 1; draw(); }],
      ["Don't allow", function () { denies++; st = denies >= 2 ? "permanentlyDenied" : "denied"; draw(); }]]);
    why.textContent = "It appears when Permission.camera.request() is called. On Android, after two denials in a row, the dialog does not appear again.";
  }
  function draw() {
    stv.textContent = "await Permission.camera.status  →  PermissionStatus." + st;
    if (st === "denied") screen("Scan device code", "<b>📷 We need the camera to scan the QR code on the device.</b><small>Explain the benefit before asking; it raises the approval rate.</small>", [["Allow the camera", dialog]]);
    if (st === "granted") screen("Scan device code", "<b>✓ The camera works</b><small>[camera preview]</small>", [["Start again", function () { st = "denied"; denies = 0; draw(); }]]);
    if (st === "permanentlyDenied") { screen("Scan device code", "<b>The camera is denied</b><small>It can no longer be requested from the app. Direct the user to settings, and provide an alternative: entering the code manually.</small>", [["Open settings openAppSettings()", function () { S.perm = 1; st = "granted"; S.granted = 1; draw(); why.textContent = "The user enabled the permission in the system settings and came back. Check the status again when the app returns to the foreground, using AppLifecycleListener."; U.emit("fl_perm", S); }], ["Enter the code manually", function () { why.textContent = "The manual alternative stops a denial becoming a dead end."; }]]); }
    if (st !== "permanentlyDenied") why.textContent = st === "denied" ? (denies ? "The user denied once. You can still ask again, but explain the reason more clearly." : "The initial state: the permission has not been requested yet.") : "The user granted the permission.";
    else if (!S.perm) why.textContent = "Permanently denied: request() returns the denial immediately without a dialog.";
    U.emit("fl_perm", S);
  }
  draw();
};

/* ============================================================ F32: native pick */
L.fl_nativepick = classify("fl_nativepick", "How do you reach native code?",
  "Four ways to reach capabilities outside Dart. Choose the best fit for each case.",
  ["A ready-made plugin", "MethodChannel", "Pigeon", "FFI"],
  [["Taking a photo with the camera or choosing one from the gallery.", 0, "A very common need with an official, tested plugin: image_picker. Do not write native code for what already exists."],
   ["A single simple call to read a special system version number from an internal company SDK.", 1, "One small call: MethodChannel is enough, with no extra tools."],
   ["A native SDK for a monitoring device with twenty functions and complex data types on Android and iOS.", 2, "A large API: Pigeon generates safe Dart, Kotlin and Swift code from one definition file, so there are no string method names and no manual conversions."],
   ["A C library for fast signal processing called thousands of times a second.", 3, "FFI calls C functions directly and synchronously, without messages between two layers, so it is the fastest. With build hooks, the library is built and bundled automatically."],
   ["Scheduled local notifications.", 0, "flutter_local_notifications is a mature plugin. Always search pub.dev first."],
   ["Using an existing Rust library for data compression.", 3, "Rust exports a C interface, so you call it with FFI."]]);

/* ============================================================ F33: test kinds */
L.fl_testkind = classify("fl_testkind", "Which kind of test fits?",
  "Three levels of testing in Flutter. Choose the right level for each thing we want to verify.",
  ["Unit", "Widget", "Integration"],
  [["A function that converts a temperature from Celsius to Fahrenheit.", 0, "Pure logic with no UI: a unit test, running in fractions of a second."],
   ["That the devices screen shows a \"no devices\" message when the list is empty.", 1, "A single widget or a screen with a fake repository: testWidgets builds it in a test environment without a device."],
   ["A complete journey: logging in, opening a device, then renaming it, on a real device.", 2, "A full flow across several screens on an emulator or device: an integration test."],
   ["That DevicesController turns a repository error into an AsyncError.", 0, "Provider logic with ProviderContainer.test: a unit test."],
   ["That the save button is disabled when the name field is empty.", 1, "Interaction with the UI: you type in the field with tester.enterText and check the button's state."],
   ["That requesting the camera permission really works on Android 16.", 2, "It needs a real operating system: an integration test on a device or emulator."]]);

/* ============================================================ F34: jank */
L.fl_jank = function (host) {
  U.lab(host, "The frame budget: 16 milliseconds");
  el("p", "note", "At 60 frames per second each frame has about 16.7 milliseconds. Each bar is a frame, and red ones exceeded the budget, so the user feels jank. Fix the four problems one by one.", host);
  var F = [["parse", "Parsing huge JSON inside build", "Isolate.run to parse JSON on a separate thread", 22, "Heavy parsing blocks the main thread that draws the UI. Isolate.run moves it to another thread."],
           ["list", "ListView(children: 2000 items)", "ListView.builder builds only what is visible", 9, "Building two thousand items at once is expensive. builder builds only what appears on screen."],
           ["img", "4000×3000 images displayed at 64×64", "cacheWidth: 128 to decode the image at its displayed size", 6, "Decoding a full-resolution image to show it small wastes time and memory."],
           ["rebuild", "setState at the top of the screen for every letter typed in search", "Search state in a small widget + const for the rest", 5, "Rebuilding the whole screen with every letter. Confining the state to the smallest widget reduces the work."]];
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
    if (!bad) info.textContent = "All frames are within budget. This is what a smooth app looks like in DevTools: green bars below the line.";
  }
  draw(); info.textContent = "Start with any problem. Real measurement happens in profile mode on a physical device, not in debug mode.";
};

/* ============================================================ F35: flavors */
L.fl_flavor = function (host) {
  U.lab(host, "One codebase, three environments");
  el("p", "note", "Choose the environment and watch what changes: the command, the app name, the identifier, the API URL and the log level. The code itself did not change.", host);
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
      tb.innerHTML = '<table class="tbl"><tr><th>App name</th><td dir="ltr">' + e[0] + '</td></tr><tr><th>applicationId</th><td dir="ltr">' + e[1] + '</td></tr><tr><th>API URL</th><td dir="ltr">' + e[2] + '</td></tr><tr><th>Logs</th><td dir="ltr">' + e[3] + "</td></tr></table>";
      cmd.innerHTML = "<code>" + esc("flutter run --flavor " + k + " --dart-define-from-file=config/" + k + ".json") + "</code>";
      S.seen[k] = 1; S.n = Object.keys(S.seen).length; U.emit("fl_flavor", S);
    };
    if (!i) b.click();
  });
};

/* ============================================================ F36: release order */
L.fl_release = function (host) {
  U.lab(host, "Order the steps for publishing on Google Play");
  el("p", "note", "Press the steps in the correct order. A mistake sends you back to the start with an explanation.", host);
  var ST = [["Create an upload key with keytool and store it somewhere safe", "The key first, because everything after it is signed with it."],
            ["Connect the key to the project through key.properties and signingConfigs in Gradle", "You cannot build a signed version before Gradle knows the key."],
            ["Bump the version: 1.2.0+12 in pubspec.yaml", "Every upload needs a higher build number than the last, otherwise the store rejects it."],
            ["flutter build appbundle --obfuscate --split-debug-info=build/symbols", "Builds the signed AAB file. Obfuscation makes reverse engineering harder, and the debug symbols are kept to decode crash reports."],
            ["Upload the AAB to the Internal testing track", "Try it with your team before any real user."],
            ["Promote to production with a staged rollout", "Release to a small percentage first, watch for crashes, then expand."]];
  var order = ST.map(function (_, i) { return i; }).sort(function (a, b) { return ((a * 7 + 3) % 6) - ((b * 7 + 3) % 6); });
  var S = {}, next = 0;
  var list = el("div", "fla-opts col", null, host), done = el("ol", "stp", null, host), msg = el("p", "flj-why", "", host);
  function reset() { next = 0; done.innerHTML = ""; [].forEach.call(list.children, function (b) { b.disabled = false; b.className = "btn"; }); }
  order.forEach(function (i) {
    var b = btn(list, ST[i][0], "btn");
    b.onclick = function () {
      if (i === next) { b.disabled = true; b.className = "btn ok"; el("li", null, "<b>" + esc(ST[i][0]) + "</b><p>" + esc(ST[i][1]) + "</p>", done); next++; msg.textContent = next === ST.length ? "🎉 A completely correct order. This is the same journey for every release." : "Correct. What is the next step?"; if (next === ST.length) { S.done = 1; U.emit("fl_release", S); } }
      else { msg.textContent = "That is not the next step. Hint: " + ST[next][1]; b.classList.add("bad"); setTimeout(reset, 900); }
    };
  });
};

/* ============================================================ F37: CI pipeline */
L.fl_pipeline = function (host) {
  U.lab(host, "The continuous integration pipeline: every push is checked automatically");
  el("p", "note", "On every push or pull request, GitHub Actions runs these stages in order. Introduce an error, run the pipeline and see where it stops, and why that protects the main branch.", host);
  var C = { fmt: false, an: false, test: false }, S = {};
  var cfg = el("div", "vl-cfg r53-cfg", null, host);
  chk(cfg, "Unformatted code", false, function (v) { C.fmt = v; });
  chk(cfg, "An analyzer warning (an unused variable)", false, function (v) { C.an = v; });
  chk(cfg, "A failing test", false, function (v) { C.test = v; });
  var run = btn(el("div", "vl-actions", null, host), "▶ Run the pipeline", "btn primary");
  var P = [["checkout", "actions/checkout"], ["setup", "subosito/flutter-action (stable)"], ["deps", "flutter pub get"], ["format", "dart format --output=none --set-exit-if-changed ."], ["analyze", "flutter analyze"], ["test", "flutter test --coverage"], ["build", "flutter build appbundle"]];
  var pl = el("div", "flp-pipe", null, host), msg = el("p", "flj-why", "", host);
  P.forEach(function (p) { el("div", "flp-st", "<b dir='ltr'>" + p[0] + "</b><code dir='ltr'>" + esc(p[1]) + "</code>", pl); });
  run.onclick = function () {
    var fail = C.fmt ? 3 : C.an ? 4 : C.test ? 5 : -1, i = 0;
    [].forEach.call(pl.children, function (x) { x.className = "flp-st"; });
    run.disabled = true; msg.textContent = "Running…";
    (function step() {
      if (i >= P.length) { run.disabled = false; S.ok = 1; msg.textContent = "✓ All stages passed: the request can be merged, and the AAB file is ready as an artifact."; U.emit("fl_pipeline", S); return; }
      var x = pl.children[i]; x.className = "flp-st run";
      setTimeout(function () {
        if (i === fail) { x.className = "flp-st bad"; run.disabled = false; S.fail = 1; msg.textContent = "✗ The pipeline stopped at " + P[i][0] + ". The following stages did not run, and the request cannot be merged until it is fixed. " + (i === 3 ? "Run dart format . locally before pushing." : i === 4 ? "Remove the variable or use it. The analyzer catches mistakes before they reach the user." : "A failing test means behaviour changed. Fix the code, or update the test if the change was intended."); U.emit("fl_pipeline", S); return; }
        x.className = "flp-st ok"; i++; step();
      }, 280);
    })();
  };
};

/* ============================================================ F38: capstone checklist */
L.fl_capstone = function (host) {
  U.lab(host, "Final project completion checklist");
  el("p", "note", "Tick each item when you complete it in your project. Your progress is saved in this browser.", host);
  var K = "fl_capstone_v1", saved = {};
  try { saved = JSON.parse(localStorage.getItem(K) || "{}"); } catch (e) {}
  var I = ["F20|A feature-first architecture with three layers and a respected dependency rule", "F22–F23|Riverpod: a repository provider, an AsyncNotifier for devices, and a derived provider for filtering", "F25|go_router with a StatefulShellRoute navigation bar and login protection", "F26|A dio networking layer with a token interceptor and freezed models", "F27|A repository that returns a sealed Result, with understandable error messages", "F28|Storage: settings in shared_preferences, the token in secure storage, and devices in drift", "F29|Working offline with an outbox", "F30|Arabic and English with correct RTL and plural forms", "F16|A light and dark Material 3 theme from one color", "F18|A responsive layout for phone and tablet", "F33|Unit and widget tests for the most important logic", "F35|Three environments: dev, staging and prod", "F37|A CI pipeline that checks formatting, analysis and tests", "F36|A signed build uploaded to the internal testing track"];
  var S = { n: 0 }, bar = el("div", "flc-prog", "<i></i><span></span>", host), list = el("div", "flc-list", null, host);
  function upd() { S.n = I.filter(function (_, i) { return saved[i]; }).length; bar.firstChild.style.width = (100 * S.n / I.length) + "%"; bar.lastChild.textContent = S.n + " / " + I.length; bar.lastChild.dir = "ltr"; try { localStorage.setItem(K, JSON.stringify(saved)); } catch (e) {} U.emit("fl_capstone", S); }
  I.forEach(function (t, i) { var pr = t.split("|"); chk(list, "<bdi dir=\"ltr\" class=\"muted\">" + pr[0] + "</bdi> · " + pr[1], !!saved[i], function (v) { saved[i] = v ? 1 : 0; upd(); }); });
  upd();
};

})();
