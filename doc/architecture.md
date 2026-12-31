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

The reasons are in [decisions.md](decisions.md). Exact versions are pinned in `package.json`. Blockly, CodeMirror and Playwright are added when first needed.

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
  ui/             React screens and components
  save/           storage, versioning, export and import
doc/
```

`core` must not import from any other folder. `content` may import only from `core`. Neither may use packages, and `core` may not use the clock, random numbers or browser features. Lint rules in `eslint.config.js` enforce this. Test files may import Vitest.

## Language pipeline

- **Parser:** hand-written recursive descent, following the [grammar](language.md#grammar). It reports several errors at once where it can.
- **AST:** every node has a unique `id` and a source location: a text range or a block ID. Playback uses this for highlighting.
- **Checker:** takes the AST and the player's unlocks. It reports locked features, unknown names, wrong argument counts and misplaced statements before the run.
- **Printer:** turns an AST into text. It powers the text preview and **Convert to text**.
- **Interpreter:** walks the AST as a TypeScript generator. It pauses at each action and passes it to the simulation, and it counts steps to apply the [compute limits](language.md#compute-limits).

```ts
type Action = "forward" | "turn_left" | "turn_right" | "clean" | "wait";

interface ActionRequest {
  action: Action;
  nodeId: number;
}

function* execute(program: Program, sensors: Sensors): Generator<ActionRequest, void, void>;
```

Player code never goes through `eval` or becomes JavaScript, so it can only do what the interpreter allows.

## Simulation

```ts
function run(program: Program, layout: Layout, robot: RobotSpec): Trace;

interface Trace {
  frames: Frame[];     // one per tick
  logs: LogEntry[];
  ending: "finished" | "battery" | "tick-limit" | "error";
  error?: RuntimeError;
}

interface Frame {
  nodeId: number;      // for highlighting
  action: Action;
  robot: { x: number; y: number; heading: 0 | 1 | 2 | 3; battery: number };
  bumped: boolean;
  dirtChange?: { x: number; y: number; from: number; to: number };
  pets: { x: number; y: number }[];
}
```

- Frames store dirt as changes that can be reversed, so stepping backward is cheap.
- Logs and errors carry the tick at which they happened.
- Rules use whole numbers only, and never the clock or random numbers. This is what makes runs repeatable.
- Runs happen on the main thread at first. If a run regularly takes over 50 ms, move it to a Web Worker; the pure core makes that straightforward.

## Contract format

Contracts are TypeScript data, so mistakes show up at compile time. Layouts are drawn as text:

```ts
export const firstCharge: Contract = {
  id: "first-charge",
  number: 1,
  title: "First Charge",
  unlocks: { hardware: ["battery-2"] },
  goals: { cleanPercent: 100, returnToDock: false },
  par: { ticks: 6, size: 6 },
  layouts: [
    {
      start: "east",
      floor: ["D..."],
      dirt: ["0111"],
    },
  ],
  reference: {
    source: `forward()\nclean()\nforward()\nclean()\nforward()\nclean()\n`,
  },
};
```

| Layer | Symbols |
| --- | --- |
| `floor` | `D` dock, `.` hard floor, `~` carpet, `#` wall, `F` furniture |
| `dirt` | `0` to `3` |

Pets are a separate optional list with a start tile and a patrol. The `id` is used in save files and must never change.

## Save data

Stored in the browser's `localStorage` as JSON:

```ts
interface SaveV1 {
  version: 1;
  completed: Record<string, { stars: { speed: boolean; tidy: boolean }; bestTicks: number; bestSize: number }>;
  programs: Record<string, { active: "blocks" | "text"; blocks?: unknown; text?: string }>;
  settings: Settings;
}
```

- Unlocked hardware and firmware are **calculated** from completed contracts, never stored. They cannot get out of step.
- Block programs are stored in Blockly's own format, text programs as plain text.
- Each format change raises `version` and adds a migration function with a test.
- A save that cannot be read is kept under a backup key, and the player is told.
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
| Browser | Complete contract 1, reload, and find progress kept |

Content tests matter most: a rule change can quietly make a contract impossible, and these tests catch it.

## Risks

| Risk | Response |
| --- | --- |
| Two editors double the work | Shared AST; blocks limited to 1.x features |
| Blockly is hard to style or slow to load | Try it in a small prototype before building on it; load it on demand |
| The jump from blocks to text loses beginners | Text preview from the start; playtest contracts 6 to 8 early |
| Rule changes break existing contracts | Content tests on every change |
| Too much content for the time available | Milestones ship a complete small game first |
