import type { Firmware, HardwareId } from "../progression/unlocks";

export const actions = [
  "forward",
  "turn_left",
  "turn_right",
  "clean",
  "wait",
] as const;
export type Action = (typeof actions)[number];

export type Value = number | boolean;

/** What the interpreter may ask the robot. Reading a sensor is free. */
export interface Sensors {
  blocked_ahead(): boolean;
  dirt_here(): boolean;
  at_dock(): boolean;
  dirt_ahead(): boolean;
  battery(): number;
  distance_ahead(): number;
  x(): number;
  y(): number;
  heading(): number;
}
export type SensorName = keyof Sensors;

export type Builtin = { parameters: number } & (
  | { kind: "action"; action: Action; firmware: Firmware }
  | { kind: "sensor"; sensor: SensorName; hardware: HardwareId }
  | { kind: "log"; firmware: Firmware }
);

const action = (name: Action, firmware: Firmware): Builtin => ({
  kind: "action",
  action: name,
  firmware,
  parameters: 0,
});

const sensor = (name: SensorName, hardware: HardwareId): Builtin => ({
  kind: "sensor",
  sensor: name,
  hardware,
  parameters: 0,
});

export const builtins: ReadonlyMap<string, Builtin> = new Map([
  ["forward", action("forward", "1.0")],
  ["turn_left", action("turn_left", "1.0")],
  ["turn_right", action("turn_right", "1.0")],
  ["clean", action("clean", "1.0")],
  ["wait", action("wait", "2.0")],
  ["log", { kind: "log", firmware: "2.0", parameters: 1 }],
  ["blocked_ahead", sensor("blocked_ahead", "bump-sensor")],
  ["dirt_here", sensor("dirt_here", "dirt-sensor")],
  ["at_dock", sensor("at_dock", "dock-sensor")],
  ["dirt_ahead", sensor("dirt_ahead", "dirt-scanner")],
  ["battery", sensor("battery", "battery-gauge")],
  ["distance_ahead", sensor("distance_ahead", "range-finder")],
  ["x", sensor("x", "position-tracker")],
  ["y", sensor("y", "position-tracker")],
  ["heading", sensor("heading", "position-tracker")],
]);
