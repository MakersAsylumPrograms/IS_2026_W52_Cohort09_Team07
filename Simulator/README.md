# Live view and flight simulator

One page that runs on the laptop. It shows what the real platform is doing, and it has two things to fly with the same joystick.

<img src="../Photos_Videos/Images/Ayan_20_live_view_copies_the_platform.jpg" width="820" alt="The real platform next to its live copy on the laptop">

## Start it

1. Upload [`Code/Ayan_Joystick_Live`](../Code/Ayan_Joystick_Live) to the ESP32.
2. Close the Serial Monitor in Arduino IDE. Only one program can use the USB port.
3. Download [`Ayan_Live_View.html`](Ayan_Live_View.html) and open it in Chrome or Edge.
4. Press **Connect to ESP32** and pick the port.
5. Let go of the stick for a moment, so the page can learn where level is.

No ESP32? Both simulators also work with the arrow keys.

**To stop the servos,** press the red **Stop servos** button or switch off the power. Pressing the stick does nothing.

## 1. The live view

The tilt sensor sits under the round plate. The page puts its readings on a 3D copy of our CAD model.

| On the page | What it means |
|---|---|
| Orange plate | The real tilt, from the sensor |
| Blue outline | The tilt the code asked for |
| Two charts | Asked and real tilt over the last seconds |
| Cranks | The angle of each servo arm |
| Save data | Saves the readings as a table, to open in Excel |

While we filmed it, the page showed a usual difference of 2.9° and a delay of 0.04 s. That is one reading, not a full test.

The page works out which way round the sensor is by comparing the two tilts. So it cannot tell if the whole platform leans the wrong way. You have to check that by looking.

## 2. Fly the jet

Fly through the rings to finish a level. The way goes under bridges, through rock arches and into tunnels.

<img src="Images/Ayan_game_bridge.jpg" width="410" alt="Flying under a red bridge"> <img src="Images/Ayan_game_tunnel.jpg" width="410" alt="Flying into a tunnel">
<img src="Images/Ayan_game_arch.jpg" width="410" alt="Flying through a rock arch"> <img src="Images/Ayan_game_viaduct.jpg" width="410" alt="Flying under a stone bridge">

- There are 5 levels, First flight, Under the arches, Through the mountain, Bridge run and Everything at once. After those there are endless ones.
- Each level gives up to 3 stars.
- The platform tilts with the stick. It also gives a small kick at each ring and shakes in a crash.
- If the jet goes the wrong way for your stick, use the two swap boxes in the menu.

## 3. Fly the A380

A calmer simulator with an airport, a runway and a big plane.

<img src="Images/Ayan_A380_take_off.jpg" width="410" alt="Rolling down the runway"> <img src="Images/Ayan_A380_window_seat.jpg" width="410" alt="View of the wing from a window seat">
<img src="Images/Ayan_A380_pilot_seat.jpg" width="410" alt="Coming in to land, from the pilot seat"> <img src="Images/Ayan_A380_landing.jpg" width="410" alt="Touching down, seen from the tower">

- Choose a full flight of about 8 minutes, only the landing, or free flight.
- Press C to change between 5 views.
- You steer. A co-pilot looks after the engines, flaps, wheels and brakes. You can turn this off.
- Landings get a score. A softer touch down gives more points.
- The platform copies the tilt of the plane.

It is made to feel real, but it is a game and not for training. The airline, Vortex, is our own.

## Change it

The code is in `Source`. You need [Node.js](https://nodejs.org).

```
cd Simulator/Source
npm install
npm run build
```

This makes `Ayan_Live_View.html` again. The 3D drawing uses [three.js](https://threejs.org), which has an [MIT license](../LICENSES/three.js-MIT.txt).

## What has been tested

- **On the real machine:** the live view and the jet game, with our joystick.
- **On a computer only:** the A380 with the platform copying it, and the newest version of the code.

License: MIT.
