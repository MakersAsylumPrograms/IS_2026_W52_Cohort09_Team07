# Our build journey

**Jump to:** [Day 1, 24 December](#day-1-24-december-2026-make-it-work-on-a-table) | [Day 2, 26 December](#day-2-26-december-2026-turn-it-into-a-real-machine) | [What is next](#what-is-next)

# Day 1, 24 December 2026: Make it work on a table

**Goal:** read a joystick and move six servos.

### 1. Laying out the parts

We put the servos, ESP32, joystick, tilt sensor, screw block and breadboard on one table.

<img src="Images/Ayan_01_parts_on_the_table.jpg" height="260" alt="Parts on the table">

### 2. Numbering the servos

We taped a number on each servo, S1 to S6, so we always know which is which.

<img src="Images/Ayan_02_numbering_the_servos.jpg" height="260" alt="Numbering the servos">

### 3. Wiring the screw block

The screw block shared 5 V and ground between the six servos.

<img src="Images/Ayan_03_wiring_the_screw_block.jpg" height="260" alt="Wiring the screw block"> <img src="Images/Ayan_06_screw_block.jpg" height="260" alt="Screw block"> <img src="Images/Ayan_07_screw_block_links.jpg" height="260" alt="Screw block links">

### 4. Connecting everything

We joined the joystick and tilt sensor to the ESP32. The breadboard shares 3.3 V and ground.

<img src="Images/Ayan_04_first_full_layout.jpg" height="260" alt="First full layout"> <img src="Images/Ayan_05_breadboard.jpg" height="260" alt="Breadboard"> <img src="Images/Ayan_08_joystick_and_esp32.jpg" height="260" alt="Joystick and esp32">

### 5. Checking and fixing

The joystick readings worked. The servos moved randomly or did not move, so we checked the wires.

<img src="Images/Ayan_09_everything_connected.jpg" height="260" alt="Everything connected"> <img src="Images/Ayan_10_checking_the_wires.jpg" height="260" alt="Checking the wires">

### 6. A simpler setup

Our mentor suggested leaving out the screw block for now. The DC jack now feeds 5 V and ground straight to the breadboard.

<img src="Images/Ayan_11_new_wiring_in_a_box.jpg" height="260" alt="New wiring in a box"> <img src="Images/Ayan_12_power_jack.jpg" height="260" alt="Power jack"> <img src="Images/Ayan_13_power_on_the_breadboard.jpg" height="260" alt="Power on the breadboard">

### How day 1 ended

The joystick worked, the 3D model was done and nothing was printed. We knew the breadboard was only for testing. The next step was to solder it properly and build the body.

# Day 2, 26 December 2026: Turn it into a real machine

**Goal:** get off the breadboard, print the first parts and build the lower half.

### 1. Building the base of the motion

The six servos sit on a hexagon plate. We cut ours from clear acrylic. Then we printed three brackets, and bolted two servos to each one.

The numbers from day 1 are still on the servos, on red tape. The order matters, because the code expects S1 to S6 to go round the plate in one direction.

<img src="Images/Ayan_14_servos_on_the_acrylic_plate.jpg" height="420" alt="Six servos on the acrylic hexagon plate, seen from above">

This was the first time the project looked like the 3D model.

### 2. The horn that did not fit

Each servo turns a crank, and each crank will push a rod. The black plastic horn from the servo box has to press into the crank.

Our first crank had a slot for a standard horn. Ours has a different shape, so it did not fit.

We took a photo of the horn beside the printed crank. We already knew the size of the crank, so we could use it as a ruler and work out the size of the horn. Then we drew the slot again.

<img src="../CAD/Ayan_crank_versions.png" width="820" alt="Three versions of the crank">

**What we learned:** measure the real part before you design around it.

### 3. The ball joints had a surprise

The rods need a ball joint at each end so they can swing. We designed for a ball with a hole, held by a long bolt.

The ones we have come with their own screw, and it is shorter than 4.5 mm. It was too short to reach the nut in our crank. We changed three things:

- The raised part on the printed cranks can be cut flat, so the screw reaches the nut.
- A new crank, version 3, holds the nut higher up. It is our backup.
- The round plate has thinner lugs, with a slot that holds each nut.

<img src="Images/Ayan_15_side_view_with_ball_joints.jpg" height="420" alt="Side view of the servos with cranks and ball joints"> <img src="Images/Ayan_16_cranks_and_ball_joints.jpg" height="420" alt="Close view of two cranks with red ball joints">

The red parts are the ball joints. Each one will hold the end of a steel rod.

### 4. From breadboard to a soldered board

A breadboard is fine for a test, but wires fall out and it cannot carry the power for six servos. So we moved the circuit to a zero PCB, which is a board full of holes that you solder yourself.

The front has the ESP32, six plugs for the servos on one side, and plugs for the joystick and tilt sensor on another.

<img src="Images/Ayan_17_board_front.jpg" height="420" alt="Front of the board with the ESP32 and the plugs"> <img src="Images/Ayan_18_solder_side.jpg" height="420" alt="Back of the board with the soldered wires">

Our first solder plan used two thick lines, one for 5 V and one for ground. We changed it while building:

- **5 V** runs down the middle pin of all six servo plugs.
- **Ground** uses a separate wire from each plug to one shared line.
- **Short red wires** carry the signals from the ESP32 to the servos.
- **Thin green wires** go to the joystick and the tilt sensor.

We also used a bigger board than we planned, 9 x 15 cm and not 5 x 7 cm. So the bottom box has to change to fit it.

This is how our board is connected:

<img src="../Electronics/Ayan_board_wiring.png" width="820" alt="Wiring diagram of our circuit board">

The pin table and the checks are in [Electronics](../Electronics/README.md).

### 5. Faster code

While the hardware was being built, we wrote a faster version of the joystick code. It can turn the servos at up to 300 degrees each second. The first one was limited to 60. It has only been checked on a computer so far.

### How day 2 ended

The lower half is standing. Six servos, six cranks and six ball joints are on the plate, and the circuit is on one board. It has not moved under its own power yet.

# What is next

1. Check every joint on the board with a multimeter before any power goes in.
2. Set each servo to its middle position and put the cranks on level.
3. Make the bottom box bigger for our circuit board.
4. Cut six rods, 150 mm from ball to ball.
5. Print the round plate, the bottom box and the joystick box.
6. A mentor wires and checks the 230 V side of the power supply.
7. First movement, slow and with a small tilt.

See also how the [CAD](../CAD/README.md#how-the-cad-changed) and the [wiring](../Electronics/README.md#how-the-wiring-changed) changed.
