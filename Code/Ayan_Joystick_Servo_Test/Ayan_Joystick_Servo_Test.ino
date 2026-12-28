// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Team Vortex
// Joystick and servo test, Team 07
// Move the stick left and right to turn one servo.
// Press the stick to go to the next servo: S1, S2 ... S6, then S1 again.
// Only one servo is on at a time.
// Needs the ESP32Servo library. Serial Monitor: 115200

#include <ESP32Servo.h>

const int SERVO_PIN[6] = {13, 27, 26, 25, 33, 32};  // S1 to S6
const int STICK_X = 34;
const int STICK_BUTTON = 4;

const int MIDDLE = 90;     // servo angle when the stick is let go
const int SWING = 30;      // turns this many degrees each way
const int DEAD_ZONE = 200; // ignores tiny stick movements

Servo servo;
int current = 0;           // 0 is S1, 5 is S6
int angle = MIDDLE;
int stickCentre = 0;
bool wasPressed = false;

int readStick() {
  long total = 0;
  for (int i = 0; i < 8; i++) total += analogRead(STICK_X);
  return total / 8;
}

void startServo(int n) {
  if (servo.attached()) servo.detach();
  current = n;
  angle = MIDDLE;
  servo.setPeriodHertz(50);
  servo.attach(SERVO_PIN[n], 500, 2500);
  servo.write(angle);
  Serial.print("Now testing S");
  Serial.println(n + 1);
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  pinMode(STICK_BUTTON, INPUT_PULLUP);

  Serial.println("Do not touch the stick...");
  delay(500);
  stickCentre = readStick();

  // A stick that is wired right rests near the middle of 0 to 4095.
  while (stickCentre < 1200 || stickCentre > 2900) {
    Serial.print("Check the joystick wiring. VRx reads ");
    Serial.println(stickCentre);
    delay(1000);
    stickCentre = readStick();
  }

  startServo(0);
}

void loop() {
  // Press the stick for the next servo
  bool pressed = digitalRead(STICK_BUTTON) == LOW;
  if (pressed && !wasPressed) startServo((current + 1) % 6);
  wasPressed = pressed;

  // Turn the stick position into an angle
  int x = readStick();
  int target = MIDDLE;
  if (x > stickCentre + DEAD_ZONE)
    target = map(x, stickCentre + DEAD_ZONE, 4095, MIDDLE, MIDDLE + SWING);
  if (x < stickCentre - DEAD_ZONE)
    target = map(x, 0, stickCentre - DEAD_ZONE, MIDDLE - SWING, MIDDLE);
  target = constrain(target, MIDDLE - SWING, MIDDLE + SWING);

  // Move 1 degree at a time so the servo does not jump
  if (angle < target) angle++;
  if (angle > target) angle--;
  servo.write(angle);

  // Show what is happening
  static unsigned long lastPrint = 0;
  if (millis() - lastPrint > 300) {
    lastPrint = millis();
    Serial.print("S");
    Serial.print(current + 1);
    Serial.print("  stick ");
    Serial.print(x);
    Serial.print("  angle ");
    Serial.println(angle);
  }
  delay(20);
}
