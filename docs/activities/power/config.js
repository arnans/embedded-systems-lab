/* Shared by the worksheet (index.html) and the board (board.html). Edit for a new term. */
var ACTIVITY = "power";                        // database path: es/<ACTIVITY>/<YYYY-MM-DD>/<group>/<device>
var GROUPS = [                                  // Canvas Lab Group set names, one pair per group
  { label: "Tuesday lab", prefix: "Lab-Tue-", n: 25 },
  { label: "Friday lab",  prefix: "Lab-Fri-", n: 44 }
];
var DB = "https://iot-farm-workshop-default-rtdb.asia-southeast1.firebasedatabase.app";
var EX_NAMES = { e1: "1 Sort", e2: "2 Direct", e3: "3 Convert" };
