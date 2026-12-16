import { useEffect, useState } from "react";
import { coreErrorMessage } from "../lib/core.js";
import { listenToPostThread } from "../lib/coreStore.js";

const EMPTY = { items: [], loading: false, error: "" };

function useThreadPart(postId, part, enabled) {
  const [state, setState] = useState({ key: "", ...EMPTY });
  const key = enabled && postId ? `${postId}/${part}` : "";

  useEffect(() => {
    if (!key) return undefined;
    try {
      return listenToPostThread(
        postId,
        part,
        (items) => setState({ key, items, loading: false, error: "" }),
        (reason) => setState({ key, items: [], loading: false, error: coreErrorMessage(reason) }),
      );
    } catch (reason) {
      setState({ key, items: [], loading: false, error: coreErrorMessage(reason) });
      return undefined;
    }
  }, [key, postId, part]);

  if (!key) return EMPTY;
  // Until the first snapshot for this post arrives, show it as loading rather than another post's data.
  return state.key === key ? state : { ...EMPTY, loading: true };
}

/** Live comments and reactions of one announcement. */
export function usePostThread(postId, enabled) {
  return {
    comments: useThreadPart(postId, "comments", enabled),
    reactions: useThreadPart(postId, "reactions", enabled),
  };
}
