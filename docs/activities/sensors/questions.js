/* Question content and answer key. One example all the way through: the Lab 4.2 night lamp.
   Field: k key · label · unit · ans · tol (relative; default 0.5%) · traps [[wrong value, hint, tol]] · hint · seg / opts for choices.
   Question: given = parameter tiles in the Given panel · steps = what to do · formula · body = HTML under the steps.
   Tile: l label · v value · sub small line under the value.
         from [fields]: the value came from an earlier question, so it stays hidden until those fields are right or shown.
   Instructor notes: courses repo, 261314-embedded-systems/2-69/content/sensor-quiz-key.md */
var YN = ["Yes", "No"];
var RREF = "R<sub>ref</sub>";
/* MathML helpers: formulas in mathematical notation (fractions, subscripts, roots) */
function mI(x) { return '<mi>' + x + '</mi>'; }
function mN(x) { return '<mn>' + x + '</mn>'; }
function mO(x) { return '<mo>' + x + '</mo>'; }
function mB(x) { return '<mn class="b">' + x + '</mn>'; }                  // bold result
function mS(b, sub) { return '<msub>' + mI(b) + '<mtext>' + sub + '</mtext></msub>'; }
function mF(a, b) { return '<mfrac><mrow>' + a + '</mrow><mrow>' + b + '</mrow></mfrac>'; }
function mP(x) { return '<mo stretchy="false">(</mo>' + x + '<mo stretchy="false">)</mo>'; }
function mSq(x) { return '<msqrt>' + x + '</msqrt>'; }
function mU(u) { return '<mspace width="0.2em"></mspace><mtext>' + u + '</mtext>'; }
function MATH(x, label) { return '<math' + (label ? ' aria-label="' + label + '"' : '') + '>' + x + '</math>'; }
function mT(x) { return '<mtext>' + x + '</mtext><mspace width="0.5em"></mspace>'; }   // label inside an equation
function EQS() { return '<div class="eqs">' + Array.prototype.map.call(arguments, function (x) { return '<math display="block">' + x + '</math>'; }).join("") + '</div>'; }
/* "where" list under a formula: [[symbol MathML, meaning], ...] */
function WHERE(rows, note) {
  return '<dl class="where"><span class="wh">where</span>' + rows.map(function (r) { return '<dt>' + MATH(r[0]) + '</dt><dd>' + r[1] + '</dd>'; }).join("") + '</dl>' +
    (note ? '<p class="wnote">' + note + '</p>' : '');
}
var X_ = mO("×"), EQ = mO("="), APX = mO("≈");
var R_LDR = mS("R", "LDR"), R_REF = mS("R", "ref"), V_ADC = mS("V", "ADC");

/* ---------- the example ---------- */
var LAMP = [
  { l: "Sensor", v: "LDR", sub: "resistance rises in the dark" },
  { l: RREF + " to 3.3 V", v: "10 kΩ" },
  { l: "ADC", v: "12-bit", sub: "0–4095 for 0–3.3 V" },
  { l: "Sampling", v: "20 ms", sub: "delay(20) as in Lab 4" }
];

/* ---------- drawings ---------- */
function divider(top, bottom, title, note) {          // vertical divider: 3.3 V, top resistor, ADC node, bottom resistor, GND
  function res(y, name, sensor) {
    return '<rect x="98" y="' + y + '" width="24" height="56" rx="3"/>' +
      (sensor ? '<path d="M84 ' + (y + 52) + 'L134 ' + (y + 6) + '"/><path d="M134 ' + (y + 6) + 'l-11 2m11 -2l-3 11"/>' : '') +
      '<text x="88" y="' + (y + 33) + '" text-anchor="end">' + name + '</text>';
  }
  var isS = function (n) { return n !== "Rref"; };
  return '<figure class="ckt"><figcaption>' + title + '</figcaption>' +
    '<svg viewBox="0 0 240 262" role="img" aria-label="' + title + ': 3.3 volts, then ' + top + ', then the ADC pin, then ' + bottom + ', then ground.">' +
    '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">' +
    '<path d="M110 26V46M110 102V158M110 214V232M92 232H128M98 240H122M105 248H115M110 130H176"/>' +
    res(46, top === "Rref" ? "R ref" : top, isS(top)) + res(158, bottom === "Rref" ? "R ref" : bottom, isS(bottom)) +
    '</g><circle cx="110" cy="130" r="5" fill="currentColor"/>' +
    '<text x="110" y="18" text-anchor="middle" class="pin">3.3 V</text><text x="182" y="136" class="pin">ADC</text></svg>' +
    (note ? '<p class="note">' + note + '</p>' : '') + '</figure>';
}
var CKT_A = divider("Rref", "Sensor", "Circuit A"), CKT_B = divider("Sensor", "Rref", "Circuit B");
var NOTE_A = "ADC <b>follows</b> the sensor's resistance<br>R ↑ → ADC ↑", NOTE_B = "ADC goes <b>opposite</b> to the sensor's resistance<br>R ↑ → ADC ↓";

function rng(seed) { return function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; }
/* plot: x, y ranges; xt, yt ticks [value, label]; grid extra unlabelled y lines; lines [{pts, cls}]; bands [{x0, x1, label}];
   dots [{x, y, label, dx, dy}]; tags [{x, y, text, cls}] */
function plot(o) {
  var W = 340, H = 210, L = 48, R = 14, T = 12, B = 40;
  function X(v) { return L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - R); }
  function Y(v) { return T + (o.y[1] - v) / (o.y[1] - o.y[0]) * (H - T - B); }
  var s = '<svg class="plot" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + o.aria + '">';
  (o.bands || []).forEach(function (b) {
    s += '<rect class="band" x="' + X(b.x0) + '" y="' + T + '" width="' + (X(b.x1) - X(b.x0)) + '" height="' + (H - T - B) + '"/>' +
      '<text class="bl" x="' + (X(b.x0) + X(b.x1)) / 2 + '" y="' + (H - B - 8) + '" text-anchor="middle">' + b.label + '</text>';
  });
  (o.grid || []).forEach(function (v) { s += '<path class="grid minor" d="M' + L + ' ' + Y(v) + 'H' + (W - R) + '"/>'; });
  o.yt.forEach(function (t) {
    s += '<path class="grid" d="M' + L + ' ' + Y(t[0]) + 'H' + (W - R) + '"/><text class="tick" x="' + (L - 6) + '" y="' + (Y(t[0]) + 4) + '" text-anchor="end">' + t[1] + '</text>';
  });
  o.xt.forEach(function (t) {
    s += '<text class="tick" x="' + X(t[0]) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + t[1] + '</text>';
  });
  s += '<path class="axis" d="M' + L + ' ' + (H - B) + 'H' + (W - R) + '"/>';
  s += '<text class="tick" x="' + (L + (W - L - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + o.xl + '</text>';
  o.lines.forEach(function (ln) {
    s += '<path class="ln ' + ln.cls + '" d="' + ln.pts.map(function (p, i) { return (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join("") + '"/>';
  });
  (o.dots || []).forEach(function (d) {
    s += '<circle class="dot" cx="' + X(d.x) + '" cy="' + Y(d.y) + '" r="4.5"/>' +
      '<text class="val" x="' + (X(d.x) + (d.dx || 0)) + '" y="' + (Y(d.y) + (d.dy || 0)) + '" text-anchor="' + (d.anchor || "start") + '">' + d.label + '</text>';
  });
  (o.tags || []).forEach(function (t) {
    s += '<text class="tag" x="' + X(t.x) + '" y="' + Y(t.y) + '">' + t.text + '</text>';
  });
  return s + '</svg>';
}

/* Q2: ADC against LDR resistance, Rref 10 kΩ to 3.3 V */
function adc(r) { return 4095 * r / (r + 10); }
var CURVE = [];
for (var r = 0; r <= 100; r += 1) CURVE.push([r, adc(r)]);
var Q2_PLOT = '<figure class="fig">' + plot({
  aria: "ADC reading against LDR resistance from 0 to 100 kilohms. The curve rises steeply at first and flattens out. Marked points: 0 kilohms gives 0, 10 kilohms gives 2048, 40 kilohms gives 3276, 50 kilohms gives 3412.",
  x: [0, 100], y: [0, 4095], xl: "LDR resistance (kΩ)",
  xt: [[0, "0"], [20, "20"], [40, "40"], [60, "60"], [80, "80"], [100, "100"]],
  yt: [[0, "0"], [1000, "1000"], [2000, "2000"], [3000, "3000"], [4000, "4000"]],
  bands: [{ x0: 0, x1: 10, label: "A" }, { x0: 40, x1: 50, label: "B" }],
  lines: [{ pts: CURVE, cls: "s1" }],
  dots: [{ x: 0, y: 0, label: "" }, { x: 10, y: 2048, label: "2048", dx: 8, dy: 12 },
    { x: 40, y: 3276, label: "3276", dx: -2, dy: 22, anchor: "middle" }, { x: 50, y: 3412, label: "3412", dx: 2, dy: -10, anchor: "middle" }]
}) + '<figcaption>ADC against LDR resistance. Bands A and B are each 10 kΩ wide.</figcaption></figure>';

/* Q4 (hysteresis): raw ADC under steady light, noise ±40 around 2200 */
var NOISE = [], rn = rng(7);
for (var i = 0; i <= 150; i++) NOISE.push([i * 0.02, Math.round(2200 + (rn() * 2 - 1) * 36)]);
[[17, 2240], [58, 2160], [93, 2240], [121, 2160], [140, 2239], [76, 2161]].forEach(function (p) { NOISE[p[0]][1] = p[1]; });
var Q5_PLOT = '<figure class="fig">' + plot({
  aria: "Raw ADC reading over 3 seconds under steady light. It jumps up and down around 2200. The highest readings touch 2240 and the lowest touch 2160.",
  x: [0, 3], y: [2100, 2300], xl: "time (s)",
  xt: [[0, "0"], [1, "1"], [2, "2"], [3, "3"]],
  grid: [2100, 2140, 2180, 2220, 2260, 2300],
  yt: [[2120, "2120"], [2160, "2160"], [2200, "2200"], [2240, "2240"], [2280, "2280"]],
  lines: [{ pts: NOISE, cls: "s1 thin" }]
}) + '<figcaption>Serial Plotter, zoomed in: our LDR under steady light. Grid lines every 20.</figcaption></figure>';

/* Q7: a step from 1000 to 2000 with noise, filtered with Weight 1 (A) and Weight 9 (B) */
var RAW = [], FA = [], FB = [], ra = rng(11), oa = 1000, ob = 1000;
for (var k = 0; k <= 60; k++) {
  var x = Math.round((k < 10 ? 1000 : 2000) + (ra() * 2 - 1) * 60);
  oa = (x + 1 * oa) / 2; ob = (x + 9 * ob) / 10;
  RAW.push([k, x]); FA.push([k, oa]); FB.push([k, ob]);
}
var Q7_PLOT = '<figure class="fig">' + plot({
  aria: "Raw ADC readings step from about 1000 to about 2000 at sample 10, with noise. Trace A follows the step within two or three samples and stays noisy. Trace B rises slowly over about 20 samples and is smooth.",
  x: [0, 60], y: [800, 2200], xl: "sample (20 ms each)",
  xt: [[0, "0"], [10, "10"], [20, "20"], [30, "30"], [40, "40"], [50, "50"], [60, "60"]],
  yt: [[1000, "1000"], [1500, "1500"], [2000, "2000"]],
  lines: [{ pts: RAW, cls: "raw" }, { pts: FB, cls: "s2" }, { pts: FA, cls: "s1" }],
  tags: [{ x: 12.2, y: 2130, text: "A" }, { x: 16.5, y: 1420, text: "B" }]
}) + '<figcaption><span class="sw raw"></span>raw ADC &nbsp;<span class="sw s1"></span>trace A &nbsp;<span class="sw s2"></span>trace B</figcaption></figure>';

function code(off) {
  return '<pre class="code"><code>if (adc &gt; 2500) {\n  digitalWrite(LED, HIGH);   // dark: ON\n} else if (adc &lt; ' + off + ') {\n  digitalWrite(LED, LOW);    // bright: OFF\n}\n// between the two: keep the LED as it is</code></pre>';
}

var QUESTIONS = [
  { id: "q1", title: "From resistance to an ADC reading",
    given: LAMP.slice(0, 2).concat([{ l: "LDR at dusk", v: "15 kΩ" }, { l: "ADC range", v: "0–3.3 V", sub: "in both setups" }]),
    steps: ["Our LDR is the bottom resistor (circuit on the first page). Find the voltage at the ADC pin.",
      "Convert that voltage to an ADC reading, once for a 12-bit ADC and once for a 10-bit ADC."],
    formula: EQS(V_ADC + EQ + mN("3.3") + X_ + mF(R_LDR, R_LDR + mO("+") + R_REF),
      mI("ADC") + EQ + mF(V_ADC, mN("3.3")) + X_ + mP('<msup>' + mN("2") + mI("n") + '</msup>' + mO("−") + mN("1"))) +
      WHERE([[V_ADC, "voltage at the ADC pin (V)"], [R_LDR, "LDR resistance: 15 kΩ at dusk"], [R_REF, "reference resistor: 10 kΩ"],
        [mI("n"), "number of ADC bits: 12 or 10"], [mI("ADC"), "the reading <code>analogRead()</code> returns"]],
        "2<sup>n</sup> − 1 is the top reading: 4095 for 12 bits, 1023 for 10 bits. 3.3 V is the supply and the ADC's full range."),
    parts: [
      { id: "a", title: "Setup 1: 12-bit ADC (ESP32)", given: [{ l: "ADC", v: "12-bit", sub: "0–4095" }], fields: [
        { k: "v", label: "Voltage at the ADC pin", unit: "V", ans: 1.98, tol: 0.01, traps: [[1.32, "That uses R_ref on top of the fraction. Our LDR is the bottom resistor, so R_LDR goes on top."]], hint: "3.3 × 15 ÷ (15 + 10)." },
        { k: "adc", label: "ADC reading", unit: "", ans: 2457, traps: [[614, "1023 is the top of a 10-bit ADC. This setup is 12-bit: 4095.", 0.02], [1638, "Check your voltage first.", 0.01]], hint: "V ÷ 3.3 × 4095." }] },
      { id: "b", title: "Setup 2: 10-bit ADC", given: [{ l: "ADC", v: "10-bit", sub: "0–1023" }], fields: [
        { k: "v", label: "Voltage at the ADC pin", unit: "V", ans: 1.98, tol: 0.01, traps: [[1.32, "That uses R_ref on top of the fraction. Our LDR is the bottom resistor, so R_LDR goes on top."]], hint: "Same circuit, same resistors." },
        { k: "adc", label: "ADC reading", unit: "", ans: 614, traps: [[2457, "4095 is the top of a 12-bit ADC. This setup is 10-bit: 1023.", 0.01], [409, "Check your voltage first.", 0.01]], hint: "V ÷ 3.3 × 1023." }] }
    ],
    why: "<p>The voltage comes from the circuit, not from the ADC, so it is the same in both setups:</p>" +
      EQS(V_ADC + EQ + mN("3.3") + X_ + mF(mN("15"), mN("15") + mO("+") + mN("10")) + EQ + mB("1.98") + mU("V")) +
      "<p>The reading is that voltage as a fraction of the ADC's top value:</p>" +
      EQS(mT("12-bit:") + mF(mN("1.98"), mN("3.3")) + X_ + mN("4095") + APX + mB("2457"), mT("10-bit:") + mF(mN("1.98"), mN("3.3")) + X_ + mN("1023") + APX + mB("614")) +
      "<p>Same light, different numbers, so a threshold written for one ADC is wrong on the other. The homework quiz uses a 10-bit ADC with a 5 V supply: the same method, with 1023 and 5 V.</p>" },

  { id: "q2", title: "Is the reading a straight line?",
    given: [{ l: "LDR", v: "More light → lower R", sub: "bright = low resistance, dark = high resistance" }, LAMP[1]],
    steps: ["The graph shows the ADC reading of our circuit for every LDR resistance. Low resistance means bright; high resistance means dark.",
      "Read how much the ADC changes across band A and across band B. Both bands are 10 kΩ wide."],
    body: Q2_PLOT,
    parts: [
      { id: "a", title: "Two equal steps in resistance", fields: [
        { k: "a", label: "ADC change across A (0 → 10 kΩ)", unit: "", ans: 2048, tol: 0.01, hint: "2048 − 0." },
        { k: "b", label: "ADC change across B (40 → 50 kΩ)", unit: "", ans: 136, tol: 0.03, hint: "3412 − 3276." },
        { k: "s", label: "The reading changes more for each kΩ when it is", seg: ["Bright", "Dark"], ans: "Bright", hint: "Bright means low LDR resistance. Which band is that?", wide: 1 },
        { k: "d", label: "LDR doubles from 10 kΩ to 20 kΩ. Does the ADC reading double?", seg: YN, ans: "No", hint: "Read the curve at 20 kΩ and compare it with 2048.", wide: 1 }] }
    ],
    why: "<p>The same 10 kΩ step moves the reading by <b>2048</b> in band A and only <b>136</b> in band B, 15 times less. The divider is <b>not linear</b>: the curve is steepest at low resistance (bright) and flattens as the LDR grows much larger than R<sub>ref</sub>. At 20 kΩ the reading is 2730, not 4096.</p><p>So in the dark our lamp can hardly tell \"dark\" from \"very dark\". That is fine for a lamp, which only needs one threshold, but a light meter would have to convert the reading back to resistance in code.</p>" },

  { id: "q3", title: "Which circuit?",
    steps: ["Both circuits use the same parts. Choose the circuit whose ADC reading <b>rises</b> when the quantity we care about rises."],
    body: '<div class="ckts">' + divider("Rref", "Sensor", "Circuit A", NOTE_A) + divider("Sensor", "Rref", "Circuit B", NOTE_B) + '</div>',
    parts: [
      { id: "a", title: "<b>Night lamp</b>: the reading should rise as it gets <b>darker</b>", body: '<p class="muted">An LDR\'s resistance rises in the dark.</p>', fields: [
        { k: "c", label: "Circuit", seg: ["A", "B"], ans: "A", hint: "Which circuit's voltage rises when the sensor's resistance rises? Try the formula with a large sensor resistance.", wide: 1 }] },
      { id: "b", title: "<b>NTC thermistor</b>: the reading should rise as it gets <b>hotter</b>", body: '<p class="muted">NTC: resistance falls as temperature rises.</p>', fields: [
        { k: "c", label: "Circuit", seg: ["A", "B"], ans: "B", hint: "Hotter means lower resistance here. Which circuit's voltage rises when the sensor's resistance falls?", wide: 1 }] },
      { id: "c", title: "<b>PTC thermistor</b>: the reading should rise as it gets <b>hotter</b>", body: '<p class="muted">PTC: resistance rises as temperature rises.</p>', fields: [
        { k: "c", label: "Circuit", seg: ["A", "B"], ans: "A", hint: "Hotter means higher resistance here. Which circuit's voltage rises with the sensor's resistance?", wide: 1 }] }
    ],
    why: "<p><b>Circuit A</b> (R<sub>ref</sub> to 3.3 V, the Lab 4 \"pull-up\"): the reading <b>rises</b> as the sensor's resistance rises. <b>Circuit B</b> (R<sub>ref</sub> to GND, \"pull-down\"): the reading <b>falls</b> as it rises.</p><p>So: LDR night lamp → A. NTC → B, because its resistance falls when hot. PTC → A. \"Rises\" is not \"proportional\": question 2 showed the curve bends either way.</p><p>Code can flip any reading with 4095 − ADC, but choosing the circuit keeps the graph and the code easy to read. Names differ between sources (pull-up/pull-down, high side/low side), so always look at where R<sub>ref</sub> connects.</p>" },

  { id: "q4", title: "Hysteresis: where to turn OFF",
    given: [{ l: "LED ON when", v: "ADC &gt; 2500", sub: "dark, as in Lab 4.2" }],
    steps: ["Read the noise on the graph: the band between the highest and the lowest readings when the light does not change.",
      "Choose the OFF threshold. The gap between ON and OFF must be at least as wide as the noise band, or the noise alone can flip the LED."],
    body: Q5_PLOT + code("____"),
    parts: [
      { id: "a", title: "Noise and threshold", fields: [
        { k: "n", label: "Noise band, top to bottom", unit: "", ans: 80, tol: 0.01, traps: [[40, "That is ±40, half the band. Use top − bottom.", 0.01], [20, "That is one grid square. Read the highest and the lowest readings.", 0.01]], hint: "Highest reading − lowest reading." },
        { k: "off", label: "Highest OFF threshold that still covers the noise", unit: "", ans: 2420, tol: 0.001, traps: [[2580, "The LED turns ON above 2500, as it gets dark. OFF happens as it gets brighter: below 2500.", 0.005], [2460, "That gap is only half the noise band.", 0.005], [2400, "That works and adds a margin. This box asks for the highest value that still covers the noise band.", 0.002]], hint: "2500 − the noise band." }] }
    ],
    why: "<p>The readings jump between 2160 and 2240: a band of <b>80</b>, or ±40. ON is 2500, so OFF must be at most 2500 − 80 = <b>2420</b>. A little lower (say 2400) adds a margin for noise we didn't capture.</p><p>This is what the Mini Project rubric asks for: the two thresholds, and why, based on the noise you measured.</p>" },

  { id: "q5", title: "Which sensor works with this code?",
    given: [{ l: "ON above", v: "2500" }, { l: "OFF below", v: "2400" }],
    steps: ["Each sensor's noise is given as ± around the true reading. Its noise band, top to bottom, is twice that.",
      "The LED stays steady if the noise band is no wider than the gap between ON and OFF."],
    body: code(2400),
    parts: [
      { id: "a", title: "Sensor P: noise ±20", fields: [{ k: "w", label: "Works with this code?", seg: YN, ans: "Yes", hint: "Band = 2 × 20. Gap = 2500 − 2400.", wide: 1 }] },
      { id: "b", title: "Sensor Q: noise ±45", fields: [{ k: "w", label: "Works with this code?", seg: YN, ans: "Yes", hint: "Band = 2 × 45. Gap = 2500 − 2400.", wide: 1 }] },
      { id: "c", title: "Sensor R: noise ±60", fields: [{ k: "w", label: "Works with this code?", seg: YN, ans: "No", hint: "Band = 2 × 60. Is that wider than the gap?", wide: 1 }] },
      { id: "d", title: "Sensor R after the software filter from Lab 4.2: noise ±20", fields: [{ k: "w", label: "Works with this code?", seg: YN, ans: "Yes", hint: "Use the noise after the filter.", wide: 1 }] }
    ],
    why: "<p>The gap is 100. P (band 40) and Q (band 90) work. R (band 120) is wider than the gap, so noise alone can flip the LED. The same R works once it is filtered (band 40).</p><p>Filter first, then hysteresis: the filter shrinks the noise, so a smaller gap is enough and the lamp switches closer to the light level we want. Next question: what the filter costs.</p>" },

  { id: "q6", title: "Software low-pass filter: choosing the Weight",
    given: [{ l: "Output<sub>old</sub>", v: "1000", sub: "filtered value so far" }, { l: "NewInput", v: "2000", sub: "a hand covers the LDR" }, { l: "Sampling", v: "20 ms" }],
    steps: ["Use the filter from Lab 4.2 for one new sample.",
      "Then compare the two filtered traces on the graph and choose a Weight for the lamp."],
    formula: EQS(mS("Output", "new") + EQ + mF(mI("NewInput") + mO("+") + mI("Weight") + X_ + mS("Output", "old"), mI("Weight") + mO("+") + mN("1"))) +
      WHERE([[mS("Output", "new"), "filtered value after this sample"], [mS("Output", "old"), "filtered value before it"],
        [mI("NewInput"), "the raw ADC reading just taken"], [mI("Weight"), "how many times the old value counts against one new reading"]],
        "In the Lab 4.2 code both are the same variable: <code>Output = (NewInput + Weight * Output) / (Weight + 1);</code> overwrites the old value with the new one."),
    parts: [
      { id: "a", title: "One sample later", fields: [
        { k: "w1", label: "Output<sub>new</sub> with Weight = 1", unit: "", ans: 1500, tol: 0.002, hint: "(2000 + 1 × 1000) ÷ 2." },
        { k: "w9", label: "Output<sub>new</sub> with Weight = 9", unit: "", ans: 1100, tol: 0.002, traps: [[1900, "The Weight multiplies the old Output, not the new reading.", 0.005]], hint: "(2000 + 9 × 1000) ÷ 10." }] },
      { id: "b", title: "Which trace is which?", body: Q7_PLOT, fields: [
        { k: "t", label: "Trace that uses Weight = 9", seg: ["A", "B"], ans: "B", hint: "A larger Weight trusts the old Output more. Is that trace smoother or faster?", wide: 1 }] },
      { id: "c", title: "Choose a Weight for the lamp", given: [{ l: "Lamp must react within", v: "0.1 s", sub: "after a hand covers the LDR" }, { l: "One sample every", v: "20 ms" }],
        body: '<p><b>Rule of thumb:</b> after a jump, the filter needs about <b>Weight + 1 samples</b> to get 2/3 of the way to the new reading. ' +
          'Example: Weight 9 needs about 10 samples, and 10 × 20 ms = 0.2 s: too slow for our lamp.</p>' +
          '<p>Find the largest Weight that still gets there within 0.1 s.</p>', fields: [
        { k: "n", label: "How many samples fit in 0.1 s?", unit: "samples", ans: 5, tol: 0.001, traps: [[0.005, "Convert to the same unit first: 0.1 s = 100 ms.", 0.01], [50, "0.1 s is 100 ms, not 1000 ms.", 0.001]], hint: "100 ms ÷ 20 ms." },
        { k: "w", label: "Largest Weight where Weight + 1 fits in that many samples", opts: [1, 4, 9, 49], unit: "", ans: 4, hint: "Weight + 1 must be at most your number of samples.", wide: 1 }] }
    ],
    why: "" + EQS(mT("Weight 1:") + mF(mN("2000") + mO("+") + mN("1") + X_ + mN("1000"), mN("1") + mO("+") + mN("1")) + EQ + mB("1500"),
      mT("Weight 9:") + mF(mN("2000") + mO("+") + mN("9") + X_ + mN("1000"), mN("9") + mO("+") + mN("1")) + EQ + mB("1100")) + "<p>A larger Weight moves less with each new reading.</p><p>So trace <b>B</b> is Weight 9: smooth but slow. Trace A is fast but still noisy. 0.1 s ÷ 20 ms = <b>5 samples</b>, and Weight + 1 ≤ 5 gives <b>Weight 4</b> as the largest that keeps up. Weight 9 needs about 10 samples (0.2 s), twice too slow. A room-light logger that sends once a minute could use 49.</p><p>Smoother always means slower. The RC filter in the Falstad activity makes the same trade with R × C.</p>" },

  { id: "q7", title: "From sensor to MQTT",
    given: [{ l: "Lamp reads", v: "every 20 ms" }, { l: "Dashboard", v: "phone", sub: "may connect at any time" }],
    steps: ["Our lamp now publishes to a dashboard over MQTT. Decide whether to publish each of these."],
    parts: [
      { id: "a", title: "Every raw ADC reading (50 messages a second)", fields: [{ k: "p", label: "Publish it?", seg: YN, ans: "No", hint: "Who needs 50 noisy readings a second?", wide: 1 }] },
      { id: "b", title: "The filtered reading, every 2 s", fields: [{ k: "p", label: "Publish it?", seg: YN, ans: "Yes", hint: "Enough for a graph on the dashboard.", wide: 1 }] },
      { id: "c", title: "The lamp state (ON or OFF), only when it changes, retained", fields: [{ k: "p", label: "Publish it?", seg: YN, ans: "Yes", hint: "A dashboard that connects later still needs the current state.", wide: 1 }] },
      { id: "d", title: "The lamp state every 20 ms, whether it changed or not", fields: [{ k: "p", label: "Publish it?", seg: YN, ans: "No", hint: "Hysteresis means the state rarely changes.", wide: 1 }] }
    ],
    why: "<p>Publish what the dashboard needs, not every sample: the <b>filtered reading every few seconds</b>, and the <b>state when it changes</b>. Hysteresis makes the state change rarely, so it is a natural event to publish.</p><p><b>Retained</b> means the broker keeps the last state message, so a phone that opens the dashboard later sees ON or OFF at once (MQTT quiz, question 4).</p>" }
];
