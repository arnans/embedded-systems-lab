/* Question content and answer key. Every value was read from the linked PDF on 3 Dec 2026.
   Field: k key · label · unit · ans · tol (relative; default 0.5%) · traps [[wrong value, hint]] · hint · seg / opts for choices.
   Instructor notes: courses repo, 261314-embedded-systems/2-69/content/driver-quiz-key.md */
var DS = {
  n3904: "https://datasheet.lcsc.com/datasheet/pdf/2526d597b0804bf59335610ea39deb50.pdf?productCode=C124482",
  d596: "https://datasheet.lcsc.com/datasheet/pdf/47dd569cccca4f10b57ddc5405b25ecb.pdf?productCode=C8546",
  bd681: "https://www.farnell.com/datasheets/2861470.pdf",
  d1691: "https://www.onsemi.com/pdf/datasheet/ksd1691-d.pdf",
  ml6344: "https://datasheet.lcsc.com/datasheet/pdf/7315a07892a30fcb4c99c87cd284d4a2.pdf?productCode=C53550",
  lb8721: "https://www.infineon.com/assets/row/public/documents/24/49/infineon-irlb8721-datasheet-en.pdf"
};
var SW = ["Transistor", "Relay"], PF = ["Pass", "Fail"], YN = ["Yes", "No"];
var VCEO = "V<sub>CEO</sub>", IC = "I<sub>C</sub>", VCES = "V<sub>CE(sat)</sub>", PD = "P<sub>D</sub>",
    HFE = "h<sub>FE</sub>", IB = "I<sub>B</sub>", RB = "R<sub>B</sub>", VBE = "V<sub>BE</sub>",
    RDS = "R<sub>DS(on)</sub>", VGS = "V<sub>GS</sub>", TA = "T<sub>a</sub>", TC = "T<sub>c</sub>";
var VALVE = '<span class="nb">12 V</span>, <span class="nb">0.6 A</span>';
var E_SERIES = [150, 180, 220, 270, 330, 390, 470, 560, 680, 820];
var LOAD_W = [7.2, "12 V × 0.6 A is the valve's power. Use V_CE(sat)."];
var VTH = "That is V_GS(th): the MOSFET is barely on. Use the R_DS(on) rows.";
var OLD = "That is a 2N3904 value. Use the transistor that passed question 3.";
var FET2 = "That is the IRLB8721. Use the MOSFET the GPIO can drive.";

var NPN = '<svg class="npn" viewBox="0 0 250 190" role="img" aria-label="NPN transistor symbol. Pin 1 is on the left, pin 2 at the top right, pin 3 at the bottom right with an arrow pointing out.">' +
  '<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
  '<circle cx="130" cy="95" r="52"/><path d="M40 95H110"/><path d="M110 62V128" stroke-width="6"/>' +
  '<path d="M112 82L155 57V14"/><path d="M112 108L155 133V176"/></g>' +
  '<path d="M152 131L135 129L142 117Z" fill="currentColor"/>' +
  '<text x="18" y="102">1</text><text x="168" y="28">2</text><text x="168" y="178">3</text></svg>';

var QUESTIONS = [
  { id: "q1", title: "What switches the load?",
    intro: "<p>Choose the switch for each load, using the rule from the lecture.</p>",
    parts: [
      { id: "a", title: "Solenoid valve", needs: "12 V DC, 0.6 A", fields: [
        { k: "s", label: "Switch", seg: SW, ans: "Transistor", hint: "Look at the supply: is it AC or DC?", wide: 1 }] },
      { id: "b", title: "Electric fan", needs: "220 V AC, 0.2 A", fields: [
        { k: "s", label: "Switch", seg: SW, ans: "Relay", hint: "Look at the supply: is it AC or DC?", wide: 1 }] },
      { id: "c", title: "Doorbell chime", needs: "12 V AC, 0.5 A", fields: [
        { k: "s", label: "Switch", seg: SW, ans: "Relay", hint: "The voltage is low, but is it AC or DC?", wide: 1 }] }
    ],
    why: "<p>DC load → transistor. AC load → relay. The chime is only 12 V, but it is AC. A single transistor like the ones in this lesson switches current in one direction, and AC keeps reversing.</p>" },

  { id: "q2", title: "NPN transistor pins",
    intro: "<p>Name each pin of this NPN transistor.</p>",
    parts: [
      { id: "a", title: "Pin names", body: NPN, fields: [1, 2, 3].map(function (n) {
        return { k: "p" + n, label: "Pin " + n, opts: ["Base", "Collector", "Emitter"], ans: ["Base", "Collector", "Emitter"][n - 1], wide: 1,
          hint: ["This pin controls the switch.", "Load current enters the transistor here.", "The arrow marks this pin."][n - 1] };
      }) }
    ],
    why: "<p>The GPIO drives the <b>base</b>. Load current enters at the <b>collector</b> and leaves at the <b>emitter</b>, the pin with the arrow.</p>" },

  { id: "q3", title: "Checks 1 and 2: voltage and current",
    intro: "<p>Can each transistor switch the valve, " + VALVE + "? Find " + VCEO + " and the continuous " + IC + " in the maximum ratings table.</p>",
    parts: [
      { id: "a", title: "<b>2N3904</b>", ds: DS.n3904, body: '<p class="muted">Page 3.</p>', fields: [
        { k: "v", label: VCEO, unit: "V", ans: 40, traps: [[60, "60 V is V_CBO, collector to base. Find V_CEO."]], hint: "Find V_CEO in Absolute Maximum Ratings." },
        { k: "vp", label: "Check 1 · Voltage", seg: PF, ans: "Pass", hint: "Compare V_CEO with the 12 V supply." },
        { k: "i", label: IC + " max", unit: "A", ans: 0.2, hint: "Find the continuous collector current." },
        { k: "ip", label: "Check 2 · Current", seg: PF, ans: "Fail", hint: "Compare I_C with the 0.6 A load." }] },
      { id: "b", title: "<b>2SD596</b>", ds: DS.d596, fields: [
        { k: "v", label: VCEO, unit: "V", ans: 25, traps: [[30, "30 V is V_CBO, collector to base. Find V_CEO."]], hint: "Find V_CEO in Maximum Ratings." },
        { k: "vp", label: "Check 1 · Voltage", seg: PF, ans: "Pass", hint: "Compare V_CEO with the 12 V supply." },
        { k: "i", label: IC + " max", unit: "A", ans: 0.7, hint: "Find the continuous collector current." },
        { k: "ip", label: "Check 2 · Current", seg: PF, ans: "Pass", hint: "Compare I_C with the 0.6 A load." }] }
    ],
    why: "<p><b>2N3904 fails</b> check 2: 0.2 A is a third of what the valve needs. <b>2SD596 passes</b> both: 25 V &gt; 12 V and 0.7 A ≥ 0.6 A.</p>" },

  { id: "q4", title: "Check 3: power",
    intro: "<p>Find " + VCES + " max, then calculate the power lost in the transistor when it is fully on at 0.6 A.</p>" +
      '<p><span class="formula">P = ' + VCES + " × " + IC + "</span>Compare it with the transistor's rated power. If the datasheet gives two power ratings, use the <b>larger</b> one for now.</p>",
    parts: [
      { id: "a", title: "The transistor that passed question 3", fields: [
        { k: "v", label: VCES + " max", unit: "V", ans: 0.6, traps: [[0.3, OLD], [0.2, OLD]], hint: "Find V_CE(sat), Max column, in Electrical Characteristics." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 0.36, tol: 0.05, traps: [LOAD_W, [0.42, "Use the load current, 0.6 A, not the 0.7 A test current."]], hint: "V_CE(sat) × 0.6 A." },
        { k: "r", label: "Rated power", unit: "W", ans: 0.2, traps: [[0.625, OLD], [625, OLD]], hint: "Find the collector power dissipation." },
        { k: "c", label: "Check 3 · Power", seg: PF, ans: "Fail", hint: "The power lost must be no more than the rated power." }] },
      { id: "b", title: "<b>BD681</b> (Darlington)", ds: DS.bd681, body: '<p class="muted">Passes checks 1 and 2: 100 V, 4 A.</p>', fields: [
        { k: "v", label: VCES + " max", unit: "V", ans: 2.5, hint: "Page 2, V_CE(sat) row. The Max cell is shared with the row below it." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 1.5, tol: 0.05, traps: [LOAD_W, [3.75, "Use the load current, 0.6 A, not the 1.5 A test current."]], hint: "V_CE(sat) × 0.6 A." },
        { k: "r", label: "Larger rated power", unit: "W", ans: 40, traps: [[1.25, "Use the larger of the two ratings here. Question 5 looks at the other one."]], hint: "Page 1, P_D." },
        { k: "c", label: "Check 3 · Power", seg: PF, ans: "Pass", hint: "The power lost must be no more than the rated power." }] },
      { id: "c", title: "<b>KSD1691</b>", ds: DS.d1691, body: '<p class="muted">Passes checks 1 and 2: 60 V, 5 A.</p>', fields: [
        { k: "v", label: VCES + " max", unit: "V", ans: 0.3, traps: [[0.1, "0.1 V is typical. Use the Max column."]], hint: "V_CE(sat), Max column." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 0.18, tol: 0.05, traps: [LOAD_W, [0.6, "Use the load current, 0.6 A, not the 2 A test current."]], hint: "V_CE(sat) × 0.6 A." },
        { k: "r", label: "Larger rated power", unit: "W", ans: 20, traps: [[1.3, "Use the larger of the two ratings here. Question 5 looks at the other one."]], hint: "P_C, collector dissipation." },
        { k: "c", label: "Check 3 · Power", seg: PF, ans: "Pass", hint: "The power lost must be no more than the rated power." }] }
    ],
    why: "<p><b>2SD596 fails:</b> 0.6 V × 0.6 A = 0.36 W, over its 0.2 W. It can carry the current but not the heat.</p><p><b>BD681:</b> 1.5 W of 40 W. <b>KSD1691:</b> 0.18 W of 20 W. Both pass for now. But what does the larger rating assume?</p>" },

  { id: "q5", title: "Two thermal ratings",
    intro: "<p>Compare the power lost in question 4 with both ratings. <b>" + TA + "</b> is in free air, with no heat sink. <b>" + TC + "</b> needs a heat sink that keeps the case at 25 °C.</p>",
    parts: [
      { id: "b", title: "<b>BD681</b>", ds: DS.bd681, fields: [
        { k: "ta", label: PD + " at " + TA + " = 25 °C", unit: "W", ans: 1.25, traps: [[40, "40 W is the T_c rating."]], hint: "Page 1, the T_a row." },
        { k: "tc", label: PD + " at " + TC + " = 25 °C", unit: "W", ans: 40, traps: [[1.25, "1.25 W is the T_a rating."]], hint: "Page 1, the T_c row." },
        { k: "h", label: "Needs a heat sink?", seg: YN, ans: "Yes", hint: "Is the power lost within the T_a rating?", wide: 1 }] },
      { id: "c", title: "<b>KSD1691</b>", ds: DS.d1691, fields: [
        { k: "ta", label: "P<sub>C</sub> at " + TA + " = 25 °C", unit: "W", ans: 1.3, traps: [[20, "20 W is the T_c rating."]], hint: "The T_A row in Absolute Maximum Ratings." },
        { k: "tc", label: "P<sub>C</sub> at " + TC + " = 25 °C", unit: "W", ans: 20, traps: [[1.3, "1.3 W is the T_a rating."]], hint: "The T_C row in Absolute Maximum Ratings." },
        { k: "h", label: "Needs a heat sink?", seg: YN, ans: "No", hint: "Is the power lost within the T_a rating?", wide: 1 }] }
    ],
    why: "<p><b>BD681:</b> 1.5 W is over its 1.25 W free-air rating, so it needs a heat sink. <b>KSD1691:</b> 0.18 W of 1.3 W, so it works in free air.</p>" },

  { id: "q6", title: "Check 4: base current",
    intro: "<p>How much base current does each transistor need to switch the 0.6 A valve?</p>" +
      '<p><span class="formula">' + IB + " = (" + IC + " ÷ " + HFE + "(min)) × 1.5</span></p>",
    parts: [
      { id: "b", title: "<b>BD681</b>", ds: DS.bd681, fields: [
        { k: "h", label: HFE + " min", unit: "", ans: 750, hint: "Page 2, DC current gain, Min column." },
        { k: "i", label: IB + " with × 1.5", unit: "mA", ans: 1.2, tol: 0.05, traps: [[0.8, "Include the × 1.5 margin."]], hint: "0.6 ÷ h_FE(min) × 1.5, then convert A to mA." },
        { k: "g", label: "GPIO can supply it?", seg: YN, ans: "Yes", hint: "The pin supplies about 20 mA at most.", wide: 1 }] },
      { id: "c", title: "<b>KSD1691</b>", ds: DS.d1691, fields: [
        { k: "h", label: HFE + " min", unit: "", ans: 100, traps: [[60, "60 is tested at 0.1 A, below the load. Use the nearest test current at or above 0.6 A."], [50, "50 is tested at 5 A. A nearer test current is also above 0.6 A."], [400, "400 is the max. The worst case is the min."]], hint: "DC current gain, Min column, at the nearest I_C at or above 0.6 A." },
        { k: "i", label: IB + " with × 1.5", unit: "mA", ans: 9, tol: 0.05, traps: [[6, "Include the × 1.5 margin."], [15, "Check your h_FE: which test current is at or above 0.6 A?"]], hint: "0.6 ÷ h_FE(min) × 1.5, then convert A to mA." },
        { k: "g", label: "GPIO can supply it?", seg: YN, ans: "Yes", hint: "The pin supplies about 20 mA at most.", wide: 1 }] }
    ],
    why: "<p><b>BD681:</b> 0.6 ÷ 750 × 1.5 = 1.2 mA. <b>KSD1691:</b> 0.6 ÷ 100 × 1.5 = 9 mA. Both are within 20 mA. A Darlington needs far less base current, but it loses more power (question 4).</p>" },

  { id: "q7", title: "Base resistor",
    intro: "<p>Size the resistor between the 3.3 V GPIO and the base, using " + IB + " from question 6.</p>" +
      '<p><span class="formula">' + RB + " = (3.3 V − " + VBE + ") ÷ " + IB + "</span>Use the <b>max</b> " + VBE + " from the datasheet. Then round <b>down</b> to a standard value, so the base gets a little more current.</p>",
    parts: [
      { id: "b", title: "<b>BD681</b>", ds: DS.bd681, body: '<p class="muted">This datasheet calls it V<sub>EB(on)</sub>.</p>', fields: [
        { k: "v", label: VBE + " max", unit: "V", ans: 2.5, traps: [[5, "5 V is V_EBO, a reverse limit. Find V_EB(on) on page 2."], [0.8, "Read the max from this datasheet. A Darlington has two junctions in series."], [0.7, "Read the max from this datasheet. A Darlington has two junctions in series."]], hint: "Page 2, Base Emitter On Voltage, Max column." },
        { k: "r", label: RB + " calculated", unit: "Ω", ans: 666.7, tol: 0.03, traps: [[1000, "Use I_B with the × 1.5 margin."]], hint: "(3.3 − V_BE) ÷ I_B, with I_B in amps." },
        { k: "s", label: "Standard value", opts: E_SERIES, unit: "Ω", ans: 560, hint: "Round down to the nearest value in the list.", wide: 1 }] },
      { id: "c", title: "<b>KSD1691</b>", ds: DS.d1691, fields: [
        { k: "v", label: "V<sub>BE(sat)</sub> max", unit: "V", ans: 1.2, traps: [[0.9, "0.9 V is typical. Use the Max column."], [7, "7 V is V_EBO, a reverse limit. Find V_BE(sat)."], [0.8, "This datasheet gives its own V_BE(sat). Use the Max column."]], hint: "V_BE(sat), Max column." },
        { k: "r", label: RB + " calculated", unit: "Ω", ans: 233.3, tol: 0.03, traps: [[350, "Use I_B with the × 1.5 margin."]], hint: "(3.3 − V_BE) ÷ I_B, with I_B in amps." },
        { k: "s", label: "Standard value", opts: E_SERIES, unit: "Ω", ans: 220, hint: "Round down to the nearest value in the list.", wide: 1 }] }
    ],
    why: "<p><b>BD681:</b> 0.8 V ÷ 1.2 mA = 667 Ω → 560 Ω. <b>KSD1691:</b> 2.1 V ÷ 9 mA = 233 Ω → 220 Ω, which gives about 9.5 mA. Both stay within 20 mA.</p>" },

  { id: "q8", title: "MOSFET gate drive",
    intro: "<p>Which MOSFET can an ESP32 GPIO drive directly? Find the <b>lowest " + VGS + "</b> at which the datasheet lists " + RDS + ". The 3.3 V pin must reach it.</p>",
    parts: [
      { id: "a", title: "<b>IRLML6344</b>", ds: DS.ml6344, fields: [
        { k: "v", label: "Lowest " + VGS + " listed", unit: "V", ans: 2.5, traps: [[4.5, "There is a second R_DS(on) row with a lower V_GS."], [1.1, VTH], [0.5, VTH], [0.8, VTH]], hint: "The V_GS given with each R_DS(on), page 1 or 2." },
        { k: "g", label: "GPIO can drive it?", seg: YN, ans: "Yes", hint: "Is 3.3 V at or above that V_GS?" }] },
      { id: "b", title: "<b>IRLB8721</b>", ds: DS.lb8721, fields: [
        { k: "v", label: "Lowest " + VGS + " listed", unit: "V", ans: 4.5, traps: [[10, "There is a second R_DS(on) row with a lower V_GS."], [2.35, VTH], [1.35, VTH], [1.8, VTH]], hint: "Page 2, the Conditions column of the R_DS(on) rows." },
        { k: "g", label: "GPIO can drive it?", seg: YN, ans: "No", hint: "Is 3.3 V at or above that V_GS?" }] }
    ],
    why: "<p><b>IRLML6344 works:</b> " + RDS + " is guaranteed at 2.5 V, and the pin gives 3.3 V. <b>IRLB8721 does not:</b> its lowest listed " + VGS + " is 4.5 V. Its V<sub>GS(th)</sub> is at most 2.35 V, below 3.3 V, but that only guarantees 25 µA.</p>" },

  { id: "q9", title: "Four checks for a MOSFET",
    intro: "<p>Use the MOSFET that works in question 8. Take " + RDS + " max at the " + VGS + " you found.</p>" +
      '<p><span class="formula">P = I² × ' + RDS + "</span></p>",
    parts: [
      { id: "a", title: "The same valve", needs: "12 V DC, 0.6 A", fields: [
        { k: "r", label: RDS + " max", unit: "mΩ", ans: 37, traps: [[29, "29 mΩ needs 4.5 V at the gate. The pin gives 3.3 V."], [27, "27 mΩ is typical. Use the Max column."], [22, "22 mΩ is typical at 4.5 V. Use the Max column at 2.5 V."], [16, FET2], [8.7, FET2]], hint: "R_DS(on), Max column, at V_GS = 2.5 V." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 0.01332, tol: 0.05, traps: [[0.0222, "Square the current: I² = 0.36."], [13.3, "Convert mΩ to Ω: 1 Ω = 1000 mΩ."]], hint: "0.6² × R_DS(on), with R_DS(on) in Ω." }] },
      { id: "b", title: "A bigger load: LED strip", needs: "12 V DC, 3 A", fields: [
        { k: "v", label: "Check 1 · Voltage", seg: PF, ans: "Pass", hint: "Compare V_DS with 12 V." },
        { k: "i", label: "Check 2 · Current", seg: PF, ans: "Pass", hint: "Compare the continuous I_D at T_A = 25 °C with 3 A." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 0.333, tol: 0.05, traps: [[0.111, "Square the current: I² = 9."], [0.261, "Use R_DS(on) at V_GS = 2.5 V."], [333, "Convert mΩ to Ω: 1 Ω = 1000 mΩ."]], hint: "3² × R_DS(on), with R_DS(on) in Ω." },
        { k: "r", label: PD + " at " + TA + " = 25 °C", unit: "W", ans: 1.3, traps: [[0.8, "0.8 W is at T_A = 70 °C."]], hint: "Absolute Maximum Ratings, P_D at T_A = 25 °C." },
        { k: "c", label: "Check 3 · Power", seg: PF, ans: "Pass", hint: "Compare the power lost with P_D." },
        { k: "g", label: "Check 4 · Gate drive", seg: PF, ans: "Pass", hint: "See question 8." }] }
    ],
    why: "<p><b>Valve:</b> 0.6² × 0.037 = 0.013 W. The KSD1691 loses 0.18 W with the same load, about 14 times more.</p><p><b>LED strip:</b> 30 V &gt; 12 V, 5 A ≥ 3 A, 3² × 0.037 = 0.33 W of 1.3 W, and 2.5 V ≤ 3.3 V. All four pass.</p>" }
];
