export const PALETTES = [
  { id: "rose", label: "Hồng", swatch: "#9d174d" },
  { id: "mint", label: "Mint", swatch: "#065f46" },
  { id: "lavender", label: "Lavender", swatch: "#5b21b6" },
  { id: "cream", label: "Kem", swatch: "#92400e" },
  { id: "sea", label: "Biển", swatch: "#0369a1" },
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
  return IDS.has(mapped) ? mapped : "rose";
}

export function normalizeWash(value) {
  if (value == null || value === "") return 0.24;
  const number = Number(value);
  if (!Number.isFinite(number)) return 0.24;
  return Math.min(0.72, Math.max(0.12, number));
}
