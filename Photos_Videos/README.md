This folder will contain all of your project prototype,failures or team progress files.

# Build journey

Photos added by Ayan.

## 1. Laying out the parts

We put the servos, ESP32, joystick, tilt sensor, screw block and breadboard on one table.

<img src="Images/Ayan_01_parts_on_the_table.jpg" height="260" alt="Parts on the table">

## 2. Numbering the servos

We taped a number on each servo, S1 to S6, so we always know which is which.

<img src="Images/Ayan_02_numbering_the_servos.jpg" height="260" alt="Numbering the servos">

## 3. Wiring the screw block

The screw block shared 5 V and ground between the six servos.

<img src="Images/Ayan_03_wiring_the_screw_block.jpg" height="260" alt="Wiring the screw block"> <img src="Images/Ayan_06_screw_block.jpg" height="260" alt="Screw block"> <img src="Images/Ayan_07_screw_block_links.jpg" height="260" alt="Screw block links">

## 4. Connecting everything

We joined the joystick and tilt sensor to the ESP32. The breadboard shares 3.3 V and ground.

<img src="Images/Ayan_04_first_full_layout.jpg" height="260" alt="First full layout"> <img src="Images/Ayan_05_breadboard.jpg" height="260" alt="Breadboard"> <img src="Images/Ayan_08_joystick_and_esp32.jpg" height="260" alt="Joystick and esp32">

## 5. Checking and fixing

The joystick readings worked. The servos moved randomly or did not move, so we checked the wires.

<img src="Images/Ayan_09_everything_connected.jpg" height="260" alt="Everything connected"> <img src="Images/Ayan_10_checking_the_wires.jpg" height="260" alt="Checking the wires">

## 6. A simpler setup

Our mentor suggested leaving out the screw block for now. The DC jack now feeds 5 V and ground straight to the breadboard.

<img src="Images/Ayan_11_new_wiring_in_a_box.jpg" height="260" alt="New wiring in a box"> <img src="Images/Ayan_12_power_jack.jpg" height="260" alt="Power jack"> <img src="Images/Ayan_13_power_on_the_breadboard.jpg" height="260" alt="Power on the breadboard">

## Next

1. Solder the circuit onto a zero PCB.
2. Print all the parts.
3. Put everything inside the printed base.

See also how the [CAD](../CAD/Ayan/Ayan_README.md#how-the-cad-changed) and the [wiring](../Electronics/Ayan/Ayan_wiring_notes.md#how-the-wiring-changed) changed.
