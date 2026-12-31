import * as Blockly from "blockly/core";
import * as messages from "blockly/msg/en";
import type { Loadout } from "../../core/progression/unlocks";
import { unlockedBlocks } from "./blocks";
import { type CompiledBlocks, compileBlocks } from "./compile";
import { darkTheme, lightTheme } from "./theme";

/** A block program in Blockly's own format, for keeping and restoring. */
export type SavedBlocks = Record<string, unknown>;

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
      contents: unlockedBlocks(loadout).map((type) => ({
        kind: "block",
        type,
      })),
    },
    media,
    sounds: false,
    trashcan: true,
    zoom: { controls: true, startScale: 0.85, minScale: 0.5, maxScale: 1.5 },
    move: { scrollbars: true, drag: true, wheel: true },
  });

  Blockly.serialization.workspaces.load(
    saved ?? newProgram(starter),
    workspace,
  );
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

function newProgram(starter: readonly string[]): SavedBlocks {
  const next = starter.reduceRight<object | undefined>(
    (below, type) => ({ block: { type, ...(below && { next: below }) } }),
    undefined,
  );
  const start = { type: "start", deletable: false, x: 30, y: 30 };
  return { blocks: { blocks: [{ ...start, ...(next && { next }) }] } };
}
