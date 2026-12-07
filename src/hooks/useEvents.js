import { useCallback, useEffect, useState } from "react";
import { fetchEvents, readEventsCache, writeEventsCache } from "../lib/events.js";

export function useEvents() {
  const [events, setEvents] = useState(() => readEventsCache());
  const [loading, setLoading] = useState(() => readEventsCache().length === 0);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const next = await fetchEvents();
      writeEventsCache(next);
      setEvents(next);
      setError("");
    } catch {
      setError("Không tải được lịch sự kiện.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { events, loading, error, reload };
}
