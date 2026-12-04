# Lab 5 การสื่อสารไร้สายสำหรับสมองกลฝังตัวผ่าน MQTT

## จุดประสงค์

* อธิบายหลักการ publish และ subscribe ผ่าน MQTT Broker ได้
* เขียนโปรแกรมให้ ESP32 รับและส่งค่าผ่าน MQTT ได้
* สร้าง Dashboard เพื่อแสดงค่าและควบคุม ESP32 ได้

## สารบัญ

- [อุปกรณ์ที่ใช้](#อุปกรณ์ที่ใช้)
- [Lab 5.1 ทดลองศึกษาการทำงานของ MQTT](#lab-51-ทดลองศึกษาการทำงานของ-mqtt)
    - [MQTT Broker, Publisher และ Subscriber](#mqtt-broker-publisher-และ-subscriber)
    - [MQTT Topic](#mqtt-topic)
    - [เชื่อม Web Client เข้ากับ MQTT Broker](#เชื่อม-web-client-เข้ากับ-mqtt-broker)
    - [โจทย์](#โจทย์)
    - [คำถามท้ายการทดลอง](#คำถามท้ายการทดลอง)
- [Lab 5.2 การต่อ ESP32 เข้ากับเครือข่าย Wi-Fi](#lab-52-การต่อ-esp32-เข้ากับเครือข่าย-wi-fi)
    - [เลือกเครือข่าย](#เลือกเครือข่าย)
    - [ถ้าเชื่อมต่อ Wi-Fi ไม่ได้](#ถ้าเชื่อมต่อ-wi-fi-ไม่ได้)
- [Lab 5.3 เขียนโปรแกรมรับและส่งค่าผ่าน MQTT](#lab-53-เขียนโปรแกรมรับและส่งค่าผ่าน-mqtt)
    - [ติดตั้ง MQTT Library](#ติดตั้ง-mqtt-library)
    - [ข้อมูลของ MQTT Broker](#ข้อมูลของ-mqtt-broker)
    - [โปรแกรมตัวอย่าง](#โปรแกรมตัวอย่าง)
    - [โจทย์](#โจทย์-1)
    - [คำถามท้ายการทดลอง](#คำถามท้ายการทดลอง-1)
- [Lab 5.4 การสร้าง MQTT Dashboard](#lab-54-การสร้าง-mqtt-dashboard)
    - [เชื่อม MQTT Tiles เข้ากับ MQTT Broker](#เชื่อม-mqtt-tiles-เข้ากับ-mqtt-broker)
    - [แสดงค่าจาก ESP32](#แสดงค่าจาก-esp32)
    - [ควบคุม ESP32](#ควบคุม-esp32)
- [สิ่งที่ต้องส่ง](#สิ่งที่ต้องส่ง)

## อุปกรณ์ที่ใช้

* บอร์ด ESP32 เบรดบอร์ด และ Arduino IDE ตาม[คู่มือการเตรียมอุปกรณ์และโปรแกรม](1%20MCU%20Setup.md)
* ปุ่มกดและ LED พร้อมตัวต้านทาน เหมือนใน [Lab 1C](1C%20MCU%20breadboard%20circuit.md#13-ควบคุม-led-ด้วยปุ่มกด)
* Wi-Fi 2.4 GHz ที่ต่ออินเทอร์เน็ตได้

---

## Lab 5.1 ทดลองศึกษาการทำงานของ MQTT

![โครงสร้างพื้นฐานของการสื่อสารด้วย MQTT](images/mqtt-infrastructure.png)

> โครงสร้างพื้นฐานของการสื่อสารด้วย MQTT

### MQTT Broker, Publisher และ Subscriber

MQTT (Message Queuing Telemetry Transport) เป็นแนวทางการสื่อสารระหว่างอุปกรณ์ที่นิยมใช้ในงาน IoT (Internet of Things) มีส่วนประกอบสำคัญคือ

1. **MQTT Broker** ทำหน้าที่เป็น server ตัวกลางรับส่งข้อมูลระหว่างต้นทางกับปลายทาง
2. **Publisher** คืออุปกรณ์ที่ส่งค่าผ่าน MQTT
3. **Subscriber** คืออุปกรณ์ที่รับค่าจาก MQTT

เช่น ในระบบเฝ้าติดตามฝุ่น PM2.5 สมองกลที่ต่อกับเซ็นเซอร์จะเป็น Publisher ส่งค่าฝุ่นไปยัง Broker ส่วนคอมพิวเตอร์ที่บันทึกข้อมูลลงฐานข้อมูลจะ subscribe ค่านี้ไว้ แล้ว Broker จะส่งข้อมูลต่อให้ทุกครั้งที่มีค่าใหม่

อุปกรณ์หนึ่งเป็นทั้ง Publisher และ Subscriber ได้ เช่น ถ้าเซ็นเซอร์วัดฝุ่นมีไฟเตือนภัย สมองกลก็ subscribe เพื่อรอรับคำสั่งเปิดไฟจากคอมพิวเตอร์ศูนย์กลางได้ด้วย

### MQTT Topic

การรับส่งค่าทำผ่าน Topic ซึ่งแบ่งเป็นลำดับขั้นด้วยเครื่องหมาย `/` เช่น

```
pm25/node1
```

ผู้รับต้อง subscribe ให้ตรงกับ Topic ที่ส่ง และใช้สัญลักษณ์แทนหลาย Topic ได้ดังนี้

- `#` แทนทุกระดับที่อยู่ถัดลงไป เช่น `pm25/#` รับทั้ง `pm25/node1` และ `pm25/node1/battery`
- `+` แทนหนึ่งระดับ เช่น `pm25/+` รับ `pm25/node1` แต่ไม่รับ `pm25/node1/battery`

Topic ในใบงานนี้ขึ้นต้นด้วย `cmuembed` ตามด้วยชื่อกลุ่ม เช่น กลุ่ม Lab-Fri-35 ใช้ `fri35`

| Topic | ใช้ทำอะไร |
|---|---|
| `cmuembed/fri35/chat` | ข้อความในโจทย์ Lab 5.1 |
| `cmuembed/fri35/status` | ค่าที่ ESP32 ส่งออกมา |
| `cmuembed/fri35/command` | คำสั่งที่ส่งไปให้ ESP32 |

> ⚠️ **เปลี่ยน `fri35` เป็นชื่อกลุ่มของตนเองทุกจุด** ถ้าใช้ Topic ซ้ำกัน กลุ่มอื่นจะเห็นข้อความและสั่งงานอุปกรณ์ของเราได้
>
> ถ้า Topic ในภาพหรือวิดีโอต่างจากใบงาน ให้ใช้ตามใบงาน

### เชื่อม Web Client เข้ากับ MQTT Broker

[![ดูวิดีโอบน YouTube](images/youtube-5aGjZjNFfmk.png)](https://www.youtube.com/watch?v=5aGjZjNFfmk)

> วิดีโอประกอบ (คลิกที่ภาพเพื่อดูวิดีโอ)

เปิด [HiveMQ Web Client](https://www.hivemq.com/demos/websocket-client/) แล้วกรอกข้อมูลดังนี้

* **Host** test.mosquitto.org
* **Port** 8081
* **SSL** เลือก
* **Username / Password** ไม่ต้องกรอก
* **ClientID** ใช้ค่าที่ระบบกำหนดให้ ค่านี้ต้องไม่ซ้ำกับผู้ใช้อื่น

![การเชื่อมต่อ MQTT Broker ด้วย Web Client](images/mqtt-webclient.png)

> การเชื่อมต่อ MQTT Broker ด้วย Web Client

test.mosquitto.org เป็น Public Broker ที่ใช้ได้ฟรีโดยไม่ต้องระบุตัวตน เหมาะกับการทดสอบ ใครก็อ่านข้อความได้ จึงไม่ควรส่งข้อมูลส่วนตัว งานจริงควรตั้ง Broker เอง (เช่น Mosquitto) หรือใช้บริการบน cloud

**ทดลอง subscribe** เพิ่ม Topic `cmuembed/fri35/#` เพื่อรับทุกข้อความของกลุ่ม

![ตัวอย่างการ subscribe](images/mqtt-subscribe.png)

> ตัวอย่างการ subscribe ในภาพใช้ `group1/#`

**ทดลอง publish** ส่งคำว่า `on` ไปยัง `cmuembed/fri35/chat` ข้อความจะปรากฏในช่อง Messages เพราะเรา subscribe ไว้แล้ว

![ตัวอย่างการ publish](images/mqtt-publish.png)

> ตัวอย่างการ publish ในภาพใช้ `group1/command`

### โจทย์

สร้าง Group Chat โดยให้อย่างน้อยสองอุปกรณ์ส่งข้อความหากันที่ `cmuembed/fri35/chat`

### คำถามท้ายการทดลอง

1. ทำไมจึงส่งข้อมูลผ่านตัวกลางแทนการส่งตรงจากต้นทางไปปลายทาง วิธีนี้มีข้อดีอย่างไร

---

## Lab 5.2 การต่อ ESP32 เข้ากับเครือข่าย Wi-Fi

[![ดูวิดีโอบน YouTube](images/youtube-DfKreqLxmOs.png)](https://www.youtube.com/watch?v=DfKreqLxmOs)

> วิดีโอประกอบ (คลิกที่ภาพเพื่อดูวิดีโอ)

ESP32 มี Wi-Fi ในตัว ใส่ SSID และ password ในโค้ดด้านล่าง อัปโหลด แล้วดูผลใน Serial Monitor (baud rate 9600)

```cpp
#include <WiFi.h>

// Set to your network SSID/Password
const char ssid[] = "SSID";
const char pass[] = "WIFI_PASSWORD";

WiFiClient net;  // create the WiFi object

void connect() {
  Serial.print("checking wifi...");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(1000);
  }

  Serial.println("\nwifi connected!");
}

void setup() {
  Serial.begin(9600);
  WiFi.begin(ssid, pass);

  connect();
}

void loop() {
  // Your main code goes here
}
```

### เลือกเครือข่าย

Wi-Fi ขององค์กรที่ต้อง login ด้วยบัญชีผู้ใช้ ใช้กับโค้ดนี้ไม่ได้ ให้เลือกวิธีใดวิธีหนึ่ง

1. **Mobile hotspot จากโทรศัพท์** เป็นวิธีที่ง่ายที่สุดสำหรับการทดลอง
2. **@JumboPlusIoT** ซึ่งเป็น Wi-Fi ของมหาวิทยาลัยสำหรับอุปกรณ์ IoT ให้ลงทะเบียน MAC Address ของบอร์ด ([ดูวิธีอ่านค่า](https://randomnerdtutorials.com/get-change-esp32-esp8266-mac-address-arduino/)) และตั้ง password ที่ <https://jumbo-iot.cmu.ac.th/> เว็บนี้เปิดได้จากเครือข่ายของมหาวิทยาลัยหรือผ่าน VPN เท่านั้น

![การลงทะเบียนอุปกรณ์กับ JumboPlusIoT](images/mqtt-flow.png)

> การลงทะเบียนอุปกรณ์กับ JumboPlusIoT ใช้ค่าในช่อง PSK เป็น Wi-Fi password

### ถ้าเชื่อมต่อ Wi-Fi ไม่ได้

ถ้า Serial Monitor แสดงจุดไปเรื่อย ๆ ให้ตรวจดังนี้

- SSID และ password ตรงทุกตัวอักษร รวมถึงตัวพิมพ์เล็กใหญ่
- Wi-Fi เป็นย่าน 2.4 GHz เพราะ ESP32 ใช้ 5 GHz ไม่ได้ ถ้าใช้ hotspot ของ iPhone ให้เปิด **Maximize Compatibility** ถ้าใช้ Android ให้เลือกย่าน 2.4 GHz

---

## Lab 5.3 เขียนโปรแกรมรับและส่งค่าผ่าน MQTT

[![ดูวิดีโอบน YouTube](images/youtube-2xZW4Wi88l0.png)](https://www.youtube.com/watch?v=2xZW4Wi88l0)

> วิดีโอประกอบ (คลิกที่ภาพเพื่อดูวิดีโอ)

### ติดตั้ง MQTT Library

1. เลือกเมนู **Tools → Manage Libraries…**
2. พิมพ์ `MQTT Joel` ในช่องค้นหา
3. ติดตั้ง **MQTT by Joel Gaehwiler** ([ดูคู่มือบน GitHub](https://github.com/256dpi/arduino-mqtt))

![การติดตั้ง MQTT Library ใน Arduino IDE](images/mqtt-library.png)

> การติดตั้ง MQTT Library ใน Arduino IDE

### ข้อมูลของ MQTT Broker

เราใช้ test.mosquitto.org ซึ่งเปิดให้เชื่อมต่อได้หลาย Port ([ดูข้อมูลเพิ่มเติม](https://test.mosquitto.org/))

| Port | การเชื่อมต่อ | ใช้ใน Lab นี้ |
|:---:|---|---|
| 1883 | Socket ไม่เข้ารหัส | ESP32 |
| 8883 | Socket เข้ารหัส | – |
| 8080 | Web Socket ไม่เข้ารหัส | – |
| 8081 | Web Socket เข้ารหัส | HiveMQ และ MQTT Tiles |

### โปรแกรมตัวอย่าง

แก้ SSID, password และเปลี่ยน `fri35` เป็นชื่อกลุ่มทั้งสามจุดก่อนอัปโหลด

```cpp
// Example of using the MQTT library for ESP32
// Library by Joël Gähwiler
// https://github.com/256dpi/arduino-mqtt
// Modified by Arnan Sipitakiat

#include <WiFi.h>
#include <MQTT.h>

const char ssid[] = "SSID";
const char pass[] = "WIFI_PASSWORD";

const char mqtt_broker[] = "test.mosquitto.org";
const int MQTT_PORT = 1883;

// Change fri35 to your group name in all three lines
const char topic_status[]   = "cmuembed/fri35/status";    // ESP32 publishes here
const char topic_command[]  = "cmuembed/fri35/command";   // ESP32 subscribes here
const char mqtt_client_id[] = "cmuembed_fri35_esp32";     // must be unique for each board

int counter = 0;

WiFiClient net;
MQTTClient client;

unsigned long lastMillis = 0;

void connect() {
  Serial.print("checking wifi...");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(1000);
  }

  Serial.print("\nconnecting...");
  while (!client.connect(mqtt_client_id)) {
    Serial.print(".");
    delay(1000);
  }

  Serial.println("\nconnected!");

  client.subscribe(topic_command);
}

void messageReceived(String &topic, String &payload) {
  Serial.println("incoming: " + topic + " - " + payload);

  // Note: Do not use the client in the callback to publish, subscribe or
  // unsubscribe as it may cause deadlocks when other things arrive while
  // sending and receiving acknowledgments. Instead, change a global variable,
  // or push to a queue and handle it in the loop after calling `client.loop()`.
}

void setup() {
  Serial.begin(9600);
  WiFi.begin(ssid, pass);

  // Note: Local domain names (e.g. "Computer.local" on OSX) are not supported
  // by Arduino. You need to set the IP address directly.
  client.begin(mqtt_broker, MQTT_PORT, net);
  client.onMessage(messageReceived);

  connect();
}

void loop() {
  client.loop();
  delay(10);  // <- fixes some issues with WiFi stability

  if (!client.connected()) {
    connect();
  }

  // publish a message roughly every 2 seconds.
  // note that we don't use a long delay() because we need to keep calling
  // client.loop() to keep the connection alive
  if (millis() - lastMillis > 2000) {
    lastMillis = millis();
    client.publish(topic_status, "Counter = " + String(counter++));
  }
}
```

ทดสอบด้วย Web Client ที่ subscribe `cmuembed/fri35/#` ไว้

* **ส่งค่า** ข้อความ `Counter = X` ควรปรากฏใน Web Client ทุก 2 วินาที
* **รับค่า** publish ข้อความไปยัง `cmuembed/fri35/command` ข้อความควรปรากฏใน Serial Monitor

ถ้าค้างที่ `connecting...` ให้ตรวจว่า Wi-Fi ต่ออินเทอร์เน็ตได้ ถ้าหลุดแล้วต่อใหม่ซ้ำ ๆ ให้ตรวจว่า `mqtt_client_id` ไม่ซ้ำกับบอร์ดอื่น

### โจทย์

ต่อปุ่มกดที่ GPIO4 และ LED ที่ GPIO23 เหมือน [Lab 1C](1C%20MCU%20breadboard%20circuit.md#131-กดปุ่มให้-led-ติด-ปล่อยให้ดับ) แล้วลบส่วนที่ publish `Counter` ออก

**A. รายงานสถานะปุ่ม** publish ไปยัง Topic `status` แล้วดูผลใน Web Client

* เมื่อกดปุ่ม ให้ส่ง `Button Pressed`
* เมื่อปล่อยปุ่ม ให้ส่ง `Button Released`

ให้ส่งเฉพาะตอนที่สถานะปุ่มเปลี่ยน โดยใช้วิธีเดียวกับ[ข้อ 1.3.2 ใน Lab 1A](1A%20MCU%20wokwi.md#132-นับจำนวนครั้งที่กดปุ่ม) ถ้าส่งทุกรอบของ `loop()` ข้อความจะไหลเข้า Broker ไม่หยุด

**B. ควบคุม LED จาก Web Client** publish คำสั่งไปยัง Topic `command`

* เมื่อได้รับคำว่า `on` ให้ LED ติด
* เมื่อได้รับคำว่า `off` ให้ LED ดับ

เปรียบเทียบ String ใน Arduino ด้วย `==` เช่น

```cpp
if (payload == "on")
```

### คำถามท้ายการทดลอง

1. ทำไม Web Client กับ ESP32 จึงใช้ Port ต่างกัน ทั้งที่ต่อกับ Broker ตัวเดียวกัน
2. `messageReceived()` เป็นฟังก์ชันแบบ Call-back ฟังก์ชันนี้ทำงานเมื่อไร และทำไมจึงไม่ควรใช้ `delay()` นาน ๆ ใน `loop()`
3. ทำไมจึงแยก Topic `status` กับ `command` ถ้าใช้ Topic เดียวกันจะเกิดอะไรขึ้น

---

## Lab 5.4 การสร้าง MQTT Dashboard

[![ดูวิดีโอบน YouTube](images/youtube-_4zVNPEZI8g.png)](https://www.youtube.com/watch?v=_4zVNPEZI8g)

> วิดีโอประกอบ (คลิกที่ภาพเพื่อดูวิดีโอ)

Dashboard ช่วยให้รับส่งค่าผ่าน MQTT ได้สะดวกขึ้น ในใบงานนี้ใช้ [MQTT Tiles by Flespi](https://mqtttiles.flespi.io/) เพราะทำงานบนเว็บ ไม่ต้องติดตั้งโปรแกรม เครื่องมืออื่นที่นิยม ได้แก่ [IoT MQTT Panel](https://play.google.com/store/apps/details?id=snr.lab.iotmqttpanel.prod) บน Android และ [Home Assistant](https://www.home-assistant.io/)

### เชื่อม MQTT Tiles เข้ากับ MQTT Broker

กดปุ่ม **Connections** ที่มุมบนขวา แล้วสร้าง connection ใหม่

* **MQTT client name** ตั้งชื่อตามต้องการ
* **Client ID** ใช้ค่าที่ระบบกำหนดให้ ค่านี้ต้องไม่ซ้ำกับผู้ใช้อื่น
* **Host** wss://test.mosquitto.org:8081
* **User Name** ลบออก ถ้ามีค่านี้จะเชื่อมต่อไม่สำเร็จ

![การตั้งค่าการเชื่อมต่อใน MQTT Tiles](images/mqtt-wiring.png)

> MQTT Tiles ต้องเชื่อมต่อผ่าน Web Socket แบบเข้ารหัส จึงใช้ Port 8081

กดปุ่ม **UPDATE** ถ้าเชื่อมต่อสำเร็จ สถานะจะเป็นสีเขียว

![การเชื่อมต่อ MQTT Tiles ที่สำเร็จแล้ว](images/mqtt-connected.png)

> ตัวอย่างการเชื่อมต่อที่สำเร็จแล้ว

### แสดงค่าจาก ESP32

1. กดปุ่ม **+** ที่มุมล่างขวาเพื่อสร้าง Dashboard ตั้งชื่อ แล้วเปิด Dashboard นั้น
2. เพิ่ม Widget ชนิด **Text** ตั้งชื่อ แล้วเพิ่ม Topic `cmuembed/fri35/status`

![การตั้งค่า Widget แบบ Text](images/mqtt-dashboard.png)

> ภาพตัวอย่างใช้ `group/command` ในใบงานนี้ให้ใช้ `cmuembed/fri35/status`

เมื่อกดหรือปล่อยปุ่มที่ ESP32 ข้อความจะปรากฏใน Widget

![Widget ที่แสดงค่าจาก ESP32](images/mqtt-widget.png)

> ตัวอย่าง Widget ที่แสดงค่าจาก ESP32

### ควบคุม ESP32

เพิ่ม Widget ชนิด **Button** 2 ปุ่ม ให้ publish ไปยัง `cmuembed/fri35/command`

* ปุ่ม **Turn ON** ส่ง payload `on`
* ปุ่ม **Turn OFF** ส่ง payload `off`

![การตั้งค่า Widget แบบ Button](images/mqtt-button.png)

> ภาพตัวอย่างใช้ `group/command` ในใบงานนี้ให้ใช้ `cmuembed/fri35/command`

ลองกดทั้งสองปุ่มแล้วตรวจว่า LED ติดและดับตามคำสั่ง

---

## สิ่งที่ต้องส่ง

1. **Lab 5.1** ภาพ Web Client ที่เห็นข้อความ Group Chat จากอย่างน้อยสองอุปกรณ์
2. **Lab 5.3–5.4** วิดีโอความยาวไม่เกิน 1 นาที ที่เห็น Dashboard และ ESP32 ในคลิปเดียวกัน แสดงสถานะปุ่มกดบน Dashboard และการเปิดปิด LED จาก Dashboard
3. คำตอบคำถามท้ายการทดลองของ Lab 5.1 และ Lab 5.3

## สัญญาอนุญาต (License)

![CC BY-SA](https://licensebuttons.net/l/by-sa/4.0/88x31.png)

ผลงานนี้เผยแพร่ภายใต้สัญญาอนุญาต  
**Creative Commons Attribution–ShareAlike 4.0 International (CC BY-SA 4.0)**  
อนุญาตให้นำไปใช้ แก้ไข และเผยแพร่ต่อได้ โดยต้องระบุที่มา  
และเผยแพร่ภายใต้สัญญาอนุญาตเดียวกัน

โดย  
อ.ดร.อานันท์ สีห์พิทักษ์เกียรติ  
ภาควิชาวิศวกรรมคอมพิวเตอร์ คณะวิศวกรรมศาสตร์  
มหาวิทยาลัยเชียงใหม่

---

*เอกสารนี้ใช้ Claude Opus 5.5 ช่วยปรับโครงสร้างเนื้อหา ตรวจทานความถูกต้องทางเทคนิค และเกลาภาษา ภายใต้การกำกับดูแลของผู้สอน*
