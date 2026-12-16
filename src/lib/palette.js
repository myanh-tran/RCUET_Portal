export const DEFAULT_PALETTE = "rcuet";

export const PALETTES = [
  { id: "rcuet", label: "RCUET", swatch: "#17525c" },
  { id: "rose", label: "Hồng", swatch: "#9d174d" },
  { id: "mint", label: "Mint", swatch: "#065f46" },
  { id: "lavender", label: "Lavender", swatch: "#5b21b6" },
  { id: "cream", label: "Kem", swatch: "#92400e" },
  { id: "sea", label: "Biển", swatch: "#0369a1" },
  { id: "peach", label: "Đào", swatch: "#9a3412" },
  { id: "lilac", label: "Lilac", swatch: "#6b21a8" },
  { id: "sky", label: "Sky", swatch: "#155e75" },
  { id: "sage", label: "Sage", swatch: "#365314" },
  { id: "blush", label: "Blush", swatch: "#9f1239" },
  { id: "butter", label: "Bơ", swatch: "#854d0e" },
];

const ALIASES = {
  red: "rose",
  blue: "sea",
  violet: "lavender",
  orange: "cream",
  green: "mint",
};

const IDS = new Set(PALETTES.map((item) => item.id));

export function normalizePalette(value) {
  const mapped = ALIASES[value] || value;
  return IDS.has(mapped) ? mapped : DEFAULT_PALETTE;
}

export const LAYOUTS = ["sidebar", "island"];

export function normalizeLayout(value) {
  return LAYOUTS.includes(value) ? value : "sidebar";
}

export function normalizeWash(value) {
  if (value == null || value === "") return 0.24;
  const number = Number(value);
  if (!Number.isFinite(number)) return 0.24;
  return Math.min(0.72, Math.max(0.12, number));
}
