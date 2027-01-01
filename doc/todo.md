# Todo

Grouped by [milestone](roadmap.md). Tick items off as they land, and break later milestones down further when they get close.

## Next up

1. Playtest contracts 1 to 6 with at least three people
2. Milestone 4

## Research

- [x] Blockly prototype: custom blocks, theme, limited toolbox, highlighting a running block, load size
- [x] Blockly keyboard support
- [ ] Try the block editor with a real screen reader
- [x] Check library licences (React is MIT, Blockly is Apache 2.0; check again when adding more)

## Milestone 0: Setup

- [x] Create a git repository with `.gitignore`
- [x] Create the Vite, React and TypeScript project in strict mode
- [x] Add ESLint and Prettier
- [x] Add the lint rule for [folder boundaries](architecture.md#folders)
- [x] Add Vitest with one sample test
- [x] Write a root `README.md` with setup steps
- [x] Run lint, tests and build automatically on each push

## Milestone 1: Core

Language (1.x features):

- [x] Define AST types with IDs and source locations
- [x] Tokenizer with indentation
- [x] Parser with clear error messages
- [x] Checker for unlocks, names and argument counts
- [x] Printer, tested by printing and parsing again
- [x] Interpreter as a generator, with compute limits

Simulation:

- [x] Layout loader with validation
- [x] Actions, battery and bumping
- [x] Bump, dirt and dock sensors
- [x] Battery, suction and carpet wheel upgrades
- [x] Unlock table, and the robot and firmware available at each contract
- [x] Trace recording
- [x] Goals, stars and program size

Content:

- [x] Contract type and content tests
- [x] Contracts 1 to 4 with reference solutions

## Milestone 2: First playable

- [x] Block definitions for firmware 1.0 and 1.1, with a fixed start block
- [x] Host Blockly's media files with the game
- [x] Load the block editor only when needed
- [x] Show loose blocks as inactive
- [x] Block-to-AST compiler
- [x] Read-only text preview
- [x] Draw the room, dirt and robot
- [x] Playback: run, pause, step both ways, timeline, speed
- [x] Highlight the running block and keep it in view
- [x] Workshop screen and results
- [x] Keep interface text in one place for later translation
- [ ] Playtest with at least three people and write down findings
- [x] Add blocks by clicking them in the toolbox
- [ ] Draggable divider between room and editor

## Milestone 3: Progression

- [x] Blocks for conditions, `while` and sensors
- [x] Support for several layouts in the workshop
- [x] Contracts 5 and 6
- [x] Hardware and firmware calculated from completed contracts
- [x] Show new unlocks on the results screen
- [x] Robot screen listing hardware and sensors
- [x] Contract board and title screen
- [x] Saving, versioning, backup of unreadable saves
- [x] Save export and import
- [x] Browser test: complete contract 1, reload, progress kept

## Milestone 4: Text code

- [x] Add `wait()` and `log()`
- [ ] Add variables, comparisons, arithmetic, `break` and `continue`
- [ ] Add functions
- [x] Add the battery gauge, dirt scanner, range finder and position tracker
- [ ] Remove the note that firmware 2.0 is still being built, in `src/strings/en.ts`
- [ ] CodeMirror with highlighting, automatic indentation and autocomplete
- [ ] Underline errors while typing
- [ ] Highlight the running line
- [ ] Convert to text
- [ ] Reference panel
- [ ] Contracts 7 to 10
- [ ] Playtest the switch from blocks to text

## Milestone 5: Content and polish

- [ ] Add lists and `for`
- [ ] Add pets
- [ ] Decide what contracts 11 onward unlock
- [ ] Design and build contracts 11 to about 25
- [ ] Decide name and art direction
- [ ] Final art and animation
- [ ] Sound
- [ ] Hints
- [ ] Badge new blocks the first time they appear
- [ ] Settings screen and [accessibility](ui.md#accessibility) pass
- [ ] Balance unlock order, battery costs and pars

## Milestone 6: Release

- [ ] Test in current Chrome, Firefox, Safari and Edge
- [ ] Check performance and load time
- [ ] Wider playtest and fixes
- [ ] Choose licence and hosting
- [ ] Public page and launch
