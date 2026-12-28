# Open source hardware

**Vortex Stewart Platform, version 1.0, 28 December 2026**

This page shows how the project follows the [open source hardware definition](https://www.oshwa.org/definition/) and what [OSHWA certification](https://certification.oshwa.org/requirements.html) asks for.

**We are not certified yet.** So we do not use the OSHWA logo or a certification number anywhere. Those come after OSHWA approves a project.

## Checklist

| OSHWA asks for | Where it is |
|---|---|
| Original design files that you can edit | [FreeCAD model](../CAD/Ayan_Stewart_Platform.FCStd), [STEP files](../CAD/STEP), [laser file](../CAD/Laser_cut), [draw.io charts](../Electronics/Diagrams), [wiring drawing](../Electronics/Ayan_board_wiring.svg) |
| Files ready to make | [3MF](../CAD/3MF), [STL](../CAD/STL) |
| Bill of materials | [BOM.csv](BOM.csv) |
| How to wire it | [Electronics](../Electronics/README.md) |
| How to build it | [Assembly steps](Ayan_Assembly_steps.pdf) and the [changes](#the-machine-we-built) below |
| Photos of the build | [Build story](../Photos_Videos/README.md) |
| Software, with source | [Code](../Code), [Simulator](../Simulator) |
| Open licenses, with no limit on selling | [LICENSE.md](../LICENSE.md) |
| What is open and what is not | [The list below](#what-is-ours-and-what-is-bought) |
| A version number | 1.0 |

## What is ours and what is bought

**Ours, and open:**

| Part | File |
|---|---|
| Bottom box, hexagon plate, servo brackets, cranks, round plate | [FreeCAD](../CAD/Ayan_Stewart_Platform.FCStd) and [STEP](../CAD/STEP) |
| Joystick box and lid, feet, supply clamp, mains cover, labels | [FreeCAD](../CAD/Ayan_Stewart_Platform.FCStd) and [STEP](../CAD/STEP) |
| Maze tray and the display plane with its stand | [STEP](../CAD/STEP) |
| The circuit board. The layout and the soldering are ours | [Electronics](../Electronics/README.md) |
| All the code, the live view, the jet game and the A380 simulator | [Code](../Code), [Simulator](../Simulator) |

**Bought, not ours, and not open:**

| Part | Made by | Datasheet |
|---|---|---|
| ESP32 board with a WROOM-32 module | Espressif makes the module | [Datasheet](https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32_datasheet_en.pdf) |
| MG996R servo | TowerPro design, sold by many makers | [Datasheet](https://people.ece.cornell.edu/land/courses/ece4760/FinalProjects/f2017/kmv48_rp625/kmv48_rp625/kmv48_rp625/MG996RTowerPro.pdf) |
| LRS-50-5 power supply | Mean Well | [Datasheet](https://www.meanwell.com/Upload/PDF/LRS-50/LRS-50-SPEC.PDF) |
| GY-521 board with an MPU-6050 sensor | TDK InvenSense makes the sensor | [Maker's page](https://invensense.tdk.com/?p=559), [datasheet](https://courses.cs.washington.edu/courses/cse466/14au/labs/l4/PS-MPU-6000A-00v3.4.pdf) |
| KY-023 joystick | Sold by many makers | [Joy-IT page](https://sensorkit.joy-it.net/en/sensors/ky-023) |
| Zero PCB, wire, headers, capacitors, magnets, rods, ball joints, bolts | Standard parts | [Shop links](BOM.csv) |

You can swap any bought part for one that works the same way. Nothing here needs a part that only we can supply.

## The machine we built

The real machine is a little different from the first design. If you build one, follow this table.

| Part | First design | What we built | What it changes |
|---|---|---|---|
| Steel rods | Cut to 150 mm from ball to ball | Full 300 mm rods. About 320 mm from ball to ball, measured from photos | The plate sits about 170 mm higher |
| Top ball joints | 6 red ones with their own short screw | 2 red ones, and 4 yellow ones held by longer bolts | They grip the plate better |
| Circuit board | 5 x 7 cm | A 9 x 15 cm board, cut to 9 x 7.2 cm in the design | The bottom box was drawn again to fit |
| Plane | A small propeller plane | A display model of an F-22 on a magnet stand | Looks only |
| Joystick button | Switches the servos | Not used | A press by accident does nothing |

**The code does not need a change for the longer rods.** We worked it out: the plate still tilts by the angle the code asks for, to within 0.2 degrees. It also slides about twice as far to the side, 11 mm and not 5 mm at full tilt.

The [full 3D model](../CAD/Ayan_Full_assembly.step) shows the machine with the long rods. It shows the top ball joints as six red ones.

## Use it safely

- **230 V.** A mentor or a trained adult must wire and check this side. Use a 3 core cord with a thick outer cover, hold it with a cable gland, and connect the earth wire to the power supply. Do not use loose single wires. Cover the 230 V screws.
- **Moving parts.** The servos start by themselves. Keep hands, hair and cables away from the cranks and rods.
- **To stop it,** press the red button on the laptop page or switch off the power.
- This is a learning model. It is not for people to sit on, and it is not for pilot training.

## Make your own version

You can copy it, change it and sell it. Three things to do:

1. Keep our names and the link to this page.
2. If you change the hardware and share or sell it, share your design files under the same license.
3. Say it is your version. Do not say that we made or checked it.

## For the certification form

| Field | Answer |
|---|---|
| Project name | Vortex Stewart Platform |
| Version | 1.0 |
| Description | A tabletop Stewart platform for learning. Six servos tilt a round plate, controlled by a joystick and an ESP32. A tilt sensor sends the movement to a laptop, which shows a live 3D copy and runs two flying games. The top can be swapped, for example for a model plane or a ball maze. Most parts are 3D printed. |
| Website and documentation | https://github.com/MakersAsylumPrograms/IS_2026_W52_Cohort09_Team07 |
| Hardware license | CERN-OHL-S-2.0 |
| Software license | MIT |
| Documentation license | CC-BY-4.0 |
| Keywords | stewart platform, robotics, education, motion simulation, esp32, 3d printing |
| Built on another project | No certified project. We read about the [Arduino controlled Rotary Stewart Platform](https://www.instructables.com/Arduino-controlled-Rotary-Stewart-Platform/) for ideas |

Apply at [application.oshwa.org/apply](https://application.oshwa.org/apply).
