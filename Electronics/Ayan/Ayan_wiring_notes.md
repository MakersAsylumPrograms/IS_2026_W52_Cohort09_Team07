# Wiring by Ayan

`Ayan_breadboard_power.png` shows the wiring on our table now. `Ayan_cirkit_diagram.png` is the earlier version with the screw block, made in Cirkit Designer.

![Current wiring](Ayan_breadboard_power.png)

| Part | Pin | ESP32 |
|---|---|---|
| Servos S1 to S6 | Orange signal wire | 13, 27, 26, 25, 33, 32 |
| Joystick | VRx, VRy, SW | 34, 35, 4 |
| Joystick | +5V pin | 3V3, never 5 V |
| Tilt sensor | SCL, SDA | 22, 21 |
| Tilt sensor | VCC | 3V3 |
| Joystick and tilt sensor | GND | GND |

## Power

- The laptop powers the ESP32.
- The 5 V adapter powers the servos through the DC jack.
- The ESP32 GND must join the servo GND. The servos can move randomly without it.
- Never put servo 5 V on the ESP32 or the 3.3 V group.
- Test one servo at a time on the breadboard. All six together can overheat it. The final build uses the screw block and thicker wire.
