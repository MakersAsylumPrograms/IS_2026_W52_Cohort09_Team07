# Code

**Use `Ayan_Joystick_Live`.** It is the newest and it works with the [live view and the simulators](../Simulator/README.md).

| Sketch | Day | What it does |
|---|---|---|
| **`Ayan_Joystick_Live`** | 3 | The joystick tilts the platform. Also sends the sensor readings to the laptop |
| `Ayan_Centre_Servos` | 3 | Puts all six servos in the middle and holds them there. Use it before you fit the cranks |
| `Ayan_Joystick_Safe` | 3 | Joystick only, without the sensor. Press the stick to stop the servos |
| `Ayan_Joystick_Fast` | 2 | The first fast joystick code |
| `Ayan_Joystick_Servo_Test` | 1 | The stick moves one servo. Press the stick for the next one |
| `Ayan_Servo_Auto_Test` | 1 | Moves S1 to S6 one at a time |
| `Ayan_Stewart_Platform` | 1 | The first main code, with test commands. It uses the day 1 sizes |

## Upload

1. Open the sketch in Arduino IDE.
2. Pick the board `ESP32 Dev Module`.
3. `Ayan_Joystick_Live` and `Ayan_Joystick_Safe` need no library. The others need `ESP32Servo`.
4. Close the live view page if it is open, because it holds the USB port.
5. Upload. If it fails, set the upload speed to 115200 and try again.

## What the live code does

**It starts by itself, so keep hands away.** Leave the stick alone at the start.

1. The servos switch on one by one and hold the plate level.
2. The plate tilts round in one full circle.
3. After that the joystick is in control.

Pressing the stick does nothing. To stop, use the red button on the laptop page or switch off the power.

## Settings at the top

| Setting | Now | What it changes |
|---|---|---|
| `TILT_SIDE` | 15 | Biggest tilt left and right, in degrees |
| `TILT_FRONT` | 14 | Biggest tilt front and back, in degrees |
| `SLIDE_SIDE` | 5 | How far the plate also slides to the side, in mm |
| `SMOOTH` | 14 | 6 is soft, 14 is quick, 18 is the most |
| `SERVO_SPEED` | 300 | Top speed in degrees each second. Use 60 for a first test |
| `TRIM` | 0 | A small correction for a crank that is not level |
| `FLIP_X`, `FLIP_Y` | false | Turns the stick round if the plate leans the wrong way |

The tilt and slide numbers are the limits we worked out from the CAD. Do not go higher.

## Tested so far

The joystick code moves the real platform. The newest version turns the direction of all six servos round, and that change has only been checked on a computer. Check it slowly with nothing on top first.

License: MIT.
