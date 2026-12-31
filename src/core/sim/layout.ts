import type { Heading } from "./heading";

/** A room drawn as text. See doc/architecture.md for the symbols. */
export interface Layout {
  start: keyof typeof headings;
  floor: readonly string[];
  dirt: readonly string[];
}

const headings = { north: 0, east: 1, south: 2, west: 3 } as const;

const tiles = {
  D: "dock",
  ".": "hard",
  "~": "carpet",
  "#": "wall",
  F: "furniture",
} as const;
export type Tile = (typeof tiles)[keyof typeof tiles];

export interface Room {
  width: number;
  height: number;
  /** Indexed as `tiles[y][x]`. */
  tiles: Tile[][];
  dirt: number[][];
  dock: { x: number; y: number };
  heading: Heading;
}

export function isObstacle(tile: Tile): boolean {
  return tile === "wall" || tile === "furniture";
}

/** Throws if the layout is drawn wrongly, which is a mistake in the content. */
export function loadLayout(layout: Layout): Room {
  const height = layout.floor.length;
  const width = layout.floor[0]?.length ?? 0;
  if (width === 0) throw new Error("The room is empty");
  for (const rows of [layout.floor, layout.dirt]) {
    if (rows.length !== height || rows.some((row) => row.length !== width)) {
      throw new Error("Floor and dirt must be rectangles of the same size");
    }
  }

  const docks: Room["dock"][] = [];
  const floor = layout.floor.map((row, y) =>
    [...row].map((symbol, x): Tile => {
      if (!isTileSymbol(symbol)) {
        throw new Error(`Unknown floor symbol "${symbol}" at (${x}, ${y})`);
      }
      if (symbol === "D") docks.push({ x, y });
      return tiles[symbol];
    }),
  );
  const [dock] = docks;
  if (!dock || docks.length > 1) {
    throw new Error("A layout needs exactly one dock");
  }

  const dirt = layout.dirt.map((row, y) =>
    [...row].map((symbol, x) => {
      if (!/^[0-3]$/.test(symbol)) {
        throw new Error(`Unknown dirt level "${symbol}" at (${x}, ${y})`);
      }
      const tile = floor[y]?.[x];
      if (symbol !== "0" && tile && isObstacle(tile)) {
        throw new Error(`Dirt inside an obstacle at (${x}, ${y})`);
      }
      return Number(symbol);
    }),
  );

  const heading = headings[layout.start];
  return { width, height, tiles: floor, dirt, dock, heading };
}

function isTileSymbol(symbol: string): symbol is keyof typeof tiles {
  return Object.hasOwn(tiles, symbol);
}
