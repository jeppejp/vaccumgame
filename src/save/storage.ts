import { newSave, readSave, type Save, writeSave } from "./save";

export const saveKey = "vacuumgame-save";
const backupKey = "vacuumgame-unreadable-save";

export interface Loaded {
  save: Save;
  /** The text of a save that could not be read. */
  unreadable?: string;
}

/** The browser's storage, or undefined where the browser blocks it. */
export function browserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Never throws. An unreadable save is moved aside instead of overwritten. */
export function loadSave(storage: Storage | undefined): Loaded {
  const text = attempt(() => storage?.getItem(saveKey));
  if (!text) return { save: newSave };
  const save = readSave(text);
  if (save) return { save };
  attempt(() => storage?.setItem(freeBackupKey(storage), text));
  return { save: newSave, unreadable: text };
}

/** Returns false if the browser did not store it. */
export function storeSave(storage: Storage | undefined, save: Save): boolean {
  if (!storage) return false;
  return (
    attempt(() => {
      storage.setItem(saveKey, writeSave(save));
      return true;
    }) ?? false
  );
}

/** An earlier backup is never replaced. */
function freeBackupKey(storage: Storage): string {
  let key = backupKey;
  for (let number = 2; storage.getItem(key) !== null; number++) {
    key = `${backupKey}-${number}`;
  }
  return key;
}

function attempt<T>(action: () => T): T | undefined {
  try {
    return action();
  } catch {
    return undefined;
  }
}
