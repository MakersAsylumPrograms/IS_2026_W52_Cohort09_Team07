# CAD

By Ayan.

![The full model](Ayan_model.png)

| Folder or file | Use |
|---|---|
| `STEP` | Edit these in Shapr3D or any CAD app |
| `STL` | Slice these one by one. The number after x is how many to print |
| `3MF` | Ready made print plates for a 256 mm bed |
| `Ayan_Full_assembly.step` | Everything together |

Plates 1 to 5 are PLA. Plates 6 and 7 are the power bay in PETG. Plate 8 is the feet in TPU.

Pause the print to add magnets. Pause at 4.4 mm for the top platform. Pause at 6.6 mm for the plane mount and the maze.

## Power bay

![Power bay from above](Ayan_power_bay.png)

The LRS-50-5 power supply sits in a closed box under the base. A wall keeps 230 V apart from 5 V.

**A mentor must wire and check the 230 V side.** Measure the mains inlet and the supply before printing this part.

Nothing here has been printed yet. The fit has only been checked on the computer.

## How the CAD changed

The older full models are in `Old_versions`. They open in Shapr3D.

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

<img src="Ayan_model.png" width="480" alt="Version 4">

The current version. The plane now has a cabin, windows and curved wings.
