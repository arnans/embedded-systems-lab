/* Shared by the quiz (index.html) and the board (board.html). Edit for a new term. */
var ACTIVITY = "protection";                   // database path: es/<ACTIVITY>/<YYYY-MM-DD>/<group>/<device>
var GROUPS = [                                  // Canvas Lab Group set names, one pair per group
  { label: "Tuesday lab", prefix: "Lab-Tue-", n: 25 },
  { label: "Friday lab",  prefix: "Lab-Fri-", n: 44 }
];
var DB = "https://iot-farm-workshop-default-rtdb.asia-southeast1.firebasedatabase.app";
var EX_NAMES = {
  q1: "1 The spike", q2: "2 Diode direction", q3: "3 Which loads", q4: "4 Polyswitch",
  q5: "5 MOV or TVS", q6: "6 Opto-isolator", q7: "7 Where each goes"
};
