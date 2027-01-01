import { type ChangeEvent, useRef, useState } from "react";
import { hasProgress, readSave, type Save, writeSave } from "../save/save";
import { en } from "../strings/en";

const text = en.titleScreen;

interface Props {
  save: Save;
  /** The text of a save that could not be read when the game started. */
  unreadable: string | undefined;
  /** Missing when there is nothing to continue. */
  onContinue: (() => void) | undefined;
  onNewGame: () => void;
  onLoad: (save: Save) => void;
}

export function Title({
  save,
  unreadable,
  onContinue,
  onNewGame,
  onLoad,
}: Props) {
  const file = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string>();
  /** What to do once the player agrees to lose their progress. */
  const [replace, setReplace] = useState<{
    question: string;
    go: () => void;
  }>();

  const confirm = (question: string, go: () => void) =>
    hasProgress(save) ? setReplace({ question, go }) : go();

  const load = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const [chosen] = input.files ?? [];
    if (!chosen) return;
    const loaded = readSave(await chosen.text());
    input.value = ""; // Lets the player choose the same file again.
    setProblem(loaded ? undefined : text.badFile);
    if (loaded) confirm(text.replaceWithFile, () => onLoad(loaded));
  };

  return (
    <main className="title">
      <h1>{en.title}</h1>
      <p>{text.tagline}</p>
      {unreadable !== undefined && (
        <div className="notice" role="alert">
          <p>{text.unreadable}</p>
          <button
            onClick={() => download("vacuumgame-old-save.txt", unreadable)}
          >
            {text.downloadOld}
          </button>
        </div>
      )}
      {replace ? (
        <div className="menu" role="alertdialog" aria-label={replace.question}>
          <p>{replace.question}</p>
          <button autoFocus onClick={() => setReplace(undefined)}>
            {text.keep}
          </button>
          <button onClick={replace.go}>{text.replace}</button>
        </div>
      ) : (
        <div className="menu">
          {onContinue && (
            <button className="primary" autoFocus onClick={onContinue}>
              {text.continue}
            </button>
          )}
          <button
            className={onContinue ? "" : "primary"}
            onClick={() => confirm(text.replaceWithNew, onNewGame)}
          >
            {text.newGame}
          </button>
          <button
            disabled={!onContinue}
            onClick={() => download("vacuumgame-save.json", writeSave(save))}
          >
            {text.saveFile}
          </button>
          <button onClick={() => file.current?.click()}>{text.loadFile}</button>
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            aria-label={text.loadFile}
            hidden
            onChange={(event) => void load(event)}
          />
          {problem && (
            <p className="problem" role="alert">
              {problem}
            </p>
          )}
        </div>
      )}
      <p className="soft">{text.where}</p>
    </main>
  );
}

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content]));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
