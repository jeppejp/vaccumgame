import type { Block, Connection, Workspace } from "blockly/core";
import * as Blockly from "blockly/core";

/**
 * Attaches a new block where a player who clicked it in the toolbox would
 * expect it, going by the block they selected last. Returns false if there is
 * nowhere to attach it, which only happens to conditions.
 */
export function insertBlock(block: Block, selected: Block | null): boolean {
  const target = block.outputConnection
    ? conditionTarget(block.workspace, selected)
    : statementTarget(block.workspace, selected);
  const own = block.outputConnection ?? block.previousConnection;
  if (!target || !own) return false;
  // Blocks that were already below the target move below the new block.
  target.connect(own);
  return true;
}

/** Inside the selected block if it has an empty body, otherwise below it. */
function statementTarget(
  workspace: Workspace,
  selected: Block | null,
): Connection | null {
  let block = selected;
  while (block?.outputConnection) block = block.getParent();
  if (block) return emptyBody(block) ?? block.nextConnection;

  const [start] = workspace.getBlocksByType("start");
  return start?.lastConnectionInStack(true) ?? null;
}

/**
 * The nearest empty condition, looking outwards from the selected block, and
 * then through the whole program from the top.
 */
function conditionTarget(
  workspace: Workspace,
  selected: Block | null,
): Connection | null {
  for (let block = selected; block; block = block.getSurroundParent()) {
    const target = emptyCondition(block);
    if (target) return target;
  }
  const [start] = workspace.getBlocksByType("start");
  for (const block of start?.getDescendants(true) ?? []) {
    const target = emptyCondition(block);
    if (target) return target;
  }
  return null;
}

const emptyBody = (block: Block) =>
  emptyInput(block, Blockly.inputs.inputTypes.STATEMENT);
const emptyCondition = (block: Block) =>
  emptyInput(block, Blockly.inputs.inputTypes.VALUE);

function emptyInput(block: Block, type: Blockly.inputs.inputTypes) {
  const input = block.inputList.find(
    (candidate) =>
      candidate.type === type && !candidate.connection?.isConnected(),
  );
  return input?.connection ?? null;
}
