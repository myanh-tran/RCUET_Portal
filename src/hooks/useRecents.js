import { useCallback, useState } from "react";
import { readRecents, removeRecent, touchRecent, writeRecents } from "../lib/recents.js";

export function useRecents() {
  const [items, setItems] = useState(() => readRecents());

  const touch = useCallback((entry) => {
    setItems((current) => {
      const next = touchRecent(current, entry);
      writeRecents(next);
      return next;
    });
  }, []);

  const remove = useCallback((id) => {
    setItems((current) => {
      const next = removeRecent(current, id);
      writeRecents(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    writeRecents([]);
  }, []);

  return { items, touch, remove, clear };
}
