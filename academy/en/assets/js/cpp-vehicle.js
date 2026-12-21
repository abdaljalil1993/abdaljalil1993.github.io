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

/* ======================= part 2: the uncrewed boat ======================= */
(function () {
"use strict";
var L = window.LABS, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function css(host, v, d) { var x = getComputedStyle(host).getPropertyValue(v).trim(); return x || d; }
function fx(v, d) { return (+v).toFixed(d == null ? 1 : d); }
function wrap180(a) { a = (a + 180) % 360; if (a < 0) a += 360; return a - 180; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function mix(base, turn) { var l = base + turn, r = base - turn, ex = Math.max(l, r) - 1; if (ex > 0) { l -= ex; r -= ex; } return [clamp(l, -1, 1), clamp(r, -1, 1)]; }
function bearing(ax, ay, bx, by) { var b = Math.atan2(bx - ax, by - ay) * 180 / Math.PI; return b < 0 ? b + 360 : b; }
/* boat model shared with the C++ exercises: thrust sets speed (1 s lag), thrust difference sets turn rate (0.4 s lag) */
function Boat(x, y, h) { this.x = x; this.y = y; this.h = h; this.v = 0; this.r = 0; }
Boat.prototype.step = function (cmd, dt, cx, cy) {
  var th = (cmd[0] + cmd[1]) / 2, df = (cmd[0] - cmd[1]) / 2;
  this.v += (2 * th - this.v) * dt / 1.0; this.r += (60 * df - this.r) * dt / 0.4;
  this.h = ((this.h + this.r * dt) % 360 + 360) % 360;
  var a = this.h * Math.PI / 180; this.x += (this.v * Math.sin(a) + (cx || 0)) * dt; this.y += (this.v * Math.cos(a) + (cy || 0)) * dt;
};
function drawBoat(g, X, Y, b, col, sz) {
  g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(b.h * Math.PI / 180); g.fillStyle = col; g.beginPath();
  g.moveTo(0, -sz); g.lineTo(sz * 0.55, sz * 0.7); g.lineTo(0, sz * 0.35); g.lineTo(-sz * 0.55, sz * 0.7); g.closePath(); g.fill(); g.restore();
}

/* ============================================================ C49: buoyancy */
L.vh_buoy = function (host) {
  U.lab(host, "Will your boat float?");
  el("p", "note", "A simple box-shaped hull. Change the mass and dimensions, and watch how deep it sinks and how much stays above the water.", host);
  var S = {};
  var ct = U.controls(host, [
    { id: "m", label: "Mass of the boat with everything", min: 0.5, max: 8, step: 0.1, value: 4, fmt: function (v) { return fx(v) + " kg"; } },
    { id: "L", label: "Length", min: 30, max: 120, value: 40, fmt: function (v) { return v + " cm"; } },
    { id: "W", label: "Width", min: 10, max: 45, value: 15, fmt: function (v) { return v + " cm"; } },
    { id: "H", label: "Altitude", min: 5, max: 30, value: 8, fmt: function (v) { return v + " cm"; } }], draw);
  var cv = el("canvas", "vh-cv", null, host); cv.width = 640; cv.height = 220;
  var info = el("div", "fll-msg", "", host);
  function draw() {
    var m = ct.v("m"), Lc = ct.v("L"), Wc = ct.v("W"), Hc = ct.v("H");
    var draft = m / (1000 * (Lc / 100) * (Wc / 100)) * 100, free = Hc - draft, vol = Lc * Wc * Hc / 1000, reserve = vol / m;
    var g = cv.getContext("2d"), W = cv.width, Hh = cv.height, fg = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, W, Hh);
    var sc = Math.min(420 / Lc, 150 / Hc), w = Lc * sc, h = Hc * sc, x0 = (W - w) / 2, wl = 120;
    var sink = draft >= Hc, yTop = sink ? Hh - h - 4 : wl - (h - draft * sc);
    g.fillStyle = "rgba(56,189,248,.18)"; g.fillRect(0, wl, W, Hh - wl);
    g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, wl); g.lineTo(W, wl); g.stroke();
    g.fillStyle = sink ? "#f87171" : "#f59e0b"; g.fillRect(x0, yTop, w, h);
    g.fillStyle = fg; g.font = "12px sans-serif"; g.textAlign = "left";
    if (!sink) { g.fillText("draft " + fx(draft) + " cm", x0 + w + 8, wl + 14); g.fillText("freeboard " + fx(free) + " cm", x0 + w + 8, wl - 6); }
    var verdict;
    if (sink) { verdict = "❌ It sinks: the water displaced when the whole hull is submerged weighs less than the boat."; S.sank = 1; }
    else if (free < 4) verdict = "⚠ It floats, but the edge is very close to the water: any small wave gets in.";
    else if (reserve < 2) verdict = "⚠ It floats, but the reserve buoyancy is small. Add volume or reduce weight.";
    else { verdict = "✅ It floats with a good reserve and a high edge above the water."; S.good = 1; }
    info.innerHTML = "It must displace <b>" + fx(m) + " litres</b> of water to float · draft <b>" + fx(Math.min(draft, Hc)) + " cm</b> · edge above water <b>" + fx(Math.max(0, free)) + " cm</b> · reserve buoyancy <b>×" + fx(reserve) + "</b><br>" + verdict;
    U.emit("vh_buoy", S);
  }
  draw();
};

/* ============================================================ C50: heading control and angle wrap */
L.vh_heading = function (host) {
  U.lab(host, "Steering by compass: the short way or the long way?");
  el("p", "note", "The boat is heading 350° and we ask for 10°. The real difference is only 20° to the right, but direct subtraction gives −340°. Try with and without wrap correction.", host);
  var S = {}, C = { wrap: true };
  var ct = U.controls(host, [
    { id: "tg", label: "Requested heading", min: 0, max: 359, value: 10, fmt: function (v) { return v + "°"; } },
    { id: "kp", label: "Kp", min: 0.005, max: 0.06, step: 0.001, value: 0.02, fmt: function (v) { return fx(v, 3); } },
    { id: "kd", label: "Kd", min: 0, max: 0.03, step: 0.001, value: 0.006, fmt: function (v) { return fx(v, 3); } }]);
  var ck = U.checks(host, [{ id: "wrap", label: "Wrap correction, wrap180", value: true }]);
  var row = el("div", "seg vh-btns", null, host), go = btn(row, "▶ Start from 350°", "btn primary");
  var grid = el("div", "vh-grid2", null, host), cv = el("canvas", "vh-cv", null, grid), dial = el("canvas", "vh-cv", null, grid); cv.width = 420; cv.height = 200; dial.width = 200; dial.height = 200;
  var info = el("div", "fll-msg", "Press start.", host), anim = 0;
  function drawDial(b, tg) {
    var g = dial.getContext("2d"), fg = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 200, 200);
    g.strokeStyle = fg; g.lineWidth = 1.5; g.beginPath(); g.arc(100, 100, 80, 0, 7); g.stroke();
    g.fillStyle = fg; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("N", 100, 14); g.fillText("E", 190, 104); g.fillText("S", 100, 196); g.fillText("W", 10, 104);
    var a = tg * Math.PI / 180; g.strokeStyle = "#34d399"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(100, 100); g.lineTo(100 + 80 * Math.sin(a), 100 - 80 * Math.cos(a)); g.stroke(); g.setLineDash([]);
    drawBoat(g, function (x) { return 100 + x; }, function (y) { return 100 - y; }, b, "#f59e0b", 26);
  }
  go.onclick = function () {
    cancelAnimationFrame(anim);
    var tg = ct.v("tg"), kp = ct.v("kp"), kd = ct.v("kd"), wr = ck.v("wrap"), b = new Boat(0, 0, 350), t = 0, hist = [], turned = 0, prevErr = null, prevH = b.h;
    (function frame() {
      for (var k = 0; k < 6; k++) {
        var raw = tg - b.h, err = wr ? wrap180(raw) : raw, d = prevErr == null ? 0 : (err - prevErr) / 0.05; prevErr = err;
        var turn = clamp(kp * err + kd * d, -1, 1); b.step(mix(0, turn), 0.05, 0, 0); t += 0.05;
        turned += Math.abs(wrap180(b.h - prevH)); prevH = b.h; if (k % 2 === 0) hist.push(b.h);
      }
      drawDial(b, tg);
      U.lab && 0;
      var e = wrap180(tg - b.h);
      info.innerHTML = "Heading now <b>" + fx(b.h, 0) + "°</b> · real error <b>" + fx(e, 0) + "°</b> · angle turned <b>" + fx(turned, 0) + "°</b>";
      var lg = cv; var g = lg.getContext("2d"); g.clearRect(0, 0, 420, 200); g.strokeStyle = "rgba(148,163,184,.3)"; g.beginPath(); for (var q = 0; q <= 360; q += 90) { var yy = 190 - q / 360 * 180; g.moveTo(30, yy); g.lineTo(415, yy); } g.stroke();
      g.fillStyle = css(host, "--muted", "#94a3b8"); g.font = "11px sans-serif"; g.textAlign = "right"; for (q = 0; q <= 360; q += 90) g.fillText(q + "°", 28, 194 - q / 360 * 180);
      g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath(); hist.forEach(function (v, i) { var x = 30 + i * 385 / 160, y = 190 - v / 360 * 180; if (i && Math.abs(v - hist[i - 1]) < 180) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
      if (t < 16 && hist.length < 160) anim = requestAnimationFrame(frame);
      else {
        var ok = Math.abs(e) < 3;
        info.innerHTML += "<br>" + (ok ? (turned < 60 ? "✅ It took the short way: " + fx(turned, 0) + "° only." : "It arrived, but took the long way: " + fx(turned, 0) + "°. That is why we need wrap180.") : "It has not settled on the target yet. Raise Kp or Kd.");
        if (ok && wr && turned < 60 && tg >= 0 && tg <= 40) S.short = 1;
        if (!wr && turned > 300) S.long = 1;
        U.emit("vh_heading", S);
      }
    })();
  };
  drawDial(new Boat(0, 0, 350), 10);
};

/* ============================================================ C51: distance and bearing on a map */
L.vh_bearing = function (host) {
  U.lab(host, "Distance and bearing to a point");
  el("p", "note", "The boat is in the centre. Click the map to place the target. Each square is 100 metres. North is up.", host);
  var S = {}, home = { lat: 35.0, lon: 35.0 }, R = 6371000, tg = null;
  var cv = el("canvas", "vh-cv", null, host); cv.width = 640; cv.height = 360; cv.style.cursor = "crosshair";
  var info = el("div", "fll-msg", "", host), code = el("div", "code", "", host); code.dir = "ltr";
  var SC = 0.5; /* px per metre */
  function draw() {
    var g = cv.getContext("2d"), W = 640, H = 360, fg = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, W, H);
    g.strokeStyle = "rgba(148,163,184,.2)"; g.lineWidth = 1; g.beginPath();
    for (var x = W / 2 % 50; x < W; x += 50) { g.moveTo(x, 0); g.lineTo(x, H); } for (var y = H / 2 % 50; y < H; y += 50) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
    g.fillStyle = fg; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("N ↑", W / 2, 14);
    drawBoat(g, function (x) { return W / 2 + x * SC; }, function (y) { return H / 2 - y * SC; }, { x: 0, y: 0, h: 0 }, "#f59e0b", 12);
    if (!tg) { info.innerHTML = "Click the map."; return; }
    var X = W / 2 + tg.e * SC, Y = H / 2 - tg.n * SC;
    g.strokeStyle = "#34d399"; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(X, Y); g.stroke();
    g.setLineDash([4, 4]); g.strokeStyle = fg; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(X, H / 2); g.lineTo(X, Y); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#34d399"; g.beginPath(); g.arc(X, Y, 6, 0, 7); g.fill();
    var lat = home.lat + tg.n / R * 180 / Math.PI, lon = home.lon + tg.e / (R * Math.cos(home.lat * Math.PI / 180)) * 180 / Math.PI;
    var d = Math.hypot(tg.n, tg.e), b = bearing(0, 0, tg.e, tg.n);
    info.innerHTML = "North <b>" + fx(tg.n, 0) + " m</b> · east <b>" + fx(tg.e, 0) + " m</b> · distance <b>" + fx(d, 0) + " m</b> · bearing <b>" + fx(b, 1) + "°</b>";
    code.textContent = "home   = (" + home.lat.toFixed(6) + ", " + home.lon.toFixed(6) + ")\ntarget = (" + lat.toFixed(6) + ", " + lon.toFixed(6) + ")\nnorth = dLat * R                = " + fx(tg.n, 1) + " m\neast  = dLon * R * cos(lat)     = " + fx(tg.e, 1) + " m\ndistance = sqrt(north² + east²) = " + fx(d, 1) + " m\nbearing  = atan2(east, north)   = " + fx(b, 1) + "°";
    if (b >= 85 && b <= 95) S.east = 1; if (b > 180 && b < 270) S.sw = 1; if (d > 400) S.far = 1; U.emit("vh_bearing", S);
  }
  cv.addEventListener("click", function (ev) { var r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * 640 / r.width, y = (ev.clientY - r.top) * 360 / r.height; tg = { e: (x - 320) / SC, n: (180 - y) / SC }; draw(); });
  draw();
};

/* ============================================================ C52/C53: waypoint missions */
function missionLab(host, cap) {
  var name = cap ? "vh_boatsim" : "vh_mission";
  U.lab(host, cap ? "The full simulation: mission, return and emergencies" : "Following waypoints");
  el("p", "note", cap ? "The boat carries out the mission on its own. While it runs, cut the link or drain the battery, and watch how it decides to return to the launch point."
    : "Click the map to add points, or use the ready-made route. The water current pushes the boat east. Compare heading straight for the point with following the line between points.", host);
  var S = {}, C = { mode: "line" }, WP0 = [[0, 80], [70, 80], [70, 0], [0, 0]], wps = WP0.map(function (p) { return p.slice(); }), run = null, anim = 0;
  var cfg = el("div", "vl-cfg", null, host);
  if (!cap) U.seg(cfg, [["aim", "Head for the point"], ["line", "Follow the line"]], C.mode, function (v) { C.mode = v; }, "mode");
  var ct = U.controls(host, [{ id: "rad", label: "Acceptance radius", min: 1, max: 20, value: 5, fmt: function (v) { return v + " m"; } },
                             { id: "cur", label: "Water current towards the east", min: 0, max: 0.8, step: 0.05, value: cap ? 0.3 : 0.4, fmt: function (v) { return fx(v, 2) + " m/s"; } }]);
  var row = el("div", "seg vh-btns", null, host), bGo = btn(row, "▶ Run the mission", "btn primary"), bRst = btn(row, "↺ Ready-made route");
  var bLink, bBat; if (cap) { bLink = btn(row, "📡 Cut the link"); bBat = btn(row, "🔋 Drain the battery"); }
  var cv = el("canvas", "vh-cv", null, host); cv.width = 640; cv.height = 360; if (!cap) cv.style.cursor = "crosshair";
  var info = el("div", "fll-msg", "", host), lg = cap ? el("div", "vh-log", "", host) : null, log = [];
  function addLog(m) { if (!lg) return; log.unshift(m); log = log.slice(0, 6); lg.innerHTML = log.map(function (x) { return "<div>" + x + "</div>"; }).join(""); }
  var SC = 2.2, OX = 170, OY = 300;
  function X(x) { return OX + x * SC; } function Y(y) { return OY - y * SC; }
  function draw() {
    var g = cv.getContext("2d"), fg = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, 640, 360);
    g.strokeStyle = "rgba(148,163,184,.16)"; g.beginPath(); for (var x = -60; x <= 200; x += 20) { g.moveTo(X(x), 0); g.lineTo(X(x), 360); } for (var y = -40; y <= 140; y += 20) { g.moveTo(0, Y(y)); g.lineTo(640, Y(y)); } g.stroke();
    var cur = ct.v("cur"); if (cur > 0) { g.fillStyle = "rgba(56,189,248,.5)"; g.font = "12px sans-serif"; g.textAlign = "left"; g.fillText("current → " + fx(cur, 2) + " m/s", 8, 16); }
    g.setLineDash([5, 5]); g.strokeStyle = fg; g.beginPath(); g.moveTo(X(0), Y(0)); wps.forEach(function (p) { g.lineTo(X(p[0]), Y(p[1])); }); g.stroke(); g.setLineDash([]);
    var rad = ct.v("rad");
    wps.forEach(function (p, i) { g.strokeStyle = run && run.idx === i ? "#34d399" : "rgba(148,163,184,.7)"; g.beginPath(); g.arc(X(p[0]), Y(p[1]), Math.max(3, rad * SC), 0, 7); g.stroke(); g.fillStyle = fg; g.textAlign = "center"; g.fillText(String(i + 1), X(p[0]), Y(p[1]) - rad * SC - 4); });
    g.fillStyle = "#60a5fa"; g.fillRect(X(0) - 4, Y(0) - 4, 8, 8); g.fillText("H", X(0) - 10, Y(0) + 14);
    if (run) {
      g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.beginPath(); run.trail.forEach(function (p, i) { if (i) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); }); g.stroke(); g.lineWidth = 1;
      if (run.aim) { g.fillStyle = "#34d399"; g.beginPath(); g.arc(X(run.aim[0]), Y(run.aim[1]), 3, 0, 7); g.fill(); }
      drawBoat(g, X, Y, run.b, "#f59e0b", 10);
    }
  }
  function startRun() {
    cancelAnimationFrame(anim);
    run = { b: new Boat(0, 0, 0), idx: 0, t: 0, trail: [[0, 0]], xte: 0, onWp: 0, mode: "mission", link: true, lost: 0, bat: 100, prev: [0, 0], aim: null, done: false };
    addLog("▶ The mission has started.");
    var rad = ct.v("rad"), cur = ct.v("cur"), mode = cap ? "line" : C.mode;
    S.lastMode = mode; S.lastCur = cur;
    (function frame() {
      for (var k = 0; k < 12 && !run.done; k++) {
        var b = run.b, dt = 0.05, tgt, A;
        if (cap) {
          run.bat -= dt * 0.12;
          if (!run.link) { run.lost += dt; if (run.lost > 3 && run.mode === "mission") { run.mode = "rtl"; addLog("🛟 No link for 3 seconds: returning to the launch point."); S.rtlLink = 1; } }
          if (run.bat < 25 && run.mode === "mission") { run.mode = "rtl"; addLog("🔋 Battery at 25%: returning to the launch point."); S.rtlBat = 1; }
        }
        if (run.mode === "rtl") { tgt = [0, 0]; A = [b.x, b.y]; }
        else { tgt = wps[run.idx]; A = run.idx ? wps[run.idx - 1] : [0, 0]; }
        var aim = tgt;
        var dx = tgt[0] - A[0], dy = tgt[1] - A[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
        var px = b.x - A[0], py = b.y - A[1], along = px * ux + py * uy, xte = px * uy - py * ux;
        if (mode === "line" && run.mode !== "rtl") { var s = Math.min(len, Math.max(0, along) + 12); aim = [A[0] + ux * s, A[1] + uy * s]; }
        if (run.mode !== "rtl") run.xte = Math.max(run.xte, Math.abs(xte));
        run.aim = aim;
        var d = Math.hypot(tgt[0] - b.x, tgt[1] - b.y), err = wrap180(bearing(b.x, b.y, aim[0], aim[1]) - b.h);
        var turn = clamp(0.02 * err, -1, 1), base = 0.8; if (d < 15) base = 0.3 + 0.5 * d / 15; if (Math.abs(err) > 60) base = 0.1;
        b.step(mix(base, turn), dt, cur, 0); run.t += dt; run.onWp += dt;
        if (d <= rad) {
          if (run.mode === "rtl" || run.idx === wps.length - 1 && wps[wps.length - 1][0] === 0 && wps[wps.length - 1][1] === 0) {
            run.done = true; S.done = 1;
            if (cap) { addLog(run.mode === "rtl" ? "🏠 Reached the launch point and stopped the motors." : "✅ Completed the mission and returned."); if (run.mode === "rtl") S.home = 1; else S.full = 1; }
          } else { addLog("📍 Reached point " + (run.idx + 1) + "."); run.idx++; run.onWp = 0; if (run.idx >= wps.length) { run.mode = "rtl"; addLog("All points done: returning."); } }
        }
        if (run.onWp > 90) { run.done = true; run.circle = true; S.circled = 1; }
        if (k % 4 === 0) run.trail.push([b.x, b.y]);
      }
      draw();
      var st = run.circle ? "⚠ Circling point " + (run.idx + 1) + " without reaching it: near the point the boat slows down, so the current becomes stronger than it. The fix: a minimum speed no lower than the current, or a larger acceptance radius."
        : run.done ? "✅ Mission finished in <b>" + fx(run.t, 0) + " s</b>" : "Time <b>" + fx(run.t, 0) + " s</b> · current point <b>" + (run.mode === "rtl" ? "Return" : run.idx + 1) + "</b>";
      info.innerHTML = st + " · largest deviation from the planned line <b>" + fx(run.xte, 1) + " m</b>" + (cap ? " · battery <b>" + fx(Math.max(0, run.bat), 0) + "%</b> · link <b>" + (run.link ? "connected" : "lost") + "</b>" : "");
      if (run.done && !cap) {
        if (!run.circle && mode === "line" && cur >= 0.4 && run.xte < 6) S.lineGood = 1;
        if (!run.circle && mode === "aim" && cur >= 0.4) S.aimCur = 1;
        info.innerHTML += "<br>" + (mode === "aim" && cur > 0.2 ? "In \"head for the point\" mode the current pushes the boat sideways, so it corrects its heading late and draws an arc away from the line." : mode === "line" ? "In \"follow the line\" mode it aims at a point ahead on the line itself, so it returns to it whenever the current pushes it." : "");
      }
      U.emit(name, S);
      if (!run.done && run.t < 400) anim = requestAnimationFrame(frame);
    })();
  }
  bGo.onclick = startRun;
  bRst.onclick = function () { cancelAnimationFrame(anim); run = null; wps = WP0.map(function (p) { return p.slice(); }); draw(); info.textContent = ""; };
  if (cap) {
    bLink.onclick = function () { if (!run) return; run.link = !run.link; run.lost = 0; bLink.textContent = run.link ? "📡 Cut the link" : "📡 Restore the link"; addLog(run.link ? "📡 The link is back." : "📡 The link was lost."); };
    bBat.onclick = function () { if (run) { run.bat = 26; addLog("🔋 The battery suddenly dropped to 26%."); } };
  } else {
    var cleared = false;
    cv.addEventListener("click", function (ev) {
      if (run && !run.done) return; var r = cv.getBoundingClientRect(), x = ((ev.clientX - r.left) * 640 / r.width - OX) / SC, y = (OY - (ev.clientY - r.top) * 360 / r.height) / SC;
      if (!cleared || run) { wps = []; cleared = true; run = null; } wps.push([Math.round(x), Math.round(y)]); draw(); info.textContent = "Points: " + wps.length + ". Press \"Run the mission\". The mission ends at the last point, or by returning to H.";
    });
  }
  draw();
}
L.vh_mission = function (host) { missionLab(host, false); };
L.vh_boatsim = function (host) { missionLab(host, true); };
})();

/* ======================= part 3: the quadcopter ======================= */
(function () {
"use strict";
var L = window.LABS, U = window.U;
function el(t, c, h, p) { return U.el(t, c, h, p); }
function btn(p, t, c) { var b = el("button", c || "btn", t, p); b.type = "button"; return b; }
function css(host, v, d) { var x = getComputedStyle(host).getPropertyValue(v).trim(); return x || d; }
function fx(v, d) { return (+v).toFixed(d == null ? 1 : d); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function cv(p, w, h) { var c = el("canvas", "vh-cv", null, p); c.width = w; c.height = h; return c; }
function quadMix(T, r, p, y) {
  var m = [T + r + p - y, T - r + p + y, T + r - p + y, T - r - p - y], hi = Math.max.apply(null, m), lo = Math.min.apply(null, m), s = hi > 1 ? 1 - hi : (lo < 0 ? -lo : 0);
  return m.map(function (v) { return clamp(v + s, 0, 1); });
}
function plot(c, series, o) {
  var g = c.getContext("2d"), W = c.width, H = c.height, host = c.parentNode, fg = css(host, "--muted", "#94a3b8"); g.clearRect(0, 0, W, H);
  var lo = o.lo, hi = o.hi, n = o.n, L0 = 40, R0 = W - 8, T0 = 8, B0 = H - 18;
  var X = function (i) { return L0 + (R0 - L0) * i / (n - 1); }, Y = function (v) { return B0 - (B0 - T0) * (v - lo) / (hi - lo); };
  g.strokeStyle = "rgba(148,163,184,.22)"; g.fillStyle = fg; g.font = "12px sans-serif"; g.textAlign = "right";
  for (var k = 0; k <= 4; k++) { var v = lo + (hi - lo) * k / 4; g.beginPath(); g.moveTo(L0, Y(v)); g.lineTo(R0, Y(v)); g.stroke(); g.fillText(fx(v, 0), L0 - 4, Y(v) + 4); }
  if (o.ref != null) { g.setLineDash([5, 4]); g.strokeStyle = fg; g.beginPath(); g.moveTo(L0, Y(o.ref)); g.lineTo(R0, Y(o.ref)); g.stroke(); g.setLineDash([]); }
  if (o.xl) { g.textAlign = "left"; g.fillText(o.xl, L0, H - 3); }
  series.forEach(function (s) { g.strokeStyle = s.c; g.lineWidth = s.w || 2; g.beginPath(); s.d.forEach(function (v, i) { var y = clamp(Y(v), T0 - 4, B0 + 4); if (i) g.lineTo(X(i), y); else g.moveTo(X(i), y); }); g.stroke(); });
  var lg = c._lg || (c._lg = el("div", "vh-legend", "", host)); if (lg.previousSibling !== c) host.insertBefore(lg, c.nextSibling);
  lg.innerHTML = series.filter(function (s) { return s.n; }).map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + s.n + "</span>"; }).join("");
}

/* ============================================================ C54: the quad mixer */
L.vh_quadmix = function (host) {
  U.lab(host, "The mixer: how does the aircraft move just by changing its motor speeds?");
  el("p", "note", "View from above, with the front at the top. Move each command on its own, and watch which motors speed up, which slow down, and what the aircraft does.", host);
  var S = {};
  var ct = U.controls(host, [
    { id: "T", label: "Throttle", min: 0, max: 100, value: 50, fmt: function (v) { return v + "%"; } },
    { id: "r", label: "Roll, sideways rotation", min: -30, max: 30, value: 0, fmt: function (v) { return (v > 0 ? "+" : "") + v + "%"; } },
    { id: "p", label: "Pitch, forward tilt", min: -30, max: 30, value: 0, fmt: function (v) { return (v > 0 ? "+" : "") + v + "%"; } },
    { id: "y", label: "Yaw, rotation around the axis", min: -30, max: 30, value: 0, fmt: function (v) { return (v > 0 ? "+" : "") + v + "%"; } }], draw);
  var c = cv(host, 640, 300), info = el("div", "fll-msg", "", host), t0 = performance.now();
  var POS = [[-1, -1, "FL", 1], [1, -1, "FR", -1], [-1, 1, "RL", -1], [1, 1, "RR", 1]]; /* x, y (y down = rear), name, spin: 1 = CW */
  function draw() {
    var T = ct.v("T") / 100, r = ct.v("r") / 100, p = ct.v("p") / 100, y = ct.v("y") / 100, m = quadMix(T, r, p, y);
    var g = c.getContext("2d"), fg = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 640, 300);
    var cx = 200, cy = 150, d = 85, now = (performance.now() - t0) / 1000;
    g.strokeStyle = fg; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - d, cy - d); g.lineTo(cx + d, cy + d); g.moveTo(cx + d, cy - d); g.lineTo(cx - d, cy + d); g.stroke();
    g.fillStyle = "#f59e0b"; g.beginPath(); g.moveTo(cx, cy - 34); g.lineTo(cx + 12, cy - 14); g.lineTo(cx - 12, cy - 14); g.closePath(); g.fill();
    POS.forEach(function (q, i) {
      var x = cx + q[0] * d, yy = cy + q[1] * d, v = m[i];
      g.fillStyle = "rgba(52,211,153," + (0.15 + v * 0.6) + ")"; g.beginPath(); g.arc(x, yy, 30 + v * 16, 0, 7); g.fill();
      g.save(); g.translate(x, yy); g.rotate(q[3] * now * (2 + v * 14)); g.strokeStyle = tx; g.lineWidth = 3; g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.stroke(); g.restore();
      g.fillStyle = tx; g.font = "bold 12px sans-serif"; g.textAlign = "center"; g.fillText(q[2] + " " + (q[3] > 0 ? "CW" : "CCW"), x, yy + q[1] * 54 + 4); g.fillText(Math.round(v * 100) + "%", x, yy + 4);
    });
    /* resulting motion */
    var bx = 430, by = 40; g.textAlign = "left"; g.fillStyle = tx; g.font = "13px sans-serif";
    var lines = [];
    var rr = ((m[0] + m[2]) - (m[1] + m[3])) / 2, pp = ((m[0] + m[1]) - (m[2] + m[3])) / 2, yy2 = ((m[1] + m[2]) - (m[0] + m[3])) / 2, tt = (m[0] + m[1] + m[2] + m[3]) / 4;
    lines.push(["Roll", rr > 0.01 ? "→ right" : rr < -0.01 ? "← left" : "level"]);
    lines.push(["Pitch", pp > 0.01 ? "↑ nose up" : pp < -0.01 ? "↓ nose down" : "level"]);
    lines.push(["Yaw", yy2 > 0.01 ? "↻ nose right" : yy2 < -0.01 ? "↺ nose left" : "steady"]);
    lines.push(["Thrust", Math.round(tt * 100) + "%"]);
    lines.forEach(function (l, i) { g.fillStyle = fg; g.fillText(l[0], bx, by + i * 34); g.fillStyle = tx; g.fillText(l[1], bx + 70, by + i * 34); });
    var only = function (k) { return ["r", "p", "y"].every(function (z) { return z === k ? Math.abs(ct.v(z)) >= 10 : ct.v(z) === 0; }); };
    if (only("r") && ct.v("r") > 0) S.rollR = 1; if (only("p") && ct.v("p") < 0) S.noseDown = 1; if (only("y") && ct.v("y") < 0) S.yawL = 1;
    var sat = Math.max.apply(null, m) >= 1 || Math.min.apply(null, m) <= 0;
    if (sat && (r || p || y)) S.sat = 1;
    info.innerHTML = sat ? "⚠ One motor reached its limit, so the mixer shifted all four together to keep the difference between them: balance matters more than thrust." :
      "Roll: the left side faster → it tilts right. Pitch: the two rear faster → the nose dips and it moves forward. Yaw: the CCW propellers faster → the frame turns clockwise.";
    U.emit("vh_quadmix", S);
  }
  draw();
  var tk = setInterval(function () { if (!document.body.contains(host)) return clearInterval(tk); draw(); }, 50);
};

/* ============================================================ C55: cascaded control on a test rig */
L.vh_cascade = function (host) {
  U.lab(host, "Two nested loops: angle, then rotation rate");
  el("p", "note", "One axis of the aircraft mounted on a test rig. We ask for a 20° tilt. The outer loop turns the angle error into a desired rotation rate, and the inner loop achieves that rate using the gyroscope reading.", host);
  var S = {};
  var ct = U.controls(host, [
    { id: "ka", label: "Outer: Kangle", min: 1, max: 16, step: 0.5, value: 4, fmt: function (v) { return fx(v); } },
    { id: "kr", label: "Inner: Krate", min: 1, max: 14, step: 0.5, value: 2, fmt: function (v) { return fx(v); } },
    { id: "ki", label: "Inner: Ki", min: 0, max: 60, value: 0, fmt: function (v) { return fx(v, 0); } }], run);
  var ck = U.checks(host, [{ id: "imb", label: "Unbalanced frame (shifted battery)", value: false }, { id: "gust", label: "A gust at second 2", value: true }], run);
  var c = cv(host, 640, 240), info = el("div", "fll-msg", "", host);
  function run() {
    var kA = ct.v("ka"), kR = ct.v("kr"), ki = ct.v("ki"), imb = ck.v("imb"), gust = ck.v("gust");
    var dt = 0.002, th = 0, w = 0, ue = 0, I = 0, sp = 20, pk = -1e9, ang = [], rt = [];
    for (var i = 0; i < 2000; i++) {
      var t = i * dt, dist = (gust && t > 2 && t < 2.1 ? 800 : 0) + (imb ? -150 : 0);
      var rs = clamp(kA * (sp - th), -300, 300), e = rs - w, u = (kR * e + ki * I) / 1000, us = clamp(u, -1, 1); if (us === u) I += e * dt;
      ue += (us - ue) * dt / 0.03; w += (2000 * ue - w + dist) * dt; th += w * dt;
      if (t < 2) pk = Math.max(pk, th);
      if (i % 5 === 0) { ang.push(th); rt.push(rs / 10); }
    }
    var settle = 0; for (var k = 199; k >= 0; k--) if (Math.abs(ang[k] - sp) > 1) { settle = (k + 1) * 5 * dt; break; }
    var os = Math.max(0, (pk - sp) / sp * 100), fin = ang[ang.length - 1], err = sp - fin;
    plot(c, [{ d: rt, c: "rgba(245,158,11,.6)", n: "Rate requested by the outer loop ÷ 10 (°/s)", w: 1.5 }, { d: ang, c: "#34d399", n: "Angle °", w: 2.5 }], { lo: -10, hi: 40, ref: 20, n: ang.length, xl: "Time: 4 seconds →" });
    var tip = os > 20 ? "Large overshoot: the outer loop asks for more rate than the inner one can follow. Lower Kangle or raise Krate." :
      settle > 1.5 ? "Slow: raise Krate first so the inner loop becomes fast, then raise Kangle." :
      Math.abs(err) > 0.5 ? "It stays away from 20° because the shifted weight keeps pushing it. Add Ki in the inner loop." :
      "Good: fast and steady, and it recovers after the gust.";
    info.innerHTML = "Overshoot <b>" + fx(os, 0) + "%</b> · settling within ±1° <b>" + fx(settle, 2) + " s</b> · final error <b>" + fx(err, 2) + "°</b><br>" + tip;
    if (!imb && os < 10 && settle < 1) S.tuned = 1;
    if (imb && Math.abs(err) < 0.5 && os < 15) S.imbFixed = 1;
    U.emit("vh_cascade", S);
  }
  run();
};

/* ============================================================ C56: gyro filtering */
L.vh_lpf = function (host) {
  U.lab(host, "Filtering the gyroscope: removing motor vibration");
  el("p", "note", "Gyroscope reading = the aircraft's real motion + fast motor vibration. The filter removes the vibration, but every filter delays the signal a little, and delay is the enemy of control.", host);
  var S = {};
  var ct = U.controls(host, [{ id: "fc", label: "Filter cutoff frequency", min: 5, max: 300, value: 150, fmt: function (v) { return v + " Hz"; } },
                             { id: "fv", label: "Motor vibration frequency", min: 80, max: 400, step: 10, value: 150, fmt: function (v) { return v + " Hz"; } }], run);
  var ck = U.checks(host, [{ id: "notch", label: "Notch filter at the motor frequency", value: false }], run);
  var c = cv(host, 640, 240), info = el("div", "fll-msg", "", host);
  function run() {
    var fc = ct.v("fc"), fv = ct.v("fv"), notch = ck.v("notch"), dt = 0.0005, N = 1200;
    var a = dt / (1 / (2 * Math.PI * fc) + dt), y = 0, raw = [], flt = [], tru = [];
    for (var i = 0; i < N; i++) {
      var t = i * dt, truth = 100 * Math.sin(2 * Math.PI * 3 * t), vib = notch ? 0 : 40 * Math.sin(2 * Math.PI * fv * t), x = truth + vib + 40 * (notch ? 0.02 : 0) * Math.sin(2 * Math.PI * fv * t);
      y = i ? y + a * (x - y) : x;
      if (i % 2 === 0) { raw.push(truth + 40 * Math.sin(2 * Math.PI * fv * t)); flt.push(y); tru.push(truth); }
    }
    var resid = (notch ? 0.8 : 40) / Math.sqrt(1 + Math.pow(fv / fc, 2)), delay = 1000 / (2 * Math.PI * fc);
    plot(c, [{ d: raw, c: "rgba(248,113,113,.55)", n: "Raw gyroscope reading", w: 1 }, { d: tru, c: css(host, "--text", "#e5e7eb"), n: "Real motion", w: 1.2 }, { d: flt, c: "#34d399", n: "After the filter", w: 2.2 }], { lo: -150, hi: 150, n: raw.length, xl: "Time: 0.6 seconds →" });
    info.innerHTML = "Remaining vibration <b>" + fx(resid) + "</b> of 40 · approximate delay <b>" + fx(delay) + " ms</b><br>" +
      (notch ? "The notch filter removes almost only the motor frequency, so the ordinary filter's cutoff can be raised and the delay reduced." :
       fc > fv / 2 ? "The cutoff is close to the vibration: most of it reaches PID, so the motors heat up and buzz." :
       delay > 10 ? "Little vibration, but a large delay: the aircraft will oscillate because the correction arrives late." : "An acceptable balance between removing vibration and delay.");
    if (!notch && resid < 8 && delay < 8) S.balanced = 1;
    if (notch && fc >= 80 && resid < 2) S.notch = 1;
    U.emit("vh_lpf", S);
  }
  run();
};

/* ============================================================ C57: arming and flight phases */
L.vh_flightsm = function (host) {
  U.lab(host, "Flight phases: arm, take off, hover, land");
  el("p", "note", "Try the complete flight sequence, then try the mistakes: arming while tilted, or losing the signal in the air.", host);
  var S = {}, st = { s: "DISARMED", alt: 0, tgt: 0, link: true, t: 0 }, log = [], seq = {};
  var NAMES = { DISARMED: "Disarmed", IDLE: "Armed on the ground", TAKEOFF: "Boot", HOVER: "Steady hover", LANDING: "Landing", FAILSAFE: "Failsafe: automatic landing", RTH: "Failsafe: return then land" };
  var box = el("div", "vh-state", "", host), ck = U.checks(host, [{ id: "tilt", label: "The aircraft on ground tilted by 30°", value: false }, { id: "gps", label: "GPS working", value: false }]);
  var row = el("div", "seg vh-btns", null, host), bA = btn(row, "🔓 Arm", "btn primary"), bT = btn(row, "🛫 Take off to 3 m"), bL = btn(row, "🛬 Land"), bD = btn(row, "🔒 Disarm"), bK = btn(row, "📡 Cut the signal");
  var c = cv(host, 640, 200), lg = el("div", "vh-log", "", host), hist = [];
  function add(m) { log.unshift(m); log = log.slice(0, 6); lg.innerHTML = log.map(function (x) { return "<div>" + x + "</div>"; }).join(""); }
  function render() {
    var bad = /FAILSAFE|RTH/.test(st.s); box.className = "vh-state " + (bad ? "bad" : st.s === "DISARMED" ? "" : "ok");
    box.innerHTML = "State: <b>" + NAMES[st.s] + "</b> · altitude: <b>" + fx(st.alt) + " m</b> · signal: " + (st.link ? "connected" : "<b>lost</b>");
    plot(c, [{ d: hist.length ? hist : [0], c: "#34d399", n: "Altitude (m)", w: 2.5 }], { lo: 0, hi: 4, n: Math.max(2, 200), xl: "Last 20 seconds →" });
    U.emit("vh_flightsm", S);
  }
  bA.onclick = function () {
    if (st.s !== "DISARMED") return add("Already armed.");
    if (ck.v("tilt")) { S.tiltRefused = 1; add("✋ Arming refused: the aircraft is not level. If it took off it would flip at once."); return render(); }
    if (!st.link) { add("✋ Arming refused: no signal."); return render(); }
    st.s = "IDLE"; seq = { armed: 1 }; add("✅ Armed: the motors spin slowly, and the PID integral is paused while on the ground.");
    render();
  };
  bT.onclick = function () { if (st.s !== "IDLE" && st.s !== "HOVER") return add("Arm first, with the aircraft on the ground."); st.s = "TAKEOFF"; st.tgt = 3; seq.takeoff = 1; add("🛫 Take-off: the throttle rises gradually until it leaves the ground, then the integral is enabled."); render(); };
  bL.onclick = function () { if (!/HOVER|TAKEOFF/.test(st.s)) return add("It is not in the air."); st.s = "LANDING"; seq.land = 1; add("🛬 Landing at a steady slow speed."); render(); };
  bD.onclick = function () {
    if (st.alt > 0.05) { add("⛔ Disarming refused in the air: the motors would stop and the aircraft would fall. Land first."); S.noDisarmAir = 1; return render(); }
    st.s = "DISARMED"; add("🔒 Disarmed."); if (seq.armed && seq.takeoff && seq.land && seq.hover) S.full = 1; render();
  };
  bK.onclick = function () {
    st.link = !st.link; bK.textContent = st.link ? "📡 Cut the signal" : "📡 Restore the signal";
    if (!st.link && /TAKEOFF|HOVER|LANDING/.test(st.s)) { st.s = ck.v("gps") ? "RTH" : "FAILSAFE"; add(ck.v("gps") ? "🛟 Signal lost: returning to the take-off point, then landing." : "🛟 Signal lost and no GPS: slow automatic landing in place. Stopping the motors at once means falling."); S.fs = 1; }
    else add(st.link ? "📡 The signal is back." : "📡 The signal was lost.");
    render();
  };
  var tk = setInterval(function () {
    if (!document.body.contains(host)) return clearInterval(tk);
    var dt = 0.1, s = st.s;
    if (s === "TAKEOFF") { st.alt = Math.min(st.tgt, st.alt + 0.8 * dt); if (st.alt >= st.tgt - 0.01) { st.s = "HOVER"; seq.hover = 1; add("🚁 Steady hover at 3 m."); } }
    else if (s === "LANDING" || s === "FAILSAFE" || s === "RTH") {
      st.t += dt; if (s === "RTH" && st.t < 3) { } else st.alt = Math.max(0, st.alt - 0.5 * dt);
      if (st.alt <= 0) { st.t = 0; add(s === "LANDING" ? "✅ Landed. You can disarm." : "✅ Landed safely, and stopped the motors automatically."); if (s !== "LANDING") { S.fsLanded = 1; st.s = "DISARMED"; } else st.s = "IDLE"; }
    }
    hist.push(st.alt); if (hist.length > 200) hist.shift();
    render();
  }, 100);
  render();
};

/* ============================================================ C58: side-view quad simulator */
L.vh_quadsim = function (host) {
  U.lab(host, "Fly it: a side-view quadcopter simulator");
  el("p", "note", "Thrust lifts the aircraft, and tilt moves it sideways. With \"self-levelling\" the stick asks for an angle; without it, it asks for a rotation rate, so the aircraft stays tilted until you bring it back.", host);
  var S = {};
  var ct = U.controls(host, [{ id: "thr", label: "Propulsion", min: 0, max: 100, value: 0, fmt: function (v) { return v + "%"; } },
                             { id: "st", label: "Side stick", min: -30, max: 30, value: 0, fmt: function (v) { return (v > 0 ? "+" : "") + v; } }]);
  var ck = U.checks(host, [{ id: "lvl", label: "Self-levelling, Angle mode", value: true }, { id: "alt", label: "Altitude hold (throttle becomes climb rate)", value: false }]);
  var row = el("div", "seg vh-btns", null, host), bG = btn(row, "💨 Gust"), bR = btn(row, "↺ Reset the aircraft");
  var c = cv(host, 640, 320), info = el("div", "fll-msg", "", host);
  var q, trail, hov, gust = 0, gustT = -1;
  function reset() { q = { x: 0, z: 0, vx: 0, vz: 0, phi: 0, w: 0, ue: 0, I: 0, t: 0 }; trail = []; hov = 0; }
  reset(); bR.onclick = reset; bG.onclick = function () { gust = 1; gustT = q.t; };
  var tk = setInterval(function () {
    if (!document.body.contains(host)) return clearInterval(tk);
    var lvl = ck.v("lvl"), alt = ck.v("alt"), thr = ct.v("thr") / 100, stk = ct.v("st");
    for (var k = 0; k < 25; k++) {
      var dt = 0.002, rs = lvl ? clamp(8 * (stk - q.phi), -300, 300) : stk * 5;
      var e = rs - q.w, u = (8 * e + 30 * q.I) / 1000, us = clamp(u, -0.5, 0.5); if (us === u) q.I += e * dt;
      var T = alt ? clamp(0.5 + (thr - 0.5) * 0.8 - 0.3 * q.vz, 0, 1) : thr;
      if (q.z <= 0 && T < 0.5) { q.I = 0; us = 0; }
      q.ue += (us - q.ue) * dt / 0.03; var ground = q.z <= 0 && T <= 0.5;
      var dist = gust && q.t - gustT < 0.1 ? 900 : 0; if (gust && q.t - gustT >= 0.1) gust = 0;
      q.w = ground ? 0 : q.w + (2000 * q.ue - q.w + dist) * dt; q.phi = ground ? 0 : q.phi + q.w * dt;
      var acc = 2 * 9.81 * T, a = q.phi * Math.PI / 180;
      q.vx += (acc * Math.sin(a) - 0.4 * q.vx) * dt; q.vz += (acc * Math.cos(a) - 9.81 - 0.4 * q.vz) * dt;
      q.x += q.vx * dt; q.z += q.vz * dt; if (q.z < 0) { q.z = 0; q.vz = Math.max(0, q.vz); q.vx *= 0.9; }
      q.t += dt;
    }
    if (Math.abs(q.z - 5) < 1 && Math.abs(q.vz) < 0.5) hov += 0.05; else hov = 0;
    if (hov > 5) S.hover = 1;
    if (q.x >= 10 && Math.abs(q.vx) < 0.3 && q.z > 1) S.move = 1;
    if (gustT >= 0 && lvl && q.t - gustT > 1 && q.t - gustT < 1.2 && Math.abs(q.phi - stk) < 2 && q.z > 0.5) S.gust = 1;
    trail.push([q.x, q.z]); if (trail.length > 400) trail.shift();
    var g = c.getContext("2d"), fg = css(host, "--muted", "#94a3b8"), tx = css(host, "--text", "#e5e7eb"); g.clearRect(0, 0, 640, 320);
    var SC = 18, pan = Math.max(0, q.x * SC - 400), gy = 290 + Math.max(0, q.z * SC - 200);
    var X = function (x) { return 120 + x * SC - pan; };
    var Y = function (z) { return gy - z * SC; };
    g.strokeStyle = fg; g.beginPath(); g.moveTo(0, gy); g.lineTo(640, gy); g.stroke();
    g.fillStyle = fg; g.font = "11px sans-serif"; g.textAlign = "center";
    for (var m = 0; m <= 40; m += 5) { var px = X(m); if (px > 0 && px < 640) { g.fillRect(px, gy, 1, 6); g.fillText(m + " m", px, gy + 18); } }
    g.setLineDash([4, 4]); g.strokeStyle = "rgba(148,163,184,.5)"; g.beginPath(); g.moveTo(0, Y(5)); g.lineTo(640, Y(5)); g.stroke(); g.setLineDash([]); g.textAlign = "left"; g.fillText("5 m", 4, Y(5) - 4);
    g.strokeStyle = "rgba(245,158,11,.6)"; g.lineWidth = 1.5; g.beginPath(); trail.forEach(function (p, i) { if (i) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); }); g.stroke();
    g.save(); g.translate(X(q.x), Y(q.z) - 6); g.rotate(q.phi * Math.PI / 180); g.fillStyle = "#f59e0b"; g.fillRect(-34, -4, 68, 8); g.fillStyle = tx; g.fillRect(-40, -10, 14, 4); g.fillRect(26, -10, 14, 4); g.restore();
    info.innerHTML = "Altitude <b>" + fx(q.z) + " m</b> · distance <b>" + fx(q.x) + " m</b> · tilt <b>" + fx(q.phi, 0) + "°</b> · horizontal speed <b>" + fx(q.vx) + " m/s</b>" + (hov > 0.5 ? " · steady " + fx(hov, 1) + " s" : "");
    U.emit("vh_quadsim", S);
  }, 50);
};
})();
