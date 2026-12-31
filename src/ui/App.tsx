import { useCallback, useMemo, useState } from "react";
import { contracts } from "../content/contracts";
import { loadoutAfter } from "../core/progression/unlocks";
import type { SavedBlocks } from "../editor/blocks/blockEditor";
import { en } from "../strings/en";
import { Workshop } from "./Workshop";

export function App() {
  const [index, setIndex] = useState(0);
  // Kept only until the page closes. Real saves arrive with Milestone 3.
  const [programs, setPrograms] = useState<Record<string, SavedBlocks>>({});
  const loadout = useMemo(() => loadoutAfter(index), [index]);
  const contract = contracts[index];
  const id = contract?.id ?? "";

  const save = useCallback(
    (saved: SavedBlocks) =>
      setPrograms((current) => ({ ...current, [id]: saved })),
    [id],
  );

  if (!contract) throw new Error(`There is no contract ${index + 1}`);
  return (
    <>
      <header>
        <h1>{en.title}</h1>
        <label>
          {en.contract}{" "}
          <select
            value={index}
            onChange={(event) => setIndex(Number(event.currentTarget.value))}
          >
            {contracts.map(({ title }, number) => (
              <option key={title} value={number}>
                {number + 1}. {title}
              </option>
            ))}
          </select>
        </label>
      </header>
      <Workshop
        key={id}
        contract={contract}
        loadout={loadout}
        saved={programs[id]}
        onSave={save}
        onNext={
          index + 1 < contracts.length ? () => setIndex(index + 1) : undefined
        }
      />
    </>
  );
}
