/* Shared by the quiz (index.html) and the board (board.html). Edit for a new term. */
var ACTIVITY = "sensors";                      // database path: es/<ACTIVITY>/<YYYY-MM-DD>/<group>/<device>
var GROUPS = [                                  // Canvas Lab Group set names, one pair per group
  { label: "Tuesday lab", prefix: "Lab-Tue-", n: 25 },
  { label: "Friday lab",  prefix: "Lab-Fri-", n: 44 }
];
var DB = "https://iot-farm-workshop-default-rtdb.asia-southeast1.firebasedatabase.app";
var EX_NAMES = {
  q1: "1 Divider", q2: "2 Not linear", q3: "3 Choose Rref", q4: "4 Which circuit", q5: "5 OFF threshold",
  q6: "6 Noise vs gap", q7: "7 Filter weight", q8: "8 MQTT"
};
