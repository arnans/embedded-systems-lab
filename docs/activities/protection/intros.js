/* Intro pages: one per protection device, shown just before its question.
   Intro: id · before (question id it comes before) · name · lede · photo {src, alt, cap} · photo2 (optional) ·
          what · where (HTML) · circuit (HTML) · how (optional HTML) · ba (before/after HTML).
   ABOUT: question id -> intro ids linked from the top of that question.
   Graphs are representative waveforms, not measurements; every before/after caption says so.
   Uses helpers from questions.js (diode, lowside, arrow). Image credits: index.html, start page. */

/* ---------- graphs ---------- */
/* o: x, y ranges · xt, yt ticks [value, label] · xl axis title · lines [{pts, cls}] · hl [{y, label}] limit lines ·
      vl [{x, label, row}] event lines · notes [{x, y, text, anchor}] · aria */
function chart(o) {
  var W = 320, H = 200, L = 50, R = 12, T = 30, B = 36;
  function X(v) { return L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - R); }
  function Y(v) { v = Math.max(o.y[0], Math.min(o.y[1], v)); return T + (o.y[1] - v) / (o.y[1] - o.y[0]) * (H - T - B); }
  var s = '<svg class="plot" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + o.aria + '">';
  o.yt.forEach(function (t) {
    s += '<path class="grid" d="M' + L + ' ' + Y(t[0]) + 'H' + (W - R) + '"/><text class="tick" x="' + (L - 6) + '" y="' + (Y(t[0]) + 4) + '" text-anchor="end">' + t[1] + '</text>';
  });
  o.xt.forEach(function (t) {
    s += '<text class="tick" x="' + X(t[0]) + '" y="' + (H - B + 15) + '" text-anchor="middle">' + t[1] + '</text>';
  });
  s += '<path class="axis" d="M' + L + ' ' + (H - B) + 'H' + (W - R) + '"/>';
  s += '<text class="tick" x="' + (L + (W - L - R) / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + o.xl + '</text>';
  (o.vl || []).forEach(function (v) {
    s += '<path class="ev" d="M' + X(v.x) + ' ' + (T - 2) + 'V' + (H - B) + '"/>' +
      '<text class="evt" x="' + X(v.x) + '" y="' + (v.row ? T - 4 : T - 16) + '" text-anchor="middle">' + v.label + '</text>';
  });
  (o.hl || []).forEach(function (h) {
    s += '<path class="lim" d="M' + L + ' ' + Y(h.y) + 'H' + (W - R) + '"/><text class="nt" x="' + (W - R - 2) + '" y="' + (Y(h.y) - 5) + '" text-anchor="end">' + h.label + '</text>';
  });
  o.lines.forEach(function (ln) {
    s += '<path class="ln ' + ln.cls + '" d="' + ln.pts.map(function (p, i) { return (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join("") + '"/>';
  });
  (o.notes || []).forEach(function (n) {
    s += '<text class="nt" x="' + X(n.x) + '" y="' + Y(n.y) + '" text-anchor="' + (n.anchor || "start") + '">' + n.text + '</text>';
  });
  return s + '</svg>';
}
function series(t0, t1, dt, f) { var p = []; for (var t = t0; t <= t1 + 1e-9; t += dt) p.push([t, f(t)]); return p; }
/* Before and after, side by side on the same axes */
function BA(beforeLabel, before, afterLabel, after, note) {
  return '<div class="ba"><figure class="fig"><figcaption class="bah"><b class="tag before">Before</b> ' + beforeLabel + '</figcaption>' + before + '</figure>' +
    '<figure class="fig"><figcaption class="bah"><b class="tag after">After</b> ' + afterLabel + '</figcaption>' + after + '</figure></div>' +
    '<p class="banote">' + note + ' <span class="muted">Representative waveforms, not measurements.</span></p>';
}
function photo(p) {
  return '<figure class="photo"><img src="img/' + p.src + '" width="640" height="' + (p.h || 480) + '" alt="' + p.alt + '" loading="lazy"><figcaption>' + p.cap + '</figcaption></figure>';
}

/* ---------- 1 flyback diode ---------- */
var FB_T = { x: [0, 2], xt: [[0, "0"], [0.5, "0.5"], [1, "1"], [1.5, "1.5"], [2, "2"]], xl: "time (ms); transistor turns OFF at 0.5 ms",
  y: [0, 80], yt: [[0, "0 V"], [12, "12 V"], [40, "40 V"], [80, "80 V"]] };
var FB_BEFORE = series(0, 2, 0.004, function (t) {
  if (t < 0.5) return 0.2;
  if (t < 0.56) return 70;
  return 12 + 40 * Math.exp(-(t - 0.56) / 0.12) * Math.cos(2 * Math.PI * (t - 0.56) / 0.09);
});
var FB_AFTER = series(0, 2, 0.004, function (t) { return t < 0.5 ? 0.2 : 12 + 0.7 * Math.exp(-(t - 0.5) / 0.25); });
function fbChart(pts, notes, aria) {
  return chart({ x: FB_T.x, xt: FB_T.xt, xl: FB_T.xl, y: FB_T.y, yt: FB_T.yt, hl: [{ y: 40, label: "2N3904 limit" }],
    lines: [{ pts: pts, cls: "s1" }], notes: notes, aria: aria });
}

/* ---------- 2 polyswitch ---------- */
var PTC_SYM = function (x, y) {                    // resistor box with the thermistor "hockey stick" across it, centred at (x, y)
  return '<rect x="' + (x - 24) + '" y="' + (y - 8) + '" width="48" height="16" rx="2"/><path d="M' + (x - 42) + ' ' + (y + 20) + 'H' + (x - 30) + 'L' + (x + 30) + ' ' + (y - 20) + '"/>';
};
var POLY_CKT = '<figure class="sch"><svg viewBox="0 0 340 130" role="img" aria-label="The 12 volt adapter\'s plus wire runs through the polyswitch to the board. The ground wire runs straight back.">' +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<rect x="6" y="24" width="84" height="76" rx="6"/><rect x="250" y="24" width="84" height="76" rx="6"/>' +
  '<path d="M90 44H136M184 44H250M90 84H250"/>' + PTC_SYM(160, 44) + '</g>' +
  '<text x="48" y="58" text-anchor="middle" class="lbl">12 V</text><text x="48" y="76" text-anchor="middle">adapter</text>' +
  '<text x="292" y="58" text-anchor="middle" class="lbl">Board</text><text x="292" y="76" text-anchor="middle">ESP32, relay</text>' +
  '<text x="98" y="38">+</text><text x="98" y="102">GND</text><text x="160" y="14" text-anchor="middle" class="lbl">polyswitch</text></svg></figure>';
var POLY_RT = '<figure class="fig solo">' + chart({
  x: [20, 140], xt: [[20, "20"], [60, "60"], [100, "100"], [140, "140"]], xl: "temperature of the polyswitch (°C)",
  y: [-1, 4], yt: [[-1, "0.1 Ω"], [0, "1 Ω"], [1, "10 Ω"], [2, "100 Ω"], [3, "1 kΩ"], [4, "10 kΩ"]],
  lines: [{ pts: series(20, 140, 0.5, function (T) { return Math.log10(0.15 * (1 + (T - 20) / 400)) + 4.5 / (1 + Math.exp(-(T - 117) / 2.2)); }), cls: "s1" }],
  notes: [{ x: 24, y: -0.45, text: "cold: about 0.15 Ω" }, { x: 112, y: 3.4, text: "hot: about 10,000× more", anchor: "end" }],
  aria: "Resistance of a polyswitch against temperature, on a log scale. It stays near 0.15 ohms up to about 100 degrees, then jumps to several kilohms between 110 and 125 degrees."
}) + '<figcaption>Resistance against temperature (log scale). The current heats it; past about 120 °C the resistance jumps.</figcaption></figure>';
var PS = { x: [0, 10], xt: [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"], [10, "10"]], xl: "time (s)",
  y: [0, 2.5], yt: [[0, "0 A"], [1, "1 A"], [2, "2 A"]] };
var PS_BEFORE = series(0, 10, 0.02, function (t) { return t < 2 ? 0.3 : 2; });
var PS_AFTER = series(0, 10, 0.02, function (t) {
  if (t < 2) return 0.3;
  if (t < 3) return 2 - 0.1 * (t - 2);
  if (t < 7) return 0.03 + 1.87 * Math.exp(-(t - 3) / 0.08);
  if (t < 8.5) return 0;
  return 0.3;
});

/* ---------- 3 MOV ---------- */
var MOV_SYM = function (x, y) {                    // vertical box with the varistor slash, centred at (x, y)
  return '<rect x="' + (x - 8) + '" y="' + (y - 22) + '" width="16" height="44" rx="2"/><path d="M' + (x - 26) + ' ' + (y + 26) + 'H' + (x - 18) + 'L' + (x + 18) + ' ' + (y - 26) + '"/>';
};
var MOV_CKT = '<figure class="sch"><svg viewBox="0 0 340 150" role="img" aria-label="Line comes from the wall through a fuse. The MOV sits across Line and Neutral, before the pump. The pump is connected across Line and Neutral after it.">' +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M28 36H290V52M290 100V116H28M52 36H112"/><rect x="62" y="28" width="40" height="16" rx="2"/>' +
  '<path d="M170 36V54M170 98V116"/>' + MOV_SYM(170, 76) + '<circle cx="290" cy="76" r="24"/></g>' +
  '<circle cx="170" cy="36" r="4.5" fill="currentColor"/><circle cx="170" cy="116" r="4.5" fill="currentColor"/>' +
  '<text x="6" y="41" class="lbl">L</text><text x="6" y="121" class="lbl">N</text><text x="82" y="22" text-anchor="middle">fuse</text>' +
  '<text x="196" y="80" class="lbl">MOV</text><text x="290" y="81" text-anchor="middle" class="lbl">Pump</text>' +
  '<text x="28" y="142">220 V from the wall</text></svg></figure>';
var MOV_IV = '<figure class="fig solo">' + chart({
  x: [-800, 800], xt: [[-800, "−800"], [-430, "−430"], [0, "0"], [430, "430"], [800, "800"]], xl: "voltage across the MOV (V)",
  y: [-10, 10], yt: [[-10, "−10 A"], [0, "0 A"], [10, "10 A"]],
  lines: [{ pts: series(-800, 800, 4, function (v) { return (v < 0 ? -1 : 1) * Math.min(12, 0.001 * Math.pow(Math.abs(v) / 430, 25)); }), cls: "s1" }],
  notes: [{ x: 0, y: 2, text: "off: almost no current", anchor: "middle" }, { x: 470, y: 7, text: "on", anchor: "end" }, { x: -470, y: -8, text: "on" }],
  aria: "Current through a MOV against voltage. Almost no current flows between minus 430 and plus 430 volts. Beyond that, in either direction, the current shoots up."
}) + '<figcaption>Current against voltage. Off below about 430 V (this one is rated for 275 V AC); above that it conducts hard, in either direction.</figcaption></figure>';
function mains(t) { return 311 * Math.sin(2 * Math.PI * t / 20); }
function surge(t) { return 1800 * Math.exp(-Math.pow((t - 4) / 0.06, 2)); }
var MV_PTS = series(0, 3.7, 0.05, function () { return 0; }).map(function (p) { return p[0]; })
  .concat(series(3.7, 4.3, 0.004, function () { return 0; }).map(function (p) { return p[0]; }))
  .concat(series(4.35, 20, 0.05, function () { return 0; }).map(function (p) { return p[0]; }));
var MV = { x: [0, 20], xt: [[0, "0"], [5, "5"], [10, "10"], [15, "15"], [20, "20"]], xl: "time (ms): one mains cycle",
  y: [-400, 2200], yt: [[-311, "−311"], [311, "311"], [710, "710"], [2000, "2000 V"]] };
var MV_BEFORE = MV_PTS.map(function (t) { return [t, mains(t) + surge(t)]; });
var MV_AFTER = MV_PTS.map(function (t) { return [t, Math.min(710, mains(t) + surge(t))]; });

/* ---------- 4 TVS ---------- */
function tvsSym(x, y1, y2) {                       // diode with the cathode bar's ends bent: stripe at the top
  var a = y1 + (y2 - y1) / 2 - 10;
  return diode(x, y1, y2, true) + '<path d="M' + (x - 12) + ' ' + a + 'l-5 5M' + (x + 12) + ' ' + a + 'l5 -5"/>';
}
var TVS_CKT = '<figure class="sch"><svg viewBox="0 0 360 150" role="img" aria-label="The float switch cable arrives at a connector. Right at the connector a TVS goes from the signal wire to ground, stripe on the signal. Then a 1 kilohm resistor leads to the ESP32 pin.">' +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<rect x="6" y="30" width="56" height="96" rx="6"/><rect x="262" y="30" width="92" height="96" rx="6"/>' +
  '<path d="M62 50H196M236 50H262M62 110H262"/><rect x="196" y="44" width="40" height="12" rx="2"/>' + tvsSym(120, 50, 110) + '</g>' +
  '<circle cx="120" cy="50" r="4.5" fill="currentColor"/><circle cx="120" cy="110" r="4.5" fill="currentColor"/>' +
  '<text x="34" y="76" text-anchor="middle" class="lbl">float</text><text x="34" y="94" text-anchor="middle">cable</text>' +
  '<text x="142" y="86" class="lbl">TVS</text><text x="216" y="36" text-anchor="middle">1 kΩ</text>' +
  '<text x="308" y="84" text-anchor="middle" class="lbl">ESP32</text><text x="268" y="55" class="sm">GPIO</text><text x="268" y="115" class="sm">GND</text>' +
  '<text x="6" y="144" class="sm">TVS right at the connector, before anything else</text></svg></figure>';
var TV = { x: [0, 200], xt: [[0, "0"], [50, "50"], [100, "100"], [150, "150"], [200, "200"]], xl: "time (ns)",
  y: [0, 40], yt: [[3.3, "3.3 V"], [10, "10 V"], [20, "20 V"], [40, "40 V"]] };
function zap(t) { return t < 10 ? 0 : 8000 * (Math.exp(-(t - 10) / 20) - Math.exp(-(t - 10) / 1)); }
var TV_BEFORE = series(0, 200, 0.5, function (t) { return 3.3 + zap(t); });
var TV_AFTER = series(0, 200, 0.5, function (t) { return Math.min(7.5, 3.3 + zap(t)); });
var TVS_TABLE = '<table class="cmp"><thead><tr><th></th><th>MOV</th><th>TVS</th></tr></thead><tbody>' +
  '<tr><td>Energy it can absorb</td><td>large: hundreds of J</td><td>small: 1–2 J</td></tr>' +
  '<tr><td>Speed</td><td>slower</td><td>faster</td></tr>' +
  '<tr><td>Size</td><td>large disc</td><td>small; SMD parts too</td></tr>' +
  '<tr><td>Protects</td><td>mains lines, power loads</td><td>ICs, MCU pins, DC rails</td></tr></tbody></table>';

/* ---------- 5 opto-isolator ---------- */
var OPTO_CKT = '<figure class="sch"><svg viewBox="0 0 360 196" role="img" aria-label="Inside the PC817: on the left an LED, lit from the GPIO through a 220 ohm resistor, returns to ground 1. On the right a phototransistor, its collector to 12 volts through 4.7 kilohms, its emitter to the 2N3904 base. Only light crosses the gap between them.">' +
  '<rect x="128" y="44" width="112" height="96" rx="6" class="chip"/>' +
  '<path d="M184 52V132" class="gap"/>' +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M40 60H60M96 60H150M150 130V150M138 150H162M143 157H157M148 164H152"/><rect x="60" y="54" width="36" height="12" rx="2"/>' + diode(150, 60, 130, false) +
  '<path d="M206 78V112" stroke-width="4"/><path d="M206 88L220 76V20H250M290 20H318M206 102L220 114V160H250"/><rect x="250" y="14" width="40" height="12" rx="2"/>' +
  '<path d="M164 86l18 0M164 104l18 0"/></g>' +
  arrow(184, 86, "r") + arrow(184, 104, "r") + '<path class="fill" d="M220 114L210.6 111.2L215.8 105.2Z" fill="currentColor"/>' +
  '<text x="4" y="65" class="lbl sm">GPIO</text><text x="78" y="48" text-anchor="middle" class="sm">220 Ω</text>' +
  '<text x="270" y="40" text-anchor="middle" class="sm">4.7 kΩ</text><text x="322" y="25" class="sm lbl">+12 V</text>' +
  '<text x="254" y="165" class="sm">to 2N3904 base</text><text x="184" y="40" text-anchor="middle" class="lbl">PC817</text>' +
  '<text x="4" y="190" class="sm">ESP32 side: USB 5 V, GND 1</text><text x="356" y="190" text-anchor="end" class="sm">relay side: 12 V, GND 2</text></svg><figcaption>Inside the dashed box nothing but light crosses the gap.</figcaption></figure>';
var OP = { x: [0, 50], xt: [[0, "0"], [10, "10"], [20, "20"], [30, "30"], [40, "40"], [50, "50"]], xl: "time (ms)",
  y: [1.5, 4.5], yt: [[2, "2 V"], [3.3, "3.3 V"], [4, "4 V"]] };
function bump(t, te) { return t < te ? 0 : -0.45 * Math.exp(-(t - te) / 4) - 0.9 * Math.exp(-(t - te) / 1.5) * Math.cos(2 * Math.PI * (t - te) / 0.8); }
var OP_BEFORE = series(0, 50, 0.04, function (t) { return 3.3 + bump(t, 10) + bump(t, 30); });
var OP_AFTER = series(0, 50, 0.04, function (t) { return 3.3 + 0.015 * Math.sin(t * 7); });
var OP_EV = [{ x: 10, label: "relay ON" }, { x: 30, label: "relay OFF" }];

/* ---------- the pages ---------- */
var INTROS = [
  { id: "iflyback", before: "q1", name: "Flyback diode",
    lede: "Gives a coil's current somewhere to go when the switch turns off.",
    photo: { src: "flyback-1n4007.jpg", alt: "Two black 1N4007 diodes with a grey stripe at one end.", cap: "1N4007 diodes. The grey stripe is the cathode." },
    what: "An ordinary diode: a 1N4007, or a 1N5819 Schottky. Nothing special about the part. What matters is where it goes and which way round.",
    where: "Across every coil: relay, solenoid, motor. The stripe goes to the + supply side, so the diode carries nothing in normal use.",
    circuit: '<div class="ckts">' + lowside("A", "Transistor ON", "Current flows down through the coil. The diode is reverse biased: no current.", "on") +
      lowside("A", "Transistor OFF", "The coil keeps its current flowing. It loops round through the diode and dies away.", "off") + '</div>',
    ba: BA("no diode", fbChart(FB_BEFORE, [{ x: 0.6, y: 73, text: "the transistor breaks down" }],
        "Collector voltage without a diode. It sits near 0 volts while the transistor is on. At switch-off it jumps to about 70 volts, far above the 40 volt limit, then rings around 12 volts."),
      "with a flyback diode", fbChart(FB_AFTER, [{ x: 0.6, y: 20, text: "12.7 V: one diode drop above 12 V" }],
        "Collector voltage with a flyback diode. At switch-off it rises only to 12.7 volts and settles at 12 volts, well under the 40 volt limit."),
      "Voltage at the transistor's collector when it switches the relay coil off. Same axes in both graphs.") },

  { id: "ipoly", before: "q4", name: "Polyswitch",
    lede: "A fuse that resets itself.",
    photo: { src: "polyswitch.jpg", alt: "Four red polyswitches of increasing size beside a centimetre ruler.", cap: "Polyswitches (PTC resettable fuses). A bigger one holds more current." },
    what: "A plastic packed with carbon grains. Cold, the grains touch and it conducts. Too much current heats it, the plastic swells, the grains part and its resistance jumps.",
    where: "In series with the power input. Choose a <b>hold</b> current above the normal current and a <b>trip</b> current that a fault can reach.",
    circuit: POLY_CKT, how: POLY_RT,
    ba: BA("no fuse", chart({ x: PS.x, xt: PS.xt, xl: PS.xl, y: PS.y, yt: PS.yt, vl: [{ x: 2, label: "short" }],
        lines: [{ pts: PS_BEFORE, cls: "s1" }], notes: [{ x: 2.3, y: 2.25, text: "2 A keeps flowing: wires heat up" }, { x: 0.1, y: 0.5, text: "0.3 A" }],
        aria: "Current without a fuse. 0.3 amps until a short at 2 seconds, then 2 amps for as long as the short lasts." }),
      "with a polyswitch", chart({ x: PS.x, xt: PS.xt, xl: PS.xl, y: PS.y, yt: PS.yt,
        vl: [{ x: 2, label: "short" }, { x: 3, label: "trips", row: 1 }, { x: 7, label: "unplug" }, { x: 8.5, label: "plug in", row: 1 }],
        lines: [{ pts: PS_AFTER, cls: "s1" }], notes: [{ x: 3.4, y: 0.25, text: "tripped: about 0.03 A" }, { x: 0.1, y: 0.5, text: "0.3 A" }],
        aria: "Current with a polyswitch. 0.3 amps, then 2 amps at the short. About a second later it trips and the current falls to about 0.03 amps. It stays there until the board is unplugged at 7 seconds. Plugged in again at 8.5 seconds, the normal 0.3 amps flows." }),
      "Current from the 12 V adapter when a wire shorts at 2 s. With the polyswitch, fixing the wire changes nothing until we unplug and let it cool.") },

  { id: "imov", before: "q5", name: "MOV (metal-oxide varistor)",
    lede: "Swallows big voltage surges on the mains.",
    photo: { src: "mov.jpg", h: 367, alt: "Four blue disc varistors of increasing size beside a centimetre ruler.", cap: "Disc MOVs. A bigger disc absorbs more energy." },
    what: "A disc of zinc-oxide grains. Below its rated voltage it is almost an open circuit. Above it, it conducts hard and turns the surge into heat. It works in both directions, so it suits AC.",
    where: "Across Line and Neutral, after the fuse, where the mains enters the device. Each big surge wears it a little.",
    circuit: MOV_CKT, how: MOV_IV,
    ba: BA("no MOV", chart({ x: MV.x, xt: MV.xt, xl: MV.xl, y: MV.y, yt: MV.yt, lines: [{ pts: MV_BEFORE, cls: "s1" }],
        notes: [{ x: 4.6, y: 1850, text: "surge: about 2000 V" }],
        aria: "Mains voltage over one cycle, a 311 volt peak sine wave, with a surge at 4 milliseconds that spikes to about 2000 volts." }),
      "with a MOV", chart({ x: MV.x, xt: MV.xt, xl: MV.xl, y: MV.y, yt: MV.yt, lines: [{ pts: MV_AFTER, cls: "s1" }],
        notes: [{ x: 4.6, y: 900, text: "held near 710 V" }],
        aria: "The same mains cycle with a MOV. The surge is cut off at about 710 volts." }),
      "Mains voltage across the pump when lightning strikes nearby. The surge lasts well under a millisecond.") },

  { id: "itvs", before: "q5", name: "TVS diode",
    lede: "A fast clamp for small spikes near chips.",
    photo: { src: "tvs-1-5ke.jpg", alt: "Several black through-hole TVS diodes marked 1.5KE, with a match for scale.", cap: "1.5KE TVS diodes, with a match for scale. SMD versions are much smaller." },
    what: "A silicon diode made to break down at a set voltage, and survive it. It turns on in nanoseconds but absorbs only a little energy.",
    where: "From a signal line or a DC rail to GND, as close as possible to where the spike gets in: a connector, a long cable, a button. Stripe to the line it protects.",
    circuit: TVS_CKT, how: '<h4>MOV or TVS?</h4>' + TVS_TABLE,
    ba: BA("no TVS", chart({ x: TV.x, xt: TV.xt, xl: TV.xl, y: TV.y, yt: TV.yt, lines: [{ pts: TV_BEFORE, cls: "s1" }],
        notes: [{ x: 16, y: 33, text: "↑ thousands of volts" }],
        aria: "Voltage at the connector during a static zap, without a TVS. From 3.3 volts it shoots off the top of the chart, thousands of volts, and only falls back below 40 volts after about 120 nanoseconds." }),
      "with a TVS", chart({ x: TV.x, xt: TV.xt, xl: TV.xl, y: TV.y, yt: TV.yt, lines: [{ pts: TV_AFTER, cls: "s1" }],
        notes: [{ x: 30, y: 12, text: "held near 7.5 V" }],
        aria: "The same zap with a TVS. The line rises only to about 7.5 volts and returns to 3.3 volts." }),
      "Voltage at the float-switch connector when a charged finger touches the cable. The 1 kΩ resistor and the pin's own tiny diodes deal with what is left.") },

  { id: "iopto", before: "q6", name: "Opto-isolator",
    lede: "Sends the signal across as light, so no wire joins the two sides.",
    photo: { src: "opto-pc817.jpg", alt: "A black four-pin PC817 chip soldered to a circuit board.", cap: "PC817 on a circuit board. Pins 1–2: the LED side. Pins 3–4: the transistor side." },
    photo2: { src: "opto-inside.jpg", alt: "An optocoupler cut in half: two small chips face each other across clear white plastic.", cap: "Cut in half: the LED and the light sensor face each other across clear plastic." },
    what: "An LED and a phototransistor in one package. The GPIO lights the LED; the phototransistor sees the light and conducts.",
    where: "Between the microcontroller and the power side. It only isolates if each side has its own supply and its own ground.",
    circuit: OPTO_CKT,
    ba: BA("shared supply and GND", chart({ x: OP.x, xt: OP.xt, xl: OP.xl, y: OP.y, yt: OP.yt, vl: OP_EV, hl: [{ y: 2.4, label: "ESP32 may reset" }],
        lines: [{ pts: OP_BEFORE, cls: "s1" }],
        aria: "The ESP32's 3.3 volt supply when it shares a supply and ground with the relay. Each time the relay switches, at 10 and 30 milliseconds, the supply rings and dips below 2.4 volts, where the ESP32 may reset." }),
      "opto-isolator, separate supplies", chart({ x: OP.x, xt: OP.xt, xl: OP.xl, y: OP.y, yt: OP.yt, vl: OP_EV, hl: [{ y: 2.4, label: "ESP32 may reset" }],
        lines: [{ pts: OP_AFTER, cls: "s1" }],
        aria: "The ESP32's 3.3 volt supply with an opto-isolator and separate supplies. It stays flat at 3.3 volts when the relay switches." }),
      "The ESP32's 3.3 V supply while the relay switches the pump on and off. Below about 2.4 V its brown-out detector resets it.") }
];
var ABOUT = { q1: ["iflyback"], q2: ["iflyback"], q3: ["iflyback"], q4: ["ipoly"], q5: ["imov", "itvs"], q6: ["iopto"] };

function introHtml(d) {
  return '<div class="qbar"><span>About the device</span><h2 tabindex="-1">' + d.name + '</h2></div><div class="qbody intro">' +
    '<p class="lede">' + d.lede + '</p>' +
    '<div class="ihead"><div class="photos">' + photo(d.photo) + (d.photo2 ? photo(d.photo2) : '') + '</div>' +
    '<div class="what"><h3>What it is</h3><p>' + d.what + '</p><h3>Where it goes</h3><p>' + d.where + '</p></div></div>' +
    '<h3>Typical circuit</h3>' + d.circuit +
    (d.how ? '<h3>How it works</h3>' + d.how : '') +
    '<h3>Before and after</h3>' + d.ba + '</div>';
}
