import * as Blockly from "blockly/core";
import * as messages from "blockly/msg/en";
import type { Loadout } from "../../core/progression/unlocks";
import type { SavedBlocks } from "../../save/save";
import { unlockedBlocks } from "./blocks";
import { type CompiledBlocks, compileBlocks } from "./compile";
import { insertBlock } from "./insert";
import { darkTheme, lightTheme } from "./theme";

export interface BlockProgram extends CompiledBlocks {
  saved: SavedBlocks;
}

export interface BlockEditorOptions {
  loadout: Loadout;
  dark: boolean;
  /** Restores a program. Otherwise the editor starts with `starter`. */
  saved?: SavedBlocks | undefined;
  /** Block types attached to the start block in a new program. */
  starter: readonly string[];
  /** Called once at the start, and again whenever the program changes. */
  onChange: (program: BlockProgram) => void;
}

export interface BlockEditor {
  /** Outlines a block and scrolls to it. */
  highlight(blockId: string | undefined): void;
  setDark(dark: boolean): void;
  dispose(): void;
}

const media = import.meta.env.DEV
  ? "/node_modules/blockly/media/"
  : "./blockly-media/";

export function createBlockEditor(
  container: HTMLElement,
  { loadout, dark, saved, starter, onChange }: BlockEditorOptions,
): BlockEditor {
  Blockly.setLocale(messages as unknown as Record<string, string>);
  const workspace = Blockly.inject(container, {
    renderer: "zelos",
    theme: dark ? darkTheme : lightTheme,
    toolbox: {
      kind: "flyoutToolbox",
      contents: unlockedBlocks(loadout).flatMap((type) => [
        { kind: "block", type },
        { kind: "sep", gap: "10" },
      ]),
    },
    media,
    sounds: false,
    trashcan: true,
    zoom: { controls: true, startScale: 0.85, minScale: 0.5, maxScale: 1.5 },
    move: { scrollbars: true, drag: true, wheel: true },
  });

  loadProgram(workspace, saved, newProgram(starter));
  workspace.clearUndo();

  const report = () =>
    onChange({
      ...compileBlocks(workspace),
      saved: Blockly.serialization.workspaces.save(workspace),
    });

  // Greys out blocks that are not attached to the start block.
  workspace.addChangeListener(Blockly.Events.disableOrphans);
  let lastProgram = JSON.stringify(
    Blockly.serialization.workspaces.save(workspace),
  );
  workspace.addChangeListener((event) => {
    if (event.isUiEvent || workspace.isDragging()) return;
    // Loading and greying out also cause events, but change nothing we run.
    const program = JSON.stringify(
      Blockly.serialization.workspaces.save(workspace),
    );
    if (program === lastProgram) return;
    lastProgram = program;
    report();
  });

  addOnClick(workspace);

  const resize = new ResizeObserver(() => Blockly.svgResize(workspace));
  resize.observe(container);
  report();

  return {
    highlight(blockId) {
      const block = blockId ? workspace.getBlockById(blockId) : null;
      workspace.highlightBlock(block?.id ?? null);
      if (block) {
        workspace.scrollBoundsIntoView(
          block.getBoundingRectangleWithoutChildren(),
        );
      }
    },
    setDark(isDark) {
      workspace.setTheme(isDark ? darkTheme : lightTheme);
    },
    dispose() {
      resize.disconnect();
      workspace.dispose();
    },
  };
}

/** Lets the player add blocks by clicking them in the toolbox. */
function addOnClick(workspace: Blockly.WorkspaceSvg) {
  const toolbox = workspace.getFlyout()?.getWorkspace();
  if (!toolbox) return;

  // Pressing a toolbox block takes the selection away from the program, so
  // remember which block the player chose there.
  let selectedId: string | undefined;
  workspace.addChangeListener((event) => {
    if (event instanceof Blockly.Events.Selected && event.newElementId) {
      selectedId = event.newElementId;
    } else if (
      event instanceof Blockly.Events.Click &&
      event.targetType === "workspace"
    ) {
      selectedId = undefined;
    }
  });

  const add = (clicked: Blockly.Block) => {
    const state = Blockly.serialization.blocks.save(clicked);
    if (!state) return;
    const selected = selectedId ? workspace.getBlockById(selectedId) : null;
    const { bottom } = workspace.getBlocksBoundingBox();

    // One group, so that a single undo removes the block again.
    Blockly.Events.setGroup(true);
    const block = Blockly.serialization.blocks.append(state, workspace, {
      recordUndo: true,
    }) as Blockly.BlockSvg;
    if (!insertBlock(block, selected)) block.moveBy(30, bottom + 30);
    Blockly.Events.setGroup(false);

    selectedId = block.id;
    Blockly.getFocusManager().focusNode(block);
    void Blockly.renderManagement.finishQueuedRenders().then(() => {
      if (block.isDisposed()) return;
      workspace.scrollBoundsIntoView(
        block.getBoundingRectangleWithoutChildren(),
      );
    });
  };
  toolbox.addChangeListener((event) => {
    if (!(event instanceof Blockly.Events.Click) || !event.blockId) return;
    const clicked = toolbox.getBlockById(event.blockId);
    if (clicked) add(clicked);
  });
}

/** A program from a damaged or edited save must not stop the game. */
function loadProgram(
  workspace: Blockly.Workspace,
  saved: SavedBlocks | undefined,
  fallback: SavedBlocks,
) {
  const { load } = Blockly.serialization.workspaces;
  if (saved) {
    try {
      load(saved, workspace);
      if (workspace.getBlocksByType("start").length === 1) return;
    } catch {
      // Start over below.
    }
  }
  load(fallback, workspace);
}

function newProgram(starter: readonly string[]): SavedBlocks {
  const next = starter.reduceRight<object | undefined>(
    (below, type) => ({ block: { type, ...(below && { next: below }) } }),
    undefined,
  );
  const start = { type: "start", deletable: false, x: 30, y: 30 };
  return { blocks: { blocks: [{ ...start, ...(next && { next }) }] } };
}
