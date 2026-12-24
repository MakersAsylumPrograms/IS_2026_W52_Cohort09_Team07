# Design notes

By Ayan, Team 07. The geometry, maths and tests behind the code.

## 1. How it works

The ESP32 reads one joystick and moves 6 servos. Each servo turns a 25 mm crank. Each crank pushes a 150 mm rod. The 6 rods tilt the top plate. The code turns a wanted tilt into 6 servo angles. This is called inverse kinematics.

The pins and wiring are in `Electronics/Ayan/Ayan_wiring_notes.md`.

## 2. Geometry

All sizes are in mm. X points right, Y points to the back, Z points up. The origin is under the centre of the platform. Front is minus Y.

These come from the current CAD model. Put them all at the top of the code as constants, because they may change a little.

| Constant | Value |
|---|---|
| Crank length R, shaft to ball | 25 |
| Rod length L, ball to ball | 150 |
| Servo shaft height | 79 |
| Shaft offset from the middle of its pair | 19.5 |
| Distance from the centre to the crank ball plane | 86.5 |
| Platform joint height at home, H0 | 224.6 |
| Platform joint circle radius | 68 |

`B` is the servo shaft, taken in the plane of the ball joint. `e` is the flat direction the crank points at 0 degrees. `P` is the joint on the top plate, measured from the plate centre.

| Servo | B (x, y, z) | e (x, y) | P (x, y, z) |
|---|---|---|---|
| S1 front left | -19.50, -86.50, 79 | -1.000, 0.000 | -45.50, -50.53, 0 |
| S2 front right | 19.50, -86.50, 79 | 1.000, 0.000 | 45.50, -50.53, 0 |
| S3 right | 84.66, 26.36, 79 | 0.500, -0.866 | 66.51, -14.14, 0 |
| S4 back right | 65.16, 60.14, 79 | -0.500, 0.866 | 21.01, 64.67, 0 |
| S5 back left | -65.16, 60.14, 79 | 0.500, 0.866 | -21.01, 64.67, 0 |
| S6 left | -84.66, 26.36, 79 | -0.500, -0.866 | -66.51, -14.14, 0 |

Crank angle 0 is flat. A positive angle means the ball end goes up. This is the same for all 6 servos.

The power bay lifts the whole machine by 55 mm. Add 55 to a height to get it above the table. The maths does not change.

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
| Home, all zero | -0.05 | -0.05 | -0.05 | -0.05 | -0.05 | -0.05 |
| z = +10 | 23.60 | 23.60 | 23.60 | 23.60 | 23.60 | 23.60 |
| z = -10 | -23.56 | -23.56 | -23.56 | -23.56 | -23.56 | -23.56 |
| roll = 10 | -20.09 | -20.09 | -5.75 | 27.02 | 27.02 | -5.75 |
| pitch = 10 | 18.39 | -18.46 | -26.92 | -8.27 | 8.51 | 28.13 |
| yaw = 10 | -3.12 | 6.18 | -3.12 | 6.18 | -3.12 | 6.18 |
| x = 10 | 0.58 | 0.90 | -4.06 | -4.22 | 5.79 | 5.61 |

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
| D-01 Base drum | 1 | 200 x 200 x 37 | Holds the terminal block, servo board and ESP32 |
| D-02 Deck | 1 | 200 x 200 x 4 | Closes the base and carries the servos. S1 to S6 are marked on it |
| D-03 Servo pair bracket | 3 | 124 x 31.5 x 49 | Each holds two servos |
| D-04 Crank arm | 6 | 41.5 x 21 x 9.5 | 25 mm from shaft to ball |
| D-05 Top platform | 1 | 150 x 150 x 18.5 | The moving plate |
| D-06 Plane mount | 1 | 131.3 x 112 x 45 | Holds the plane |
| D-07 Maze tray | 1 | 131.3 x 116 x 15.2 | Holds the maze and ball |
| D-08a Plane body | 1 | 148 x 62 x 41 | Model plane |
| D-08b Plane wing | 1 | 172 x 36 x 6.8 | Model plane |
| D-08c Propeller | 1 | 48 x 15.6 x 6.5 | Model plane |
| D-09a Controller body | 1 | 88 x 60 x 26 | Holds the joystick |
| D-09b Controller lid | 1 | 88 x 60 x 5 | Closes the controller |
| D-10 Foot | 4 | 26 x 26 x 8.8 | Stops sliding. TPU, or PLA with grippy tape |
| D-11 Power bay | 1 | 200 x 200 x 55 | Holds the power supply. PETG |
| D-12 Power bay lid | 1 | 192.6 x 192.6 x 12.5 | Closes the 230 V box. PETG |

Total is about 632 g of PLA, 352 g of PETG and 11 g of TPU, plus supports. Every part fits a 256 mm bed.
