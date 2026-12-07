import { useCallback, useMemo, useState } from "react";
import { isBookmarked, readBookmarks, toggleBookmark, writeBookmarks } from "../lib/bookmarks.js";

export function useBookmarks() {
  const [items, setItems] = useState(() => readBookmarks());

  const toggle = useCallback((entry) => {
    setItems((current) => {
      const next = toggleBookmark(current, entry);
      writeBookmarks(next);
      return next;
    });
  }, []);

  const markedIds = useMemo(() => new Set(items.map((item) => item.id)), [items]);
  const has = useCallback((id) => isBookmarked(items, id), [items]);

  return { items, toggle, has, markedIds };
}
