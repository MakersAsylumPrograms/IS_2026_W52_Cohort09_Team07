// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Team Vortex
// Safe joystick control for all 6 servos. Team 07
//
// It starts by itself. The servos switch on one by one and hold level.
// The platform then tilts round in one full circle by itself.
// After that the stick tilts the platform.
// PRESS the stick to switch every servo OFF. Press again to start again.
//
// No library needed. Board: ESP32 Dev Module. Serial Monitor: 115200

// ----- Settings -----
const float TILT_SIDE = 15;     // biggest tilt left and right, in degrees. 15 is the limit
const float TILT_FRONT = 14;    // biggest tilt forward and back, in degrees. 14 is the limit
const float SLIDE_SIDE = 5;     // the plate also slides this many mm left and right as it leans. 5 is the limit
const float SERVO_SPEED = 300;  // degrees each second. 300 is the fastest, 150 is medium, 60 is gentle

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
const int STICK_BUTTON = 4;

// ----- Sizes from the CAD, in mm. Do not change -----
const float CRANK = 25, ROD = 150, HOME_RISE = 145.1;
const float FACE[6]  = {-90, -90, 30, 30, 150, 150};
const float SIDE[6]  = {-1, 1, -1, 1, -1, 1};
const float JOINT[6] = {-132, -48, -12, 72, 108, 192};
const int   TURN[6]  = {1, -1, 1, -1, 1, -1};       // the 2 servos in a pair turn opposite ways

enum Mode { OFF, LEVEL, CIRCLE, DRIVE };
Mode mode = OFF;

bool servoIsOn[6] = {false, false, false, false, false, false};
float angle[6], target[6];
float stickX = 0, stickY = 0;    // the stick, with the shake taken out
float tiltX = 0, tiltY = 0;      // where the platform is now, in degrees
float seconds = 0;               // time since all the servos came on

// One direction of the stick. "found" turns true once we know where it rests
struct Axis { float mid; float last; unsigned long stillSince; bool found; };
Axis axisX = {1900, 0, 0, false}, axisY = {1900, 0, 0, false};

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

float readPin(int pin) {
  long total = 0;
  for (int i = 0; i < 8; i++) total += analogRead(pin);
  return total / 8.0;
}

// Turns a reading into -1 to 1, and 0 when the stick is let go
float scaleStick(float raw, float mid) {
  float v = (raw > mid) ? (raw - mid) / (4095 - mid) : (raw - mid) / mid;
  if (fabs(v) < 0.10) return 0;
  v = (v > 0) ? (v - 0.10) / 0.70 : (v + 0.10) / 0.70;   // full tilt at 80% of the push
  return constrain(v, -1.0, 1.0);
}

// True once for each press. The button must read the same 3 times in a row, so noise is ignored
bool stickPressed() {
  static int count = 0;
  static bool held = true;      // must be let go once before the first press counts
  bool down = digitalRead(STICK_BUTTON) == LOW;
  if (down == held) { count = 0; return false; }
  if (++count < 3) return false;
  count = 0;
  held = down;
  return held;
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
  Serial.println("Press the stick to start.");
}

// Switches the servos on one at a time. A press during this stops it
void servosOn() {
  findAngles(0, 0);
  axisX.found = axisY.found = false;
  stickX = stickY = tiltX = tiltY = 0;
  Serial.println("Hands away. Servos coming on one by one...");
  for (int i = 0; i < 6; i++) {
    angle[i] = target[i];
    signalOn(i);
    moveServo(i);
    Serial.printf("  S%d is on\n", i + 1);
    for (int t = 0; t < 20; t++) {           // 0.4 seconds
      delay(20);
      if (stickPressed()) { servosOff("You pressed stop."); return; }
    }
  }
  mode = LEVEL;
  seconds = 0;
  Serial.println("Holding level. Next it moves in one full circle by itself.");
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

// Goes from 0 to 1, with a soft start and a soft stop
float ease(float t) {
  t = constrain(t, 0.0f, 1.0f);
  return t * t * (3 - 2 * t);
}

void setup() {
  pinMode(STICK_BUTTON, INPUT_PULLUP);
  Serial.begin(115200);
  delay(1000);
  Serial.println("\nStarting. Hands away.");
  servosOn();
}

void loop() {
  if (stickPressed()) {
    if (mode == OFF) servosOn();
    else servosOff("You pressed stop.");
  }

  if (mode != OFF) {
    float x = readStick(axisX, STICK_X);
    float y = readStick(axisY, STICK_Y);
    float side = constrain(TILT_SIDE, 0.0f, 15.0f);
    float front = constrain(TILT_FRONT, 0.0f, 14.0f);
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
      if (SWAP_XY) { float s = x; x = y; y = s; }
      if (FLIP_X) x = -x;
      if (FLIP_Y) y = -y;
      float size = sqrt(x * x + y * y);
      if (size > 1) { x /= size; y /= size; }
      stickX += 0.5 * (x - stickX);          // takes out the shake
      stickY += 0.5 * (y - stickY);
      moveTo(stickX * side, stickY * front);
    }

    static unsigned long lastPrint = 0;
    if (millis() - lastPrint > 500) {
      lastPrint = millis();
      const char *name = mode == DRIVE ? "JOYSTICK" : mode == CIRCLE ? "CIRCLE  " : "LEVEL   ";
      Serial.printf("%s  X %4d %s  Y %4d %s  button %s\n", name,
                    analogRead(STICK_X), axisX.found ? "ok" : "NOT READING",
                    analogRead(STICK_Y), axisY.found ? "ok" : "NOT READING",
                    digitalRead(STICK_BUTTON) == LOW ? "down" : "up");
    }
  }

  static unsigned long nextStep = 0;         // one step exactly every 20 ms, so the speed stays even
  while ((long)(millis() - nextStep) < 0) delay(1);
  nextStep = millis() + 20;
}
