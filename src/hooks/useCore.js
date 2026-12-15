import { useEffect, useState } from "react";
import { coreErrorMessage } from "../lib/core.js";
import { listenToCollection, listenToCoreRole } from "../lib/coreStore.js";

export function useCoreRole(auth) {
  const email = auth.user?.email || "";
  const [state, setState] = useState({ email: "", isCore: false, checked: false });

  useEffect(() => {
    if (!auth.configured || !email) return undefined;
    return listenToCoreRole(
      email,
      (isCore) => setState({ email, isCore, checked: true }),
      () => setState({ email, isCore: false, checked: true }),
    );
  }, [auth.configured, email]);

  const current = state.email === email;
  return {
    isCore: Boolean(email) && current && state.isCore,
    checking: Boolean(email) && (!current || !state.checked),
  };
}

export function useCollection(name, enabled) {
  const [state, setState] = useState({ items: [], loading: enabled, error: "" });

  useEffect(() => {
    if (!enabled) {
      setState({ items: [], loading: false, error: "" });
      return undefined;
    }
    setState((previous) => ({ ...previous, loading: true, error: "" }));
    try {
      return listenToCollection(
        name,
        (items) => setState({ items, loading: false, error: "" }),
        (reason) => setState({ items: [], loading: false, error: coreErrorMessage(reason) }),
      );
    } catch (reason) {
      setState({ items: [], loading: false, error: coreErrorMessage(reason) });
      return undefined;
    }
  }, [name, enabled]);

  return state;
}
