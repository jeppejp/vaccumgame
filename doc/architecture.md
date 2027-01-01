# Architecture

## Stack

| Concern | Choice |
| --- | --- |
| Language | TypeScript in strict mode |
| Build and dev server | Vite |
| Interface | React |
| Room rendering | HTML Canvas 2D |
| Block editor | Blockly |
| Text editor | CodeMirror 6 |
| Unit and content tests | Vitest |
| Browser tests | Playwright |
| Package manager | npm |
| Hosting | Any static file host; no server |

The reasons are in [decisions.md](decisions.md). Exact versions are pinned in `package.json`. CodeMirror is added when first needed.

## Overview

```text
 Block editor --> block compiler --+
                                   +--> AST --> checker --> interpreter
 Text editor  --> parser ----------+                          |  ^
                                                       action |  | sensor values
                                                              v  |
 Contract data + hardware ------------------------------> simulation
                                                              |
                                                            trace
                                                              |
                                              +---------------+---------------+
                                              v                               v
                                           scoring                    playback + renderer
```

The central ideas:

1. **One AST.** Blocks and text both compile to the same syntax tree. Everything after that is shared.
2. **Simulate first, animate later.** A run is calculated in full and stored as a trace. The renderer only reads the trace.
3. **A pure core.** Language, simulation and scoring are plain TypeScript with no browser or React code, so tests run them directly.

## Folders

```text
src/
  core/
    language/     tokenizer, parser, AST, checker, printer, interpreter
    sim/          world state, actions, sensors, trace
    scoring/      goals, stars
    progression/  unlock rules, robot built from unlocked hardware
  content/        contracts and their reference solutions
  editor/
    blocks/       Blockly blocks and the block-to-AST compiler
    text/         CodeMirror setup
  render/         canvas drawing and playback
  strings/        all interface text
  ui/             React screens and components
  save/           save format, versioning, storage
e2e/              browser tests
doc/
```

`core` must not import from any other folder. `content` may import only from `core`. Neither may use packages, and `core` may not use the clock, random numbers or browser features. Lint rules in `eslint.config.js` enforce this. Test files may import Vitest.

## Language pipeline

- **Parser:** hand-written recursive descent, following the [grammar](language.md#grammar). It reports several errors at once where it can.
- **AST:** every node has a unique `id` and a source location: a text range or a block ID. Playback uses this for highlighting.
- **Checker:** takes the AST and the player's unlocks. It reports locked features, unknown names, wrong argument counts and actions used as values before the run. Misplaced statements are caught by the parser.
- **Printer:** turns an AST into text. It powers the text preview and **Convert to text**.
- **Interpreter:** walks the AST as a TypeScript generator. It pauses at each action and passes it to the simulation, and it counts steps to apply the [compute limits](language.md#compute-limits).

```ts
type Action = "forward" | "turn_left" | "turn_right" | "clean" | "wait";

interface ActionRequest {
  action: Action;
  nodeId: number;
}

function* execute(
  program: Program,
  sensors: Sensors,
  log: (value: Value) => void,
): Generator<ActionRequest, void, void>;
```

Player code never goes through `eval` or becomes JavaScript, so it can only do what the interpreter allows.

## Block editor

A prototype confirmed that Blockly fits, and the real editor in `src/editor/blocks/` has replaced it. The prototype found:

| Question | Finding |
| --- | --- |
| Custom blocks | All 1.x features work. Sensors only fit into condition slots |
| Styling | The `zelos` renderer with our own theme suits the game, in light and dark |
| Limited toolbox | It can be swapped at any time to show only unlocked blocks |
| Highlighting | Works by block ID, straight from the trace. The default effect washes out the label, so we use an outline instead |
| Load size | About 205 kB compressed, including our language, simulation and contracts. Load it only when a contract is opened |
| Keyboard | Built in since Blockly 13: adding and connecting blocks works without a mouse |
| Screen readers | Blocks have labels, and moves are announced. Not yet tried with a real screen reader |
| Licence | Apache 2.0 |

How the editor works:

- **Blockly's media files ship with the game.** By default it loads images and sounds from its own website, which would contact an outside server and break offline play. A small plugin in `vite.config.ts` copies them into the build.
- **It loads separately** from the rest of the game, when a contract opens.
- **One fixed start block.** Only blocks attached to it run. Loose blocks are ignored, and are greyed out.
- **`if` and `if / else` are enough blocks.** An `if` alone inside `else` compiles to `elif`.
- **Empty slots and empty loops** are reported by the block compiler, since text cannot express them.
- **Follow the running block** by scrolling, because long programs do not fit on screen.

## Simulation

```ts
function run(program: Program, layout: Layout, robot: RobotSpec): Trace;

interface Trace {
  frames: Frame[];     // one per tick
  logs: { tick: number; value: Value }[];
  ending: "finished" | "battery" | "tick-limit" | "error";
  error?: Issue;       // a message and a location
}

interface Frame {
  nodeId: number;      // for highlighting
  action: Action;
  robot: { x: number; y: number; heading: 0 | 1 | 2 | 3; battery: number };
  bumped: boolean;
  dirtChange?: { x: number; y: number; from: number; to: number };
}
```

- Frames store dirt as changes that can be reversed, so stepping backward is cheap.
- Each log entry carries the tick at which it happened. An error always comes after the last frame.
- Pet positions will be added to frames together with pets, in Milestone 5.
- Rules use whole numbers only, and never the clock or random numbers. This is what makes runs repeatable.
- Runs happen on the main thread at first. If a run regularly takes over 50 ms, move it to a Web Worker; the pure core makes that straightforward.

## Rendering and playback

- `render/playback.ts` turns a trace and a time into a **moment**: the dirt, the robot, and how far it is through the current action. It is plain code with tests. Because it works from the trace, going backward needs nothing special.
- `render/drawRoom.ts` draws a moment on a canvas with simple shapes. Dirt is drawn on top of the floor, so carpet stays visible.
- `ui/usePlayback.ts` moves time forward. With reduced motion on, the robot jumps from tile to tile.

## Interface text

Interface text is in `src/strings/en.ts`. Two kinds live elsewhere: messages about the player's program in `core/language`, and client messages with their contracts. Both will need attention if the game is translated.

## Contract format

Contracts are TypeScript data, so mistakes show up at compile time. Layouts are drawn as text:

```ts
const firstCharge: Contract = {
  id: "first-charge",
  title: "First Charge",
  message: "Just the hallway, please.", // what the client says
  starter: ["forward"],                // blocks already in place
  goals: { cleanPercent: 100, returnToDock: false },
  par: { ticks: 6, size: 6 },
  layouts: [
    {
      start: "east",
      floor: ["D..."],
      dirt: ["0111"],
    },
  ],
  reference: `
forward()
clean()
forward()
clean()
forward()
clean()
`,
};
```

| Layer | Symbols |
| --- | --- |
| `floor` | `D` dock, `.` hard floor, `~` carpet, `#` wall, `F` furniture |
| `dirt` | `0` to `3` |

A contract's number is its place in the `contracts` list. What each contract unlocks is one table in `src/core/progression/unlocks.ts`, because error messages in `core` need it too.

Pets will be a separate optional list with a start tile and a patrol. The `id` is used in save files and must never change.

## Save data

Stored in the browser's `localStorage` as JSON:

```ts
interface SaveV1 {
  version: 1;
  completed: Record<string, { stars: { speed: boolean; tidy: boolean }; bestTicks: number; bestSize: number }>;
  programs: Record<string, { blocks: SavedBlocks }>;
}
```

- Unlocked hardware and firmware are **calculated** from completed contracts, never stored. They cannot get out of step.
- Both keys are contract IDs. Stars and bests are collected over all passed runs.
- A contract counts as completed when the player sees the passing result, not when it is calculated.
- Contracts are played in order, so the first one not completed decides what is open and unlocked.
- Block programs are stored in Blockly's own format. If Blockly cannot load one, the contract starts with a fresh program. Text programs and settings will be added as optional fields.
- Every change is stored at once. A game open in another tab picks it up, so two tabs do not undo each other's progress.
- Each breaking format change raises `version` and adds a migration with a test.
- A save that cannot be read is kept under a backup key. The player is told and can download it.
- If the browser refuses to store anything, a notice says so.
- Players can export and import saves as a file, because clearing browser data deletes them.

## Testing

| Test | Checks |
| --- | --- |
| Language | Parsing, errors, evaluation; printing then parsing gives the same program |
| Simulation | Every rule in [gameplay.md](gameplay.md), including the worked example |
| Block compiler | Each block produces the expected AST |
| Content | For each contract: the layouts are valid, and the reference solution passes with only the hardware and firmware unlocked by earlier contracts (the [solvability rule](progression.md#contracts-and-unlocks)) |
| Pars | Each par is reachable by the reference solution, or by one in the optional `parSolutions` list when the two stars need different programs |
| Saves | Every old version migrates |
| Browser | Progress survives a reload, export and import, unreadable saves, two tabs, and playing contracts 1 to 6 by clicking blocks |

Browser tests use Playwright on the built game, with the browser already installed (Edge on Windows, Chrome elsewhere), so no extra browser is downloaded.

Content tests matter most: a rule change can quietly make a contract impossible, and these tests catch it.

## Risks

| Risk | Response |
| --- | --- |
| Two editors double the work | Shared AST; blocks limited to 1.x features |
| Blockly slows down the first visit | Load it on demand; styling was settled by the [prototype](#block-editor) |
| The jump from blocks to text loses beginners | Text preview from the start; playtest contracts 6 to 8 early |
| Rule changes break existing contracts | Content tests on every change |
| Too much content for the time available | Milestones ship a complete small game first |
