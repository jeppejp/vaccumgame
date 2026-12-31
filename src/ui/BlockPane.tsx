import { useEffect, useEffectEvent, useRef } from "react";
import {
  type BlockEditor,
  type BlockEditorOptions,
  createBlockEditor,
} from "../editor/blocks/blockEditor";

interface Props extends BlockEditorOptions {
  highlight: string | undefined;
}

/**
 * Wraps the Blockly editor. Only `dark` and `highlight` may change after the
 * first render; use a `key` to start again with another program.
 */
export default function BlockPane({ highlight, dark, ...options }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const editor = useRef<BlockEditor>(null);

  const create = useEffectEvent((element: HTMLElement) =>
    createBlockEditor(element, { ...options, dark }),
  );
  useEffect(() => {
    if (!container.current) return;
    const created = create(container.current);
    editor.current = created;
    return () => {
      created.dispose();
      editor.current = null;
    };
  }, []);

  useEffect(() => editor.current?.setDark(dark), [dark]);
  useEffect(() => editor.current?.highlight(highlight), [highlight]);

  return <div className="blocks" ref={container} />;
}
