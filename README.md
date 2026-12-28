# MAKER'S ASYLUM INNOVATION SCHOOL
## 2026 Week 52 Cohort 09 Team 07
## Stewart Platform

**[Project wiki](https://github.com/MakersAsylumPrograms/IS_2026_W52_Cohort09_Team07/wiki)** | **[Full build story](Photos_Videos/README.md)** | **[Simulator](Simulator/README.md)** | **[Wiring](Electronics/README.md)** | **[CAD](CAD/README.md)** | **[Open source](Documentation/Open_source_hardware.md)**

### Problem Statement

How can we develop one small, six-degree-of-freedom platform that maintains stability during movement while supporting multiple engineering applications?

### Project Description (How It Works)

A rotary Stewart platform that uses 6 servo motors to control the platform, driven from a joystick controller. Different payloads can be attached on top, such as a maze or a model plane.

<img src="Photos_Videos/Images/Ayan_24_finished_platform.jpg" height="480" alt="Our finished platform with its red box, joystick and model plane"> <img src="CAD/Ayan_model.png" height="480" alt="3D model of the same machine">

Version 1.0, 28 December 2026. This is open source hardware. You can build it, change it and sell it. [How it is open](Documentation/Open_source_hardware.md)

## Our story

### November 2026: Make a plan

Before we touched any parts, we drew two charts and wrote a priced parts list. The charts show what connects to what, and what happens when you move the stick.

The build proved some of it wrong, so we corrected both charts and the list. The first versions are still here, so you can see what changed.

| First plan | What we built |
|---|---|
| <img src="Electronics/Old_versions/Team07_HW_first.png" alt="Our first hardware chart"> | <img src="Electronics/Diagrams/Team07_HW.png" alt="The corrected hardware chart"> |

**[See what changed and why](Photos_Videos/README.md#november-2026-make-a-plan)**

### Day 1, 24 December 2026: Make it work on a table

We started with a pile of parts and one question. Can a joystick move six servos?

We numbered the servos, wired everything on a breadboard and got the joystick readings on the laptop. Then the servos started moving on their own, or did not move at all. We traced the wires, found missing links in the screw block, and moved the 5 V power onto the breadboard instead.

By the end of the day we had working joystick readings, a messy box of wires and a full 3D model. Nothing was printed yet.

<img src="Photos_Videos/Images/Ayan_02_numbering_the_servos.jpg" height="260" alt="Numbering the servos"> <img src="Photos_Videos/Images/Ayan_08_joystick_and_esp32.jpg" height="260" alt="Joystick and ESP32 wired up"> <img src="Photos_Videos/Images/Ayan_11_new_wiring_in_a_box.jpg" height="260" alt="The wiring in a box at the end of day 1">

### Day 2, 26 December 2026: Turn it into a real machine

Day 2 was about getting off the breadboard and off the screen.

**The body came together.** We cut the hexagon plate from clear acrylic, printed the three servo brackets, and bolted two servos to each one. For the first time it looked like a Stewart platform.

**Then the real parts disagreed with the model.** The servo horn did not fit the crank we had designed. We took a photo of the horn next to the crank, measured it from the photo, and drew the crank again. Later we found that our ball joints have their own short screw, not a hole for a bolt. That changed the crank and the round plate too.

**The wiring became one board.** We soldered the ESP32 pins, six servo plugs, the joystick plug and the sensor plug onto a zero PCB. Every ground has its own wire to one shared ground line.

<img src="Photos_Videos/Images/Ayan_14_servos_on_the_acrylic_plate.jpg" height="300" alt="Six servos on the acrylic hexagon plate"> <img src="Photos_Videos/Images/Ayan_16_cranks_and_ball_joints.jpg" height="300" alt="Two cranks with red ball joints"> <img src="Photos_Videos/Images/Ayan_18_solder_side.jpg" height="300" alt="The soldered side of the board">

### Day 3, 27 December 2026: Make it move

**The top half went on.** We drilled the round plate, fitted six steel rods and put the tilt sensor under the middle.

**The first try went wrong.** Every servo jumped in a different direction, because the cranks were fitted before the servos were centred. We centred all six, put the cranks back on level and tried again. This time the plate followed the joystick.

**Then we gave it something to fly.** The laptop now shows a live 3D copy of the platform, using the tilt sensor. The same page has a jet game with rings, bridges and tunnels, and an A380 flight simulator with its own airport. The joystick flies them and the platform moves too.

<img src="Photos_Videos/Videos/Ayan_joystick_moves_the_platform.gif" height="300" alt="The plate tilting as the joystick moves"> <img src="Photos_Videos/Images/Ayan_22_plane_on_the_platform.jpg" height="300" alt="The model plane on the platform">

<img src="Photos_Videos/Images/Ayan_20_live_view_copies_the_platform.jpg" width="410" alt="The platform beside its live copy"> <img src="Simulator/Images/Ayan_game_bridge.jpg" width="410" alt="The jet game, flying under a bridge">

### Day 4, 28 December 2026: Finish it

**Everything has a home now.** The power supply and the circuit board sit inside a red printed box, under the clear plate with the servos. The joystick has its own box.

We also checked our files against the real machine, and corrected the 3D model, the parts list and the notes.

<img src="Photos_Videos/Images/Ayan_25_finished_platform_front.jpg" height="380" alt="The finished platform from the front"> <img src="Photos_Videos/Images/Ayan_26_joystick_box.jpg" height="380" alt="The joystick box from above">

**[Read the full story, with every photo](Photos_Videos/README.md)**

## Where we are now

On the morning of 28 December 2026.

| Part | Status |
|---|---|
| Hexagon plate, brackets, cranks and servos | Done |
| Rods and round plate | Done |
| Circuit board | Soldered and running the platform |
| Joystick control | Works. We still have to check the last change to the servo directions |
| Live view with the tilt sensor | Works |
| Jet game | Works with the joystick |
| A380 simulator | Works on a computer. Next we check the platform with it |
| Model plane | Printed, on top of the platform |
| Bottom box | Printed, with the power supply and circuit board inside |

## Find things

| I want to see | Open this |
|---|---|
| Our project wiki, with a page for each day | [Wiki](https://github.com/MakersAsylumPrograms/IS_2026_W52_Cohort09_Team07/wiki) |
| The full build story, photos and videos | [Photos_Videos](Photos_Videos) |
| The 3D model, print files and laser file | [CAD](CAD) |
| The wiring and how we soldered it | [Electronics](Electronics) |
| The live view, the jet game and the A380 | [Simulator](Simulator) |
| The code | [Code](Code) |
| The parts list | [BOM.csv](Documentation/BOM.csv) |
| How to put it together, and the maths | [Documentation](Documentation) |
| What is open, and what is ours | [Open source hardware](Documentation/Open_source_hardware.md) |

## License

Everything we made is open, and nothing stops you from selling it. [What each license covers](LICENSE.md).

<a href="LICENSE.md"><img src="Licenses_facts.svg" width="400" alt="Open Source Licenses Facts"/></a>

#### Hardware
CERN Open Hardware License Version 2 - Strongly Reciprocal ([CERN-OHL-S-2.0](LICENSES/CERN-OHL-S-2.0.txt)).

#### Software
[MIT license](LICENSES/MIT.txt).

#### Documentation:
<a rel="license" href="http://creativecommons.org/licenses/by/4.0/"><img alt="Creative Commons License" style="border-width:0" src="https://i.creativecommons.org/l/by/4.0/88x31.png" /></a><br />This work is licensed under a <a rel="license" href="http://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International License</a>.

---

## 📬 Contact/Team

* [Maker's Asylum](https://github.com/MakersAsylumIndia)
* [Anool](https://github.com/Anool)
* [Ayan Prakash](https://github.com/Ayanprakash35)
* [Guri Sagar](https://github.com/GrowlGlabs)
* [Ishaan Mathur](https://github.com/bloodshed1064)
* [Vivaan Khatri](https://github.com/VivaanKhatri)
