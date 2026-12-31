# Todo

Grouped by [milestone](roadmap.md). Tick items off as they land, and break later milestones down further when they get close.

## Next up

1. Put the repository on GitHub so the automatic checks run
2. Blockly prototype (see Research)
3. Milestone 1

## Research

- [ ] Blockly prototype: custom blocks, theme, limited toolbox, highlighting a running block, load size
- [ ] Blockly keyboard and screen reader support
- [ ] Check library licences

## Milestone 0: Setup

- [x] Create a git repository with `.gitignore`
- [x] Create the Vite, React and TypeScript project in strict mode
- [x] Add ESLint and Prettier
- [x] Add the lint rule for [folder boundaries](architecture.md#folders)
- [x] Add Vitest with one sample test
- [x] Write a root `README.md` with setup steps
- [ ] Run lint, tests and build automatically on each push (workflow written in `.github/workflows/ci.yml`; needs a GitHub repository to run)

## Milestone 1: Core

Language (1.x features):

- [ ] Define AST types with IDs and source locations
- [ ] Tokenizer with indentation
- [ ] Parser with clear error messages
- [ ] Checker for unlocks, names and argument counts
- [ ] Printer, tested by printing and parsing again
- [ ] Interpreter as a generator, with compute limits

Simulation:

- [ ] Layout loader with validation
- [ ] Actions, battery and bumping
- [ ] Bump, dirt and dock sensors
- [ ] Battery, suction and carpet wheel upgrades
- [ ] Unlock table, and the robot and firmware available at each contract
- [ ] Trace recording
- [ ] Goals, stars and program size

Content:

- [ ] Contract type and content tests
- [ ] Contracts 1 to 4 with reference solutions

## Milestone 2: First playable

- [ ] Block definitions for firmware 1.0 and 1.1
- [ ] Block-to-AST compiler
- [ ] Read-only text preview
- [ ] Draw the room, dirt and robot
- [ ] Playback: run, pause, step both ways, timeline, speed
- [ ] Highlight the running block
- [ ] Workshop screen and results
- [ ] Keep interface text in one place for later translation
- [ ] Playtest with at least three people and write down findings

## Milestone 3: Progression

- [ ] Blocks for conditions, `while` and sensors
- [ ] Support for several layouts in the workshop
- [ ] Contracts 5 and 6
- [ ] Hardware and firmware calculated from completed contracts
- [ ] Show new unlocks on the results screen
- [ ] Robot screen listing hardware and sensors
- [ ] Contract board and title screen
- [ ] Saving, versioning, backup of unreadable saves
- [ ] Save export and import
- [ ] Browser test: complete contract 1, reload, progress kept

## Milestone 4: Text code

- [ ] Add variables, arithmetic, `break`, `continue`, `wait()` and `log()`
- [ ] Add functions
- [ ] Add the battery gauge, dirt scanner, range finder and position tracker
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
- [ ] Settings and [accessibility](ui.md#accessibility) pass
- [ ] Balance unlock order, battery costs and pars

## Milestone 6: Release

- [ ] Test in current Chrome, Firefox, Safari and Edge
- [ ] Check performance and load time
- [ ] Wider playtest and fixes
- [ ] Choose licence and hosting
- [ ] Public page and launch
