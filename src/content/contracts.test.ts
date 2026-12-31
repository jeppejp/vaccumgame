import { describe, expect, it } from "vitest";
import { compile } from "../core/language/checker";
import { formatIssue } from "../core/language/issue";
import { loadoutAfter } from "../core/progression/unlocks";
import { attempt } from "../core/scoring/score";
import { buildRobot } from "../core/sim/robot";
import { contracts } from "./contracts";

it("gives every contract its own ID", () => {
  expect(new Set(contracts.map(({ id }) => id)).size).toBe(contracts.length);
});

describe.each(contracts.map((contract, index) => ({ contract, index })))(
  "$contract.id",
  ({ contract, index }) => {
    // Only what earlier contracts unlock. See doc/progression.md.
    const loadout = loadoutAfter(index);

    const solve = (source: string) => {
      const result = compile(source, loadout);
      if (!result.ok) {
        throw new Error(result.issues.map(formatIssue).join("\n"));
      }
      return attempt(result.program, contract, buildRobot(loadout.hardware));
    };
    const scores = [contract.reference, ...(contract.parSolutions ?? [])].map(
      solve,
    );

    it("is passed by every stored solution", () => {
      expect(scores.map(({ passed }) => passed)).not.toContain(false);
    });

    it("has pars that a stored solution reaches", () => {
      expect(scores.some(({ stars }) => stars.speed)).toBe(true);
      expect(scores.some(({ stars }) => stars.tidy)).toBe(true);
    });

    it("does not start out solved", () => {
      expect(solve("").passed).toBe(false);
    });
  },
);
