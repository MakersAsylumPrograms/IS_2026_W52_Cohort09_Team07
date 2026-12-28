# Wiring

This page matches version 1.0 of the machine, 28 December 2026.

## The whole system

<img src="Diagrams/Team07_HW.png" width="820" alt="Hardware diagram">

The laptop powers the ESP32. The power supply powers only the servos. They share one ground.

## Our circuit board

On day 2 the circuit moved from a breadboard to one soldered zero PCB. This diagram shows how it is connected.

<img src="Ayan_board_wiring.png" width="900" alt="Wiring diagram of our 9 x 15 cm board, seen from the front">

<img src="../Photos_Videos/Images/Ayan_17_board_front.jpg" height="380" alt="Front of our board"> <img src="../Photos_Videos/Images/Ayan_18_solder_side.jpg" height="380" alt="Back of our board">

## What connects to what

| Part | Pin | ESP32 |
|---|---|---|
| Servos S1 to S6 | Orange signal wire | 13, 27, 26, 25, 33, 32 |
| Joystick | VRx, VRy | 34, 35 |
| Joystick | SW | Not used since day 3. Leave it unplugged |
| Joystick | +5V pin | 3V3, never 5 V |
| Tilt sensor | SCL, SDA | 22, 21 |
| Tilt sensor | VCC | 3V3 |
| Joystick and tilt sensor | GND | GND |

Each servo plug has three pins. Ground is on the outside edge, 5 V is in the middle, and the signal is on the side of the ESP32.

## Where the tilt sensor goes

Under the round plate, in the exact middle, with the pins pointing down.

<img src="Ayan_IMU_placement.png" width="560" alt="Where the tilt sensor goes under the round plate">

## What the code does

This is the flow of the code we use now, `Ayan_Joystick_Live`. It starts by itself, and pressing the stick does nothing.

<img src="Diagrams/Team07_Flow.png" width="560" alt="Flow of the live joystick code">

You can edit both diagrams. Open the `.drawio` files in `Diagrams` with [draw.io](https://app.diagrams.net).

## The solder plan

`Ayan_Solder_steps.pdf` shows the job one step at a time, in 10 pages. This page shows all the wires together.

<img src="Ayan_solder_plan.png" width="560" alt="All the wires on the back of the board">

The plan is drawn for a 5 x 7 cm board. We built it on a 9 x 15 cm board, so our parts are in different holes. **The connections are the same, but do not count holes from the plan on our board.** Use the diagram at the top of this page for our board.

## Power

- The laptop powers the ESP32 through USB. Its VIN pin stays empty.
- The LRS-50-5 power supply powers the servos with 5 V.
- Every ground joins at one line. The servos can move randomly without a shared ground.
- Never put servo 5 V on the ESP32, the joystick or the tilt sensor.
- Two 1000 uF capacitors go across 5 V and ground. The stripe goes to ground.

**A mentor must wire and check the 230 V side.**

## Check before power

Take the ESP32 out if it is in a socket. Unplug everything. Set the multimeter to beep.

| Touch these two | It should |
|---|---|
| 5 V and ground | Not keep beeping |
| 5 V and 3.3 V | Not beep |
| VIN and the GND pin next to it | Not beep |
| 3.3 V and ground | Not beep |
| Ground on each plug and the shared ground line | Beep |
| Each signal pin and its ESP32 pin | Beep |

## How the wiring changed

Steps 1 to 5 are from day 1, 24 December 2026. Step 6 is from day 2, 26 December 2026.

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

<img src="Old_versions/Ayan_wiring_5_breadboard.png" width="600" alt="Breadboard wiring at the end of day 1">

The end of day 1. The DC jack fed the breadboard, and the screw block was left out.

### 6. One soldered board

The current version, at the top of this page. The first solder plan had one thick ground line. Now every ground has its own wire to one shared line.

### The first charts, November 2026

<img src="Old_versions/Team07_HW_first.png" width="420" alt="First hardware diagram"> <img src="Old_versions/Team07_Flow_first.png" width="380" alt="First flow diagram">

These had a power switch, a reset button and the supply feeding the ESP32. We do not use those now. [What changed and why](../Photos_Videos/README.md#what-we-got-wrong).

### The charts from day 2

<img src="Old_versions/Team07_HW_day2.png" width="420" alt="Hardware chart from day 2"> <img src="Old_versions/Team07_Flow_day2.png" width="260" alt="Flow chart from day 2">

Here the stick button still switched the servos on and off, and the laptop only sent the code. The editable files for all of these are in `Old_versions`.

License: CERN-OHL-S-2.0.
