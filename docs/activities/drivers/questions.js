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
/* Pictures: img/<key>.jpg. Parts list them with img: [keys]. Datasheet art has its pin labels removed so it doesn't answer Q2. */
var IMG = {
  valve: "Solenoid valve", fan: "Electric fan", doorbell: "Electric doorbell", ledstrip: "Reel of LED strip",
  "2n3904": "2N3904 in a TO-92 package", "2sd596": "2SD596 in an SOT-23 package", bd681: "BD681 in a TO-126 package",
  ksd1691: "KSD1691 in a TO-126 package", irlml6344: "IRLML6344 in an SOT-23 package", irlb8721: "IRLB8721 in a TO-220 package"
};
var SW = ["Transistor", "Relay"], PF = ["Pass", "Fail"], YN = ["Yes", "No"];
var VCEO = "V<sub>CEO</sub>", IC = "I<sub>C</sub>", VCES = "V<sub>CE(sat)</sub>", PD = "P<sub>D</sub>",
    HFE = "h<sub>FE</sub>", IB = "I<sub>B</sub>", RB = "R<sub>B</sub>", VBE = "V<sub>BE</sub>",
    RDS = "R<sub>DS(on)</sub>", VGS = "V<sub>GS</sub>", TA = "T<sub>a</sub>", TC = "T<sub>c</sub>";
var VALVE = '<span class="nb">12 V</span>, <span class="nb">0.6 A</span>';
var E_SERIES = [150, 180, 220, 270, 330, 390, 470, 560, 680, 820];
var LOAD_W = [7.2, "12 V × 0.6 A is the valve's power. Use V_CE(sat)."];
var VTH = "That is V_GS(th): the MOSFET is barely on. Use the R_DS(on) rows.";
var OLD = "Use the 2SD596 datasheet. That part passed the first two checks.";
var FET2 = "That is the IRLB8721. Use the MOSFET the GPIO can drive.";

var NPN = '<svg class="npn" viewBox="0 0 250 190" role="img" aria-label="NPN transistor symbol. Terminal 1 is on the left, terminal 2 at the top right, terminal 3 at the bottom right with an arrow pointing out.">' +
  '<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
  '<circle cx="130" cy="95" r="52"/><path d="M40 95H110"/><path d="M110 62V128" stroke-width="6"/>' +
  '<path d="M112 82L155 57V14"/><path d="M112 108L155 133V176"/></g>' +
  '<path d="M152 131L135 129L142 117Z" fill="currentColor"/>' +
  '<text x="18" y="102">1</text><text x="168" y="28">2</text><text x="168" y="178">3</text></svg>';

var QUESTIONS = [
  { id: "q1", title: "What switches the load?",
    intro: "<p>Choose the switch for each load, using the rule from the lecture.</p>",
    parts: [
      { id: "a", title: "Solenoid valve", img: ["valve"], needs: "12 V DC, 0.6 A", fields: [
        { k: "s", label: "Switch", seg: SW, ans: "Transistor", hint: "Look at the supply: is it AC or DC?", wide: 1 }] },
      { id: "b", title: "Electric fan", img: ["fan"], needs: "220 V AC, 0.2 A", fields: [
        { k: "s", label: "Switch", seg: SW, ans: "Relay", hint: "Look at the supply: is it AC or DC?", wide: 1 }] },
      { id: "c", title: "Doorbell chime", img: ["doorbell"], needs: "12 V AC, 0.5 A", fields: [
        { k: "s", label: "Switch", seg: SW, ans: "Relay", hint: "The voltage is low, but is it AC or DC?", wide: 1 }] }
    ],
    why: "<p>DC load → transistor. AC load → relay. The chime is only 12 V, but it is AC. A single transistor like the ones in this lesson switches current in one direction, and AC keeps reversing.</p>" },

  { id: "q2", title: "Terminals on the NPN symbol",
    intro: "<p>Name each numbered terminal on the NPN schematic symbol.</p>",
    parts: [
      { id: "a", title: "Terminal names", body: NPN, fields: [1, 2, 3].map(function (n) {
        return { k: "p" + n, label: "Terminal " + n, opts: ["Base", "Collector", "Emitter"], ans: ["Base", "Collector", "Emitter"][n - 1], wide: 1,
          hint: ["This pin controls the switch.", "Load current enters the transistor here.", "The arrow marks this pin."][n - 1] };
      }) }
    ],
    why: "<p>The GPIO drives the <b>base</b>. Load current enters at the <b>collector</b> and leaves at the <b>emitter</b>, the terminal with the arrow. For a real part, look up the package pinout in its datasheet.</p>" },

  { id: "q3", title: "Checks 1 and 2: voltage and current",
    intro: "<p>Screen each transistor for the " + VALVE + " valve. Find " + VCEO + " and the continuous " + IC + " in the maximum ratings table. Compare them with the nominal supply voltage and load current.</p>",
    parts: [
      { id: "a", title: "<b>2N3904</b>", img: ["2n3904"], ds: DS.n3904, body: '<p class="muted">Page 3.</p>', fields: [
        { k: "v", label: VCEO, unit: "V", ans: 40, traps: [[60, "60 V is V_CBO, collector to base. Find V_CEO."]], hint: "Find V_CEO in Absolute Maximum Ratings." },
        { k: "vp", label: "Check 1 · Voltage", seg: PF, ans: "Pass", hint: "Compare V_CEO with the 12 V supply." },
        { k: "i", label: IC + " max", unit: "A", ans: 0.2, hint: "Find the continuous collector current." },
        { k: "ip", label: "Check 2 · Current", seg: PF, ans: "Fail", hint: "Compare I_C with the 0.6 A load." }] },
      { id: "b", title: "<b>2SD596</b>", img: ["2sd596"], ds: DS.d596, fields: [
        { k: "v", label: VCEO, unit: "V", ans: 25, traps: [[30, "30 V is V_CBO, collector to base. Find V_CEO."]], hint: "Find V_CEO in Maximum Ratings." },
        { k: "vp", label: "Check 1 · Voltage", seg: PF, ans: "Pass", hint: "Compare V_CEO with the 12 V supply." },
        { k: "i", label: IC + " max", unit: "A", ans: 0.7, hint: "Find the continuous collector current." },
        { k: "ip", label: "Check 2 · Current", seg: PF, ans: "Pass", hint: "Compare I_C with the 0.6 A load." }] }
    ],
    why: "<p><b>2N3904 fails</b> check 2: 0.2 A is a third of what the valve needs. <b>2SD596 passes</b> these nominal checks: 25 V &gt; 12 V and 0.7 A ≥ 0.6 A. For the circuit, check the peak turn-off voltage with flyback protection in place.</p>" },

  { id: "q4", title: "Check 3: power",
    intro: "<p>Find " + VCES + " max and read the collector and base currents in the same row. Use the voltage as a classroom estimate at the 0.6 A load current, assuming saturation.</p>" +
      '<p><span class="formula">P = ' + VCES + " × " + IC + "</span>Compare the estimate with the power rating at <b>" + TA + " = 25 °C</b>.</p>",
    parts: [
      { id: "a", title: "<b>2SD596</b> · from question 3", img: ["2sd596"], ds: DS.d596, fields: [
        { k: "v", label: VCES + " max", unit: "V", ans: 0.6, traps: [[0.3, OLD], [0.2, OLD]], hint: "Find V_CE(sat), Max column, in Electrical Characteristics." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 0.36, tol: 0.05, traps: [LOAD_W, [0.42, "Use the load current, 0.6 A, not the 0.7 A test current."]], hint: "V_CE(sat) × 0.6 A." },
        { k: "r", label: "Power rating at " + TA + " = 25 °C", unit: "W", ans: 0.2, traps: [[0.625, OLD], [625, OLD]], hint: "Find the collector power dissipation." }] },
      { id: "b", title: "<b>BD681</b> (Darlington)", img: ["bd681"], ds: DS.bd681, body: '<p class="muted">Passes checks 1 and 2: 100 V, 4 A.</p>', fields: [
        { k: "v", label: VCES + " max", unit: "V", ans: 2.5, hint: "Page 2, V_CE(sat) row. The Max cell is shared with the row below it." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 1.5, tol: 0.05, traps: [LOAD_W, [3.75, "Use the load current, 0.6 A, not the 1.5 A test current."]], hint: "V_CE(sat) × 0.6 A." },
        { k: "ambient", label: "Power rating at " + TA + " = 25 °C", unit: "W", ans: 1.25, traps: [[40, "40 W assumes the case is held at 25 °C. Use the ambient rating here."]], hint: "Page 1, the P_D row for ambient temperature." }] },
      { id: "c", title: "<b>KSD1691</b>", img: ["ksd1691"], ds: DS.d1691, body: '<p class="muted">Passes checks 1 and 2: 60 V, 5 A.</p>', fields: [
        { k: "v", label: VCES + " max", unit: "V", ans: 0.3, traps: [[0.1, "0.1 V is typical. Use the Max column."]], hint: "V_CE(sat), Max column." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 0.18, tol: 0.05, traps: [LOAD_W, [0.6, "Use the load current, 0.6 A, not the 2 A test current."]], hint: "V_CE(sat) × 0.6 A." },
        { k: "ambient", label: "Power rating at " + TA + " = 25 °C", unit: "W", ans: 1.3, traps: [[20, "20 W assumes the case is held at 25 °C. Use the ambient rating here."]], hint: "P_C, collector dissipation, at T_A = 25 °C." }] },
      { id: "d", title: "Compare your estimates", fields: [
        { k: "a", label: "Which part stays within its ambient rating?", opts: ["2SD596", "BD681", "KSD1691"], ans: "KSD1691", hint: "Compare each estimated loss with its 25 °C ambient rating.", wide: 1 }] }
    ],
    why: "<p><b>2SD596:</b> 0.36 W exceeds 0.2 W. <b>BD681:</b> 1.5 W exceeds 1.25 W. <b>KSD1691:</b> 0.18 W is within 1.3 W at 25 °C ambient under this estimate.</p><p>Each saturation-voltage row has its own test currents. Check the actual on-state voltage before relying on these loss estimates.</p>" },

  { id: "q5", title: "Two thermal ratings",
    intro: "<p>Use the loss estimates and ambient ratings from question 4. Find each case-temperature rating, then decide what cooling needs checking. The " + TC + " rating at 25 °C assumes the <b>case</b> is held at 25 °C.</p>",
    parts: [
      { id: "b", title: "<b>BD681</b>", img: ["bd681"], ds: DS.bd681, fields: [
        { k: "tc", label: PD + " at " + TC + " = 25 °C", unit: "W", ans: 40, traps: [[1.25, "1.25 W is the T_a rating."]], hint: "Page 1, the T_c row." },
        { k: "cooling", label: "What does the estimate support?", opts: ["Within the ambient rating", "Verify an improved cooling path"], ans: "Verify an improved cooling path", hint: "Compare 1.5 W with the ambient rating from Q4.", wide: 1 }] },
      { id: "c", title: "<b>KSD1691</b>", img: ["ksd1691"], ds: DS.d1691, fields: [
        { k: "tc", label: "P<sub>C</sub> at " + TC + " = 25 °C", unit: "W", ans: 20, traps: [[1.3, "1.3 W is the T_a rating."]], hint: "The T_C row in Absolute Maximum Ratings." },
        { k: "cooling", label: "What does the estimate support?", opts: ["Within the ambient rating", "Verify an improved cooling path"], ans: "Within the ambient rating", hint: "Compare 0.18 W with the ambient rating from Q4.", wide: 1 }] }
    ],
    why: "<p><b>BD681:</b> 1.5 W is over its 1.25 W free-air rating. Verify the thermal path, such as a heat sink that keeps the junction within its rating at the expected ambient temperature. The 40 W case rating assumes a case held at 25 °C.</p><p><b>KSD1691:</b> the 0.18 W estimate is within the 1.3 W ambient rating at 25 °C. The 20 W case rating uses a different cooling condition.</p>" },

  { id: "q6", title: "Check 4: base current",
    intro: "<p>Estimate base current for the 0.6 A valve. For this exercise, use the minimum gain at the listed collector test current closest to 0.6 A from above (or at 0.6 A if listed). Compare each estimate with a 20 mA GPIO budget.</p>" +
      '<p><span class="formula">' + IB + " = (" + IC + " ÷ " + HFE + "(min)) × 1.5</span></p>",
    parts: [
      { id: "b", title: "<b>BD681</b>", img: ["bd681"], ds: DS.bd681, fields: [
        { k: "h", label: HFE + " min", unit: "", ans: 750, hint: "Page 2, DC current gain, Min column." },
        { k: "i", label: IB + " estimate with × 1.5", unit: "mA", ans: 1.2, tol: 0.05, traps: [[0.8, "Include the × 1.5 margin."]], hint: "0.6 ÷ h_FE(min) × 1.5, then convert A to mA." }] },
      { id: "c", title: "<b>KSD1691</b>", img: ["ksd1691"], ds: DS.d1691, fields: [
        { k: "h", label: HFE + " min", unit: "", ans: 100, traps: [[60, "60 is tested at 0.1 A, below the load. Use the nearest test current at or above 0.6 A."], [50, "50 is tested at 5 A. A nearer test current is also above 0.6 A."], [400, "400 is the max. The worst case is the min."]], hint: "DC current gain, Min column, at the nearest I_C at or above 0.6 A." },
        { k: "i", label: IB + " estimate with × 1.5", unit: "mA", ans: 9, tol: 0.05, traps: [[6, "Include the × 1.5 margin."], [15, "Check your h_FE: which test current is at or above 0.6 A?"]], hint: "0.6 ÷ h_FE(min) × 1.5, then convert A to mA." }] },
      { id: "d", title: "Check the saturation conditions", fields: [
        { k: "sat", label: "Do the datasheets guarantee the Q4 saturation voltages at these estimated base currents?", seg: YN, ans: "No", hint: "Compare the collector and base currents in each saturation row with the valve and your estimates.", wide: 1 }] }
    ],
    why: "<p><b>BD681:</b> 0.6 ÷ 750 × 1.5 = 1.2 mA. <b>KSD1691:</b> 0.6 ÷ 100 × 1.5 = 9 mA. Both estimates are within 20 mA.</p><p>The gain rows describe active-region operation. The saturation rows use 6 mA at 1.5 A for the BD681 and 200 mA at 2 A for the KSD1691. Check saturation at the actual operating point.</p>" },

  { id: "q7", title: "Base resistor",
    intro: "<p>Size the resistor between the 3.3 V GPIO and the base, using " + IB + " from question 6.</p>" +
      '<p><span class="formula">' + RB + " = (3.3 V − " + VBE + ") ÷ " + IB + "</span>Use the <b>max</b> " + VBE + " from the datasheet as a classroom input. Round down to a value in the list, then check that it meets the base-current target and stays within 20 mA.</p>",
    parts: [
      { id: "b", title: "<b>BD681</b>", img: ["bd681"], ds: DS.bd681, body: '<p class="muted">This datasheet calls it V<sub>EB(on)</sub>.</p>', fields: [
        { k: "v", label: VBE + " max", unit: "V", ans: 2.5, traps: [[5, "5 V is V_EBO, a reverse limit. Find V_EB(on) on page 2."], [0.8, "Read the max from this datasheet. A Darlington has two junctions in series."], [0.7, "Read the max from this datasheet. A Darlington has two junctions in series."]], hint: "Page 2, Base Emitter On Voltage, Max column." },
        { k: "r", label: RB + " calculated", unit: "Ω", ans: 666.7, tol: 0.03, traps: [[1000, "Use I_B with the × 1.5 margin."]], hint: "(3.3 − V_BE) ÷ I_B, with I_B in amps." },
        { k: "s", label: "Standard value", opts: E_SERIES, unit: "Ω", ans: 560, hint: "Round down to the nearest value in the list.", wide: 1 }] },
      { id: "c", title: "<b>KSD1691</b>", img: ["ksd1691"], ds: DS.d1691, fields: [
        { k: "v", label: "V<sub>BE(sat)</sub> max", unit: "V", ans: 1.2, traps: [[0.9, "0.9 V is typical. Use the Max column."], [7, "7 V is V_EBO, a reverse limit. Find V_BE(sat)."], [0.8, "This datasheet gives its own V_BE(sat). Use the Max column."]], hint: "V_BE(sat), Max column." },
        { k: "r", label: RB + " calculated", unit: "Ω", ans: 233.3, tol: 0.03, traps: [[350, "Use I_B with the × 1.5 margin."]], hint: "(3.3 − V_BE) ÷ I_B, with I_B in amps." },
        { k: "s", label: "Standard value", opts: E_SERIES, unit: "Ω", ans: 220, hint: "Round down to the nearest value in the list.", wide: 1 }] },
      { id: "d", title: "Check the rounded resistors at 3.3 V",
        body: "<p>Use the listed maximum " + VBE + " to check the base-current target. Use 3.3 V ÷ " + RB + " as an upper bound on pin current.</p>",
        fields: [{ k: "budget", label: "Which choices meet both the target and the 20 mA budget?", opts: ["Both", "BD681 only", "KSD1691 only", "Neither"], ans: "Both", hint: "Use each rounded resistance in both checks.", wide: 1 }] }
    ],
    why: "<p><b>BD681:</b> 667 Ω → 560 Ω gives about 1.43 mA at the stated voltage drop, above the 1.2 mA target. Its upper bound is 3.3 V ÷ 560 Ω ≈ 5.9 mA.</p><p><b>KSD1691:</b> 233 Ω → 220 Ω gives about 9.55 mA at the stated voltage drop, above the 9 mA target. Its upper bound is 3.3 V ÷ 220 Ω = 15 mA. Both upper bounds are within 20 mA.</p>" },

  { id: "q8", title: "MOSFET gate drive",
    intro: "<p>Assume a low-side switch with a <b>minimum GPIO high of 2.6 V</b>. Find the lowest " + VGS + " at which each datasheet specifies a maximum " + RDS + ". Can the assumed GPIO high meet that gate-drive condition?</p>",
    parts: [
      { id: "a", title: "<b>IRLML6344</b>", img: ["irlml6344"], ds: DS.ml6344, fields: [
        { k: "v", label: "Lowest " + VGS + " listed", unit: "V", ans: 2.5, traps: [[4.5, "There is a second R_DS(on) row with a lower V_GS."], [1.1, VTH], [0.5, VTH], [0.8, VTH]], hint: "The V_GS given with each R_DS(on), page 1 or 2." },
        { k: "g", label: "GPIO high meets it?", seg: YN, ans: "Yes", hint: "Is 2.6 V at or above that V_GS?" }] },
      { id: "b", title: "<b>IRLB8721</b>", img: ["irlb8721"], ds: DS.lb8721, fields: [
        { k: "v", label: "Lowest " + VGS + " listed", unit: "V", ans: 4.5, traps: [[10, "There is a second R_DS(on) row with a lower V_GS."], [2.35, VTH], [1.35, VTH], [1.8, VTH]], hint: "Page 2, the Conditions column of the R_DS(on) rows." },
        { k: "g", label: "GPIO high meets it?", seg: YN, ans: "No", hint: "Is 2.6 V at or above that V_GS?" }] }
    ],
    why: "<p><b>IRLML6344:</b> the assumed 2.6 V high reaches the 2.5 V specification. <b>IRLB8721:</b> its lowest tabulated gate voltage for maximum " + RDS + " is 4.5 V. The gate threshold is measured at a small drain current and describes the start of conduction. Check load current and heat separately.</p>" },

  { id: "q9", title: "Four checks for a MOSFET",
    intro: "<p>Use the MOSFET whose gate-drive specification you can meet in question 8. Take " + RDS + " max from that row for a room-temperature conduction-loss estimate. Read the conditions attached to the current and power ratings.</p>" +
      '<p><span class="formula">P = I² × ' + RDS + "</span></p>",
    parts: [
      { id: "a", title: "The same valve", img: ["valve"], ds: DS.ml6344, needs: "12 V DC, 0.6 A", fields: [
        { k: "r", label: RDS + " max", unit: "mΩ", ans: 37, traps: [[29, "29 mΩ is specified at 4.5 V. The assumed minimum gate voltage is 2.6 V."], [27, "27 mΩ is typical. Use the Max column."], [22, "22 mΩ is typical at 4.5 V. Use the Max column at 2.5 V."], [16, FET2], [8.7, FET2]], hint: "R_DS(on), Max column, at V_GS = 2.5 V." },
        { k: "p", label: "Power lost, P", unit: "W", ans: 0.01332, tol: 0.05, traps: [[0.0222, "Square the current: I² = 0.36."], [13.3, "Convert mΩ to Ω: 1 Ω = 1000 mΩ."]], hint: "0.6² × R_DS(on), with R_DS(on) in Ω." }] },
      { id: "b", title: "A bigger load: LED strip", img: ["ledstrip"], ds: DS.ml6344, needs: "12 V DC, 3 A", fields: [
        { k: "v", label: "Check 1 · Nominal voltage", seg: PF, ans: "Pass", hint: "Compare V_DS with 12 V." },
        { k: "current", label: "Check 2 · Does the headline current rating apply at our gate voltage?", seg: YN, ans: "No", hint: "Read the gate voltage specified for continuous I_D in Absolute Maximum Ratings.", wide: 1 },
        { k: "p", label: "Power lost, P", unit: "W", ans: 0.333, tol: 0.05, traps: [[0.111, "Square the current: I² = 9."], [0.261, "Use R_DS(on) at V_GS = 2.5 V."], [333, "Convert mΩ to Ω: 1 Ω = 1000 mΩ."]], hint: "3² × R_DS(on), with R_DS(on) in Ω." },
        { k: "r", label: PD + " at " + TA + " = 25 °C", unit: "W", ans: 1.3, traps: [[0.8, "0.8 W is at T_A = 70 °C."]], hint: "Absolute Maximum Ratings, P_D at T_A = 25 °C." },
        { k: "thermal", label: "Check 3 · Estimate within the 25 °C power rating?", seg: YN, ans: "Yes", hint: "Compare the calculated loss with the 25 °C rating for the datasheet test board." },
        { k: "g", label: "Check 4 · Gate voltage", seg: PF, ans: "Pass", hint: "Compare the 2.6 V minimum GPIO high with the gate voltage from Q8." },
        { k: "verify", label: "What still needs verifying for this load?", opts: ["Current at our gate voltage and heat on our board", "Current only", "Heat only", "The four checks already establish suitability"], ans: "Current at our gate voltage and heat on our board", hint: "Read the gate-voltage condition for I_D and the mounting footnote for P_D.", wide: 1 }] }
    ],
    why: "<p><b>Valve:</b> 0.6² × 0.037 ≈ 0.013 W. The Q4 BJT loss estimate for the same load was about 14 times higher.</p><p><b>LED strip:</b> 30 V exceeds the 12 V nominal supply. The estimated 0.33 W is below 1.3 W at 25 °C for the datasheet test board, and the assumed 2.6 V high reaches the 2.5 V on-resistance specification. The 5 A continuous rating is for 10 V gate drive. Verify current capability at the available gate voltage and temperature rise on the actual board.</p>" }
];
