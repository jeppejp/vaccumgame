import type { Contract } from "../content/contract";
import { unlockTable } from "../core/progression/unlocks";
import type { Save } from "../save/save";
import { en } from "../strings/en";
import { unlockNames } from "./Unlocks";

const text = en.board;

interface Props {
  contracts: readonly Contract[];
  save: Save;
  completed: number;
  onOpen: (index: number) => void;
  onRobot: () => void;
  onTitle: () => void;
}

export function Board({
  contracts,
  save,
  completed,
  onOpen,
  onRobot,
  onTitle,
}: Props) {
  return (
    <>
      <header>
        <button onClick={onTitle}>← {text.toTitle}</button>
        <h1>{text.heading}</h1>
        <button onClick={onRobot}>{en.robotScreen.heading}</button>
      </header>
      <main className="page">
        <ol className="board">
          {contracts.map(({ id, title }, index) => {
            const done = save.completed[id];
            const open = index <= completed;
            const next = index === completed;
            const unlock = unlockTable[index];
            return (
              <li key={id} className={open ? "" : "locked"}>
                <h2>
                  {index + 1}. {title}
                </h2>
                {done ? (
                  <p>
                    <Stars earned={[true, done.stars.speed, done.stars.tidy]} />{" "}
                    {text.best(done.bestTicks, done.bestSize)}
                  </p>
                ) : (
                  <p>{open ? text.ready : text.locked(index)}</p>
                )}
                {unlock && (
                  <p className="soft">
                    {(done ? text.unlocked : text.unlocks)(
                      unlockNames(unlock).join(", "),
                    )}
                  </p>
                )}
                <button
                  className={next ? "primary" : ""}
                  disabled={!open}
                  aria-label={`${done ? text.again : text.open}: ${title}`}
                  onClick={() => onOpen(index)}
                >
                  {done ? text.again : text.open}
                </button>
              </li>
            );
          })}
        </ol>
        {completed === contracts.length && (
          <p className="soft">{en.results.last}</p>
        )}
      </main>
    </>
  );
}

function Stars({ earned }: { earned: boolean[] }) {
  const count = earned.filter(Boolean).length;
  return (
    <span role="img" aria-label={text.stars(count, earned.length)}>
      {earned.map((star) => (star ? "★" : "☆")).join("")}
    </span>
  );
}
