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

var RAIL_SVG = '<figure class="sch"><svg viewBox="0 0 340 186" role="img" aria-label="The board\'s 12 volt input rail runs to a 12 volt to 5 volt converter, which feeds the ESP32. Spikes arrive on the 12 volt rail. A part marked with a question mark connects from the rail to GND, just in front of the converter.">' +
  '<rect class="chip" x="96" y="88" width="28" height="40" rx="4"/>' +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M24 64H150M232 64H258M24 160H300M110 64V88M110 128V160M191 104V160M300 104V160"/>' +
  '<rect x="150" y="40" width="82" height="64" rx="4"/><rect x="258" y="40" width="74" height="64" rx="4"/>' +
  '<circle cx="19" cy="64" r="5" stroke-width="2"/><circle cx="19" cy="160" r="5" stroke-width="2"/>' +
  '<path d="M58 40H68L73 14L79 46L84 30L89 40H98" stroke-width="2"/></g>' +
  '<circle cx="110" cy="64" r="4.5" fill="currentColor"/><circle cx="110" cy="160" r="4.5" fill="currentColor"/>' +
  '<circle cx="191" cy="160" r="4.5" fill="currentColor"/>' +
  '<text x="4" y="52" class="lbl">+12 V</text><text x="4" y="182" class="sm">GND</text><text x="104" y="22" class="sm">spikes</text>' +
  '<text x="110" y="114" text-anchor="middle" class="lbl">?</text>' +
  '<text x="191" y="68" text-anchor="middle" class="sm">12 V → 5 V</text><text x="191" y="84" text-anchor="middle" class="sm">converter</text>' +
  '<text x="245" y="58" text-anchor="middle" class="sm">5 V</text><text x="295" y="76" text-anchor="middle" class="lbl">ESP32</text></svg>' +
  '<figcaption>The part goes from the 12 V rail to GND, just in front of the converter.</figcaption></figure>';

function sub(v, s) { return v + '<tspan dy="4" font-size="10">' + s + '</tspan><tspan dy="-4">'; }   // SVG text subscript; close with </tspan>

var LED_LOOP = '<figure class="sch"><svg viewBox="0 0 300 196" role="img" aria-label="The LED side of the opto-isolator. The ESP32 GPIO, at 3.3 volts, feeds a resistor R, value unknown, then the opto\'s LED, which drops 1.2 volts, then back to the ESP32 GND 1. A current of 10 milliamps flows around the loop.">' +
  '<rect x="8" y="26" width="84" height="150" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/>' +
  '<rect class="chip" x="196" y="74" width="96" height="52" rx="6"/>' +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M92 50H112M156 50H220M220 150V160H92"/><rect x="112" y="44" width="44" height="12" rx="2"/>' + diode(220, 50, 150, false) +
  '<path d="M236 92H258M236 108H258"/></g>' +
  arrow(186, 50, "r") + arrow(262, 92, "r") + arrow(262, 108, "r") +
  '<text x="50" y="106" text-anchor="middle" class="lbl">ESP32</text>' +
  '<text x="86" y="45" text-anchor="end" class="sm">GPIO</text><text x="86" y="70" text-anchor="end" class="sm">3.3 V</text>' +
  '<text x="86" y="155" text-anchor="end" class="sm">GND 1</text>' +
  '<text x="134" y="36" text-anchor="middle" class="lbl">R = ?</text>' +
  '<text x="114" y="74" class="sm">+</text><text x="154" y="74" text-anchor="end" class="sm">−</text><text x="134" y="78" text-anchor="middle" class="sm">' + sub("V", "R") + '</tspan></text>' +
  '<text x="168" y="38" class="lbl">' + sub("I", "F") + ' = 10 mA</tspan></text>' +
  '<text x="190" y="104" text-anchor="end" class="lbl">' + sub("V", "F") + ' = 1.2 V</tspan></text>' +
  '<text x="230" y="144" class="sm">PC817 LED</text></svg>' +
  '<figcaption>One loop: GPIO → R → the LED → GND 1. The same 10 mA flows through R and the LED.</figcaption></figure>';

function optoSides(top) {                       // top: the overview in the Given card, R highlighted; else the 6.2 drawing with the GND question
  return '<figure class="sch' + (top ? ' in-given' : '') + '"><svg viewBox="0 0 360 230" role="img" aria-label="The whole opto-isolated driver. Left, the ESP32 side, powered by USB 5 volts: the GPIO drives the opto\'s LED through ' + (top ? 'the resistor R, highlighted' : 'R') + ', and the LED returns to GND 1. Right, the relay side, powered by the 12 volt adapter: the phototransistor\'s collector goes to plus 12 volts and its emitter drives the 2N3904 and relay, which return to GND 2. Light crosses the gap inside the PC817.' + (top ? '' : ' A dashed line marked join, with a question mark, runs between GND 1 and GND 2.') + '">' +
  '<rect class="chip" x="150" y="50" width="100" height="100" rx="6"/><path d="M200 58V142" class="gap"/>' +
  (top ? '<rect class="hl" x="94" y="42" width="52" height="40" rx="8"/>' : '<path d="M170 200H250" class="gap"/>') +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<rect x="10" y="50" width="70" height="100" rx="4"/><rect x="280" y="100" width="70" height="70" rx="4"/>' +
  '<path d="M80 70H100M140 70H170M170 130V200H45V150"/><rect x="100" y="64" width="40" height="12" rx="2"/>' + diode(170, 70, 130, false) +
  '<path d="M182 92H206M182 108H206"/>' +
  '<path d="M222 80V112" stroke-width="4"/><path d="M222 88L236 76V30H344M222 104L236 116V130H280M315 30V100M315 170V200M250 200H344"/></g>' +
  arrow(210, 92, "r") + arrow(210, 108, "r") + '<path class="fill" d="M236 116L225 111.8L230.2 105.8Z"/>' +
  '<circle cx="315" cy="30" r="4.5" fill="currentColor"/>' +
  '<text x="45" y="105" text-anchor="middle" class="lbl">ESP32</text><text x="45" y="40" text-anchor="middle" class="sm">USB 5 V</text>' +
  '<text x="76" y="74" text-anchor="end" class="sm">GPIO</text><text x="120" y="58" text-anchor="middle" class="' + (top ? 'lbl' : 'sm') + '">R</text>' +
  '<text x="200" y="44" text-anchor="middle" class="lbl">PC817</text><text x="194" y="166" text-anchor="middle" class="sm">light</text>' +
  '<text x="344" y="22" text-anchor="end" class="sm">+12 V from the 12 V adapter</text>' +
  '<text x="315" y="130" text-anchor="middle" class="sm">2N3904</text><text x="315" y="146" text-anchor="middle" class="sm">and relay</text>' +
  '<text x="12" y="220" class="sm">GND 1</text><text x="344" y="220" text-anchor="end" class="sm">GND 2</text>' +
  (top ? '' : '<text x="210" y="192" text-anchor="middle" class="lbl">join?</text>') + '</svg>' +
  '<figcaption>' + (top ? 'R is the resistor in series with the opto\'s LED, on the ESP32 side.'
    : 'Left: the ESP32 side, on USB 5 V. Right: the relay side, on the 12 V adapter. The dashed line is the GND question.') + '</figcaption></figure>';
}

function slot(x, y, w, h, t, tx, ty) {            // an empty dashed slot for a protection part, lettered
  return '<rect class="chip slot" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"/>' +
    '<text x="' + (tx || x + w / 2) + '" y="' + (ty || y + h / 2 + 5) + '" text-anchor="middle" class="lbl">' + t + '</text>';
}
var CTRL_SVG = '<figure class="sch wide"><svg viewBox="0 0 410 262" role="img" aria-label="The pump controller with five empty slots. The 12 volt input passes through slot B, in series, to the 12 volt rail. The rail feeds the relay coil; slot A sits across the coil. The coil\'s bottom goes to the 2N3904 collector; its emitter goes to ground. The ESP32 drives the 2N3904 base through slot E. The float switch cable enters an ESP32 input; slot D runs from that input to ground. On the 220 volt side, slot C sits across Line and Neutral, then the relay contacts switch the pump.">' +
  slot(50, 20, 40, 20, "B") + slot(280, 55, 20, 40, "A") + slot(166, 140, 40, 20, "E") + slot(50, 196, 20, 30, "D") + slot(310, 206, 20, 30, "C") +
  '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M17 30H50M90 30H250V50M250 40H290V55M290 95V112H250"/><rect x="238" y="50" width="24" height="50" rx="3"/>' +
  '<rect x="90" y="120" width="60" height="80" rx="4"/><path d="M150 150H166M206 150H236"/>' +
  '<path d="M236 136V164" stroke-width="4"/><circle cx="244" cy="150" r="22" stroke-width="1.5"/>' +
  '<path d="M236 143L250 133V100M236 157L250 167V206M240 206H260M244 213H256M248 220H252"/>' +
  '<path d="M17 180H90M60 180V196M60 226V236M50 236H70M55 243H65M59 250H61"/>' +
  '<path d="M300 196H345M362 184L345 196M365 196H385V207M300 246H385V235M320 196V206M320 236V246"/><circle cx="385" cy="221" r="14"/>' +
  '<circle cx="12" cy="30" r="5" stroke-width="2"/><circle cx="12" cy="180" r="5" stroke-width="2"/></g>' +
  '<path class="fill" d="M250 167L238.7 163.9L243.3 157.3Z"/>' +
  '<circle cx="250" cy="40" r="4.5" fill="currentColor"/><circle cx="250" cy="112" r="4.5" fill="currentColor"/><circle cx="60" cy="180" r="4.5" fill="currentColor"/>' +
  '<circle cx="320" cy="196" r="4.5" fill="currentColor"/><circle cx="320" cy="246" r="4.5" fill="currentColor"/>' +
  '<circle cx="345" cy="196" r="3" fill="currentColor"/><circle cx="365" cy="196" r="3" fill="currentColor"/>' +
  '<text x="4" y="16" class="sm">12 V in</text><text x="4" y="168" class="sm">float switch</text>' +
  '<text x="120" y="165" text-anchor="middle" class="lbl">ESP32</text><text x="232" y="80" text-anchor="end" class="sm">relay coil</text>' +
  '<text x="242" y="198" text-anchor="end" class="sm">2N3904</text><text x="296" y="200" text-anchor="end" class="sm">L</text><text x="296" y="250" text-anchor="end" class="sm">N</text>' +
  '<text x="337" y="226" class="sm">220 V</text><text x="355" y="178" text-anchor="middle" class="sm">relay contacts</text>' +
  '<text x="385" y="226" text-anchor="middle" class="lbl">P</text><text x="385" y="260" text-anchor="middle" class="sm">pump</text></svg>' +
  '<figcaption>The pump controller with an empty slot, A to E, for each protection part.</figcaption></figure>';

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
      { id: "c", title: "Spikes on our board's 12 V rail, in front of the 5 V converter that feeds the ESP32", body: RAIL_SVG, fields: [{ k: "c", label: "Part", seg: ["MOV", "TVS"], ans: "TVS", hint: "A DC rail on the board, protecting ICs.", wide: 1 }] }
    ],
    why: "<p><b>MOV</b> for the 220 V line: only it can absorb a surge of 100 J. It goes across Line and Neutral. Each big surge wears it a little, so in a mains panel it is a part we replace.</p>" +
      "<p><b>TVS</b> for the float-switch input and the 12 V rail: the energy is small, it must react fast, and it fits on our board. Choose one that starts to conduct just above the line's normal voltage.</p>" },

  { id: "q6", title: "Opto-isolator: light instead of a wire",
    given: [{ l: "GPIO high", v: "3.3 V" }, { l: "Opto's LED", v: "1.2 V, 10 mA", sub: "forward voltage and current" },
      { l: "ESP32 side", v: "USB 5 V", sub: "GND 1" }, { l: "Relay side", v: "12 V adapter", sub: "GND 2" }],
    steps: ["We put an opto-isolator between the GPIO and the 2N3904, and give the ESP32 its own supply (USB 5 V). The GPIO lights an LED inside the chip; a phototransistor on the relay side sees the light and turns the 2N3904 on.",
      "Find the resistor for the opto's LED, then decide how the two sides connect."],
    formula: optoSides(true) + EQS(mI("R") + EQ + mF(mS("V", "GPIO") + mO("−") + mS("V", "F"), mS("I", "F"))) +
      WHERE([[mS("V", "GPIO"), "GPIO high: 3.3 V"], [mS("V", "F"), "LED forward voltage: 1.2 V"], [mS("I", "F"), "LED current: 10 mA = 0.01 A"]]),
    parts: [
      { id: "a", title: "The LED resistor", body: LED_LOOP, fields: [
        { k: "r", label: "Resistor", unit: "Ω", ans: 210, tol: 0.01, traps: [[330, "That leaves out the LED's 1.2 V. The resistor only gets 3.3 − 1.2.", 0.01], [120, "That is the LED's voltage. The resistor gets 3.3 − 1.2.", 0.01]], hint: "(3.3 − 1.2) ÷ 0.01." }] },
      { id: "b", title: "The two sides", body: optoSides(false), fields: [
        { k: "x", label: "What crosses from the ESP32 side to the relay side?", opts: ["Light only", "Current, through a shared GND", "Both"], ans: "Light only", wide: 1 },
        { k: "g", label: "Join GND 1 and GND 2 with a wire?", seg: YN, ans: "No", hint: "What would a shared wire carry back to the ESP32?", wide: 1 },
        { k: "s", label: "Does the relay side still need its own supply?", seg: YN, ans: "Yes", hint: "If both sides share a supply, they share its wires too.", wide: 1 }] }
    ],
    why: EQS(mI("R") + EQ + mF(mN("3.3") + mO("−") + mN("1.2"), mN("0.01")) + EQ + mB("210") + mU("Ω")) +
      "<p>The nearest standard value, 220 Ω, gives about 9.5 mA: fine.</p>" +
      "<p>Only <b>light</b> crosses the chip. Keep <b>GND 1 and GND 2 apart</b> and give each side <b>its own supply</b>: then noise, spikes or a wiring fault on the relay side has no wire to reach the ESP32, or the person holding its USB cable. Join the grounds and the isolation is gone.</p>" },

  { id: "q7", title: "Our controller, protected",
    steps: ["Put each protection part in its slot, A to E. Each part is used once."],
    body: CTRL_SVG,
    parts: [
      { id: "a", title: "Five places", fields: [
        { k: "coil", label: "A: across the 12 V relay coil", opts: PROT, ans: "Flyback diode", wide: 1 },
        { k: "in", label: "B: in series with the board's 12 V input", opts: PROT, ans: "Polyswitch", wide: 1 },
        { k: "ac", label: "C: across Line and Neutral, where the pump gets 220 V", opts: PROT, ans: "MOV", wide: 1 },
        { k: "fl", label: "D: on the float-switch input, at the ESP32 pin", opts: PROT, ans: "TVS", wide: 1 },
        { k: "iso", label: "E: between the ESP32 pin and the 2N3904", opts: PROT, ans: "Opto-isolator", wide: 1 }] }
    ],
    why: "<p>Flyback diode on the coil (questions 1–3), polyswitch on the input (4), MOV on the mains and TVS on the input wire (5), opto-isolator between the logic and the power side (6).</p>" +
      "<p>An industrial PLC is built the same way: opto-isolators on every input terminal and relays on the outputs, so a fault in the field wiring stops at the terminals and never reaches the microcontroller inside.</p>" +
      "<p>Not every board needs all five: a board with one solenoid and no mains wiring needs only the flyback diode.</p>" }
];
