/* The Academy: C++ autonomous vehicles labs (boats and quadcopters), part 1: shared foundation. */
(function () {
"use strict";
var L = window.LABS = window.LABS || {}, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function css(host, v, d) { var x = getComputedStyle(host).getPropertyValue(v).trim(); return x || d; }
function rnd(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function fx(v, d) { return (+v).toFixed(d == null ? 1 : d); }
function canvas(p, w, h) { var c = el("canvas", "vh-cv", null, p); c.width = w; c.height = h; return c; }

/* generic line chart: series = [{d:[...], c:color, n:name}], y range auto or given */
function chart(cv, series, o) {
  o = o || {}; var g = cv.getContext("2d"), W = cv.width, H = cv.height, host = cv.parentNode;
  var fg = css(host, "--muted", "#94a3b8"), grid = "rgba(148,163,184,.22)";
  g.clearRect(0, 0, W, H);
  var lo = o.lo, hi = o.hi;
  if (lo == null || hi == null) { lo = Infinity; hi = -Infinity; series.forEach(function (s) { s.d.forEach(function (v) { if (v < lo) lo = v; if (v > hi) hi = v; }); }); if (lo === hi) { lo -= 1; hi += 1; } var m = (hi - lo) * 0.08; lo -= m; hi += m; }
  var n = o.n || Math.max.apply(null, series.map(function (s) { return s.d.length; })), L0 = 40, R0 = W - 8, T0 = 8, B0 = H - 20;
  var X = function (i) { return L0 + (R0 - L0) * i / Math.max(1, n - 1); }, Y = function (v) { return B0 - (B0 - T0) * (v - lo) / (hi - lo); };
  g.strokeStyle = grid; g.lineWidth = 1; g.fillStyle = fg; g.font = "12px sans-serif"; g.textAlign = "right";
  for (var k = 0; k <= 4; k++) { var v = lo + (hi - lo) * k / 4, y = Y(v); g.beginPath(); g.moveTo(L0, y); g.lineTo(R0, y); g.stroke(); g.fillText(fx(v, Math.abs(hi - lo) < 5 ? 1 : 0), L0 - 4, y + 4); }
  if (o.ref != null) { g.setLineDash([5, 4]); g.strokeStyle = fg; g.beginPath(); g.moveTo(L0, Y(o.ref)); g.lineTo(R0, Y(o.ref)); g.stroke(); g.setLineDash([]); }
  if (o.xl) { g.textAlign = "left"; g.fillText(o.xl, L0, H - 4); }
  series.forEach(function (s) {
    g.strokeStyle = s.c; g.lineWidth = s.w || 2; g.setLineDash(s.dash || []); g.beginPath();
    s.d.forEach(function (v, i) { var y = Math.max(T0 - 4, Math.min(B0 + 4, Y(v))); if (i) g.lineTo(X(i), y); else g.moveTo(X(i), y); });
    g.stroke(); g.setLineDash([]);
  });
  if (o.legend !== false) {
    var lg = cv._lg || (cv._lg = el("div", "vh-legend", "", host)); if (lg.parentNode !== host || lg.previousSibling !== cv) host.insertBefore(lg, cv.nextSibling);
    lg.innerHTML = series.filter(function (s) { return s.n; }).map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + s.n + "</span>"; }).join("");
  }
}

/* ============================================================ C41: anatomy */
L.vh_anatomy = function (host) {
  U.lab(host, "Classify the vehicle's parts");
  el("p", "note", "Every part of the boat or aircraft belongs to one of five roles. Press the right role for each part, and read the explanation that appears.", host);
  var CAT = [["sense", "👁 Sensor"], ["brain", "🧠 Brain"], ["act", "⚙ Actuator"], ["link", "📡 Link"], ["power", "🔋 Power"]];
  var ITEMS = [
    ["IMU", "sense", "Motion measurement unit: it measures rotation rate and acceleration, so the brain knows whether the vehicle is tilting or turning."],
    ["Electronic compass", "sense", "It measures the earth's magnetic field, so the brain knows where north is and therefore which way the bow points."],
    ["GPS", "sense", "It receives satellite signals and computes the position on earth: latitude and longitude."],
    ["ESP32 microcontroller", "brain", "A small computer on one chip: it reads the sensors, computes the decision and sends the commands to the motors."],
    ["ESC speed controller", "act", "A circuit that takes a small command from the brain and gives the motor a large current at the requested speed."],
    ["Motor and propeller", "act", "Turns electricity into thrust: it pushes water behind the boat or air under the aircraft."],
    ["Servo", "act", "A small motor that turns to a set angle and holds it, such as moving the boat's rudder."],
    ["RC receiver", "link", "Receives your commands from the handheld transmitter and passes them to the brain."],
    ["Telemetry module", "link", "Sends the vehicle's status to your computer: position, battery and heading."],
    ["LiPo battery", "power", "A light lithium battery that delivers a large current and needs careful handling."],
    ["BEC voltage regulator", "power", "Lowers the battery's high voltage to the 5 or 3.3 volts suitable for the brain and sensors."]
  ];
  var S = { ok: 0, total: ITEMS.length }, done = {};
  var list = el("div", "vh-list", null, host), sc = el("div", "fll-msg", "", host);
  ITEMS.forEach(function (it, i) {
    var row = el("div", "vh-row", '<b>' + it[0] + '</b><div class="seg vh-seg"></div><div class="vh-why muted"></div>', list);
    var seg = row.querySelector(".vh-seg"), why = row.querySelector(".vh-why");
    CAT.forEach(function (c) {
      var b = btn(seg, c[1]);
      b.onclick = function () {
        if (done[i]) return;
        if (c[0] === it[1]) { done[i] = 1; b.classList.add("on"); row.classList.add("ok"); why.textContent = it[2]; S.ok++; }
        else { b.classList.add("bad"); why.textContent = "That is not its role. Think: does it measure something, decide, move, carry commands, or supply electricity?"; }
        sc.textContent = "Correct: " + S.ok + " of" + S.total; U.emit("vh_anatomy", S);
      };
    });
  });
  sc.textContent = "Correct: 0 of " + S.total;
};

/* ============================================================ C42: choose the board */
L.vh_board = function (host) {
  U.lab(host, "Which board for this task?");
  el("p", "note", "Every task has a board that suits it. Read the requirements and choose, then read the reason.", host);
  var B = [["uno", "Arduino Uno"], ["esp32", "ESP32"], ["stm32", "STM32"], ["pi", "Raspberry Pi"]];
  var Q = [
    ["Your first experiment: moving one servo and lighting a lamp with a button.", "uno", "The simplest board with the most tutorials. It needs neither speed nor a wireless link."],
    ["A boat that reads GPS and the compass, follows waypoints, and sends its status to your phone over Wi-Fi.", "esp32", "Two cores at 240 MHz, built-in Wi-Fi and Bluetooth, and a low price. Easily enough for a slow control loop like the boat's."],
    ["A quadcopter flight controller that reads the IMU thousands of times per second with very precise timing.", "stm32", "Many precise timers, direct memory access (DMA) and steady performance. Most commercial flight controllers are built on it."],
    ["Processing camera images to detect a line on the water, alongside a controller that drives the motors.", "pi", "A complete Linux computer with plenty of memory. It is used as a companion computer for heavy tasks, leaving real-time control to the microcontroller."]
  ];
  var S = { ok: 0 }, box = el("div", "vh-list", null, host);
  Q.forEach(function (q, i) {
    var row = el("div", "vh-row", "<b>" + (i + 1) + ". " + q[0] + '</b><div class="seg vh-seg"></div><div class="vh-why muted"></div>', box), seg = row.querySelector(".vh-seg"), why = row.querySelector(".vh-why"), got = false;
    B.forEach(function (b) {
      var x = btn(seg, b[1]); x.dir = "ltr";
      x.onclick = function () {
        if (got) return;
        if (b[0] === q[1]) { got = true; x.classList.add("on"); row.classList.add("ok"); why.textContent = q[2]; S.ok++; U.emit("vh_board", S); }
        else { x.classList.add("bad"); why.textContent = "Possible in theory, but not the best fit. Think about the speed required, the link, and whether you need a full operating system."; }
      };
    });
  });
};

/* ============================================================ C43: the fixed-rate loop */
L.vh_loop = function (host) {
  U.lab(host, "The loop: delay or fixed timing?");
  el("p", "note", "The goal: run the loop every 10 milliseconds exactly. Change the waiting method and the work time inside the loop, and watch the actual time between cycles.", host);
  var C = { mode: "delay", work: 4, spike: 0 }, S = {};
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["delay", "delay(10)"], ["fixed", "Fixed timing"]], C.mode, function (v) { C.mode = v; run(); }, "mode");
  var ct = U.controls(host, [{ id: "work", label: "Work time in each cycle", min: 1, max: 14, value: 4, fmt: function (v) { return v + " ms"; } }, { id: "spike", label: "Occasional slow cycles", min: 0, max: 8, value: 0, fmt: function (v) { return v ? "+" + v + " ms" : "No"; } }], run);
  var cv = canvas(host, 640, 220), info = el("div", "fll-msg", "", host);
  function run() {
    C.work = ct.v("work"); C.spike = ct.v("spike");
    var r = rnd(7), P = 10, t = 0, next = 0, dts = [], over = 0, last = 0;
    for (var i = 0; i < 120; i++) {
      var w = C.work + r() * 0.6 + (C.spike && r() < 0.15 ? C.spike : 0);
      if (C.mode === "delay") { t += w + P; }
      else { next += P; t += w; if (t < next) t = next; else { over++; next = t; } }
      if (i) dts.push(t - last); last = t;
    }
    var mean = dts.reduce(function (a, b) { return a + b; }, 0) / dts.length, mx = Math.max.apply(null, dts), mn = Math.min.apply(null, dts);
    chart(cv, [{ d: dts, c: "#f59e0b", n: "Time between two cycles (ms)" }], { lo: 0, hi: 30, ref: 10, xl: "Cycle number →" });
    var hz = 1000 / mean;
    info.innerHTML = "Average <b>" + fx(mean) + " ms</b>, that is <b>" + fx(hz) + " Hz</b> instead of 100 Hz · jitter <b>" + fx(mx - mn) + " ms</b>" + (C.mode === "fixed" ? " · cycles that overran: <b>" + over + "</b>" : "") + "<br>" +
      (C.mode === "delay" ? "With <code>delay(10)</code> the wait is added on top of the work time, so the cycle is always longer than 10 ms and changes with every change in the work." :
        (over ? "The work is longer than the period in some cycles: no waiting method can fix that. Lighten the work or lengthen the period." : "The wait is counted from when the next cycle is due, not from the end of the work, so cycles stay exactly 10 ms despite the changing work."));
    S.mode = C.mode; S.work = C.work; S.spike = C.spike; S.jit = mx - mn; S.over = over; S.mean = mean;
    if (C.mode === "fixed" && !over && C.work >= 5) S.goodFixed = 1;
    if (C.mode === "fixed" && over) S.sawOver = 1;
    U.emit("vh_loop", S);
  }
  run();
};

/* ============================================================ C44/C45: IMU simulator (shared engine) */
function imuLab(host, mode) {
  var name = mode === "comp" ? "vh_comp" : "vh_imu";
  U.lab(host, mode === "comp" ? "The complementary filter: fuse the gyroscope with the accelerometer" : "Gyroscope and accelerometer: what does each one measure?");
  el("p", "note", mode === "comp"
    ? "The dashed line is the true tilt. Move the blending factor α and watch the green line: we want it close to the truth, without the gyroscope's drift and without the accelerometer's shaking."
    : "The board tilts back and forth. The gyroscope measures rotation rate, which we add up to get the angle, and the accelerometer computes the angle from the direction of gravity. Compare both lines with the true line.", host);
  var defs = [{ id: "bias", label: "Constant gyroscope bias", min: 0, max: 3, step: 0.1, value: 1, fmt: function (v) { return fx(v) + " °/s"; } },
              { id: "shake", label: "Motor vibration", min: 0, max: 10, value: 3, fmt: function (v) { return v ? fx(v, 0) : "No"; } }];
  if (mode === "comp") defs.push({ id: "alpha", label: "α", min: 0.5, max: 0.999, step: 0.001, value: 0.6, fmt: function (v) { return fx(v, 3); } });
  var ct = U.controls(host, defs, run), S = {};
  var cv = canvas(host, 640, 240), info = el("div", "fll-msg", "", host);
  function run() {
    var bias = ct.v("bias"), shake = ct.v("shake"), a = mode === "comp" ? ct.v("alpha") : 0, r = rnd(11), dt = 0.01, N = 2000;
    var tru = [], gy = [], ac = [], fu = [], g = 0, f = 0, eG = 0, eA = 0, eF = 0;
    for (var i = 0; i < N; i++) {
      var t = i * dt, th = 25 * Math.sin(2 * Math.PI * t / 6) + 8 * Math.sin(2 * Math.PI * t / 1.7);
      var rate = 25 * 2 * Math.PI / 6 * Math.cos(2 * Math.PI * t / 6) + 8 * 2 * Math.PI / 1.7 * Math.cos(2 * Math.PI * t / 1.7);
      var gyro = rate + bias + gauss(r) * 0.5;
      var acc = th + gauss(r) * (1 + shake * 1.6);
      g += gyro * dt;
      f = i ? a * (f + gyro * dt) + (1 - a) * acc : acc;
      if (i % 10 === 0) { tru.push(th); gy.push(g); ac.push(acc); fu.push(f); }
      eG += (g - th) * (g - th); eA += (acc - th) * (acc - th); eF += (f - th) * (f - th);
    }
    eG = Math.sqrt(eG / N); eA = Math.sqrt(eA / N); eF = Math.sqrt(eF / N);
    var ser = [{ d: ac, c: "#f87171", n: "Accelerometer alone", w: 1 }, { d: gy, c: "#60a5fa", n: "Gyroscope alone" }];
    if (mode === "comp") ser.push({ d: fu, c: "#34d399", n: "Fused", w: 2.5 });
    ser.push({ d: tru, c: css(host, "--text", "#e5e7eb"), n: "True tilt", w: 1.5, dash: [6, 4] });
    chart(cv, ser, { lo: -60, hi: 60, xl: "Time: 20 seconds →" });
    var line = "Average error: gyroscope <b>" + fx(eG) + "°</b> · accelerometer <b>" + fx(eA) + "°</b>" + (mode === "comp" ? " · fused <b>" + fx(eF) + "°</b>" : "");
    var tip = mode === "comp"
      ? (a < 0.8 ? "Small α: the output follows the accelerometer too much and shakes with it." : a > 0.995 ? "α too large: the output almost follows the gyroscope, so it starts drifting slowly." : "Here the output takes the fast motion from the gyroscope and slowly corrects the drift with the accelerometer.")
      : (bias > 0 ? "The gyroscope is smooth but drifts: every second the bias adds " + fx(bias) + "° to the angle, and it never comes back." : "Without bias the gyroscope stays accurate, but a real sensor always has a bias.") + " " + (shake > 0 ? "And the accelerometer does not drift, but vibration makes it jumpy." : "");
    info.innerHTML = line + "<br>" + tip;
    S.bias = bias; S.shake = shake; S.eG = eG; S.eA = eA; S.eF = eF; if (mode === "comp") { S.alpha = a; if (eF < eG && eF < eA && eF < 1.5) S.best = 1; }
    if (bias >= 1.5) S.sawDrift = 1; if (shake >= 6) S.sawShake = 1;
    U.emit(name, S);
  }
  run();
}
L.vh_imu = function (host) { imuLab(host, "imu"); };
L.vh_comp = function (host) { imuLab(host, "comp"); };

/* ============================================================ C46: PID on a boat heading */
L.vh_pid = function (host) {
  U.lab(host, "Tune PID: steering a boat from 0° to 90°");
  el("p", "note", "The boat is heading north and we ask it to turn to 90°. The controller moves the rudder between −100% and +100%. Change the three gains and watch the curve.", host);
  var ct = U.controls(host, [
    { id: "kp", label: "Kp: strength of the correction now", min: 0, max: 6, step: 0.1, value: 1, fmt: function (v) { return fx(v); } },
    { id: "ki", label: "Ki: accumulation of the old error", min: 0, max: 2, step: 0.05, value: 0, fmt: function (v) { return fx(v, 2); } },
    { id: "kd", label: "Kd: braking the approach speed", min: 0, max: 3, step: 0.05, value: 0, fmt: function (v) { return fx(v, 2); } }], run);
  var cfg = el("div", "vl-cfg", null, host), C = { cur: 0, aw: 1 }, S = {};
  var ck = U.checks(cfg, [{ id: "cur", label: "A side water current pushing the boat", value: false }, { id: "aw", label: "Anti-windup", value: true }], run);
  var cv = canvas(host, 640, 240), info = el("div", "fll-msg", "", host);
  function run() {
    var kp = ct.v("kp"), ki = ct.v("ki"), kd = ct.v("kd"), cur = ck.v("cur"), aw = ck.v("aw");
    var dt = 0.02, th = 0, w = 0, I = 0, prev = 90, out = [], u_ = [], peak = -1e9, settle = null, N = 750, sp = 90;
    for (var i = 0; i < N; i++) {
      var e = sp - th, d = (e - prev) / dt; prev = e;
      var u = kp * e / 45 + ki * I / 45 + kd * (i ? d : 0) / 45;
      var us = Math.max(-1, Math.min(1, u));
      if (!aw || us === u) I += e * dt;
      if (aw) I = Math.max(-400, Math.min(400, I));
      var torque = 40 * us - 0.4 * w + (cur ? -6 : 0);
      w += torque * dt; th += w * dt;
      if (i % 5 === 0) { out.push(th); u_.push(us * 45 + 0); }
      if (th > peak) peak = th;
    }
    for (var k = out.length - 1; k >= 0; k--) { if (Math.abs(out[k] - sp) > 3) { settle = (k + 1) * 5 * dt; break; } }
    if (settle === null) settle = 0;
    var ss = sp - out[out.length - 1], os = Math.max(0, (peak - sp) / sp * 100), settled = settle < N * dt - 0.5;
    chart(cv, [{ d: u_, c: "rgba(245,158,11,.55)", n: "Rudder command (scaled)", w: 1.5 }, { d: out, c: "#34d399", n: "Boat heading °", w: 2.5 }], { lo: -45, hi: 135, ref: 90, xl: "Time: 15 seconds →" });
    var tip = kp === 0 ? "Without Kp nothing moves: P is the foundation." :
      os > 25 ? "Large overshoot: the boat arrives fast, passes the target and oscillates. Raise Kd to brake the approach, or lower Kp." :
      Math.abs(ss) > 2 ? (cur ? "The current keeps pushing the boat, so a constant error remains. P alone does not remove it: add a little Ki." : "It stays away from the target. Raise Kp.") :
      !settled ? "It still oscillates around the target. Raise Kd a little." : "A good response: it arrives quickly and settles with hardly any oscillation.";
    info.innerHTML = "Overshoot <b>" + fx(os, 0) + "%</b> · settling time within ±3° <b>" + (settled ? fx(settle) + " s" : "Didn't settle") + "</b> · final error <b>" + fx(ss) + "°</b><br>" + tip;
    S.os = os; S.settle = settled ? settle : 99; S.ss = Math.abs(ss); S.cur = cur; S.kp = kp; S.ki = ki; S.kd = kd;
    if (os < 10 && settled && settle < 5 && Math.abs(ss) < 1 && !cur) S.tuned = 1;
    if (cur && Math.abs(ss) < 1 && settled && os < 15) S.tunedCur = 1;
    U.emit("vh_pid", S);
  }
  run();
};

/* ============================================================ C47: PWM / servo / ESC */
L.vh_pwm = function (host) {
  U.lab(host, "PWM: one signal, three jobs");
  el("p", "note", "The same pulse is understood in different ways. Choose the device, move the pulse width, and watch the waveform and the result.", host);
  var C = { m: "servo" }, S = { seen: {} };
  var cfg = el("div", "vl-cfg", null, host);
  U.seg(cfg, [["servo", "Servo"], ["esc", "An ESC speed controller"], ["duty", "Plain motor through a transistor"]], C.m, function (v) { C.m = v; rebuild(); }, "m");
  var ctlBox = el("div", null, null, host), ct;
  var grid = el("div", "vh-grid2", null, host), cv = canvas(grid, 420, 170), dv = canvas(grid, 180, 170), info = el("div", "fll-msg", "", host);
  function rebuild() {
    ctlBox.innerHTML = "";
    ct = C.m === "duty" ? U.controls(ctlBox, [{ id: "pw", label: "Duty cycle", min: 0, max: 100, value: 50, fmt: function (v) { return v + "%"; } }], draw)
                        : U.controls(ctlBox, [{ id: "pw", label: "Pulse width", min: 1000, max: 2000, step: 10, value: 1500, fmt: function (v) { return v + " µs"; } }], draw);
    S.seen[C.m] = 1; draw();
  }
  function draw() {
    var v = ct.v("pw"), g = cv.getContext("2d"), W = cv.width, H = cv.height, fg = css(host, "--muted", "#94a3b8");
    g.clearRect(0, 0, W, H); g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath();
    var period = C.m === "duty" ? 1000 : 20000, high = C.m === "duty" ? period * v / 100 : v, shown = C.m === "duty" ? 3000 : 42000, sx = (W - 20) / shown, y0 = H - 30, y1 = 30;
    g.moveTo(10, y0);
    for (var t0 = 0; t0 < shown; t0 += period) { var a = 10 + t0 * sx, b = 10 + Math.min(shown, t0 + high) * sx, c = 10 + Math.min(shown, t0 + period) * sx; g.lineTo(a, y0); if (high > 0) { g.lineTo(a, y1); g.lineTo(b, y1); g.lineTo(b, y0); } g.lineTo(c, y0); }
    g.stroke(); g.fillStyle = fg; g.font = "11px sans-serif"; g.textAlign = "left";
    g.fillText(C.m === "duty" ? "1 kHz · 1 ms" : "50 Hz · 20 ms = 20000 µs", 10, H - 8);
    var d = dv.getContext("2d"); d.clearRect(0, 0, 180, 170); d.save(); d.translate(90, 100);
    var res;
    if (C.m === "servo") {
      var ang = (v - 1000) / 1000 * 180; res = "Arm angle: <b>" + fx(ang, 0) + "°</b>";
      d.fillStyle = "rgba(148,163,184,.35)"; d.fillRect(-40, -12, 80, 40); d.rotate(-ang * Math.PI / 180); d.fillStyle = "#60a5fa"; d.fillRect(0, -5, 60, 10); d.beginPath(); d.arc(0, 0, 9, 0, 7); d.fill();
      if (Math.abs(ang - 90) < 2) S.mid = 1;
    } else {
      var pct = C.m === "esc" ? (v - 1000) / 10 : v; res = C.m === "esc" ? "Motor thrust: <b>" + fx(pct, 0) + "%</b>" + (v <= 1050 ? " · this is a \"stop\" value: the ESC needs it at start-up before it accepts commands" : "") : "Average voltage on the motor: <b>" + fx(12 * v / 100) + " V</b> of 12 V";
      d.strokeStyle = fg; d.lineWidth = 2; d.beginPath(); d.arc(0, 0, 50, 0, 7); d.stroke();
      d.rotate((performance.now() / 1000) * pct * 0.2); d.fillStyle = "#34d399"; d.fillRect(-48, -6, 96, 12);
      if (C.m === "esc" && pct >= 50) S.half = 1;
    }
    d.restore();
    info.innerHTML = res + "<br>" + (C.m === "servo" ? "The servo reads the <b>pulse width</b>: 1000 µs is one end, 1500 µs the middle and 2000 µs the other end. It repeats 50 times per second." :
      C.m === "esc" ? "The ESC reads the pulse width exactly like the servo, but turns it into rotation speed instead of an angle." :
      "Here what matters is the <b>share of time</b> the signal stays high. The transistor opens and closes quickly, so the motor sees an average voltage.");
    U.emit("vh_pwm", S);
  }
  rebuild();
  var tick = setInterval(function () { if (!document.body.contains(host)) return clearInterval(tick); if (C.m !== "servo") draw(); }, 60);
};

/* ============================================================ C48: arming and failsafe state machine */
L.vh_failsafe = function (host) {
  U.lab(host, "State machine: arming and failsafe");
  el("p", "note", "The brain runs the motors only while \"armed\", and acts automatically when the signal is lost or the battery is weak. Try every case, and read the log.", host);
  var st = { s: "DISARMED", thr: 0, link: true, cell: 4.1, gps: true }, S = {}, log = [];
  var NAMES = { DISARMED: "Disarmed", ARMED: "Armed", FAILSAFE: "Failsafe: signal lost", RTL: "Automatic return", STOP: "Safe stop" };
  var stBox = el("div", "vh-state", "", host);
  var ct = U.controls(host, [{ id: "thr", label: "Throttle stick", min: 0, max: 100, value: 0, fmt: function (v) { return v + "%"; } },
                             { id: "cell", label: "Voltage of each battery cell", min: 3.2, max: 4.2, step: 0.05, value: 4.1, fmt: function (v) { return fx(v, 2) + " V"; } }], tick);
  var row = el("div", "seg vh-btns", null, host), bArm = btn(row, "🔓 Arm", "btn primary"), bDis = btn(row, "🔒 Disarm"), bLink = btn(row, "📡 Cut the signal"), ck = U.checks(host, [{ id: "gps", label: "GPS working", value: true }], tick);
  var lg = el("div", "vh-log", "", host);
  function add(m) { log.unshift(m); log = log.slice(0, 7); lg.innerHTML = log.map(function (x) { return "<div>" + x + "</div>"; }).join(""); }
  function render() {
    var cls = st.s === "ARMED" ? "ok" : st.s === "DISARMED" ? "" : "bad";
    stBox.className = "vh-state " + cls; stBox.innerHTML = "State: <b>" + NAMES[st.s] + "</b> · signal: " + (st.link ? "connected" : "<b>lost</b>") + " · battery: " + fx(st.cell, 2) + " V per cell";
    bLink.textContent = st.link ? "📡 Cut the signal" : "📡 Restore the signal";
    U.emit("vh_failsafe", S);
  }
  function tick() {
    st.thr = ct.v("thr"); st.cell = ct.v("cell"); st.gps = ck.v("gps");
    if (st.s === "ARMED" || st.s === "FAILSAFE") {
      if (st.cell <= 3.3) { st.s = st.gps ? "RTL" : "STOP"; add("⚠ Battery critical (" + fx(st.cell, 2) + " V): " + (st.gps ? "automatic return to the launch point." : "no GPS, so the safe action is to stop.")); S.critical = 1; }
      else if (st.cell <= 3.5 && !st._warned) { st._warned = 1; add("🔔 Battery low: time to return."); S.lowWarn = 1; }
    }
    render();
  }
  bArm.onclick = function () {
    if (st.s !== "DISARMED") return add("Already armed.");
    if (st.thr > 5) { S.refused = 1; add("✋ Arming refused: the throttle is not at zero. If accepted, the motors would start suddenly."); return render(); }
    if (!st.link) { add("✋ Arming refused: no signal from the transmitter."); return render(); }
    if (st.cell <= 3.5) { add("✋ Arming refused: weak battery."); return render(); }
    st.s = "ARMED"; st._warned = 0; S.armed = 1; add("✅ Armed. The motors now respond to commands."); render();
  };
  bDis.onclick = function () { st.s = "DISARMED"; add("🔒 Disarmed: the motors are stopped and do not respond."); render(); };
  bLink.onclick = function () {
    st.link = !st.link;
    if (!st.link) { add("📡 The signal was lost."); if (st.s === "ARMED") { st.s = st.gps ? "RTL" : "STOP"; S.fs = 1; add("🛟 Failsafe: " + (st.gps ? "automatic return to the launch point." : "no GPS: stopping the motors.")); } }
    else { add("📡 The signal is back. Control returns to you after you switch the mode manually."); }
    render();
  };
  render();
};
})();
