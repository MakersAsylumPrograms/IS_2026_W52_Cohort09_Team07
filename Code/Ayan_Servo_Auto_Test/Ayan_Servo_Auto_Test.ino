// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Team Vortex
// Moves each servo one at a time, S1 to S6, then repeats.
// No typing or joystick needed. Team 07

#include <ESP32Servo.h>

const int SERVO_PIN[6] = {13, 27, 26, 25, 33, 32};  // S1 to S6
Servo servo;

// Holds a signal pin at 0 V so its servo stays quiet.
void quiet(int n) {
  pinMode(SERVO_PIN[n], OUTPUT);
  digitalWrite(SERVO_PIN[n], LOW);
}

// Moves slowly from one angle to another.
void sweep(int from, int to) {
  int step = (to > from) ? 1 : -1;
  for (int angle = from; angle != to; angle += step) {
    servo.write(angle);
    delay(20);
  }
  servo.write(to);
}

void setup() {
  for (int i = 0; i < 6; i++) quiet(i);
  Serial.begin(115200);
  delay(3000);   // all servos should stay still for these 3 seconds
}

void loop() {
  for (int i = 0; i < 6; i++) {
    Serial.print("Moving S");
    Serial.print(i + 1);
    Serial.print(" on GPIO ");
    Serial.println(SERVO_PIN[i]);

    servo.setPeriodHertz(50);
    servo.attach(SERVO_PIN[i], 500, 2500);
    servo.write(90);
    delay(700);

    sweep(90, 60);
    sweep(60, 120);
    sweep(120, 90);
    delay(300);

    servo.detach();
    quiet(i);
    delay(1500);  // gap before the next servo
  }
  Serial.println("All six done. Starting again in 5 seconds");
  delay(5000);
}
