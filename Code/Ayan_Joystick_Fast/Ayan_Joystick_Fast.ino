// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Team Vortex
// Fast joystick control for all 6 servos. Team 07
// Move the stick to tilt the platform. Press the stick to switch the servos off or on.
// Needs the ESP32Servo library. Serial Monitor: 115200

#include <ESP32Servo.h>

// ----- Change these two to tune it -----
const float SERVO_SPEED = 300;  // degrees per second. The old code used 60
const float MAX_TILT = 8;       // biggest platform tilt in degrees

const int SERVO_PIN[6] = {13, 27, 26, 25, 33, 32};  // S1 to S6
const int TURN[6] = {1, -1, 1, -1, 1, -1};          // flip a sign if that servo turns the wrong way
const int STICK_X = 34;
const int STICK_Y = 35;
const int STICK_BUTTON = 4;

// Sizes from the CAD, in mm
const float CRANK = 25, ROD = 150, HOME_RISE = 145.1;
const float FACE[6]  = {-90, -90, 30, 30, 150, 150};
const float SIDE[6]  = {-1, 1, -1, 1, -1, 1};
const float JOINT[6] = {-132, -48, -12, 72, 108, 192};

Servo servo[6];
float angle[6], target[6];
float midX, midY, stickX = 0, stickY = 0;
bool running = false, wasPressed = false;

float readPin(int pin) {
  long total = 0;
  for (int i = 0; i < 8; i++) total += analogRead(pin);
  return total / 8.0;
}

// Turns a reading into -1 to 1, and 0 when the stick is let go
float scaleStick(float raw, float mid) {
  float v = (raw > mid) ? (raw - mid) / (4095 - mid) : (raw - mid) / mid;
  if (fabs(v) < 0.08) return 0;
  v = (v > 0) ? (v - 0.08) / 0.92 : (v + 0.08) / 0.92;
  return constrain(v, -1.0, 1.0);
}

// Works out the 6 servo angles for a tilt
void findAngles(float roll, float pitch) {
  float r = radians(roll), p = radians(pitch), result[6];
  for (int i = 0; i < 6; i++) {
    float f = radians(FACE[i]), j = radians(JOINT[i]);
    float armX = -SIDE[i] * sin(f), armY = SIDE[i] * cos(f);
    float px = 68 * cos(j), py = 68 * sin(j);
    float dx = cos(p) * px + sin(p) * sin(r) * py - (88.5 * cos(f) + 19.5 * armX);
    float dy = cos(r) * py - (88.5 * sin(f) + 19.5 * armY);
    float dz = -sin(p) * px + cos(p) * sin(r) * py + HOME_RISE;
    float a = 2 * CRANK * (dx * armX + dy * armY);
    float b = 2 * CRANK * dz;
    float c = dx * dx + dy * dy + dz * dz + CRANK * CRANK - ROD * ROD;
    float n = sqrt(a * a + b * b);
    if (fabs(c) > n) return;                 // cannot reach, stay where it is
    result[i] = degrees(atan2(b, a) - acos(c / n));
    if (fabs(result[i]) > 35) return;        // too far, stay where it is
  }
  for (int i = 0; i < 6; i++) target[i] = result[i];
}

void moveServo(int i) {
  servo[i].writeMicroseconds(1500 + TURN[i] * angle[i] * 11.1);
}

void servosOn() {
  findAngles(0, 0);
  for (int i = 0; i < 6; i++) {              // one at a time, easier on the power supply
    angle[i] = target[i];
    servo[i].setPeriodHertz(50);
    servo[i].attach(SERVO_PIN[i], 1000, 2000);
    moveServo(i);
    delay(300);
  }
  stickX = stickY = 0;
  running = true;
  Serial.println("Servos ON");
}

void servosOff() {
  for (int i = 0; i < 6; i++) {
    servo[i].detach();
    pinMode(SERVO_PIN[i], OUTPUT);
    digitalWrite(SERVO_PIN[i], LOW);
  }
  running = false;
  Serial.println("Servos OFF. Press the stick to start again");
}

void setup() {
  for (int i = 0; i < 6; i++) {
    pinMode(SERVO_PIN[i], OUTPUT);
    digitalWrite(SERVO_PIN[i], LOW);
  }
  Serial.begin(115200);
  pinMode(STICK_BUTTON, INPUT_PULLUP);
  Serial.println("Do not touch the stick...");
  delay(1500);
  midX = readPin(STICK_X);
  midY = readPin(STICK_Y);
  while (midX < 1200 || midX > 2900 || midY < 1200 || midY > 2900) {
    Serial.printf("Check the joystick wires. X %.0f  Y %.0f\n", midX, midY);
    delay(1000);
    midX = readPin(STICK_X);
    midY = readPin(STICK_Y);
  }
  servosOn();
}

void loop() {
  bool pressed = digitalRead(STICK_BUTTON) == LOW;
  if (pressed && !wasPressed) {
    if (running) servosOff();
    else servosOn();
  }
  wasPressed = pressed;

  if (running) {
    float x = scaleStick(readPin(STICK_X), midX);
    float y = scaleStick(readPin(STICK_Y), midY);
    float size = sqrt(x * x + y * y);
    if (size > 1) { x /= size; y /= size; }
    stickX += 0.5 * (x - stickX);            // takes out the shake
    stickY += 0.5 * (y - stickY);
    findAngles(stickY * MAX_TILT, stickX * MAX_TILT);

    float most = SERVO_SPEED * 0.02;         // biggest move in one 20 ms step
    for (int i = 0; i < 6; i++) {
      angle[i] += constrain(target[i] - angle[i], -most, most);
      moveServo(i);
    }
  }

  static unsigned long lastPrint = 0;
  if (running && millis() - lastPrint > 300) {
    lastPrint = millis();
    Serial.printf("stick %+.2f %+.2f   S1 %.0f  S2 %.0f  S3 %.0f  S4 %.0f  S5 %.0f  S6 %.0f\n",
                  stickX, stickY, angle[0], angle[1], angle[2], angle[3], angle[4], angle[5]);
  }
  delay(20);
}
