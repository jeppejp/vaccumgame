# Gameplay rules

This is the specification for the simulation. If the code and this document disagree, one of them is a bug.

## Core loop

1. Pick a contract and study the room.
2. Write or change your program.
3. Run it, watch, and scrub back to where it went wrong.
4. Repeat until the client is satisfied.
5. Unlock new hardware or sensors, sometimes new firmware, and take on a harder home.

## The room

A room is a rectangular grid seen from above. Each tile has:

- **A floor type**: hard floor, carpet or dock.
- **A dirt level** from 0 (clean) to 3.
- **Possibly an obstacle**: a wall, furniture or a pet.

Coordinates start at `(0, 0)` in the top-left corner. `x` grows to the right and `y` grows downward. The space outside the grid counts as wall.

The robot occupies one tile and faces north, east, south or west. It starts on the dock, and there is one dock per layout.

## Actions

Each action takes one tick. Battery costs are *starting values*.

| Action | Battery | Effect |
| --- | --- | --- |
| `forward()` | 1 (2 when entering carpet) | Move one tile ahead |
| `turn_left()` / `turn_right()` | 1 | Rotate 90 degrees |
| `clean()` | 2 | Lower this tile's dirt by the robot's suction power, to a minimum of 0 |
| `wait()` | 0 | Do nothing |

- **Bumping:** `forward()` into an obstacle costs one tick and 1 battery, and the robot stays put. It is counted and animated, but does not fail the run.
- **Sensors are free.** Reading one takes no time or battery, so checking first is always good practice.
- **Driving over dirt does not clean it.** The robot must call `clean()`.
- **Not enough battery** for the next action ends the run before that action happens.

The robot starts with 60 battery, suction power 1 and no sensors; see [progression.md](progression.md#hardware) for upgrades. It does not recharge during a run in version 1.0.

## Pets

Pets are a late-game obstacle. Each follows a fixed, repeating patrol, so runs stay deterministic. Within a tick:

1. The robot acts.
2. Each pet, in the order listed in the contract, takes the next step of its patrol. If the robot or another obstacle is in the way, it stays put and tries the same step next tick.

A pet blocks the robot like furniture does.

## How a run ends

| Ending | Result |
| --- | --- |
| The program finishes | Goals are checked |
| The battery runs out | Goals are checked |
| 10,000 ticks pass | Goals are checked |
| The program has an error, or computes too long without acting | The run fails |

A run does not stop early when the room is clean. The program must finish by itself or run out of battery.

## Goals

A contract passes when every layout meets all its goals:

- **Cleanliness** (always): at least the target percentage of the original dirt is removed. The percentage counts dirt units, not tiles.
- **Return to dock** (some contracts): the robot ends on the dock tile.

## Stars

| Star | Requirement |
| --- | --- |
| Pass | All goals met in every layout |
| Speed | The slowest layout finishes within the par time, in ticks |
| Tidy code | The program is no larger than the par size |

The Speed and Tidy code stars require a pass, but can be earned in different runs. This lets players specialise a program for one goal at a time.

**Program size** is the number of statements. Loops, `if`, `elif`, `def` and assignments count as one each. `else`, comments, blank lines and the contents of an expression are free.

## Worked example

A corridor with the dock on the left, three tiles of dirt level 1, and the robot facing east:

```text
D 1 1 1
```

```python
repeat 3:
    forward()
    clean()
```

This takes 6 ticks and 9 battery (three moves at 1, three cleans at 2). The program size is 3, and the room ends 100% clean.
