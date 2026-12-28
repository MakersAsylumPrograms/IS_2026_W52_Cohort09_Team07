// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Team Vortex
// Joystick control for all 6 servos, plus the live view on the laptop. Team 07
//
// It starts by itself. The servos switch on one by one and hold level.
// The platform then tilts round in one full circle by itself.
// After that the stick tilts the platform. While you fly the A380, the platform copies the plane.
// The click of the stick is not used at all, so its SW wire can stay unplugged.
// To stop the servos, use the red button on the laptop page, or switch the power off.
//
// It also reads the tilt sensor and sends everything to the live view page over USB.
// The platform still works if the sensor or the laptop is not there.
//
// No library needed. Board: ESP32 Dev Module. Serial Monitor: 115200

#include <Wire.h>

// ----- Settings -----
const float TILT_SIDE = 15;     // biggest tilt left and right, in degrees. 15 is the limit
const float TILT_FRONT = 14;    // biggest tilt forward and back, in degrees. 14 is the limit
const float SLIDE_SIDE = 5;     // the plate also slides this many mm left and right as it leans. 5 is the limit
const float SMOOTH = 14;        // how it follows the stick. 6 is slow and soft, 9 is medium, 14 is quick, 18 is the most
const float SERVO_SPEED = 300;  // top speed in degrees each second. 300 is the most, 60 is gentle

// If a crank is not level when it should be, change its number a little (-10 to 10 degrees)
//                      S1 S2 S3 S4 S5 S6
const float TRIM[6] = { 0, 0, 0, 0, 0, 0 };

// If the platform tilts the wrong way for your stick, change these to true
const bool FLIP_X = false;
const bool FLIP_Y = false;
const bool SWAP_XY = false;     // true if left and right tilts it forward and back

// ----- Wiring. Matches our soldered board -----
const int SERVO_PIN[6] = {13, 27, 26, 25, 33, 32};  // S1 to S6
const int STICK_X = 34;
const int STICK_Y = 35;
const int SENSOR_SDA = 21;
const int SENSOR_SCL = 22;

// ----- Sizes from the CAD, in mm. Do not change -----
const float CRANK = 25, ROD = 150, HOME_RISE = 145.1;
const float FACE[6]  = {-90, -90, 30, 30, 150, 150};
const float SIDE[6]  = {-1, 1, -1, 1, -1, 1};
const float JOINT[6] = {-132, -48, -12, 72, 108, 192};
const int   TURN[6]  = {-1, 1, -1, 1, -1, 1};       // which way each servo turns. The 2 in a pair turn opposite ways

enum Mode { OFF, LEVEL, CIRCLE, DRIVE, STARTING };
Mode mode = OFF;

bool servoIsOn[6] = {false, false, false, false, false, false};
float angle[6], target[6];
float stickX = 0, stickY = 0;    // follows the stick with a soft start and a soft stop
float paceX = 0, paceY = 0;      // how fast it is following
float tiltX = 0, tiltY = 0;      // where the platform is now, in degrees
float seconds = 0;               // time since all the servos came on

// One direction of the stick. "found" turns true once we know where it rests
struct Axis { float mid; float last; unsigned long stillSince; bool found; };
Axis axisX = {1900, 0, 0, false}, axisY = {1900, 0, 0, false};

// ----- Tilt sensor (MPU6050) -----
int sensorAddress = 0;           // 0 means not found
int16_t sensor[6];               // pull of gravity X Y Z, then turning speed X Y Z
unsigned long sensorTry = 0;

bool sensorWrite(int address, int place, int value) {
  Wire.beginTransmission(address);
  Wire.write(place);
  Wire.write(value);
  return Wire.endTransmission() == 0;
}

void findSensor() {
  sensorTry = millis();
  for (int address = 0x68; address <= 0x69; address++) {
    if (sensorWrite(address, 0x6B, 1)) {     // wake it up
      sensorWrite(address, 0x1A, 4);         // smooth out the shaking
      sensorWrite(address, 0x1B, 0x08);      // turning speed up to 500 degrees a second
      sensorWrite(address, 0x1C, 0x08);      // up to 4 g
      sensorAddress = address;
      return;
    }
  }
}

void readSensor() {
  if (sensorAddress == 0) {                  // not there, so look again every 3 seconds
    if (millis() - sensorTry > 3000) findSensor();
    return;
  }
  uint8_t b[14];
  Wire.beginTransmission(sensorAddress);
  Wire.write(0x3B);
  bool ok = Wire.endTransmission(false) == 0 && Wire.requestFrom(sensorAddress, 14) == 14;
  if (ok) {
    for (int i = 0; i < 14; i++) b[i] = Wire.read();
    for (int i = 0; i < 6; i++) {
      int at = (i < 3) ? i * 2 : i * 2 + 2;  // skips the temperature in the middle
      sensor[i] = (int16_t)((b[at] << 8) | b[at + 1]);
    }
    ok = sensor[0] || sensor[1] || sensor[2];   // all zero means it has gone to sleep
  }
  if (!ok) { sensorAddress = 0; sensorTry = millis(); }
}

// ----- Laptop. The page sends L to ask for data, X to switch the servos off, S to start them,
// C to learn the middle of the stick again, B to shake when your jet crashes,
// T with two numbers to copy the tilt of the A380 (for example T450,-200 is 4.5 and -2 degrees),
// and K with two numbers to add a kick on top of the stick in the jet game -----
unsigned long lastAsked = 0, shakeUntil = 0;
unsigned long planeUntil = 0;    // copy the plane until this time, then go back to the stick
float planeX = 0, planeY = 0;
unsigned long kickUntil = 0;
float kickX = 0, kickY = 0;
bool pageOpen = false, stopAsked = false, startAsked = false;
float joyX = 0, joyY = 0;        // the stick right now, -1 to 1. Works even when the servos are off

void readLaptop() {
  while (Serial.available()) {
    char c = Serial.read();
    static char text[16];
    static int length = -1;                  // -1 means we are not in the middle of a T or K message
    static char kind = 'T';
    if (c == 'T' || c == 'K') { kind = c; length = 0; continue; }
    if (length >= 0) {
      if ((c >= '0' && c <= '9') || c == '-' || c == ',') {
        if (length < 15) text[length++] = c; else length = -1;
        continue;
      }
      text[length] = 0;
      length = -1;
      int x, y;
      if (c == '\n' && sscanf(text, "%d,%d", &x, &y) == 2) {
        if (kind == 'T') {
          planeX = x / 100.0;
          planeY = y / 100.0;
          planeUntil = millis() + 600;
        } else {
          kickX = constrain(x / 100.0, -6.0, 6.0);
          kickY = constrain(y / 100.0, -6.0, 6.0);
          kickUntil = millis() + 200;
        }
      }
    }
    if (c == 'L') { lastAsked = millis(); pageOpen = true; }
    if (c == 'X') stopAsked = true;
    if (c == 'S') startAsked = true;
    if (c == 'C') axisX.found = axisY.found = false;
    if (c == 'B') shakeUntil = millis() + 350;
  }
  if (millis() - lastAsked > 4000) pageOpen = false;
}

void sendToPage() {
  if (!pageOpen) return;
  Serial.printf("D,%lu,%d,%d,%d,%d,%d,%d", millis(), (int)mode, (int)(tiltX * 100), (int)(tiltY * 100),
                analogRead(STICK_X), analogRead(STICK_Y), 0);
  for (int i = 0; i < 6; i++) Serial.printf(",%d", (int)(angle[i] * 10));
  Serial.printf(",%d", sensorAddress != 0);
  for (int i = 0; i < 6; i++) Serial.printf(",%d", sensor[i]);
  Serial.printf(",3,%d,%d\n", (int)(joyX * 100), (int)(joyY * 100));   // 3 is the version of this code
}

// ----- Joystick -----
float readPin(int pin) {
  long total = 0;
  for (int i = 0; i < 16; i++) total += analogRead(pin);
  return total / 16.0;
}

// Turns a reading into -1 to 1, and 0 when the stick is let go
float scaleStick(float raw, float mid) {
  float v = (raw > mid) ? (raw - mid) / (4095 - mid) : (raw - mid) / mid;
  if (fabs(v) < 0.07) return 0;
  v = (v > 0) ? (v - 0.07) / 0.86 : (v + 0.07) / 0.86;   // full tilt at 93% of the push
  v = constrain(v, -1.0f, 1.0f);
  v = 0.70 * v + 0.30 * v * v * v;                        // a small push gives a small tilt
  return constrain(v, -1.0, 1.0);
}

// Reads one direction of the stick, from -1 to 1.
// It learns the middle once the stick has been still for half a second, so touching it early is fine
float readStick(Axis &axis, int pin) {
  float raw = readPin(pin);
  if (axis.found) return scaleStick(raw, axis.mid);
  if (fabs(raw - axis.last) > 100 || raw < 1300 || raw > 2600) {
    axis.last = raw;
    axis.stillSince = millis();
  }
  if (millis() - axis.stillSince > 500) { axis.mid = raw; axis.found = true; }
  return 0;
}

// Reads the whole stick. Called all the time, even when the servos are off
void updateStick() {
  float x = readStick(axisX, STICK_X);
  float y = readStick(axisY, STICK_Y);
  if (SWAP_XY) { float s = x; x = y; y = s; }
  if (FLIP_X) x = -x;
  if (FLIP_Y) y = -y;
  float size = sqrt(x * x + y * y);
  if (size > 1) { x /= size; y /= size; }
  joyX = x;
  joyY = y;
}

// ----- Servo signal. 50 pulses a second, in very fine steps so the movement is smooth -----
void signalOn(int i) {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcAttach(SERVO_PIN[i], 50, 16);
#else
  ledcSetup(i, 50, 16);
  ledcAttachPin(SERVO_PIN[i], i);
#endif
  servoIsOn[i] = true;
}

void signalOff(int i) {
  if (servoIsOn[i]) {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
    ledcDetach(SERVO_PIN[i]);
#else
    ledcDetachPin(SERVO_PIN[i]);
#endif
  }
  servoIsOn[i] = false;
  pinMode(SERVO_PIN[i], OUTPUT);
  digitalWrite(SERVO_PIN[i], LOW);
}

void sendPulse(int i, float us) {
  uint32_t duty = us * 65536 / 20000;
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(SERVO_PIN[i], duty);
#else
  ledcWrite(i, duty);
#endif
}

// Works out the 6 servo angles for a tilt. Returns false if any servo cannot reach
bool findAngles(float roll, float pitch) {
  float r = radians(roll), p = radians(pitch), result[6];
  float slide = pitch * constrain(SLIDE_SIDE, 0.0f, 5.0f) / 15;
  for (int i = 0; i < 6; i++) {
    float f = radians(FACE[i]), j = radians(JOINT[i]);
    float armX = -SIDE[i] * sin(f), armY = SIDE[i] * cos(f);
    float px = 68 * cos(j), py = 68 * sin(j);
    float dx = cos(p) * px + sin(p) * sin(r) * py + slide - (88.5 * cos(f) + 19.5 * armX);
    float dy = cos(r) * py - (88.5 * sin(f) + 19.5 * armY);
    float dz = -sin(p) * px + cos(p) * sin(r) * py + HOME_RISE;
    float a = 2 * CRANK * (dx * armX + dy * armY);
    float b = 2 * CRANK * dz;
    float c = dx * dx + dy * dy + dz * dz + CRANK * CRANK - ROD * ROD;
    float n = sqrt(a * a + b * b);
    if (!(fabs(c) <= n)) return false;
    result[i] = degrees(atan2(b, a) - acos(c / n));
    if (!(fabs(result[i]) <= 52)) return false;
  }
  for (int i = 0; i < 6; i++) target[i] = result[i];
  return true;
}

void moveServo(int i) {
  float trim = constrain(TRIM[i], -10.0f, 10.0f);
  float us = 1500 + (TURN[i] * angle[i] + trim) * 11.1;
  sendPulse(i, constrain(us, 900.0f, 2100.0f));
}

// Moves the platform one 20 ms step towards a tilt. All 6 cranks move together, so the plate does not twist
void moveTo(float goalX, float goalY) {
  if (!findAngles(goalY, goalX)) return;     // cannot reach, so stay where we are
  float most = constrain(SERVO_SPEED, 10.0f, 300.0f) * 0.02;   // biggest crank move in one step
  float biggest = 0;
  for (int i = 0; i < 6; i++) biggest = max(biggest, (float)fabs(target[i] - angle[i]));
  float share = (biggest > most) ? most / biggest : 1;
  float nextX = tiltX + share * (goalX - tiltX);
  float nextY = tiltY + share * (goalY - tiltY);
  if (!findAngles(nextY, nextX)) return;
  tiltX = nextX;
  tiltY = nextY;
  for (int i = 0; i < 6; i++) {
    angle[i] = target[i];
    moveServo(i);
  }
}

void servosOff(const char *why) {
  for (int i = 0; i < 6; i++) signalOff(i);
  mode = OFF;
  Serial.printf("ALL SERVOS OFF. %s\n", why);
  Serial.println("Press Start servos on the laptop, or switch the power off and on.");
}

// Switches the servos on one at a time. The red button on the laptop stops it
void servosOn() {
  findAngles(0, 0);
  stickX = stickY = paceX = paceY = tiltX = tiltY = 0;
  Serial.println("Hands away. Servos coming on one by one...");
  mode = STARTING;
  for (int i = 0; i < 6; i++) {
    angle[i] = target[i];
    signalOn(i);
    moveServo(i);
    Serial.printf("  S%d is on\n", i + 1);
    for (int t = 0; t < 20; t++) {           // 0.4 seconds
      delay(20);
      readLaptop();
      readSensor();
      sendToPage();                          // keep the laptop up to date while we start
      updateStick();
      if (stopAsked) { stopAsked = false; servosOff("Stopped from the laptop."); return; }
    }
  }
  mode = LEVEL;
  seconds = 0;
  Serial.println("Holding level. Next it moves in one full circle by itself.");
}

// Moves a value towards a goal like a damped spring, so it speeds up and slows down softly
void glide(float &value, float &pace, float goal) {
  float w = constrain(SMOOTH, 2.0f, 18.0f);
  pace += (w * w * (goal - value) - 1.8 * w * pace) * 0.02;
  value += pace * 0.02;
}

// Goes from 0 to 1, with a soft start and a soft stop
float ease(float t) {
  t = constrain(t, 0.0f, 1.0f);
  return t * t * (3 - 2 * t);
}

void setup() {
  Serial.setTxBufferSize(1024);
  Serial.begin(115200);
  Wire.begin(SENSOR_SDA, SENSOR_SCL);
  Wire.setClock(100000);
  Wire.setTimeOut(5);
  delay(1000);
  findSensor();
  Serial.println(sensorAddress ? "Tilt sensor found." : "Tilt sensor not found. Check its 4 wires.");
  Serial.printf("\nBOOT %d\n", (int)esp_reset_reason());   // why it started. 1 is normal, 9 is a power dip
  Serial.println("Starting. Hands away.");
  servosOn();
}

void loop() {
  readLaptop();
  if (stopAsked && mode != OFF) servosOff("Stopped from the laptop.");
  stopAsked = false;
  if (startAsked && mode == OFF) servosOn();
  startAsked = false;
  updateStick();

  if (mode != OFF) {
    float side = constrain(TILT_SIDE, 1.0f, 15.0f);
    float front = constrain(TILT_FRONT, 1.0f, 14.0f);
    seconds += 0.02;

    if (mode == LEVEL && seconds > 1) mode = CIRCLE;

    if (mode == CIRCLE) {                    // no joystick needed
      float out  = ease((seconds - 1) / 1);      // 1 second: tilt out to the edge
      float turn = ease((seconds - 2) / 5);      // 5 seconds: go all the way round
      float back = ease((seconds - 7) / 1);      // 1 second: come back to level
      float size = min(min(side, front), 10.0f) * (out - back);
      moveTo(size * cos(turn * 2 * PI), size * sin(turn * 2 * PI));
      if (seconds > 8.1) {
        mode = DRIVE;
        Serial.println("Joystick is on. Move it gently.");
      }
    }

    if (mode == DRIVE) {
      bool copyPlane = millis() < planeUntil;      // the A380 is flying on the laptop
      float goX = joyX, goY = joyY;
      if (copyPlane) {
        goX = planeX / side;
        goY = planeY / front;
        float size = sqrt(goX * goX + goY * goY);
        if (size > 1) { goX /= size; goY /= size; }   // the corners are too far to reach
      }
      glide(stickX, paceX, goX);
      glide(stickY, paceY, goY);
      float shake = (millis() < shakeUntil) ? 1.5 * sin(millis() * 0.045) : 0;   // a small shake when you crash
      bool kick = millis() < kickUntil && !copyPlane;
      float toX = stickX + (shake + (kick ? kickX : 0)) / side;
      float toY = stickY + (shake + (kick ? kickY : 0)) / front;
      float far = sqrt(toX * toX + toY * toY);
      if (far > 1) { toX /= far; toY /= far; }
      moveTo(toX * side, toY * front);
    }

    static unsigned long lastPrint = 0;
    if (!pageOpen && millis() - lastPrint > 500) {
      lastPrint = millis();
      const char *name = mode == DRIVE ? "JOYSTICK" : mode == CIRCLE ? "CIRCLE  " : "LEVEL   ";
      Serial.printf("%s  X %4d %s  Y %4d %s\n", name,
                    analogRead(STICK_X), axisX.found ? "ok" : "NOT READING",
                    analogRead(STICK_Y), axisY.found ? "ok" : "NOT READING");
    }
  }

  readSensor();
  sendToPage();

  static unsigned long nextStep = 0;         // one step exactly every 20 ms, so the speed stays even
  while ((long)(millis() - nextStep) < 0) delay(1);
  nextStep = millis() + 20;
}
