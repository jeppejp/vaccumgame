# Roadmap

Milestones are ordered so that the riskiest parts come early and each one leaves something that works. There are no dates yet. Tasks are in [todo.md](todo.md).

| Milestone | Result | Release |
| --- | --- | --- |
| 0. Setup | An empty app that builds and tests itself | |
| 1. Core | Text programs clean rooms in automated tests | |
| 2. First playable | Contracts 1 to 4 playable with blocks | Private playtest |
| 3. Progression | Unlocks, contract board, saves; contracts 1 to 6 | 0.1 |
| 4. Text code | Text editor and contracts 7 to 10 | 0.2 |
| 5. Content and polish | About 25 contracts, art, sound | 0.9 |
| 6. Release | Fixes, public launch | 1.0 |

## 0. Setup

**Done when:** a fresh clone installs, starts, builds, and passes linting and one sample test.

## 1. Core

Language, simulation and scoring, with no interface.

**Done when:** the worked example in [gameplay.md](gameplay.md#worked-example) passes as a test, every rule there is covered, and contracts 1 to 4 are solved by their reference programs.

The full language is not needed yet, only the 1.x features.

## 2. First playable

Block editor, room rendering and playback. No contract board or saves; each contract simply uses the robot a player would have by then.

**Done when:** a new player can complete contracts 1 to 4 in the browser, and at least three people have tried it.

**Checkpoint:** is programming the robot fun without any rewards? If not, fix that before continuing.

## 3. Progression

Contract board, hardware and firmware unlocks, saving, and contracts 5 and 6.

**Done when:** a player can go from a new game to the end of contract 6, close the browser, and continue later.

## 4. Text code

Text editor, the 2.x language features, conversion from blocks, and contracts 7 to 10.

**Done when:** a player who has only used blocks can finish contract 7 without outside help.

**Checkpoint:** do players stay after the switch to text? This is the biggest design risk.

## 5. Content and polish

Lists, pets, the remaining contracts, final art, sound, hints and accessibility.

**Done when:** the whole game can be played from start to finish, with nothing placeholder left.

## 6. Release

Wider playtesting, balancing, performance, browser checks, and a public page.

**Done when:** there are no known bugs that lose progress or block a contract.

## Ideas for later

Not planned, but worth keeping:

- Level editor and shared contracts
- Daily challenge
- Several robots working together
- Player-made reusable function library
- Desktop release
- Comparing solutions with other players
