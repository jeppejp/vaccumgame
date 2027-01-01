import * as Blockly from "blockly/core";
import { builtins } from "../../core/language/builtins";
import {
  type Firmware,
  hasFirmware,
  type Loadout,
} from "../../core/progression/unlocks";
import { en } from "../../strings/en";

const text = en.blocks;

/** Action and sensor blocks share their names with the built-in functions. */
const actionTypes = ["forward", "turn_left", "turn_right", "clean"] as const;
const sensorTypes = ["blocked_ahead", "dirt_here", "at_dock"] as const;

const statement = { previousStatement: null, nextStatement: null };
const condition = (name: string) => ({
  type: "input_value",
  name,
  check: "Boolean",
});
const body = (name: string) => ({ type: "input_statement", name });

/** `repeat`, `while` and `if` look alike: a header, then blocks inside. */
const container = (type: "repeat" | "while" | "if", header: object) => ({
  type,
  message0: text[type],
  args0: [header],
  message1: "%1",
  args1: [body("BODY")],
  style: "control",
  ...statement,
});

Blockly.common.defineBlocksWithJsonArray([
  { type: "start", message0: text.start, nextStatement: null, style: "start" },
  ...actionTypes.map((type) => ({
    type,
    message0: text[type],
    style: "action",
    ...statement,
  })),
  ...sensorTypes.map((type) => ({
    type,
    message0: text[type],
    style: "sensor",
    output: "Boolean",
  })),
  container("repeat", {
    type: "field_number",
    name: "COUNT",
    value: 4,
    min: 0,
    max: 9999,
    precision: 1,
  }),
  container("while", condition("CONDITION")),
  container("if", condition("CONDITION")),
  {
    ...container("if", condition("CONDITION")),
    type: "if_else",
    message2: text.else,
    message3: "%1",
    args3: [body("ELSE")],
  },
  {
    type: "not",
    message0: text.not,
    args0: [condition("OPERAND")],
    output: "Boolean",
    style: "logic",
  },
  {
    type: "logic",
    message0: text.logic,
    args0: [
      condition("LEFT"),
      {
        type: "field_dropdown",
        name: "OPERATOR",
        options: [
          [text.and, "and"],
          [text.or, "or"],
        ],
      },
      condition("RIGHT"),
    ],
    inputsInline: true,
    output: "Boolean",
    style: "logic",
  },
]);

/**
 * The block types the player has unlocked, in toolbox order. Tall blocks come
 * last, so that as many as possible fit without scrolling.
 */
export function unlockedBlocks(loadout: Loadout): string[] {
  const from = (firmware: Firmware, types: readonly string[]) =>
    hasFirmware(loadout, firmware) ? types : [];
  const sensors = sensorTypes.filter((type) => {
    const builtin = builtins.get(type);
    return builtin?.kind === "sensor" && loadout.hardware.has(builtin.hardware);
  });
  return [
    ...actionTypes,
    ...from("1.2", [...sensors, "not", "logic"]),
    ...from("1.1", ["repeat"]),
    ...from("1.2", ["while", "if", "if_else"]),
  ];
}
