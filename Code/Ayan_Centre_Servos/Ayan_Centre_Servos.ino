// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Team Vortex
// Puts all 6 servos in the centre and keeps them there. Team 07
// No joystick, no buttons. It starts as soon as the code is uploaded.
// Needs the ESP32Servo library. Board: ESP32 Dev Module. Serial Monitor: 115200

#include <ESP32Servo.h>

const int SERVO_PIN[6] = {13, 27, 26, 25, 33, 32};  // S1 to S6
const int CENTRE = 1500;                            // the middle of every servo
const int WIGGLE = 170;                             // about 15 degrees, so you can see it works

Servo servo[6];

void setup() {
  Serial.begin(115200);

  for (int i = 0; i < 6; i++) {                     // one at a time
    servo[i].setPeriodHertz(50);
    servo[i].attach(SERVO_PIN[i], 1000, 2000);
    servo[i].writeMicroseconds(CENTRE + WIGGLE);    // a small move
    delay(500);
    servo[i].writeMicroseconds(CENTRE);             // back to the centre, and it stays there
    delay(500);
    Serial.printf("S%d is in the centre\n", i + 1);
  }
  Serial.println("Done. All 6 are in the centre and staying there.");
}

void loop() {
}
