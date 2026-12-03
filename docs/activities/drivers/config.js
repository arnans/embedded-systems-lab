/* Shared by the quiz (index.html) and the board (board.html). Edit for a new term. */
var ACTIVITY = "drivers";                      // database path: es/<ACTIVITY>/<YYYY-MM-DD>/<group>/<device>
var GROUPS = [                                  // Canvas Lab Group set names, one pair per group
  { label: "Tuesday lab", prefix: "Lab-Tue-", n: 25 },
  { label: "Friday lab",  prefix: "Lab-Fri-", n: 44 }
];
var DB = "https://iot-farm-workshop-default-rtdb.asia-southeast1.firebasedatabase.app";
var EX_NAMES = {
  q1: "1 Switch", q2: "2 NPN terminals", q3: "3 V and I", q4: "4 Power", q5: "5 Ta / Tc",
  q6: "6 Base current", q7: "7 Base resistor", q8: "8 Gate drive", q9: "9 MOSFET"
};
