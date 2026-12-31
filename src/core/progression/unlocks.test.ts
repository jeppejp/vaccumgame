import { describe, expect, it } from "vitest";
import { builtins } from "../language/builtins";
import { hasFirmware, loadoutAfter, unlockTable } from "./unlocks";

describe("unlocks", () => {
  it("starts with nothing but the first firmware", () => {
    expect(loadoutAfter(0)).toEqual({ hardware: new Set(), firmware: "1.0" });
  });

  it("adds up over contracts", () => {
    const { hardware, firmware } = loadoutAfter(3);
    expect([...hardware]).toEqual(["battery-2", "suction-2", "carpet-wheels"]);
    expect(firmware).toBe("1.1");
  });

  it("gives hardware for every contract, and nothing twice", () => {
    expect(unlockTable.every(({ hardware }) => hardware.length > 0)).toBe(true);
    const all = unlockTable.flatMap(({ hardware }) => hardware);
    expect(new Set(all).size).toBe(all.length);
  });

  it("never unlocks a sensor before the firmware that can use it", () => {
    for (const builtin of builtins.values()) {
      if (builtin.kind !== "sensor") continue;
      const index = unlockTable.findIndex(({ hardware }) =>
        hardware.includes(builtin.hardware),
      );
      expect(index).toBeGreaterThanOrEqual(0);
      expect(hasFirmware(loadoutAfter(index + 1), "1.2")).toBe(true);
    }
  });
});
