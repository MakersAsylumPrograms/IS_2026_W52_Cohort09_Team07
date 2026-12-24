# Code

By Ayan.

| Sketch | What it does |
|---|---|
| `Ayan_Stewart_Platform` | The main code, version 1. The joystick tilts the platform |
| `Ayan_Joystick_Servo_Test` | The stick moves one servo. Press the stick for the next one |
| `Ayan_Servo_Auto_Test` | Moves S1 to S6 one at a time |

1. Open a sketch in Arduino IDE.
2. Pick the board `ESP32 Dev Module`.
3. Install the library `ESP32Servo`.
4. Upload, then open the Serial Monitor at 115200 baud.

In the main code, type `?` for the commands and `x` to stop everything. The servos stay off until you press the joystick button or send a command.

The main code passed simulated tests. It has not moved the real platform yet. License: MIT.
