# Design notes

The geometry, maths and tests behind the code.

## 1. How it works

The ESP32 reads one joystick and moves 6 servos. Each servo turns a 25 mm crank. Each crank pushes a 150 mm rod. The 6 rods tilt the top plate. The code turns a wanted tilt into 6 servo angles. This is called inverse kinematics.

The pins and wiring are in `Electronics/README.md`.

## 2. Geometry

All sizes are in mm. X points right, Y points to the back, Z points up. The origin is at the centre of the platform, at the height of the servo shafts. Front is minus Y.

These are the numbers the code uses. They come from version 5 of the CAD, from day 2. Heights are measured from the servo shafts.

**The machine we built has longer rods,** about 320 mm from ball to ball. Then the platform joints sit about 317.7 mm above the shafts at home. The code still uses 150 mm. We solved the real position of the plate for both lengths:

| The code asks for | Tilt with 150 mm rods | Tilt with 320 mm rods | Slide with 320 mm rods |
|---|---|---|---|
| Roll 14 | 14.0 | 14.1 | 1.9 mm |
| Pitch 15 | 15.0 | 15.0 | 11.0 mm |
| Roll 8 | 8.0 | 8.0 | 0.6 mm |

So the tilt stays the same and only the slide grows. To place the plate exactly, set `ROD` to 320 and `HOME_RISE` to 317.7 in the code, after you measure your own rods.

| Constant | Value |
|---|---|
| Crank length R, shaft to ball | 25 |
| Rod length L, ball to ball | 150 |
| Shaft offset from the middle of its pair | 19.5 |
| Distance from the centre to the crank ball plane | 88.5 |
| Platform joints above the shafts at home, H0 | 145.1 |
| Platform joint circle radius | 68 |

`B` is the servo shaft, taken in the plane of the ball joint. `e` is the flat direction the crank points at 0 degrees. `P` is the joint on the top plate, measured from the plate centre.

| Servo | B (x, y, z) | e (x, y) | P (x, y, z) |
|---|---|---|---|
| S1 front left | -19.50, -88.50, 0 | -1.000, 0.000 | -45.50, -50.53, 0 |
| S2 front right | 19.50, -88.50, 0 | 1.000, 0.000 | 45.50, -50.53, 0 |
| S3 right | 86.39, 27.36, 0 | 0.500, -0.866 | 66.51, -14.14, 0 |
| S4 back right | 66.89, 61.14, 0 | -0.500, 0.866 | 21.01, 64.67, 0 |
| S5 back left | -66.89, 61.14, 0 | 0.500, 0.866 | -21.01, 64.67, 0 |
| S6 left | -86.39, 27.36, 0 | -0.500, -0.866 | -66.51, -14.14, 0 |

Crank angle 0 is flat. A positive angle means the ball end goes up. This is the same for all 6 servos.

The short ball screws move the balls a few mm in or out. In our check, 4 mm changed the tilt by less than 1 degree, so the code keeps these numbers.

The day 1 code has the older sizes, 86.5 and 145.6. The difference in crank angle is very small.

## 3. The maths

Inputs are x, y, z in mm (moves from home) and roll, pitch, yaw in degrees. Roll turns about X, pitch about Y, yaw about Z. Use the right hand rule. The rotation matrix is `M = Rz(yaw) * Ry(pitch) * Rx(roll)`.

For each servo:

```
q = M * P + (x, y, H0 + z)
d = q - B
a = 2 * R * (d.x * e.x + d.y * e.y)
b = 2 * R * d.z
c = |d|^2 + R^2 - L^2
n = sqrt(a*a + b*b)
if |c| > n: this pose cannot be reached, keep the last good pose
angle = atan2(b, a) - acos(c / n)
```

Use the minus sign as shown. The plus sign gives the wrong crank position.

### Test values

Check the function against these before it moves any servo. Angles are in degrees and should match within 0.05.

| Pose | S1 | S2 | S3 | S4 | S5 | S6 |
|---|---|---|---|---|---|---|
| Home, all zero | -0.03 | -0.03 | -0.03 | -0.03 | -0.03 | -0.03 |
| z = +10 | 23.62 | 23.62 | 23.62 | 23.62 | 23.62 | 23.62 |
| z = -10 | -23.54 | -23.54 | -23.54 | -23.54 | -23.54 | -23.54 |
| roll = 10 | -20.04 | -20.04 | -5.73 | 27.06 | 27.06 | -5.73 |
| pitch = 10 | 18.41 | -18.44 | -26.87 | -8.24 | 8.54 | 28.18 |
| yaw = 10 | -3.34 | 6.51 | -3.34 | 6.51 | -3.34 | 6.51 |
| x = 10 | 0.60 | 0.92 | -4.32 | -4.49 | 6.12 | 5.93 |

## 4. From crank angle to servo pulse

```
pulse = 1500 + TRIM[i] + DIR[i] * angle * US_PER_DEG
```

- `US_PER_DEG` starts at 11.1. That assumes 500 to 2500 us for 180 degrees. Check it on a real servo.
- `DIR` is +1 or -1. The two servos in each pair face the same way but their cranks point opposite ways, so they need opposite signs. Start with `{+1, -1, +1, -1, +1, -1}`. If a crank goes down when it should go up, flip that servo.
- `TRIM` starts at 0 for all. It fixes small errors because the horn teeth never line up perfectly.
- Clamp every pulse to 1000 to 2000 us. Do this last, right before writing.

## 5. Joystick

- `analogRead` gives 0 to 4095. At startup, average about 50 readings to find the real centre. Do not assume 2048.
- Ignore small movements near the centre, about 5 percent.
- Smooth the readings with a simple low pass filter.
- Stick left and right controls pitch. Right makes the right side go down, which is positive pitch.
- Stick forward and back controls roll. Forward makes the front go down, which is positive roll.
- Turn the stick into a circle, not a square, so the diagonal is not a bigger tilt.
- Largest tilt starts at 3 degrees. Type `l` to change it to 5 or 8. Keep x, y, z and yaw at 0 in version 1.

At 8 degrees the biggest crank angle is about 23 degrees. The CAD joints allow 45 degrees.

Press the stick button to start. Press again to go home and switch off.

## 6. Safety rules in the code

These matter because six moving servos can ask for up to 5.4 A, and stuck ones for much more.

1. Start disarmed. Send no servo pulses at boot.
2. When armed, attach the servos one at a time, 300 ms apart, at the home angle.
3. Limit the speed to 60 degrees per second at the crank to begin with.
4. Limit each crank to plus or minus 35 degrees.
   If the joystick has no centre reading at start up, refuse to run.
5. If the maths fails or gives NaN, hold the last good pose.
6. Serial command `x` must detach all servos at once, at any time.

## 7. Commands

| Command | What it does |
|---|---|
| `t` | Run the maths test table and print pass or fail. Moves nothing |
| `j` | Print joystick values. Moves nothing |
| `i` | Print tilt sensor roll and pitch. Moves nothing |
| `1` to `6` | Move only that servo slowly between -15 and +15 degrees |
| `h` | All servos to home |
| `l` | Change the largest tilt: 3, 5 or 8 degrees |
| `c` | Calibrate. `1` to `6` pick a servo, `+` and `-` nudge it, `f` flips it, `s` saves |
| `d` | Demo. A slow circle, up to 5 degrees and never past the limit |
| `r` | Run from the joystick |
| `x` | Stop. Detach everything |

Trims and directions are saved in flash, so they survive a restart.

## 8. Order to test

1. Laptop only, no adapter. Run `t`, then `j`, then `i`.
2. Plug in the adapter with one servo and no crank. Run `1`.
3. Test each servo alone.
4. Connect all 6 with no rods. Run `h`, then `d`.
5. Fit the cranks while the servos hold home, as flat as possible. Then run `c`.
6. Fit the rods and top plate. Stay at the 3 degree limit first, then raise it to 5 and 8.

## 9. Printed parts

Sizes are in mm.

| Part | Print | Size (x, y, z) | Job |
|---|---|---|---|
| D-01 Bottom box | 1 | 221.7 x 192 x 50 | Holds the power supply and circuit board. PETG |
| D-02 Hexagon plate | 1 | 221.7 x 192 x 4 | Carries the servos. Ours is cut from acrylic |
| D-03 Servo bracket | 3 | 124 x 31.5 x 49 | Each holds two servos |
| D-04 Crank, version 2 | 6 | 43 x 21 x 11.5 | 25 mm from shaft to ball |
| D-04 Crank, version 3 | 6 | 43 x 21 x 11 | Backup for the short ball screw |
| D-05 Round plate | 1 | 150 x 150 x 18.5 | The moving plate |
| Plane stand | 1 | 131.3 x 112 x 45 | Holds the plane, with 4 magnets |
| D-07 Maze tray | 1 | 131.3 x 116 x 15.2 | Holds the maze and ball |
| Display plane, lower part | 1 | 35.4 x 162.4 x 11 | F-22 display model |
| Display plane, upper part | 1 | 123.2 x 171.4 x 30.5 | F-22 display model |
| D-09a Joystick box | 1 | 88 x 60 x 26 | Holds the joystick |
| D-09b Joystick box lid | 1 | 88 x 60 x 5 | Closes the joystick box |
| D-10 Foot | 4 | 26 x 26 x 8.8 | Stops sliding. TPU |
| D-11 Mains cover | 1 | 64.7 x 65.5 x 8.5 | Goes over the 230 V screws. PETG |
| D-12 Supply clamp | 1 | 20 x 12 x 3 | Holds the power supply down. PETG |
| L-01 Labels | 1 set | 107 x 44 x 1.8 | Glue on |

Every part fits a 256 mm bed.
