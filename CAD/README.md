# CAD

By Ayan.

<img src="Ayan_model.png" height="560" alt="The full model"> <img src="Ayan_inside_the_box.png" height="360" alt="Inside the bottom box">

## Which file do I need?

| I want to | Open this |
|---|---|
| Look at the whole machine | `Ayan_Full_assembly.step`, opens in Shapr3D too |
| Change the design | `Ayan_Stewart_Platform.FCStd` in FreeCAD |
| Open one part in Shapr3D or another CAD app | `STEP` |
| Print one part | `3MF`, or `STL` for the same shapes |
| Cut the hexagon plate from acrylic | `Laser_cut/Ayan_Hexagon_plate_acrylic.dxf` |
| Check the hexagon plate on paper first | `Laser_cut/Ayan_Hexagon_plate_paper.pdf`, printed at 100% |

The number after x in a file name is how many you need. PLA, PETG or TPU at the end is the plastic.

## Printed so far

| Part | Status |
|---|---|
| Servo brackets, 3 | Printed |
| Cranks, 6 | Printed |
| Hexagon plate | Cut from acrylic, so it does not need printing |
| Round plate | Printed. We drilled the holes in its lugs by hand |
| Model plane | Printed, and on the platform |
| Bottom box | Printed in red |
| Joystick box and lid | Printed |

The supply clamp, mains cover, feet and labels are in the files too.

The plane and the maze are extra. The platform works without them.

## The new plane

<img src="Ayan_F22_model.png" width="640" alt="The model plane from four sides">

New on day 3. A display model of an F-22, with a stand that holds four magnets. It is a solid model with no moving parts and no weapons. It prints on two plates, `Ayan_F22_plate_1` and `Ayan_F22_plate_2`.

## The new bottom box

<img src="Ayan_bottom_box_guide.png" width="480" alt="Where to cut the board, and where everything sits in the box">

Also from day 3. The outside is the same size, but the inside now fits our circuit board after the empty part is cut off.

**Measure before you print.** We took these sizes from photos. The board should be 90 mm wide and 72 mm long after the cut. Ours is printed and in use.

## How the crank changed

![Three versions of the crank](Ayan_crank_versions.png)

| Version | What changed | Why |
|---|---|---|
| 1 | Slot for a standard servo horn | First design |
| 2 | Bigger slot, measured from a photo of our horn | The real horn did not fit version 1 |
| 3 | The nut sits higher up | The screw on our ball joints is under 4.5 mm |

The full model shows version 2 with its raised part cut flat, because those are the cranks we printed. The FreeCAD file has version 3.

## Before you use these files

- `Ayan_Full_assembly.step` shows the machine as we built it, with the long rods. The bought parts in it are simple shapes that we drew.
- The FreeCAD file has our printed parts. The plane and the maze are STEP files.
- The maze file is from version 4. Its magnets still go in during a print pause at 6.6 mm.
- A mentor must wire and check the 230 V side. The mains cover is meant to keep fingers away from those screws.
- Ask a mentor to check a part before you rely on it.

## How the CAD changed

The older full models are in `Old_versions`. They open in Shapr3D. Version 5 is from day 2, 26 December 2026. On day 3 we changed its bottom box and its plane. The old ones are in `Old_versions/v5_parts`.

### Version 1: flat base

![Version 1](Old_versions/Ayan_v1_layout.png)

A flat 280 mm base with six servo brackets and a box in the middle. The base was too big for a 256 mm printer bed.

### Version 2: round base

<img src="Old_versions/Ayan_v2_model.png" width="480" alt="Version 2">

A 200 mm round base with the electronics inside. Three brackets hold two servos each. The 5 V adapter sat outside.

### Version 3: power bay

<img src="Old_versions/Ayan_v3_model.png" width="480" alt="Version 3">

We added a closed box under the base for the LRS-50-5 power supply.

### Version 4: new plane

<img src="Old_versions/Ayan_v4_model.png" width="480" alt="Version 4">

The plane got a cabin, windows and curved wings. The power supply still had its own box under the base, so the machine was tall. Its separate parts are in `Old_versions/v4_parts`.

### Version 5: one box, made for the real parts

<img src="Old_versions/Ayan_v5_model.png" width="480" alt="Version 5">

- The power supply and the circuit board now share one hexagon box, so there is no second box.
- The hexagon plate is flat, so it can be cut from acrylic.
- The USB port and the joystick cable come out at the front.
- The magnet holes are open from below. We no longer pause a print to add magnets.
- The labels are a separate print.
- The ball joints use their own short screws.
- The model is parametric. Change a size in FreeCAD and the parts follow.

### Version 1.0: the finished machine

<img src="Ayan_model.png" height="480" alt="Version 1.0">

The current version, from 28 December 2026.

- The bottom box fits our real circuit board.
- The rods are the full 300 mm.
- The plane is a display model of an F-22 on a magnet stand.

License: CERN-OHL-S-2.0.
