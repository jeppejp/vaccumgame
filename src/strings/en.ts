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
  contract: "Contract",
  loadingEditor: "Loading the blocks…",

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
    speed: (ticks: number, par: number) =>
      `Speed: ${ticks} ticks, target ${par}`,
    tidy: (size: number, par: number) =>
      `Tidy code: ${plural(size, "statement", "statements")}, target ${par}`,
    earned: "Star earned",
    missed: "Star not earned",
    differentRuns: "You can earn the two bonus stars with different programs.",
    next: "Next contract",
    last: "That was the last contract so far. Thanks for playing!",
  },
};
