import { useCallback, useEffect, useRef, useState } from "react";
import { PALETTE_KEY } from "../lib/config.js";
import { compressBackground, deleteBackgroundBlob, loadBackgroundBlob, saveBackgroundBlob } from "../lib/background.js";
import { normalizePalette, PALETTES } from "../lib/palette.js";

function readPalette() {
  try {
    return normalizePalette(localStorage.getItem(PALETTE_KEY));
  } catch {
    return "red";
  }
}

export function useAppearance() {
  const [palette, setPaletteState] = useState(readPalette);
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

  const setPalette = useCallback((value) => {
    setPaletteState(normalizePalette(value));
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

  return { palette, setPalette, backgroundUrl, busy, error, upload, clearBackground };
}
