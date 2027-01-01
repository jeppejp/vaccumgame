import { useCallback, useEffect, useRef, useState } from "react";
import { readSave, type Save } from "../save/save";
import { browserStorage, saveKey, storeSave } from "../save/storage";

/** Holds the save and stores every change at once. */
export function useSave(initial: Save) {
  const [save, setSave] = useState(initial);
  const [storing, setStoring] = useState(true);
  // Several changes can arrive before React renders again.
  const latest = useRef(initial);

  const update = useCallback((change: (save: Save) => Save) => {
    latest.current = change(latest.current);
    setSave(latest.current);
    setStoring(storeSave(browserStorage(), latest.current));
  }, []);

  useEffect(() => {
    // Follow progress made in another tab, so this one does not undo it.
    const follow = ({ key, newValue }: StorageEvent) => {
      const other = key === saveKey && newValue && readSave(newValue);
      if (!other) return;
      latest.current = other;
      setSave(other);
    };
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);

  return { save, update, storing };
}
