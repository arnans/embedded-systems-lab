/* Question content and answer key. One example all the way through: the tank pump controller
   (the same system as the Circuit Protection exercise, 229841).
   Field: k key · label · unit · ans · tol (relative; default 0.5%) · traps [[wrong value, hint, tol]] · hint · seg / opts for choices.
   Question: given = parameter tiles in the Given panel · steps = what to do · formula · body = HTML under the steps.
   Tile: l label · v value · sub small line under the value.
   Instructor notes: courses repo, 261314-embedded-systems/2-69/content/protection-quiz-key.md */
var YN = ["Yes", "No"];
/* MathML helpers: formulas in mathematical notation (fractions, subscripts) */
function mI(x) { return '<mi>' + x + '</mi>'; }
function mN(x) { return '<mn>' + x + '</mn>'; }
function mO(x) { return '<mo>' + x + '</mo>'; }
function mB(x) { return '<mn class="b">' + x + '</mn>'; }                  // bold result
function mS(b, sub) { return '<msub>' + mI(b) + '<mtext>' + sub + '</mtext></msub>'; }
function mF(a, b) { return '<mfrac><mrow>' + a + '</mrow><mrow>' + b + '</mrow></mfrac>'; }
function mP(x) { return '<mo stretchy="false">(</mo>' + x + '<mo stretchy="false">)</mo>'; }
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
var DEL = '<mi mathvariant="normal">Δ</mi>';
var DI = DEL + mI("I"), DT = DEL + mI("t");

/* ---------- the example ---------- */
var SYS = [
  { l: "Supply", v: "12 V adapter", sub: "2 A max; also feeds the ESP32 through a 5 V converter" },
  { l: "Relay coil", v: "12 V, 400 Ω", sub: "inductance about 0.1 H" },
  { l: "Coil driver", v: "2N3904", sub: "low side, from a GPIO; blocks up to 40 V" },
  { l: "Relay contacts switch", v: "220 V pump", sub: "AC, from the wall" },
  { l: "Float switch", v: "in the tank", sub: "on a long cable to an ESP32 input" }
];

/* ---------- drawings ---------- */
/* Block diagram of the controller (instructions page) */
function box(x, y, w, h, t, sub) {
  return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/>' +
    '<text x="' + (x + w / 2) + '" y="' + (y + (sub ? h / 2 - 2 : h / 2 + 5)) + '" text-anchor="middle">' + t + '</text>' +
    (sub ? '<text class="sm" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 13) + '" text-anchor="middle">' + sub + '</text>' : '');
}
var SYS_SVG = '<figure class="sys"><svg viewBox="0 0 360 150" role="img" aria-label="Block diagram. A float switch in the tank connects over a long cable to the ESP32. The ESP32 drives a 2N3904 transistor, which switches the 12 volt relay coil. The relay contacts switch the 220 volt pump.">' +
  '<g class="bx">' + box(2, 14, 70, 44, "Float", "switch") + box(118, 14, 62, 44, "ESP32") + box(204, 14, 62, 44, "2N3904") +
  box(288, 14, 70, 44, "Relay", "12 V coil") + box(288, 96, 70, 44, "Pump", "220 V AC") + '</g>' +
  '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
  '<path d="M72 36H118" stroke-dasharray="5 4"/><path d="M180 36H204M266 36H288M323 58V96"/>' +
  '<path d="M198 31l6 5l-6 5M282 31l6 5l-6 5M318 90l5 6l5 -6"/></g>' +
  '<text class="sm" x="95" y="28" text-anchor="middle">cable</text>' +
  '<text class="sm" x="317" y="81" text-anchor="end">contacts</text></svg></figure>';

/* Low-side driver: +12 V, relay coil, 2N3904 from a GPIO, GND.
   d: "" no diode · "A" across the coil, stripe to +12 V · "B" across the coil, reversed · "C" across the transistor */
function diode(x, y1, y2, up) {                   // vertical diode between y1 (top) and y2 (bottom); up = stripe (cathode) at the top
  var a = y1 + (y2 - y1) / 2 - 10, b = a + 20;
  return '<path d="M' + x + ' ' + y1 + 'V' + a + 'M' + x + ' ' + b + 'V' + y2 + '"/>' +
    (up ? '<path class="fill" d="M' + (x - 12) + ' ' + b + 'H' + (x + 12) + 'L' + x + ' ' + a + 'Z"/><path d="M' + (x - 12) + ' ' + a + 'H' + (x + 12) + '"/>'
        : '<path class="fill" d="M' + (x - 12) + ' ' + a + 'H' + (x + 12) + 'L' + x + ' ' + b + 'Z"/><path d="M' + (x - 12) + ' ' + b + 'H' + (x + 12) + '"/>');
}
function arrow(x, y, dir) {                      // small filled arrowhead pointing d / u / l / r, centred on (x, y)
  var p = { d: [[-6, -5], [6, -5], [0, 5]], u: [[-6, 5], [6, 5], [0, -5]], r: [[-5, -6], [-5, 6], [5, 0]], l: [[5, -6], [5, 6], [-5, 0]] }[dir];
  return '<path class="arr" d="M' + p.map(function (q) { return (x + q[0]) + ' ' + (y + q[1]); }).join("L") + 'Z"/>';
}
/* flow: "on" draws the current path while the transistor conducts; "off" the loop through the diode after switch-off (circuit A only) */
function lowside(d, title, note, flow) {
  var where = { "": "no diode", A: "a diode across the coil, stripe at +12 V", B: "a diode across the coil, stripe at the transistor", C: "a diode across the transistor, stripe at the collector" }[d];
  var path = { on: " The current path runs from +12 V down through the coil and the transistor to ground.", off: " The current path loops from the bottom of the coil up through the diode and back into the top of the coil." }[flow] || "";
  var s = '<figure class="ckt"><figcaption>' + title + '</figcaption>' +
    '<svg viewBox="0 0 220 252" role="img" aria-label="' + title + ': 12 volts, relay coil, then an NPN transistor driven from a GPIO through a resistor, then ground; ' + where + '.' + path + '">' +
    (flow === "on" ? '<path class="flow" d="M100 28V150L86 160V188L100 200V224"/>' + arrow(100, 128, "d") + arrow(100, 214, "d") : "") +
    (flow === "off" ? '<path class="flow" d="M100 46V124H160V36H100Z"/>' + arrow(100, 116, "d") + arrow(132, 124, "r") + arrow(132, 36, "l") : "") +
    '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M100 26V46M100 106V150L86 160M86 188L100 200V226M86 226H114M92 233H108M97 240H103M86 175H66M42 175H36"/>' +
    '<rect x="88" y="46" width="24" height="60" rx="3"/><rect x="42" y="169" width="24" height="12" rx="2"/>' +
    '<path d="M86 155V195" stroke-width="4"/><circle cx="94" cy="175" r="25" stroke-width="1.5"/>' +
    '<path class="fill" d="M100 200L90.6 197.2L95.8 191.2Z"/>';
  if (d === "A" || d === "B") s += '<path d="M100 36H160V48M160 116V124H100"/>' + diode(160, 48, 116, d === "A");
  if (d === "C") s += '<path d="M100 128H160V140M160 200V212H100"/>' + diode(160, 140, 200, true);
  s += '</g>';
  if (d === "A" || d === "B") s += '<circle cx="100" cy="36" r="4.5" fill="currentColor"/><circle cx="100" cy="124" r="4.5" fill="currentColor"/>';
  if (d === "C") s += '<circle cx="100" cy="128" r="4.5" fill="currentColor"/><circle cx="100" cy="212" r="4.5" fill="currentColor"/>';
  return s + '<text x="100" y="18" text-anchor="middle" class="pin">+12 V</text><text x="82" y="81" text-anchor="end">coil</text>' +
    '<text x="2" y="170" class="pin sm">GPIO</text><text x="106" y="146" class="sm">C</text><text x="106" y="215" class="sm">E</text></svg>' +
    (note ? '<p class="note">' + note + '</p>' : '') + '</figure>';
}

function uln2003() {                            // one ULN2003 channel driving a motor, COM left open
  return '<figure class="sch"><svg viewBox="0 0 300 256" role="img" aria-label="ULN2003, one channel, simplified. A GPIO drives the IN pin. Inside, a transistor connects the OUT pin to the E pin, which goes to ground. A diode inside runs from OUT up to the COM pin, stripe at COM. The motor connects from the 12 volt motor supply to OUT. The COM pin is not connected.">' +
    '<rect class="chip" x="60" y="60" width="150" height="160" rx="6"/>' +
    '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M14 175H112M112 166L130 155V150H250M112 184L130 195V232M118 232H142M123 239H137M128 246H132M250 26V52M250 88V150"/>' +
    '<path d="M112 158V192" stroke-width="4"/><circle cx="122" cy="175" r="24" stroke-width="1.5"/><circle cx="250" cy="70" r="18"/>' +
    diode(165, 40, 150, true) + '<circle cx="165" cy="35" r="5" stroke-width="2"/></g>' +
    '<path class="fill" d="M130 195L118.5 192.7L122.7 185.9Z"/><circle cx="165" cy="150" r="4.5" fill="currentColor"/>' +
    '<text x="296" y="18" text-anchor="end">+12 V motor supply</text><text x="250" y="75" text-anchor="middle" class="lbl">M</text>' +
    '<text x="155" y="40" text-anchor="end">COM: not connected</text>' +
    '<text x="68" y="80" class="lbl">ULN2003</text><text x="68" y="96" class="sm">1 of 7 channels</text>' +
    '<text x="174" y="76" class="sm">COM</text><text x="204" y="144" text-anchor="end" class="sm">OUT</text>' +
    '<text x="66" y="169" class="sm">IN</text><text x="136" y="214" class="sm">E</text><text x="14" y="168" class="sm">GPIO</text></svg>' +
    '<figcaption>Inside the ULN2003: one channel, simplified.</figcaption></figure>';
}

var RELAY_PHOTO = '<figure class="photo part-photo"><img src="img/relay-module.jpg" width="640" height="441" alt="A blue one-channel relay module on a small black board. Below the relay are D1, a small black diode, and Q1, a transistor; the pins on the right are marked S, plus and minus." loading="lazy">' +
  '<figcaption>A typical one-channel relay module. D1 is the diode across the relay coil; Q1 is the transistor that drives the coil.</figcaption></figure>';

var PROT = ["Flyback diode", "Polyswitch", "MOV", "TVS", "Opto-isolator"];

var QUESTIONS = [
  { id: "q1", title: "Why a coil needs protection",
    given: [{ l: "Supply", v: "12 V" }, SYS[1], { l: "2N3904", v: "40 V", sub: "the most it can block when OFF" }, { l: "Switch-off time", v: "1 µs", sub: "how fast the transistor stops the current" }],
    steps: ["Find the coil current while the relay is ON.",
      "The transistor turns OFF and the current drops to zero in 1 µs. A coil fights any change in its current by raising its voltage. Find the voltage it would reach if nothing stopped it."],
    formula: EQS(mI("I") + EQ + mF(mI("V"), mI("R")), mI("V") + EQ + mI("L") + X_ + mF(DI, DT)) +
      WHERE([[mI("I"), "coil current (A)"], [mI("R"), "coil resistance: 400 Ω"], [mI("L"), "coil inductance: 0.1 H"],
        [DI, "change in current (A): from ON to zero"], [DT, "time the change takes (s)"]],
        "µ means a millionth: 1 µs = 0.000001 s. In a box, type it as <code>1e-6</code>."),
    body: '<div class="ckts">' + lowside("", "Our relay driver, no diode yet") + '</div>',
    parts: [
      { id: "a", title: "Relay ON", fields: [
        { k: "i", label: "Coil current", unit: "mA", ans: 30, tol: 0.01, traps: [[33.3, "That is 400 ÷ 12. Current = voltage ÷ resistance.", 0.01]], hint: "12 V ÷ 400 Ω, then × 1000 for mA." }] },
      { id: "b", title: "Transistor switches OFF, no diode", fields: [
        { k: "v", label: "Voltage the coil would push to", unit: "V", ans: 3000, tol: 0.01, traps: [[3, "1 µs is 0.000001 s, not 0.001 s.", 0.02], [3000000, "Use amps for ΔI: 30 mA = 0.03 A.", 0.02]], hint: "0.1 × 0.03 ÷ 0.000001." },
        { k: "ok", label: "The 2N3904 can block 40 V. Is that enough?", seg: YN, ans: "No", hint: "Compare your voltage with 40 V.", wide: 1 }] }
    ],
    why: EQS(mI("I") + EQ + mF(mN("12"), mN("400")) + EQ + mN("0.03") + mU("A") + EQ + mB("30") + mU("mA"),
      mI("V") + EQ + mN("0.1") + X_ + mF(mN("0.03"), mN("0.000001")) + EQ + mB("3000") + mU("V")) +
      "<p>A coil stores energy while current flows, and it will not let that current stop at once. When the transistor cuts it off, the coil raises its own voltage until the current finds a path: here, by breaking down the transistor, which can block only 40 V.</p>" +
      "<p>In a real circuit the spike stops lower than 3000 V, at whatever breaks down first, but it is still far above 40 V. The slides show a 5 V relay circuit kicking up to 25 V. The transistor may survive a few hundred clicks and then fail: a fault that is hard to trace.</p>" },

  { id: "q2", title: "Which way does the diode go?",
    steps: ["Three ways to add one diode. The stripe on the diode body (the bar in the symbol) is the cathode.",
      "At switch-off, the coil's current is still flowing down through the coil. Look for the circuit that gives it a loop back to the top of the coil."],
    body: '<div class="ckts">' + lowside("A", "Circuit A") + lowside("B", "Circuit B") + lowside("C", "Circuit C") + '</div>',
    parts: [
      { id: "a", title: "Choose the circuit", fields: [
        { k: "c", label: "Which circuit protects the transistor?", seg: ["A", "B", "C"], ans: "A", hint: "The coil's current needs a path from its bottom end back to its top end.", wide: 1 }] },
      { id: "b", title: "Circuit B, transistor turns ON", fields: [
        { k: "on", label: "The current from +12 V flows", opts: ["through the coil: the relay clicks", "through the diode, around the coil: a short circuit"], ans: "through the diode, around the coil: a short circuit", hint: "In B the diode points down from +12 V to the collector. Is it forward biased when the transistor is ON?", wide: 1 }] },
      { id: "c", title: "Circuit C, transistor turns OFF", fields: [
        { k: "off", label: "Does its diode catch the spike?", seg: YN, ans: "No", hint: "The spike drives the collector far above GND. Is C's diode forward or reverse biased then?", wide: 1 }] },
      { id: "d", title: "Circuit A, right after switch-off", given: [{ l: "Diode forward drop", v: "0.7 V" }], fields: [
        { k: "v", label: "Collector voltage to start conducting through the flyback diode", unit: "V", wide: 1, ans: 12.7, tol: 0.005, traps: [[3000, "That is without a diode. Circuit A has one.", 0.02], [0.7, "The diode joins the collector to +12 V, so the collector sits one diode drop above +12 V.", 0.02], [11.3, "The coil pushes the collector up, above +12 V, not below.", 0.005], [12, "Add the diode's forward drop.", 0.001]], hint: "12 V + the diode drop." }] }
    ],
    why: "<p><b>Circuit A.</b> While the transistor is ON the diode is reverse biased and carries nothing. At switch-off the coil's 30 mA flows round the loop coil → diode → coil and dies away within about a millisecond. The collector only rises to 12 + 0.7 = <b>12.7 V</b>, well inside 40 V.</p>" +
      "<p><b>Circuit B</b> (diode backwards) is a short circuit through the diode and the transistor every time the transistor turns ON: the relay doesn't click and the diode or the transistor burns. <b>Circuit C</b> does nothing for this spike: the diode is reverse biased when the collector shoots up. A MOSFET's built-in body diode sits exactly where C's diode is, so it doesn't replace the flyback diode either.</p>" +
      "<p>Rule: the stripe goes to the + supply side of the coil. Any 1N4007 or 1N5819 is fine here: it must carry the coil current (30 mA) and block the supply (12 V).</p>" },

  { id: "q3", title: "Which loads need a flyback diode?",
    given: [{ l: "Rule", v: "a flyback diode on every inductive load" }, { l: "Diode already on a module", v: "counts", sub: "if we can point to it on the board and explain it" }],
    steps: ["These loads are common in microcontroller projects. For each one, decide what the circuit needs."],
    parts: [
      { id: "a", title: "12 V solenoid valve on a MOSFET (IRLZ44N)", fields: [{ k: "d", label: "Add a flyback diode across it?", seg: YN, ans: "Yes", hint: "What is inside a solenoid?", wide: 1 }] },
      { id: "b", title: "Small DC gear motor on a MOSFET", fields: [{ k: "d", label: "Add a flyback diode across it?", seg: YN, ans: "Yes", hint: "A motor's windings are coils.", wide: 1 }] },
      { id: "c", title: "12 V LED strip on a MOSFET", fields: [{ k: "d", label: "Add a flyback diode across it?", seg: YN, ans: "No", hint: "Is there a coil in an LED strip?", wide: 1 }] },
      { id: "d", title: "Relay module: transistor and diode already on its board", body: RELAY_PHOTO, fields: [{ k: "d", label: "What to do", opts: ["Add our own diode across the coil", "Nothing to add: point to the module's diode", "Nothing: a relay doesn't need one"], ans: "Nothing to add: point to the module's diode", hint: "The relay coil is inductive, and the module already has the diode.", wide: 1 }] },
      { id: "e", title: "Motor on a ULN2003, COM pin left unconnected", body: uln2003(), fields: [{ k: "d", label: "What to do", opts: ["Nothing: the ULN2003 has diodes inside", "Connect COM to the motor's power supply", "Connect COM to GND"], ans: "Connect COM to the motor's power supply", hint: "The diodes inside run from each output to COM. Where must COM go to give the spike its loop?", wide: 1 }] },
      { id: "f", title: "220 V AC pump on the relay contacts", fields: [{ k: "d", label: "Add a flyback diode across it?", seg: YN, ans: "No", hint: "This is AC. What would a diode do on every other half cycle?", wide: 1 }] }
    ],
    why: "<p>Solenoids, motors and relay coils are all coils, so each needs a flyback diode. An LED strip has no coil.</p>" +
      "<p>A diode that is already there counts: most relay modules and the ULN2003 have one. The ULN2003's diodes only work when <b>COM goes to the motor's power supply</b>, the same place the stripe goes in question 2. Left open, they protect nothing.</p>" +
      "<p>No flyback diode on AC: on every other half cycle the diode would conduct straight across the supply. An AC coil gets an RC snubber or a MOV across it instead; the MOV in question 5 is a different job, guarding the whole line against surges.</p>" +
      "<p>Whoever checks the board may ask: which load is the coil, where is its diode, and which way round? Be ready to point to it on the board and in the schematic.</p>" },

  { id: "q4", title: "Polyswitch: a fuse that resets",
    given: [SYS[0], { l: "Normal current", v: "0.3 A", sub: "ESP32 and relay coil, from the 12 V input" }, { l: "Short circuit", v: "2 A", sub: "the 12 V wire to the relay rubs through and touches GND: the adapter gives all it can" }],
    steps: ["A polyswitch goes in series with the board's 12 V input. Up to its <b>hold</b> current it stays at low resistance. At its <b>trip</b> current it heats up and its resistance jumps, cutting the current to almost nothing.",
      "Choose the polyswitch, then say what happens after it trips."],
    parts: [
      { id: "a", title: "Choose the polyswitch", fields: [
        { k: "p", label: "Polyswitch for our board", opts: ["P1: hold 0.1 A, trip 0.2 A", "P2: hold 0.5 A, trip 1 A", "P3: hold 3 A, trip 5 A"], ans: "P2: hold 0.5 A, trip 1 A", hint: "Normal current must be below the hold current. The short must reach the trip current.", wide: 1 }] },
      { id: "b", title: "After it trips", fields: [
        { k: "r", label: "Its resistance becomes", seg: ["Very low", "Very high"], ans: "Very high", hint: "How does it cut the current?", wide: 1 },
        { k: "back", label: "We fix the wire and leave the adapter plugged in. Does the board start again by itself?", seg: YN, ans: "No", hint: "While voltage is across it, the small current that still flows keeps it hot.", wide: 1 },
        { k: "fuse", label: "A glass fuse in the same place, after the same short", seg: ["Resets", "Must be replaced"], ans: "Must be replaced", wide: 1 }] }
    ],
    why: "<p><b>P2.</b> P1 trips in normal use: 0.3 A is above its 0.2 A trip current. P3 never trips: the adapter can't give the 5 A it needs, so the short just heats the wiring.</p>" +
      "<p>Once tripped, the polyswitch stays hot, at high resistance, as long as power is on. <b>Unplug</b>, wait for it to cool, and plug in again. A glass fuse melts and must be replaced. Several build plans have a glass fuse on the 12 V input: that works too, just keep a spare.</p>" +
      "<p>The slide video shows the same thing: the power supply's own polyswitch trips when the motor draws too much, so the motor runs for a moment and stops.</p>" },

  { id: "q5", title: "Voltage spikes: MOV or TVS?",
    given: [{ l: "MOV absorbs", v: "300–500 J", sub: "slower; a large disc; for power lines and power loads" }, { l: "TVS absorbs", v: "1–2 J", sub: "faster; small, also SMD; for ICs and MCU pins" }],
    steps: ["Both clamp a voltage spike: they conduct only when the voltage goes above their rating. Choose the part for each spike."],
    parts: [
      { id: "a", title: "Lightning surge on the 220 V line that feeds the pump: about 100 J", fields: [{ k: "c", label: "Part", seg: ["MOV", "TVS"], ans: "MOV", hint: "Which part can absorb 100 J?", wide: 1 }] },
      { id: "b", title: "Static zap from a finger on the float-switch cable, into an ESP32 pin: a few millijoules, over in nanoseconds", fields: [{ k: "c", label: "Part", seg: ["MOV", "TVS"], ans: "TVS", hint: "Small energy, very fast, and an MCU pin to protect.", wide: 1 }] },
      { id: "c", title: "Spikes on our board's 12 V rail, in front of the 5 V converter that feeds the ESP32", fields: [{ k: "c", label: "Part", seg: ["MOV", "TVS"], ans: "TVS", hint: "A DC rail on the board, protecting ICs.", wide: 1 }] }
    ],
    why: "<p><b>MOV</b> for the 220 V line: only it can absorb a surge of 100 J. It goes across Line and Neutral. Each big surge wears it a little, so in a mains panel it is a part we replace.</p>" +
      "<p><b>TVS</b> for the float-switch input and the 12 V rail: the energy is small, it must react fast, and it fits on our board. Choose one that starts to conduct just above the line's normal voltage.</p>" },

  { id: "q6", title: "Opto-isolator: light instead of a wire",
    given: [{ l: "GPIO high", v: "3.3 V" }, { l: "Opto's LED", v: "1.2 V, 10 mA", sub: "forward voltage and current" },
      { l: "ESP32 side", v: "USB 5 V", sub: "GND 1" }, { l: "Relay side", v: "12 V adapter", sub: "GND 2" }],
    steps: ["We put an opto-isolator between the GPIO and the 2N3904, and give the ESP32 its own supply (USB 5 V). The GPIO lights an LED inside the chip; a phototransistor on the relay side sees the light and turns the 2N3904 on.",
      "Find the resistor for the opto's LED, then decide how the two sides connect."],
    formula: EQS(mI("R") + EQ + mF(mS("V", "GPIO") + mO("−") + mS("V", "F"), mS("I", "F"))) +
      WHERE([[mS("V", "GPIO"), "GPIO high: 3.3 V"], [mS("V", "F"), "LED forward voltage: 1.2 V"], [mS("I", "F"), "LED current: 10 mA = 0.01 A"]]),
    parts: [
      { id: "a", title: "The LED resistor", fields: [
        { k: "r", label: "Resistor", unit: "Ω", ans: 210, tol: 0.01, traps: [[330, "That leaves out the LED's 1.2 V. The resistor only gets 3.3 − 1.2.", 0.01], [120, "That is the LED's voltage. The resistor gets 3.3 − 1.2.", 0.01]], hint: "(3.3 − 1.2) ÷ 0.01." }] },
      { id: "b", title: "The two sides", fields: [
        { k: "x", label: "What crosses from the ESP32 side to the relay side?", opts: ["Light only", "Current, through a shared GND", "Both"], ans: "Light only", wide: 1 },
        { k: "g", label: "Join GND 1 and GND 2 with a wire?", seg: YN, ans: "No", hint: "What would a shared wire carry back to the ESP32?", wide: 1 },
        { k: "s", label: "Does the relay side still need its own supply?", seg: YN, ans: "Yes", hint: "If both sides share a supply, they share its wires too.", wide: 1 }] }
    ],
    why: EQS(mI("R") + EQ + mF(mN("3.3") + mO("−") + mN("1.2"), mN("0.01")) + EQ + mB("210") + mU("Ω")) +
      "<p>The nearest standard value, 220 Ω, gives about 9.5 mA: fine.</p>" +
      "<p>Only <b>light</b> crosses the chip. Keep <b>GND 1 and GND 2 apart</b> and give each side <b>its own supply</b>: then noise, spikes or a wiring fault on the relay side has no wire to reach the ESP32, or the person holding its USB cable. Join the grounds and the isolation is gone.</p>" },

  { id: "q7", title: "Our controller, protected",
    steps: ["Put each protection part where it belongs. Each part is used once."],
    body: SYS_SVG,
    parts: [
      { id: "a", title: "Five places", fields: [
        { k: "coil", label: "Across the 12 V relay coil", opts: PROT, ans: "Flyback diode", wide: 1 },
        { k: "in", label: "In series with the board's 12 V input", opts: PROT, ans: "Polyswitch", wide: 1 },
        { k: "ac", label: "Across Line and Neutral, where the pump gets 220 V", opts: PROT, ans: "MOV", wide: 1 },
        { k: "fl", label: "On the float-switch input, at the ESP32 pin", opts: PROT, ans: "TVS", wide: 1 },
        { k: "iso", label: "Between the ESP32 pin and the 2N3904", opts: PROT, ans: "Opto-isolator", wide: 1 }] }
    ],
    why: "<p>Flyback diode on the coil (questions 1–3), polyswitch on the input (4), MOV on the mains and TVS on the input wire (5), opto-isolator between the logic and the power side (6).</p>" +
      "<p>An industrial PLC is built the same way: opto-isolators on every input terminal and relays on the outputs, so a fault in the field wiring stops at the terminals and never reaches the microcontroller inside.</p>" +
      "<p>Not every board needs all five: a board with one solenoid and no mains wiring needs only the flyback diode.</p>" }
];
