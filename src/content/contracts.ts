import type { Contract } from "./contract";

/** All contracts in the order they are played. The first is contract 1. */
export const contracts: readonly Contract[] = [
  {
    id: "first-charge",
    title: "First Charge",
    message:
      "Just the hallway, please. Your robot drives and cleans exactly as told, so tell it everything. I have placed the first block for you.",
    starter: ["forward"],
    goals: { cleanPercent: 100, returnToDock: false },
    par: { ticks: 6, size: 6 },
    layouts: [{ start: "east", floor: ["D..."], dirt: ["0111"] }],
    reference: `
forward()
clean()
forward()
clean()
forward()
clean()
`,
  },
  {
    id: "around-the-corner",
    title: "Around the Corner",
    message:
      "The dirt goes around two corners. Turning only changes which way the robot faces, so it still has to drive afterwards.",
    goals: { cleanPercent: 100, returnToDock: false },
    par: { ticks: 11, size: 11 },
    layouts: [
      {
        start: "east",
        floor: [
          "D..##", //
          "##.##",
          "##...",
        ],
        dirt: [
          "00100", //
          "00000",
          "00101",
        ],
      },
    ],
    reference: `
forward()
forward()
clean()
turn_right()
forward()
forward()
clean()
turn_left()
forward()
forward()
clean()
`,
  },
  {
    // Dirt level 2 makes the new Suction II worth having.
    id: "the-long-hallway",
    title: "The Long Hallway",
    message:
      "Such a long hallway! You could stack up blocks all day, or put a few inside the new repeat block.",
    goals: { cleanPercent: 100, returnToDock: false },
    par: { ticks: 24, size: 3 },
    layouts: [
      { start: "east", floor: ["D............"], dirt: ["0222222222222"] },
    ],
    reference: `
repeat 12:
    forward()
    clean()
`,
  },
  {
    // Sweeping back and forth is fast; returning to the left each row is tidy.
    id: "wall-to-wall",
    title: "Wall to Wall",
    message:
      "The whole room this time, carpet and all. Did you know a repeat fits inside another repeat?",
    goals: { cleanPercent: 100, returnToDock: false },
    par: { ticks: 48, size: 12 },
    layouts: [
      {
        start: "east",
        floor: [
          "D....", //
          ".~~~.",
          ".~~~.",
          ".....",
        ],
        dirt: [
          "01111", //
          "12221",
          "12221",
          "11111",
        ],
      },
    ],
    reference: `
repeat 2:
    repeat 4:
        forward()
        clean()
    turn_right()
    forward()
    clean()
    turn_right()
    repeat 4:
        forward()
        clean()
    turn_left()
    forward()
    clean()
    turn_left()
`,
    parSolutions: [
      `
repeat 4:
    repeat 4:
        forward()
        clean()
    turn_right()
    turn_right()
    repeat 4:
        forward()
    turn_left()
    forward()
    clean()
    turn_left()
`,
    ],
  },
  {
    // Checking for dirt saves time; the sofa makes counting tiles useless.
    id: "they-moved-the-sofa",
    title: "They Moved the Sofa",
    message:
      "We keep moving the furniture, so one program has to work for every layout. Let the robot look before it drives: if the way is blocked, turn.",
    goals: { cleanPercent: 100, returnToDock: false },
    par: { ticks: 24, size: 6 },
    layouts: [
      {
        start: "east",
        floor: [
          "D...F.", //
          ".FF.F.",
          ".FF...",
          "......",
        ],
        dirt: [
          "002000", //
          "000100",
          "200000",
          "012000",
        ],
      },
      {
        start: "east",
        floor: [
          "D.....", //
          ".FFFF.",
          "......",
          ".FFFFF",
        ],
        dirt: [
          "010020", //
          "000001",
          "020100",
          "000000",
        ],
      },
      {
        start: "east",
        floor: [
          "D.....", //
          ".FFFF.",
          ".FFFF.",
          "......",
        ],
        dirt: [
          "000102", //
          "100000",
          "000002",
          "200100",
        ],
      },
    ],
    reference: `
repeat 15:
    if blocked_ahead():
        turn_right()
    forward()
    if dirt_here():
        clean()
`,
  },
  {
    // Corners go both ways, so turning right at every wall is not enough.
    id: "follow-the-wall",
    title: "Follow the Wall",
    message:
      "The dirt gathers along the walls, and there are corners everywhere. Keep the robot's left side to the wall all the way round, and stop when it is back at the dock.",
    goals: { cleanPercent: 100, returnToDock: true },
    par: { ticks: 68, size: 8 },
    layouts: [
      {
        start: "east",
        floor: [
          "D...##", //
          "....##",
          "......",
          "......",
        ],
        dirt: [
          "010200", //
          "000000",
          "200012",
          "001001",
        ],
      },
      {
        start: "east",
        floor: [
          "D.....", //
          "......",
          "..##..",
          "..##..",
        ],
        dirt: [
          "001002", //
          "002100",
          "000010",
          "210000",
        ],
      },
      {
        start: "east",
        floor: [
          "D.##..", //
          "..##..",
          "......",
          "......",
        ],
        dirt: [
          "010012", //
          "000000",
          "002001",
          "200200",
        ],
      },
    ],
    reference: `
forward()
while not at_dock():
    if dirt_here():
        clean()
    turn_left()
    while blocked_ahead():
        turn_right()
    forward()
`,
  },
];
