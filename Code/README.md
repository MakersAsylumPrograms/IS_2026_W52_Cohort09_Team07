# Code

| Sketch | What it does |
|---|---|
| `Ayan_Stewart_Platform` | The main code from day 1, with test commands and calibration |
| `Ayan_Joystick_Fast` | New on day 2. Short code, faster servos. The joystick tilts the platform |
| `Ayan_Joystick_Servo_Test` | The stick moves one servo. Press the stick for the next one |
| `Ayan_Servo_Auto_Test` | Moves S1 to S6 one at a time |

1. Open a sketch in Arduino IDE.
2. Pick the board `ESP32 Dev Module`.
3. Install the library `ESP32Servo`.
4. Upload, then open the Serial Monitor at 115200 baud.

In the main code, type `?` for the commands and `x` to stop everything. In this code the servos stay off until you press the joystick button or send a command.

## The fast joystick code

Two numbers at the top change how it feels.

| Setting | Now | For the first test |
|---|---|---|
| `SERVO_SPEED`, in degrees each second | 300 | 60 |
| `MAX_TILT`, in degrees | 8 | 3 |

**The servos switch on by themselves about 2 seconds after this code starts.** Keep hands away. Leave the stick alone when it starts, because it reads the middle position first. Press the stick to switch the servos off or on. If a servo turns the wrong way, change its sign in `TURN`.

Both codes passed tests on a computer. Neither has moved the finished platform yet. The day 1 code uses the day 1 sizes, so use the fast code with the new parts.

License: MIT.
