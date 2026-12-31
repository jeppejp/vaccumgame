# Progression

There is no money. Completing a contract for the first time unlocks something new, and opens the next contract.

| Kind of unlock | Improves | How often |
| --- | --- | --- |
| **Hardware and sensors** | What the robot can do | Every contract |
| **Firmware** | What you can write | Every second contract, up to contract 10 |

Contracts are completed in order, and any completed contract can be replayed. Everyone therefore has the same tools the first time they reach a contract, which makes contracts easier to design and test.

Bonus stars unlock nothing. They are there for players who want a challenge, and nobody has to earn them to progress.

## Contracts and unlocks

The first ten form the main teaching path. The order is a *starting value*.

| # | Working title | Teaches | Unlocks hardware | Unlocks firmware |
| --- | --- | --- | --- | --- |
| 1 | First Charge | Running a sequence | Battery II | |
| 2 | Around the Corner | Turning | Suction II | 1.1 |
| 3 | The Long Hallway | `repeat` | Carpet wheels | |
| 4 | Wall to Wall | Nested `repeat`, on carpet | Bump sensor, dirt sensor | 1.2 |
| 5 | They Moved the Sofa | `if` and sensors, with several layouts | Dock sensor | |
| 6 | Follow the Wall | `while`, return to dock | Battery gauge | 2.0 |
| 7 | Shag Carpet | First text contract; heavier dirt | Dirt scanner | |
| 8 | Outward Spiral | Variables that change over time | Battery III | 2.1 |
| 9 | Same Room, Four Times | Functions | Range finder | |
| 10 | The Two-Bedroom | Combining everything so far | Position tracker | 3.0 |

Later contracts, not yet designed, cover lists, mapping a room, finding a path home, and pets. The 1.0 target is about 25 contracts; see [roadmap.md](roadmap.md). Only Suction III is left to unlock after contract 10, so more hardware is needed; see the [open questions](decisions.md#open-questions).

**The solvability rule:** every contract must be solvable with only what earlier contracts unlock. An automated test enforces this; see [architecture.md](architecture.md#testing).

## Hardware

The robot starts with 60 battery, suction power 1 and no sensors. Values are *starting values*. All unlocked hardware is always active, including when replaying old contracts.

| Hardware | Effect |
| --- | --- |
| Battery II | Capacity 60 → 120 |
| Battery III | Capacity 120 → 240 |
| Suction II | Suction power 1 → 2 |
| Suction III | Suction power 2 → 3 |
| Carpet wheels | Entering carpet costs 1 battery instead of 2 |
| Bump sensor | Adds `blocked_ahead()` |
| Dirt sensor | Adds `dirt_here()` |
| Dock sensor | Adds `at_dock()` |
| Battery gauge | Adds `battery()` |
| Dirt scanner | Adds `dirt_ahead()` |
| Range finder | Adds `distance_ahead()` |
| Position tracker | Adds `x()`, `y()` and `heading()` |

## Firmware

| Version | Unlocked by | Adds | Editor |
| --- | --- | --- | --- |
| 1.0 | Start of game | Action sequences | Blocks |
| 1.1 | Contract 2 | `repeat` | Blocks |
| 1.2 | Contract 4 | `if`, `elif`, `else`, `while`, `not` / `and` / `or` | Blocks |
| 2.0 | Contract 6 | Text editor, variables, arithmetic, comparisons, `break`, `continue`, `wait()`, `log()` | Text |
| 2.1 | Contract 8 | Functions | Text |
| 3.0 | Contract 10 | Lists and `for` loops | Text |

Blocks remain available after 2.0, but only for the 1.x features.

## Contract design guidelines

- Teach one new idea at a time, and let the previous contract make players wish for it.
- Make a new unlock useful in the very next contract where possible, so it feels like a reward.
- Never unlock a sensor before the firmware needed to use it.
- Use a single layout until sensors unlock, then usually two or three.
- Show players every layout. Hidden test cases would break the "no hidden rules" pillar.
- Set pars from a good solution, not the best known one. Stars should be achievable; records are for enthusiasts.
- Later hardware may make old bonus stars easier. That is intended.
