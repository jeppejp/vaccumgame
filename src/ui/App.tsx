import { useCallback, useState } from "react";
import { contracts } from "../content/contracts";
import { type Loadout, loadoutAfter } from "../core/progression/unlocks";
import type { Score } from "../core/scoring/score";
import {
  completedCount,
  hasProgress,
  keepProgram,
  newSave,
  recordPass,
  type SavedBlocks,
} from "../save/save";
import type { Loaded } from "../save/storage";
import { en } from "../strings/en";
import { Board } from "./Board";
import { RobotScreen } from "./RobotScreen";
import { Title } from "./Title";
import { useSave } from "./useSave";
import { Workshop } from "./Workshop";

type Screen =
  | { name: "title" }
  | { name: "board" }
  | { name: "robot" }
  // The robot does not change while a contract is open.
  | { name: "contract"; index: number; loadout: Loadout; firstTime: boolean };

export function App({ loaded }: { loaded: Loaded }) {
  const { save, update, storing } = useSave(loaded.save);
  const [screen, setScreen] = useState<Screen>({ name: "title" });
  const completed = completedCount(save, contracts);

  const openContract = (index: number, done = completed) =>
    setScreen({
      name: "contract",
      index,
      loadout: loadoutAfter(done),
      firstTime: index >= done,
    });
  const openBoard = () => setScreen({ name: "board" });

  const index = screen.name === "contract" ? screen.index : -1;
  const contract = contracts[index];
  const id = contract?.id ?? "";
  const keep = useCallback(
    (blocks: SavedBlocks) => update((save) => keepProgram(save, id, blocks)),
    [update, id],
  );
  const pass = useCallback(
    (score: Score) => update((save) => recordPass(save, id, score)),
    [update, id],
  );

  return (
    <>
      {!storing && (
        <p className="notice" role="alert">
          {en.save.notStoring}
        </p>
      )}
      {screen.name === "title" && (
        <Title
          save={save}
          unreadable={loaded.unreadable}
          onContinue={hasProgress(save) ? openBoard : undefined}
          onNewGame={() => {
            update(() => newSave);
            openContract(0, 0);
          }}
          onLoad={(other) => {
            update(() => other);
            openBoard();
          }}
        />
      )}
      {screen.name === "board" && (
        <Board
          contracts={contracts}
          save={save}
          completed={completed}
          onOpen={openContract}
          onRobot={() => setScreen({ name: "robot" })}
          onTitle={() => setScreen({ name: "title" })}
        />
      )}
      {screen.name === "robot" && (
        <RobotScreen
          completed={completed}
          contractCount={contracts.length}
          onBack={openBoard}
        />
      )}
      {screen.name === "contract" && contract && (
        <Workshop
          key={id}
          contract={contract}
          number={index + 1}
          loadout={screen.loadout}
          firstTime={screen.firstTime}
          saved={save.programs[id]?.blocks}
          onSave={keep}
          onPass={pass}
          onBack={openBoard}
          onNext={
            index + 1 < contracts.length
              ? () => openContract(index + 1)
              : undefined
          }
        />
      )}
    </>
  );
}
