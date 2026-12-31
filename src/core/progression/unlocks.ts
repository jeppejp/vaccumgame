export type Firmware = "1.0" | "1.1" | "1.2" | "2.0" | "2.1" | "3.0";

export type HardwareId =
  | "battery-2"
  | "battery-3"
  | "suction-2"
  | "suction-3"
  | "carpet-wheels"
  | "bump-sensor"
  | "dirt-sensor"
  | "dock-sensor"
  | "battery-gauge"
  | "dirt-scanner"
  | "range-finder"
  | "position-tracker";

export const hardwareNames: Record<HardwareId, string> = {
  "battery-2": "Battery II",
  "battery-3": "Battery III",
  "suction-2": "Suction II",
  "suction-3": "Suction III",
  "carpet-wheels": "Carpet wheels",
  "bump-sensor": "Bump sensor",
  "dirt-sensor": "Dirt sensor",
  "dock-sensor": "Dock sensor",
  "battery-gauge": "Battery gauge",
  "dirt-scanner": "Dirt scanner",
  "range-finder": "Range finder",
  "position-tracker": "Position tracker",
};

export interface Unlock {
  hardware: readonly HardwareId[];
  firmware?: Firmware;
}

/** What completing each contract unlocks. The first entry is contract 1. */
export const unlockTable: readonly Unlock[] = [
  { hardware: ["battery-2"] },
  { hardware: ["suction-2"], firmware: "1.1" },
  { hardware: ["carpet-wheels"] },
  { hardware: ["bump-sensor", "dirt-sensor"], firmware: "1.2" },
  { hardware: ["dock-sensor"] },
  { hardware: ["battery-gauge"], firmware: "2.0" },
  { hardware: ["dirt-scanner"] },
  { hardware: ["battery-3"], firmware: "2.1" },
  { hardware: ["range-finder"] },
  { hardware: ["position-tracker"], firmware: "3.0" },
];

/** Everything a player has at some point in the game. */
export interface Loadout {
  hardware: ReadonlySet<HardwareId>;
  firmware: Firmware;
}

export function loadoutAfter(contractsCompleted: number): Loadout {
  const hardware = new Set<HardwareId>();
  let firmware: Firmware = "1.0";
  for (const unlock of unlockTable.slice(0, contractsCompleted)) {
    for (const id of unlock.hardware) hardware.add(id);
    firmware = unlock.firmware ?? firmware;
  }
  return { hardware, firmware };
}

const firmwareOrder: readonly Firmware[] = [
  "1.0",
  "1.1",
  "1.2",
  "2.0",
  "2.1",
  "3.0",
];

export function hasFirmware(loadout: Loadout, needed: Firmware): boolean {
  return (
    firmwareOrder.indexOf(loadout.firmware) >= firmwareOrder.indexOf(needed)
  );
}

function unlockHint(matches: (unlock: Unlock) => boolean): string {
  const index = unlockTable.findIndex(matches);
  return index < 0 ? "" : ` Complete contract ${index + 1} to unlock it.`;
}

export function firmwareNeeded(feature: string, firmware: Firmware): string {
  return (
    `\`${feature}\` needs firmware ${firmware}.` +
    unlockHint((unlock) => unlock.firmware === firmware)
  );
}

export function hardwareNeeded(feature: string, id: HardwareId): string {
  return (
    `\`${feature}\` needs the ${hardwareNames[id]}.` +
    unlockHint((unlock) => unlock.hardware.includes(id))
  );
}
