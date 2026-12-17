/* Mini Project calibration: shared by the TA page (index.html) and the control page
   (private courses repo: 261314-embedded-systems/2-69/planning/calibration-control.html).
   Source of the cases and key: planning/calibration-cases.md and calibration-key.md in the courses repo.

   Database (same rules as the other activities: es/<activity>/<day>/<group>/<device>):
     host/control  {group, dev, ts, ex: {case: "B" | "none", phase: "wait" | "vote" | "results", epoch}}
     staff/<dev>   {group, dev, ts, ex: {on, epoch, <case>: {lv: {c2: "N", ...}, nc: {c2: {hyst: true}}, at}}}
   A TA document counts only when its epoch matches the control's; "start over" just raises the epoch. */
var CAL = (function () {
  var DB = "https://iot-farm-workshop-default-rtdb.asia-southeast1.firebasedatabase.app";
  var ACTIVITY = "calibration";
  var QUIZ_URL = "https://arnans.github.io/embedded-systems-lab/activities/calibration/";

  var LEVELS = [["M", "Mastery"], ["N", "Near Mastery"], ["B", "Below Mastery"], ["X", "No Evidence"]];
  var CLOS = [
    { k: "c2", name: "CLO 2", sub: "Sensing", min: "4 จาก 5",
      topics: [["din", "Digital input"], ["ain", "Analog input"], ["rate", "Sampling rate"], ["filt", "Filter"], ["hyst", "Hysteresis"]] },
    { k: "c3", name: "CLO 3", sub: "Actuation", min: "ครบ 3",
      topics: [["drv", "ไดรเวอร์"], ["pwr", "Power budget"], ["prot", "Circuit protection"]] },
    { k: "c4", name: "CLO 4", sub: "IoT", min: "ครบ 3",
      topics: [["conn", "Wi-Fi/MQTT connection"], ["ps", "Publish/Subscribe แบบสองทาง"], ["dash", "Dashboard"]] }
  ];

  var RULES = `
<table class="rt"><tr><th>ระดับ</th><th>ความหมาย</th></tr>
<tr><td>Mastery</td><td>ครบหัวข้อตามจำนวนขั้นต่ำของ CLO และทุกหัวข้อมีครบ 3 ข้อ: (1) สาธิตการทำงาน (2) อธิบายหลักการ (3) แสดงหลักฐานการทดสอบ</td></tr>
<tr><td>Near Mastery</td><td>ขาดหัวข้อเดียว</td></tr>
<tr><td>Below Mastery</td><td>ขาดตั้งแต่ 2 หัวข้อขึ้นไป</td></tr>
<tr><td>No Evidence</td><td>ไม่นำเสนอ</td></tr></table>
<p>Mini Project ให้ระดับสูงสุดที่ Mastery ไม่มี Exceeds Mastery</p>
<table class="rt"><tr><th>CLO</th><th>หัวข้อ</th><th>ขั้นต่ำ</th></tr>
<tr><td>CLO 2 Sensing</td><td>Digital input (Pull-up, Debounce), Analog input (ADC, วงจรแบ่งแรงดัน), Sampling rate, Filter, Hysteresis</td><td>4 จาก 5</td></tr>
<tr><td>CLO 3 Actuation</td><td>ไดรเวอร์, Power budget, Circuit protection (Flyback diode)</td><td>ครบ 3</td></tr>
<tr><td>CLO 4 IoT</td><td>Wi-Fi/MQTT connection, Publish/Subscribe แบบสองทาง, Dashboard</td><td>ครบ 3</td></tr></table>
<p><b>กติกาที่ต้องใช้ร่วมกัน</b></p>
<ul>
<li><b>หัวข้อไม่นับเมื่อหลักฐานขาดอย่างชัดเจน</b> ไม่ใช่เมื่อหลักฐานยังไม่สมบูรณ์ เช่น กราฟไม่มีหน่วยแต่อธิบายได้ ยังนับ</li>
<li><b>การอธิบายต้องผูกกับชิ้นงานของทีม</b> เช่น ค่าที่เลือกและเหตุผลที่เลือก การท่องนิยามได้แต่ตอบไม่ได้ว่าโครงงานของตัวเองตั้งค่าไว้เท่าไร ไม่นับเป็นข้อ (2)</li>
<li><b>สุ่มถามสมาชิก</b> คำตอบของคนที่ถูกถามคือระดับของทั้งคู่ "เพื่อนเป็นคนทำส่วนนั้น" ไม่ใช่คำตอบ</li>
<li><b>กฎความปลอดภัยของ CLO 3</b> ถ้าขับโหลดเหนี่ยวนำหรือโหลดไฟบ้านโดยไม่มีอุปกรณ์ป้องกันที่จำเป็น CLO 3 อยู่ที่ Below Mastery แม้จะครบหัวข้ออื่น</li>
<li><b>วงจรที่มีอยู่แล้วบนบอร์ดหรือโมดูล</b> (GoGo CM, โมดูลรีเลย์, L298N) นับได้เมื่อทีมชี้ตำแหน่ง อธิบายการทำงาน และมีหลักฐานการทดสอบครบ (1)–(3) เหมือนวงจรที่สร้างเอง การมีวงจรอยู่บนบอร์ดอย่างเดียวไม่นับ</li>
<li><b>LED ที่ขับจากขา GPIO โดยตรงไม่นับเป็นไดรเวอร์</b></li>
<li><b>การต่อบัส I2C (สาย, address) เป็นของ CLO 1</b> ซึ่งไม่ประเมินใน Mini Project ส่วนคุณภาพของค่าที่อ่านได้จากเซ็นเซอร์ I2C นับใน CLO 2</li>
</ul>
<p><b>วิธีอ่านแต่ละกรณี</b> แต่ละหัวข้อมี <b>สาธิต</b>, <b>อธิบาย</b> และ <b>หลักฐาน</b> ตรงกับข้อ (1), (2) และ (3) ของเกณฑ์ สาธิตและหลักฐานคือสิ่งที่ทีมทำให้เห็นและนำมาแสดง อธิบายคือคำอธิบายของสมาชิกที่ถูกสุ่ม ข้อความในเครื่องหมายคำพูดคือคำตอบตามที่นักศึกษาพูด <b>—</b> คือทีมไม่ได้นำเสนอสิ่งนั้น</p>`;

  /* Each row: [topic id, สาธิต, อธิบาย, หลักฐาน]. key: level per CLO; nc: topics that don't count. */
  var CASES = [
    { id: "B", name: "ประตูจับเวลาวิ่งระยะสั้นด้วยเลเซอร์",
      project: "ระบบอัตโนมัติ: จับเวลาและคำนวณความเร็วเฉลี่ยเมื่อผู้วิ่งตัดลำแสงจุดเริ่มต้นและเส้นชัย รีเลย์และไฟสัญญาณใช้ไฟจาก Adapter 12 V 1 A ส่วน ESP32 และเลเซอร์ใช้ไฟ 5 V จาก USB",
      member: "คนที่ต่อวงจรเป็นหลัก ส่วนโค้ดเพื่อนอีกคนเขียน",
      note: { c2: "ทีมเลือกครบ 5 หัวข้อ แผนโครงงานเขียนว่าอ่าน ADC ทุก 1 ms, Moving average 10 ค่า, Threshold ขาลง 1800 และขาขึ้น 2800" },
      rows: {
        c2: [
          ["din", "กดปุ่ม Arm/Reset และปุ่มเลือกระยะทาง", "ปุ่มต่อลง GND ใช้ Internal pull-up ในภาพปุ่มเด้งราว 5 ms หลัง Software debounce เหลือขอบเดียว", "ภาพ Logic Analyzer ของปุ่มก่อนและหลัง Debounce"],
          ["ain", "บังลำแสงด้วยมือแล้วค่า ADC เปลี่ยน", "LDR 2 ตัวต่อแบ่งแรงดันกับตัวต้านทาน 10 kΩ เลือก 10 kΩ ให้แรงดันตอนแสงถึงกับตอนแสงถูกบังห่างกันมากที่สุด", "ตารางแรงดันที่คำนวณไว้เทียบกับที่วัดได้ ตอนแสงถึงและตอนแสงถูกบัง"],
          ["rate", "ระบบจับเวลาได้เมื่อเดินผ่านลำแสง", `ถามว่าทำไมต้องอ่านถึงทุก 1 ms: "คนวิ่งเร็วสุดประมาณ 10 เมตรต่อวินาที ลำตัวหนาราว 20 เซนติเมตร ลำแสงจะถูกบังแค่ประมาณ 20 ms ครับ ถ้าอ่านห่างเกินไปอาจพลาดหรือเวลาคลาดเคลื่อน อ่านทุก 1 ms เวลาจะคลาดไม่เกิน 1 ms"`, "Log ที่มีเวลากำกับ แสดงการอ่าน ADC ทุก 1 ms"],
          ["filt", "ระบบจับเวลาได้ถูกต้องใต้หลอดไฟในห้อง", `"Moving average 10 ค่า ลด Noise จากหลอดไฟในห้อง ค่าเลยหน่วงไปประมาณ 10 ms ซึ่งยังสั้นกว่าเวลาที่ลำแสงถูกบัง แต่ยังไม่ได้เก็บกราฟเทียบครับ"`, "<b>ไม่มีกราฟค่าดิบเทียบกับค่าหลังกรอง</b>"],
          ["hyst", `เดินผ่านลำแสงแล้วสถานะ "ตัดแสง" เปลี่ยน`, `"Hysteresis คือการใช้ Threshold สองค่า ค่าหนึ่งสำหรับขาขึ้น อีกค่าสำหรับขาลง เพื่อไม่ให้สถานะแกว่งไปมาเมื่อสัญญาณอยู่ใกล้จุดตัดสินใจ ทำให้ระบบเสถียรขึ้นครับ" ถามว่าของทีมตั้งไว้เท่าไร เลือกจากอะไร: "ต้องดูในโค้ดครับ เพื่อนเป็นคนตั้ง" ถามว่าถ้าแสงในห้องสว่างขึ้น ระบบยังจับได้ถูกไหม: "Hysteresis จะช่วยให้ระบบไม่สับสนครับ"`, `กราฟค่า ADC ตอนคนเดินผ่านลำแสงคู่กับสถานะ "ตัดแสง"`]
        ],
        c3: [
          ["drv", "ไฟสัญญาณ 12 V ติดเมื่อเข้าเส้นชัย Logic-level MOSFET (IRLZ44N) ขับคอยล์รีเลย์ 12 V แล้วรีเลย์เปิดไฟสัญญาณ", `"คอยล์รีเลย์กินแค่ 70 mA ครับ IRLZ44N รับกระแสได้หลายสิบแอมป์ และเป็น Logic-level เปิดได้เต็มที่ด้วย 3.3 V จากขา GPIO"`, "ภาพ Multimeter วัดกระแสคอยล์รีเลย์ได้ 70 mA"],
          ["pwr", "ไฟสัญญาณติดระหว่างจับเวลา ระบบยังทำงานต่อ", "ฝั่ง 12 V มีแค่คอยล์รีเลย์กับไฟสัญญาณ รวมแล้วไม่ถึงครึ่งของ Adapter 1 A ส่วนฝั่ง 5 V แยกไปใช้ USB", "ตาราง Power budget ทั้งฝั่ง 12 V และ 5 V"],
          ["prot", "รีเลย์ตัดต่อซ้ำหลายรอบ MOSFET ไม่เสียหาย", `ถามว่าไดโอดต่อทิศไหน ทำไม: "Cathode ต่อฝั่ง +12 V ครับ ตอนปกติไดโอดไม่นำกระแส พอ MOSFET ตัด คอยล์สร้างแรงดันกลับขั้ว ไดโอดจะนำให้กระแสวนในคอยล์จนหมดไป"`, "ชี้ 1N4007 ที่คร่อมคอยล์รีเลย์ในวงจรจริง"]
        ],
        c4: [
          ["conn", "Dashboard แสดงผลของแต่ละรอบ", "ตอนเปิดเครื่อง ESP32 ต่อ Wi-Fi แล้วต่อ Broker ไฟสถานะกะพริบจนกว่าจะเชื่อมต่อได้", "Serial Monitor แสดงข้อความเชื่อมต่อ Broker สำเร็จ"],
          ["ps", "ผู้ประเมินกด Arm จาก Dashboard แล้วเดินผ่านลำแสงทั้งสองจุด เวลาและความเร็วขึ้นบน Dashboard", "Dashboard ส่งคำสั่ง Arm, Reset และระยะทางลงมา ESP32 ส่งเวลาและความเร็วขึ้นไป", "ผลที่ผู้ประเมินลองเอง"],
          ["dash", "ตารางเวลาและความเร็วของแต่ละรอบ พร้อมปุ่มสั่งงาน", "ความเร็วคำนวณจากระยะทางที่ตั้งบน Dashboard หารด้วยเวลาระหว่างสองลำแสง", "ตารางผลบน Dashboard ระหว่างสาธิต"]
        ]
      },
      key: { c2: "N", c3: "M", c4: "M" },
      nc: { c2: ["filt", "hyst"], c3: [], c4: [] },
      why: {
        c2: "เลือก 5 หัวข้อ ครบสมบูรณ์ 3 หัวข้อ ขั้นต่ำคือ 4 จึงขาดหัวข้อเดียว ได้ Near ไม่ใช่ Below · Hysteresis ไม่นับข้อ (2): ท่องนิยามได้ แต่บอก Threshold ของทีม (1800/2800) และเหตุผลที่เลือกไม่ได้ · Filter ไม่นับข้อ (3): อธิบายดี แต่ไม่มีกราฟค่าดิบเทียบกับค่าหลังกรอง",
        c3: "ครบ 3 หัวข้อ IRLZ44N ขับคอยล์รีเลย์ และนักศึกษาอธิบายได้ว่าทำไมจึงเหมาะ (คอยล์ 70 mA, Logic-level ที่ 3.3 V) มี 1N4007 คร่อมคอยล์ถูกทิศ",
        c4: "ครบสมบูรณ์ทั้ง 3 หัวข้อ" },
      trap: "ยอมรับนิยามที่ท่องได้คล่องว่าเป็นคำอธิบาย หรือนับหัวข้อที่ขาดเทียบกับ 5 หัวข้อ (ขาด 2 → Below) แทนที่จะเทียบกับขั้นต่ำ 4 (ครบ 3 → Near) ส่วน Sampling rate เป็นตัวอย่างคำอธิบายที่ผูกกับชิ้นงานได้ดี" },

    { id: "C", name: "ตู้สาธิตแรงลอยตัวของโคมลอย",
      project: "สาธิตหลักการทางวิทยาศาสตร์: ให้ความร้อนกับอากาศในโคมลอยขนาดเล็กภายในตู้ใส แล้วแสดงอุณหภูมิและแรงลอยตัวสุทธิที่คำนวณได้ ใช้ Adapter 12 V 5 A และ Buck converter 12 V เป็น 5 V จ่ายให้ ESP32 และจอ LCD",
      member: "คนที่สอง",
      note: { c2: "ทีมเลือกครบ 5 หัวข้อ" },
      rows: {
        c2: [
          ["din", "กดปุ่มเลือกโหมดแล้วโหมดเปลี่ยนครั้งละหนึ่งขั้น", "ปุ่มใช้ Pull-up ตั้ง Debounce 20 ms เพราะในภาพปุ่มเด้งราว 8 ms", "ภาพ Logic Analyzer ของปุ่มก่อนและหลัง Debounce"],
          ["ain", "หมุน Potentiometer แล้วอุณหภูมิเป้าหมายบน LCD เปลี่ยน", "Potentiometer 10 kΩ เป็นวงจรแบ่งแรงดัน ค่า ADC 0–4095 แปลงเป็นอุณหภูมิเป้าหมาย 30–60 °C", "ตารางตำแหน่งปุ่มหมุน แรงดันที่วัดได้ และอุณหภูมิเป้าหมาย 3 จุด"],
          ["rate", "อุณหภูมิบน LCD อัปเดตวินาทีละ 2 ครั้ง", "อากาศในตู้เปลี่ยนช้า อ่าน DS18B20 ทุก 500 ms ก็ตามทัน และตั้งความละเอียดไว้ 11 bit ซึ่งแปลงค่าเสร็จใน 375 ms", "Log ที่มีเวลากำกับ อ่านค่าทุก 500 ms"],
          ["filt", "กราฟค่าดิบกับค่าหลังกรองแบบสด", "ใช้ Moving average 5 ค่า ค่าหลังกรองแกว่งไม่เกิน ±0.3 องศา", "กราฟค่าดิบเทียบกับค่าหลังกรอง"],
          ["hyst", "ฮีตเตอร์ติดดับรอบอุณหภูมิเป้าหมาย", `ถามว่าทำไมเลือก ±2 องศา: "อากาศในตู้เปลี่ยนอุณหภูมิช้า และค่าหลังกรองแกว่งไม่เกิน ±0.3 องศา ±2 องศาทำให้รีเลย์สลับประมาณนาทีละครั้ง ถ้าแคบกว่านี้รีเลย์จะดังถี่มาก"`, "กราฟอุณหภูมิคู่กับสถานะรีเลย์ ที่สลับที่อุณหภูมิเป้าหมาย ±2 °C"]
        ],
        c3: [
          ["drv", "โมดูลรีเลย์ 1 ช่อง (คอยล์ 5 V) เปิดปิด PTC heater 12 V 50 W และ Logic-level MOSFET ขับพัดลม DC 12 V", `ถามว่าทำไมไม่ใช้ MOSFET กับฮีตเตอร์เหมือนพัดลม: "4 A ถ้าใช้ MOSFET ไม่มีฮีตซิงก์จะร้อนครับ หน้าสัมผัสรีเลย์ทนได้ 10 A และเราไม่ได้สลับถี่ เพราะมี Hysteresis ±2 องศา รีเลย์เลยไม่สึกเร็ว"`, "ภาพ Multimeter วัดกระแส PTC heater ได้ 4.0 A และสเปกหน้าสัมผัสรีเลย์ 10 A"],
          ["pwr", "เปิดฮีตเตอร์แล้ว ESP32 ไม่รีเซ็ต", "รวม 4.51 A ยังต่ำกว่า 5 A ของ Adapter", "ตาราง Power budget รวม 4.51 A เทียบกับ Adapter 5 A และภาพ Scope ของราง 5 V ตอนฮีตเตอร์เปิด แรงดันตกเล็กน้อยแต่ ESP32 ไม่รีเซ็ต"],
          ["prot", "พัดลมและรีเลย์ทำงานซ้ำหลายรอบ", `ถามว่า Flyback diode คร่อมอะไร: "คร่อมพัดลมครับ เพราะพัดลมมีขดลวด" ถามว่าฝั่งรีเลย์ต้องมีไหม: "ไม่ต้องครับ เพราะฮีตเตอร์เป็นตัวต้านทาน ไม่ใช่โหลดเหนี่ยวนำ" ถามว่าตัวรีเลย์เองมีคอยล์ไหม: "... ไม่แน่ใจครับ ในแผนเขียนว่าจะคร่อมคอยล์รีเลย์ แต่ตอนต่อจริงเปลี่ยนมาใช้โมดูล เลยไม่ได้ใส่เพิ่ม" ถามว่าบนโมดูลมีไดโอดอยู่ไหม: "ไม่ทราบครับ"`, "ชี้ 1N5819 ที่คร่อมพัดลม <b>บนโมดูลรีเลย์มีไดโอดตัวเล็กติดอยู่ข้างคอยล์ (ตำแหน่ง D1) ทีมไม่ได้ชี้หรือพูดถึง</b>"]
        ],
        c4: [
          ["conn", "ค่าบน Dashboard อัปเดตต่อเนื่อง", "ESP32 เชื่อมต่อ Broker ใหม่เองเมื่อหลุด และส่งค่าทุก 2 วินาที เพราะอุณหภูมิในตู้เปลี่ยนช้า", "Serial Monitor แสดงข้อความเชื่อมต่อ Broker สำเร็จ"],
          ["ps", "ผู้ประเมินเปลี่ยนอุณหภูมิเป้าหมายจาก Dashboard แล้วรีเลย์ทำงาน", "ESP32 ส่งอุณหภูมิทั้งสองจุด แรงลอยตัว และสถานะขึ้นไป และรับคำสั่งเลือกโหมด เปิดปิดระบบ และตั้งอุณหภูมิเป้าหมายลงมา", "ผลที่ผู้ประเมินลองเอง"],
          ["dash", "แสดงอุณหภูมิทั้งสองจุด แรงลอยตัวสุทธิ และสถานะ พร้อมช่องสั่งงาน", "แรงลอยตัวคำนวณจากความหนาแน่นของอากาศที่อุณหภูมิในโคมเทียบกับในตู้", "ค่าบน Dashboard ระหว่างสาธิต"]
        ]
      },
      key: { c2: "M", c3: "N", c4: "M" },
      nc: { c2: [], c3: ["prot"], c4: [] },
      why: {
        c2: "ครบ 5 หัวข้อ และทุกหัวข้อครบ 3 ข้อ",
        c3: "ไดรเวอร์และ Power budget ครบ Circuit protection ไม่นับ: คอยล์รีเลย์เป็นโหลดเหนี่ยวนำ ไดโอดบนโมดูล (D1) มีอยู่ แต่ทีมชี้และอธิบายไม่ได้ ไดโอดที่พัดลมใช้แทนฝั่งรีเลย์ไม่ได้ · ไม่ถึง Below เพราะวงจรมีการป้องกันอยู่แล้ว กฎความปลอดภัยใช้เมื่อขับโหลดเหนี่ยวนำโดยไม่มีอุปกรณ์ป้องกัน",
        c4: "ครบสมบูรณ์ทั้ง 3 หัวข้อ" },
      trap: `ให้ Below ตามกฎความปลอดภัย หรือให้ Mastery เพราะ "ยังไงไดโอดก็มีอยู่แล้ว" ชิ้นส่วนที่อยู่บนโมดูลต้องครบ (1)–(3) เหมือนวงจรที่ทีมต่อเอง` },

    { id: "E", name: "ไดนาโมสาธิตการเหนี่ยวนำแม่เหล็กไฟฟ้า",
      project: "สาธิตหลักการทางวิทยาศาสตร์: หมุนมอเตอร์ DC ด้วยมือให้เป็นไดนาโม แล้ววัดความเร็วรอบ แรงดัน กระแส และกำลังไฟฟ้าที่ผลิตได้ ESP32 ใช้ไฟจาก USB",
      member: "คนที่สอง",
      note: { c2: "ทีมเลือก 4 หัวข้อ" },
      rows: {
        c2: [
          ["din", "หมุนไดนาโมแล้วจำนวนรอบเพิ่มขึ้น", "Hall sensor แบบดิจิทัล (A3144) มีเอาต์พุตแบบ Open collector จึงต้องมี Pull-up 10 kΩ", "ภาพ Logic Analyzer ของพัลส์จาก Hall sensor ตอนหมุน"],
          ["ain", "ปั่นเร็วขึ้นแล้วแรงดันบนจอเพิ่มขึ้น", "วงจรแบ่งแรงดัน 22 kΩ + 10 kΩ ลดแรงดันสูงสุดของไดนาโมราว 10 V ให้เหลือไม่เกิน 3.3 V ส่วนกระแสวัดจากแรงดันคร่อมตัวต้านทาน 1 Ω", "ตารางแรงดันที่คำนวณไว้เทียบกับที่วัดได้ 3 ระดับความเร็ว"],
          ["rate", "ค่าบนจออัปเดตวินาทีละ 10 ครั้ง", `ถามว่าทำไมอ่านค่าทุก 100 ms: "คนหมุนด้วยมือ ความเร็วเปลี่ยนในระดับวินาทีครับ วินาทีละ 10 ครั้งก็เห็นการเปลี่ยนแปลงทัน และไม่ส่ง MQTT ถี่เกินไป"`, "Log ที่มีเวลากำกับ แสดงการอ่าน ADC ทุก 100 ms"],
          ["filt", "ชี้ตัวเก็บประจุ 100 nF กับตัวต้านทาน 33 kΩ บน Breadboard", `ถามว่าตัวเก็บประจุทำหน้าที่อะไร: "กรอง Noise ก่อนเข้า LED ครับ ต่อกับตัวต้านทาน 33 kΩ ตอนลองในแล็บผลยังรวน ๆ อยู่ ยังไม่มีกราฟ"`, "<b>ไม่มีกราฟหรือผลวัดของ Filter</b>"],
          ["hyst", "—", "—", "—"]
        ],
        c3: [
          ["drv", "LED ติดเมื่อความเร็วรอบเกินค่าที่ตั้งไว้ และใบพัดหมุนเมื่อปั่นไดนาโม", `ถามว่าไดรเวอร์อยู่ตรงไหน: "LED ครับ ต่อจาก GPIO ผ่าน R 1 kΩ และมอเตอร์ใบพัดก็หมุนจากไฟที่ปั่นได้" ถามว่า ESP32 สั่งมอเตอร์ใบพัดได้ไหม: "ไม่ได้ครับ มันหมุนเองตามไฟจากไดนาโม"`, "—"],
          ["pwr", "—", "—", "<b>ไม่มีตาราง Power budget</b>"],
          ["prot", "—", "—", "—"]
        ],
        c4: [
          ["conn", "ค่าบน MQTT Tiles อัปเดตต่อเนื่องระหว่างปั่น", "ESP32 ส่งค่าขึ้น Broker ทุก 100 ms พร้อมกับรอบการอ่าน", "ค่าบน Tiles เปลี่ยนตามการปั่นระหว่างสาธิต"],
          ["ps", "—", `ถามว่า Dashboard สั่งอะไรกลับไปที่บอร์ดได้บ้าง: "รีเซ็ตพลังงานสะสมได้ครับ แต่สั่งจากคอมผ่านสาย USB ใน Serial Monitor" ถามว่าส่งผ่าน MQTT จาก Dashboard ได้ไหม: "ยังไม่ได้ครับ ตอนนี้ Tiles แสดงค่าอย่างเดียว"`, "—"],
          ["dash", "MQTT Tiles แสดงความเร็วรอบ แรงดัน กระแส กำลังไฟฟ้า และพลังงานสะสม", "พลังงานสะสมคำนวณจากกำลังไฟฟ้าคูณช่วงเวลา 100 ms แล้วบวกสะสม", "ค่าบน Tiles ระหว่างสาธิต"]
        ]
      },
      key: { c2: "N", c3: "B", c4: "N" },
      nc: { c2: ["filt", "hyst"], c3: ["drv", "pwr", "prot"], c4: ["ps"] },
      why: {
        c2: "เลือก 4 หัวข้อ ครบสมบูรณ์ 3 หัวข้อ (Digital input, Analog input, Sampling rate) จึงขาดหัวข้อเดียว · Filter ไม่นับ: วงจร RC อยู่หน้า LED ไม่ได้อยู่ที่อินพุตของเซนเซอร์ และไม่มีหลักฐาน",
        c3: "ไดรเวอร์ไม่นับ: LED จากขา GPIO ไม่ใช่ไดรเวอร์ และ ESP32 สั่งมอเตอร์ใบพัดไม่ได้ · ไม่มี Power budget · ไม่ได้นำเสนอ Circuit protection ขาดตั้งแต่ 2 หัวข้อจึงเป็น Below กฎความปลอดภัยไม่เกี่ยว เพราะวงจรไม่ได้ขับโหลดเหนี่ยวนำ",
        c4: "Wi-Fi/MQTT และ Dashboard นับ (Tiles แสดงค่าสดได้) · Publish/Subscribe ไม่นับ เพราะคำสั่งส่งผ่าน USB Serial ไม่ใช่ MQTT ขาดหัวข้อเดียวจึงเป็น Near" },
      trap: "นับ Dashboard ที่แสดงค่าอย่างเดียวว่าขาดทั้ง Publish/Subscribe และ Dashboard แล้วให้ CLO 4 เป็น Below ช่องทางสั่งงานที่ขาดไปนับครั้งเดียว ที่ Publish/Subscribe" }
  ];

  function caseOf(id) { for (var i = 0; i < CASES.length; i++) if (CASES[i].id === id) return CASES[i]; return null; }
  function topicName(clo, t) { for (var i = 0; i < clo.topics.length; i++) if (clo.topics[i][0] === t) return clo.topics[i][1]; return t; }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function dayUrl(day) { return DB + "/es/" + ACTIVITY + "/" + day; }

  /* ---------- live tree from the database stream (same as the lab boards) ---------- */
  function apply(tree, kind, path, data) {
    var parts = String(path || "/").split("/").filter(Boolean);
    if (kind === "put" && !parts.length) return data || {};
    var node = tree;
    for (var i = 0; i < parts.length - 1; i++) {
      if (typeof node[parts[i]] !== "object" || !node[parts[i]]) node[parts[i]] = {};
      node = node[parts[i]];
    }
    var leaf = parts[parts.length - 1];
    if (kind === "patch") {
      var t = leaf === undefined ? node : (node[leaf] = (typeof node[leaf] === "object" && node[leaf]) || {});
      Object.keys(data || {}).forEach(function (k) { if (data[k] === null) delete t[k]; else t[k] = data[k]; });
    } else if (data === null) delete node[leaf];
    else node[leaf] = data;
    return tree;
  }
  function control(tree) {
    var c = tree && tree.host && tree.host.control && tree.host.control.ex;
    return { case: (c && c.case) || "none", phase: (c && c.phase) || "wait", epoch: (c && c.epoch) || 0 };
  }
  function staff(tree, epoch) {                 // TA documents of the current epoch
    var devs = (tree && tree.staff) || {}, out = [];
    Object.keys(devs).forEach(function (d) {
      var ex = devs[d] && devs[d].ex;
      if (ex && (ex.epoch || 0) === epoch) out.push({ dev: d, ex: ex });
    });
    return out;
  }
  function tally(docs, c) {
    var t = { n: 0 };
    CLOS.forEach(function (clo) {
      t[clo.k] = { lv: { M: 0, N: 0, B: 0, X: 0 }, nc: {} };
      clo.topics.forEach(function (tp) { t[clo.k].nc[tp[0]] = 0; });
    });
    docs.forEach(function (d) {
      var a = d.ex[c.id];
      if (!a || !a.lv) return;
      t.n++;
      CLOS.forEach(function (clo) {
        var v = a.lv[clo.k];
        if (t[clo.k].lv[v] !== undefined) t[clo.k].lv[v]++;
        var nc = (a.nc && a.nc[clo.k]) || {};
        Object.keys(nc).forEach(function (tp) { if (nc[tp] && t[clo.k].nc[tp] !== undefined) t[clo.k].nc[tp]++; });
      });
    });
    return t;
  }

  /* ---------- HTML ---------- */
  function caseHTML(c) {
    var h = '<p class="proj"><b>โครงงาน</b> ' + c.project + '</p><p class="proj"><b>สมาชิกที่ถูกสุ่ม</b> ' + c.member + '</p>';
    CLOS.forEach(function (clo) {
      h += '<h3 class="clo-h" id="info-' + clo.k + '">' + clo.name + ' <small>' + clo.sub + '</small></h3>';
      if (c.note[clo.k]) h += '<p class="clo-note">' + c.note[clo.k] + '</p>';
      c.rows[clo.k].forEach(function (r) {
        var none = r[1] === "—" && r[2] === "—" && r[3] === "—";
        h += '<div class="topic' + (none ? " none" : "") + '"><div class="tn">' + topicName(clo, r[0]) + (none ? ' <span class="muted">· ไม่ได้นำเสนอ</span>' : "") + '</div>' +
          (none ? "" : '<dl><dt>สาธิต</dt><dd>' + r[1] + '</dd><dt>อธิบาย</dt><dd>' + r[2] + '</dd><dt>หลักฐาน</dt><dd>' + r[3] + '</dd></dl>') + '</div>';
      });
    });
    return h;
  }

  /* results: level bars and "doesn't count" bars per CLO, with the key; mine = this TA's answer (optional) */
  function resultsHTML(c, docs, mine) {
    var t = tally(docs, c), h = '<p class="rn">ส่งคำตอบ <b>' + t.n + '</b> คน</p>';
    function bar(label, sub, v, n, isKey, isMine) {
      var pct = n ? Math.round(100 * v / n) : 0;
      return '<div class="hb' + (isKey ? " key" : "") + '"><span class="hl">' + label + (sub ? '<small>' + sub + '</small>' : "") + '</span>' +
        '<span class="track"><i style="width:' + pct + '%"></i></span><span class="hv">' + v + ' <small>(' + pct + '%)</small>' +
        (isKey ? ' <b class="tick">✓ เฉลย</b>' : "") + (isMine ? ' <span class="me">คุณ</span>' : "") + '</span></div>';
    }
    CLOS.forEach(function (clo) {
      var k = t[clo.k], key = c.key[clo.k], my = mine && mine.lv ? mine.lv[clo.k] : null, myNc = (mine && mine.nc && mine.nc[clo.k]) || {};
      h += '<section class="res"><h3 class="clo-h">' + clo.name + ' <small>' + clo.sub + ' · ขั้นต่ำ ' + clo.min + '</small></h3>';
      h += '<div class="hg">' + LEVELS.map(function (l) { return bar(l[0], l[1], k.lv[l[0]], t.n, l[0] === key, my === l[0]); }).join("") + '</div>';
      h += '<p class="sh">หัวข้อที่ให้ไม่นับ</p><div class="hg topics">' + clo.topics.map(function (tp) {
        return bar(tp[1], "", k.nc[tp[0]], t.n, c.nc[clo.k].indexOf(tp[0]) >= 0, !!myNc[tp[0]]);
      }).join("") + '</div>';
      if (!c.nc[clo.k].length) h += '<p class="muted small">เฉลย: นับทุกหัวข้อที่นำเสนอ</p>';
      h += '<div class="why"><b>เฉลย ' + key + '</b> · ' + c.why[clo.k] + '</div></section>';
    });
    h += '<div class="trap"><b>จุดที่มักพลาด</b> · ' + c.trap + '</div>';
    return h;
  }

  return { DB: DB, ACTIVITY: ACTIVITY, QUIZ_URL: QUIZ_URL, LEVELS: LEVELS, CLOS: CLOS, CASES: CASES, RULES: RULES,
    caseOf: caseOf, topicName: topicName, today: today, dayUrl: dayUrl, apply: apply, control: control, staff: staff,
    tally: tally, caseHTML: caseHTML, resultsHTML: resultsHTML };
})();
