import { useCallback, useEffect, useRef, useState } from "react";
import { fetchCatalog } from "../lib/api.js";
import { readCache, writeCache } from "../lib/cache.js";

function initialState() {
  const cached = readCache();
  if (!cached) {
    return { tree: null, savedAt: null, sourceUpdatedAt: null, phase: "loading" };
  }
  return {
    tree: cached.tree,
    savedAt: cached.savedAt,
    sourceUpdatedAt: cached.sourceUpdatedAt,
    phase: "ready",
  };
}

export function useCatalog() {
  const [state, setState] = useState(initialState);
  const [refreshing, setRefreshing] = useState(false);
  const [syncError, setSyncError] = useState("");
  const treeRef = useRef(state.tree);
  const requestRef = useRef(0);

  useEffect(() => {
    treeRef.current = state.tree;
  }, [state.tree]);

  const revalidate = useCallback(async () => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setRefreshing(true);
    setSyncError("");
    try {
      const catalog = await fetchCatalog();
      if (requestId !== requestRef.current) return;
      const savedAt = Date.now();
      writeCache({
        savedAt,
        sourceUpdatedAt: catalog.sourceUpdatedAt,
        tree: catalog.tree,
      });
      treeRef.current = catalog.tree;
      setState({
        tree: catalog.tree,
        savedAt,
        sourceUpdatedAt: catalog.sourceUpdatedAt,
        phase: "ready",
      });
    } catch (error) {
      if (requestId !== requestRef.current) return;
      const detail = error instanceof Error ? error.message : "Không tải được dữ liệu từ Drive.";
      setSyncError(
        treeRef.current ? `Không làm mới được. Đang hiển thị bản lưu trên máy. ${detail}` : detail,
      );
      if (!treeRef.current) {
        setState((current) => ({ ...current, phase: "error" }));
      }
    } finally {
      if (requestId === requestRef.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    revalidate();
  }, [revalidate]);

  return {
    tree: state.tree,
    savedAt: state.savedAt,
    sourceUpdatedAt: state.sourceUpdatedAt,
    phase: state.phase,
    refreshing,
    syncError,
    refresh: revalidate,
  };
}
