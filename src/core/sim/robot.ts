import type { HardwareId } from "../progression/unlocks";

export interface RobotSpec {
  battery: number;
  suction: number;
  carpetWheels: boolean;
}

/** Works out the robot's abilities. Sensors are handled by the checker. */
export function buildRobot(hardware: ReadonlySet<HardwareId>): RobotSpec {
  const tier = <T>(third: HardwareId, second: HardwareId, values: [T, T, T]) =>
    hardware.has(third)
      ? values[2]
      : hardware.has(second)
        ? values[1]
        : values[0];
  return {
    battery: tier("battery-3", "battery-2", [60, 120, 240]),
    suction: tier("suction-3", "suction-2", [1, 2, 3]),
    carpetWheels: hardware.has("carpet-wheels"),
  };
}
