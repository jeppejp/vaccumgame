import type { Action, Sensors } from "../language/builtins";
import { type Heading, turnLeft, turnRight } from "./heading";
import { isObstacle, type Layout, loadLayout, type Room } from "./layout";
import type { RobotSpec } from "./robot";

export interface RobotState {
  x: number;
  y: number;
  heading: Heading;
  battery: number;
}

export interface DirtChange {
  x: number;
  y: number;
  from: number;
  to: number;
}

export interface ActionResult {
  robot: RobotState;
  bumped: boolean;
  dirtChange?: DirtChange;
}

const directions = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
] as const;

/** The room and robot during a run. The rules are in doc/gameplay.md. */
export class World {
  private readonly room: Room;
  private robot: RobotState;

  constructor(
    layout: Layout,
    private readonly spec: RobotSpec,
  ) {
    this.room = loadLayout(layout);
    const { dock, heading } = this.room;
    this.robot = { ...dock, heading, battery: spec.battery };
  }

  /** Performs an action, or returns undefined if the battery is too low. */
  act(action: Action): ActionResult | undefined {
    const cost = this.cost(action);
    if (cost > this.robot.battery) return undefined;

    const robot = { ...this.robot, battery: this.robot.battery - cost };
    let bumped = false;
    let dirtChange: DirtChange | undefined;
    switch (action) {
      case "forward":
        bumped = this.isBlocked(1);
        if (!bumped) Object.assign(robot, this.ahead(1));
        break;
      case "turn_left":
        robot.heading = turnLeft(robot.heading);
        break;
      case "turn_right":
        robot.heading = turnRight(robot.heading);
        break;
      case "clean":
        dirtChange = this.clean();
        break;
      case "wait":
        break;
    }
    this.robot = robot;
    return dirtChange ? { robot, bumped, dirtChange } : { robot, bumped };
  }

  readonly sensors: Sensors = {
    blocked_ahead: () => this.isBlocked(1),
    dirt_here: () => this.dirtAt(this.robot) > 0,
    at_dock: () => this.tileAt(this.robot) === "dock",
    dirt_ahead: () => this.dirtAt(this.ahead(1)) > 0,
    battery: () => this.robot.battery,
    distance_ahead: () => {
      let distance = 0;
      while (!this.isBlocked(distance + 1)) distance++;
      return distance;
    },
    x: () => this.robot.x,
    y: () => this.robot.y,
    heading: () => this.robot.heading,
  };

  private cost(action: Action): number {
    switch (action) {
      case "forward":
        return this.tileAt(this.ahead(1)) === "carpet" &&
          !this.spec.carpetWheels
          ? 2
          : 1;
      case "turn_left":
      case "turn_right":
        return 1;
      case "clean":
        return 2;
      case "wait":
        return 0;
    }
  }

  private clean(): DirtChange | undefined {
    const { x, y } = this.robot;
    const row = this.room.dirt[y];
    const from = row?.[x] ?? 0;
    if (!row || from === 0) return undefined;
    const to = Math.max(0, from - this.spec.suction);
    row[x] = to;
    return { x, y, from, to };
  }

  private ahead(distance: number): { x: number; y: number } {
    const { dx, dy } = directions[this.robot.heading];
    return { x: this.robot.x + dx * distance, y: this.robot.y + dy * distance };
  }

  private isBlocked(distance: number): boolean {
    return isObstacle(this.tileAt(this.ahead(distance)));
  }

  private tileAt({ x, y }: { x: number; y: number }) {
    return this.room.tiles[y]?.[x] ?? "wall";
  }

  private dirtAt({ x, y }: { x: number; y: number }): number {
    return this.room.dirt[y]?.[x] ?? 0;
  }
}
