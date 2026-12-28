// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Team Vortex
/*
  Rotary Stewart platform, day 1 firmware
  Team 07, Maker's Asylum Innovation School 2026
  License: MIT

  Board:    ESP32 Dev Module (30 pin ESP32 WROOM 32)
  Library:  ESP32Servo (install it from the Arduino Library Manager)
  Serial:   115200 baud. Type ? to see the commands.

  The servos stay off until you arm them with the joystick button,
  or with a serial command. Type x at any time to stop everything.
*/
#include <Arduino.h>
#include <Wire.h>
#include <Preferences.h>
#include <ESP32Servo.h>

// ---------- Pins. These match the wiring diagram. ----------
const int SERVO_PIN[6] = {13, 27, 26, 25, 33, 32};   // S1 to S6
const int JOY_X_PIN = 34;
const int JOY_Y_PIN = 35;
const int JOY_BUTTON_PIN = 4;
const int SDA_PIN = 21;
const int SCL_PIN = 22;

// ---------- Sizes from the CAD, in mm ----------
const float CRANK = 25.0f;        // servo shaft to ball
const float ROD = 150.0f;         // ball to ball
const float SHAFT_Z = 79.0f;      // servo shaft height above the table
const float SHAFT_OFFSET = 19.5f; // shaft to the middle of its pair
const float BALL_PLANE = 86.5f;   // centre to the crank balls
const float PLATE_RADIUS = 68.0f; // plate centre to its ball joints
const float HOME_Z = 224.6f;      // plate ball joints above the table
const float FACE_DEG[6]  = {-90, -90, 30, 30, 150, 150};     // way each servo faces
const float SIDE[6]      = {-1, 1, -1, 1, -1, 1};            // way each crank points
const float PLATE_DEG[6] = {-132, -48, -12, 72, 108, 192};   // plate ball joints

// ---------- Servo settings ----------
const float US_PER_DEG = 11.1f;   // check this on a real servo
const int PULSE_MID = 1500;
const int PULSE_MIN = 1000;
const int PULSE_MAX = 2000;
const float MAX_CRANK_DEG = 35.0f;
const float MAX_SPEED = 60.0f;    // degrees each second
const unsigned long STEP_MS = 20; // 50 updates each second
const unsigned long ARM_GAP_MS = 300;

// ---------- Joystick settings ----------
const float TILT_CHOICES[3] = {3.0f, 5.0f, 8.0f};  // press l to change
const float DEAD_ZONE = 0.05f;
const float SMOOTHING = 0.2f;     // smaller is smoother
const float JOY_X_SIGN = 1.0f;    // set to -1 if left and right are swapped
const float JOY_Y_SIGN = 1.0f;    // set to -1 if forward and back are swapped

// ---------- State ----------
enum Mode { MODE_OFF, MODE_HOME, MODE_RUN, MODE_DEMO, MODE_ONE, MODE_CALIBRATE, MODE_STOPPING };
enum Show { SHOW_NOTHING, SHOW_JOYSTICK, SHOW_SENSOR };
Mode mode = MODE_OFF;
Show showing = SHOW_NOTHING;
Servo servo[6];
Preferences store;
int dir[6]  = {1, -1, 1, -1, 1, -1};
int trimUs[6] = {0, 0, 0, 0, 0, 0};
float nowDeg[6], targetDeg[6], homeDeg[6];
float baseX[6], baseY[6], armX[6], armY[6], plateX[6], plateY[6];
int tiltChoice = 0;
int picked = 0;                   // servo used by the one servo test and calibrate
int armNext = 6;                  // next servo to switch on
unsigned long armTime = 0, stepTime = 0, printTime = 0, modeTime = 0;
float joyMidX = 2048, joyMidY = 2048, stickX = 0, stickY = 0;
bool joyOk = false, sensorOk = false;
bool buttonWas = false, buttonRaw = false;
unsigned long buttonTime = 0;

// ---------- Maths ----------
void setupGeometry() {
  for (int i = 0; i < 6; i++) {
    float a = radians(FACE_DEG[i]);
    float tx = -sinf(a), ty = cosf(a);
    baseX[i] = BALL_PLANE * cosf(a) + SIDE[i] * SHAFT_OFFSET * tx;
    baseY[i] = BALL_PLANE * sinf(a) + SIDE[i] * SHAFT_OFFSET * ty;
    armX[i] = SIDE[i] * tx;
    armY[i] = SIDE[i] * ty;
    float p = radians(PLATE_DEG[i]);
    plateX[i] = PLATE_RADIUS * cosf(p);
    plateY[i] = PLATE_RADIUS * sinf(p);
  }
}

// Turns a pose into 6 crank angles. Moves are in mm and degrees from home.
// Returns false, and changes nothing, if the plate cannot get there.
bool solve(float x, float y, float z, float roll, float pitch, float yaw, float out[6]) {
  float cr = cosf(radians(roll)),  sr = sinf(radians(roll));
  float cp = cosf(radians(pitch)), sp = sinf(radians(pitch));
  float cy = cosf(radians(yaw)),   sy = sinf(radians(yaw));
  float result[6];
  for (int i = 0; i < 6; i++) {
    float px = plateX[i], py = plateY[i];
    float dx = cy * cp * px + (cy * sp * sr - sy * cr) * py + x - baseX[i];
    float dy = sy * cp * px + (sy * sp * sr + cy * cr) * py + y - baseY[i];
    float dz = -sp * px + cp * sr * py + HOME_Z + z - SHAFT_Z;
    float a = 2 * CRANK * (dx * armX[i] + dy * armY[i]);
    float b = 2 * CRANK * dz;
    float c = dx * dx + dy * dy + dz * dz + CRANK * CRANK - ROD * ROD;
    float n = sqrtf(a * a + b * b);
    if (!(n > 0.001f) || fabsf(c) > n) return false;
    result[i] = degrees(atan2f(b, a) - acosf(c / n));
    if (!(fabsf(result[i]) <= MAX_CRANK_DEG)) return false;
  }
  for (int i = 0; i < 6; i++) out[i] = result[i];
  return true;
}

void runMathsTest() {
  struct Row { const char *name; float pose[6]; float want[6]; };
  static const Row rows[] = {
    {"home",     {0, 0, 0, 0, 0, 0},   {-0.05f, -0.05f, -0.05f, -0.05f, -0.05f, -0.05f}},
    {"z +10",    {0, 0, 10, 0, 0, 0},  {23.60f, 23.60f, 23.60f, 23.60f, 23.60f, 23.60f}},
    {"z -10",    {0, 0, -10, 0, 0, 0}, {-23.56f, -23.56f, -23.56f, -23.56f, -23.56f, -23.56f}},
    {"roll 10",  {0, 0, 0, 10, 0, 0},  {-20.09f, -20.09f, -5.75f, 27.02f, 27.02f, -5.75f}},
    {"pitch 10", {0, 0, 0, 0, 10, 0},  {18.39f, -18.46f, -26.92f, -8.27f, 8.51f, 28.13f}},
    {"yaw 10",   {0, 0, 0, 0, 0, 10},  {-3.12f, 6.18f, -3.12f, 6.18f, -3.12f, 6.18f}},
    {"x +10",    {10, 0, 0, 0, 0, 0},  {0.58f, 0.90f, -4.06f, -4.22f, 5.79f, 5.61f}},
  };
  bool allGood = true;
  for (const Row &r : rows) {
    float got[6];
    bool good = solve(r.pose[0], r.pose[1], r.pose[2], r.pose[3], r.pose[4], r.pose[5], got);
    for (int i = 0; good && i < 6; i++) if (fabsf(got[i] - r.want[i]) > 0.05f) good = false;
    Serial.printf("%-9s %s\n", r.name, good ? "pass" : "FAIL");
    allGood = allGood && good;
  }
  Serial.println(allGood ? "Maths test: all pass" : "Maths test: FAILED. Do not run the servos.");
}

// ---------- Servos ----------
void writeServo(int i) {
  if (!servo[i].attached()) return;
  int us = PULSE_MID + trimUs[i] + (int)lroundf(dir[i] * nowDeg[i] * US_PER_DEG);
  servo[i].writeMicroseconds(constrain(us, PULSE_MIN, PULSE_MAX));
}

void switchOn(int i) {
  if (servo[i].attached()) return;
  nowDeg[i] = targetDeg[i] = homeDeg[i];
  servo[i].setPeriodHertz(50);
  servo[i].attach(SERVO_PIN[i], PULSE_MIN, PULSE_MAX);
  writeServo(i);
}

void stopAll() {
  for (int i = 0; i < 6; i++) {
    if (servo[i].attached()) servo[i].detach();
    pinMode(SERVO_PIN[i], OUTPUT);
    digitalWrite(SERVO_PIN[i], LOW);
  }
  armNext = 6;
  mode = MODE_OFF;
}

void setMode(Mode m) {
  mode = m;
  modeTime = millis();
  if (m != MODE_ONE && m != MODE_OFF && m != MODE_STOPPING) {   // these need all 6 servos
    if (armNext >= 6) { armNext = 0; armTime = millis() - ARM_GAP_MS; }
  }
  if (m == MODE_HOME || m == MODE_CALIBRATE || m == MODE_STOPPING)
    for (int i = 0; i < 6; i++) targetDeg[i] = homeDeg[i];
}

bool arming() { return armNext < 6; }

// Moves every servo a small step towards its target, so nothing jumps.
bool stepServos() {
  bool arrived = true;
  float most = MAX_SPEED * STEP_MS / 1000.0f;
  for (int i = 0; i < 6; i++) {
    float gap = targetDeg[i] - nowDeg[i];
    if (fabsf(gap) > most) { gap = gap > 0 ? most : -most; arrived = false; }
    nowDeg[i] += gap;
    writeServo(i);
  }
  return arrived;
}

// ---------- Joystick ----------
void setupJoystick() {
  float sx = 0, sy = 0;
  for (int i = 0; i < 50; i++) { sx += analogRead(JOY_X_PIN); sy += analogRead(JOY_Y_PIN); delay(4); }
  joyMidX = sx / 50; joyMidY = sy / 50;
  joyOk = joyMidX > 1000 && joyMidX < 3100 && joyMidY > 1000 && joyMidY < 3100;
}

float scaleAxis(float raw, float mid) {
  float v = raw >= mid ? (raw - mid) / (4095.0f - mid) : (raw - mid) / mid;
  if (fabsf(v) < DEAD_ZONE) return 0;
  v = (v - (v > 0 ? DEAD_ZONE : -DEAD_ZONE)) / (1.0f - DEAD_ZONE);
  return constrain(v, -1.0f, 1.0f);
}

void readStick() {
  float x = JOY_X_SIGN * scaleAxis(analogRead(JOY_X_PIN), joyMidX);
  float y = JOY_Y_SIGN * scaleAxis(analogRead(JOY_Y_PIN), joyMidY);
  float size = sqrtf(x * x + y * y);
  if (size > 1) { x /= size; y /= size; }        // a circle, not a square
  stickX += SMOOTHING * (x - stickX);
  stickY += SMOOTHING * (y - stickY);
}

bool buttonPressed() {
  bool raw = digitalRead(JOY_BUTTON_PIN) == LOW;
  if (raw != buttonRaw) { buttonRaw = raw; buttonTime = millis(); }
  if (raw != buttonWas && millis() - buttonTime > 30) { buttonWas = raw; return raw; }
  return false;
}

// ---------- Tilt sensor. It only prints. It does not move anything. ----------
const int SENSOR_ADDRESS = 0x68;

void setupSensor() {
  Wire.begin(SDA_PIN, SCL_PIN);
  Wire.setTimeOut(20);
  Wire.beginTransmission(SENSOR_ADDRESS);
  Wire.write((uint8_t)0x6B); Wire.write((uint8_t)0);               // wake it up
  sensorOk = Wire.endTransmission() == 0;
}

bool readSensor(float &roll, float &pitch) {
  Wire.beginTransmission(SENSOR_ADDRESS);
  Wire.write((uint8_t)0x3B);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom(SENSOR_ADDRESS, 6) != 6) return false;
  int16_t v[3];
  for (int i = 0; i < 3; i++) { int hi = Wire.read(); int lo = Wire.read(); v[i] = (int16_t)((hi << 8) | lo); }
  roll = degrees(atan2f(v[1], v[2]));
  pitch = degrees(atan2f(-v[0], sqrtf((float)v[1] * v[1] + (float)v[2] * v[2])));
  return true;
}

// ---------- Commands ----------
void showHelp() {
  Serial.println();
  Serial.println("Commands");
  Serial.println("  x  STOP. Switches every servo off");
  Serial.println("  t  test the maths, nothing moves");
  Serial.println("  j  show the joystick, nothing moves");
  Serial.println("  i  show the tilt sensor, nothing moves");
  Serial.println("  1 to 6  move only that servo, slowly");
  Serial.println("  h  all servos to home");
  Serial.println("  d  demo, a slow circle");
  Serial.println("  r  run from the joystick");
  Serial.println("  l  change the biggest tilt: 3, 5 or 8 degrees");
  Serial.println("  c  calibrate: 1 to 6 pick, + and - nudge, f flip, s save, h done");
  Serial.println("Joystick button: start, and press again to go home and switch off");
}

void showCalibration() {
  Serial.println("servo  dir  trim");
  for (int i = 0; i < 6; i++) Serial.printf("%s S%d   %3d  %4d us\n", i == picked ? ">" : " ", i + 1, dir[i], trimUs[i]);
}

void startRun() {
  if (!joyOk) { Serial.println("The joystick is not reading a centre. Check its wires, then restart."); return; }
  stickX = stickY = 0;
  setMode(MODE_RUN);
  Serial.printf("Running. Biggest tilt is %.0f degrees\n", TILT_CHOICES[tiltChoice]);
}

void command(char k) {
  if (k == 'x' || k == 'X') { stopAll(); showing = SHOW_NOTHING; Serial.println("Stopped. All servos are off."); return; }
  if (mode == MODE_CALIBRATE) {
    if (k >= '1' && k <= '6') { picked = k - '1'; showCalibration(); return; }
    if (k == '+' || k == '-') { trimUs[picked] = constrain(trimUs[picked] + (k == '+' ? 5 : -5), -200, 200); showCalibration(); return; }
    if (k == 'f') { dir[picked] = -dir[picked]; showCalibration(); return; }
    if (k == 's') { store.putBytes("trim", trimUs, sizeof(trimUs)); store.putBytes("dir", dir, sizeof(dir)); Serial.println("Saved."); return; }
  }
  if (k >= '1' && k <= '6') {
    stopAll();
    picked = k - '1';
    switchOn(picked);
    setMode(MODE_ONE);
    Serial.printf("Moving S%d. Positive should lift the ball end of the crank.\n", picked + 1);
    return;
  }
  switch (k) {
    case 't': runMathsTest(); break;
    case 'j': showing = showing == SHOW_JOYSTICK ? SHOW_NOTHING : SHOW_JOYSTICK; break;
    case 'i': showing = showing == SHOW_SENSOR ? SHOW_NOTHING : SHOW_SENSOR; if (!sensorOk) Serial.println("No tilt sensor found. The rest still works."); break;
    case 'h': setMode(MODE_HOME); Serial.println("Going home."); break;
    case 'd': setMode(MODE_DEMO); Serial.println("Demo."); break;
    case 'r': startRun(); break;
    case 'l': tiltChoice = (tiltChoice + 1) % 3; Serial.printf("Biggest tilt is now %.0f degrees\n", TILT_CHOICES[tiltChoice]); break;
    case 'c': setMode(MODE_CALIBRATE); showCalibration(); break;
    case '?': showHelp(); break;
    default: break;
  }
}

// ---------- Main ----------
void setup() {
  for (int i = 0; i < 6; i++) { pinMode(SERVO_PIN[i], OUTPUT); digitalWrite(SERVO_PIN[i], LOW); }
  Serial.begin(115200);
  delay(300);
  pinMode(JOY_BUTTON_PIN, INPUT_PULLUP);
  analogReadResolution(12);
  ESP32PWM::allocateTimer(0);
  ESP32PWM::allocateTimer(1);
  setupGeometry();
  for (int i = 0; i < 6; i++) homeDeg[i] = 0;
  solve(0, 0, 0, 0, 0, 0, homeDeg);
  for (int i = 0; i < 6; i++) nowDeg[i] = targetDeg[i] = homeDeg[i];
  store.begin("stewart", false);
  if (store.getBytesLength("trim") == sizeof(trimUs)) store.getBytes("trim", trimUs, sizeof(trimUs));
  if (store.getBytesLength("dir") == sizeof(dir)) store.getBytes("dir", dir, sizeof(dir));
  setupJoystick();
  setupSensor();
  Serial.println();
  Serial.println("Rotary Stewart platform. Ayan, Team 07");
  Serial.printf("Joystick: %s   Tilt sensor: %s\n", joyOk ? "ok" : "CHECK WIRES", sensorOk ? "ok" : "not found");
  runMathsTest();
  Serial.println("Servos are off.");
  showHelp();
}

void loop() {
  while (Serial.available()) command((char)Serial.read());
  if (buttonPressed()) {
    if (mode == MODE_OFF) startRun();
    else { setMode(MODE_STOPPING); Serial.println("Going home, then switching off."); }
  }
  unsigned long now = millis();

  // Switch the servos on one at a time, so the adapter is not overloaded.
  if (mode != MODE_OFF && mode != MODE_ONE && mode != MODE_STOPPING && arming() && now - armTime >= ARM_GAP_MS) {
    switchOn(armNext++);
    armTime = now;
    if (!arming()) modeTime = now;
  }

  if (now - stepTime >= STEP_MS) {
    stepTime = now;
    readStick();
    bool ready = !arming();
    float t = (now - modeTime) / 1000.0f;
    if (mode == MODE_RUN && ready) {
      float most = TILT_CHOICES[tiltChoice];
      solve(0, 0, 0, stickY * most, stickX * most, 0, targetDeg);  // keeps the last pose if it fails
    } else if (mode == MODE_DEMO && ready) {
      float grow = constrain(t / 3.0f, 0.0f, 1.0f) * min(5.0f, TILT_CHOICES[tiltChoice]);
      solve(0, 0, 0, grow * sinf(t), grow * cosf(t), 0, targetDeg);
    } else if (mode == MODE_ONE) {
      targetDeg[picked] = 15.0f * sinf(t);
    }
    if (mode != MODE_OFF) {
      bool arrived = stepServos();
      if (mode == MODE_STOPPING && arrived) { stopAll(); Serial.println("Home. All servos are off."); }
    }
  }

  if (showing != SHOW_NOTHING && now - printTime >= 200) {
    printTime = now;
    if (showing == SHOW_JOYSTICK)
      Serial.printf("x %4d  y %4d  stick %+.2f %+.2f  button %s\n", (int)analogRead(JOY_X_PIN), (int)analogRead(JOY_Y_PIN), stickX, stickY, buttonWas ? "down" : "up");
    float roll, pitch;
    if (showing == SHOW_SENSOR && sensorOk && readSensor(roll, pitch)) Serial.printf("sensor roll %+.1f  pitch %+.1f\n", roll, pitch);
  }
}
