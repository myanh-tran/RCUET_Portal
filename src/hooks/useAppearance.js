import { useCallback, useEffect, useRef, useState } from "react";
import { LAYOUT_KEY, PALETTE_KEY, WASH_KEY } from "../lib/config.js";
import { compressBackground, deleteBackgroundBlob, loadBackgroundBlob, saveBackgroundBlob } from "../lib/background.js";
import { DEFAULT_PALETTE, normalizeLayout, normalizePalette, normalizeWash, PALETTES } from "../lib/palette.js";

const LEGACY_PALETTE_KEY = "rcuet-palette";

function readPalette() {
  try {
    const saved = localStorage.getItem(PALETTE_KEY);
    if (saved) return normalizePalette(saved);
    // The old key stored "rose" for every visitor; keep only a deliberate other choice.
    const legacy = normalizePalette(localStorage.getItem(LEGACY_PALETTE_KEY));
    return legacy === "rose" ? DEFAULT_PALETTE : legacy;
  } catch {
    return DEFAULT_PALETTE;
  }
}

function readWash() {
  try {
    return normalizeWash(localStorage.getItem(WASH_KEY));
  } catch {
    return 0.24;
  }
}

function readLayout() {
  try {
    return normalizeLayout(localStorage.getItem(LAYOUT_KEY));
  } catch {
    return "sidebar";
  }
}

export function useAppearance() {
  const [layout, setLayoutState] = useState(readLayout);
  const [palette, setPaletteState] = useState(readPalette);
  const [wash, setWashState] = useState(readWash);
  const [backgroundUrl, setBackgroundUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const urlRef = useRef("");
  const generation = useRef(0);

  const showBlob = useCallback((blob) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    if (!blob) {
      urlRef.current = "";
      setBackgroundUrl("");
      return;
    }
    const next = URL.createObjectURL(blob);
    urlRef.current = next;
    setBackgroundUrl(next);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    const swatch = PALETTES.find((item) => item.id === palette)?.swatch;
    if (swatch) {
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", swatch);
    }
    try {
      localStorage.setItem(PALETTE_KEY, palette);
    } catch {
      /* The color still applies for this visit. */
    }
  }, [palette]);

  useEffect(() => {
    document.body.classList.toggle("has-custom-bg", Boolean(backgroundUrl));
    if (backgroundUrl) document.body.style.setProperty("--app-bg-image", `url("${backgroundUrl}")`);
    else document.body.style.removeProperty("--app-bg-image");
  }, [backgroundUrl]);

  useEffect(() => {
    const generationAtStart = generation.current;
    let active = true;
    loadBackgroundBlob()
      .then((blob) => {
        if (!active || generation.current !== generationAtStart || !blob) return;
        showBlob(blob);
      })
      .catch(() => {
        /* IndexedDB can be blocked; the default background remains. */
      });
    return () => {
      active = false;
    };
  }, [showBlob]);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  useEffect(() => {
    document.documentElement.style.setProperty("--wash", String(wash));
    try {
      localStorage.setItem(WASH_KEY, String(wash));
    } catch {
      /* The slider still applies for this visit. */
    }
  }, [wash]);

  const setPalette = useCallback((value) => {
    setPaletteState(normalizePalette(value));
  }, []);

  const setWash = useCallback((value) => {
    setWashState(normalizeWash(value));
  }, []);

  const upload = useCallback(
    async (file) => {
      setBusy(true);
      setError("");
      generation.current += 1;
      try {
        const blob = await compressBackground(file);
        await saveBackgroundBlob(blob);
        showBlob(blob);
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Không lưu được ảnh nền.");
      } finally {
        setBusy(false);
      }
    },
    [showBlob],
  );

  const clearBackground = useCallback(async () => {
    setBusy(true);
    setError("");
    generation.current += 1;
    try {
      await deleteBackgroundBlob();
      showBlob(null);
    } catch {
      setError("Không xóa được ảnh nền.");
    } finally {
      setBusy(false);
    }
  }, [showBlob]);

  const setLayout = useCallback((value) => {
    const next = normalizeLayout(value);
    setLayoutState(next);
    try {
      localStorage.setItem(LAYOUT_KEY, next);
    } catch {
      /* The layout still applies for this visit. */
    }
  }, []);

  return { layout, setLayout, palette, setPalette, wash, setWash, backgroundUrl, busy, error, upload, clearBackground };
}
