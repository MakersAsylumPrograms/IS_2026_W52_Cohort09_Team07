# Our build journey

**Jump to:** [November plan](#november-2026-make-a-plan) | [Day 1, 24 December](#day-1-24-december-2026-make-it-work-on-a-table) | [Day 2, 26 December](#day-2-26-december-2026-turn-it-into-a-real-machine) | [Day 3, 27 December](#day-3-27-december-2026-make-it-move) | [Day 4, 28 December](#day-4-28-december-2026-finish-it) | [What is next](#what-is-next)

# November 2026: Make a plan

**Goal:** know what connects to what, and what to buy, before we start.

We drew two charts and wrote a parts list. Here is each first chart next to its corrected version.

### What connects to what

| First plan | What we built |
|---|---|
| <img src="../Electronics/Old_versions/Team07_HW_first.png" alt="First hardware chart"> | <img src="../Electronics/Diagrams/Team07_HW.png" alt="Corrected hardware chart"> |

### What happens when you move the stick

| First plan | What we built |
|---|---|
| <img src="../Electronics/Old_versions/Team07_Flow_first.png" alt="First flow chart"> | <img src="../Electronics/Diagrams/Team07_Flow.png" alt="Corrected flow chart"> |

### What we got wrong

| Our November plan | What we built | Why it changed |
|---|---|---|
| The power supply feeds the ESP32, and the ESP32 feeds the servos | The supply feeds only the servos. The laptop powers the ESP32 | Six servos need more power than the ESP32 can pass on |
| A power switch and a reset button | The wall plug, and a red button on the laptop page | Two fewer parts to wire |
| A ready made power board | One circuit board that we soldered | The screw block had missing links and loose wires |
| Six servo brackets on a 280 mm base | Three brackets on a hexagon plate | The base was too big for the printer |
| The tilt goes back to the ESP32 to correct the platform | The tilt goes to the live view on the laptop | It lets us see the asked tilt next to the real tilt |

### The parts list

The first list had 37 rows and came to ₹6,971. Some of those parts never went into the machine, and we needed others that we had not planned for.

- [The list from November](../Documentation/Old_versions/BOM_november.csv)
- [The corrected list](../Documentation/BOM.csv)
- [Every change, and why](../Documentation/Ayan_BOM_changes.csv)

**What we learned:** a plan is a first guess. Update it when the real parts disagree.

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

# Day 3, 27 December 2026: Make it move

**Goal:** finish the top half, make the platform follow the joystick, and give it something to fly.

### 1. Drilling the round plate

The round plate came off the printer with six lugs, one for each rod. We opened up the holes in the lugs with a hand drill so the ball joint screws could go in.

<img src="Images/Ayan_19_drilling_the_round_plate.jpg" height="420" alt="Drilling a lug on the round plate">

[Watch the drilling](Videos/Ayan_drilling_the_round_plate.mp4)

Then the six steel rods went on, with a ball joint at each end. The tilt sensor went under the middle of the plate.

### 2. The first try went wrong

We plugged everything in and pressed the button. Every servo jumped in a different direction.

The code was fine. The cranks had been fitted without knowing where the middle of each servo was. So we fixed it in this order:

1. Upload a small code that only puts all six servos in the middle and holds them there.
2. Take the cranks off and put them back on level.
3. Go back to the joystick code.

**What we learned:** centre the servos first, then fit the cranks.

### 3. It moves

After that the plate followed the stick.

<img src="Videos/Ayan_joystick_moves_the_platform.gif" height="420" alt="The plate tilting as the joystick moves">

[Watch the full video](Videos/Ayan_joystick_moves_the_platform.mp4)

It worked, but it did not feel good yet. We changed three things:

| Problem | What we changed |
|---|---|
| It hardly moved | We started small on purpose. Then we worked out the real limits from the CAD and raised the tilt to 15° to the sides and 14° front and back |
| The movement was choppy | The servo library could only move in steps of nearly 2°. We now control the servo signal directly, in much finer steps |
| The start circle stopped halfway | The tilt faded in and out during the circle. Now it does one full circle |

### 4. A live copy on the laptop

We wanted to see what the platform was doing in numbers. So we made a page that shows a 3D copy of our CAD model. The copy moves with the readings from the tilt sensor.

<img src="Videos/Ayan_live_view_copies_the_platform.gif" width="640" alt="The real platform and its copy on the laptop moving together">

[Watch the full video](Videos/Ayan_live_view_copies_the_platform.mp4)

The page shows the tilt we asked for next to the tilt we really got. In this video they were usually about 2.9° apart, and the plate followed 0.04 seconds later.

<img src="Images/Ayan_20_live_view_copies_the_platform.jpg" width="820" alt="The platform beside the live view">

### 5. A game to fly

A joystick and a tilting platform felt like a cockpit, so we built a game into the same page. You fly a jet through rings, under bridges and through tunnels in the mountains. The platform tilts with you.

<img src="../Simulator/Images/Ayan_game_bridge.jpg" width="410" alt="Flying under a red bridge"> <img src="../Simulator/Images/Ayan_game_tunnel.jpg" width="410" alt="Flying into a tunnel">

<img src="Images/Ayan_21_round_plate_and_the_game.jpg" height="420" alt="The platform beside the game menu">

Playing it showed us some problems:

- Pressing the stick paused the game and switched the servos off. Now the press does nothing at all.
- The first version had enemies to shoot, on the same button. We took them out and kept it about flying.
- The servos jumped straight to the end. Now they glide there, and we tuned that until it felt quick again.

### 6. An airliner too

Next we added a calmer simulator. It has an airport, a runway and an Airbus A380 in our own Vortex colours. You can take off, fly a round trip and land. The platform is meant to copy the tilt of the plane.

<img src="../Simulator/Images/Ayan_A380_take_off.jpg" width="410" alt="Rolling down the runway"> <img src="../Simulator/Images/Ayan_A380_pilot_seat.jpg" width="410" alt="Coming in to land, from the pilot seat">

More pictures, and how to run it, are in [Simulator](../Simulator/README.md).

### 7. The plane goes on top

We swapped the old propeller plane for a detailed model jet and printed it. For now it is held on with red tape.

<img src="Images/Ayan_22_plane_on_the_platform.jpg" height="420" alt="The model plane on the platform"> <img src="Images/Ayan_23_plane_from_behind.jpg" height="420" alt="The plane on the platform, in front of the game">

### 8. A new bottom box

Our soldered board is bigger than the one in the first design. We redrew the inside of the bottom box to fit it and kept the outside the same. The files are ready in [CAD](../CAD/README.md#the-new-bottom-box). It is not printed yet.

### How day 3 ended

The platform moves, follows the joystick, and has a live copy and two simulators. It also has a plane on top.

One thing was still open. The platform leaned the opposite way to the stick, so we turned the direction of all six servos round in the code. We still have to check that on the real machine.

# Day 4, 28 December 2026: Finish it

**Goal:** put everything in its box and get it ready to show.

### 1. The finished machine

The power supply and the circuit board are inside the red box. The clear acrylic plate is the lid, so you can see the wiring. The six servos stand on top of it.

<img src="Images/Ayan_24_finished_platform.jpg" height="560" alt="The finished platform with its red box, joystick and model plane"> <img src="Images/Ayan_25_finished_platform_front.jpg" height="560" alt="The finished platform from the front">

### 2. The joystick box

The joystick has its own printed box, so you can hold it in one hand.

<img src="Images/Ayan_26_joystick_box.jpg" height="480" alt="The joystick box from above">

### 3. Checking the files against the real machine

Other people should be able to build this from our files. So we compared the files with these photos, and found things that did not match.

- **The rods.** The design said 150 mm from ball to ball. We used the full 300 mm rods, so ours are about 320 mm. We worked out that the tilt stays the same. The plate only sits higher and slides a bit further.
- **The ball joints.** Four of the top ones are a different type, held by longer bolts.
- **The full 3D model.** It still had the old box and the old plane. Now it matches the photos.

<img src="../CAD/Ayan_model.png" height="560" alt="The 3D model as it is now"> <img src="../CAD/Ayan_inside_the_box.png" height="360" alt="Where everything sits inside the red box">

The full list is in [Open source hardware](../Documentation/Open_source_hardware.md#the-machine-we-built).

# What is next

1. Check that the plate leans the right way, with the stick and with the A380.
2. A mentor checks the 230 V side and its cord.
3. Try the maze on top.
4. Compare the asked tilt and the real tilt over a longer run.

See also how the [CAD](../CAD/README.md#how-the-cad-changed) and the [wiring](../Electronics/README.md#how-the-wiring-changed) changed.
