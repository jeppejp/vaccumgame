import { describe, expect, it } from "vitest";
import { type Heading, turnLeft, turnRight } from "./heading";

const headings: Heading[] = [0, 1, 2, 3];

describe("heading", () => {
  it("turns right through north, east, south and west", () => {
    expect(headings.map(turnRight)).toEqual([1, 2, 3, 0]);
  });

  it("turns left in the opposite order", () => {
    expect(headings.map(turnLeft)).toEqual([3, 0, 1, 2]);
  });
});
