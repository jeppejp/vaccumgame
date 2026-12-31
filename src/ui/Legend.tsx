import { useEffect, useRef } from "react";
import type { Room, Tile } from "../core/sim/layout";
import type { RobotSpec } from "../core/sim/robot";
import { drawTile } from "../render/drawRoom";
import { en } from "../strings/en";

function describeFloor(tile: Tile, robot: RobotSpec): string {
  return tile === "carpet"
    ? en.tiles.carpet(robot.carpetWheels ? 1 : 2)
    : en.tiles[tile];
}

function describeDirt(level: number, robot: RobotSpec): string {
  return en.tiles.dirt(level, Math.ceil(level / robot.suction));
}

export function describeTile(
  tile: Tile,
  dirt: number,
  robot: RobotSpec,
): string {
  const floor = describeFloor(tile, robot);
  return dirt > 0 ? `${floor}. ${describeDirt(dirt, robot)}` : floor;
}

/** Explains only what this room contains, so new things stand out. */
export function Legend({ room, robot }: { room: Room; robot: RobotSpec }) {
  const tiles = new Set(room.tiles.flat());
  const levels = new Set(room.dirt.flat().filter((level) => level > 0));
  return (
    <ul className="legend" aria-label={en.tiles.legend}>
      {[...levels].sort().map((level) => (
        <li key={level}>
          <TileIcon tile="hard" dirt={level} />
          {describeDirt(level, robot)}
        </li>
      ))}
      {(["dock", "carpet", "wall", "furniture"] as const)
        .filter((tile) => tiles.has(tile))
        .map((tile) => (
          <li key={tile}>
            <TileIcon tile={tile} dirt={0} />
            {describeFloor(tile, robot)}
          </li>
        ))}
    </ul>
  );
}

const iconSize = 28;

function TileIcon({ tile, dirt }: { tile: Tile; dirt: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (context) drawTile(context, iconSize * 2, tile, dirt, 0, 0);
  }, [tile, dirt]);
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      width={iconSize * 2}
      height={iconSize * 2}
      style={{ width: iconSize, height: iconSize }}
    />
  );
}
