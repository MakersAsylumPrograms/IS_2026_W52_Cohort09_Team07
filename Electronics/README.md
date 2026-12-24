# Wiring

By Ayan. The team flow and hardware diagrams are in `Diagrams`.

`Ayan_breadboard_power.png` shows the wiring on our table now. The older plans are at the bottom of this page.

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
- Test one servo at a time on the breadboard. All six together can overheat it. The final build uses a zero PCB, the screw block and thicker wire.

## Next version

Solder the circuit onto a zero PCB and fit it inside the printed base.

## How the wiring changed

### 1. First plan

<img src="Old_versions/Ayan_wiring_1_plan.png" width="600" alt="First wiring plan">

The screw block shares 5 V and ground between the servos. The laptop powers the ESP32.

### 2. Cirkit Designer

<img src="Old_versions/Ayan_wiring_2_cirkit.png" width="600" alt="Cirkit Designer diagram">

The same circuit in Cirkit Designer. We wired our parts from this one.

### 3. Two breadboards

<img src="Old_versions/Ayan_wiring_3_two_breadboards.png" width="600" alt="Two breadboard plan">

A plan with every part on two breadboards. We did not build this one.

### 4. Checking the screw block

<img src="Old_versions/Ayan_wiring_4_screw_block_check.jpg" width="600" alt="Missing links marked on our screw block">

We found that the links between the screws were missing. They are marked on our photo.

### 5. Power on the breadboard

The current version, at the top of this page. The DC jack feeds the breadboard and the screw block is left out for now.
