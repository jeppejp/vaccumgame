import type { Firmware, HardwareId } from "../core/progression/unlocks";
import type { Heading } from "../core/sim/heading";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/**
 * All interface text, in one place so it can be translated later. Messages
 * about the player's program live with the language code in `core`, and client
 * messages live with the contracts.
 */
export const en = {
  title: "Vacuum Game",
  loadingEditor: "Loading the blocks…",

  titleScreen: {
    tagline: "Program a robot vacuum, one messy home at a time.",
    continue: "Continue",
    newGame: "New game",
    saveFile: "Save progress to a file",
    loadFile: "Load progress from a file",
    badFile: "That file is not a saved game this version can read.",
    replaceWithNew:
      "Start a new game? This erases your stars, unlocks and programs.",
    replaceWithFile:
      "Load this file? It replaces your current stars, unlocks and programs.",
    keep: "Keep my progress",
    replace: "Erase and continue",
    unreadable:
      "Your saved game could not be read, so nothing was loaded. The old save is kept in this browser, and you can download it.",
    downloadOld: "Download the old save",
    where:
      "Progress is saved in this browser. Save it to a file to back it up or move it to another computer.",
  },

  save: {
    notStoring:
      "This browser is not storing your progress. Before you close the game, go to the title screen and save it to a file.",
  },

  board: {
    heading: "Contracts",
    toTitle: "Title screen",
    ready: "Ready to start",
    locked: (previous: number) => `Complete contract ${previous} first`,
    unlocks: (names: string) => `Unlocks: ${names}`,
    unlocked: (names: string) => `Unlocked: ${names}`,
    best: (ticks: number, size: number) =>
      `Best: ${plural(ticks, "tick", "ticks")}, ${plural(size, "statement", "statements")}`,
    stars: (count: number, total: number) => `${count} of ${total} stars`,
    open: "Start",
    again: "Play again",
  },

  robotScreen: {
    heading: "My robot",
    carpetCost: "Battery to enter carpet",
    firmware: "Firmware",
    unlocked: "Unlocked",
    nothing: "Nothing yet. Every contract you complete adds something.",
    locked: "Still to come",
    after: (contract: number) => `Complete contract ${contract}`,
  },

  hardware: {
    "battery-2": "holds 120 battery instead of 60.",
    "battery-3": "holds 240 battery instead of 120.",
    "suction-2": "each clean removes 2 dirt levels.",
    "suction-3": "each clean removes 3 dirt levels.",
    "carpet-wheels": "entering carpet takes 1 battery instead of 2.",
    "bump-sensor": "tells you whether the way ahead is blocked.",
    "dirt-sensor": "tells you whether there is dirt under the robot.",
    "dock-sensor": "tells you whether the robot is on its dock.",
    "battery-gauge": "tells text programs how much battery is left.",
    "dirt-scanner": "tells you whether there is dirt on the tile ahead.",
    "range-finder": "tells you how far the way ahead is clear.",
    "position-tracker": "tells you where the robot is and which way it faces.",
  } satisfies Record<HardwareId, string>,

  firmware: {
    name: (version: Firmware) => `Firmware ${version}`,
    adds: {
      "1.0": "moving, turning and cleaning.",
      "1.1": "the repeat block.",
      "1.2": "blocks that make decisions: if, else, while, not, and, or.",
      // Milestone 4: remove the last sentence.
      "2.0":
        "programs written as text, with variables and more. It arrives with contract 7, which is still being built.",
      "2.1": "functions.",
      "3.0": "lists and for loops.",
    } satisfies Record<Firmware, string>,
  },

  layouts: {
    heading: "Layout",
    passed: "passed",
    failed: "failed",
  },

  blocks: {
    start: "when I press Run",
    forward: "move forward",
    turn_left: "turn left ↺",
    turn_right: "turn right ↻",
    clean: "clean",
    // %1 marks where a number, condition or name goes.
    repeat: "repeat %1 times",
    while: "while %1",
    if: "if %1",
    else: "else",
    not: "not %1",
    logic: "%1 %2 %3",
    and: "and",
    or: "or",
    blocked_ahead: "blocked ahead?",
    dirt_here: "dirt here?",
    at_dock: "at dock?",
  },

  controls: {
    run: "Run",
    pause: "Pause",
    resume: "Resume",
    again: "Run again",
    stepBack: "Back",
    stepForward: "Step",
    reset: "Reset",
    skip: "Skip",
    firstBump: "First bump",
    timeline: "Timeline",
    tick: (tick: number, total: number) => `Tick ${tick} of ${total}`,
    speed: "Speed",
  },

  program: {
    heading: "Your program as text",
    size: (size: number) => plural(size, "statement", "statements"),
    empty: "Click blocks to add them, or drag them under “when I press Run”.",
    nothingToRun:
      "Your robot has nothing to do yet. Click a block to add it, or drag it under “when I press Run”.",
  },

  robot: {
    battery: "Battery",
    suction: "Suction power",
    suctionHint: (suction: number) =>
      `Each clean removes ${plural(suction, "dirt level", "dirt levels")}`,
    dirtLeft: "Dirt left",
  },

  goals: {
    heading: "Goal",
    clean: (percent: number) =>
      percent === 100 ? "Clean everything" : `Clean ${percent}% of the dirt`,
    dock: "Finish on the dock",
  },

  tiles: {
    legend: "What is in this room",
    hard: "Hard floor",
    carpet: (battery: number) => `Carpet, ${battery} battery to enter`,
    wall: "Wall",
    furniture: "Furniture",
    dock: "Dock",
    dirt: (level: number, cleans: number) =>
      `Dirt level ${level}, ${plural(cleans, "clean", "cleans")}`,
    hint: "Point at a tile to see what it is.",
  },

  room: (
    width: number,
    height: number,
    robot: { x: number; y: number; heading: Heading },
    dirt: number,
  ) =>
    `Room ${width} wide and ${height} high. Robot at column ${robot.x + 1}, ` +
    `row ${robot.y + 1}, facing ${["north", "east", "south", "west"][robot.heading]}. ` +
    `${dirt} dirt left.`,

  results: {
    passed: "The client is happy!",
    failed: "Not quite there yet",
    error: "Your program stopped",
    battery: "The battery ran out.",
    tickLimit: "The robot ran out of time.",
    cleaned: (percent: number, goal: number) =>
      `Cleaned ${percent}% of the dirt. The goal is ${goal}%.`,
    notDocked: "The robot did not finish on the dock.",
    bumps: (count: number) =>
      `Bumped into things ${plural(count, "time", "times")}.`,
    pass: "Job done",
    speed: (ticks: number, par: number, layouts: number) =>
      `Speed: ${ticks} ticks${layouts > 1 ? " in the slowest layout" : ""}, target ${par}`,
    tidy: (size: number, par: number) =>
      `Tidy code: ${plural(size, "statement", "statements")}, target ${par}`,
    earned: "Star earned",
    missed: "Star not earned",
    unlocked: "New for your robot",
    inLayout: (number: number) => `In layout ${number}:`,
    show: (number: number) => `Watch layout ${number}`,
    differentRuns: "You can earn the two bonus stars with different programs.",
    next: "Next contract",
    last: "That was the last contract so far. Thanks for playing!",
  },
};
