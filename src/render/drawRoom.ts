import type { Room, Tile } from "../core/sim/layout";
import type { Moment } from "./playback";

const colours = {
  hard: "#e9d9bd",
  plank: "#d8c4a1",
  carpet: "#b9c7d6",
  weave: "#95a8bd",
  wall: "#57493d",
  wallTop: "#6d5d4f",
  furniture: "#8a5a44",
  cushion: "#a87058",
  dock: "#37474f",
  dockLight: "#7fe0b0",
  dirt: "#4b3621",
  body: "#33383d",
  shell: "#f4f4f1",
  bumper: "#e2703a",
  clean: "#ffffff",
};

/** Draws a room that fills a canvas with tiles `size` pixels wide. */
export function drawRoom(
  context: CanvasRenderingContext2D,
  size: number,
  room: Room,
  moment: Moment,
): void {
  room.tiles.forEach((row, y) => {
    row.forEach((tile, x) => {
      drawTile(context, size, tile, moment.dirt[y]?.[x] ?? 0, x, y);
    });
  });
  drawRobot(context, size, moment);
}

/** Draws one tile. The position also decides where the specks of dirt go. */
export function drawTile(
  context: CanvasRenderingContext2D,
  size: number,
  tile: Tile,
  dirt: number,
  x: number,
  y: number,
): void {
  context.save();
  context.translate(x * size, y * size);
  // From here on, a tile is one unit wide.
  context.scale(size, size);
  drawFloor(context, tile);
  drawDirt(context, dirt, x * 31 + y * 57 + 1);
  context.restore();
}

function box(
  context: CanvasRenderingContext2D,
  colour: string,
  margin: number,
  radius: number,
): void {
  context.fillStyle = colour;
  context.beginPath();
  const side = 1 - margin * 2;
  context.roundRect(margin, margin, side, side, radius);
  context.fill();
}

function lines(
  context: CanvasRenderingContext2D,
  colour: string,
  width: number,
  segments: [number, number, number, number][],
): void {
  context.strokeStyle = colour;
  context.lineWidth = width;
  context.beginPath();
  for (const [x1, y1, x2, y2] of segments) {
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
  }
  context.stroke();
}

function drawFloor(context: CanvasRenderingContext2D, tile: Tile): void {
  // The edge of the floor doubles as a grid, so tiles can be counted.
  context.fillStyle = colours.plank;
  context.fillRect(0, 0, 1, 1);
  switch (tile) {
    case "hard":
    case "dock":
    case "furniture":
      box(context, colours.hard, 0.015, 0.02);
      lines(context, colours.plank, 0.015, [
        [0, 0.34, 1, 0.34],
        [0, 0.67, 1, 0.67],
      ]);
      break;
    case "carpet": {
      box(context, colours.carpet, 0.015, 0.02);
      const weave = [0.125, 0.375, 0.625, 0.875];
      lines(
        context,
        colours.weave,
        0.035,
        weave.flatMap((a) =>
          weave.map((b): [number, number, number, number] => [
            a - 0.05,
            b + 0.05,
            a + 0.05,
            b - 0.05,
          ]),
        ),
      );
      break;
    }
    case "wall":
      context.fillStyle = colours.wall;
      context.fillRect(0, 0, 1, 1);
      box(context, colours.wallTop, 0.06, 0.05);
      break;
  }
  if (tile === "dock") {
    box(context, colours.dock, 0.08, 0.12);
    // A lightning bolt for charging.
    context.fillStyle = colours.dockLight;
    context.beginPath();
    for (const [px, py] of [
      [0.56, 0.2],
      [0.34, 0.55],
      [0.48, 0.55],
      [0.44, 0.8],
      [0.66, 0.44],
      [0.52, 0.44],
    ] as const) {
      context.lineTo(px, py);
    }
    context.fill();
  }
  if (tile === "furniture") {
    box(context, colours.furniture, 0.06, 0.16);
    box(context, colours.cushion, 0.18, 0.1);
  }
}

/** Heavier dirt has more specks, bigger specks, and covers more floor. */
const specks = [
  { count: 0, radius: 0, spread: 0 },
  { count: 7, radius: 0.028, spread: 0.3 },
  { count: 20, radius: 0.04, spread: 0.36 },
  { count: 42, radius: 0.055, spread: 0.42 },
];

function drawDirt(
  context: CanvasRenderingContext2D,
  level: number,
  seed: number,
): void {
  const { count, radius, spread } = specks[level] ?? {
    count: 0,
    radius: 0,
    spread: 0,
  };
  context.fillStyle = colours.dirt;
  for (let i = 0; i < count; i++) {
    // The golden angle spreads specks evenly without a visible pattern.
    const angle = (i + seed) * 2.39996;
    const distance = Math.sqrt((i + 0.5) / count) * spread;
    const wobble = 0.7 + 0.6 * Math.abs(Math.sin(i * 12.9 + seed));
    context.beginPath();
    context.arc(
      0.5 + Math.cos(angle) * distance,
      0.5 + Math.sin(angle) * distance,
      radius * wobble,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
}

function drawRobot(
  context: CanvasRenderingContext2D,
  size: number,
  { pose, cleaning }: Moment,
): void {
  const circle = (x: number, y: number, radius: number, colour: string) => {
    context.fillStyle = colour;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  };

  context.save();
  context.scale(size, size);
  context.translate(pose.x + 0.5, pose.y + 0.5);

  if (cleaning !== undefined) {
    // Rings close in on the robot as it sucks up dirt.
    context.strokeStyle = colours.clean;
    context.lineWidth = 0.035;
    for (const offset of [0, 0.5]) {
      context.globalAlpha = 0.9 * ((cleaning + offset) % 1);
      context.beginPath();
      const radius = 0.56 - 0.18 * ((cleaning + offset) % 1);
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  // Drawn facing north, then turned.
  context.rotate((pose.quarterTurns * Math.PI) / 2);
  circle(0, 0, 0.37, colours.body);
  circle(0, 0, 0.32, colours.shell);
  context.strokeStyle = colours.bumper;
  context.lineWidth = 0.075;
  context.beginPath();
  context.arc(0, 0, 0.345, -Math.PI * 0.82, -Math.PI * 0.18);
  context.stroke();
  // Eyes under slanted brows, for a slightly grumpy look.
  circle(-0.11, -0.1, 0.05, colours.body);
  circle(0.11, -0.1, 0.05, colours.body);
  lines(context, colours.body, 0.035, [
    [-0.19, -0.21, -0.05, -0.16],
    [0.19, -0.21, 0.05, -0.16],
  ]);
  circle(0, 0.13, 0.065, colours.bumper);
  context.restore();
}
